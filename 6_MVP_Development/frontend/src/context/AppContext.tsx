import React, { createContext, useContext, useState, useMemo } from "react";
import type { LanguageCode, Message, UserProfile } from "../types";
import { languages, uiText } from "../data/i18n";

interface AppContextType {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  profile: UserProfile;
  setProfile: (profile: UserProfile) => void;
  messages: Message[];
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
  text: typeof uiText[LanguageCode];
  sessionSummary: string;
  sessionId: string | null;
  setSessionId: (id: string | null) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<LanguageCode>("hi");
  const [profile, setProfile] = useState<UserProfile>({
    ageGroup: "adult",
    region: "semiUrban",
    voiceSpeed: 1,
    voiceVolume: 80,
    voiceGender: "female"
  });
  const [messages, setMessages] = useState<Message[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const text = uiText[language];

  const sessionSummary = useMemo(() => {
    if (!messages.length) return "No messages yet";
    return `${messages.filter((message) => message.role === "user").length} question(s) this session`;
  }, [messages]);

  return (
    <AppContext.Provider value={{ language, setLanguage, profile, setProfile, messages, setMessages, text, sessionSummary, sessionId, setSessionId }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useAppContext must be used within AppProvider");
  return context;
}
