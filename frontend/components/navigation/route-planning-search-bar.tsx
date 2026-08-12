"use client";

import React, { useState, useRef, useEffect } from "react";
import { Search, MapPin, X, Navigation, Shield, Compass, Loader2, ArrowRightLeft } from "lucide-react";
import { SearchDestination, LatLng } from "@/lib/types/navigation";
import { searchProvider } from "@/lib/services/navigation";
import { Input, Badge, Button } from "@/components/ui";
import { cn } from "@/lib/utils";

export interface RoutePlanningSearchBarProps {
  selectedOrigin: SearchDestination | null;
  selectedDestination: SearchDestination | null;
  onSelectOrigin: (dest: SearchDestination | null) => void;
  onSelectDestination: (dest: SearchDestination | null) => void;
  userLocation?: LatLng;
  onUseCurrentLocationAsOrigin: () => void;
  onClearAll: () => void;
  className?: string;
}

export function RoutePlanningSearchBar({
  selectedOrigin,
  selectedDestination,
  onSelectOrigin,
  onSelectDestination,
  userLocation,
  onUseCurrentLocationAsOrigin,
  onClearAll,
  className,
}: RoutePlanningSearchBarProps) {
  const [originQuery, setOriginQuery] = useState("");
  const [destQuery, setDestQuery] = useState("");
  const [activeInput, setActiveInput] = useState<"origin" | "destination" | null>(null);

  const [searchResults, setSearchResults] = useState<SearchDestination[]>([]);
  const [loading, setLoading] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setActiveInput(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Debounced place search
  const currentQuery = activeInput === "origin" ? originQuery : activeInput === "destination" ? destQuery : "";

  useEffect(() => {
    if (!activeInput) return;

    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const results = await searchProvider.searchPlaces(currentQuery, userLocation);
        if (active) {
          setSearchResults(results);
        }
      } catch (err) {
        console.error("Failed to search places:", err);
      } finally {
        if (active) setLoading(false);
      }
    }, 250);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [currentQuery, activeInput, userLocation]);

  const handleSwap = () => {
    const tempOrigin = selectedOrigin;
    onSelectOrigin(selectedDestination);
    onSelectDestination(tempOrigin);
  };

  const hasSelections = Boolean(selectedOrigin || selectedDestination || originQuery || destQuery);

  return (
    <div ref={searchRef} className={cn("relative w-full z-30 space-y-2", className)}>
      {/* Main Glassmorphic Container */}
      <div className="p-4 sm:p-5 rounded-[28px] bg-[var(--glass-bg)] border border-[var(--glass-border)] shadow-[var(--shadow-card)] backdrop-blur-xl space-y-3">
        {/* Header Bar */}
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <Compass className="h-4 w-4 text-[var(--color-primary)] animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-primary)]">
              Route Planning & Exploration
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onUseCurrentLocationAsOrigin}
              className="text-[11px] font-bold text-[var(--color-primary)] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Navigation className="h-3 w-3" />
              Use Current Location
            </button>

            {hasSelections && (
              <button
                type="button"
                onClick={onClearAll}
                className="text-[11px] font-medium text-[var(--color-text-muted)] hover:text-[var(--color-danger)] transition-colors cursor-pointer ml-2"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Dual Input Fields: FROM and TO */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 relative">
          {/* FROM START LOCATION */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-text-muted)] px-1 block">
              FROM (Start Location)
            </label>
            <div className="relative">
              <Input
                placeholder="Search start location or city..."
                value={selectedOrigin ? selectedOrigin.title : originQuery}
                onChange={(e) => {
                  setOriginQuery(e.target.value);
                  if (selectedOrigin) onSelectOrigin(null);
                  setActiveInput("origin");
                }}
                onFocus={() => setActiveInput("origin")}
                leftIcon={
                  <div className="h-6 w-6 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-xs">
                    A
                  </div>
                }
                rightIcon={
                  selectedOrigin ? (
                    <button
                      type="button"
                      onClick={() => {
                        onSelectOrigin(null);
                        setOriginQuery("");
                      }}
                      className="text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  ) : null
                }
                className="h-11 rounded-2xl text-xs bg-[var(--color-surface)]"
              />
            </div>
          </div>

          {/* TO DESTINATION */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-text-muted)] px-1 block">
              TO (Destination)
            </label>
            <div className="relative">
              <Input
                placeholder="Search destination, city, or highway..."
                value={selectedDestination ? selectedDestination.title : destQuery}
                onChange={(e) => {
                  setDestQuery(e.target.value);
                  if (selectedDestination) onSelectDestination(null);
                  setActiveInput("destination");
                }}
                onFocus={() => setActiveInput("destination")}
                leftIcon={
                  <div className="h-6 w-6 rounded-full bg-red-500/15 text-red-600 dark:text-red-400 flex items-center justify-center font-bold text-xs">
                    B
                  </div>
                }
                rightIcon={
                  selectedDestination ? (
                    <button
                      type="button"
                      onClick={() => {
                        onSelectDestination(null);
                        setDestQuery("");
                      }}
                      className="text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  ) : null
                }
                className="h-11 rounded-2xl text-xs bg-[var(--color-surface)]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Auto-complete Search Dropdown Panel */}
      {activeInput && (
        <div className="absolute top-full left-0 right-0 mt-2 z-40 rounded-[24px] bg-[var(--color-surface)] border border-[var(--color-border)] shadow-[var(--shadow-lg)] overflow-hidden max-h-80 overflow-y-auto">
          <div className="p-3 border-b border-[var(--color-border)]/60 bg-[var(--color-background-sec)] flex items-center justify-between text-xs">
            <span className="font-bold text-[var(--color-text-primary)]">
              {activeInput === "origin" ? "Select Start Location (FROM)" : "Select Destination (TO)"}
            </span>
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--color-primary)]" />}
          </div>

          <div className="p-2 space-y-1">
            {/* Quick Option: My Current Location if selecting origin */}
            {activeInput === "origin" && (
              <button
                type="button"
                onClick={() => {
                  onUseCurrentLocationAsOrigin();
                  setActiveInput(null);
                }}
                className="w-full text-left p-3 rounded-xl hover:bg-[var(--color-primary)]/10 transition-colors flex items-center gap-3 cursor-pointer group"
              >
                <div className="h-8 w-8 rounded-full bg-[var(--color-primary)]/15 text-[var(--color-primary)] flex items-center justify-center shrink-0">
                  <Navigation className="h-4 w-4" />
                </div>
                <div>
                  <span className="text-xs font-bold text-[var(--color-text-primary)] group-hover:text-[var(--color-primary)] block">
                    My Current Location (GPS)
                  </span>
                  <span className="text-[10px] text-[var(--color-text-secondary)] block font-normal">
                    Start route directly from your current position
                  </span>
                </div>
              </button>
            )}

            {searchResults.map((dest) => (
              <button
                key={dest.id}
                type="button"
                onClick={() => {
                  if (activeInput === "origin") {
                    onSelectOrigin(dest);
                    setOriginQuery("");
                  } else {
                    onSelectDestination(dest);
                    setDestQuery("");
                  }
                  setActiveInput(null);
                }}
                className="w-full text-left p-3 rounded-xl hover:bg-[var(--color-background-sec)] transition-colors flex items-center justify-between cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-[var(--color-surface-sec)] text-[var(--color-text-secondary)] flex items-center justify-center shrink-0 group-hover:bg-[var(--color-primary)]/15 group-hover:text-[var(--color-primary)]">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-[var(--color-text-primary)] block">
                      {dest.title}
                    </span>
                    <span className="text-[10px] text-[var(--color-text-secondary)] block font-normal">
                      {dest.subtitle}
                    </span>
                  </div>
                </div>

                <Badge variant="outline" className="text-[10px] shrink-0">
                  {dest.category}
                </Badge>
              </button>
            ))}

            {searchResults.length === 0 && !loading && (
              <div className="p-4 text-center text-xs text-[var(--color-text-secondary)]">
                No matching locations found. Try typing a city or landmark.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
