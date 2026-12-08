import { useState } from 'react'
import { Linking } from 'react-native'

import * as Location from 'expo-location'
import { showToast } from 'store/use-toast.store'

const LOCATION_TIMEOUT_MS = 10_000
const MAX_ADDRESS_PARTS = 3
const COORD_DECIMALS = 5

function describe(
  place: Location.LocationGeocodedAddress | undefined
): string | null {
  if (!place) {
    return null
  }
  const street = [place.streetNumber, place.street].filter(Boolean).join(' ')
  const parts = [
    place.name !== street ? place.name : null,
    street,
    place.district,
    place.city
  ]
  const unique = [...new Set(parts.filter((p): p is string => !!p))]
  return (
    unique.slice(0, MAX_ADDRESS_PARTS).join(', ') ||
    place.region ||
    place.country ||
    null
  )
}

/** "Use my location": asks permission, reads GPS and turns it into a readable address. */
export function useCurrentLocation(onResolved: (text: string) => void) {
  const [isLocating, setIsLocating] = useState(false)

  const locate = async () => {
    setIsLocating(true)
    try {
      const { status, canAskAgain } =
        await Location.requestForegroundPermissionsAsync()
      if (status !== 'granted') {
        showToast(
          canAskAgain
            ? 'Location permission is needed to fill this in.'
            : 'Location is disabled. Enable it in Settings.',
          'error'
        )
        if (!canAskAgain) {
          Linking.openSettings()
        }
        return
      }

      const position = await Promise.race([
        Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced
        }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('timeout')), LOCATION_TIMEOUT_MS)
        )
      ])
      const [place] = await Location.reverseGeocodeAsync(position.coords)
      const text =
        describe(place) ??
        `${position.coords.latitude.toFixed(COORD_DECIMALS)}, ${position.coords.longitude.toFixed(COORD_DECIMALS)}`
      onResolved(text)
    } catch {
      showToast("Couldn't get your location. Type it in instead.", 'error')
    } finally {
      setIsLocating(false)
    }
  }

  return { isLocating, locate }
}
