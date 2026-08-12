"use client";

import React, { useState } from "react";
import { CheckSquare, FileText, Smartphone, Shirt, Check } from "lucide-react";
import { PackingCategory } from "@/lib/types/planner";
import { Card, Badge } from "@/components/ui";
import { cn } from "@/lib/utils";

export interface PackingChecklistCardProps {
  categories: PackingCategory[];
}

export function PackingChecklistCard({ categories }: PackingChecklistCardProps) {
  const [itemsState, setItemsState] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    categories.forEach((cat) => {
      cat.items.forEach((item) => {
        initial[item.id] = item.checked;
      });
    });
    return initial;
  });

  const toggleItem = (id: string) => {
    setItemsState((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const totalItems = Object.keys(itemsState).length;
  const packedCount = Object.values(itemsState).filter(Boolean).length;
  const progressPct = totalItems > 0 ? Math.round((packedCount / totalItems) * 100) : 0;

  return (
    <Card className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-[var(--color-text-primary)] flex items-center gap-2">
            <CheckSquare className="h-4 w-4 text-[var(--color-primary)]" />
            Smart Packing Assistant
          </h3>
          <p className="text-xs text-[var(--color-text-secondary)]">Customized checklist for your trip</p>
        </div>
        <Badge variant={progressPct === 100 ? "success" : "primary"}>
          {packedCount} / {totalItems} Packed ({progressPct}%)
        </Badge>
      </div>

      {/* Progress Bar */}
      <div className="h-2 w-full bg-[var(--color-muted)] rounded-full overflow-hidden">
        <div
          className="h-full bg-[var(--color-primary)] transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Categories */}
      <div className="space-y-4 pt-2">
        {categories.map((cat) => (
          <div key={cat.name} className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-secondary)]">
              {cat.name}
            </h4>
            <div className="space-y-1">
              {cat.items.map((item) => {
                const isChecked = !!itemsState[item.id];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleItem(item.id)}
                    className={cn(
                      "w-full text-left p-2.5 rounded-[var(--radius-md)] text-xs flex items-center gap-3 transition-colors cursor-pointer",
                      isChecked
                        ? "bg-[var(--color-muted)]/50 text-[var(--color-text-secondary)] line-through"
                        : "bg-[var(--color-surface)] text-[var(--color-text-primary)] hover:bg-[var(--color-muted)]/60"
                    )}
                  >
                    <span
                      className={cn(
                        "h-4 w-4 rounded flex items-center justify-center border transition-colors shrink-0",
                        isChecked
                          ? "bg-[var(--color-primary)] border-[var(--color-primary)] text-white"
                          : "border-[var(--color-border)] bg-[var(--color-surface)]"
                      )}
                    >
                      {isChecked && <Check className="h-3 w-3" />}
                    </span>
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
