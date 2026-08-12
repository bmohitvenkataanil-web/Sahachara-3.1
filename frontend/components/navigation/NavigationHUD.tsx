"use client";

import React, { useState } from "react";
import { RouteOption, TurnStep } from "@/lib/types/navigation";
import { TurnInstruction } from "./TurnInstruction";
import { ShieldCheck, Square, Navigation2, ChevronUp, ChevronDown } from "lucide-react";

interface NavigationHUDProps {
  activeRoute: RouteOption;
  currentStepIndex: number;
  onEndNavigation: () => void;
  onRecenter: () => void;
  speedKmh?: number | null;
}

export function NavigationHUD({
  activeRoute,
  currentStepIndex,
  onEndNavigation,
  onRecenter,
  speedKmh,
}: NavigationHUDProps) {
  const [expanded, setExpanded] = useState(false);
  const steps = activeRoute.steps || [];
  const currentStep: TurnStep | undefined = steps[currentStepIndex];
  const nextStep: TurnStep | undefined = steps[currentStepIndex + 1];

  return (
    <div className="w-full flex flex-col justify-between h-full pointer-events-none p-4 space-y-4">
      {/* Top Banner: Turn Instruction */}
      <div className="pointer-events-auto w-full pt-safe">
        <TurnInstruction currentStep={currentStep} nextStep={nextStep} />
      </div>

      {/* Bottom Floating Card: Navigation Status HUD */}
      <div className="pointer-events-auto w-full max-w-md mx-auto bg-slate-900/95 backdrop-blur-md border border-slate-800 rounded-3xl p-4 shadow-2xl space-y-3 pb-safe">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div>
              <div className="text-2xl font-black text-emerald-400">{activeRoute.duration}</div>
              <div className="text-xs text-slate-400 font-medium">{activeRoute.distance} remaining</div>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={onRecenter}
              className="p-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-2xl border border-slate-700 focus:outline-none min-h-[44px] min-w-[44px]"
              aria-label="Recenter camera"
            >
              <Navigation2 className="w-5 h-5 fill-current text-indigo-400" />
            </button>

            <button
              onClick={onEndNavigation}
              className="px-4 py-3 bg-rose-600/90 hover:bg-rose-600 text-white text-xs font-bold rounded-2xl shadow-lg border border-rose-500/50 flex items-center space-x-1.5 min-h-[44px]"
            >
              <Square className="w-4 h-4 fill-current" />
              <span>Exit</span>
            </button>
          </div>
        </div>

        {/* Safety Score Meter */}
        <div className="flex items-center justify-between p-2.5 bg-slate-800/60 rounded-xl border border-slate-700/50">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-semibold text-slate-200">Sahachaara Safe Corridor</span>
          </div>
          <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
            🟢 {activeRoute.safetyScore}/100
          </span>
        </div>
      </div>
    </div>
  );
}
