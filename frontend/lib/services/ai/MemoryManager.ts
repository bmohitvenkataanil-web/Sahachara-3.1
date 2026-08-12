/**
 * MemoryManager.ts
 * Session memory & LocalStorage persistence for Saha AI Companion.
 */

import { ChatMessage } from "./AIProvider";

const STORAGE_KEY = "sahachaara_saha_chat_memory_v1";

export class MemoryManager {
  public static loadHistory(): ChatMessage[] {
    if (typeof window === "undefined") return [];
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.warn("Failed to load Saha memory from LocalStorage", e);
    }
    return [];
  }

  public static saveHistory(messages: ChatMessage[]): void {
    if (typeof window === "undefined") return;
    try {
      // Keep recent 40 messages to save memory
      const recent = messages.slice(-40);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(recent));
    } catch (e) {
      console.warn("Failed to save Saha memory to LocalStorage", e);
    }
  }

  public static clearHistory(): void {
    if (typeof window === "undefined") return;
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      console.warn("Failed to clear Saha memory", e);
    }
  }
}
