import { NextRequest, NextResponse } from "next/server"
import { checkRateLimit } from "@/lib/rate-limit"
import { LocationError, resolveRestaurant, validateManualCity } from "@/lib/services/restaurant-location"
import { createServiceClient } from "@/lib/supabase/service"
import { cookies } from "next/headers"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  const cookieStore = cookies()
  const supabase = createClient(cookieStore)

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: "You must be logged in to add restaurants." }, { status: 401 })
  }

  if (!checkRateLimit(`restaurant-save:${user.id}`, 20, 60000).allowed) {
    return NextResponse.json({ error: "Too many restaurant saves. Please wait a minute." }, { status: 429 })
  }
  try {
    const body = await request.json()
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new LocationError('Invalid restaurant request.', 400)
    const { type, googleMapsData, manualData, city } = body
    let restaurantData
    if (type === 'google_maps') {
      const resolved = await resolveRestaurant(googleMapsData?.place_id)
      restaurantData = { name: resolved.name, city: resolved.city!, source_type: type,
        place_id: resolved.place_id, google_maps_address: resolved.formatted_address,
        latitude: resolved.geometry.location.lat, longitude: resolved.geometry.location.lng }
    } else if (type === 'manual') {
      if (typeof manualData?.name !== 'string' || !manualData.name.trim() || manualData.name.length > 200) {
        throw new LocationError('Enter a restaurant name.', 400)
      }
      if (manualData.address != null && (typeof manualData.address !== 'string' || manualData.address.length > 1000)) {
        throw new LocationError('Enter a valid restaurant address.', 400)
      }
      restaurantData = { name: manualData.name.trim(), city: validateManualCity(city),
        source_type: type, is_cloud_kitchen: true, manual_address: manualData.address || null }
    } else { throw new LocationError('Select a restaurant or manual entry.', 400) }

    // Authenticate above before using the narrowly scoped privileged write path.
    // A migration revokes direct restaurant writes; public reading stays available.
    const writer = createServiceClient()
    const lookup = () => {
      const query = writer.from('restaurants').select('*')
      return type === 'google_maps'
        ? query.eq('place_id', restaurantData.place_id!)
        : query.eq('source_type', 'manual').eq('city', restaurantData.city).ilike('name',
            restaurantData.name.replace(/[\\%_]/g, '\\$&'))
    }
    const { data: matches, error: lookupError } = await lookup()
    if (lookupError) throw new Error('Restaurant lookup failed.')
    if (matches && matches.length > 1) throw new LocationError('Multiple matching restaurants exist. Please contact support.', 409)
    if (matches?.[0]) {
      if (matches[0].city !== restaurantData.city) {
        throw new LocationError('This restaurant has a conflicting saved city. Please contact support to correct its location.', 409)
      }
      return NextResponse.json({ restaurant: matches[0] })
    }
    const { data, error } = await writer.from('restaurants').insert(restaurantData).select().single()
    if (error?.code === '23505' && type === 'google_maps') {
      const { data: concurrent } = await lookup()
      if (concurrent?.length === 1 && concurrent[0].city === restaurantData.city) {
        return NextResponse.json({ restaurant: concurrent[0] })
      }
    }
    if (error) throw new Error('Failed to create restaurant.')
    return NextResponse.json({ restaurant: data })
  } catch (error) {
    return NextResponse.json({ error: error instanceof LocationError ? error.message : 'Failed to save restaurant.' },
      { status: error instanceof LocationError ? error.status : error instanceof SyntaxError ? 400 : 500 })
  }
}

export async function GET() {
  const cookieStore = cookies()
  const supabase = createClient(cookieStore)

  try {
    const { data, error } = await supabase
      .from('restaurants')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching restaurants:', error)
      return NextResponse.json({ error: "Failed to fetch restaurants." }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error('Server Error:', error)
    return NextResponse.json({ error: "An unexpected error occurred." }, { status: 500 })
  }
}
