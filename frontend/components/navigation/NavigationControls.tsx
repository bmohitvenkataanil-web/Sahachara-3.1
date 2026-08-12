"use client";

import React from "react";
import { Plus, Minus, Compass, Navigation, Layers } from "lucide-react";

interface NavigationControlsProps {
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  onRecenter?: () => void;
  onToggleTraffic?: () => void;
  showTraffic?: boolean;
}

export function NavigationControls({
  onZoomIn,
  onZoomOut,
  onRecenter,
  onToggleTraffic,
  showTraffic,
}: NavigationControlsProps) {
  return (
    <div className="flex flex-col space-y-2">
      {onRecenter && (
        <button
          onClick={onRecenter}
          className="p-3 bg-slate-900/90 backdrop-blur-md hover:bg-slate-800 text-indigo-400 rounded-2xl border border-slate-800 shadow-xl transition-all min-h-[44px] min-w-[44px] flex items-center justify-center"
          aria-label="Recenter camera"
        >
          <Navigation className="w-5 h-5 fill-current" />
        </button>
      )}

      {onZoomIn && (
        <button
          onClick={onZoomIn}
          className="p-3 bg-slate-900/90 backdrop-blur-md hover:bg-slate-800 text-slate-200 rounded-2xl border border-slate-800 shadow-xl transition-all min-h-[44px] min-w-[44px] flex items-center justify-center"
          aria-label="Zoom in"
        >
          <Plus className="w-5 h-5" />
        </button>
      )}

      {onZoomOut && (
        <button
          onClick={onZoomOut}
          className="p-3 bg-slate-900/90 backdrop-blur-md hover:bg-slate-800 text-slate-200 rounded-2xl border border-slate-800 shadow-xl transition-all min-h-[44px] min-w-[44px] flex items-center justify-center"
          aria-label="Zoom out"
        >
          <Minus className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}
