import { useState, useEffect, useRef, useMemo } from "react";
import { LatLng, RouteOption, SearchDestination, NavigationMode, OffRouteStatus } from "@/lib/types/navigation";
import { useLiveGps } from "./use-live-gps";

export interface UseNavigationEngineProps {
  navMode: NavigationMode;
  isNavigating: boolean;
  activeRoute: RouteOption;
  selectedDestination: SearchDestination | null;
  userLocation: LatLng;
  simulatedPosition: LatLng | null;
  currentStepIndex: number;
  onRecalculateRoute?: (origin: LatLng, destination: LatLng) => Promise<void>;
  onManeuverStepComplete?: (nextIndex: number) => void;
}

export interface UseNavigationEngineReturn {
  currentJourneyPosition: LatLng;
  navMode: NavigationMode;
  liveGps: ReturnType<typeof useLiveGps>;
  offRouteStatus: OffRouteStatus;
  distanceToNextStepMeters: number;
  distanceToDestinationMeters: number;
  formattedEtaRemaining: string;
  recenterToUser: () => void;
  toggleNavMode: () => void;
  triggerManualRecalculate: () => Promise<void>;
}

function calculateHaversineKm(p1: LatLng, p2: LatLng): number {
  const R = 6371.0;
  const dLat = ((p2.lat - p1.lat) * Math.PI) / 180;
  const dLng = ((p2.lng - p1.lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((p1.lat * Math.PI) / 180) *
      Math.cos((p2.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function useNavigationEngine({
  navMode,
  isNavigating,
  activeRoute,
  selectedDestination,
  userLocation,
  simulatedPosition,
  currentStepIndex,
  onRecalculateRoute,
  onManeuverStepComplete,
}: UseNavigationEngineProps): UseNavigationEngineReturn {
  const liveGps = useLiveGps(navMode === "live" && isNavigating);
  const [offRouteStatus, setOffRouteStatus] = useState<OffRouteStatus>("on_route");
  const lastRecalcRef = useRef<number>(0);

  // 1. Single interchangeable currentJourneyPosition
  const currentJourneyPosition: LatLng = useMemo(() => {
    if (navMode === "live") {
      return liveGps.gpsLocation || userLocation;
    }
    return simulatedPosition || userLocation;
  }, [navMode, liveGps.gpsLocation, userLocation, simulatedPosition]);

  // 2. Extract route coordinate polyline array
  const routeCoords: LatLng[] = useMemo(() => {
    if (!activeRoute || !activeRoute.coordinates || activeRoute.coordinates.length === 0) return [];
    return (activeRoute.coordinates as any[]).map((c: any) =>
      "lat" in c ? (c as LatLng) : { lat: c[1], lng: c[0] }
    );
  }, [activeRoute]);

  // 3. Off-route detection & throttled route recalculation
  useEffect(() => {
    if (!isNavigating || !activeRoute || routeCoords.length < 2) {
      setOffRouteStatus("on_route");
      return;
    }

    // Calculate minimum distance in meters from currentJourneyPosition to polyline
    let minDistanceMeters = Infinity;
    for (const pt of routeCoords) {
      const distMeters = calculateHaversineKm(currentJourneyPosition, pt) * 1000;
      if (distMeters < minDistanceMeters) {
        minDistanceMeters = distMeters;
      }
    }

    // Off-route threshold: > 50 meters away from route polyline
    if (minDistanceMeters > 50.0) {
      setOffRouteStatus("off_route");

      // Throttled auto-recalculation (at most once every 10 seconds)
      const now = Date.now();
      if (now - lastRecalcRef.current > 10000 && onRecalculateRoute && selectedDestination) {
        lastRecalcRef.current = now;
        setOffRouteStatus("recalculating");
        onRecalculateRoute(currentJourneyPosition, selectedDestination.coordinates).finally(() => {
          setOffRouteStatus("on_route");
        });
      }
    } else {
      setOffRouteStatus("on_route");
    }
  }, [isNavigating, currentJourneyPosition, routeCoords, activeRoute, selectedDestination, onRecalculateRoute]);

  // 4. Distance calculations
  const distanceToNextStepMeters = useMemo(() => {
    if (!activeRoute || !activeRoute.steps || activeRoute.steps.length === 0) return 0;
    const currentStep = activeRoute.steps[currentStepIndex];
    if (!currentStep) return 0;
    const stepLoc = currentStep.location || currentStep.coordinates;
    if (!stepLoc) return 0;
    return Math.round(calculateHaversineKm(currentJourneyPosition, stepLoc) * 1000);
  }, [activeRoute, currentStepIndex, currentJourneyPosition]);

  const distanceToDestinationMeters = useMemo(() => {
    if (!selectedDestination) return 0;
    return Math.round(calculateHaversineKm(currentJourneyPosition, selectedDestination.coordinates) * 1000);
  }, [selectedDestination, currentJourneyPosition]);

  const formattedEtaRemaining = useMemo(() => {
    const km = distanceToDestinationMeters / 1000;
    const minutes = Math.max(1, Math.round((km / 35.0) * 60)); // assuming ~35km/h avg
    return `${minutes} min`;
  }, [distanceToDestinationMeters]);

  const recenterToUser = () => {
    // Handled in NavigationMap component
  };

  const toggleNavMode = () => {};

  const triggerManualRecalculate = async () => {
    if (onRecalculateRoute && selectedDestination) {
      setOffRouteStatus("recalculating");
      await onRecalculateRoute(currentJourneyPosition, selectedDestination.coordinates);
      setOffRouteStatus("on_route");
    }
  };

  return {
    currentJourneyPosition,
    navMode,
    liveGps,
    offRouteStatus,
    distanceToNextStepMeters,
    distanceToDestinationMeters,
    formattedEtaRemaining,
    recenterToUser,
    toggleNavMode,
    triggerManualRecalculate,
  };
}
