"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/context/auth-context";

import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Compass, Plus, ArrowLeft, Send } from "lucide-react";
import {
  PlannerInputWizard,
  ItineraryTimeline,
  TripSummaryHeader,
  BudgetBreakdownCard,
  PackingChecklistCard,
} from "@/components/planner";
import { TripPlanInput, GeneratedItinerary } from "@/lib/types/planner";
import { generateMockItinerary } from "@/lib/constants/mock-planner-data";
import { Button, Badge, Card, Input } from "@/components/ui";
import { useAICompanion } from "@/lib/context/ai-companion-context";

export default function PlannerPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/auth/sign-in");
    }
  }, [user, loading, router]);

  const { planTripWithPrompt, isLoading } = useAICompanion();
  const [naturalPrompt, setNaturalPrompt] = useState("");

  const [currentInput, setCurrentInput] = useState<TripPlanInput>({
    destination: "Kyoto & Arashiyama, Japan",
    budgetLevel: "moderate",
    vehicle: "public_transit",
    travelers: "couple",
    foodPreference: "anything",
    interests: ["culture", "foodie", "photography"],
    travelDays: 4,
  });

  const [itinerary, setItinerary] = useState<GeneratedItinerary | null>(() =>
    generateMockItinerary(currentInput)
  );

  const [isEditing, setIsEditing] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--color-background)]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[var(--color-primary)]"></div>
        <p className="mt-4 text-xs text-[var(--color-text-secondary)]">Verifying safety credentials...</p>
      </div>
    );
  }

  if (!user) {
    return null;
  }


  const handleGenerate = (input: TripPlanInput) => {
    setCurrentInput(input);
    const newItinerary = generateMockItinerary(input);
    setItinerary(newItinerary);
    setIsEditing(false);
    toast.success(`Generated personalized ${input.travelDays}-Day itinerary for ${input.destination}!`);
  };

  const handleNaturalPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!naturalPrompt.trim() || isLoading) return;

    toast.info("Saha is crafting your custom trip plan...");
    const plan = await planTripWithPrompt(naturalPrompt);
    if (plan) {
      setItinerary(plan);
      setIsEditing(false);
      toast.success(`Saha crafted your trip plan for ${plan.destination}!`);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="primary" dot>
              Saha AI Companion Engine
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--color-text-primary)] tracking-tight">
            Journey Planner
          </h1>
          <p className="text-xs sm:text-sm text-[var(--color-text-secondary)]">
            Describe your ideal trip naturally, or use the guided step-by-step wizard.
          </p>
        </div>

        {itinerary && !isEditing && (
          <Button
            variant="primary"
            size="md"
            onClick={() => setIsEditing(true)}
            className="gap-2 shadow-sm shrink-0"
          >
            <Sparkles className="h-4 w-4" />
            Plan New Journey
          </Button>
        )}
      </div>

      {/* Natural Language Prompt Input Bar */}
      <Card glass className="p-4 sm:p-5 border-[var(--color-pastel-purple)]/50 shadow-md">
        <form onSubmit={handleNaturalPlan} className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[var(--color-primary)] uppercase tracking-wider">
            <Sparkles className="h-4 w-4 text-[var(--color-primary)] animate-pulse" />
            <span>Describe Your Journey To Saha</span>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <Input
              value={naturalPrompt}
              onChange={(e) => setNaturalPrompt(e.target.value)}
              placeholder="e.g. Plan a weekend trip from Hyderabad to Araku. We are 5 friends, budget ₹8000 each. We love waterfalls and cafés..."
              className="flex-1 text-xs h-11"
            />
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={!naturalPrompt.trim() || isLoading}
              className="h-11 px-6 shrink-0 gap-2 font-bold"
            >
              <Sparkles className="h-4 w-4" />
              <span>Ask Saha</span>
            </Button>
          </div>

          {/* Quick Natural Prompt Chips */}
          <div className="flex flex-wrap gap-1.5 pt-1 text-[11px] text-[var(--color-text-secondary)]">
            <span className="self-center font-medium mr-1">Examples:</span>
            {[
              "Hyderabad to Araku 3-day road trip, 5 friends, waterfalls & cafés",
              "Weekend getaway to Coorg, budget ₹6000, EV car with fast chargers",
              "4-day family trip to Manali, kid-friendly spots, scenic mountain passes",
            ].map((eg) => (
              <button
                key={eg}
                type="button"
                onClick={() => setNaturalPrompt(eg)}
                className="px-2.5 py-1 rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] transition-all cursor-pointer truncate max-w-xs sm:max-w-none"
              >
                {eg}
              </button>
            ))}
          </div>
        </form>
      </Card>

      {/* Main View: Wizard OR Generated Itinerary Dashboard */}
      <AnimatePresence mode="wait">
        {isEditing || !itinerary ? (
          <motion.div
            key="wizard"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
          >
            {itinerary && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsEditing(false)}
                className="gap-1.5 text-xs mb-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Current Itinerary
              </Button>
            )}

            <PlannerInputWizard onGenerate={handleGenerate} initialInput={currentInput} />
          </motion.div>
        ) : (
          <motion.div
            key="itinerary-view"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.3 }}
            className="space-y-8"
          >
            {/* Header Hero Card */}
            <TripSummaryHeader itinerary={itinerary} onModify={() => setIsEditing(true)} />

            {/* Content Layout Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left 2 Cols: Timeline */}
              <div className="lg:col-span-2 space-y-6">
                <ItineraryTimeline days={itinerary.days} />
              </div>

              {/* Right 1 Col: Budget & Packing Checklist */}
              <div className="space-y-6">
                <BudgetBreakdownCard items={itinerary.budgetBreakdown} totalCost={itinerary.totalCostEstimate} />
                <PackingChecklistCard categories={itinerary.packingCategories} />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
