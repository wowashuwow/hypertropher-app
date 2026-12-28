// Reuse an existing Playwright installation through TEST_PLAYWRIGHT_PATH.
// Development: local test server on 3102. Production check: test-config build on 3104.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const { chromium } = require(process.env.TEST_PLAYWRIGHT_PATH || 'playwright')
process.loadEnvFile('.env.development.local')
assert.equal(process.env.NEXT_PUBLIC_SUPABASE_URL, 'https://hfrurtkbzzbphqwxeblh.supabase.co')

;(async () => {
  const production = process.env.TEST_APP_MODE === 'production'
  const base = production ? 'http://127.0.0.1:3104' : 'http://127.0.0.1:3102'
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
  const otpRequests = []
  page.on('request', request => {
    if (request.url().includes('/api/auth/login') || request.url().includes('/auth/v1/otp')) otpRequests.push(request.url())
  })
  try {
    await page.goto(base + '/signup')
    if (production) {
      await page.getByRole('button', { name: 'Log in', exact: true }).click()
      await page.locator('#loginEmail').waitFor()
      assert.equal(await page.locator('#testPassword').count(), 0)
      assert.equal(await page.getByText(/Local test project/).count(), 0)
      // A query string cannot enable the development-only branch.
      await page.goto(base + '/signup?testPasswordLogin=true')
      await page.getByRole('button', { name: 'Log in', exact: true }).click()
      assert.equal(await page.locator('#testPassword').count(), 0)
      console.log('PASS: production-mode login remains OTP-only, even when built against the test project.')
      return
    }

    const credentials = fs.readFileSync('.private/manual-test-login.txt', 'utf8')
    const email = credentials.match(/^Email: (.+)$/m)[1]
    const password = credentials.match(/^Password: (.+)$/m)[1]
    await page.locator('#testPassword').waitFor()
    await page.locator('#loginEmail').fill(email)
    await page.locator('#testPassword').fill('deliberately-incorrect-password')
    await page.getByRole('button', { name: 'Log In', exact: true }).click()
    await page.getByText('Invalid email or test password.', { exact: true }).waitFor()
    assert.ok(page.url().endsWith('/signup'))
    const anonymousProfile = await page.request.get(base + '/api/users')
    assert.equal(anonymousProfile.status(), 401)

    await page.locator('#testPassword').fill(password)
    await page.getByRole('button', { name: 'Log In', exact: true }).click()
    await page.waitForURL('**/app', { timeout: 30000 })
    const profileResponse = await page.request.get(base + '/api/users')
    assert.equal(profileResponse.status(), 200)
    const profile = await profileResponse.json()
    assert.equal(profile.email, email)
    assert.equal(profile.name, 'Ashutosh Test')
    assert.equal(otpRequests.length, 0, 'Password login must never request an OTP')
    await page.goto(base + '/add-dish')
    await page.getByText('Add a Dish You Found', { exact: true }).waitFor()
    console.log('PASS: incorrect password rejected; correct password creates a real session; own profile and protected Add Dish accessible; no OTP/email requests.')
  } finally {
    await browser.close()
  }
})().catch(error => { console.error(error.message); process.exitCode = 1 })
