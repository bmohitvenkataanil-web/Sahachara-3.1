"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/context/auth-context";
import {
  NavigationMap,
  DestinationSearch,
  SearchResults,
  RoutePreview,
  NavigationHUD,
  NavigationControls,
  NavigationAlerts,
} from "@/components/navigation";
import {
  geolocationManager,
  navigationAPI,
  NavigationEngine,
} from "@/lib/services/navigation";
import { LatLng, RouteOption, RouteProfileType, SearchDestination } from "@/lib/types/navigation";
import { ExpandableJourneySupport } from "@/components/navigation/expandable-journey-support";
import { useAICompanion } from "@/lib/context/ai-companion-context";

export default function NavigationPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { updateJourneyContext } = useAICompanion();

  // Authentication check
  useEffect(() => {
    if (!loading && !user) {
      router.replace("/auth/sign-in");
    }
  }, [user, loading, router]);

  // Navigation State
  const [userLocation, setUserLocation] = useState<LatLng | null>(null);
  const [heading, setHeading] = useState<number | null>(null);
  const [selectedDestination, setSelectedDestination] = useState<SearchDestination | null>(null);
  const [searchResults, setSearchResults] = useState<SearchDestination[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const [routes, setRoutes] = useState<RouteOption[]>([]);
  const [activeRouteId, setActiveRouteId] = useState<RouteProfileType>("safest");
  const [loadingRoutes, setLoadingRoutes] = useState(false);

  const [isNavigating, setIsNavigating] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [alertState, setAlertState] = useState<"recalculating" | "arrived" | "off_route" | null>(null);
  const [followUser, setFollowUser] = useState(true);

  const engineRef = useRef<NavigationEngine>(new NavigationEngine());

  // Initialize GPS location tracking
  useEffect(() => {
    geolocationManager.requestCurrentPosition().then((pos) => {
      setUserLocation(pos);
    }).catch(() => {
      // Default fallback Hyderabad center
      setUserLocation({ lat: 17.3850, lng: 78.4867 });
    });

    geolocationManager.startWatching((pos, head) => {
      setUserLocation(pos);
      setHeading(head);
      engineRef.current.updateUserPosition(pos);
    });

    return () => {
      geolocationManager.stopWatching();
    };
  }, []);

  // Initialize NavigationEngine listeners
  useEffect(() => {
    const engine = engineRef.current;
    engine.setCallbacks({
      onStateChange: (state) => {
        if (state === "recalculating") {
          setAlertState("recalculating");
        } else if (state === "arrived") {
          setAlertState("arrived");
        } else if (state === "navigating") {
          setAlertState(null);
        }
      },
      onStepChange: (idx) => {
        setCurrentStepIndex(idx);
      },
      onReroute: (newRoutes) => {
        setRoutes(newRoutes);
        setAlertState(null);
      },
      onArrival: () => {
        setAlertState("arrived");
      },
    });
  }, []);

  // Search destination debounced handler
  const handleSearchQueryChange = useCallback(async (query: string) => {
    if (!query || query.trim().length < 2) {
      setSearchResults([]);
      return;
    }
    setIsSearching(true);
    try {
      const results = await navigationAPI.searchPlaces(query, userLocation);
      setSearchResults(results);
    } catch {
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  }, [userLocation]);

  // Select destination and calculate routes
  const handleSelectDestination = async (dest: SearchDestination) => {
    setSelectedDestination(dest);
    setSearchResults([]);

    const origin = userLocation || { lat: 17.3850, lng: 78.4867 };
    setLoadingRoutes(true);
    try {
      const calculatedRoutes = await navigationAPI.calculateRoutes(origin, dest.coordinates);
      setRoutes(calculatedRoutes);
      setActiveRouteId("safest");

      // Update Saha AI journey context
      updateJourneyContext({
        currentLocation: { lat: origin.lat, lng: origin.lng, address: "Current GPS Location" },
        destination: dest.title,
        routeType: "fastest",
      });
    } catch (err) {
      console.error("Failed to load Valhalla routes:", err);
    } finally {
      setLoadingRoutes(false);
    }
  };

  const handleClearDestination = () => {
    setSelectedDestination(null);
    setRoutes([]);
    setSearchResults([]);
    setIsNavigating(false);
    engineRef.current.stopNavigation();
  };

  // Start active navigation
  const handleStartNavigation = () => {
    const activeRoute = routes.find((r) => r.id === activeRouteId) || routes[0];
    if (!activeRoute) return;

    setIsNavigating(true);
    setFollowUser(true);
    engineRef.current.startNavigation(activeRoute, userLocation || undefined);
  };

  // End active navigation
  const handleEndNavigation = () => {
    setIsNavigating(false);
    setAlertState(null);
    engineRef.current.stopNavigation();
  };

  const activeRoute = routes.find((r) => r.id === activeRouteId) || routes[0];

  return (
    <div className="relative w-full h-full min-h-[100dvh] bg-slate-950 overflow-hidden select-none">
      {/* 1. Base Map (MapLibre GL Vector Map) */}
      <NavigationMap
        userLocation={userLocation}
        heading={heading}
        selectedDestination={selectedDestination}
        routes={routes}
        activeRouteId={activeRouteId}
        isNavigating={isNavigating}
        onSelectRoute={(id) => setActiveRouteId(id)}
        followUser={followUser}
      />

      {/* 2. Top Controls Layer: Search & Alerts */}
      <div className="absolute top-0 left-0 right-0 z-30 p-4 pt-safe pointer-events-none space-y-2">
        {!isNavigating && (
          <div className="pointer-events-auto w-full">
            <DestinationSearch
              onSelectDestination={handleSelectDestination}
              onClearDestination={handleClearDestination}
              selectedDestination={selectedDestination}
              onSearchQueryChange={handleSearchQueryChange}
              isSearching={isSearching}
            />

            <SearchResults
              results={searchResults}
              onSelect={handleSelectDestination}
              isLoading={isSearching}
            />
          </div>
        )}

        {/* Floating Notification Alerts */}
        <div className="pointer-events-auto">
          <NavigationAlerts type={alertState} />
        </div>
      </div>

      {/* 3. Floating Map Controls (Zoom / Recenter) */}
      {!isNavigating && (
        <div className="absolute right-4 top-20 z-20">
          <NavigationControls
            onRecenter={() => setFollowUser(true)}
          />
        </div>
      )}

      {/* 4. Active Navigation HUD Overlay */}
      {isNavigating && activeRoute && (
        <div className="absolute inset-0 z-40">
          <NavigationHUD
            activeRoute={activeRoute}
            currentStepIndex={currentStepIndex}
            onEndNavigation={handleEndNavigation}
            onRecenter={() => setFollowUser(true)}
          />
        </div>
      )}

      {/* 5. Bottom Sheet: Route Preview Options */}
      {!isNavigating && selectedDestination && routes.length > 0 && (
        <div className="absolute bottom-0 left-0 right-0 z-30 pointer-events-auto">
          <RoutePreview
            selectedDestination={selectedDestination}
            routes={routes}
            activeRouteId={activeRouteId}
            onSelectRoute={(id) => setActiveRouteId(id)}
            onStartNavigation={handleStartNavigation}
            isLoading={loadingRoutes}
          />
        </div>
      )}

      {/* 6. Expandable Emergency Journey Support Drawer */}
      {isNavigating && activeRoute && (
        <div className="absolute bottom-20 left-4 right-4 z-30 pointer-events-auto">
          <ExpandableJourneySupport
            activeRoute={activeRoute}
            currentPosition={userLocation || { lat: 17.3850, lng: 78.4867 }}
          />
        </div>
      )}
    </div>
  );
}
