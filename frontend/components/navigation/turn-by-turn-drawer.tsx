"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowLeft,
  MoveUp,
  RotateCw,
  GitMerge,
  MapPin,
  X,
  Play,
  Pause,
  RefreshCw,
  CloudSun,
  ShieldCheck,
  Fuel,
} from "lucide-react";
import { RouteOption, NavigationStep, LatLng, NavigationMode } from "@/lib/types/navigation";
import { Button, Card, Badge } from "@/components/ui";
import { ExpandableJourneySupport } from "./expandable-journey-support";
import { cn } from "@/lib/utils";

export interface TurnByTurnDrawerProps {
  activeRoute: RouteOption;
  currentStepIndex: number;
  isSimulating: boolean;
  onToggleSimulate: () => void;
  onStopNavigation: () => void;
  onRecalculate: () => void;
  currentPosition?: LatLng;
  navMode?: NavigationMode;
}

const MANEUVER_ICONS: Record<NavigationStep["icon"], React.ElementType> = {
  straight: MoveUp,
  "turn-right": ArrowRight,
  "turn-left": ArrowLeft,
  left: ArrowLeft,
  right: ArrowRight,
  u_turn: RotateCw,
  roundabout: RotateCw,
  merge: GitMerge,
  destination: MapPin,
};

export function TurnByTurnDrawer({
  activeRoute,
  currentStepIndex,
  isSimulating,
  onToggleSimulate,
  onStopNavigation,
  onRecalculate,
  currentPosition,
  navMode = "sample",
}: TurnByTurnDrawerProps) {
  const currentStep = activeRoute.steps[currentStepIndex] || activeRoute.steps[0];
  const ManeuverIcon = MANEUVER_ICONS[currentStep.icon] || MoveUp;

  return (
    <Card glass className="p-5 sm:p-6 space-y-4 rounded-[var(--radius-bottom-sheet)] shadow-[var(--shadow-lg)] border-[var(--color-primary)]/40 relative">
      {/* Top Maneuver Banner */}
      <div className="flex items-center justify-between bg-[var(--color-primary)] text-white p-4 rounded-[var(--radius-card)] shadow-md">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-full bg-white/20 text-white flex items-center justify-center">
            <ManeuverIcon className="h-7 w-7" />
          </div>
          <div>
            <p className="text-xs uppercase font-semibold text-white/80 tracking-wider">
              Next Turn ({currentStep.distance})
            </p>
            <p className="text-base font-bold leading-snug">{currentStep.instruction}</p>
          </div>
        </div>

        <button
          onClick={onStopNavigation}
          className="h-8 w-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-colors cursor-pointer"
          title="Exit Navigation"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Real-time Status Chips: ETA, Weather & Mode */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--color-text-secondary)] px-1">
        <div className="flex items-center gap-2">
          <Badge variant="primary" dot>
            ETA {activeRoute.eta}
          </Badge>
          <Badge variant={navMode === "live" ? "score" : "nav"} className="text-[10px]">
            {navMode === "live" ? "Live GPS Drive" : "Sample Drive"}
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-[var(--color-text-primary)]">{activeRoute.distance}</span>
          <span className="text-[11px] text-[var(--color-text-secondary)]">({activeRoute.duration})</span>
        </div>
      </div>

      {/* Maneuver Steps List */}
      <div className="space-y-2 pr-1">
        {activeRoute.steps.slice(currentStepIndex, currentStepIndex + 2).map((step, idx) => {
          const StepIcon = MANEUVER_ICONS[step.icon] || MoveUp;
          const isCurrent = idx === 0;

          return (
            <div
              key={step.id}
              className={cn(
                "flex items-center justify-between p-2.5 rounded-[var(--radius-button)] text-xs transition-colors",
                isCurrent
                  ? "bg-[var(--color-primary)]/15 border border-[var(--color-primary)]/30 font-medium text-[var(--color-text-primary)]"
                  : "bg-[var(--color-surface-sec)] text-[var(--color-text-secondary)] opacity-85"
              )}
            >
              <div className="flex items-center gap-3">
                <StepIcon className={cn("h-4 w-4 shrink-0", isCurrent ? "text-[var(--color-primary)]" : "text-[var(--color-text-secondary)]")} />
                <div className="flex flex-col">
                  <span className="text-[9px] text-[var(--color-text-secondary)] font-semibold uppercase tracking-wide">
                    {isCurrent ? "Current Turn" : "Then"}
                  </span>
                  <span className="truncate max-w-[280px] sm:max-w-[340px]">{step.instruction}</span>
                </div>
              </div>
              <span className="text-[11px] font-bold text-[var(--color-text-primary)] ml-2 shrink-0">{step.distance}</span>
            </div>
          );
        })}
      </div>

      {/* Expandable Journey Support Section */}
      <ExpandableJourneySupport
        activeRoute={activeRoute}
        currentPosition={currentPosition || { lat: 12.9716, lng: 77.5946 }}
      />

      {/* Controls Bar */}
      <div className="flex items-center justify-between pt-2 border-t border-[var(--color-border)]">
        <Button variant="soft" size="sm" onClick={onRecalculate} className="gap-1.5 text-xs">
          <RefreshCw className="h-3.5 w-3.5" />
          Recalculate
        </Button>

        <div className="flex items-center gap-2">
          <Button
            variant={isSimulating ? "warning" : "primary"}
            size="sm"
            onClick={onToggleSimulate}
            className="gap-1.5 text-xs"
          >
            {isSimulating ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {isSimulating ? "Pause Drive" : "Simulate Drive"}
          </Button>

          <Button variant="danger" size="sm" onClick={onStopNavigation} className="text-xs">
            End
          </Button>
        </div>
      </div>
    </Card>
  );
}
