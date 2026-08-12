"use client";

import React from "react";
import {
  Sparkles,
  MapPin,
  Coffee,
  AlertTriangle,
  PhoneCall,
  ShieldCheck,
  Zap,
  Navigation,
  CheckCircle2,
  DollarSign,
  ChevronRight,
} from "lucide-react";
import { AICardPayload } from "@/lib/services/ai";
import { Badge, Button } from "@/components/ui";
import { cn } from "@/lib/utils";

interface SahaRichCardsProps {
  card: AICardPayload;
  onAction?: (actionName: string, card: AICardPayload) => void;
}

export function SahaRichCards({ card, onAction }: SahaRichCardsProps) {
  if (card.type === "safety_alert") {
    const isCritical = card.severity === "critical";
    const isWarning = card.severity === "warning";

    return (
      <div
        className={cn(
          "p-3.5 rounded-[var(--radius-lg)] border backdrop-blur-md transition-all space-y-2 mt-2",
          isCritical
            ? "bg-red-500/10 border-red-500/40 text-red-900 dark:text-red-200"
            : isWarning
            ? "bg-amber-500/10 border-amber-500/40 text-amber-900 dark:text-amber-200"
            : "bg-blue-500/10 border-blue-500/40 text-blue-900 dark:text-blue-200"
        )}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className={cn("h-4 w-4 shrink-0", isCritical ? "text-red-500 animate-pulse" : "text-amber-500")} />
            <span className="text-xs font-bold">{card.title}</span>
          </div>
          {card.distance && (
            <Badge variant="secondary" className="text-[10px] px-1.5 py-0.5">
              {card.distance}
            </Badge>
          )}
        </div>
        {card.description && <p className="text-[11px] leading-relaxed opacity-90">{card.description}</p>}
        {card.actionLabel && (
          <Button
            size="sm"
            variant={isCritical ? "danger" : "secondary"}
            className="w-full text-xs h-7 mt-1 gap-1"
            onClick={() => onAction?.(card.actionLabel || "Action", card)}
          >
            <Navigation className="h-3 w-3" />
            {card.actionLabel}
          </Button>
        )}
      </div>
    );
  }

  if (card.type === "emergency_action") {
    return (
      <div className="p-4 rounded-[var(--radius-lg)] bg-red-950/20 border border-red-500/40 backdrop-blur-md space-y-3 mt-2">
        <div className="flex items-center gap-2 text-red-500">
          <PhoneCall className="h-4 w-4 animate-bounce shrink-0" />
          <h4 className="text-xs font-extrabold text-[var(--color-text-primary)]">{card.title}</h4>
        </div>
        {card.description && <p className="text-[11px] text-[var(--color-text-secondary)]">{card.description}</p>}
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="danger"
            className="flex-1 text-xs h-8 gap-1.5 font-bold"
            onClick={() => onAction?.("Call Emergency Helpline", card)}
          >
            <PhoneCall className="h-3.5 w-3.5" />
            Call 112
          </Button>
          <Button
            size="sm"
            variant="secondary"
            className="flex-1 text-xs h-8 gap-1.5"
            onClick={() => onAction?.("Nearby Towing", card)}
          >
            <MapPin className="h-3.5 w-3.5" />
            Nearby Towing
          </Button>
        </div>
      </div>
    );
  }

  // Default Recommendation Card
  return (
    <div className="p-3.5 rounded-[var(--radius-lg)] bg-[var(--color-surface)]/80 border border-[var(--color-pastel-purple)]/40 backdrop-blur-md shadow-xs space-y-2 mt-2">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-md bg-[var(--color-pastel-purple)]/20 text-[var(--color-primary)] shrink-0">
            {card.category?.includes("Fuel") || card.category?.includes("EV") ? (
              <Zap className="h-3.5 w-3.5" />
            ) : (
              <Coffee className="h-3.5 w-3.5" />
            )}
          </div>
          <div>
            <h5 className="text-xs font-bold text-[var(--color-text-primary)] line-clamp-1">{card.title}</h5>
            <span className="text-[10px] text-[var(--color-text-secondary)]">{card.category || "Recommendation"}</span>
          </div>
        </div>
        {card.rating && (
          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-300">
            ★ {card.rating}
          </span>
        )}
      </div>

      {card.description && <p className="text-[11px] text-[var(--color-text-secondary)] leading-relaxed">{card.description}</p>}

      <div className="flex items-center justify-between pt-1 text-[11px]">
        {card.distance && <span className="text-[10px] font-medium text-[var(--color-primary)]">{card.distance}</span>}
        {card.actionLabel && (
          <button
            onClick={() => onAction?.(card.actionLabel || "Add", card)}
            className="text-[11px] font-semibold text-[var(--color-primary)] hover:underline flex items-center gap-0.5 ml-auto"
          >
            {card.actionLabel}
            <ChevronRight className="h-3 w-3" />
          </button>
        )}
      </div>
    </div>
  );
}
