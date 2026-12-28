// Real Google autocomplete on both approved local origins. No dish/profile/restaurant writes.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const { createServerClient } = require('@supabase/ssr')
const { chromium } = require(process.env.TEST_PLAYWRIGHT_PATH || 'playwright')
process.loadEnvFile('.env.development.local')
const url = process.env.NEXT_PUBLIC_SUPABASE_URL
assert.equal(url, 'https://hfrurtkbzzbphqwxeblh.supabase.co', 'Refusing non-test database')
const [account] = JSON.parse(fs.readFileSync('.private/test-accounts.json', 'utf8'))
assert.equal(account.email, 'city-test-owner@hypertropher.example')
;(async () => {
  const jar = new Map()
  const auth = createServerClient(url, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, { cookies: {
    getAll: () => [...jar].map(([name, value]) => ({ name, value })),
    setAll: values => values.forEach(({ name, value }) => jar.set(name, value)),
  } })
  assert.ifError((await auth.auth.signInWithPassword(account)).error)
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  try {
    for (const origin of ['http://127.0.0.1:3102', 'http://localhost:3102']) {
      const context = await browser.newContext({ viewport: { width: 390, height: 844 },
        geolocation: { latitude: 18.5204, longitude: 73.8567 }, permissions: ['geolocation'] })
      try {
        await context.addCookies([...jar].map(([name, value]) => ({ name, value, url: origin, sameSite: 'Lax' })))
        await context.route('https://*.supabase.co/**', route => new URL(route.request().url()).origin === url ? route.continue() : route.abort())
        let locationRequests = 0, writes = 0
        context.on('request', request => {
          const target = new URL(request.url())
          if (target.origin === origin && target.pathname.startsWith('/api/restaurants')) locationRequests++
        })
        await context.route('**/api/**', route => {
          if (new URL(route.request().url()).origin !== origin) return route.fallback()
          if (route.request().method() === 'GET') return route.continue()
          writes++; return route.abort()
        })
        const page = await context.newPage(); page.setDefaultTimeout(30000)
        const errors = new Set()
        page.on('console', message => {
          const code = message.text().match(/(?:Google Maps JavaScript API error:\s*|Autocomplete failed:\s*)([A-Z_a-z]+)/)?.[1]
          if (code) errors.add(code)
        })
        await page.goto(origin + '/add-dish')
        try { await page.locator('#restaurant').waitFor() }
        catch (error) {
          console.error(JSON.stringify({origin, page:page.url(), googleErrors:[...errors], state:await page.evaluate(()=>({google:!!window.google,maps:!!window.google?.maps,places:!!window.google?.maps?.places})), text:(await page.locator('body').innerText()).slice(0,400)}))
          throw error
        }
        const profile = await (await page.request.get(origin + '/api/users')).json()
        assert.equal(profile.id, account.id); assert.equal(profile.city, 'Pune, India')
        await page.locator('#dishName').fill('Test search draft'); await page.locator('#price').fill('100')
        await page.getByRole('button', { name: '🥚 Eggs', exact: true }).click()
        for (const [query, match] of [['Khandoli Satara', /khandoli.*satara/i], ['Veg Capital Satara', /veg capital/i]]) {
          await page.locator('#restaurant').fill(query)
          assert.equal(await page.getByRole('button', { name: /Submit Dish/ }).isDisabled(), true, 'Typing clears the old selection')
          const result = page.locator('[data-dropdown="restaurant-search"] button').filter({ hasText: match }).first()
          try { await result.waitFor() }
          catch { throw new Error(`${origin}: autocomplete failed; Google errors: ${[...errors].join(', ') || 'none captured'}`) }
          await result.click()
          assert.equal(await page.getByRole('dialog').count(), 0)
          await page.waitForFunction(() => !document.querySelector('button[type="submit"]')?.disabled)
          assert.equal(await page.getByRole('button', { name: /Submit Dish/ }).isEnabled(), true)
          assert.equal(locationRequests, 0, 'Selection must not request restaurant location')
        }
        assert.equal(await page.locator('#dishName').inputValue(), 'Test Search Draft')
        const finalProfile = await page.request.get(origin + '/api/users')
        assert.equal(finalProfile.status(), 200, 'Test session must remain valid')
        assert.equal((await finalProfile.json()).city, 'Pune, India')
        assert.equal(writes, 0); assert.deepEqual([...errors], [])
        console.log(`PASS ${origin}: real Khandoli/Veg Capital autocomplete, immediate selection, no location request/pop-up/write, draft and Pune preserved.`)
      } finally { await context.close() }
    }
  } finally { await browser.close(); await auth.auth.signOut({ scope: 'local' }) }
})().catch(error => { console.error(error.stack || error.message); process.exitCode = 1 })
