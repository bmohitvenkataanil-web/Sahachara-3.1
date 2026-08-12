import { LatLng, SearchDestination, RouteOption, RouteProfileType } from "@/lib/types/navigation";

/**
 * Navigation Map Provider Interface (Provider Abstraction Layer)
 */
export interface IMapProvider {
  initializeMap(container: HTMLElement, options: MapInitOptions): void;
  setStyle(styleUrlOrTheme: string): void;
  flyTo(center: LatLng, zoom?: number, pitch?: number, bearing?: number): void;
  easeTo(center?: LatLng, zoom?: number, pitch?: number, bearing?: number): void;
  zoomIn(): void;
  zoomOut(): void;
  resetCompass(): void;
  drawRoutes(
    routes: RouteOption[],
    activeRouteId: RouteProfileType,
    onSelectRoute?: (id: RouteProfileType) => void,
    isNavigating?: boolean,
    currentPosition?: LatLng | null
  ): void;
  setUserMarker(location: LatLng, heading?: number | null): void;
  removeUserMarker(): void;
  setDestinationMarker(location: LatLng | null): void;
  destroy(): void;
}

export interface MapInitOptions {
  center: LatLng;
  zoom: number;
  theme: "light" | "dark";
  onLoad?: () => void;
  onError?: (err: any) => void;
}

/**
 * Search & Geocoding Provider Interface
 */
export interface ISearchProvider {
  searchPlaces(query: string, proximity?: LatLng): Promise<SearchDestination[]>;
}

/**
 * Routing Provider Interface
 */
export interface IRoutingProvider {
  fetchRouteOptions(origin: LatLng, destination: LatLng): Promise<RouteOption[]>;
}

/**
 * Geolocation Provider Interface
 */
export interface ILocationProvider {
  getCurrentLocation(): Promise<LatLng>;
  watchLocation(
    onUpdate: (location: LatLng, heading?: number | null, speed?: number | null) => void,
    onError?: (error: GeolocationPositionError) => void
  ): () => void;
}
