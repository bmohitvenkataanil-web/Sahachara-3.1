/**
 * SahaAIProvider.ts
 * Provider interface connecting the frontend to the Saha AI backend API.
 * Calls /api/ai/chat and /api/ai/plan endpoints.
 * Returns honest error states if the service is unavailable without hardcoded fake responses.
 */

import {
  AIProviderInterface,
  ChatMessage,
  ChatOptions,
  PlanTripOptions,
  AICardPayload,
  JourneyContextData,
} from "./AIProvider";
import { PromptManager } from "./PromptManager";
import { RecommendationEngine } from "./RecommendationEngine";
import { ResponseFormatter } from "./ResponseFormatter";

export class SahaAIProvider implements AIProviderInterface {
  public name = "Saha AI (Qwen Small Language Model)";

  public isDemoMode(): boolean {
    return false;
  }

  public async chat(options: ChatOptions): Promise<ChatMessage> {
    const persona = options.persona || PromptManager.selectPersona(options.message, options.context);
    const systemPrompt = PromptManager.buildFullSystemPrompt(persona, options.context);

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: options.signal,
        body: JSON.stringify({
          message: options.message,
          persona,
          context: options.context,
          systemPrompt,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        return ResponseFormatter.formatMessage(
          data.response,
          data.persona || persona,
          false,
          data.cards || []
        );
      }
    } catch (err) {
      console.warn("[SahaAIProvider] Network request failed:", err);
    }

    // Honest failure message when unavailable (NO fake demo mode responses)
    return ResponseFormatter.formatMessage(
      "Saha AI is temporarily unavailable. Please try again.",
      persona,
      false,
      []
    );
  }

  public async planTrip(options: PlanTripOptions): Promise<any> {
    try {
      const response = await fetch("/api/ai/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: options.prompt,
          context: options.context,
        }),
      });

      if (response.ok) {
        return await response.json();
      }
    } catch (err) {
      console.warn("[SahaAIProvider] Trip plan API call failed:", err);
    }

    throw new Error("Saha AI is temporarily unavailable. Please try again.");
  }

  public async generateRecommendations(context: JourneyContextData): Promise<AICardPayload[]> {
    return RecommendationEngine.generate(context);
  }
}

// Retain alias for backwards compatibility during transition
export const GeminiProvider = SahaAIProvider;
