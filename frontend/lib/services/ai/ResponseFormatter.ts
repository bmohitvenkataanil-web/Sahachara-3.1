/**
 * ResponseFormatter.ts
 * Formats AI raw responses into rich UI cards and clean markdown text.
 */

import { AICardPayload, ChatMessage, AIPersonaType } from "./AIProvider";

export class ResponseFormatter {
  public static formatMessage(
    rawText: string,
    persona: AIPersonaType = "companion",
    isDemo: boolean = false,
    cards: AICardPayload[] = []
  ): ChatMessage {
    const defaultSuggestions = this.getDefaultSuggestions(persona, rawText);

    return {
      id: `saha-msg-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      role: "assistant",
      content: rawText,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      persona,
      cards,
      suggestions: defaultSuggestions,
      isDemo,
    };
  }

  private static getDefaultSuggestions(persona: AIPersonaType, text: string): string[] {
    const textLower = text.toLowerCase();
    if (persona === "emergency" || textLower.includes("sos") || textLower.includes("emergency")) {
      return ["Call Police (112)", "Call Ambulance (108)", "Nearby Towing", "Share My GPS Location"];
    }
    if (persona === "safety" || textLower.includes("rain") || textLower.includes("fatigue")) {
      return ["Find Rest Stop", "Alternative Safe Route", "Check Weather Ahead", "Safety Tips"];
    }
    if (persona === "guide" || textLower.includes("food") || textLower.includes("café")) {
      return ["Top Rated Cafés", "Scenic Photo Spots", "Gas & EV Station", "Local Specialties"];
    }
    return ["Plan a Trip", "Find Nearby Food", "Safety Status", "Weather Ahead"];
  }
}
