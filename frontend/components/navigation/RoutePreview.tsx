"use client";

import React from "react";
import { RouteOption, RouteProfileType, SearchDestination } from "@/lib/types/navigation";
import { RouteOptions } from "./RouteOptions";
import { Navigation, ShieldCheck, CloudSun, ArrowRight } from "lucide-react";

interface RoutePreviewProps {
  selectedDestination: SearchDestination;
  routes: RouteOption[];
  activeRouteId: RouteProfileType;
  onSelectRoute: (id: RouteProfileType) => void;
  onStartNavigation: () => void;
  isLoading?: boolean;
}

export function RoutePreview({
  selectedDestination,
  routes,
  activeRouteId,
  onSelectRoute,
  onStartNavigation,
  isLoading,
}: RoutePreviewProps) {
  const activeRoute = routes.find((r) => r.id === activeRouteId) || routes[0];

  return (
    <div className="w-full max-w-md mx-auto bg-slate-900/95 backdrop-blur-md border border-slate-800 rounded-t-3xl p-4 shadow-2xl space-y-3.5 pb-safe">
      {/* Handle bar */}
      <div className="w-12 h-1 bg-slate-700 rounded-full mx-auto" />

      {/* Destination Title & Details */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-100 truncate">{selectedDestination.title}</h2>
          <p className="text-xs text-slate-400 truncate">{selectedDestination.subtitle}</p>
        </div>
        {activeRoute && (
          <div className="flex items-center space-x-1.5 px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/30 rounded-full text-emerald-400 text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Score {activeRoute.safetyScore}/100</span>
          </div>
        )}
      </div>

      {/* Route Options (Fastest, Safest, Balanced) */}
      {isLoading ? (
        <div className="h-16 flex items-center justify-center text-xs text-slate-400 animate-pulse">
          Calculating optimal safe routes via Valhalla...
        </div>
      ) : (
        <RouteOptions routes={routes} activeRouteId={activeRouteId} onSelectRoute={onSelectRoute} />
      )}

      {/* Primary Action Button */}
      <button
        onClick={onStartNavigation}
        disabled={isLoading || routes.length === 0}
        className="w-full h-12 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 disabled:opacity-50 text-white font-semibold rounded-2xl flex items-center justify-center space-x-2 shadow-lg transition-all min-h-[48px]"
      >
        <Navigation className="w-5 h-5 fill-current" />
        <span>Start Navigation</span>
        <ArrowRight className="w-4 h-4 ml-1" />
      </button>
    </div>
  );
}
