/**
 * VoiceAssistantInterface.ts
 * Architecture preparation for future voice assistant capabilities (STT/TTS).
 */

export type SpeechState = "idle" | "listening" | "processing" | "speaking";

export interface VoiceAssistantConfig {
  autoListenOnWake?: boolean;
  voiceGender?: "female" | "male" | "neutral";
  speechRate?: number; // 0.5 to 2.0
  language?: string; // e.g. 'en-US'
}

export interface VoiceInputHandler {
  startListening(): void;
  stopListening(): void;
  onSpeechResult(callback: (transcript: string) => void): void;
}

export interface VoiceOutputHandler {
  speak(text: string): Promise<void>;
  stopSpeaking(): void;
}

export interface IVoiceAssistant {
  config: VoiceAssistantConfig;
  state: SpeechState;
  inputHandler?: VoiceInputHandler;
  outputHandler?: VoiceOutputHandler;
}
