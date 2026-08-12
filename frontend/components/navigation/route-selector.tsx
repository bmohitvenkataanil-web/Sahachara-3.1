"use client";

import React from "react";
import { motion } from "framer-motion";
import { Zap, ShieldCheck, Compass, Leaf, Clock, ArrowRight } from "lucide-react";
import { RouteOption, RouteProfileType, LatLng, NavigationMode } from "@/lib/types/navigation";
import { Badge, Button } from "@/components/ui";
import { ExpandableJourneySupport } from "./expandable-journey-support";
import { NavigationModeSelector } from "./navigation-mode-selector";
import { cn } from "@/lib/utils";

export interface RouteSelectorProps {
  routes: RouteOption[];
  selectedRouteId: RouteProfileType;
  onSelectRoute: (id: RouteProfileType) => void;
  onStartNavigation: () => void;
  currentPosition?: LatLng;
  navMode?: NavigationMode;
  onChangeNavMode?: (mode: NavigationMode) => void;
}

const PROFILE_ICONS: Record<RouteProfileType, React.ElementType> = {
  fastest: Zap,
  safest: ShieldCheck,
  scenic: Compass,
  fuel_efficient: Leaf,
  balanced: Compass,
};

export function RouteSelector({
  routes,
  selectedRouteId,
  onSelectRoute,
  onStartNavigation,
  currentPosition,
  navMode = "sample",
  onChangeNavMode,
}: RouteSelectorProps) {
  if (!routes || routes.length === 0) {
    return (
      <div className="p-8 text-center text-sm font-medium text-[var(--color-text-secondary)] animate-pulse">
        Calculating optimal AI route corridors...
      </div>
    );
  }

  const activeRoute = routes.find((r) => r.id === selectedRouteId) || routes[0];

  return (
    <div className="space-y-4">
      {/* Header bar with Navigation Mode selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
          Optimal Route Strategies ({routes.length})
        </h3>

        {onChangeNavMode && (
          <NavigationModeSelector mode={navMode} onChangeMode={onChangeNavMode} />
        )}
      </div>

      {/* Route Strategy Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {routes.map((route) => {
          const Icon = PROFILE_ICONS[route.id] || Zap;
          const isSelected = route.id === selectedRouteId;

          return (
            <motion.div key={route.id} whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
              <button
                type="button"
                onClick={() => onSelectRoute(route.id)}
                className={cn(
                  "w-full text-left p-4 rounded-[24px] border transition-all duration-200 cursor-pointer flex flex-col justify-between h-full shadow-xs",
                  isSelected
                    ? "border-[var(--color-primary)] bg-[var(--color-primary)]/10 ring-2 ring-[var(--color-primary)]/30 shadow-[var(--shadow-sm)]"
                    : "border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-primary)]/40"
                )}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div
                      className={cn(
                        "h-10 w-10 rounded-full flex items-center justify-center transition-all",
                        isSelected
                          ? "bg-[var(--color-primary)] text-white shadow-xs"
                          : "bg-[var(--color-background-sec)] text-[var(--color-text-secondary)]"
                      )}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <Badge variant={route.id === "safest" ? "score" : route.id === "fuel_efficient" ? "accent" : "default"} className="text-[10px]">
                      {route.badge}
                    </Badge>
                  </div>

                  <h4 className="text-sm font-bold text-[var(--color-text-primary)]">
                    {route.title}
                  </h4>
                  <p className="text-xs font-extrabold text-[var(--color-primary)] mt-0.5">
                    {route.duration} <span className="text-[var(--color-text-secondary)] font-normal">• {route.distance}</span>
                  </p>
                </div>

                <div className="mt-3 pt-2.5 border-t border-[var(--color-border)]/60 flex items-center justify-between text-[11px] text-[var(--color-text-secondary)] font-medium">
                  <span>ETA {route.eta}</span>
                  {route.id === "safest" ? (
                    <span className="font-bold text-[#0D9488]">Score {route.safetyScore}/100</span>
                  ) : route.id === "fuel_efficient" ? (
                    <span className="font-bold text-[#0284C7]">{route.ecoScore}</span>
                  ) : (
                    <span>{route.trafficDelay}</span>
                  )}
                </div>
              </button>
            </motion.div>
          );
        })}
      </div>

      {/* Expandable Route Info & Journey Support Panel */}
      <ExpandableJourneySupport
        activeRoute={activeRoute}
        currentPosition={currentPosition || { lat: 12.9716, lng: 77.5946 }}
      />

      {/* Action Bar CTA */}
      <div className="p-4 rounded-[24px] bg-[var(--glass-bg)] border border-[var(--glass-border)] backdrop-blur-xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-[var(--shadow-card)]">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-full bg-[var(--color-nav-blue)]/20 text-[var(--color-nav-blue)] flex items-center justify-center shrink-0">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-[var(--color-text-primary)]">
              Strategy: {activeRoute.title} ({activeRoute.duration})
            </p>
            <p className="text-xs text-[var(--color-text-secondary)]">
              Arrival time ~{activeRoute.eta} ({activeRoute.distance})
            </p>
          </div>
        </div>

        <Button variant="primary" size="lg" onClick={onStartNavigation} className="w-full sm:w-auto shadow-md gap-2 rounded-full px-7">
          Start Live Drive
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
