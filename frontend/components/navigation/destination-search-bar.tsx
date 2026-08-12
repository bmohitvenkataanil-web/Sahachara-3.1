"use client";

import React, { useState, useRef, useEffect } from "react";
import { Search, MapPin, X, Navigation, Shield, Compass, Loader2 } from "lucide-react";
import { SearchDestination, LatLng } from "@/lib/types/navigation";
import { searchProvider } from "@/lib/services/navigation";
import { Input, Badge } from "@/components/ui";
import { cn } from "@/lib/utils";

export interface DestinationSearchBarProps {
  onSelectDestination: (dest: SearchDestination) => void;
  selectedDestination?: SearchDestination | null;
  onClearDestination: () => void;
  userLocation?: LatLng;
}

const CATEGORY_CHIPS = [
  { label: "All Corridors", category: null, icon: Compass },
  { label: "Landmarks", category: "Landmark", icon: MapPin },
  { label: "Safety Hubs", category: "Safety Hub", icon: Shield },
  { label: "Transit", category: "Transit", icon: Navigation },
];

export function DestinationSearchBar({
  onSelectDestination,
  selectedDestination,
  onClearDestination,
  userLocation,
}: DestinationSearchBarProps) {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [destinations, setDestinations] = useState<SearchDestination[]>([]);
  const [loading, setLoading] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch search results from Geocoding service with debounce
  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const results = await searchProvider.searchPlaces(query, userLocation);
        if (active) {
          const filtered = activeCategory
            ? results.filter((r) => r.category === activeCategory)
            : results;
          setDestinations(filtered);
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
  }, [query, activeCategory, userLocation]);

  return (
    <div ref={searchRef} className="relative w-full z-20 space-y-2">
      {/* Floating Search Input with Glassmorphism */}
      <div className="relative flex items-center shadow-[var(--shadow-card)] rounded-[24px] bg-[var(--glass-bg)] border border-[var(--glass-border)] backdrop-blur-xl p-1">
        <Input
          placeholder="Search destination, highway corridor, or safety hub..."
          value={selectedDestination ? selectedDestination.title : query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (selectedDestination) onClearDestination();
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          leftIcon={
            loading ? (
              <div className="h-7 w-7 rounded-full bg-[var(--color-primary)]/15 flex items-center justify-center text-[var(--color-primary)]">
                <Loader2 className="h-4 w-4 animate-spin" />
              </div>
            ) : (
              <div className="h-7 w-7 rounded-full bg-[var(--color-primary)]/15 flex items-center justify-center text-[var(--color-primary)]">
                <Search className="h-4 w-4" />
              </div>
            )
          }
          rightIcon={
            query || selectedDestination ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  onClearDestination();
                }}
                className="h-7 w-7 rounded-full bg-[var(--color-background-sec)] flex items-center justify-center text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-all cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : undefined
          }
          className="h-12 border-transparent bg-transparent text-sm font-semibold shadow-none focus:ring-0 focus:border-transparent"
        />
      </div>

      {/* Quick Category Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {CATEGORY_CHIPS.map((chip) => {
          const isSelected = activeCategory === chip.category;
          const ChipIcon = chip.icon;
          return (
            <button
              key={chip.label}
              type="button"
              onClick={() => {
                setActiveCategory(chip.category);
                setIsOpen(true);
              }}
              className={cn(
                "px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 border shadow-2xs cursor-pointer backdrop-blur-md",
                isSelected
                  ? "bg-[var(--color-primary)] text-white border-[var(--color-primary)] shadow-sm"
                  : "bg-[var(--glass-bg)] text-[var(--color-text-secondary)] border-[var(--color-border)] hover:bg-[var(--color-background-sec)] hover:text-[var(--color-text-primary)]"
              )}
            >
              <ChipIcon className="h-3.5 w-3.5" />
              {chip.label}
            </button>
          );
        })}
      </div>

      {/* Autocomplete Suggestions Dropdown */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-[var(--color-surface)] rounded-[24px] border border-[var(--color-border)] shadow-[var(--shadow-lg)] p-2.5 max-h-80 overflow-y-auto z-30 space-y-1 backdrop-blur-2xl">
          {destinations.length > 0 ? (
            destinations.map((dest) => (
              <button
                key={dest.id}
                type="button"
                onClick={() => {
                  onSelectDestination(dest);
                  setQuery(dest.title);
                  setIsOpen(false);
                }}
                className="w-full text-left p-3 rounded-2xl hover:bg-[var(--color-background-sec)] transition-all flex items-center justify-between group cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-[var(--color-nav-blue)]/15 text-[var(--color-nav-blue)] flex items-center justify-center group-hover:scale-105 transition-transform shrink-0">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-[var(--color-text-primary)] truncate">{dest.title}</p>
                    <p className="text-[11px] text-[var(--color-text-secondary)] truncate">{dest.subtitle}</p>
                  </div>
                </div>
                {dest.distanceFromUser && (
                  <Badge variant="nav" className="text-[10px] shrink-0 ml-2">
                    {dest.distanceFromUser}
                  </Badge>
                )}
              </button>
            ))
          ) : (
            <div className="p-4 text-center text-xs text-[var(--color-text-secondary)]">
              {loading ? "Searching places..." : "No matching Indian destinations found."}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
