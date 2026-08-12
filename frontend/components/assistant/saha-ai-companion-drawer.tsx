"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  X,
  Send,
  Trash2,
  Mic,
  ShieldCheck,
  Compass,
  MapPin,
  Coffee,
  AlertTriangle,
  Zap,
  PhoneCall,
  BedDouble,
  Wrench,
  CloudRain,
  Briefcase,
  Layers,
  ChevronDown,
} from "lucide-react";
import { useAICompanion } from "@/lib/context/ai-companion-context";
import { AIPersonaType, PromptManager } from "@/lib/services/ai";
import { SahaRichCards } from "./saha-rich-cards";
import { Badge, Button, Input } from "@/components/ui";
import { cn } from "@/lib/utils";

const QUICK_ACTIONS = [
  { id: "plan-trip", label: "Plan Trip", icon: Compass },
  { id: "nearby-food", label: "Nearby Food", icon: Coffee },
  { id: "fuel", label: "Fuel Station", icon: Zap },
  { id: "weather", label: "Weather Ahead", icon: CloudRain },
  { id: "emergency", label: "Emergency SOS", icon: PhoneCall },
  { id: "journey-score", label: "Journey Score", icon: ShieldCheck },
  { id: "safety-check", label: "Safety Check", icon: AlertTriangle },
  { id: "packing-list", label: "Packing List", icon: Briefcase },
  { id: "nearby-attractions", label: "Nearby Attractions", icon: MapPin },
  { id: "hotels", label: "Hotels & Stays", icon: BedDouble },
  { id: "cafes", label: "Artisanal Cafés", icon: Coffee },
  { id: "rest-stop", label: "Clean Rest Stop", icon: Layers },
  { id: "mechanic", label: "Mechanic Shop", icon: Wrench },
  { id: "ev-charging", label: "EV Fast Charger", icon: Zap },
  { id: "trip-summary", label: "Trip Summary", icon: Compass },
];

