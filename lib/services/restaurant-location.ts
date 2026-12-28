import type { RestaurantResult } from '../../types/restaurant'

export class LocationError extends Error {
  constructor(message: string, public status = 422) { super(message) }
}

interface AddressComponent { longText: string; shortText?: string; types: string[] }

export function cityFromComponents(components: AddressComponent[] = []): string {
  const city = components.find(c => c.types.includes('locality'))
    ?? components.find(c => c.types.includes('postal_town'))
  const country = components.find(c => c.types.includes('country'))
  if (!city?.longText || !country?.longText) {
    throw new LocationError('Google could not determine this restaurant’s city. Retry or add it manually with its city.')
  }
  // Match the country labels returned by the existing city autocomplete.
  const countryName = country.shortText === 'US' ? 'USA' : country.shortText === 'GB' ? 'UK' : country.longText
  return `${city.longText.trim()}, ${countryName.trim()}`
}

export function validateManualCity(city: unknown): string {
  if (typeof city !== 'string' || !/^[^,\n]{1,100}, [^,\n]{1,100}$/.test(city.trim())) {
    throw new LocationError('Select the restaurant’s city, including its country.')
  }
  const [name, country] = city.split(',').map(part => part.trim())
  if (!name || !country) throw new LocationError('Select the restaurant’s city, including its country.')
  return `${name}, ${country}`
}

export async function resolveRestaurant(placeId: unknown): Promise<RestaurantResult> {
  if (typeof placeId !== 'string' || !/^[A-Za-z0-9_-]{5,255}$/.test(placeId)) {
    throw new LocationError('Select a valid Google Maps restaurant.', 400)
  }
  const key = process.env.GOOGLE_PLACES_API_KEY
  if (!key) throw new LocationError('Restaurant location lookup is not configured.', 503)
  let response: Response
  try {
    response = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?languageCode=en`, {
      headers: { 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': 'id,displayName,addressComponents,formattedAddress,location' },
      signal: AbortSignal.timeout(10000), cache: 'no-store',
    })
  } catch { throw new LocationError('Restaurant lookup failed. Please retry.', 503) }
  if (!response.ok) throw new LocationError('Google could not verify this restaurant. Please retry.', 503)
  const data = await response.json()
  const lat = data.location?.latitude, lng = data.location?.longitude
  if (data.id !== placeId || !data.displayName?.text || !Number.isFinite(lat) || !Number.isFinite(lng)
    || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    throw new LocationError('Google returned incomplete restaurant details. Please retry.')
  }
  return { place_id: data.id, name: data.displayName.text, formatted_address: data.formattedAddress,
    city: cityFromComponents(data.addressComponents), geometry: { location: { lat, lng } } }
}
