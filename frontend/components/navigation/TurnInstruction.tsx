"use client";

import React from "react";
import { ArrowUpRight, ArrowUpLeft, ArrowUp, RotateCcw, Compass, MapPin } from "lucide-react";
import { TurnStep } from "@/lib/types/navigation";

interface TurnInstructionProps {
  currentStep?: TurnStep | null;
  nextStep?: TurnStep | null;
  distanceMeters?: number;
}

export function TurnInstruction({ currentStep, nextStep, distanceMeters }: TurnInstructionProps) {
  const getManeuverIcon = (maneuver?: string) => {
    switch (maneuver) {
      case "turn_right":
      case "slight_right":
        return <ArrowUpRight className="w-8 h-8 text-emerald-400" />;
      case "turn_left":
      case "slight_left":
        return <ArrowUpLeft className="w-8 h-8 text-emerald-400" />;
      case "u_turn":
        return <RotateCcw className="w-8 h-8 text-emerald-400" />;
      case "destination":
        return <MapPin className="w-8 h-8 text-rose-400" />;
      default:
        return <ArrowUp className="w-8 h-8 text-emerald-400" />;
    }
  };

  const distText = distanceMeters !== undefined
    ? distanceMeters >= 1000
      ? `${(distanceMeters / 1000).toFixed(1)} km`
      : `${Math.round(distanceMeters)} m`
    : currentStep?.distance
    || "250 m";

  return (
    <div className="w-full max-w-md mx-auto bg-slate-900/95 backdrop-blur-md border border-slate-800 rounded-3xl p-4 shadow-2xl flex items-center space-x-4">
      <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl shrink-0 flex items-center justify-center">
        {getManeuverIcon(currentStep?.maneuver)}
      </div>

      <div className="flex-1 min-w-0">
        <div className="text-xl font-bold text-slate-100 tracking-tight">{distText}</div>
        <div className="text-sm font-medium text-slate-300 truncate mt-0.5">
          {currentStep?.instruction || "Continue on safe route"}
        </div>
      </div>
    </div>
  );
}
