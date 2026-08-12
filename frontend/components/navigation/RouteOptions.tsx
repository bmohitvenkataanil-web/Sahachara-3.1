"use client";

import React from "react";
import { RouteOption, RouteProfileType } from "@/lib/types/navigation";
import { ShieldCheck, Zap, Scale } from "lucide-react";

interface RouteOptionsProps {
  routes: RouteOption[];
  activeRouteId: RouteProfileType;
  onSelectRoute: (id: RouteProfileType) => void;
}

export function RouteOptions({ routes, activeRouteId, onSelectRoute }: RouteOptionsProps) {
  if (!routes || routes.length === 0) return null;

  return (
    <div className="grid grid-cols-3 gap-2 w-full">
      {routes.map((route) => {
        const isSelected = route.id === activeRouteId;

        const getIcon = () => {
          if (route.id === "safest") return <ShieldCheck className="w-4 h-4 text-emerald-400" />;
          if (route.id === "fastest") return <Zap className="w-4 h-4 text-amber-400" />;
          return <Scale className="w-4 h-4 text-indigo-400" />;
        };

        return (
          <button
            key={route.id}
            onClick={() => onSelectRoute(route.id as RouteProfileType)}
            className={`flex flex-col items-start p-3 rounded-xl border text-left transition-all min-h-[76px] ${
              isSelected
                ? "bg-indigo-600/20 border-indigo-500 shadow-md ring-1 ring-indigo-500/50"
                : "bg-slate-900/60 border-slate-800 text-slate-400 hover:bg-slate-800/60"
            }`}
          >
            <div className="flex items-center justify-between w-full mb-1">
              {getIcon()}
              <span
                className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                  route.safetyScore >= 90
                    ? "bg-emerald-500/20 text-emerald-300"
                    : "bg-amber-500/20 text-amber-300"
                }`}
              >
                🟢 {route.safetyScore}
              </span>
            </div>

            <div className="text-xs font-semibold text-slate-100 truncate w-full">{route.duration}</div>
            <div className="text-[11px] text-slate-400 truncate w-full">{route.distance}</div>
          </button>
        );
      })}
    </div>
  );
}
