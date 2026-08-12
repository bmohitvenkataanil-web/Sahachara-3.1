import { GeneratedItinerary, TripPlanInput, BudgetLevel, VehicleType, TravelersType, FoodPrefType } from "@/lib/types/planner";

export const INTEREST_OPTIONS = [
  { id: "culture", label: "Culture & Heritage", icon: "Landmark" },
  { id: "nature", label: "Nature & Hiking", icon: "Trees" },
  { id: "foodie", label: "Foodie & Local Eats", icon: "Utensils" },
  { id: "photography", label: "Scenic Photography", icon: "Camera" },
  { id: "relaxation", label: "Relaxation & Spa", icon: "Sparkles" },
  { id: "hidden_gems", label: "Hidden Gems", icon: "Compass" },
  { id: "nightlife", label: "Nightlife & Music", icon: "Music" },
  { id: "shopping", label: "Markets & Shopping", icon: "ShoppingBag" },
];

export const VEHICLE_OPTIONS: { id: VehicleType; label: string; desc: string; icon: string }[] = [
  { id: "car", label: "Personal / Rental Car", desc: "Maximum flexibility & road trips", icon: "Car" },
  { id: "ev", label: "Electric Vehicle (EV)", desc: "Eco-friendly with charging stops", icon: "Zap" },
  { id: "motorcycle", label: "Motorcycle / Scooter", desc: "Agile scenic touring", icon: "Bike" },
  { id: "public_transit", label: "Public Transit & Rail", desc: "Bullet train & subway passes", icon: "Train" },
  { id: "flight_rental", label: "Flight + Rental", desc: "Long distance fly & drive", icon: "Plane" },
  { id: "walking", label: "Walking / Cycling", desc: "City center exploring", icon: "Footprints" },
];

export const FOOD_OPTIONS: { id: FoodPrefType; label: string }[] = [
  { id: "anything", label: "Anything / Local Delicacies" },
  { id: "vegetarian", label: "Vegetarian Only" },
  { id: "vegan", label: "Strictly Vegan" },
  { id: "halal", label: "Halal Certified" },
  { id: "kosher", label: "Kosher Options" },
  { id: "gluten_free", label: "Gluten-Free Friendly" },
];

export const BUDGET_LEVELS: { id: BudgetLevel; label: string; range: string; desc: string }[] = [
  { id: "backpacker", label: "Backpacker", range: "$30 – $60 / day", desc: "Hostels, street food & public transit" },
  { id: "moderate", label: "Comfort / Balanced", range: "$120 – $250 / day", desc: "Boutique hotels & curated dining" },
  { id: "luxury", label: "Luxury Experience", range: "$400+ / day", desc: "5-star resorts & private guides" },
  { id: "custom", label: "Custom Budget", range: "Set Custom", desc: "Define your precise daily limit" },
];

export const TRAVELERS_OPTIONS: { id: TravelersType; label: string; desc: string }[] = [
  { id: "solo", label: "Solo Explorer", desc: "Independent journey & flexibility" },
  { id: "couple", label: "Couple / Duo", desc: "Romantic spots & dining" },
  { id: "family", label: "Family Trip", desc: "Kid-friendly & relaxed pace" },
  { id: "friends", label: "Friends Group", desc: "Group activities & nightlife" },
];

