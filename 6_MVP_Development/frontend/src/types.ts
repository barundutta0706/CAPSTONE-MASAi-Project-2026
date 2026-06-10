export type LanguageCode = "hi" | "ta" | "bn" | "mr";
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
  healthCard?: any;
}

export interface ChatResponse {
  id: string;
  session_id: string;
  answer: string;
  escalationRecommended: boolean;
  followUps: string[];
  health_card?: any;
}
