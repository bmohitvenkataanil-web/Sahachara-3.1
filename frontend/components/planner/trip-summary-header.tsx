"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Compass,
  Calendar,
  DollarSign,
  Car,
  Users,
  Utensils,
  Share2,
  Bookmark,
  Navigation,
  Edit3,
  Sparkles,
} from "lucide-react";
import { GeneratedItinerary } from "@/lib/types/planner";
import { Button, Card, Badge } from "@/components/ui";
import { ROUTES } from "@/lib/constants";
import { toast } from "sonner";

export interface TripSummaryHeaderProps {
  itinerary: GeneratedItinerary;
  onModify: () => void;
}

export function TripSummaryHeader({ itinerary, onModify }: TripSummaryHeaderProps) {
  const { input } = itinerary;

  const handleSave = () => {
    toast.success("Trip saved to your Sahachaara dashboard!");
  };

  const handleShare = () => {
    toast.success("Itinerary share link copied to clipboard!");
  };

  return (
    <Card glass className="overflow-hidden p-0 border-[var(--color-primary)]/30 shadow-[var(--shadow-lg)]">
      <div className="relative h-48 sm:h-64 w-full bg-[var(--color-muted)]">
        <img
          src={itinerary.coverImage}
          alt={itinerary.destination}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

        {/* Action Controls */}
        <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
          <Button variant="ghost" size="icon" onClick={handleSave} className="bg-black/40 text-white hover:bg-black/60 rounded-full">
            <Bookmark className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={handleShare} className="bg-black/40 text-white hover:bg-black/60 rounded-full">
            <Share2 className="h-4 w-4" />
          </Button>
        </div>

        {/* Header Text Overlay */}
        <div className="absolute bottom-6 left-6 right-6 text-white space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="primary" className="bg-[var(--color-primary)] text-white">
              {itinerary.travelDays} Days Journey
            </Badge>
            <Badge variant="secondary" className="bg-white/20 backdrop-blur-md text-white border-none">
              Est. Total: {itinerary.totalCostEstimate}
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight drop-shadow-md">
            {itinerary.destination}
          </h1>
        </div>
      </div>

      {/* Preferences Bar */}
      <div className="p-4 sm:p-6 bg-[var(--color-surface)] flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-border)]">
        <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--color-text-secondary)]">
          {input ? (
            <>
              <span className="flex items-center gap-1 font-semibold text-[var(--color-text-primary)]">
                <Car className="h-4 w-4 text-[var(--color-primary)]" />
                {input.vehicle.replace("_", " ").toUpperCase()}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Users className="h-4 w-4 text-[var(--color-secondary)]" />
                {input.travelers.toUpperCase()}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Utensils className="h-4 w-4 text-[var(--color-accent)]" />
                {input.foodPreference.replace("_", " ")}
              </span>
            </>
          ) : (
            <span className="flex items-center gap-1 font-semibold text-[var(--color-text-primary)]">
              <Sparkles className="h-4 w-4 text-[var(--color-primary)]" />
              AI Generated Journey
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <Button variant="soft" size="sm" onClick={onModify} className="gap-1.5 text-xs">
            <Edit3 className="h-3.5 w-3.5" />
            Edit Preferences
          </Button>
          <Button variant="primary" size="sm" asChild className="gap-1.5 text-xs shadow-xs">
            <Link href={ROUTES.NAVIGATION}>
              <Navigation className="h-3.5 w-3.5" />
              Open in Navigation
            </Link>
          </Button>
        </div>
      </div>
    </Card>
  );
}
