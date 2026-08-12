"use client";

import React, { useEffect, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { LatLng, RouteOption, RouteProfileType } from "@/lib/types/navigation";

interface NavigationMapProps {
  userLocation: LatLng | null;
  heading?: number | null;
  selectedDestination: { coordinates: LatLng; title: string } | null;
  routes: RouteOption[];
  activeRouteId: RouteProfileType;
  isNavigating: boolean;
  onSelectRoute?: (id: RouteProfileType) => void;
  followUser?: boolean;
}

export function NavigationMap({
  userLocation,
  heading,
  selectedDestination,
  routes,
  activeRouteId,
  isNavigating,
  onSelectRoute,
  followUser = true,
}: NavigationMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const userMarkerRef = useRef<maplibregl.Marker | null>(null);
  const destMarkerRef = useRef<maplibregl.Marker | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);

  // Initialize MapLibre GL Map instance once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const initialCenter: [number, number] = userLocation
      ? [userLocation.lng, userLocation.lat]
      : [78.4867, 17.3850]; // Default Hyderabad

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: {
        version: 8,
        sources: {
          "carto-dark": {
            type: "raster",
            tiles: [
              "https://a.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png",
              "https://b.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png",
            ],
            tileSize: 256,
            attribution: "&copy; OpenStreetMap contributors &copy; CARTO",
          },
        },
        layers: [
          {
            id: "carto-dark-layer",
            type: "raster",
            source: "carto-dark",
            minzoom: 0,
            maxzoom: 19,
          },
        ],
      },
      center: initialCenter,
      zoom: 14,
      pitch: isNavigating ? 45 : 0,
    });

    map.on("load", () => {
      setMapLoaded(true);
      mapRef.current = map;
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update pitch & follow camera on navigation mode change
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;

    if (isNavigating && userLocation) {
      map.easeTo({
        center: [userLocation.lng, userLocation.lat],
        zoom: 17,
        pitch: 50,
        duration: 1000,
      });
    } else if (!isNavigating && selectedDestination) {
      map.easeTo({
        pitch: 0,
        zoom: 14,
        duration: 800,
      });
    }
  }, [isNavigating, mapLoaded]);

  // Update User Location Puck Marker & Heading
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded || !userLocation) return;

    if (!userMarkerRef.current) {
      const el = document.createElement("div");
      el.className = "relative flex items-center justify-center w-8 h-8";
      el.innerHTML = `
        <div class="absolute w-8 h-8 rounded-full bg-indigo-500/30 animate-ping"></div>
        <div class="relative w-5 h-5 bg-indigo-600 border-2 border-white rounded-full shadow-lg flex items-center justify-center">
          <div class="w-2 h-2 bg-white rounded-full"></div>
        </div>
      `;
      userMarkerRef.current = new maplibregl.Marker({ element: el })
        .setLngLat([userLocation.lng, userLocation.lat])
        .addTo(map);
    } else {
      userMarkerRef.current.setLngLat([userLocation.lng, userLocation.lat]);
    }

    if (followUser && isNavigating) {
      map.easeTo({
        center: [userLocation.lng, userLocation.lat],
        bearing: heading ?? 0,
        duration: 600,
      });
    }
  }, [userLocation, heading, followUser, isNavigating, mapLoaded]);

  // Update Destination Marker
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;

    if (selectedDestination) {
      const { lat, lng } = selectedDestination.coordinates;
      if (!destMarkerRef.current) {
        const el = document.createElement("div");
        el.className = "flex items-center justify-center w-8 h-8 bg-rose-500 text-white rounded-full shadow-xl border-2 border-white font-bold text-xs";
        el.innerHTML = "📍";
        destMarkerRef.current = new maplibregl.Marker({ element: el })
          .setLngLat([lng, lat])
          .addTo(map);
      } else {
        destMarkerRef.current.setLngLat([lng, lat]);
      }
    } else if (destMarkerRef.current) {
      destMarkerRef.current.remove();
      destMarkerRef.current = null;
    }
  }, [selectedDestination, mapLoaded]);

  // Draw Polylines for Active and Alternative Routes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;

    // Clean existing layers & sources
    const layerIds = ["route-inactive-1", "route-inactive-2", "route-active"];
    const sourceIds = ["source-route-inactive-1", "source-route-inactive-2", "source-route-active"];

    layerIds.forEach((id) => {
      if (map.getLayer(id)) map.removeLayer(id);
    });
    sourceIds.forEach((id) => {
      if (map.getSource(id)) map.removeSource(id);
    });

    if (!routes || routes.length === 0) return;

    const activeRoute = routes.find((r) => r.id === activeRouteId) || routes[0];
    const inactiveRoutes = routes.filter((r) => r.id !== activeRoute.id);

    // Draw Inactive / Alternative Routes first (underneath)
    inactiveRoutes.forEach((route, idx) => {
      const geojson: GeoJSON.Feature<GeoJSON.LineString> = {
        type: "Feature",
        properties: {},
        geometry: {
          type: "LineString",
          coordinates: route.coordinates.map((c) => [c.lng, c.lat]),
        },
      };

      const sourceId = `source-route-inactive-${idx}`;
      const layerId = `route-inactive-${idx}`;

      map.addSource(sourceId, {
        type: "geojson",
        data: geojson,
      });

      map.addLayer({
        id: layerId,
        type: "line",
        source: sourceId,
        layout: {
          "line-join": "round",
          "line-cap": "round",
        },
        paint: {
          "line-color": "#64748b",
          "line-width": 4,
          "line-opacity": 0.6,
        },
      });
    });

    // Draw Active Selected Route (highlighted emerald/purple)
    const activeGeojson: GeoJSON.Feature<GeoJSON.LineString> = {
      type: "Feature",
      properties: {},
      geometry: {
        type: "LineString",
        coordinates: activeRoute.coordinates.map((c) => [c.lng, c.lat]),
      },
    };

    map.addSource("source-route-active", {
      type: "geojson",
      data: activeGeojson,
    });

    map.addLayer({
      id: "route-active",
      type: "line",
      source: "source-route-active",
      layout: {
        "line-join": "round",
        "line-cap": "round",
      },
      paint: {
        "line-color": activeRoute.id === "safest" ? "#10b981" : "#6366f1",
        "line-width": 7,
        "line-opacity": 0.9,
      },
    });

    // Fit map bounds to encompass active route if not currently navigating
    if (!isNavigating && activeRoute.coordinates.length > 0) {
      const bounds = new maplibregl.LngLatBounds();
      activeRoute.coordinates.forEach((c) => bounds.extend([c.lng, c.lat]));
      map.fitBounds(bounds, { padding: { top: 80, bottom: 220, left: 40, right: 40 }, maxZoom: 16 });
    }
  }, [routes, activeRouteId, isNavigating, mapLoaded]);

  return (
    <div className="relative w-full h-full min-h-[100dvh]">
      <div ref={containerRef} className="absolute inset-0 w-full h-full bg-slate-950" />
    </div>
  );
}
