"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ShieldCheck, Sparkles } from "lucide-react";
import { ScoreGrade } from "@/lib/types/journey-score";
import { Card, Badge } from "@/components/ui";
import { cn } from "@/lib/utils";

export interface CircularScoreCardProps {
  score: number;
  grade: ScoreGrade;
  summary: string;
  className?: string;
}

export function CircularScoreCard({ score, grade, summary, className }: CircularScoreCardProps) {
  const [animatedScore, setAnimatedScore] = useState(0);

  // Count-up animation
  useEffect(() => {
    let current = 0;
    const step = Math.max(1, Math.floor(score / 30));
    const timer = setInterval(() => {
      current += step;
      if (current >= score) {
        setAnimatedScore(score);
        clearInterval(timer);
      } else {
        setAnimatedScore(current);
      }
    }, 25);

    return () => clearInterval(timer);
  }, [score]);

  // SVG Gauge calculations
  const size = 190;
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

  return (
    <Card
      glass
      accent="score"
      className={cn(
        "p-6 sm:p-8 flex flex-col items-center text-center space-y-6 shadow-[var(--shadow-card)] rounded-[24px] relative overflow-hidden",
        className
      )}
    >
      {/* Decorative ambient background glow */}
      <div className="absolute inset-0 bg-radial from-[var(--color-pastel-mint)]/15 via-transparent to-transparent pointer-events-none" />

      <div className="flex items-center gap-2">
        <Badge variant="score" dot className="px-3.5 py-1 text-xs">
          <Sparkles className="h-3.5 w-3.5 mr-1 inline text-[#0D9488]" />
          Real-Time Journey Score Engine
        </Badge>
      </div>

      {/* SVG Radial Progress Gauge */}
      <div className="relative flex items-center justify-center my-2">
        <svg width={size} height={size} className="transform -rotate-90">
          {/* Background circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="var(--color-background-sec)"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {/* Animated score circle */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="var(--color-pastel-mint)"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            strokeLinecap="round"
            fill="transparent"
          />
        </svg>

        {/* Center Score Number Display */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl sm:text-5xl font-extrabold text-[var(--color-text-primary)] tracking-tight">
            {animatedScore}
          </span>
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#0D9488] mt-0.5">
            OUT OF 100
          </span>
        </div>
      </div>

      {/* Grade & Summary */}
      <div className="space-y-2 max-w-md">
        <div className="flex items-center justify-center gap-2">
          <div className="h-8 w-8 rounded-full bg-[var(--color-pastel-mint)]/30 text-[#0D9488] flex items-center justify-center">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h2 className="text-xl font-bold text-[var(--color-text-primary)]">
            {grade} Travel Conditions
          </h2>
        </div>
        <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
          {summary}
        </p>
      </div>
    </Card>
  );
}
