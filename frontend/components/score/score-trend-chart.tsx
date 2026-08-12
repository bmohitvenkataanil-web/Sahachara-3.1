"use client";

import React from "react";
import { motion } from "framer-motion";
import { TrendingUp, Activity } from "lucide-react";
import { ScoreTrendItem } from "@/lib/types/journey-score";
import { Card, Badge } from "@/components/ui";

export interface ScoreTrendChartProps {
  trendHistory: ScoreTrendItem[];
}

export function ScoreTrendChart({ trendHistory }: ScoreTrendChartProps) {
  const maxScore = 100;
  const minScore = 80;
  const height = 160;
  const width = 600;

  // Calculate SVG Polyline points
  const points = trendHistory.map((item, idx) => {
    const x = (idx / (trendHistory.length - 1)) * width;
    const normalizedY = (item.score - minScore) / (maxScore - minScore);
    const y = height - normalizedY * (height - 30) - 15;
    return `${x},${y}`;
  }).join(" ");

  const latestScore = trendHistory[trendHistory.length - 1]?.score || 94;

  return (
    <Card className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-[var(--color-text-primary)] flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-[var(--color-primary)]" />
            60-Minute Score Stability Trend
          </h3>
          <p className="text-xs text-[var(--color-text-secondary)]">Monitors travel condition consistency over time</p>
        </div>
        <Badge variant="success">
          Current: {latestScore}/100
        </Badge>
      </div>

      {/* SVG Line Chart */}
      <div className="relative w-full overflow-hidden pt-2">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-40 overflow-visible">
          <defs>
            <linearGradient id="scoreTrendGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.3" />
              <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Background Grid Lines */}
          <line x1="0" y1="20" x2={width} y2="20" stroke="var(--color-border)" strokeDasharray="4 4" opacity="0.5" />
          <line x1="0" y1={height / 2} x2={width} y2={height / 2} stroke="var(--color-border)" strokeDasharray="4 4" opacity="0.5" />
          <line x1="0" y1={height - 20} x2={width} y2={height - 20} stroke="var(--color-border)" strokeDasharray="4 4" opacity="0.5" />

          {/* Area Fill */}
          <polygon
            points={`0,${height} ${points} ${width},${height}`}
            fill="url(#scoreTrendGradient)"
          />

          {/* Animated Line Path */}
          <motion.polyline
            fill="none"
            stroke="var(--color-primary)"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={points}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
          />

          {/* Data Nodes */}
          {trendHistory.map((item, idx) => {
            const x = (idx / (trendHistory.length - 1)) * width;
            const normalizedY = (item.score - minScore) / (maxScore - minScore);
            const y = height - normalizedY * (height - 30) - 15;
            return (
              <g key={item.timeLabel}>
                <circle cx={x} cy={y} r="5" fill="var(--color-surface)" stroke="var(--color-primary)" strokeWidth="3" />
              </g>
            );
          })}
        </svg>

        {/* Time X-Axis Labels */}
        <div className="flex justify-between text-[11px] text-[var(--color-text-secondary)] pt-2 font-medium">
          {trendHistory.map((item) => (
            <span key={item.timeLabel}>{item.timeLabel}</span>
          ))}
        </div>
      </div>
    </Card>
  );
}
