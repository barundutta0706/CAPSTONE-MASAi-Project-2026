import type { LanguageCode } from "../types";

export const languages: Record<LanguageCode, { label: string; greeting: string; nativeName: string }> = {
  hi: { label: "Hindi", nativeName: "हिंदी", greeting: "नमस्ते" },
  ta: { label: "Tamil", nativeName: "தமிழ்", greeting: "வணக்கம்" },
  bn: { label: "Bengali", nativeName: "বাংলা", greeting: "হ্যালো" },
  mr: { label: "Marathi", nativeName: "मराठी", greeting: "नमस्कार" }
};

export const uiText: Record<LanguageCode, Record<string, string>> = {
  hi: {
    assistant: "आपका AI स्वास्थ्य सहायक",
    startChat: "चैट शुरू करें",
    useVoice: "आवाज से पूछें",
    privacy: "आपके स्वास्थ्य प्रश्न सुरक्षित हैं और MVP में केवल mock data इस्तेमाल होता है।",
    askPlaceholder: "अपना स्वास्थ्य प्रश्न लिखें...",
    send: "भेजें",
    emergency: "आपातकाल 112",
    settings: "सेटिंग्स",
    newSession: "नया सत्र",
    record: "रिकॉर्ड करें",
    stop: "रोकें",
    confirmTranscript: "ट्रांसक्रिप्ट भेजें"
  },
  ta: {
    assistant: "உங்கள் AI சுகாதார உதவியாளர்",
    startChat: "அரட்டை தொடங்கவும்",
    useVoice: "குரலில் கேளுங்கள்",
    privacy: "உங்கள் கேள்விகள் பாதுகாப்பாக வைக்கப்படும்; இப்போது mock data பயன்படுத்தப்படுகிறது.",
    askPlaceholder: "உங்கள் சுகாதார கேள்வியை எழுதுங்கள்...",
    send: "அனுப்பு",
    emergency: "அவசரம் 112",
    settings: "அமைப்புகள்",
    newSession: "புதிய அமர்வு",
    record: "பதிவு செய்",
    stop: "நிறுத்து",
    confirmTranscript: "உரை அனுப்பு"
  },
  bn: {
    assistant: "আপনার AI স্বাস্থ্য সহকারী",
    startChat: "চ্যাট শুরু করুন",
    useVoice: "ভয়েসে জিজ্ঞাসা করুন",
    privacy: "আপনার প্রশ্ন নিরাপদ; এখন MVP-তে mock data ব্যবহার হচ্ছে।",
    askPlaceholder: "আপনার স্বাস্থ্য প্রশ্ন লিখুন...",
    send: "পাঠান",
    emergency: "জরুরি 112",
    settings: "সেটিংস",
    newSession: "নতুন সেশন",
    record: "রেকর্ড করুন",
    stop: "থামান",
    confirmTranscript: "ট্রান্সক্রিপ্ট পাঠান"
  },
  mr: {
    assistant: "तुमचा AI आरोग्य सहाय्यक",
    startChat: "चॅट सुरू करा",
    useVoice: "आवाजाने विचारा",
    privacy: "तुमचे प्रश्न सुरक्षित आहेत; सध्या MVP मध्ये mock data वापरला जात आहे.",
    askPlaceholder: "तुमचा आरोग्य प्रश्न लिहा...",
    send: "पाठवा",
    emergency: "आणीबाणी 112",
    settings: "सेटिंग्ज",
    newSession: "नवीन सत्र",
    record: "रेकॉर्ड करा",
    stop: "थांबवा",
    confirmTranscript: "उतारा पाठवा"
  }
};
