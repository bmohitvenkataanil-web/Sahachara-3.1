"use client";

import React from "react";
import { ShieldCheck, AlertTriangle } from "lucide-react";

interface SafetyRouteOverlayProps {
  score: number;
  riskLevel?: "low" | "moderate" | "high";
  lightingScore?: string;
}

export function SafetyRouteOverlay({ score, riskLevel = "low", lightingScore = "Well Lit" }: SafetyRouteOverlayProps) {
  const getBadgeColor = () => {
    if (score >= 90) return "bg-emerald-500/20 text-emerald-400 border-emerald-500/30";
    if (score >= 75) return "bg-amber-500/20 text-amber-400 border-amber-500/30";
    return "bg-rose-500/20 text-rose-400 border-rose-500/30";
  };

  return (
    <div className={`flex items-center space-x-2 px-3 py-1.5 rounded-full border backdrop-blur-md text-xs font-bold shadow-lg ${getBadgeColor()}`}>
      <ShieldCheck className="w-4 h-4" />
      <span>Safe Corridor {score}/100</span>
      <span className="text-[10px] opacity-80">• {lightingScore}</span>
    </div>
  );
}
