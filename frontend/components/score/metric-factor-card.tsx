"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  ShieldAlert,
  Car,
  Sun,
  Eye,
  Activity,
  AlertTriangle,
  Lightbulb,
} from "lucide-react";
import { MetricFactor } from "@/lib/types/journey-score";
import { Card, Badge } from "@/components/ui";
import { cn } from "@/lib/utils";

export interface MetricFactorCardProps {
  factor: MetricFactor;
  delay?: number;
}

const FACTOR_ICONS: Record<string, React.ElementType> = {
  road_quality: ShieldAlert,
  traffic: Car,
  weather: Sun,
  visibility: Eye,
  driver_alertness: Activity,
  hazards: AlertTriangle,
};

export function MetricFactorCard({ factor, delay = 0 }: MetricFactorCardProps) {
  const Icon = FACTOR_ICONS[factor.id] || ShieldAlert;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.3 }}
    >
      <Card hoverable className="p-5 space-y-4 h-full flex flex-col justify-between">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-[var(--radius-md)] bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[var(--color-text-primary)]">{factor.name}</h3>
                <p className="text-xs font-semibold text-[var(--color-primary)]">{factor.status}</p>
              </div>
            </div>
            <span className="text-xl font-extrabold text-[var(--color-text-primary)]">
              {factor.score}<span className="text-xs font-normal text-[var(--color-text-secondary)]">/100</span>
            </span>
          </div>

          {/* Animated Factor Progress Bar */}
          <div className="h-2 w-full bg-[var(--color-muted)] rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-[var(--color-primary)]"
              initial={{ width: 0 }}
              animate={{ width: `${factor.score}%` }}
              transition={{ duration: 0.8, delay: delay + 0.1 }}
            />
          </div>

          <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
            {factor.description}
          </p>
        </div>

        {/* Companion Advice Callout */}
        {factor.recommendation && (
          <div className="mt-3 p-2.5 rounded-[var(--radius-md)] bg-[var(--color-muted)]/70 border border-[var(--color-border)]/50 flex items-start gap-2 text-[11px] text-[var(--color-text-secondary)]">
            <Lightbulb className="h-3.5 w-3.5 text-amber-500 shrink-0 mt-0.5" />
            <span>{factor.recommendation}</span>
          </div>
        )}
      </Card>
    </motion.div>
  );
}
