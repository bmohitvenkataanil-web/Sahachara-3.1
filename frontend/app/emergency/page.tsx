"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/context/auth-context";

import {
  SosButtonCard,
  EmergencyContactsCard,
  NearbyServicesTabs,
  VehicleBreakdownCard,
  MedicalInfoCard,
} from "@/components/emergency";
import {
  MOCK_EMERGENCY_CONTACTS,
  MOCK_NEARBY_HOSPITALS,
  MOCK_NEARBY_POLICE,
  MOCK_NEARBY_MECHANICS,
  MOCK_MEDICAL_PROFILE,
  MOCK_BREAKDOWN_OPTIONS,
} from "@/lib/constants/mock-emergency-data";
import { Badge, Button } from "@/components/ui";
import { ShieldAlert, Navigation } from "lucide-react";
import Link from "next/link";
import { ROUTES } from "@/lib/constants";

export default function EmergencyPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/auth/sign-in");
    }
  }, [user, loading, router]);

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

  return (

    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="danger" dot>
              Instant Emergency Response
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--color-text-primary)] tracking-tight">
            Emergency Hub
          </h1>
          <p className="text-xs sm:text-sm text-[var(--color-text-secondary)]">
            One-tap emergency dispatch, local ER & police directory, breakdown towing, and medical profile.
          </p>
        </div>

        <Button variant="primary" size="md" asChild className="gap-2 shadow-xs shrink-0">
          <Link href={ROUTES.NAVIGATION}>
            <Navigation className="h-4 w-4" />
            Open Navigation Map
          </Link>
        </Button>
      </div>

      {/* Prominent One-Tap SOS Card */}
      <SosButtonCard />

      {/* Main Grid: Contacts & Medical Card | Nearby Services & Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column */}
        <div className="space-y-6">
          <EmergencyContactsCard contacts={MOCK_EMERGENCY_CONTACTS} />
          <MedicalInfoCard profile={MOCK_MEDICAL_PROFILE} />
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          <NearbyServicesTabs
            hospitals={MOCK_NEARBY_HOSPITALS}
            police={MOCK_NEARBY_POLICE}
            mechanics={MOCK_NEARBY_MECHANICS}
          />
          <VehicleBreakdownCard options={MOCK_BREAKDOWN_OPTIONS} />
        </div>
      </div>
    </div>
  );
}
