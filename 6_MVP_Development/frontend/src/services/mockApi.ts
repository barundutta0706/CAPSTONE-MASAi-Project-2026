import { healthTopics } from "../data/healthTopics";
import type { ChatResponse, LanguageCode, UserProfile } from "../types";

const urgentTerms = [
  "chest pain",
  "difficulty breathing",
  "सांस",
  "बेहोश",
  "bleeding",
  "suicidal",
  "paralysis"
];

function wait(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export async function sendMockChat(
  message: string,
  language: LanguageCode,
  profile: UserProfile
): Promise<ChatResponse> {
  await wait(650);
  const normalized = message.toLowerCase();
  const matchedTopic =
    healthTopics.find((topic) => topic.keywords.some((keyword) => normalized.includes(keyword.toLowerCase()))) ??
    healthTopics[0];
  const escalationRecommended = urgentTerms.some((term) => normalized.includes(term.toLowerCase()));
  const context = `${profile.ageGroup}, ${profile.region}`;

  return {
    id: "mock-msg-id",
    session_id: "mock-session-id",
    escalationRecommended,
    answer:
      language === "hi"
        ? `${matchedTopic.title} के लिए सामान्य जानकारी (${context}):\n\nघर पर देखभाल:\n- ${matchedTopic.homeCare.join("\n- ")}\n\nडॉक्टर से मिलें अगर:\n- ${matchedTopic.seeDoctor.join("\n- ")}\n\nयह diagnosis नहीं है। गंभीर लक्षण हों तो तुरंत 112 या डॉक्टर से संपर्क करें।`
        : language === "ta"
          ? `${matchedTopic.title} பற்றிய எளிய வழிகாட்டல் (${context}). இது diagnosis அல்ல. கடுமையான அறிகுறிகள் இருந்தால் 112 அல்லது மருத்துவரை தொடர்பு கொள்ளுங்கள்.`
          : `${matchedTopic.title} সম্পর্কে সাধারণ পরামর্শ (${context}). এটি diagnosis নয়. গুরুতর লক্ষণ হলে 112 বা ডাক্তারের সঙ্গে যোগাযোগ করুন।`,
    followUps: [
      "When should I see a doctor?",
      "What can I do at home?",
      "What symptoms are urgent?"
    ]
  };
}

export async function transcribeMockVoice(language: LanguageCode) {
  await wait(500);
  return {
    text:
      language === "hi"
        ? "मुझे 3 दिन से बुखार है"
        : language === "ta"
          ? "எனக்கு மூன்று நாட்களாக காய்ச்சல் உள்ளது"
          : "আমার তিন দিন ধরে জ্বর আছে",
    confidence: 0.82
  };
}
