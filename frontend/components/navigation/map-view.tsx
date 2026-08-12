"use client";

import React from "react";
import dynamic from "next/dynamic";
import { MapLibreMapProps } from "./maplibre-map";
import { Compass } from "lucide-react";

// Dynamic import with SSR disabled for MapLibre GL DOM window object compatibility
const MapLibreMap = dynamic(() => import("./maplibre-map"), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full flex items-center justify-center bg-[var(--color-surface)]">
      <div className="text-center space-y-3 p-6">
        <div className="h-12 w-12 rounded-full bg-[var(--color-primary)]/15 text-[var(--color-primary)] flex items-center justify-center mx-auto animate-pulse">
          <Compass className="h-6 w-6" />
        </div>
        <p className="text-xs font-bold text-[var(--color-text-primary)]">Loading Open-Source MapLibre Engine...</p>
        <p className="text-[11px] text-[var(--color-text-muted)]">Connecting OpenStreetMap & OSRM route telemetry</p>
      </div>
    </div>
  ),
});

export function MapView(props: MapLibreMapProps) {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-[24px] border border-[var(--color-border)] shadow-[var(--shadow-card)]">
      <MapLibreMap {...props} />
    </div>
  );
}
