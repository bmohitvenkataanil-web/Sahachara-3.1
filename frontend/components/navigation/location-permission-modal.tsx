"use client";

import React from "react";
import { Navigation, ShieldCheck, MapPin } from "lucide-react";
import { Modal, Button } from "@/components/ui";

export interface LocationPermissionModalProps {
  isOpen: boolean;
  onAllow: () => void;
  onDeny: () => void;
}

export function LocationPermissionModal({
  isOpen,
  onAllow,
  onDeny,
}: LocationPermissionModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onDeny}
      title="Enable Location Services"
      description="Sahachaara uses your location to provide accurate route navigation and safety alerts."
      size="sm"
    >
      <div className="space-y-4 pt-2 text-center sm:text-left">
        <div className="mx-auto sm:mx-0 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-primary)]/15 text-[var(--color-primary)]">
          <Navigation className="h-6 w-6" />
        </div>

        <div className="space-y-2 text-xs text-[var(--color-text-secondary)] leading-relaxed">
          <div className="flex items-start gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
            <p>
              <strong className="text-[var(--color-text-primary)]">Privacy First:</strong> Your location is processed locally and never sold to third parties.
            </p>
          </div>
          <div className="flex items-start gap-2">
            <MapPin className="h-4 w-4 text-[var(--color-primary)] shrink-0 mt-0.5" />
            <p>
              <strong className="text-[var(--color-text-primary)]">Live Guidance:</strong> Required for real-time turn-by-turn prompts & traffic rerouting.
            </p>
          </div>
        </div>

        <div className="pt-4 flex flex-col sm:flex-row items-center justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={onDeny} className="w-full sm:w-auto">
            Not Now
          </Button>
          <Button variant="primary" size="sm" onClick={onAllow} className="w-full sm:w-auto">
            Allow Location Access
          </Button>
        </div>
      </div>
    </Modal>
  );
}
