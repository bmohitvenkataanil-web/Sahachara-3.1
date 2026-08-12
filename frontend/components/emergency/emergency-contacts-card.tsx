"use client";

import React from "react";
import { Phone, MessageSquare, Shield, UserCheck } from "lucide-react";
import { EmergencyContact } from "@/lib/types/emergency";
import { Card, Badge, Button } from "@/components/ui";
import { toast } from "sonner";

export interface EmergencyContactsCardProps {
  contacts: EmergencyContact[];
}

export function EmergencyContactsCard({ contacts }: EmergencyContactsCardProps) {
  const handleCall = (contact: EmergencyContact) => {
    toast.success(`Dialing ${contact.name} (${contact.phone})...`);
  };

  const handleSms = (contact: EmergencyContact) => {
    toast.success(`Sending emergency location SMS to ${contact.name}...`);
  };

  return (
    <Card className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-bold text-[var(--color-text-primary)] flex items-center gap-2">
          <Phone className="h-4 w-4 text-[var(--color-primary)]" />
          Emergency Contacts & Hotlines
        </h3>
        <Badge variant="primary">One-Tap Call</Badge>
      </div>

      <div className="space-y-3">
        {contacts.map((contact) => (
          <div
            key={contact.id}
            className="flex items-center justify-between p-3.5 rounded-[var(--radius-lg)] bg-[var(--color-muted)]/50 border border-[var(--color-border)] hover:border-[var(--color-primary)]/40 transition-all"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
                {contact.type === "official" ? <Shield className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
              </div>
              <div>
                <p className="text-xs font-bold text-[var(--color-text-primary)] flex items-center gap-1.5">
                  {contact.name}
                  {contact.isPrimary && <Badge variant="danger" className="text-[9px] px-1 py-0">ICE</Badge>}
                </p>
                <p className="text-[11px] text-[var(--color-text-secondary)]">{contact.relation} • {contact.phone}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="soft"
                size="sm"
                onClick={() => handleSms(contact)}
                title="Send Location SMS"
                className="h-8 w-8 p-0"
              >
                <MessageSquare className="h-3.5 w-3.5 text-[var(--color-text-secondary)]" />
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => handleCall(contact)}
                className="h-8 px-3 text-xs gap-1 shadow-xs"
              >
                <Phone className="h-3.5 w-3.5" />
                Call
              </Button>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
