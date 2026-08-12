"use client";

import React from "react";
import { Wrench, Disc, Zap, Truck, Flame, Phone } from "lucide-react";
import { BreakdownOption } from "@/lib/types/emergency";
import { Card, Badge, Button } from "@/components/ui";
import { toast } from "sonner";

export interface VehicleBreakdownCardProps {
  options: BreakdownOption[];
}

const BREAKDOWN_ICONS: Record<string, React.ElementType> = {
  Disc,
  Zap,
  Truck,
  Flame,
};

export function VehicleBreakdownCard({ options }: VehicleBreakdownCardProps) {
  const handleRequest = (opt: BreakdownOption) => {
    toast.success(`Requested ${opt.title}! Mobile dispatch dispatched (ETA: ${opt.estimatedWait}).`);
  };

  return (
    <Card className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-[var(--color-text-primary)] flex items-center gap-2">
            <Wrench className="h-4 w-4 text-[var(--color-primary)]" />
            Vehicle Breakdown Assistance
          </h3>
          <p className="text-xs text-[var(--color-text-secondary)]">Instant roadside dispatch & towing</p>
        </div>
        <Badge variant="warning">24/7 Roadside Active</Badge>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {options.map((opt) => {
          const Icon = BREAKDOWN_ICONS[opt.iconName] || Wrench;

          return (
            <div
              key={opt.id}
              className="p-4 rounded-[var(--radius-lg)] bg-[var(--color-surface)] border border-[var(--color-border)] shadow-xs hover:border-[var(--color-primary)]/40 transition-all flex flex-col justify-between space-y-3"
            >
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-[var(--radius-md)] bg-[var(--color-primary)]/10 text-[var(--color-primary)] shrink-0">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[var(--color-text-primary)]">{opt.title}</h4>
                  <p className="text-[11px] text-[var(--color-text-secondary)] leading-relaxed mt-0.5">{opt.description}</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[var(--color-border)]/50">
                <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                  ETA {opt.estimatedWait}
                </span>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleRequest(opt)}
                  className="text-xs h-7 px-2.5 gap-1 shadow-xs"
                >
                  <Phone className="h-3 w-3" />
                  Request Assistance
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
