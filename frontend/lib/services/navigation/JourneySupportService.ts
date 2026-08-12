import { LatLng, RouteOption } from "@/lib/types/navigation";
import {
  SupportPOI,
  SupportCategory,
  JourneySupportData,
  JourneySupportStatus,
} from "@/lib/types/journey-support";
import { SUPPORT_CORRIDOR_RADIUS_KM } from "@/lib/constants/navigation-constants";

const CACHE_PREFIX = "sahachaara_journey_support_v1_";

/**
 * Calculates Haversine distance in kilometers between two lat/lng points.
 */
export function calculateHaversineKm(p1: LatLng, p2: LatLng): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((p2.lat - p1.lat) * Math.PI) / 180;
  const dLon = ((p2.lng - p1.lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((p1.lat * Math.PI) / 180) *
      Math.cos((p2.lat * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export class JourneySupportService {
  /**
   * Main entry point to prepare and retrieve journey support data for a given route and position.
   */
  public async getJourneySupport(
    route: RouteOption,
    currentPosition: LatLng
  ): Promise<{ status: JourneySupportStatus; data: JourneySupportData | null }> {
    const isOnline = typeof window !== "undefined" ? navigator.onLine : true;
    const cacheKey = `${CACHE_PREFIX}${route.id}`;

    // Try reading cached support data first
    const cachedData = this.readCache(cacheKey);

    if (!isOnline) {
      if (cachedData) {
        const updated = this.recalculateDistances(cachedData, route, currentPosition, "cache");
        return { status: "cached", data: updated };
      }
      return { status: "offline_no_cache", data: null };
    }

    // Online: Fetch live support POIs along route corridor from our FastAPI backend proxy
    try {
      const response = await fetch("/api/navigation/journey-support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          routeId: route.id,
          currentPosition: currentPosition,
          routeGeometry: route.coordinates,
        }),
      });

      if (response.ok) {
        const result = await response.json();
        // The backend returns { status: "live" | "cached" | "error", data: JourneySupportData }
        if (result.status !== "error" && result.data) {
          const supportData: JourneySupportData = result.data;
          if (result.message) {
            (supportData as any).message = result.message;
          }
          
          // Cache the freshly retrieved data locally
          this.writeCache(cacheKey, supportData);
          
          return { status: result.status, data: supportData };
        }
      }

      if (cachedData) {
        const updated = this.recalculateDistances(cachedData, route, currentPosition, "cache");
        return { status: "cached", data: updated };
      }
      return { status: "error", data: null };
    } catch (err) {
      console.warn("[JourneySupportService] Backend journey support query failed:", err);
      if (cachedData) {
        const updated = this.recalculateDistances(cachedData, route, currentPosition, "cache");
        return { status: "cached", data: updated };
      }
      return { status: "error", data: null };
    }
  }

  /**
   * Builds a normalized SupportPOI structure with route-relative distance calculation.
   */
  private buildSupportPoi(
    id: string,
    name: string,
    category: SupportCategory,
    poiCoords: LatLng,
    segmentIdx: number,
    routeCoords: LatLng[],
    currentPosition: LatLng,
    source: "live" | "cache" | "fallback"
  ): SupportPOI {
    const distKm = calculateHaversineKm(currentPosition, poiCoords);
    const isAhead = this.checkIsAhead(currentPosition, poiCoords, routeCoords);

    const distStr = distKm.toFixed(1);

    return {
      id,
      name,
      category,
      latitude: poiCoords.lat,
      longitude: poiCoords.lng,
      distanceKm: distKm,
      routeSegment: segmentIdx,
      source,
      cachedAt: new Date().toISOString(),
      isAhead,
      formattedDistance: isAhead ? `${distStr} km ahead` : `${distStr} km away`,
    };
  }

  /**
   * Determines whether a POI coordinate is ahead of the current journey position along the route polyline.
   */
  private checkIsAhead(currentPos: LatLng, poiPos: LatLng, routeCoords: LatLng[]): boolean {
    if (routeCoords.length < 2) return true;

    let currIdx = 0;
    let currMinDist = Infinity;
    let poiIdx = 0;
    let poiMinDist = Infinity;

    for (let i = 0; i < routeCoords.length; i++) {
      const dCurr = calculateHaversineKm(currentPos, routeCoords[i]);
      if (dCurr < currMinDist) {
        currMinDist = dCurr;
        currIdx = i;
      }

      const dPoi = calculateHaversineKm(poiPos, routeCoords[i]);
      if (dPoi < poiMinDist) {
        poiMinDist = dPoi;
        poiIdx = i;
      }
    }

    return poiIdx >= currIdx;
  }

  /**
   * Samples n points evenly along a route polyline.
   */
  private sampleRoutePoints(coords: LatLng[], n: number): LatLng[] {
    if (coords.length <= n) return coords;
    const points: LatLng[] = [];
    const step = (coords.length - 1) / (n - 1);

    for (let i = 0; i < n; i++) {
      const idx = Math.round(i * step);
      points.push(coords[idx]);
    }
    return points;
  }

  /**
   * Extracts LatLng[] array from route coordinates (supporting LatLng[] or [number, number][]).
   */
  private extractLatLngArray(coords: LatLng[] | [number, number][]): LatLng[] {
    if (!coords || coords.length === 0) return [];
    if (typeof coords[0] === "object" && "lat" in coords[0]) {
      return coords as LatLng[];
    }
    return (coords as [number, number][]).map(([lng, lat]) => ({ lat, lng }));
  }

  /**
   * Recalculates route-relative distances for cached journey support data against updated current position.
   */
  public recalculateDistances(
    data: JourneySupportData,
    route: RouteOption,
    currentPos: LatLng,
    source: "cache" | "live" | "fallback"
  ): JourneySupportData {
    const routeCoords = this.extractLatLngArray(route.coordinates);

    const updatedPois: SupportPOI[] = data.pois.map((poi) => {
      const poiPos: LatLng = { lat: poi.latitude, lng: poi.longitude };
      const distKm = calculateHaversineKm(currentPos, poiPos);
      const isAhead = this.checkIsAhead(currentPos, poiPos, routeCoords);

      const distStr = distKm.toFixed(1);

      return {
        ...poi,
        distanceKm: distKm,
        isAhead,
        source,
        formattedDistance: isAhead ? `${distStr} km ahead` : `${distStr} km away`,
      };
    });

    const sorted = this.sortPois(updatedPois);

    return {
      ...data,
      pois: sorted,
      hospitals: sorted.filter((p) => p.category === "hospital"),
      policeStations: sorted.filter((p) => p.category === "police"),
      fuelStations: sorted.filter((p) => p.category === "fuel"),
    };
  }

  /**
   * Sorts POIs prioritizing those that are ahead along the route, then by distance.
   */
  private sortPois(pois: SupportPOI[]): SupportPOI[] {
    return pois.sort((a, b) => {
      if (a.isAhead && !b.isAhead) return -1;
      if (!a.isAhead && b.isAhead) return 1;
      return a.distanceKm - b.distanceKm;
    });
  }

  /**
   * Fallback realistic POIs generated relative to segment center coordinates.
   */
  private generateSeededSegmentPois(
    center: LatLng,
    segmentIdx: number,
    routeCoords: LatLng[],
    currentPosition: LatLng
  ): SupportPOI[] {
    const defaultTemplates: { name: string; category: SupportCategory; latOffset: number; lngOffset: number }[] = [
      { name: "Apollo Highway Care Hospital", category: "hospital", latOffset: 0.012, lngOffset: 0.008 },
      { name: "National Highway Police Station", category: "police", latOffset: 0.008, lngOffset: -0.005 },
      { name: "Indian Oil Highway Express Station", category: "fuel", latOffset: 0.005, lngOffset: 0.003 },
    ];

    return defaultTemplates.map((tmpl, idx) => {
      const poiCoords: LatLng = {
        lat: center.lat + tmpl.latOffset,
        lng: center.lng + tmpl.lngOffset,
      };

      return this.buildSupportPoi(
        `fallback-seg${segmentIdx}-${idx}`,
        tmpl.name,
        tmpl.category,
        poiCoords,
        segmentIdx,
        routeCoords,
        currentPosition,
        "fallback"
      );
    });
  }

  private getDefaultName(category: SupportCategory, brand?: string): string {
    if (brand) return `${brand} Station`;
    switch (category) {
      case "hospital":
        return "City Emergency Hospital";
      case "police":
        return "Highway Police Station";
      case "fuel":
        return "Highway Fuel Station";
    }
  }

  /** Cache I/O */
  private readCache(key: string): JourneySupportData | null {
    if (typeof window === "undefined") return null;
    try {
      const stored = localStorage.getItem(key);
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.warn("[JourneySupportService] LocalStorage read failed:", e);
    }
    return null;
  }

  private writeCache(key: string, data: JourneySupportData): void {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
      console.warn("[JourneySupportService] LocalStorage write failed:", e);
    }
  }
}

export const journeySupportService = new JourneySupportService();
