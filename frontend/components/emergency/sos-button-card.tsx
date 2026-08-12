"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Radio, X, CheckCircle2, ShieldAlert } from "lucide-react";
import { Button, Card, Badge } from "@/components/ui";
import { toast } from "sonner";

export function SosButtonCard() {
  const [isActive, setIsActive] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const [isBroadcastSent, setIsBroadcastSent] = useState(false);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isActive && countdown > 0) {
      timer = setInterval(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
    } else if (isActive && countdown === 0) {
      setIsBroadcastSent(true);
      toast.error("EMERGENCY SOS BROADCASTED! Emergency services & primary contact alerted.");
    }
    return () => clearInterval(timer);
  }, [isActive, countdown]);

  const handleTrigger = () => {
    setIsActive(true);
    setCountdown(3);
    setIsBroadcastSent(false);
    toast.warning("SOS Countdown Started! Press Cancel within 3 seconds if accidental.");
  };

  const handleCancel = () => {
    setIsActive(false);
    setCountdown(3);
    setIsBroadcastSent(false);
    toast.info("SOS Alert Cancelled.");
  };

  return (
    <Card
      glass
      accent="emergency"
      className="p-6 sm:p-8 border-[var(--color-danger)]/30 bg-gradient-to-r from-[var(--color-danger)]/15 via-[var(--color-surface)] to-[var(--color-surface)] shadow-[var(--shadow-card)] rounded-[24px] relative overflow-hidden"
    >
      {/* Decorative ambient pulse */}
      <div className="absolute right-0 top-0 -mr-12 -mt-12 h-48 w-48 rounded-full bg-[var(--color-danger)]/10 blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-3 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-2">
            <Badge variant="emergency" dot className="px-3.5 py-1 text-xs">
              <Radio className="h-3.5 w-3.5 mr-1 inline animate-pulse text-[var(--color-danger)]" />
              Sahachaara Emergency Sentinel Active
            </Badge>
          </div>

          <h2 className="text-2xl sm:text-4xl font-extrabold text-[var(--color-text-primary)] tracking-tight">
            One-Tap Emergency SOS
          </h2>
          <p className="text-xs sm:text-sm text-[var(--color-text-secondary)] max-w-xl leading-relaxed">
            Instantly dispatches your live GPS coordinates, medical card, and emergency alert to local emergency services and your primary contact.
          </p>
        </div>

        {/* SOS Action Button Area */}
        <div className="shrink-0 flex items-center justify-center">
          <AnimatePresence mode="wait">
            {!isActive ? (
              <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}>
                <Button
                  variant="danger"
                  size="xl"
                  onClick={handleTrigger}
                  className="h-28 w-28 rounded-full shadow-2xl flex flex-col items-center justify-center gap-1 font-black text-xl tracking-wider hover:scale-105 transition-transform border-4 border-[var(--color-danger)]/40"
                >
                  <ShieldAlert className="h-8 w-8 animate-pulse" />
                  SOS
                </Button>
              </motion.div>
            ) : isBroadcastSent ? (
              <motion.div
                key="sent"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center space-y-3 p-5 rounded-[24px] bg-[var(--color-danger)] text-white shadow-xl max-w-xs"
              >
                <CheckCircle2 className="h-8 w-8 mx-auto text-white" />
                <p className="text-xs font-bold uppercase tracking-wider">Alert Broadcasted</p>
                <p className="text-[11px] text-white/90">GPS: 12.9716° N, 77.5946° E</p>
                <Button variant="soft" size="sm" onClick={handleCancel} className="w-full text-xs text-[var(--color-danger)] bg-white font-bold">
                  Reset SOS
                </Button>
              </motion.div>
            ) : (
              <motion.div
                key="countdown"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center gap-2"
              >
                <div className="h-20 w-20 rounded-full bg-[var(--color-danger)] text-white flex items-center justify-center text-3xl font-black shadow-2xl animate-ping">
                  {countdown}
                </div>
                <Button variant="ghost" size="sm" onClick={handleCancel} className="text-xs text-[var(--color-danger)] hover:bg-[var(--color-danger)]/10 font-bold">
                  <X className="h-4 w-4 mr-1" /> Cancel SOS ({countdown}s)
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </Card>
  );
}