/** Mock generator constructing structured itineraries for any input */
export function generateMockItinerary(input: TripPlanInput): GeneratedItinerary {
  const destName = input.destination || "Kyoto & Arashiyama, Japan";
  const daysCount = Math.max(1, Math.min(input.travelDays || 4, 7));

  const sampleCoverImages: Record<string, string> = {
    kyoto: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80",
    switzerland: "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1200&q=80",
    paris: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80",
    tokyo: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=80",
    default: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1200&q=80",
  };

  const lowerDest = destName.toLowerCase();
  const coverImage = lowerDest.includes("kyoto")
    ? sampleCoverImages.kyoto
    : lowerDest.includes("swiss") || lowerDest.includes("zurich")
    ? sampleCoverImages.switzerland
    : lowerDest.includes("paris")
    ? sampleCoverImages.paris
    : lowerDest.includes("tokyo")
    ? sampleCoverImages.tokyo
    : sampleCoverImages.default;

  // Build day-by-day sequence dynamically
  const days = Array.from({ length: daysCount }).map((_, idx) => {
    const dayNum = idx + 1;
    return {
      dayNumber: dayNum,
      title: dayNum === 1 ? "Arrival & Historical Exploration" : dayNum === 2 ? "Cultural Heart & Local Delicacies" : dayNum === 3 ? "Scenic Nature & Hidden Temples" : `Day ${dayNum}: Local Discovery & Leisure`,
      dateStr: `Day ${dayNum}`,
      summary: `Carefully paced itinerary tailored for ${input.travelers} traveler with ${input.foodPreference} dining preferences.`,
      activities: [
        {
          id: `d${dayNum}-a1`,
          time: "09:00 AM",
          period: "morning" as const,
          title: dayNum === 1 ? `Explore ${destName} Historic Heritage` : "Morning Bamboo Grove & Scenic Walk",
          description: `Morning walking tour passing through historic architecture with low crowd volume.`,
          location: `${destName} Central District`,
          duration: "2.5 hrs",
          estimatedCost: input.budgetLevel === "luxury" ? "$85" : "$15",
          category: "culture" as const,
          companionAdvice: "Best visited before 10 AM to avoid peak tourist buses. Free water refill station near entrance.",
          completed: false,
        },
        {
          id: `d${dayNum}-a2`,
          time: "01:00 PM",
          period: "afternoon" as const,
          title: `Curated ${input.foodPreference === "anything" ? "Local Specialty" : input.foodPreference} Lunch`,
          description: `Handpicked dining spot specializing in ${input.foodPreference} options near your transit route.`,
          location: `${destName} Food Court / Market`,
          duration: "1.5 hrs",
          estimatedCost: input.budgetLevel === "luxury" ? "$120" : input.budgetLevel === "backpacker" ? "$12" : "$35",
          category: "food" as const,
          companionAdvice: "Cash and IC card accepted. English & vegetarian menu available on scan.",
          completed: false,
        },
        {
          id: `d${dayNum}-a3`,
          time: "05:30 PM",
          period: "evening" as const,
          title: "Sunset Overlook & Twilight Promenade",
          description: "Relaxing evening walk with panoramic city views and vibrant local evening atmosphere.",
          location: "Observation Point",
          duration: "2 hrs",
          estimatedCost: "$0 (Free)",
          category: "relaxation" as const,
          companionAdvice: "Temperatures drop slightly at dusk. Sahachaara recommends carrying a light windbreaker.",
          completed: false,
        },
      ],
    };
  });

  const dailyAvg = input.budgetLevel === "luxury" ? 450 : input.budgetLevel === "backpacker" ? 45 : 180;
  const totalCost = dailyAvg * daysCount;

  return {
    id: `plan-${Date.now()}`,
    destination: destName,
    coverImage,
    travelDays: daysCount,
    totalCostEstimate: `$${totalCost} USD`,
    input,
    days,
    budgetBreakdown: [
      { category: "Accommodation", amount: Math.round(totalCost * 0.45), percentage: 45, color: "bg-[var(--color-primary)]" },
      { category: "Dining & Food", amount: Math.round(totalCost * 0.25), percentage: 25, color: "bg-[var(--color-secondary)]" },
      { category: "Activities & Sightseeing", amount: Math.round(totalCost * 0.15), percentage: 15, color: "bg-[var(--color-accent)]" },
      { category: "Transit & Fuel", amount: Math.round(totalCost * 0.10), percentage: 10, color: "bg-amber-400" },
      { category: "Emergency Buffer", amount: Math.round(totalCost * 0.05), percentage: 5, color: "bg-emerald-400" },
    ],
    packingCategories: [
      {
        name: "Essentials & Documents",
        iconName: "FileText",
        items: [
          { id: "p1", label: "Passport / ID & Visa confirmation", checked: true },
          { id: "p2", label: "International transit card & cash", checked: true },
          { id: "p3", label: "Sahachaara offline trip map downloaded", checked: false },
        ],
      },
      {
        name: "Electronics & Navigation",
        iconName: "Smartphone",
        items: [
          { id: "p4", label: "Universal power adapter & power bank", checked: false },
          { id: "p5", label: "Camera & extra memory card", checked: false },
        ],
      },
      {
        name: "Apparel & Comfort",
        iconName: "Shirt",
        items: [
          { id: "p6", label: "Comfortable walking shoes (10,000+ steps/day)", checked: true },
          { id: "p7", label: "Weather-appropriate jacket & umbrella", checked: false },
        ],
      },
    ],
  };
}
