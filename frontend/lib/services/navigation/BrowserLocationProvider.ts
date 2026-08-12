import { ILocationProvider } from "./types";
import { LatLng } from "@/lib/types/navigation";

// Fallback Indian Expressway Coordinates (Bengaluru Tech Corridor)
const DEFAULT_INDIAN_LOCATION: LatLng = { lat: 12.9716, lng: 77.5946 };

export class BrowserLocationProvider implements ILocationProvider {
  async getCurrentLocation(): Promise<LatLng> {
    return new Promise((resolve) => {
      if (typeof window === "undefined" || !navigator.geolocation) {
        resolve(DEFAULT_INDIAN_LOCATION);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        },
        (err) => {
          console.warn("[BrowserLocationProvider] Geolocation query failed:", err.message);
          resolve(DEFAULT_INDIAN_LOCATION);
        },
        { enableHighAccuracy: true, timeout: 8000 }
      );
    });
  }

  watchLocation(
    onUpdate: (location: LatLng, heading?: number | null, speed?: number | null) => void,
    onError?: (error: GeolocationPositionError) => void
  ): () => void {
    if (typeof window === "undefined" || !navigator.geolocation) {
      onUpdate(DEFAULT_INDIAN_LOCATION);
      return () => {};
    }

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        onUpdate(
          { lat: pos.coords.latitude, lng: pos.coords.longitude },
          pos.coords.heading,
          pos.coords.speed
        );
      },
      (err) => {
        if (onError) onError(err);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 3000 }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }
}
