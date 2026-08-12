"use client";

import React from "react";
import {
  MapPin,
  ShieldCheck,
  Fuel,
  Hospital,
  AlertTriangle,
  CloudSun,
  Utensils,
  Hotel,
  Zap,
} from "lucide-react";
import { LatLng } from "@/lib/types/navigation";

export type MarkerType =
  | "user"
  | "destination"
  | "fuel"
  | "hospital"
  | "police"
  | "hazard"
  | "weather"
  | "restaurant"
  | "hotel"
  | "ev_charging";

export interface MarkerConfig {
  id: string;
  type: MarkerType;
  title: string;
  location: LatLng;
}

/**
 * Creates DOM element for custom MapLibre markers
 */
export function createCustomMarkerElement(type: MarkerType, label?: string): HTMLElement {
  const el = document.createElement("div");

  switch (type) {
    case "user":
      el.className = "relative flex items-center justify-center h-8 w-8 cursor-pointer";
      el.innerHTML = `
        <div class="absolute h-8 w-8 rounded-full bg-[rgba(107,140,255,0.3)] animate-ping"></div>
        <div class="h-5 w-5 rounded-full bg-[#6B8CFF] border-2 border-white shadow-md flex items-center justify-center">
          <div class="h-2 w-2 rounded-full bg-white"></div>
        </div>
      `;
      break;

    case "destination":
      el.className = "relative flex items-center justify-center h-10 w-10 cursor-pointer";
      el.innerHTML = `
        <div class="h-10 w-10 rounded-full bg-[rgba(255,126,126,0.2)] flex items-center justify-center">
          <div class="h-7 w-7 rounded-full bg-[#FF7E7E] border-2 border-white shadow-lg flex items-center justify-center text-white font-bold text-xs">
            📍
          </div>
        </div>
      `;
      break;

    case "fuel":
      el.className = "h-7 w-7 rounded-full bg-[#0284C7] border-2 border-white shadow-md flex items-center justify-center text-white text-xs cursor-pointer";
      el.innerHTML = "⛽";
      break;

    case "hospital":
      el.className = "h-7 w-7 rounded-full bg-[#E11D48] border-2 border-white shadow-md flex items-center justify-center text-white text-xs cursor-pointer";
      el.innerHTML = "🏥";
      break;

    case "hazard":
      el.className = "h-7 w-7 rounded-full bg-[#D97706] border-2 border-white shadow-md flex items-center justify-center text-white text-xs cursor-pointer";
      el.innerHTML = "⚠️";
      break;

    case "weather":
      el.className = "h-7 w-7 rounded-full bg-[#0284C7] border-2 border-white shadow-md flex items-center justify-center text-white text-xs cursor-pointer";
      el.innerHTML = "⛅";
      break;

    default:
      el.className = "h-6 w-6 rounded-full bg-[#6B8CFF] border border-white shadow-xs cursor-pointer";
      break;
  }

  return el;
}
