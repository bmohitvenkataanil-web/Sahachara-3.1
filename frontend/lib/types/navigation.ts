export type RouteProfileType = "fastest" | "safest" | "scenic" | "fuel_efficient" | "balanced";

export interface LatLng {
  lat: number;
  lng: number;
}

export interface NavigationStep {
  id: string;
  instruction: string;
  distance: string;
  duration: string;
  icon: "straight" | "turn-right" | "turn-left" | "roundabout" | "merge" | "destination" | "left" | "right" | "u_turn";
  coordinates: LatLng;
  maneuver?: string;
  location?: LatLng;
  distance_m?: number;
  duration_s?: number;
}

export type TurnStep = NavigationStep;

export interface RouteOption {
  id: RouteProfileType;
  title: string;
  badge: string;
  icon?: string;
  distance: string; // e.g. "14.2 km"
  duration: string; // e.g. "22 min"
  eta: string;      // e.g. "10:45 AM"
  trafficDelay: string; // e.g. "+3 min traffic"
  safetyScore: number;  // e.g. 98
  ecoScore: string;     // e.g. "-15% CO2"
  coordinates: LatLng[];
  steps: NavigationStep[];
}

export interface SearchDestination {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  coordinates: LatLng;
  distanceFromUser?: string;
}

export type NavigationMode = "live" | "sample";

export type GPSStatus =
  | "idle"
  | "requesting"
  | "active"
  | "denied"
  | "unavailable"
  | "low_accuracy";

export type OffRouteStatus = "on_route" | "off_route" | "recalculating";
