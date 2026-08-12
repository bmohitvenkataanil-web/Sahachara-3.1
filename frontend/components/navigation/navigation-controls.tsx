"use client";

import React from "react";
import { Locate, Car, RefreshCw, Compass, Plus, Minus } from "lucide-react";
import { Button } from "@/components/ui";
import { cn } from "@/lib/utils";

import { GPSStatus } from "@/lib/types/navigation";

export interface NavigationControlsProps {
  onLocateMe: () => void;
  onResetCompass?: () => void;
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  showTraffic: boolean;
  onToggleTraffic: () => void;
  onRecalculate: () => void;
  isFollowingUser?: boolean;
  gpsStatus?: GPSStatus;
  className?: string;
}

export function NavigationControls({
  onLocateMe,
  onResetCompass,
  onZoomIn,
  onZoomOut,
  showTraffic,
  onToggleTraffic,
  onRecalculate,
  isFollowingUser = true,
  gpsStatus,
  className,
}: NavigationControlsProps) {
  return (
    <div className={cn("flex flex-col gap-2.5 z-20", className)}>
      {/* Recenter Live GPS Button */}
      <Button
        variant={!isFollowingUser ? "primary" : "secondary"}
        size="map"
        onClick={onLocateMe}
        title={!isFollowingUser ? "Resume camera follow mode" : "Recenter on live location"}
        className={cn(
          "rounded-[20px] shadow-[var(--shadow-md)] backdrop-blur-xl transition-all relative",
          !isFollowingUser
            ? "bg-[var(--color-primary)] text-white shadow-lg ring-4 ring-[var(--color-primary)]/30 animate-bounce"
            : "bg-[var(--glass-bg)] border border-[var(--glass-border)] text-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-white"
        )}
      >
        <Locate className="h-5 w-5" />
      </Button>

      {/* Compass / Reset North Bearing */}
      {onResetCompass && (
        <Button
          variant="secondary"
          size="map"
          onClick={onResetCompass}
          title="Reset map orientation to North"
          className="rounded-[20px] shadow-[var(--shadow-md)] bg-[var(--glass-bg)] border border-[var(--glass-border)] text-[#7C3AED] hover:bg-[#7C3AED] hover:text-white backdrop-blur-xl transition-all"
        >
          <Compass className="h-5 w-5" />
        </Button>
      )}

      {/* Zoom In (+) */}
      {onZoomIn && (
        <Button
          variant="secondary"
          size="map"
          onClick={onZoomIn}
          title="Zoom In"
          className="rounded-[20px] shadow-[var(--shadow-md)] bg-[var(--glass-bg)] border border-[var(--glass-border)] text-[var(--color-text-primary)] hover:bg-[var(--color-background-sec)] backdrop-blur-xl transition-all"
        >
          <Plus className="h-5 w-5" />
        </Button>
      )}

      {/* Zoom Out (-) */}
      {onZoomOut && (
        <Button
          variant="secondary"
          size="map"
          onClick={onZoomOut}
          title="Zoom Out"
          className="rounded-[20px] shadow-[var(--shadow-md)] bg-[var(--glass-bg)] border border-[var(--glass-border)] text-[var(--color-text-primary)] hover:bg-[var(--color-background-sec)] backdrop-blur-xl transition-all"
        >
          <Minus className="h-5 w-5" />
        </Button>
      )}

      {/* Traffic Heatmap Toggle */}
      <Button
        variant={showTraffic ? "warning" : "secondary"}
        size="map"
        onClick={onToggleTraffic}
        title="Toggle Traffic Heatmap Layer"
        className={cn(
          "rounded-[20px] shadow-[var(--shadow-md)] backdrop-blur-xl transition-all",
          !showTraffic && "bg-[var(--glass-bg)] border border-[var(--glass-border)] text-[var(--color-text-secondary)]"
        )}
      >
        <Car className="h-5 w-5" />
      </Button>

      {/* Recalculate Route Button */}
      <Button
        variant="secondary"
        size="map"
        onClick={onRecalculate}
        title="Recalculate Route Strategies"
        className="rounded-[20px] shadow-[var(--shadow-md)] bg-[var(--glass-bg)] border border-[var(--glass-border)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] backdrop-blur-xl transition-all"
      >
        <RefreshCw className="h-5 w-5" />
      </Button>
    </div>
  );
}
