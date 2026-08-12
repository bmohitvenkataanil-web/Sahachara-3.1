export type BudgetLevel = "backpacker" | "moderate" | "luxury" | "custom";
export type VehicleType = "car" | "ev" | "motorcycle" | "public_transit" | "flight_rental" | "walking";
export type TravelersType = "solo" | "couple" | "family" | "friends";
export type FoodPrefType = "anything" | "vegetarian" | "vegan" | "halal" | "kosher" | "gluten_free";

export interface TripPlanInput {
  destination: string;
  budgetLevel: BudgetLevel;
  customBudgetValue?: string;
  vehicle: VehicleType;
  travelers: TravelersType;
  foodPreference: FoodPrefType;
  interests: string[];
  travelDays: number;
  startDate?: string;
}

export type ActivityPeriod = "morning" | "afternoon" | "evening";

export interface ActivityItem {
  id: string;
  time: string;
  period: ActivityPeriod;
  title: string;
  description: string;
  location: string;
  duration: string;
  estimatedCost: string;
  category: "culture" | "food" | "nature" | "relaxation" | "transit" | "sightseeing";
  companionAdvice?: string;
  completed?: boolean;
}

export interface ItineraryDay {
  dayNumber: number;
  title: string;
  dateStr: string;
  summary: string;
  activities: ActivityItem[];
}

export interface BudgetItem {
  category: "Accommodation" | "Dining & Food" | "Activities & Sightseeing" | "Transit & Fuel" | "Emergency Buffer";
  amount: number;
  percentage: number;
  color: string;
}

export interface PackingCategory {
  name: string;
  iconName: string;
  items: { id: string; label: string; checked: boolean }[];
}

export interface GeneratedItinerary {
  id: string;
  destination: string;
  coverImage: string;
  travelDays: number;
  totalCostEstimate: string;
  input: TripPlanInput;
  days: ItineraryDay[];
  budgetBreakdown: BudgetItem[];
  packingCategories: PackingCategory[];
}
