"use client";

import React from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { useAICompanion } from "@/lib/context/ai-companion-context";

export function SahaFloatingTrigger() {
  const { toggleAssistant, isOpen } = useAICompanion();

  if (isOpen) return null;

  return (
    <motion.button
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.92 }}
      onClick={toggleAssistant}
      aria-label="Open Saha AI Companion"
      className="fixed bottom-20 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col items-center gap-1 cursor-pointer group focus:outline-none select-none"
    >
      {/* ◯ Circular Saha AI Icon */}
      <div className="relative flex items-center justify-center h-12 w-12 rounded-full bg-gradient-to-br from-[var(--color-primary)] to-purple-600 text-white shadow-xl group-hover:shadow-2xl transition-all border border-white/30">
        <Sparkles className="h-6 w-6 animate-pulse text-white" />
        <span className="absolute -top-0.5 -right-0.5 flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
        </span>
      </div>

      {/* Subtle Transparent Label Underneath */}
      <span className="text-[10px] font-extrabold tracking-widest uppercase text-[var(--color-text-primary)] opacity-60 group-hover:opacity-100 transition-opacity">
        Saha AI
      </span>
    </motion.button>
  );
}
