import { LatLng } from "./navigation";
import { EmergencyNumber } from "@/lib/constants/navigation-constants";

export type SupportCategory = "hospital" | "police" | "fuel";

export interface SupportPOI {
  id: string;
  name: string;
  category: SupportCategory;
  latitude: number;
  longitude: number;
  distanceKm: number;
  routeSegment: number;
  source: "live" | "cache" | "fallback";
  cachedAt?: string;
  isAhead: boolean;
  formattedDistance: string;
}

export type JourneySupportStatus =
  | "loading"
  | "live"
  | "cached"
  | "no_data"
  | "offline_no_cache"
  | "error"
  | "unavailable";

export interface JourneySupportData {
  routeId: string;
  cachedAt: string;
  isOfflineMode: boolean;
  pois: SupportPOI[];
  hospitals: SupportPOI[];
  policeStations: SupportPOI[];
  fuelStations: SupportPOI[];
}

export interface RouteSegmentSupport {
  segmentIndex: number;
  centerCoordinates: LatLng;
  pois: SupportPOI[];
}

export interface SafetyConfidenceSegment {
  segment_id: string;
  geometry: LatLng[];
  start_coordinate: LatLng;
  end_coordinate: LatLng;
  support_score: number;
  connectivity_score: number;
  environment_score: number;
  current_condition_score: number | null;
  crowd_observation_score: number;
  safety_confidence: "HIGH" | "MODERATE" | "LOW" | "INSUFFICIENT DATA";
  reasons: string[];
}

export interface GandipetEvidence {
  category: string;
  sourceType: string;
  location: string;
  date: string;
  time?: string;
  confidence: number;
  description: string;
}

export interface GandipetDemoData {
  isActive: boolean;
  riskLevel: "HIGH" | "ELEVATED" | "MODERATE" | "LOW";
  safetyConfidence: number;
  timeWindow: string;
  warningMessage: string;
  disclaimer: string;
  evidence?: GandipetEvidence[];
}

export interface SafetyConfidenceData {
  routeId: string;
  overallConfidence: "HIGH" | "MODERATE" | "LOW" | "INSUFFICIENT DATA";
  overallScore: number;
  reasons: string[];
  segments: SafetyConfidenceSegment[];
  gandipet_demo?: GandipetDemoData;
}
