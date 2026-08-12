"use client";

import React from "react";
import { Coffee, ShieldCheck, Clock, MapPin, AlertCircle } from "lucide-react";
import { DriverAlertnessState } from "@/lib/types/journey-score";
import { Card, Badge, Button } from "@/components/ui";

export interface FatigueMonitorCardProps {
  state: DriverAlertnessState;
  onFindRestStop: () => void;
}

export function FatigueMonitorCard({ state, onFindRestStop }: FatigueMonitorCardProps) {
  return (
    <Card glass className="p-6 space-y-4 shadow-[var(--shadow-md)] border-[var(--color-primary)]/30">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-full bg-amber-500/15 text-amber-500 flex items-center justify-center">
            <Coffee className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[var(--color-text-primary)]">Driver Alertness & Wellness</h3>
            <p className="text-xs text-[var(--color-text-secondary)]">Sahachaara Fatigue Prevention Engine</p>
          </div>
        </div>

        <Badge variant="success" dot>
          {state.fatigueLevel} Focus
        </Badge>
      </div>

      <div className="grid grid-cols-2 gap-3 p-4 rounded-[var(--radius-lg)] bg-[var(--color-muted)]/60 border border-[var(--color-border)]">
        <div>
          <p className="text-[11px] font-semibold text-[var(--color-text-secondary)]">Continuous Drive Time</p>
          <p className="text-lg font-extrabold text-[var(--color-text-primary)] mt-0.5 flex items-center gap-1.5">
            <Clock className="h-4 w-4 text-[var(--color-primary)]" />
            {state.continuousDriveMinutes} mins
          </p>
        </div>

        <div>
          <p className="text-[11px] font-semibold text-[var(--color-text-secondary)]">Next Rest Stop Recommended</p>
          <p className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5 flex items-center gap-1.5">
            <Coffee className="h-4 w-4" />
            In {state.recommendedRestInMinutes} mins
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between pt-1">
        <span className="text-xs text-[var(--color-text-secondary)]">
          Last break: <strong className="text-[var(--color-text-primary)]">{state.lastRestStop}</strong>
        </span>
        <Button variant="soft" size="sm" onClick={onFindRestStop} className="gap-1.5 text-xs">
          <MapPin className="h-3.5 w-3.5 text-[var(--color-primary)]" />
          Find Nearby Rest Stops
        </Button>
      </div>
    </Card>
  );
}
