"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MapPin,
  Calendar,
  DollarSign,
  Car,
  Users,
  Utensils,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Check,
  Plus,
  Minus,
} from "lucide-react";
import {
  TripPlanInput,
  BudgetLevel,
  VehicleType,
  TravelersType,
  FoodPrefType,
} from "@/lib/types/planner";
import {
  BUDGET_LEVELS,
  VEHICLE_OPTIONS,
  TRAVELERS_OPTIONS,
  FOOD_OPTIONS,
  INTEREST_OPTIONS,
} from "@/lib/constants/mock-planner-data";
import { Card, Button, Input, Badge } from "@/components/ui";
import { cn } from "@/lib/utils";

export interface PlannerInputWizardProps {
  onGenerate: (input: TripPlanInput) => void;
  initialInput?: Partial<TripPlanInput>;
}

export function PlannerInputWizard({ onGenerate, initialInput }: PlannerInputWizardProps) {
  const [step, setStep] = useState(1);

  // Form state
  const [destination, setDestination] = useState(initialInput?.destination || "Kyoto, Japan");
  const [travelDays, setTravelDays] = useState(initialInput?.travelDays || 4);
  const [budgetLevel, setBudgetLevel] = useState<BudgetLevel>(initialInput?.budgetLevel || "moderate");
  const [vehicle, setVehicle] = useState<VehicleType>(initialInput?.vehicle || "public_transit");
  const [travelers, setTravelers] = useState<TravelersType>(initialInput?.travelers || "couple");
  const [foodPreference, setFoodPreference] = useState<FoodPrefType>(initialInput?.foodPreference || "anything");
  const [selectedInterests, setSelectedInterests] = useState<string[]>(
    initialInput?.interests || ["culture", "foodie", "photography"]
  );

  const toggleInterest = (id: string) => {
    setSelectedInterests((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleFinish = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerate({
      destination,
      travelDays,
      budgetLevel,
      vehicle,
      travelers,
      foodPreference,
      interests: selectedInterests,
    });
  };

  return (
    <Card glass className="p-6 sm:p-8 shadow-[var(--shadow-lg)] border-[var(--color-primary)]/30 max-w-3xl mx-auto">
      {/* Wizard Header & Progress Bar */}
      <div className="mb-8 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-primary)]/15 text-[var(--color-primary)] font-bold text-xs">
              0{step}
            </span>
            <h2 className="text-lg font-bold text-[var(--color-text-primary)]">
              {step === 1 ? "Where & How Long?" : step === 2 ? "Budget & Vehicle" : "Travelers & Preferences"}
            </h2>
          </div>
          <Badge variant="primary">Step {step} of 3</Badge>
        </div>

        {/* Step Indicator Bar */}
        <div className="h-1.5 w-full bg-[var(--color-muted)] rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-[var(--color-primary)]"
            animate={{ width: `${(step / 3) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Form Content Steps */}
      <form onSubmit={handleFinish}>
        <AnimatePresence mode="wait">
          {/* STEP 1: Destination & Duration */}
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)] mb-2">
                  Destination City or Region
                </label>
                <Input
                  placeholder="e.g. Kyoto, Switzerland, Paris, Tokyo..."
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  leftIcon={<MapPin className="h-4 w-4 text-[var(--color-primary)]" />}
                  className="h-12 text-base"
                />

                {/* Popular Quick Chips */}
                <div className="flex flex-wrap gap-2 mt-3">
                  <span className="text-xs text-[var(--color-text-secondary)] self-center mr-1">Popular:</span>
                  {["Kyoto, Japan", "Zurich, Switzerland", "Paris, France", "Tokyo, Japan"].map((place) => (
                    <button
                      key={place}
                      type="button"
                      onClick={() => setDestination(place)}
                      className={cn(
                        "text-xs px-2.5 py-1 rounded-full border transition-colors cursor-pointer",
                        destination === place
                          ? "bg-[var(--color-primary)]/15 border-[var(--color-primary)] text-[var(--color-primary)] font-semibold"
                          : "bg-[var(--color-surface)] border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-muted)]"
                      )}
                    >
                      {place}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)] mb-2">
                  Trip Duration (Days)
                </label>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-3 p-2 rounded-[var(--radius-lg)] bg-[var(--color-muted)] border border-[var(--color-border)]">
                    <button
                      type="button"
                      onClick={() => setTravelDays(Math.max(1, travelDays - 1))}
                      className="h-9 w-9 rounded-full bg-[var(--color-surface)] flex items-center justify-center text-[var(--color-text-primary)] hover:bg-[var(--color-border)] transition-colors"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="text-xl font-bold text-[var(--color-text-primary)] min-w-12 text-center">
                      {travelDays} Days
                    </span>
                    <button
                      type="button"
                      onClick={() => setTravelDays(Math.min(14, travelDays + 1))}
                      className="h-9 w-9 rounded-full bg-[var(--color-surface)] flex items-center justify-center text-[var(--color-text-primary)] hover:bg-[var(--color-border)] transition-colors"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="text-xs text-[var(--color-text-secondary)]">
                    Paced for optimal daily exploration without fatigue.
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 2: Budget & Vehicle */}
          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {/* Budget Cards */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)] mb-3">
                  Budget Style
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {BUDGET_LEVELS.map((lvl) => {
                    const isSelected = budgetLevel === lvl.id;
                    return (
                      <button
                        key={lvl.id}
                        type="button"
                        onClick={() => setBudgetLevel(lvl.id)}
                        className={cn(
                          "text-left p-4 rounded-[var(--radius-lg)] border transition-all cursor-pointer",
                          isSelected
                            ? "border-[var(--color-primary)] bg-[var(--color-primary)]/10 ring-2 ring-[var(--color-primary)]/30"
                            : "border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-primary)]/40"
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold text-[var(--color-text-primary)]">{lvl.label}</span>
                          <span className="text-xs font-bold text-[var(--color-primary)]">{lvl.range}</span>
                        </div>
                        <p className="text-xs text-[var(--color-text-secondary)] mt-1">{lvl.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Vehicle Options */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)] mb-3">
                  Preferred Vehicle / Mode of Transport
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {VEHICLE_OPTIONS.map((v) => {
                    const isSelected = vehicle === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setVehicle(v.id)}
                        className={cn(
                          "text-left p-3 rounded-[var(--radius-lg)] border transition-all cursor-pointer flex flex-col justify-between",
                          isSelected
                            ? "border-[var(--color-primary)] bg-[var(--color-primary)]/10 ring-2 ring-[var(--color-primary)]/30"
                            : "border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-primary)]/40"
                        )}
                      >
                        <span className="text-xs font-semibold text-[var(--color-text-primary)]">{v.label}</span>
                        <span className="text-[11px] text-[var(--color-text-secondary)] mt-1">{v.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 3: Travelers, Food & Interests */}
          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {/* Travelers */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)] mb-3">
                  Travelers Group
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {TRAVELERS_OPTIONS.map((t) => {
                    const isSelected = travelers === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setTravelers(t.id)}
                        className={cn(
                          "p-3 text-center rounded-[var(--radius-lg)] border transition-all cursor-pointer",
                          isSelected
                            ? "border-[var(--color-primary)] bg-[var(--color-primary)]/15 text-[var(--color-primary)] font-semibold"
                            : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:bg-[var(--color-muted)]"
                        )}
                      >
                        <p className="text-xs font-semibold">{t.label}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Food Preferences */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)] mb-3">
                  Food & Dietary Preference
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {FOOD_OPTIONS.map((f) => {
                    const isSelected = foodPreference === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setFoodPreference(f.id)}
                        className={cn(
                          "p-2.5 text-xs text-center rounded-[var(--radius-md)] border transition-all cursor-pointer",
                          isSelected
                            ? "border-[var(--color-primary)] bg-[var(--color-primary)]/15 text-[var(--color-primary)] font-semibold"
                            : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:bg-[var(--color-muted)]"
                        )}
                      >
                        {f.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Interests Multi-Select Chips */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)] mb-3">
                  Interests & Travel Vibe (Select all that apply)
                </label>
                <div className="flex flex-wrap gap-2">
                  {INTEREST_OPTIONS.map((opt) => {
                    const isSelected = selectedInterests.includes(opt.id);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => toggleInterest(opt.id)}
                        className={cn(
                          "px-3 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer flex items-center gap-1.5",
                          isSelected
                            ? "bg-[var(--color-primary)] text-white border-[var(--color-primary)] shadow-xs"
                            : "bg-[var(--color-surface)] text-[var(--color-text-secondary)] border-[var(--color-border)] hover:bg-[var(--color-muted)]"
                        )}
                      >
                        {isSelected && <Check className="h-3 w-3" />}
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Wizard Navigation Buttons */}
        <div className="mt-8 pt-4 border-t border-[var(--color-border)] flex items-center justify-between">
          {step > 1 ? (
            <Button
              type="button"
              variant="ghost"
              size="md"
              onClick={() => setStep(step - 1)}
              className="gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Previous
            </Button>
          ) : (
            <div />
          )}

          {step < 3 ? (
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={() => setStep(step + 1)}
              className="gap-2"
            >
              Next Step
              <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button type="submit" variant="primary" size="lg" className="gap-2 shadow-md">
              <Sparkles className="h-5 w-5" />
              Generate Itinerary
            </Button>
          )}
        </div>
      </form>
    </Card>
  );
}
