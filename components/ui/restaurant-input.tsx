"use client"

import { useState, useEffect } from "react"
import { Search, MapPin, Plus, AlertCircle, MapPinIcon, Cloud } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { CitySearchInput } from "./city-search-input"
import { RestaurantSearchInput } from "./restaurant-search-input"
import type { RestaurantInput } from "@/types/restaurant"
import type { GoogleRestaurantSelection } from "@/types/restaurant"
import { cn } from "@/lib/utils"

interface RestaurantInputProps {
  value: RestaurantInput | null
  onChange: (value: RestaurantInput | null) => void
  userCity: string
  userLocation: { lat: number; lng: number } | null
  disabled?: boolean
  className?: string
  // Location permission props
  locationPermissionGranted?: boolean
  locationPermissionRequested?: boolean
  locationError?: string | null
  locationErrorType?: string | null
  locationErrorBrowser?: string | null
  onRequestLocationPermission?: () => void
}

export function RestaurantInput({
  value,
  onChange,
  userCity,
  userLocation,
  disabled = false,
  className,
  locationPermissionGranted = false,
  locationPermissionRequested = false,
  locationError = null,
  locationErrorType = null,
  locationErrorBrowser = null,
  onRequestLocationPermission,
}: RestaurantInputProps) {
  const [isManualEntry, setIsManualEntry] = useState(value?.type === 'manual')
  const [selectedGoogleMapsRestaurant, setSelectedGoogleMapsRestaurant] = useState<GoogleRestaurantSelection | null>(
    value?.type === 'google_maps' && value.googleMapsData
      ? { ...value.googleMapsData, city: value.city }
      : null
  )
  const [inputValue, setInputValue] = useState(
    value?.type === 'google_maps' && value.googleMapsData ? value.googleMapsData.name : ''
  )
  const [manualCityPending, setManualCityPending] = useState(false)
  const [manualData, setManualData] = useState({
    name: value?.type === 'manual' && value.manualData ? value.manualData.name : '',
    city: value?.type === 'manual' ? value.city || '' : '',
    address: value?.manualData?.address,
  })

  // Update parent component when selection changes
  useEffect(() => {
    if (isManualEntry) {
      onChange({ type: 'manual', city: manualCityPending ? '' : manualData.city, manualData: { name: manualData.name, address: manualData.address, isCloudKitchen: true } })
    } else {
      if (selectedGoogleMapsRestaurant) {
        onChange({
          type: 'google_maps',
          city: selectedGoogleMapsRestaurant.city,
          googleMapsData: selectedGoogleMapsRestaurant,
        })
      } else {
        onChange(null)
      }
    }
  }, [isManualEntry, selectedGoogleMapsRestaurant, manualData, manualCityPending, onChange])

  const handleGoogleMapsSelect = (result: GoogleRestaurantSelection | null) => {
    setSelectedGoogleMapsRestaurant(result)
    if (result) {
      setInputValue(result.name)
    }
  }

  const handleInputChange = (newValue: string) => {
    setInputValue(newValue)
    // Clear selected restaurant when user manually edits
    if (selectedGoogleMapsRestaurant && selectedGoogleMapsRestaurant.name !== newValue) {
      setSelectedGoogleMapsRestaurant(null)
    }
  }

  return (
    <div className={cn("space-y-3", className)}>
      <Label className="text-base font-semibold">Select Restaurant *</Label>
      {value?.city && <p className="text-sm text-foreground" role="status">
        Restaurant city: {value.city}{value.city !== userCity && ` · Browsing city: ${userCity}`}
      </p>}
      
      {!isManualEntry ? (
        <div className="space-y-3 p-4 border border-border rounded-lg bg-muted/30">
          {/* Location Permission Request */}
          {!locationPermissionGranted && (
            <div className="p-3 bg-card border border-border rounded-lg">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">
                    Find restaurants near you
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Allow location access to see restaurants ranked by distance from your current location.
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    onClick={onRequestLocationPermission}
                    className="mt-2"
                    disabled={disabled}
                  >
                    Allow Location Access
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Location Error Messages */}
          {locationError && (
            <div className="p-3 border border-destructive/40 bg-destructive/10 rounded-lg">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-destructive" />
                <div className="text-sm text-foreground">
                  <p className="font-medium">
                    {locationErrorType === 'BROWSER_LEVEL_DENIED'
                      ? 'Location Access Blocked'
                      : 'Location Access Denied'
                    }
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {locationError}
                  </p>
                  {locationErrorType === 'BROWSER_LEVEL_DENIED' && (
                    <Button
                      type="button"
                      size="sm"
                      onClick={onRequestLocationPermission}
                      className="mt-2"
                      variant="destructive"
                      disabled={disabled}
                    >
                      Try Again After Fixing Settings
                    </Button>
                  )}
                  {locationErrorType === 'USER_DENIED' && (
                    <Button
                      type="button"
                      size="sm"
                      onClick={onRequestLocationPermission}
                      className="mt-2"
                      disabled={disabled}
                    >
                      Allow Location Access
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}

          {locationPermissionGranted && (
            <div className="p-3 bg-card border border-border rounded-lg">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                <div className="text-sm text-foreground">
                  <p className="font-medium">Location Access Granted</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Searching restaurants near your location for better results.
                  </p>
                </div>
              </div>
            </div>
          )}
          
          <RestaurantSearchInput
            value={inputValue}
            onChange={handleInputChange}
            onSelect={handleGoogleMapsSelect}
            userCity={userCity}
            userLocation={userLocation}
            disabled={disabled}
          />
          
          {selectedGoogleMapsRestaurant && (
            <div className="p-3 border border-border rounded-md bg-background">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <div className="text-sm">
                  <p className="font-medium">{selectedGoogleMapsRestaurant.name}</p>
                  <p className="text-muted-foreground text-xs">{selectedGoogleMapsRestaurant.formatted_address}</p>
                </div>
              </div>
            </div>
          )}
          
          <div className="text-center">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsManualEntry(true)}
              className="text-muted-foreground hover:text-foreground h-auto py-2 px-3 whitespace-normal text-center"
              disabled={disabled}
            >
              <Plus className="w-4 h-4 mr-2 flex-shrink-0" />
              <span className="text-xs sm:text-sm">Can&apos;t find the restaurant? Must be a cloud kitchen. Add it manually.</span>
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-3 p-4 border border-border rounded-lg bg-muted/30">
          <div className="flex items-center gap-2">
            <Cloud className="w-4 h-4 text-muted-foreground" />
            <Label className="text-sm font-medium">Cloud Kitchen Entry</Label>
          </div>
          
          <div className="space-y-3">
            <div>
              <Label htmlFor="manual-restaurant-name">Restaurant Name *</Label>
              <Input
                id="manual-restaurant-name"
                value={manualData.name}
                onChange={(e) => setManualData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Enter restaurant name"
                required
                disabled={disabled}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="manual-restaurant-city">Restaurant city *</Label>
              <CitySearchInput id="manual-restaurant-city" onSelectionPendingChange={setManualCityPending} value={manualData.city} onChange={(city) => setManualData(prev => ({ ...prev, city }))} disabled={disabled} />
              <p className="text-xs text-muted-foreground">Choose where this kitchen is located, even if you browse another city.</p>
            </div>
            <div className="text-center">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setIsManualEntry(false)}
                className="text-muted-foreground hover:text-foreground"
                disabled={disabled}
              >
                <Search className="w-4 h-4 mr-2" />
                Search on Google Maps instead
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
