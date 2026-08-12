/**
 * JourneyContext.ts
 * Manages live travel context for Saha AI Companion.
 */

import { JourneyContextData } from "./AIProvider";

export class JourneyContextStore {
  private static instance: JourneyContextStore;
  private currentContext: JourneyContextData;

  private constructor() {
    this.currentContext = {
      currentLocation: { lat: 17.3850, lng: 78.4867, address: "Hyderabad, India" },
      destination: "Araku Valley",
      currentRouteName: "NH-44 -> NH-516E",
      routeType: "fastest",
      weatherCondition: "Clear",
      temperatureC: 28,
      timeOfDay: "Morning",
      drivingDurationMinutes: 75,
      travelCompanions: "Friends (5 people)",
      vehicleType: "Car",
      fuelType: "Petrol",
      budgetLevel: "moderate",
      interests: ["scenic", "foodie", "waterfalls"],
      journeyScore: 94,
      emergencyContactsCount: 2,
    };
  }

  public static getInstance(): JourneyContextStore {
    if (!JourneyContextStore.instance) {
      JourneyContextStore.instance = new JourneyContextStore();
    }
    return JourneyContextStore.instance;
  }

  public getContext(): JourneyContextData {
    return { ...this.currentContext };
  }

  public updateContext(partial: Partial<JourneyContextData>): void {
    this.currentContext = { ...this.currentContext, ...partial };
  }
}
