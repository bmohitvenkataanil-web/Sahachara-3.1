"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { RouteOption, LatLng } from "@/lib/types/navigation";
import {
  JourneySupportData,
  JourneySupportStatus,
  SupportPOI,
  SafetyConfidenceData,
} from "@/lib/types/journey-support";
import { EMERGENCY_NUMBERS, EmergencyNumber } from "@/lib/constants/navigation-constants";
import { journeySupportService, calculateHaversineKm } from "@/lib/services/navigation/JourneySupportService";

export interface UseJourneySupportReturn {
  status: JourneySupportStatus;
  data: JourneySupportData | null;
  nearestHospital: SupportPOI | null;
  nearestPolice: SupportPOI | null;
  nearestFuel: SupportPOI | null;
  emergencyNumbers: EmergencyNumber[];
  isOnline: boolean;
  refresh: () => Promise<void>;
  safetyConfidence: SafetyConfidenceData | null;
  reportRoadCondition: (category: string, severity: number, description?: string) => Promise<boolean>;
}

export function useJourneySupport(
  activeRoute: RouteOption | null,
  currentPosition: LatLng
): UseJourneySupportReturn {
  const [status, setStatus] = useState<JourneySupportStatus>("loading");
  const [data, setData] = useState<JourneySupportData | null>(null);
  const [safetyConfidence, setSafetyConfidence] = useState<SafetyConfidenceData | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof window !== "undefined" ? navigator.onLine : true
  );

  // Monitor network status changes
  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const lastFetchedPositionRef = useRef<LatLng | null>(null);
  const lastFetchedRouteIdRef = useRef<string | null>(null);
  const dataRef = useRef<JourneySupportData | null>(null);
  const isPendingRef = useRef<boolean>(false);

  // Sync state data to ref
  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  const loadSupport = useCallback(async () => {
    if (!activeRoute) {
      setStatus("no_data");
      setData(null);
      dataRef.current = null;
      setSafetyConfidence(null);
      return;
    }

    const routeChanged = activeRoute.id !== lastFetchedRouteIdRef.current;
    
    // Calculate distance moved since last network fetch
    let movedDistance = Infinity;
    if (lastFetchedPositionRef.current) {
      movedDistance = calculateHaversineKm(currentPosition, lastFetchedPositionRef.current);
    }

    // If route hasn't changed and user moved less than 0.5 km, just recalculate distances locally
    if (!routeChanged && movedDistance < 0.5 && dataRef.current) {
      const updated = journeySupportService.recalculateDistances(
        dataRef.current,
        activeRoute,
        currentPosition,
        dataRef.current.isOfflineMode ? "cache" : "live"
      );
      setData(updated);
      dataRef.current = updated;
      return;
    }

    // If a network fetch is already in progress, do not start another one!
    // Instead, recalculate distances locally using the old data if available.
    if (isPendingRef.current) {
      if (dataRef.current) {
        const updated = journeySupportService.recalculateDistances(
          dataRef.current,
          activeRoute,
          currentPosition,
          dataRef.current.isOfflineMode ? "cache" : "live"
        );
        setData(updated);
        dataRef.current = updated;
      }
      return;
    }

    isPendingRef.current = true;
    setStatus("loading");
    try {
      const res = await journeySupportService.getJourneySupport(activeRoute, currentPosition);
      setStatus(res.status);
      setData(res.data);
      dataRef.current = res.data;
      if (res.status === "live" || res.status === "cached") {
        lastFetchedPositionRef.current = currentPosition;
        lastFetchedRouteIdRef.current = activeRoute.id;
      }

      // Fetch safety confidence segments and scores
      try {
        const safetyResponse = await fetch("/api/safety/confidence", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            routeId: activeRoute.id,
            currentPosition: currentPosition,
            routeGeometry: activeRoute.coordinates,
          }),
        });
        if (safetyResponse.ok) {
          const safetyResult = await safetyResponse.json();
          setSafetyConfidence(safetyResult);
        }
      } catch (se) {
        console.warn("[useJourneySupport] Failed to fetch safety confidence:", se);
      }
    } catch (err) {
      console.warn("Error in useJourneySupport hook:", err);
      setStatus("error");
    } finally {
      isPendingRef.current = false;
    }
  }, [activeRoute, currentPosition]);

  // Load support when active route or online state changes
  useEffect(() => {
    let active = true;
    if (active) {
      loadSupport();
    }
    return () => {
      active = false;
    };
  }, [loadSupport, activeRoute?.id, isOnline]);

  // Helper getters for nearest POI in each of the 3 required categories
  const nearestHospital = useMemo(() => {
    if (!data || !data.hospitals || data.hospitals.length === 0) return null;
    return data.hospitals[0];
  }, [data]);

  const nearestPolice = useMemo(() => {
    if (!data || !data.policeStations || data.policeStations.length === 0) return null;
    return data.policeStations[0];
  }, [data]);

  const nearestFuel = useMemo(() => {
    if (!data || !data.fuelStations || data.fuelStations.length === 0) return null;
    return data.fuelStations[0];
  }, [data]);

  const reportRoadCondition = useCallback(async (
    category: string,
    severity: number,
    description?: string
  ): Promise<boolean> => {
    try {
      const response = await fetch("/api/safety/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          latitude: currentPosition.lat,
          longitude: currentPosition.lng,
          category,
          severity,
          description,
        }),
      });
      if (response.ok) {
        // Force refresh support to sync new local hazards
        await loadSupport();
        return true;
      }
      return false;
    } catch (e) {
      console.error("[useJourneySupport] Failed to submit road condition report:", e);
      return false;
    }
  }, [currentPosition, loadSupport]);

  return {
    status,
    data,
    nearestHospital,
    nearestPolice,
    nearestFuel,
    emergencyNumbers: EMERGENCY_NUMBERS,
    isOnline,
    refresh: loadSupport,
    safetyConfidence,
    reportRoadCondition,
  };
}
