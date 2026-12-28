// Synthetic fixtures only. Refuses every database except hypertropher-test.
import { createClient } from '@supabase/supabase-js'
import { randomBytes } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'

process.loadEnvFile('.env.development.local')
const url = process.env.NEXT_PUBLIC_SUPABASE_URL
if (url !== 'https://hfrurtkbzzbphqwxeblh.supabase.co') {
  throw new Error('Refusing to seed: expected isolated hypertropher-test project')
}
const options = { auth: { persistSession: false, autoRefreshToken: false } }
const admin = createClient(url, process.env.SUPABASE_SECRET_API_KEY, options)
const checked = async (request) => {
  const { data, error } = await request
  if (error) throw new Error(error.message)
  return data
}
await mkdir('.private', { recursive: true, mode: 0o700 })
let accounts
try { accounts = JSON.parse(await readFile('.private/test-accounts.json', 'utf8')) }
catch (error) { if (error.code !== 'ENOENT') throw error }
if (!accounts) {
  const { users } = await checked(admin.auth.admin.listUsers({ page: 1, perPage: 100 }))
  if (users.length) throw new Error('Existing test users found; refusing to replace credentials')
  accounts = []
  for (const label of ['owner', 'other']) {
    const email = `city-test-${label}@hypertropher.example`
    const password = randomBytes(24).toString('base64url')
    const { user } = await checked(admin.auth.admin.createUser({ email, password, email_confirm: true }))
    accounts.push({ id: user.id, email, password })
    // Persist each success so a later failure never loses created credentials.
    await writeFile('.private/test-accounts.json', JSON.stringify(accounts, null, 2), { mode: 0o600 })
  }
}
if (accounts.length !== 2) throw new Error('Incomplete test-account setup requires review')
await checked(admin.from('users').upsert(accounts.map((a, i) => ({
  id: a.id, email: a.email, name: `TEST ${i ? 'Other' : 'Owner'}`, city: 'Pune, India',
}))))
const restaurantIds = ['11000000-0000-4000-8000-000000000001', '11000000-0000-4000-8000-000000000002']
const dishIds = ['22000000-0000-4000-8000-000000000001', '22000000-0000-4000-8000-000000000002']
await checked(admin.from('restaurants').upsert(restaurantIds.map((id, i) => ({
  id, name: `TEST ${i ? 'Satara' : 'Pune'} Kitchen`, city: `${i ? 'Satara' : 'Pune'}, India`,
  source_type: 'manual', is_cloud_kitchen: true, manual_address: 'Synthetic test fixture',
}))))
await checked(admin.from('dishes').upsert(dishIds.map((id, i) => ({
  id, user_id: accounts[i].id, restaurant_id: restaurantIds[i],
  dish_name: `TEST ${i ? 'Satara Omelette' : 'Pune Chicken'}`, price: 150,
  protein_source: i ? 'Eggs' : 'Chicken', protein_content: 'Assured', taste: 'Assured',
  satisfaction: 'Assured', image_url: null,
}))))
await checked(admin.from('wishlist_items').upsert({ user_id: accounts[0].id, dish_id: dishIds[1] }))

// Verify real Data API + Auth behavior, without touching production.
const guest = createClient(url, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, options)
const guestDishes = await checked(guest.from('dishes').select('id,restaurants(city)'))
if (guestDishes.length !== 2) throw new Error('Guest fixture reads failed')
if ((await checked(guest.from('users').select('id'))).length) throw new Error('Guest can read profiles')
const rejected = await guest.from('restaurants').insert({ name: 'TEST rejected guest', city: 'Pune, India', source_type: 'manual' })
if (!rejected.error) throw new Error('Guest write unexpectedly permitted')
await checked(guest.auth.signInWithPassword({ email: accounts[0].email, password: accounts[0].password }))
const ownProfiles = await checked(guest.from('users').select('id'))
if (ownProfiles.length !== 1 || ownProfiles[0].id !== accounts[0].id) throw new Error('Profile ownership isolation failed')
const foreignEdit = await checked(guest.from('dishes').update({ price: 999 }).eq('id', dishIds[1]).select('id'))
if (foreignEdit.length) throw new Error('Foreign dish update unexpectedly allowed')
const wishlist = await checked(guest.from('wishlist_items').select('dish_id'))
if (wishlist.length !== 1 || wishlist[0].dish_id !== dishIds[1]) throw new Error('Owner wishlist read failed')
const profile = await checked(guest.rpc('get_user_profile_by_id', { user_id_input: accounts[1].id }))
if (profile.name !== 'TEST Other' || Object.keys(profile).some(k => !['name', 'profile_picture_url'].includes(k))) throw new Error('Public contributor RPC contract failed')
await checked(guest.auth.signOut())
console.log('PASS: 2 synthetic users, 2 restaurants, 2 dishes; guest reads, guest write denial, auth, profile isolation, dish ownership, wishlist and contributor RPC verified.')
console.log('Test credentials are saved only in ignored .private/test-accounts.json; no email was sent.')
