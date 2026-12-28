// Autocomplete is mocked; authentication, server Google lookup and isolated DB saves are real.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const { createClient } = require('@supabase/supabase-js')
const { createServerClient } = require('@supabase/ssr')
const { chromium } = require(process.env.TEST_PLAYWRIGHT_PATH || 'playwright')
process.loadEnvFile('.env.development.local')
const url = process.env.NEXT_PUBLIC_SUPABASE_URL
assert.equal(url, 'https://hfrurtkbzzbphqwxeblh.supabase.co', 'Refusing non-test database')
const base = 'http://127.0.0.1:3102'
const checked = async request => { const { data, error } = await request; assert.ifError(error); return data }
;(async () => {
  const admin = createClient(url, process.env.SUPABASE_SECRET_API_KEY, { auth: { persistSession: false, autoRefreshToken: false } })
  const [account] = JSON.parse(fs.readFileSync('.private/test-accounts.json', 'utf8'))
  assert.equal(account.email, 'city-test-owner@hypertropher.example')
  const profileCity = async () => (await checked(admin.from('users').select('city').eq('id', account.id).single())).city
  assert.equal(await profileCity(), 'Pune, India')
  const beforeIds = new Set((await checked(admin.from('restaurants').select('id'))).map(r => r.id))
  const jar = new Map()
  const auth = createServerClient(url, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, { cookies: {
    getAll: () => [...jar].map(([name, value]) => ({ name, value })),
    setAll: values => values.forEach(v => jar.set(v.name, v.value)),
  } })
  assert.ifError((await auth.auth.signInWithPassword(account)).error)
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } })
  await context.addCookies([...jar].map(([name, value]) => ({ name, value, url: base, sameSite: 'Lax' })))
  await context.route('https://*.supabase.co/**', route => new URL(route.request().url()).origin === url ? route.continue() : route.abort())
  let profileWrites = 0, saves = 0, previewRequests = 0
  const saveBodies = [], alerts = [], createdRestaurants = new Set()
  context.on('request', request => {
    const target = new URL(request.url())
    if (target.origin !== base) return
    if (target.pathname === '/api/restaurants/resolve') previewRequests++
    if (target.pathname === '/api/restaurants' && request.method() === 'POST') { saves++; saveBodies.push(request.postDataJSON()) }
  })
  await context.route('**/api/users', route => {
    if (route.request().method() === 'PUT') { profileWrites++; return route.abort() }
    return route.continue()
  })
  await context.route('https://maps.googleapis.com/maps/api/js**', route => route.fulfill({ contentType: 'application/javascript', body: `
    window.google={maps:{LatLng:class{},places:{PlacesServiceStatus:{OK:'OK'},AutocompleteService:class{
      getPlacePredictions(request,callback){
        const city=request.types?.includes('(cities)');
        const name=city?(['Satara','Dubai','Riyadh'].find(n=>request.input.toLowerCase().includes(n.toLowerCase()))||'Pune'):
          request.input.toLowerCase().includes('veg')?'Veg Capital':'KHANDOLI SATARA';
        const country=name==='Dubai'?'United Arab Emirates':name==='Riyadh'?'Saudi Arabia':'India';
        callback([{place_id:city?'test-city':name==='Veg Capital'?'ChIJVxCNueY5wjsR6RyukBCygW8':'ChIJmQm7p9w5wjsR2EZJYy3ewss',
          description:name+', '+(city?country:'Satara, India'),structured_formatting:{main_text:name,secondary_text:city?country:'Satara, India'}}],'OK')
      }
    }}}};` }))
  const page = await context.newPage(); page.setDefaultTimeout(20000)
  page.on('dialog', async dialog => { alerts.push(dialog.message()); await dialog.accept() })
  page.on('response', async response => {
    if (response.url() === base + '/api/restaurants' && response.request().method() === 'POST' && response.ok()) {
      const { restaurant } = await response.json()
      if (!beforeIds.has(restaurant.id)) createdRestaurants.add(restaurant.id)
    }
  })
  const notification = () => page.locator('[data-sonner-toast][data-type="success"]').last()
  const checkNotification = async (title, crossCity) => {
    const toast = notification(); await toast.waitFor()
    const text = await toast.innerText()
    assert.ok(text.includes(title), text)
    assert.equal(text.includes('Settings'), crossCity)
    if (crossCity) {
      const destinationCity = title.replace(/^Dish (?:added to|updated in) /, '').replace(/\.$/, '')
      assert.ok(text.includes(`You’re currently browsing in Pune, India so it won’t appear in My Dishes until you change your city to ${destinationCity} in Settings.`), text)
    }
    assert.equal(alerts.some(a => /^Dish (added|updated)/.test(a)), false, 'Success must never use a browser alert')
    await page.waitForFunction(() => [...document.querySelectorAll('[data-sonner-toast]')].some(el => el.dataset.visible === 'true' && el.dataset.mounted === 'true'))
    await toast.evaluate(el => Promise.all(el.getAnimations({ subtree: true }).map(animation => animation.finished.catch(() => {}))))
    const bounds = await toast.boundingBox(), viewport = page.viewportSize()
    assert.ok(bounds && bounds.x >= 0 && bounds.x + bounds.width <= viewport.width + 1 && bounds.y >= 0 && bounds.y + bounds.height <= viewport.height + 1, 'Toast must fit the viewport')
    assert.equal(await page.locator('[data-sonner-toaster]').first().getAttribute('data-theme'), 'dark')
    await page.screenshot({ path: page.viewportSize().width < 600 ? '/tmp/hypertropher-dish-toast-mobile.png' : '/tmp/hypertropher-dish-toast-desktop.png' })
    await toast.locator('[data-close-button]').click()
    await toast.waitFor({state:'hidden'})
  }
  const name = 'TEST CITY ' + Date.now()
  const submit = () => page.getByRole('button', { name: /Submit Dish/ })
  const save = () => page.getByRole('button', { name: 'Save Changes', exact: true })
  const selectCity = async city => { await page.getByPlaceholder('Search for a city...').fill(city); await page.getByText(city, { exact: true }).click() }
  const apps = async id => (await checked(admin.from('dish_delivery_apps').select('delivery_app').eq('dish_id', id))).map(a => a.delivery_app).sort()
  let dishId
  try {
    await page.goto(base + '/add-dish'); await page.locator('#restaurant').waitFor()
    for (const [query, label] of [['Khandoli Satara', 'KHANDOLI SATARA'], ['Veg Capital Satara', 'Veg Capital']]) {
      await page.locator('#restaurant').fill(query)
      await page.locator('[data-dropdown="restaurant-search"] button').filter({ hasText: label }).click()
      assert.equal(await page.locator('#restaurant').inputValue(), label)
      assert.equal(await page.getByRole('dialog').count(), 0, 'Selection must not show a pop-up')
      assert.equal(saves, 0, 'Selection must not persist or resolve a restaurant')
      assert.equal(previewRequests, 0)
    }
    await page.locator('#dishName').fill(name); await page.locator('#price').fill('100')
    await page.getByRole('button', { name: '🥚 Eggs', exact: true }).click()
    assert.equal(await submit().isEnabled(), true, 'Google selection must submit without a client city or coordinates')
    await page.route('**/api/restaurants', route => route.fulfill({ status: 503, json: { error: 'Test lookup failure. Please retry.' } }))
    await submit().click(); await page.waitForFunction(() => !document.querySelector('button[type="submit"]')?.disabled)
    assert.ok(alerts.includes('Test lookup failure. Please retry.'))
    assert.equal(alerts.some(a => a.startsWith('Dish added')), false)
    assert.equal(await page.locator('#restaurant').inputValue(), 'Veg Capital')
    assert.equal(await page.locator('#price').inputValue(), '100')
    await page.unroute('**/api/restaurants')
    const beforeSave = saves
    await submit().click(); await page.waitForURL('**/app', { timeout: 45000 })
    assert.equal(saves - beforeSave, 1, 'Exactly one restaurant save/verification request per submission')
    const body = saveBodies.at(-1)
    assert.equal(body.googleMapsData.place_id, 'ChIJVxCNueY5wjsR6RyukBCygW8')
    assert.equal(body.googleMapsData.geometry, undefined, 'Never invent coordinates')
    assert.equal(body.city, '', 'Never substitute browsing city before verification')
    await checkNotification('Dish added to Satara, India.', true)
    assert.equal(alerts.length, 1, 'Only the forced failure should show a browser dialog')
    const rows = await checked(admin.from('dishes').select('id,restaurants(city)').eq('user_id', account.id).ilike('dish_name', name))
    assert.equal(rows.length, 1); dishId = rows[0].id; assert.equal(rows[0].restaurants.city, 'Satara, India')
    for (const [city, visible] of [['Pune, India', false], ['Satara, India', true]]) {
      const response = await fetch(base + '/api/dishes?city=' + encodeURIComponent(city)); assert.equal(response.status, 200)
      assert.equal((await response.json()).some(d => d.id === dishId), visible, `Public ${city} feed`)
    }
    assert.equal((await (await page.request.get(base + '/api/dishes')).json()).some(d => d.id === dishId), false)
    await page.goto(base + '/my-dishes'); await page.getByRole('heading', { name: 'TEST Pune Chicken', exact: true }).waitFor()
    assert.equal(await page.getByText(name, { exact: false }).count(), 0, 'My Dishes remains filtered by Pune')
    // Existing Google restaurant prefill must not trigger a lookup or notice.
    await page.goto(base + '/edit-dish/' + dishId); await page.locator('#restaurant').waitFor()
    assert.equal(await page.getByRole('dialog').count(), 0)
    await page.getByRole('button', { name: /Can.t find the restaurant/ }).click()
    await page.locator('#manual-restaurant-name').fill(name + ' Kitchen')
    await page.getByPlaceholder('Search for a city...').fill('Pune')
    assert.equal(await save().isDisabled(), true, 'Manual text is not a selected city')
    await page.getByText('Pune', { exact: true }).click()
    await save().click(); await page.waitForURL('**/my-dishes', { timeout: 45000 })
    await checkNotification('Dish updated in Pune, India.', false)
    await checked(admin.from('dish_delivery_apps').delete().eq('dish_id', dishId).eq('delivery_app', 'Zomato'))
    await page.goto(base + '/edit-dish/' + dishId); await page.locator('#manual-restaurant-name').waitFor()
    await save().click(); await page.waitForURL('**/my-dishes', { timeout: 45000 })
    assert.deepEqual(await apps(dishId), ['Swiggy'], 'Same-country edit must preserve removed apps')
    await page.setViewportSize({ width: 1440, height: 1000 })
    for (const [city, expected] of [['Dubai', ['Careem', 'Deliveroo', 'Foodpanda', 'Noon', 'Talabat']], ['Riyadh', ['Careem', 'Noon']]]) {
      await page.goto(base + '/edit-dish/' + dishId); await page.locator('#manual-restaurant-name').waitFor()
      await selectCity(city); assert.equal(await page.getByRole('dialog').count(), 0)
      await save().click(); await page.waitForURL('**/my-dishes', { timeout: 45000 }); assert.deepEqual(await apps(dishId), expected.sort())
      await checkNotification(`Dish updated in ${city}, ${city === 'Dubai' ? 'United Arab Emirates' : 'Saudi Arabia'}.`, true)
    }
    assert.equal(profileWrites, 0); assert.equal(await profileCity(), 'Pune, India'); assert.equal(previewRequests, 0)
    console.log('PASS: two Satara selections without lookup/pop-up; failed-save draft retained; one verification request on save; real Veg Capital save in Satara; Pune/Satara feeds and unchanged My Dishes/profile.')
    console.log('PASS: Google Edit prefill, manual city validation, same/cross-city styled success toasts after navigation, mobile/desktop fit and dismissal, removed delivery apps and cross-country regional apps.')
  } catch (error) { await page.screenshot({ path: '/tmp/hypertropher-city-ui-failure.png' }); throw error }
  finally {
    try {
      const dishes = await checked(admin.from('dishes').select('id').eq('user_id', account.id).ilike('dish_name', name + '%'))
      if (dishes.length) await checked(admin.from('dishes').delete().in('id', dishes.map(d => d.id)))
      if (createdRestaurants.size) await checked(admin.from('restaurants').delete().in('id', [...createdRestaurants]))
      assert.equal(await profileCity(), 'Pune, India')
    } finally { await browser.close(); await auth.auth.signOut({ scope: 'local' }) }
  }
})().catch(error => { console.error(error.stack || error.message); process.exitCode = 1 })
