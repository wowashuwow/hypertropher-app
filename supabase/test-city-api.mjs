// Run with the local dev server on port 3102. All writes are confined to test.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createClient } from '@supabase/supabase-js'
import { createServerClient } from '@supabase/ssr'
process.loadEnvFile('.env.development.local')
const url = process.env.NEXT_PUBLIC_SUPABASE_URL
assert.equal(url, 'https://hfrurtkbzzbphqwxeblh.supabase.co', 'Refusing non-test database')
const admin = createClient(url, process.env.SUPABASE_SECRET_API_KEY, { auth: { persistSession: false } })
const [account] = JSON.parse(await readFile('.private/test-accounts.json', 'utf8'))
const jar = new Map()
const client = createServerClient(url, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, { cookies: {
  getAll: () => [...jar].map(([name, value]) => ({ name, value })),
  setAll: values => values.forEach(({ name, value }) => jar.set(name, value)),
} })
const { error: loginError } = await client.auth.signInWithPassword(account)
assert.ifError(loginError)
const cookie = [...jar].map(([k, v]) => `${k}=${v}`).join('; ')
const call = async (path, body, method = 'POST', authenticated = true) => {
  const response = await fetch(`http://127.0.0.1:3102${path}`, {
    method, headers: { 'Content-Type': 'application/json', ...(authenticated ? { Cookie: cookie } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  })
  const contentType = response.headers.get('content-type') || ''
  assert.ok(contentType.includes('application/json'), `Expected JSON from ${path}, got HTTP ${response.status}`)
  return { status: response.status, data: await response.json() }
}
const { data: existingRestaurants, error: snapshotError } = await admin.from('restaurants').select('id')
assert.ifError(snapshotError)
const existingIds = new Set(existingRestaurants.map(r => r.id))
const { data: originalProfile, error: profileError } = await admin.from('users').select('city').eq('id', account.id).single()
assert.ifError(profileError)
assert.equal(originalProfile.city, 'Pune, India')
const restaurants = [], dishes = []
const add = async body => {
  const result = await call('/api/restaurants', body)
  assert.equal(result.status, 200, result.data.error)
  if (!existingIds.has(result.data.restaurant.id)) restaurants.push(result.data.restaurant.id)
  return result.data.restaurant
}
try {
  assert.equal((await call('/api/restaurants', {}, 'POST', false)).status, 401)
  assert.equal((await call('/api/dishes?id=invalid', null, 'GET')).status, 400)
  assert.equal((await call('/api/restaurants', { type: 'google_maps', googleMapsData: { place_id: 'invalid!' } })).status, 400)
  assert.equal((await call('/api/restaurants', { type: 'manual', manualData: { name: 'TEST Missing City' } })).status, 422)
  const denied = await client.from('restaurants').insert({ name: 'TEST bypass', city: 'Pune, India', source_type: 'manual' })
  assert.ok(denied.error, 'Direct authenticated insert must be denied')
  const deniedUpdate = await client.from('restaurants').update({city:'Satara, India'}).eq('id','11000000-0000-4000-8000-000000000001')
  assert.ok(deniedUpdate.error, 'Direct authenticated update must be denied')
  assert.equal((await call('/api/dishes?id=22000000-0000-4000-8000-000000000002', null, 'GET', false)).status, 401)
  assert.deepEqual((await call('/api/dishes?id=22000000-0000-4000-8000-000000000002', null, 'GET')).data, [])
  const stamp = Date.now()
  const manual = await add({ type: 'manual', manualData: { name: `TEST API Kitchen ${stamp}`, isCloudKitchen: true }, city: 'Satara, India' })
  const same = await add({ type: 'manual', manualData: { name: manual.name.toLowerCase() }, city: manual.city })
  assert.equal(same.id, manual.id, 'Exact case-insensitive match should reuse restaurant')
  const otherCity = await add({ type: 'manual', manualData: { name: manual.name }, city: 'Pune, India' })
  assert.notEqual(otherCity.id, manual.id)
  const googleBody = { type: 'google_maps', city: 'Pune, India', googleMapsData: {
    place_id: 'ChIJmQm7p9w5wjsR2EZJYy3ewss', name: 'Spoofed', formatted_address: 'Pune', geometry: { location: { lat: 0, lng: 0 } },
  } }
  const [google, concurrentGoogle] = await Promise.all([add(googleBody), add(googleBody)])
  assert.equal(google.id, concurrentGoogle.id, 'Concurrent requests must reuse one place ID')
  assert.equal(google.city, 'Satara, India', 'Profile/submitted city must not override Google')
  assert.equal(google.name, 'KHANDOLI SATARA')
  const again = await add({ type: 'google_maps', city: 'Pune, India', googleMapsData: { place_id: google.place_id } })
  assert.equal(again.id, google.id)
  let result = await call('/api/dishes', { restaurant_id: google.id, dish_name: 'TEST API Cross City', price: 120,
    protein_source: 'Eggs', protein_content: 'Assured', taste: 'Assured', satisfaction: 'Assured', image_url: null })
  assert.equal(result.status, 200, JSON.stringify(result.data))
  const dishId = result.data.dishId ?? result.data.id ?? result.data.dish?.id
  assert.ok(dishId); dishes.push(dishId)
  const publicCity = async city => (await call(`/api/dishes?city=${encodeURIComponent(city)}`, null, 'GET', false)).data
  assert.ok((await publicCity('Satara, India')).some(d => d.id === dishId))
  assert.equal((await call(`/api/dishes?id=${dishId}`, null, 'GET')).data[0].restaurant.city, 'Satara, India')
  assert.ok(!(await publicCity('Pune, India')).some(d => d.id === dishId))
  assert.equal((await call('/api/wishlist', {dish_id: dishId})).status, 200)
  assert.ok(!(await call('/api/dishes', null, 'GET')).data.some(d => d.id === dishId))
  assert.ok(!(await call('/api/wishlist', null, 'GET')).data.some(d => d.id === dishId))
  // Temporary test-only browse change verifies feed and wishlist use restaurant city.
  assert.ifError((await admin.from('users').update({city:'Satara, India'}).eq('id',account.id)).error)
  assert.ok((await call('/api/dishes', null, 'GET')).data.some(d => d.id === dishId))
  assert.ok((await call('/api/wishlist', null, 'GET')).data.some(d => d.id === dishId))
  assert.ifError((await admin.from('users').update({city:'Pune, India'}).eq('id',account.id)).error)
  result = await call('/api/dishes', { id: dishId, restaurant_id: otherCity.id }, 'PUT')
  assert.equal(result.status, 200, JSON.stringify(result.data))
  assert.ok((await publicCity('Pune, India')).some(d => d.id === dishId))
  assert.ok(!(await publicCity('Satara, India')).some(d => d.id === dishId))
  const { data: profile } = await client.from('users').select('city').eq('id', account.id).single()
  assert.equal(profile.city, 'Pune, India')
  // Never alter a shared pre-existing test restaurant. Exercise conflict only on our own row.
  if (!existingIds.has(google.id)) {
    assert.ifError((await admin.from('restaurants').update({ city: 'Pune, India' }).eq('id', google.id)).error)
    const conflict = await call('/api/restaurants', { type: 'google_maps', googleMapsData: { place_id: google.place_id } })
    assert.equal(conflict.status, 409)
  }
  console.log('PASS: authenticated API location verification, tampering rejection, manual reuse/city separation, dish add/edit, public/signed-in feed and wishlist city filtering, unchanged profile and direct-write denial (legacy conflict checked only for a row created by this run).')
} finally {
  assert.ifError((await admin.from('users').update({city:originalProfile.city}).eq('id',account.id)).error)
  // Only IDs created in this run; never reset unrelated test data.
  if (dishes.length) assert.ifError((await admin.from('dishes').delete().in('id', dishes)).error)
  if (restaurants.length) assert.ifError((await admin.from('restaurants').delete().in('id', [...new Set(restaurants)])).error)
  await client.auth.signOut({ scope: 'local' })
}
