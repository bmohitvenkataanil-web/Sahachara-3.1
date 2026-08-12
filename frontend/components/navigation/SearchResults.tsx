"use client";

import React from "react";
import { MapPin, Navigation, Sparkles } from "lucide-react";
import { SearchDestination } from "@/lib/types/navigation";

interface SearchResultsProps {
  results: SearchDestination[];
  onSelect: (dest: SearchDestination) => void;
  isLoading?: boolean;
}

export function SearchResults({ results, onSelect, isLoading }: SearchResultsProps) {
  if (isLoading) {
    return (
      <div className="w-full max-w-md mx-auto mt-2 bg-slate-900/95 backdrop-blur-md border border-slate-800 rounded-2xl p-4 shadow-2xl">
        <div className="flex items-center space-x-3 text-slate-400 text-sm animate-pulse">
          <Sparkles className="w-4 h-4 text-indigo-400 animate-spin" />
          <span>Searching OpenStreetMap destinations...</span>
        </div>
      </div>
    );
  }

  if (results.length === 0) return null;

  return (
    <div className="w-full max-w-md mx-auto mt-2 bg-slate-900/95 backdrop-blur-md border border-slate-800 rounded-2xl shadow-2xl overflow-hidden divide-y divide-slate-800/60 max-h-[60vh] overflow-y-auto">
      {results.map((item) => (
        <button
          key={item.id}
          onClick={() => onSelect(item)}
          className="w-full flex items-start p-3.5 text-left hover:bg-slate-800/80 active:bg-slate-800 transition-colors focus:outline-none min-h-[52px]"
        >
          <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl mr-3 shrink-0 mt-0.5">
            <MapPin className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold text-slate-100 truncate">{item.title}</div>
            <div className="text-xs text-slate-400 truncate mt-0.5">{item.subtitle}</div>
          </div>
        </button>
      ))}
    </div>
  );
}
