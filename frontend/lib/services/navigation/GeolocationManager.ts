import { LatLng } from "@/lib/types/navigation";

export type LocationUpdateCallback = (
  position: LatLng,
  heading: number | null,
  speed: number | null,
  accuracy: number
) => void;

export type LocationErrorCallback = (error: GeolocationPositionError) => void;

export class GeolocationManager {
  private watchId: number | null = null;
  private lastPosition: LatLng | null = null;
  private permissionState: PermissionState | "unknown" = "unknown";

  constructor() {
    this.checkPermission();
  }

  async checkPermission(): Promise<PermissionState | "unknown"> {
    if (typeof window === "undefined" || !navigator.permissions) {
      return "unknown";
    }
    try {
      const status = await navigator.permissions.query({ name: "geolocation" as any });
      this.permissionState = status.state;
      status.onchange = () => {
        this.permissionState = status.state;
      };
      return status.state;
    } catch {
      return "unknown";
    }
  }

  requestCurrentPosition(): Promise<LatLng> {
    return new Promise((resolve, reject) => {
      if (typeof window === "undefined" || !navigator.geolocation) {
        reject(new Error("Geolocation API not supported in browser environment"));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords: LatLng = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          this.lastPosition = coords;
          resolve(coords);
        },
        (err) => reject(err),
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 5000 }
      );
    });
  }

  startWatching(onUpdate: LocationUpdateCallback, onError?: LocationErrorCallback): void {
    this.stopWatching();

    if (typeof window === "undefined" || !navigator.geolocation) {
      if (onError) {
        onError({
          code: 2,
          message: "Geolocation unsupported",
          PERMISSION_DENIED: 1,
          POSITION_UNAVAILABLE: 2,
          TIMEOUT: 3,
        } as GeolocationPositionError);
      }
      return;
    }

    this.watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const coords: LatLng = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        this.lastPosition = coords;

        const heading = pos.coords.heading !== null && !isNaN(pos.coords.heading) ? pos.coords.heading : null;
        const speed = pos.coords.speed !== null && !isNaN(pos.coords.speed) ? pos.coords.speed : null;
        const accuracy = pos.coords.accuracy || 10;

        onUpdate(coords, heading, speed, accuracy);
      },
      (err) => {
        if (onError) onError(err);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 2000 }
    );
  }

  stopWatching(): void {
    if (this.watchId !== null && typeof window !== "undefined" && navigator.geolocation) {
      navigator.geolocation.clearWatch(this.watchId);
      this.watchId = null;
    }
  }

  getLastKnownPosition(): LatLng | null {
    return this.lastPosition;
  }
}

export const geolocationManager = new GeolocationManager();
