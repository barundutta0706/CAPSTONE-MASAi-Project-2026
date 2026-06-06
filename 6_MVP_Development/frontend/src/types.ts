export type LanguageCode = "hi" | "ta" | "bn";
export type Screen = "home" | "chat" | "voice" | "settings" | "emergency" | "history";
export type AgeGroup = "child" | "adult" | "senior";
export type Region = "urban" | "semiUrban" | "rural";

export interface UserProfile {
  ageGroup: AgeGroup;
  region: Region;
  voiceSpeed: number;
  voiceVolume: number;
  voiceGender: "female" | "male";
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  escalationRecommended?: boolean;
  followUps?: string[];
  copied?: boolean;
  feedback?: "up" | "down";
}

export interface ChatResponse {
  answer: string;
  escalationRecommended: boolean;
  followUps: string[];
}
