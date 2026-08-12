/**
 * AIProvider.ts
 * Clean modular provider-based interface for Saha AI Companion.
 * No React component directly communicates with Gemini. Every request goes through AIProvider.
 */

export type AIPersonaType = "companion" | "guide" | "safety" | "emergency";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: string;
  persona?: AIPersonaType;
  cards?: AICardPayload[];
  suggestions?: string[];
  isDemo?: boolean;
}

export interface AICardPayload {
  id: string;
  type: "itinerary" | "recommendation" | "safety_alert" | "budget" | "emergency_action" | "packing";
  title: string;
  category?: string;
  description?: string;
  rating?: number;
  distance?: string;
  actionLabel?: string;
  severity?: "info" | "warning" | "critical";
  payload?: any;
}

export interface JourneyContextData {
  currentLocation?: { lat: number; lng: number; address?: string };
  destination?: string;
  currentRouteName?: string;
  routeType?: "fastest" | "scenic" | "eco" | "ev_charging";
  weatherCondition?: string;
  temperatureC?: number;
  timeOfDay?: string;
  drivingDurationMinutes?: number;
  travelCompanions?: string;
  vehicleType?: string;
  fuelType?: string;
  budgetLevel?: string;
  interests?: string[];
  journeyScore?: number;
  emergencyContactsCount?: number;
}

export interface ChatOptions {
  message: string;
  persona?: AIPersonaType;
  context?: JourneyContextData;
  history?: ChatMessage[];
  signal?: AbortSignal;
}

export interface PlanTripOptions {
  prompt: string;
  context?: JourneyContextData;
}

export interface AIProviderInterface {
  name: string;
  chat(options: ChatOptions): Promise<ChatMessage>;
  planTrip(options: PlanTripOptions): Promise<any>;
  generateRecommendations(context: JourneyContextData): Promise<AICardPayload[]>;
  isDemoMode(): boolean;
}
