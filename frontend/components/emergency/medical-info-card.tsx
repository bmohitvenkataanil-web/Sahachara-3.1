"use client";

import React from "react";
import { HeartPulse, Shield, AlertTriangle, FileText, UserCheck, Droplet } from "lucide-react";
import { MedicalProfile } from "@/lib/types/emergency";
import { Card, Badge, Button } from "@/components/ui";
import { toast } from "sonner";

export interface MedicalInfoCardProps {
  profile: MedicalProfile;
}

export function MedicalInfoCard({ profile }: MedicalInfoCardProps) {
  const handleCopyInsurance = () => {
    navigator.clipboard.writeText(`Policy: ${profile.insurance.policyNumber} (${profile.insurance.provider})`);
    toast.success("Medical insurance policy details copied to clipboard!");
  };

  return (
    <Card glass className="p-6 space-y-5 border-rose-500/30 shadow-[var(--shadow-md)]">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-full bg-rose-500/15 text-rose-500 flex items-center justify-center">
            <HeartPulse className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[var(--color-text-primary)]">Medical Information Card</h3>
            <p className="text-xs text-[var(--color-text-secondary)]">First responder & ER medical summary</p>
          </div>
        </div>

        {/* High-Visibility Blood Group Badge */}
        <div className="flex flex-col items-end">
          <span className="text-[10px] font-semibold text-[var(--color-text-secondary)] uppercase">Blood Group</span>
          <div className="flex items-center gap-1 bg-red-600 text-white font-extrabold text-sm px-3 py-1 rounded-full shadow-xs">
            <Droplet className="h-4 w-4 fill-white" />
            {profile.bloodGroup}
          </div>
        </div>
      </div>

      {/* Allergies & Conditions Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-[var(--radius-lg)] bg-[var(--color-muted)]/60 border border-[var(--color-border)]">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-text-secondary)] block mb-1">
            Known Allergies
          </span>
          <div className="flex flex-wrap gap-1">
            {profile.allergies.map((allergy) => (
              <Badge key={allergy} variant="danger" className="text-[10px]">
                {allergy}
              </Badge>
            ))}
          </div>
        </div>

        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-text-secondary)] block mb-1">
            Medical Conditions
          </span>
          <div className="flex flex-wrap gap-1">
            {profile.medicalConditions.map((cond) => (
              <Badge key={cond} variant="warning" className="text-[10px]">
                {cond}
              </Badge>
            ))}
          </div>
        </div>
      </div>

      {/* Insurance Info Section */}
      <div className="p-4 rounded-[var(--radius-lg)] bg-[var(--color-surface)] border border-[var(--color-border)] space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-[var(--color-text-primary)] flex items-center gap-1.5">
            <Shield className="h-4 w-4 text-[var(--color-primary)]" />
            {profile.insurance.provider}
          </span>
          <Button variant="ghost" size="sm" onClick={handleCopyInsurance} className="h-6 px-2 text-[10px]">
            Copy Policy
          </Button>
        </div>
        <div className="text-xs text-[var(--color-text-secondary)] flex flex-wrap justify-between gap-2">
          <span>Policy: <strong className="text-[var(--color-text-primary)]">{profile.insurance.policyNumber}</strong></span>
          <span>ER Desk: <strong className="text-[var(--color-primary)]">{profile.insurance.emergencyPhone}</strong></span>
        </div>
      </div>

      {/* Emergency Notes */}
      <div className="p-3 rounded-[var(--radius-md)] bg-[var(--color-muted)]/70 border border-[var(--color-border)]/60 text-xs text-[var(--color-text-secondary)] space-y-1">
        <span className="font-semibold text-[var(--color-text-primary)] flex items-center gap-1">
          <FileText className="h-3.5 w-3.5 text-[var(--color-primary)]" />
          Emergency Notes for First Responders:
        </span>
        <p className="text-[11px] leading-relaxed">{profile.emergencyNotes}</p>
      </div>
    </Card>
  );
}
