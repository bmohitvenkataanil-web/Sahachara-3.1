"use client";

import React, { useState, useEffect, useRef } from "react";
import { Search, MapPin, X, ArrowLeft } from "lucide-react";
import { SearchDestination } from "@/lib/types/navigation";

interface DestinationSearchProps {
  onSelectDestination: (dest: SearchDestination) => void;
  onClearDestination: () => void;
  selectedDestination: SearchDestination | null;
  onSearchQueryChange?: (query: string) => void;
  isSearching: boolean;
}

export function DestinationSearch({
  onSelectDestination,
  onClearDestination,
  selectedDestination,
  onSearchQueryChange,
  isSearching,
}: DestinationSearchProps) {
  const [query, setQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync state if selected destination changes externally
  useEffect(() => {
    if (selectedDestination) {
      setQuery(selectedDestination.title);
    }
  }, [selectedDestination]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    if (onSearchQueryChange) {
      onSearchQueryChange(val);
    }
  };

  const handleClear = () => {
    setQuery("");
    onClearDestination();
    if (inputRef.current) inputRef.current.focus();
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="relative flex items-center w-full h-12 px-3.5 bg-slate-900/90 backdrop-blur-md text-white border border-slate-800 rounded-2xl shadow-xl transition-all">
        {selectedDestination ? (
          <button
            onClick={handleClear}
            className="p-2 -ml-1 text-slate-400 hover:text-white rounded-full focus:outline-none"
            aria-label="Back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        ) : (
          <Search className="w-5 h-5 text-indigo-400 shrink-0 mr-2" />
        )}

        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={handleChange}
          onFocus={() => setIsFocused(true)}
          placeholder="Where are you going?"
          className="w-full h-full bg-transparent text-sm font-medium text-slate-100 placeholder-slate-400 focus:outline-none"
        />

        {query.length > 0 && (
          <button
            onClick={handleClear}
            className="p-1.5 text-slate-400 hover:text-white rounded-full"
            aria-label="Clear search"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
