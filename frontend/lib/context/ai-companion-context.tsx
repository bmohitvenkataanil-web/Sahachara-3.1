"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import {
  ChatMessage,
  AIPersonaType,
  AICardPayload,
  JourneyContextData,
  SahaAIProvider,
  ConversationManager,
  JourneyContextStore,
  PromptManager,
  RecommendationEngine,
} from "@/lib/services/ai";

interface AICompanionContextType {
  isOpen: boolean;
  toggleAssistant: () => void;
  openAssistant: () => void;
  closeAssistant: () => void;
  openAssistantWithPrompt: (prompt: string) => void;
  messages: ChatMessage[];
  isLoading: boolean;
  activePersona: AIPersonaType;
  setActivePersona: (persona: AIPersonaType) => void;
  journeyContext: JourneyContextData;
  updateJourneyContext: (partial: Partial<JourneyContextData>) => void;
  sendMessage: (text: string, overridePersona?: AIPersonaType) => Promise<void>;
  planTripWithPrompt: (prompt: string) => Promise<any>;
  clearMessages: () => void;
  recommendations: AICardPayload[];
  triggerQuickAction: (actionId: string) => Promise<void>;
}

const AICompanionContext = createContext<AICompanionContextType | undefined>(undefined);

export function AICompanionProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Core Provider & Managers
  const provider = useMemo(() => new SahaAIProvider(), []);
  const conversationManager = useMemo(() => new ConversationManager(), []);
  const contextStore = useMemo(() => JourneyContextStore.getInstance(), []);

  const [messages, setMessages] = useState<ChatMessage[]>(() => conversationManager.getMessages());
  const [journeyContext, setJourneyContextState] = useState<JourneyContextData>(() => contextStore.getContext());
  const [activePersona, setActivePersona] = useState<AIPersonaType>("companion");

  // Proactive recommendations list
  const [recommendations, setRecommendations] = useState<AICardPayload[]>(() =>
    RecommendationEngine.generate(journeyContext)
  );

  const updateJourneyContext = useCallback(
    (partial: Partial<JourneyContextData>) => {
      contextStore.updateContext(partial);
      const updated = contextStore.getContext();
      setJourneyContextState(updated);
      setRecommendations(RecommendationEngine.generate(updated));
    },
    [contextStore]
  );

  const toggleAssistant = useCallback(() => setIsOpen((prev) => !prev), []);
  const openAssistant = useCallback(() => setIsOpen(true), []);
  const closeAssistant = useCallback(() => setIsOpen(false), []);

  const sendMessage = useCallback(
    async (text: string, overridePersona?: AIPersonaType) => {
      if (!text.trim() || isLoading) return;

      const personaToUse = overridePersona || PromptManager.selectPersona(text, journeyContext);
      setActivePersona(personaToUse);

      // Add user message to state
      conversationManager.addUserMessage(text);
      setMessages(conversationManager.getMessages());

      setIsLoading(true);

      try {
        const responseMsg = await provider.chat({
          message: text,
          persona: personaToUse,
          context: journeyContext,
          history: conversationManager.getMessages(),
        });

        conversationManager.addAssistantMessage(
          responseMsg.content,
          responseMsg.persona || personaToUse,
          responseMsg.isDemo,
          responseMsg.cards,
          responseMsg.suggestions
        );
      } catch (err) {
        console.error("Failed to send message to Saha AI Provider", err);
        conversationManager.addAssistantMessage(
          "I'm keeping track of your journey! Let me know if you need route adjustments or food stops.",
          personaToUse,
          true
        );
      } finally {
        setIsLoading(false);
        setMessages(conversationManager.getMessages());
      }
    },
    [conversationManager, isLoading, journeyContext, provider]
  );

  const openAssistantWithPrompt = useCallback(
    (prompt: string) => {
      setIsOpen(true);
      sendMessage(prompt);
    },
    [sendMessage]
  );

  const planTripWithPrompt = useCallback(
    async (prompt: string) => {
      setIsLoading(true);
      try {
        const plan = await provider.planTrip({ prompt, context: journeyContext });
        return plan;
      } finally {
        setIsLoading(false);
      }
    },
    [journeyContext, provider]
  );

  const clearMessages = useCallback(() => {
    conversationManager.clear();
    setMessages(conversationManager.getMessages());
  }, [conversationManager]);

  const triggerQuickAction = useCallback(
    async (actionId: string) => {
      openAssistant();
      const actionMap: Record<string, string> = {
        "plan-trip": "Plan a 3-day weekend road trip from Hyderabad to Araku Valley.",
        "nearby-food": "Find breakfast and artisanal coffee spots nearby along our route.",
        fuel: "Locate the nearest high-speed fuel station or EV fast charger.",
        weather: "Check weather forecast and road visibility ahead on our highway route.",
        emergency: "Emergency status check! Provide breakdown support and nearby medical care.",
        "journey-score": "Explain my current driving safety score and how to improve it.",
        "safety-check": "Perform a proactive road safety check for upcoming night driving.",
        "packing-list": "Generate a essential packing checklist for our road trip.",
        "nearby-attractions": "Show scenic viewpoints, photography spots, and hidden gems nearby.",
        hotels: "Recommend top-rated boutique hotels and stays near our destination.",
        cafes: "Recommend top artisanal cafés with great coffee and outdoor seating.",
        "rest-stop": "Locate clean rest areas and washrooms on our path.",
        mechanic: "Find nearby vehicle mechanic shops and tire repair centers.",
        "ev-charging": "Locate 60kW DC Fast EV Chargers along our current route.",
        "trip-summary": "Summarize our current trip itinerary and budget breakdown.",
      };

      const promptText = actionMap[actionId] || `Tell me about ${actionId}`;
      await sendMessage(promptText);
    },
    [openAssistant, sendMessage]
  );

  return (
    <AICompanionContext.Provider
      value={{
        isOpen,
        toggleAssistant,
        openAssistant,
        closeAssistant,
        openAssistantWithPrompt,
        messages,
        isLoading,
        activePersona,
        setActivePersona,
        journeyContext,
        updateJourneyContext,
        sendMessage,
        planTripWithPrompt,
        clearMessages,
        recommendations,
        triggerQuickAction,
      }}
    >
      {children}
    </AICompanionContext.Provider>
  );
}

export function useAICompanion() {
  const ctx = useContext(AICompanionContext);
  if (!ctx) {
    throw new Error("useAICompanion must be used within an AICompanionProvider");
  }
  return ctx;
}
