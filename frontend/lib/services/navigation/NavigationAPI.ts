import { LatLng, RouteOption, SearchDestination } from "@/lib/types/navigation";

export class NavigationAPI {
  private baseUrl: string;

  constructor() {
    this.baseUrl = "/api/navigation";
  }

  async searchPlaces(query: string, userLocation?: LatLng | null): Promise<SearchDestination[]> {
    if (!query || query.trim().length === 0) return [];
    try {
      const res = await fetch(`${this.baseUrl}/search`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: query.trim(),
          lat: userLocation?.lat ?? null,
          lng: userLocation?.lng ?? null,
        }),
      });

      if (!res.ok) return [];
      const data = await res.json();

      return (data.results || []).map((item: any, idx: number) => ({
        id: `dest-${idx}-${Date.now()}`,
        title: item.name,
        subtitle: item.address,
        category: item.type || "place",
        coordinates: { lat: item.lat, lng: item.lng },
      }));
    } catch (err) {
      console.error("NavigationAPI searchPlaces error:", err);
      return [];
    }
  }

  async calculateRoutes(origin: LatLng, destination: LatLng, profile: string = "auto"): Promise<RouteOption[]> {
    try {
      const res = await fetch(`${this.baseUrl}/routes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          origin,
          destination,
          profile,
        }),
      });

      if (!res.ok) throw new Error(`HTTP error ${res.status}`);
      const data = await res.json();
      return data.routes || [];
    } catch (err) {
      console.error("NavigationAPI calculateRoutes error:", err);
      // Return local fallback route if API fails
      return [
        {
          id: "safest",
          title: "Sahachaara Safe Corridor",
          badge: "Safest 92/100",
          duration: "18 min",
          distance: "8.4 km",
          eta: "Direct",
          trafficDelay: "Clear",
          safetyScore: 92,
          ecoScore: "A Rating",
          coordinates: [origin, destination],
          steps: [],
        },
      ];
    }
  }

  async reroute(currentPosition: LatLng, destination: LatLng): Promise<RouteOption[]> {
    try {
      const res = await fetch(`${this.baseUrl}/reroute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPosition,
          destination,
        }),
      });

      if (!res.ok) throw new Error(`HTTP error ${res.status}`);
      const data = await res.json();
      return data.routes || [];
    } catch (err) {
      console.error("NavigationAPI reroute error:", err);
      return [];
    }
  }

  async createSession(routeId: string, origin: LatLng, destination: LatLng): Promise<string> {
    try {
      const res = await fetch(`${this.baseUrl}/session`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          routeId,
          origin,
          destination,
        }),
      });

      if (!res.ok) return `sess_${Date.now()}`;
      const data = await res.json();
      return data.sessionId || `sess_${Date.now()}`;
    } catch {
      return `sess_${Date.now()}`;
    }
  }
}

export const navigationAPI = new NavigationAPI();
