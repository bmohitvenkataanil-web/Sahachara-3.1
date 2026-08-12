"use client";

import React, { useState } from "react";
import { Stethoscope, Shield, Wrench, MapPin, Phone, Navigation } from "lucide-react";
import { NearbyFacility, FacilityType } from "@/lib/types/emergency";
import { Card, Badge, Button } from "@/components/ui";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import Link from "next/link";
import { ROUTES } from "@/lib/constants";

export interface NearbyServicesTabsProps {
  hospitals: NearbyFacility[];
  police: NearbyFacility[];
  mechanics: NearbyFacility[];
}

const TABS: { id: FacilityType; label: string; icon: React.ElementType }[] = [
  { id: "hospital", label: "Hospitals & ER", icon: Stethoscope },
  { id: "police", label: "Police Stations", icon: Shield },
  { id: "mechanic", label: "Roadside Mechanics", icon: Wrench },
];

export function NearbyServicesTabs({ hospitals, police, mechanics }: NearbyServicesTabsProps) {
  const [activeTab, setActiveTab] = useState<FacilityType>("hospital");

  const activeList =
    activeTab === "hospital"
      ? hospitals
      : activeTab === "police"
      ? police
      : mechanics;

  const handleCall = (facility: NearbyFacility) => {
    toast.success(`Calling ${facility.name} (${facility.phone})...`);
  };

  return (
    <Card className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-bold text-[var(--color-text-primary)]">
          Nearby Emergency Services
        </h3>
        <Badge variant="outline" className="text-xs">
          GPS Radius &lt; 5 km
        </Badge>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-2 border-b border-[var(--color-border)] pb-2 overflow-x-auto no-scrollbar">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "px-3.5 py-2 rounded-[var(--radius-md)] text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-2 cursor-pointer",
                isActive
                  ? "bg-[var(--color-primary)] text-white shadow-xs"
                  : "bg-[var(--color-muted)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Facility List */}
      <div className="space-y-3">
        {activeList.map((facility) => (
          <div
            key={facility.id}
            className="p-4 rounded-[var(--radius-lg)] bg-[var(--color-surface)] border border-[var(--color-border)] shadow-xs hover:border-[var(--color-primary)]/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h4 className="text-xs font-bold text-[var(--color-text-primary)]">{facility.name}</h4>
                <Badge variant="success" className="text-[9px] px-1.5">
                  {facility.openStatus}
                </Badge>
              </div>
              <p className="text-[11px] text-[var(--color-text-secondary)] flex items-center gap-1">
                <MapPin className="h-3 w-3 text-[var(--color-primary)] shrink-0" />
                {facility.address} ({facility.distance})
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Button
                variant="soft"
                size="sm"
                onClick={() => handleCall(facility)}
                className="text-xs gap-1"
              >
                <Phone className="h-3.5 w-3.5" />
                Call
              </Button>
              <Button
                variant="primary"
                size="sm"
                asChild
                className="text-xs gap-1 shadow-xs"
              >
                <Link href={ROUTES.NAVIGATION}>
                  <Navigation className="h-3.5 w-3.5" />
                  Navigate
                </Link>
              </Button>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
