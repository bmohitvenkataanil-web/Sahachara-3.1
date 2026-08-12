"use client";

import React, { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { RouteOption, LatLng, RouteProfileType } from "@/lib/types/navigation";
import { MapLibreProvider } from "@/lib/services/navigation/MapLibreProvider";
import type { Map as MapLibreMapInstance } from "maplibre-gl";

export interface MapLibreMapProps {
  userLocation: LatLng | null;
  destinationLocation?: LatLng | null;
  routes: RouteOption[];
  activeRouteId: RouteProfileType;
  showTraffic: boolean;
  isNavigating: boolean;
  simulatedPosition?: LatLng | null;
  heading?: number | null;
  isFollowingUser?: boolean;
  onUserPan?: () => void;
  onSelectRoute?: (id: RouteProfileType) => void;
  mapProviderRefOut?: React.MutableRefObject<MapLibreProvider | null>;
  mapRefOut?: React.MutableRefObject<MapLibreMapInstance | null>;
}

export default function MapLibreMap({
  userLocation,
  destinationLocation,
  routes,
  activeRouteId,
  showTraffic,
  isNavigating,
  simulatedPosition,
  heading,
  isFollowingUser = true,
  onUserPan,
  onSelectRoute,
  mapProviderRefOut,
  mapRefOut,
}: MapLibreMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const providerRef = useRef<MapLibreProvider | null>(null);
  const { theme } = useTheme();
  const [mapLoaded, setMapLoaded] = useState(false);

  // Initialize MapLibre instance via Provider interface
  useEffect(() => {
    if (!mapContainerRef.current) return;

    const provider = new MapLibreProvider();
    providerRef.current = provider;
    if (mapProviderRefOut) mapProviderRefOut.current = provider;

    provider.initializeMap(mapContainerRef.current, {
      center: userLocation || { lat: 12.9716, lng: 77.5946 },
      zoom: 13,
      theme: theme === "dark" ? "dark" : "light",
      onLoad: () => {
        setMapLoaded(true);
        const mapInst = provider.getMapInstance();
        if (mapRefOut) mapRefOut.current = mapInst;
        mapInst?.resize();

        if (mapInst && onUserPan) {
          mapInst.on("dragstart", () => onUserPan());
          mapInst.on("pitchstart", () => onUserPan());
        }
      },
    });

    const handleResize = () => {
      provider.getMapInstance()?.resize();
    };
    window.addEventListener("resize", handleResize);

    const timer = setTimeout(() => {
      provider.getMapInstance()?.resize();
    }, 300);

    return () => {
      window.removeEventListener("resize", handleResize);
      clearTimeout(timer);
      provider.destroy();
      providerRef.current = null;
      if (mapProviderRefOut) mapProviderRefOut.current = null;
      if (mapRefOut) mapRefOut.current = null;
    };
  }, []);

  // Update theme basemap tiles
  useEffect(() => {
    if (providerRef.current && mapLoaded) {
      providerRef.current.setStyle(theme === "dark" ? "dark" : "light");
    }
  }, [theme, mapLoaded]);

  const hasCenteredOnUserRef = useRef(false);

  // Initial GPS centering once actual location is available
  useEffect(() => {
    if (mapLoaded && providerRef.current && userLocation && !hasCenteredOnUserRef.current) {
      const isFallback = userLocation.lat === 12.9716 && userLocation.lng === 77.5946;
      if (!isFallback) {
        providerRef.current.easeTo(userLocation, 14);
        hasCenteredOnUserRef.current = true;
      }
    }
  }, [userLocation, mapLoaded]);

  // Update user GPS location marker & camera follow
  useEffect(() => {
    if (!providerRef.current) return;
    const currentPos = isNavigating && simulatedPosition ? simulatedPosition : userLocation;
    if (!currentPos) {
      providerRef.current.removeUserMarker();
      return;
    }
    providerRef.current.setUserMarker(currentPos, heading);

    if (isNavigating && isFollowingUser) {
      providerRef.current.easeTo(currentPos, 15, 35, heading || 0);
    }
  }, [userLocation, simulatedPosition, isNavigating, heading, isFollowingUser]);

  // Update destination marker
  useEffect(() => {
    if (!providerRef.current) return;
    providerRef.current.setDestinationMarker(destinationLocation || null);
  }, [destinationLocation]);

  // Draw multi-route polylines
  useEffect(() => {
    if (!providerRef.current || !mapLoaded) return;
    const currentPos = isNavigating && simulatedPosition ? simulatedPosition : userLocation;
    providerRef.current.drawRoutes(
      routes,
      activeRouteId,
      onSelectRoute,
      isNavigating,
      currentPos
    );
  }, [routes, activeRouteId, mapLoaded, onSelectRoute, isNavigating, simulatedPosition, userLocation]);

  return (
    <div className="relative h-full w-full">
      <div ref={mapContainerRef} className="h-full w-full" />
    </div>
  );
}
