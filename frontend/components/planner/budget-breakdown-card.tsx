"use client";

import React from "react";
import { DollarSign, PieChart, ShieldCheck } from "lucide-react";
import { BudgetItem } from "@/lib/types/planner";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui";

export interface BudgetBreakdownCardProps {
  items: BudgetItem[];
  totalCost: string;
}

export function BudgetBreakdownCard({ items, totalCost }: BudgetBreakdownCardProps) {
  return (
    <Card className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-[var(--color-text-primary)] flex items-center gap-2">
            <PieChart className="h-4 w-4 text-[var(--color-primary)]" />
            Budget Breakdown
          </h3>
          <p className="text-xs text-[var(--color-text-secondary)]">Estimated allocation for your trip</p>
        </div>
        <span className="text-lg font-extrabold text-[var(--color-primary)]">{totalCost}</span>
      </div>

      {/* Stacked Progress Bar */}
      <div className="h-3 w-full bg-[var(--color-muted)] rounded-full overflow-hidden flex">
        {items.map((item) => (
          <div
            key={item.category}
            style={{ width: `${item.percentage}%` }}
            className={`h-full ${item.color}`}
            title={`${item.category}: ${item.percentage}%`}
          />
        ))}
      </div>

      {/* Itemized Legend List */}
      <div className="space-y-2 pt-2">
        {items.map((item) => (
          <div key={item.category} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className={`h-2.5 w-2.5 rounded-full ${item.color}`} />
              <span className="text-[var(--color-text-primary)] font-medium">{item.category}</span>
            </div>
            <span className="font-semibold text-[var(--color-text-secondary)]">${item.amount} USD ({item.percentage}%)</span>
          </div>
        ))}
      </div>
    </Card>
  );
}
