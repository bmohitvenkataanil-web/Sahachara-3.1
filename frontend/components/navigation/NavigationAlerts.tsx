"use client";

import React from "react";
import { AlertCircle, RefreshCw, CheckCircle2 } from "lucide-react";

interface NavigationAlertsProps {
  type: "recalculating" | "arrived" | "off_route" | null;
  message?: string;
  onDismiss?: () => void;
}

export function NavigationAlerts({ type, message, onDismiss }: NavigationAlertsProps) {
  if (!type) return null;

  if (type === "recalculating") {
    return (
      <div className="w-full max-w-sm mx-auto bg-amber-500/90 text-slate-950 font-bold px-4 py-3 rounded-2xl shadow-2xl backdrop-blur-md flex items-center space-x-3 text-sm animate-bounce">
        <RefreshCw className="w-5 h-5 animate-spin shrink-0" />
        <span>{message || "Recalculating safe route..."}</span>
      </div>
    );
  }

  if (type === "arrived") {
    return (
      <div className="w-full max-w-sm mx-auto bg-emerald-600 text-white font-bold px-5 py-4 rounded-3xl shadow-2xl backdrop-blur-md flex flex-col items-center text-center space-y-2">
        <CheckCircle2 className="w-10 h-10 text-emerald-200" />
        <div className="text-lg">You have arrived!</div>
        <p className="text-xs text-emerald-100 font-normal">Destination reached via Sahachaara Safe Corridor.</p>
      </div>
    );
  }

  return null;
}
