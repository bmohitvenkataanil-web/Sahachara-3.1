/**
 * ConversationManager.ts
 * Manages active conversation state, message creation, history, and memory persistence.
 */

import { ChatMessage, AIPersonaType, AICardPayload } from "./AIProvider";
import { MemoryManager } from "./MemoryManager";

export class ConversationManager {
  private messages: ChatMessage[] = [];

  constructor() {
    this.messages = MemoryManager.loadHistory();
    if (this.messages.length === 0) {
      this.messages = [
        {
          id: "welcome-saha",
          role: "assistant",
          content: "Hi, I'm Saha! Where are we travelling today? I'm keeping track of your route, weather conditions, and safety recommendations.",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          persona: "companion",
          suggestions: ["Plan a trip", "Find nearby food", "Check weather ahead", "Emergency support"],
        },
      ];
    }
  }

  public getMessages(): ChatMessage[] {
    return [...this.messages];
  }

  public addUserMessage(content: string): ChatMessage {
    const msg: ChatMessage = {
      id: `user-msg-${Date.now()}`,
      role: "user",
      content,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    this.messages.push(msg);
    MemoryManager.saveHistory(this.messages);
    return msg;
  }

  public addAssistantMessage(
    content: string,
    persona: AIPersonaType = "companion",
    isDemo: boolean = false,
    cards: AICardPayload[] = [],
    suggestions: string[] = []
  ): ChatMessage {
    const msg: ChatMessage = {
      id: `saha-msg-${Date.now()}`,
      role: "assistant",
      content,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      persona,
      isDemo,
      cards,
      suggestions: suggestions.length > 0 ? suggestions : ["Plan a trip", "Find food", "Weather ahead"],
    };
    this.messages.push(msg);
    MemoryManager.saveHistory(this.messages);
    return msg;
  }

  public clear(): void {
    MemoryManager.clearHistory();
    this.messages = [
      {
        id: `saha-reset-${Date.now()}`,
        role: "assistant",
        content: "Conversation history cleared. Hi, I'm Saha, ready for your next journey!",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        persona: "companion",
        suggestions: ["Plan a trip", "Nearby Food", "Check Weather"],
      },
    ];
  }
}
