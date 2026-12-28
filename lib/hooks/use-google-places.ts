import { useState, useEffect, useCallback } from 'react';

interface UseGooglePlacesOptions {
  userCity?: string;
  userLocation?: { lat: number; lng: number } | null;
}

export type { RestaurantResult } from "@/types/restaurant"

export interface CityResult {
  place_id: string;
  name: string;
  formatted_address: string;
  city_country: string; // Format: "City Name, Country"
  geometry: {
    location: {
      lat: number;
      lng: number;
    };
  };
}

export const useGooglePlaces = ({ userCity, userLocation }: UseGooglePlacesOptions) => {
  const [googleMapsLoaded, setGoogleMapsLoaded] = useState(false);
  const [autocompleteService, setAutocompleteService] = useState<google.maps.places.AutocompleteService | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Initialize Google Maps services
  useEffect(() => {
    const initializeGoogleServices = () => {
      console.log('🔍 Checking Google Maps availability:', {
        google: !!window.google,
        maps: !!window.google?.maps,
        places: !!window.google?.maps?.places
      });

      if (window.google?.maps?.places) {
        console.log('✅ Google Maps Places API is available');
        setGoogleMapsLoaded(true);
        
        try {
          // Create AutocompleteService instance
          const autocomplete = new window.google.maps.places.AutocompleteService();
          setAutocompleteService(autocomplete);

          console.log('✅ Google Places services initialized successfully');
          setLoading(false);
        } catch (error) {
          console.error('❌ Error initializing Google Places services:', error);
          setError('Failed to initialize Google Places services');
          setLoading(false);
        }
      } else {
        console.log('⏳ Google Maps Places API not ready yet, retrying...');
        // Retry after a short delay
        setTimeout(initializeGoogleServices, 100);
      }
    };

    initializeGoogleServices();
  }, []);

  // Get autocomplete predictions
  const getAutocompletePredictions = useCallback(async (input: string): Promise<google.maps.places.AutocompletePrediction[]> => {
    console.log('🔍 Getting autocomplete predictions for:', input);
    
    if (!autocompleteService || !input.trim()) {
      console.log('❌ Autocomplete service not available or empty input');
      return [];
    }

    return new Promise((resolve) => {
      const request: google.maps.places.AutocompletionRequest = {
        input: input,
        types: ['restaurant', 'food'],
      };

      console.log('📍 User Location:', userLocation);
      console.log('🏙️ User City:', userCity);

      // Add location bias if available
      if (userLocation) {
        request.location = new window.google.maps.LatLng(userLocation.lat, userLocation.lng);
        request.radius = 5000;
        console.log('✅ Using location bias for autocomplete');
      }
      // Keep explicit out-of-city searches intact when no GPS bias is available.

      console.log('📤 Sending autocomplete request:', request);

      autocompleteService.getPlacePredictions(request, (predictions, status) => {
        console.log('📥 Autocomplete response:', { status, predictionsCount: predictions?.length || 0 });
        
        if (status === window.google?.maps?.places?.PlacesServiceStatus?.OK && predictions) {
          console.log('✅ Autocomplete successful, got', predictions.length, 'predictions');
          resolve(predictions);
        } else {
          console.error('❌ Autocomplete failed:', status);
          resolve([]);
        }
      });
    });
  }, [autocompleteService, userLocation, userCity]);

  // Search cities using AutocompleteService
  const searchCities = useCallback(async (query: string): Promise<CityResult[]> => {
    console.log('🔍 Searching cities for:', query);
    
    if (!autocompleteService || !query.trim() || query.length < 2) {
      console.log('❌ Autocomplete service not available or query too short');
      return [];
    }

    return new Promise((resolve) => {
      const request: google.maps.places.AutocompletionRequest = {
        input: query,
        types: ['(cities)'], // Restrict to cities only
      };

      console.log('📤 Sending city search request:', request);

      autocompleteService.getPlacePredictions(request, (predictions, status) => {
        console.log('📥 City search response:', { status, predictionsCount: predictions?.length || 0 });
        
        if (status === window.google?.maps?.places?.PlacesServiceStatus?.OK && predictions) {
          console.log('✅ City search successful, got', predictions.length, 'predictions');
          
          const cities: CityResult[] = predictions.map(prediction => {
            // Extract city and country from description
            const parts = prediction.description.split(', ');
            const cityName = parts[0];
            const country = parts[parts.length - 1]; // Last part is usually country
            const cityCountry = `${cityName}, ${country}`;
            
            return {
              place_id: prediction.place_id,
              name: cityName,
              formatted_address: prediction.description,
              city_country: cityCountry,
              geometry: {
                location: {
                  lat: 0, // Will be filled by getPlaceDetails if needed
                  lng: 0
                }
              }
            };
          });
          
          resolve(cities);
        } else {
          console.error('❌ City search failed:', status);
          resolve([]);
        }
      });
    });
  }, [autocompleteService]);

  return {
    googleMapsLoaded,
    autocompleteService,
    loading,
    error,
    getAutocompletePredictions,
    searchCities,
  };
};
