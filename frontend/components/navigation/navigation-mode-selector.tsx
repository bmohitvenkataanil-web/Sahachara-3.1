"use client";

import React from "react";
import { NavigationMode } from "@/lib/types/navigation";
import { Navigation, PlayCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export interface NavigationModeSelectorProps {
  mode: NavigationMode;
  onChangeMode: (mode: NavigationMode) => void;
  className?: string;
}

export function NavigationModeSelector({
  mode,
  onChangeMode,
  className,
}: NavigationModeSelectorProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center p-1 rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] shadow-xs text-xs font-bold",
        className
      )}
    >
      {/* Live Navigation Option */}
      <button
        type="button"
        onClick={() => onChangeMode("live")}
        aria-pressed={mode === "live"}
        className={cn(
          "flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all cursor-pointer",
          mode === "live"
            ? "bg-[var(--color-primary)] text-white shadow-xs font-extrabold"
            : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
        )}
      >
        <Navigation className="h-3.5 w-3.5" />
        <span>Live Navigation</span>
      </button>

      {/* Sample Drive Option */}
      <button
        type="button"
        onClick={() => onChangeMode("sample")}
        aria-pressed={mode === "sample"}
        className={cn(
          "flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all cursor-pointer",
          mode === "sample"
            ? "bg-[var(--color-nav-blue)] text-white shadow-xs font-extrabold"
            : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
        )}
      >
        <PlayCircle className="h-3.5 w-3.5" />
        <span>Sample Drive</span>
      </button>
    </div>
  );
}
