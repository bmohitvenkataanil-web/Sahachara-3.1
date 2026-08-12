"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { LatLng, SearchDestination, RouteOption, RouteProfileType } from "@/lib/types/navigation";
import { searchProvider, routingProvider, locationProvider } from "@/lib/services/navigation";
import { MOCK_DESTINATIONS } from "@/lib/constants/mock-navigation-data";

interface NavigationContextType {
  userLocation: LatLng;
  selectedDestination: SearchDestination | null;
  routes: RouteOption[];
  activeRouteId: RouteProfileType;
  activeRoute: RouteOption;
  isNavigating: boolean;
  isSimulating: boolean;
  currentStepIndex: number;
  simulatedPosition: LatLng | null;
  showTraffic: boolean;
  loadingRoutes: boolean;
  
  // Actions
  setSelectedDestination: (dest: SearchDestination | null) => void;
  setActiveRouteId: (id: RouteProfileType) => void;
  setShowTraffic: (show: boolean) => void;
  setIsNavigating: (nav: boolean) => void;
  setIsSimulating: (sim: boolean) => void;
  setCurrentStepIndex: (idx: number | ((prev: number) => number)) => void;
  setSimulatedPosition: (pos: LatLng | null) => void;
  recalculateRoutes: () => Promise<void>;
  searchPlaces: (query: string) => Promise<SearchDestination[]>;
  recenterLocation: () => Promise<LatLng>;
  startNavigation: () => void;
  stopNavigation: () => void;
}

const DEFAULT_LOCATION: LatLng = { lat: 12.9716, lng: 77.5946 };

const NavigationContext = createContext<NavigationContextType | undefined>(undefined);

export function NavigationProvider({ children }: { children: ReactNode }) {
  const [userLocation, setUserLocation] = useState<LatLng>(DEFAULT_LOCATION);
  const [selectedDestination, setSelectedDestination] = useState<SearchDestination | null>(MOCK_DESTINATIONS[0]);
  const [routes, setRoutes] = useState<RouteOption[]>([]);
  const [activeRouteId, setActiveRouteId] = useState<RouteProfileType>("safest");
  const [showTraffic, setShowTraffic] = useState(true);
  const [isNavigating, setIsNavigating] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [simulatedPosition, setSimulatedPosition] = useState<LatLng | null>(null);
  const [loadingRoutes, setLoadingRoutes] = useState(false);

  // Continuous location watch
  useEffect(() => {
    const unwatch = locationProvider.watchLocation((loc) => {
      setUserLocation(loc);
    });
    return () => unwatch();
  }, []);

  // Recalculate OSRM routes when user location or destination changes
  useEffect(() => {
    let active = true;
    const load = async () => {
      const dest = selectedDestination?.coordinates || MOCK_DESTINATIONS[0].coordinates;
      setLoadingRoutes(true);
      try {
        const freshRoutes = await routingProvider.fetchRouteOptions(userLocation, dest);
        if (active) {
          setRoutes(freshRoutes);
        }
      } catch (err) {
        console.error("[NavigationProvider] Route calculation error:", err);
      } finally {
        if (active) setLoadingRoutes(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [userLocation.lat, userLocation.lng, selectedDestination]);

  const activeRoute: RouteOption = routes.find((r) => r.id === activeRouteId) || routes[0] || {
    id: "safest",
    title: "Sahachaara Safe Corridor",
    badge: "Safest 96/100",
    duration: "24 min",
    distance: "14.2 km",
    eta: "5:15 PM",
    trafficDelay: "Clear",
    safetyScore: 96,
    ecoScore: "A Rating",
    coordinates: [userLocation, selectedDestination?.coordinates || userLocation],
    steps: [],
  };

  const recalculateRoutes = async () => {
    const dest = selectedDestination?.coordinates || MOCK_DESTINATIONS[0].coordinates;
    setLoadingRoutes(true);
    const fresh = await routingProvider.fetchRouteOptions(userLocation, dest);
    setRoutes(fresh);
    setLoadingRoutes(false);
  };

  const searchPlaces = async (query: string) => {
    return searchProvider.searchPlaces(query, userLocation);
  };

  const recenterLocation = async () => {
    const loc = await locationProvider.getCurrentLocation();
    setUserLocation(loc);
    return loc;
  };

  const startNavigation = () => {
    setIsNavigating(true);
    setIsSimulating(true);
    setCurrentStepIndex(0);
    if (activeRoute.steps.length > 0) {
      setSimulatedPosition(activeRoute.steps[0].coordinates);
    }
  };

  const stopNavigation = () => {
    setIsNavigating(false);
    setIsSimulating(false);
    setSimulatedPosition(null);
    setCurrentStepIndex(0);
  };

  return (
    <NavigationContext.Provider
      value={{
        userLocation,
        selectedDestination,
        routes,
        activeRouteId,
        activeRoute,
        isNavigating,
        isSimulating,
        currentStepIndex,
        simulatedPosition,
        showTraffic,
        loadingRoutes,
        setSelectedDestination,
        setActiveRouteId,
        setShowTraffic,
        setIsNavigating,
        setIsSimulating,
        setCurrentStepIndex,
        setSimulatedPosition,
        recalculateRoutes,
        searchPlaces,
        recenterLocation,
        startNavigation,
        stopNavigation,
      }}
    >
      {children}
    </NavigationContext.Provider>
  );
}

export function useNavigation() {
  const context = useContext(NavigationContext);
  if (!context) {
    throw new Error("useNavigation must be used within a NavigationProvider");
  }
  return context;
}
