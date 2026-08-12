/**
 * RecommendationEngine.ts
 * Generates proactive contextual recommendations for Saha AI Companion.
 */

import { AICardPayload, JourneyContextData } from "./AIProvider";

export class RecommendationEngine {
  /**
   * Evaluates current journey context and generates proactive smart recommendations.
   */
  public static generate(context: JourneyContextData): AICardPayload[] {
    const recommendations: AICardPayload[] = [];
    const driveMins = context.drivingDurationMinutes || 0;



    // Weather warnings
    if (context.weatherCondition && (context.weatherCondition.toLowerCase().includes("rain") || context.weatherCondition.toLowerCase().includes("storm"))) {
      recommendations.push({
        id: `rec-rain-${Date.now()}`,
        type: "safety_alert",
        severity: "warning",
        title: "Wet Highway Surface Ahead",
        category: "Weather Alert",
        description: "Rain forecasted 18 km ahead. Maintain a 4-second trailing distance and keep fog lights enabled.",
        distance: "18 km ahead",
        actionLabel: "View Safe Route",
      });
    }

    // Proactive Scenic Viewpoint
    recommendations.push({
      id: `rec-scenic-${Date.now()}`,
      type: "recommendation",
      severity: "info",
      title: "Valley Viewpoint & Coffee Spot",
      category: "Scenic Detour",
      description: "A 4.9★ rated panoramic overlook is just 4 minutes off your main highway path.",
      distance: "5.2 km ahead",
      rating: 4.9,
      actionLabel: "Add Stop",
      payload: {
        location: "Sunrise Valley Overlook",
        estTime: "+4 mins",
      },
    });

    // Fuel station check
    recommendations.push({
      id: `rec-fuel-${Date.now()}`,
      type: "recommendation",
      severity: "info",
      title: context.fuelType === "ev" ? "Fast EV Charging Hub" : "High-Speed Fuel Station",
      category: "Fuel & Service",
      description: context.fuelType === "ev" ? "Tata Power 60kW DC Fast Charger with 4 available bays." : "Indian Oil Super station with free tire nitrogen air.",
      distance: "14 km ahead",
      rating: 4.7,
      actionLabel: "Set Fuel Stop",
    });

    return recommendations;
  }
}
