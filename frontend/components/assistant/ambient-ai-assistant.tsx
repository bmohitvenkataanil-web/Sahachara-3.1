"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, X, Lightbulb, ChevronRight } from "lucide-react";
import { useAICompanion } from "@/lib/context/ai-companion-context";
import { Badge } from "@/components/ui";

export interface AmbientAiAssistantProps {
  initialPrompt?: string;
}

export function AmbientAiAssistant({ initialPrompt }: AmbientAiAssistantProps) {
  const { openAssistantWithPrompt, recommendations } = useAICompanion();
  const [isOpen, setIsOpen] = useState(false);

  const activeRec = recommendations[0] || {
    title: "Highway Flow Optimal",
    description: "NH-44 smooth traffic flow (78 km/h). Weather clear, safe trailing distance maintained.",
  };

  return (
    <div className="fixed top-20 right-4 sm:right-6 z-30 max-w-sm w-[90%] sm:w-auto">
      <AnimatePresence>
        {!isOpen ? (
          <motion.button
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            onClick={() => setIsOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-[var(--radius-button)] bg-[var(--glass-bg)] border border-[var(--color-pastel-purple)]/50 backdrop-blur-xl shadow-[var(--shadow-md)] hover:scale-105 transition-transform cursor-pointer group"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--color-pastel-purple)]/30 text-[var(--color-primary)]">
              <Sparkles className="h-3.5 w-3.5 animate-pulse" />
            </span>
            <span className="text-xs font-bold text-[var(--color-text-primary)] truncate max-w-[200px]">
              Saha Intelligence
            </span>
            <Badge variant="secondary" className="text-[9px] px-1.5 py-0 bg-[var(--color-pastel-purple)]/20 text-purple-900 dark:text-purple-200 font-bold">
              Proactive
            </Badge>
          </motion.button>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ duration: 0.2 }}
            className="p-4 rounded-[var(--radius-card)] bg-[var(--glass-bg)] border border-[var(--color-pastel-purple)]/60 backdrop-blur-2xl shadow-[var(--shadow-lg)] space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-full bg-[var(--color-pastel-purple)]/30 text-[var(--color-primary)]">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-xs font-extrabold text-[var(--color-text-primary)]">Saha Intelligence</h4>
                  <p className="text-[10px] text-[var(--color-text-secondary)]">Proactive Travel Assistant</p>
                </div>
              </div>

              <button
                onClick={() => setIsOpen(false)}
                className="h-6 w-6 rounded-full hover:bg-[var(--color-muted)] flex items-center justify-center text-[var(--color-text-secondary)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="p-3 rounded-[var(--radius-button)] bg-[var(--color-surface-sec)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)] leading-relaxed">
              <div className="flex items-start gap-2">
                <Lightbulb className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-[11px] font-bold">{activeRec.title}</p>
                  <p className="text-[10px] text-[var(--color-text-secondary)] mt-0.5">{activeRec.description}</p>
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                setIsOpen(false);
                openAssistantWithPrompt(`Tell me more about ${activeRec.title}`);
              }}
              className="w-full flex items-center justify-center gap-1 py-1.5 rounded-[var(--radius-button)] bg-[var(--color-primary)]/15 text-[var(--color-primary)] text-xs font-bold hover:bg-[var(--color-primary)]/25 transition-colors cursor-pointer"
            >
              <span>Ask Saha Details</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