export function SahaAICompanionDrawer() {
  const {
    isOpen,
    closeAssistant,
    messages,
    isLoading,
    activePersona,
    setActivePersona,
    sendMessage,
    clearMessages,
    triggerQuickAction,
  } = useAICompanion();

  const [input, setInput] = useState("");
  const [voiceActive, setVoiceActive] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    sendMessage(input);
    setInput("");
  };

  const activePersonaDetails = PromptManager.getPersona(activePersona);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            exit={{ opacity: 0 }}
            onClick={closeAssistant}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs"
          />

          {/* Drawer / Modal (Bottom Sheet on mobile, Right Side-Panel on Desktop) */}
          <motion.div
            initial={{ opacity: 0, y: "100%", x: 0 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            exit={{ opacity: 0, y: "100%", x: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 220 }}
            className={cn(
              "fixed z-50 flex flex-col bg-[var(--color-surface)] border-t md:border-l border-[var(--color-pastel-purple)]/50 shadow-[var(--shadow-2xl)] backdrop-blur-2xl transition-all",
              // Mobile: full bottom sheet
              "inset-x-0 bottom-0 top-12 rounded-t-[var(--radius-2xl)]",
              // Desktop: right side panel
              "md:top-0 md:right-0 md:bottom-0 md:left-auto md:w-[460px] md:rounded-none md:rounded-l-[var(--radius-2xl)]"
            )}
          >
            {/* Header Bar */}
            <div className="flex items-center justify-between p-4 border-b border-[var(--color-border)] bg-[var(--glass-bg)] backdrop-blur-md shrink-0">
              <div className="flex items-center gap-3">
                {/* SAHA Avatar with Animated Pulse */}
                <div className="relative flex items-center justify-center h-10 w-10 rounded-full bg-gradient-to-br from-[var(--color-primary)] to-purple-600 text-white shadow-md">
                  <Sparkles className="h-5 w-5 animate-pulse" />
                  <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-500 border-2 border-[var(--color-surface)]" />
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-extrabold tracking-tight text-[var(--color-text-primary)]">SAHA</h3>
                    <Badge variant="secondary" className="text-[10px] px-2 py-0.2 bg-[var(--color-pastel-purple)]/20 text-purple-900 dark:text-purple-200">
                      {activePersonaDetails.badgeTitle}
                    </Badge>
                  </div>
                  <p className="text-[11px] text-[var(--color-text-secondary)]">Your AI Travel Companion</p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-1.5">
                {/* Voice Ready Badge */}
                <button
                  onClick={() => setVoiceActive(!voiceActive)}
                  title={voiceActive ? "Voice Assistant Listening..." : "Voice Ready (Click to activate voice simulation)"}
                  className={cn(
                    "flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold transition-all cursor-pointer",
                    voiceActive
                      ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border border-emerald-500/40 animate-pulse"
                      : "bg-[var(--color-muted)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
                  )}
                >
                  <Mic className="h-3 w-3" />
                  <span className="hidden sm:inline">{voiceActive ? "Listening" : "Voice Ready"}</span>
                </button>

                {/* Clear Chat */}
                <button
                  onClick={clearMessages}
                  title="Clear conversation memory"
                  className="p-2 rounded-full text-[var(--color-text-secondary)] hover:bg-[var(--color-muted)] transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>

                {/* Close Drawer */}
                <button
                  onClick={closeAssistant}
                  className="p-2 rounded-full text-[var(--color-text-secondary)] hover:bg-[var(--color-muted)] transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Persona Quick Selector Strip */}
            <div className="px-4 py-2 bg-[var(--color-surface-sec)]/80 border-b border-[var(--color-border)] flex items-center justify-between text-[11px]">
              <span className="text-[10px] uppercase font-bold tracking-wider text-[var(--color-text-secondary)]">Active Persona:</span>
              <div className="flex items-center gap-1">
                {(["companion", "guide", "safety", "emergency"] as AIPersonaType[]).map((p) => (
                  <button
                    key={p}
                    onClick={() => setActivePersona(p)}
                    className={cn(
                      "px-2 py-0.5 rounded-full text-[10px] font-semibold transition-all capitalize cursor-pointer",
                      activePersona === p
                        ? "bg-[var(--color-primary)] text-white shadow-xs"
                        : "bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:bg-[var(--color-muted)]"
                    )}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            {/* Message Feed Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg) => {
                const isUser = msg.role === "user";

                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className={cn("flex flex-col max-w-[88%]", isUser ? "ml-auto items-end" : "mr-auto items-start")}
                  >
                    {!isUser && (
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="text-[10px] font-extrabold text-[var(--color-primary)] uppercase tracking-wider">
                          SAHA • {msg.persona || "Companion"}
                        </span>
                        {msg.isDemo && (
                          <span className="text-[9px] px-1.5 rounded bg-purple-500/10 text-purple-600 dark:text-purple-300 font-medium">
                            Demo Mode
                          </span>
                        )}
                      </div>
                    )}

                    {/* Chat Bubble */}
                    <div
                      className={cn(
                        "p-3.5 rounded-[var(--radius-lg)] text-xs leading-relaxed shadow-xs",
                        isUser
                          ? "bg-[var(--color-primary)] text-white rounded-br-xs"
                          : "bg-[var(--color-surface-sec)] text-[var(--color-text-primary)] border border-[var(--color-border)] rounded-bl-xs"
                      )}
                    >
                      {msg.content}

                      {/* Embedded Rich Cards */}
                      {msg.cards && msg.cards.length > 0 && (
                        <div className="space-y-2 mt-2">
                          {msg.cards.map((card) => (
                            <SahaRichCards
                              key={card.id}
                              card={card}
                              onAction={(act) => sendMessage(`Executing ${act} for ${card.title}`)}
                            />
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Suggestions Chip Pill */}
                    {!isUser && msg.suggestions && msg.suggestions.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {msg.suggestions.map((sug) => (
                          <button
                            key={sug}
                            onClick={() => sendMessage(sug)}
                            className="text-[10px] px-2.5 py-1 rounded-full bg-[var(--color-surface)] border border-[var(--color-pastel-purple)]/40 text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] hover:border-[var(--color-primary)] transition-all cursor-pointer"
                          >
                            {sug}
                          </button>
                        ))}
                      </div>
                    )}

                    <span className="text-[9px] text-[var(--color-text-secondary)] mt-1 px-1">{msg.timestamp}</span>
                  </motion.div>
                );
              })}

              {/* Loading Indicator */}
              {isLoading && (
                <div className="flex items-center gap-2 text-xs text-[var(--color-text-secondary)] p-2">
                  <div className="h-6 w-6 rounded-full bg-[var(--color-primary)]/20 text-[var(--color-primary)] flex items-center justify-center animate-spin">
                    <Sparkles className="h-3.5 w-3.5" />
                  </div>
                  <span className="italic">Saha is analyzing journey context...</span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick Actions Scrollable Chips */}
            <div className="px-4 py-2 border-t border-[var(--color-border)] bg-[var(--color-surface-sec)]/50 shrink-0">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
                {QUICK_ACTIONS.map((act) => {
                  const Icon = act.icon;
                  return (
                    <button
                      key={act.id}
                      onClick={() => triggerQuickAction(act.id)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] text-xs font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-muted)] hover:border-[var(--color-primary)] shrink-0 transition-all cursor-pointer shadow-2xs"
                    >
                      <Icon className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                      <span>{act.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Input Form */}
            <form onSubmit={handleSubmit} className="p-4 border-t border-[var(--color-border)] bg-[var(--color-surface)] shrink-0">
              <div className="flex items-center gap-2">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask Saha anything (e.g. Plan trip, nearby food, road safety)..."
                  className="flex-1 text-xs h-10 rounded-[var(--radius-button)]"
                />
                <Button type="submit" variant="primary" size="md" disabled={!input.trim() || isLoading} className="h-10 px-4 shrink-0">
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
