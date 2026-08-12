"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  Clock,
  MapPin,
  DollarSign,
  Sparkles,
  CheckCircle2,
  Circle,
  Utensils,
  Landmark,
  Trees,
  Sun,
  Sunset,
  Moon,
} from "lucide-react";
import { ItineraryDay, ActivityItem, ActivityPeriod } from "@/lib/types/planner";
import { Card, Badge, Button } from "@/components/ui";
import { cn } from "@/lib/utils";

export interface ItineraryTimelineProps {
  days: ItineraryDay[];
}

const PERIOD_ICONS: Record<ActivityPeriod, { icon: React.ElementType; color: string; label: string }> = {
  morning: { icon: Sun, color: "text-amber-500 bg-amber-500/10", label: "Morning" },
  afternoon: { icon: Sun, color: "text-blue-500 bg-blue-500/10", label: "Afternoon" },
  evening: { icon: Sunset, color: "text-purple-500 bg-purple-500/10", label: "Evening" },
};

export function ItineraryTimeline({ days }: ItineraryTimelineProps) {
  const [activeDayIndex, setActiveDayIndex] = useState(0);
  const [completedActivities, setCompletedActivities] = useState<Record<string, boolean>>({});

  const currentDay = days[activeDayIndex] || days[0];

  const toggleActivityComplete = (id: string) => {
    setCompletedActivities((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6">
      {/* Day Selector Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar border-b border-[var(--color-border)]">
        {days.map((day, idx) => {
          const isActive = idx === activeDayIndex;
          return (
            <button
              key={day.dayNumber}
              onClick={() => setActiveDayIndex(idx)}
              className={cn(
                "px-4 py-2.5 rounded-[var(--radius-lg)] text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2",
                isActive
                  ? "bg-[var(--color-primary)] text-white shadow-xs"
                  : "bg-[var(--color-surface)] text-[var(--color-text-secondary)] border border-[var(--color-border)] hover:bg-[var(--color-muted)]"
              )}
            >
              <Calendar className="h-3.5 w-3.5" />
              Day {day.dayNumber}
            </button>
          );
        })}
      </div>

      {/* Selected Day Header */}
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <Badge variant="primary" dot>
            Day {currentDay.dayNumber} of {days.length}
          </Badge>
          <span className="text-xs text-[var(--color-text-secondary)] font-medium">{currentDay.dateStr}</span>
        </div>
        <h3 className="text-xl font-bold text-[var(--color-text-primary)]">{currentDay.title}</h3>
        <p className="text-xs text-[var(--color-text-secondary)]">{currentDay.summary}</p>
      </div>

      {/* Vertical Timeline Activities */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentDay.dayNumber}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.25 }}
          className="relative pl-6 sm:pl-8 space-y-8 before:absolute before:left-2.5 sm:before:left-3.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-[var(--color-border)]"
        >
          {currentDay.activities.map((act) => {
            const periodMeta = PERIOD_ICONS[act.period] || PERIOD_ICONS.morning;
            const PeriodIcon = periodMeta.icon;
            const isDone = !!completedActivities[act.id];

            return (
              <div key={act.id} className="relative group">
                {/* Timeline node icon */}
                <button
                  onClick={() => toggleActivityComplete(act.id)}
                  className={cn(
                    "absolute -left-6 sm:-left-8 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--color-surface)] border-2 transition-all cursor-pointer z-10",
                    isDone
                      ? "border-emerald-500 text-emerald-500 bg-emerald-500/10"
                      : "border-[var(--color-primary)] text-[var(--color-primary)] hover:scale-110"
                  )}
                  title={isDone ? "Mark as uncompleted" : "Mark as completed"}
                >
                  {isDone ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-3 w-3" />}
                </button>

                {/* Activity Card Content */}
                <Card hoverable className={cn("p-5 space-y-3 transition-all", isDone && "opacity-60 bg-[var(--color-muted)]/40")}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--color-border)]/60 pb-3">
                    <div className="flex items-center gap-2">
                      <span className={cn("p-1.5 rounded-[var(--radius-sm)] text-xs font-semibold flex items-center gap-1", periodMeta.color)}>
                        <PeriodIcon className="h-3.5 w-3.5" />
                        {act.time}
                      </span>
                      <Badge variant="outline" className="text-[10px]">
                        {act.duration}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-[var(--color-text-secondary)]">
                      <span className="flex items-center gap-1 font-medium text-[var(--color-text-primary)]">
                        <MapPin className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                        {act.location}
                      </span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">{act.estimatedCost}</span>
                    </div>
                  </div>

                  <div>
                    <h4 className={cn("text-base font-bold text-[var(--color-text-primary)]", isDone && "line-through")}>
                      {act.title}
                    </h4>
                    <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed mt-1">
                      {act.description}
                    </p>
                  </div>

                  {/* Companion Advice Callout Card */}
                  {act.companionAdvice && (
                    <div className="p-3 rounded-[var(--radius-md)] bg-[var(--color-primary)]/10 border border-[var(--color-primary)]/20 flex items-start gap-2.5 text-xs text-[var(--color-text-primary)]">
                      <Sparkles className="h-4 w-4 text-[var(--color-primary)] shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold text-[var(--color-primary)] block mb-0.5">Sahachaara Travel Tip</span>
                        <p className="text-[11px] text-[var(--color-text-secondary)] leading-normal">{act.companionAdvice}</p>
                      </div>
                    </div>
                  )}
                </Card>
              </div>
            );
          })}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
