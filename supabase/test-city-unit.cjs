// Uses the installed TypeScript compiler; no test dependency or key required.
const { test } = require('node:test')
const assert = require('node:assert/strict')
const ts = require('typescript')
const fs = require('node:fs')
const compiled = ts.transpileModule(fs.readFileSync('lib/services/restaurant-location.ts', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText
const mod = { exports: {} }
new Function('exports', 'require', 'module', compiled)(mod.exports, require, mod)
const { cityFromComponents, validateManualCity, resolveRestaurant } = mod.exports
const component = (type, longText, shortText) => ({ types: [type], longText, shortText })

test('restaurant locality, not profile/district, determines city', () => {
  assert.equal(cityFromComponents([component('administrative_area_level_2', 'Pune'), component('locality', 'Satara'), component('country', 'India', 'IN')]), 'Satara, India')
})
test('postal town fallback and country aliases', () => {
  assert.equal(cityFromComponents([component('postal_town', 'London'), component('country', 'United Kingdom', 'GB')]), 'London, UK')
  assert.equal(cityFromComponents([component('locality', 'New York'), component('country', 'United States', 'US')]), 'New York, USA')
  for (const [city, country] of [['Dubai', 'United Arab Emirates'], ['Riyadh', 'Saudi Arabia']]) {
    assert.equal(cityFromComponents([component('locality', city), component('country', country)]), `${city}, ${country}`)
  }
})
test('missing city/country never falls back to district or profile', () => {
  assert.throws(() => cityFromComponents([component('administrative_area_level_2', 'Satara'), component('country', 'India')]))
  assert.throws(() => cityFromComponents([component('locality', 'Satara')]))
})
test('manual entry requires an explicit city/country', () => {
  for (const value of [undefined, '', 'Pune', 'Pune\n, India', '  , India', 'Pune,   ']) assert.throws(() => validateManualCity(value))
  assert.equal(validateManualCity(' Satara, India '), 'Satara, India')
})
test('place lookup rejects malformed IDs before making a request', async () => {
  await assert.rejects(resolveRestaurant('../invalid'))
})
test('lookup failure and incomplete data do not manufacture coordinates', async () => {
  const originalFetch = global.fetch, originalKey = process.env.GOOGLE_PLACES_API_KEY
  process.env.GOOGLE_PLACES_API_KEY = 'unit-test-only'
  try {
    global.fetch = async () => new Response('{}', { status: 403 })
    await assert.rejects(resolveRestaurant('test-place'))
    global.fetch = async () => Response.json({ id: 'test-place', displayName: { text: 'Test' } })
    await assert.rejects(resolveRestaurant('test-place'))
    global.fetch = async () => Response.json({ id: 'different-place' })
    await assert.rejects(resolveRestaurant('test-place'))
  } finally {
    global.fetch = originalFetch
    if (originalKey === undefined) delete process.env.GOOGLE_PLACES_API_KEY
    else process.env.GOOGLE_PLACES_API_KEY = originalKey
  }
})


test('successful verification makes one details request for the exact selected ID', async () => {
  const originalFetch = global.fetch, originalKey = process.env.GOOGLE_PLACES_API_KEY
  process.env.GOOGLE_PLACES_API_KEY = 'unit-test-only'
  let calls = 0
  try {
    global.fetch = async (url, options) => {
      calls++
      assert.equal(url, 'https://places.googleapis.com/v1/places/test-place?languageCode=en')
      assert.equal(options.cache, 'no-store')
      return Response.json({ id: 'test-place', displayName: { text: 'Test Restaurant' },
        formattedAddress: 'Satara, India', location: { latitude: 17.68, longitude: 74.01 },
        addressComponents: [component('locality', 'Satara'), component('country', 'India', 'IN')] })
    }
    assert.equal((await resolveRestaurant('test-place')).city, 'Satara, India')
    assert.equal(calls, 1)
  } finally {
    global.fetch = originalFetch
    if (originalKey === undefined) delete process.env.GOOGLE_PLACES_API_KEY
    else process.env.GOOGLE_PLACES_API_KEY = originalKey
  }
})
