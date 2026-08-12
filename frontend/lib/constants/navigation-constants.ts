/**
 * Navigation Constants for Sahachaara Journey Support
 */

/** Radius in kilometers to search for support POIs along the route corridor */
export const SUPPORT_CORRIDOR_RADIUS_KM = 5;

/** Maximum POIs stored per category for a single journey */
export const MAX_SUPPORT_POIS_PER_CATEGORY = 5;

/** Off-route detection threshold in meters */
export const OFF_ROUTE_THRESHOLD_METERS = 50;

/** Minimum cooldown in milliseconds between route recalculations */
export const RECALCULATE_COOLDOWN_MS = 10000;


/** India National Emergency Telephone Numbers (Static & Available Offline) */
export interface EmergencyNumber {
  number: string;
  label: string;
  icon: string;
  description?: string;
}

export const EMERGENCY_NUMBERS: EmergencyNumber[] = [
  {
    number: "112",
    label: "National Emergency",
    icon: "🚨",
    description: "All-in-one emergency helpline across India",
  },
  {
    number: "108",
    label: "Ambulance",
    icon: "🚑",
    description: "Medical emergency ambulance dispatch",
  },
  {
    number: "181",
    label: "Women Helpline",
    icon: "🚺",
    description: "24/7 women safety & emergency assistance",
  },
  {
    number: "1033",
    label: "Highway Assistance",
    icon: "🛣️",
    description: "NHAI highway emergency & breakdown support",
  },
];
