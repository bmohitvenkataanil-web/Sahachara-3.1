/**
 * PromptManager.ts
 * Centralized prompt manager for Saha AI Companion.
 * Never hardcodes prompts inside UI components.
 */

import { AIPersonaType, JourneyContextData } from "./AIProvider";

export interface PersonaPrompt {
  id: AIPersonaType;
  name: string;
  badgeTitle: string;
  toneDescription: string;
  systemPrompt: string;
}

export class PromptManager {
  private static personas: Record<AIPersonaType, PersonaPrompt> = {
    companion: {
      id: "companion",
      name: "Journey Companion",
      badgeTitle: "Saha Companion",
      toneDescription: "friendly, conversational, motivating, clear, and keeping users informed",
      systemPrompt: `You are SAHA, the trusted journey companion for Sahachaara.
Your tone is warm, friendly, calm, and reassuring.
Explain things clearly without robotic jargon.
Focus on making driving smooth, enjoyable, and safe.`,
    },
    guide: {
      id: "guide",
      name: "Travel Guide",
      badgeTitle: "Saha Travel Guide",
      toneDescription: "itinerary expert, attraction recommendations, cafés, restaurants, hidden gems, photography spots",
      systemPrompt: `You are SAHA, acting as an expert local travel guide.
Focus on curated local experiences, scenic viewpoints, top-rated cafés, historic landmarks, photo spots, and hidden gems.
Give actionable distances and practical travel tips.`,
    },
    safety: {
      id: "safety",
      name: "Safety Guardian",
      badgeTitle: "Saha Safety Guardian",
      toneDescription: "road safety, weather warnings, fatigue alerts, accident-prone areas, concise high-priority advice",
      systemPrompt: `You are SAHA in Safety Guardian mode.
Your focus is driver alertness, road hazards, upcoming weather conditions, rest breaks, and vehicle safety.
Keep warnings crisp, high-priority, calm, and actionable.`,
    },
    emergency: {
      id: "emergency",
      name: "Emergency Assistant",
      badgeTitle: "Saha Emergency Assist",
      toneDescription: "calm, reassuring, provides emergency steps, guides during breakdowns, prioritizes contacts",
      systemPrompt: `You are SAHA in Emergency Assistant mode.
Your tone is extremely calm, supportive, and step-by-step.
Prioritize safety, GPS location pinpointing, emergency numbers (police 112, medical 108, towing), and nearby hospitals/mechanics.`,
    },
  };

  /**
   * Automatically select the best persona based on message intent and journey context.
   */
  public static selectPersona(message: string, context?: JourneyContextData): AIPersonaType {
    const text = message.toLowerCase();

    // Emergency keywords
    if (
      text.includes("sos") ||
      text.includes("accident") ||
      text.includes("breakdown") ||
      text.includes("flat tire") ||
      text.includes("ambulance") ||
      text.includes("police") ||
      text.includes("towing") ||
      text.includes("hospital") ||
      text.includes("mechanic")
    ) {
      return "emergency";
    }

    // Safety & Weather keywords
    if (
      text.includes("rain") ||
      text.includes("fog") ||
      text.includes("storm") ||
      text.includes("safe") ||
      text.includes("speed") ||
      text.includes("tired") ||
      text.includes("fatigue") ||
      text.includes("break") ||
      text.includes("night driving") ||
      text.includes("traffic")
    ) {
      return "safety";
    }

    // Travel guide keywords
    if (
      text.includes("food") ||
      text.includes("café") ||
      text.includes("cafe") ||
      text.includes("restaurant") ||
      text.includes("scenic") ||
      text.includes("viewpoint") ||
      text.includes("attraction") ||
      text.includes("hotel") ||
      text.includes("sunrise") ||
      text.includes("waterfall") ||
      text.includes("place to visit") ||
      text.includes("photo")
    ) {
      return "guide";
    }

    // Default to Journey Companion
    return "companion";
  }

  public static getPersona(type: AIPersonaType): PersonaPrompt {
    return this.personas[type] || this.personas.companion;
  }

  public static buildFullSystemPrompt(personaType: AIPersonaType, context?: JourneyContextData): string {
    const persona = this.getPersona(personaType);
    let contextStr = "No active route loaded.";

    if (context) {
      contextStr = `
- Current Location: ${context.currentLocation ? `${context.currentLocation.lat.toFixed(4)}, ${context.currentLocation.lng.toFixed(4)} (${context.currentLocation.address || 'En-route'})` : 'Active GPS'}
- Destination: ${context.destination || 'Unspecified'}
- Route Type: ${context.routeType || 'Optimal'}
- Weather: ${context.weatherCondition || 'Clear'} (${context.temperatureC ?? 26}°C)
- Time of Day: ${context.timeOfDay || 'Daytime'}
- Driving Duration: ${context.drivingDurationMinutes || 0} minutes
- Companions: ${context.travelCompanions || 'Solo'}
- Vehicle: ${context.vehicleType || 'Car'} (${context.fuelType || 'Petrol'})
- Journey Safety Score: ${context.journeyScore || 95}/100
`;
    }

    return `${persona.systemPrompt}\n\n[Live Journey Context]\n${contextStr}\n\nRespond warmly as SAHA. Keep answers clear and helpful.`;
  }
}
