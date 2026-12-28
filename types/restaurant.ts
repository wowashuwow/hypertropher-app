// types/restaurant.ts
export interface Restaurant {
  id: string
  name: string
  city: string
  sourceType: 'google_maps' | 'manual'
  
  // Google Maps data
  placeId?: string
  googleMapsAddress?: string
  latitude?: number
  longitude?: number
  
  // Manual entry data
  manualAddress?: string
  isCloudKitchen: boolean
  
  verified: boolean
  createdAt: string
  updatedAt: string
}

export interface RestaurantInput {
  city?: string
  type: 'google_maps' | 'manual'
  googleMapsData?: GoogleRestaurantSelection
  manualData?: {
    name: string
    address?: string
    isCloudKitchen: boolean
  }
}

// Autocomplete gives identity/display data; the server resolves location on save.
export type GoogleRestaurantSelection = Pick<RestaurantResult, "place_id" | "name" | "formatted_address">
  & Partial<Pick<RestaurantResult, "city" | "geometry">>

export interface RestaurantResult {
  city?: string
  place_id: string
  name: string
  formatted_address: string
  geometry: {
    location: {
      lat: number
      lng: number
    }
  }
  rating?: number
  user_ratings_total?: number
}

export interface DishAvailabilityChannel {
  id: string
  dishId: string
  channel: 'In-Store' | 'Online'
  deliveryApps?: string[]
}
