import { Link } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import type { LanguageCode } from "../types";

const LANGUAGES: { code: LanguageCode; label: string; native: string; flag: string }[] = [
  { code: "hi", label: "Hindi", native: "हिंदी", flag: "🇮🇳" },
  { code: "mr", label: "Marathi", native: "मराठी", flag: "🇮🇳" },
  { code: "ta", label: "Tamil", native: "தமிழ்", flag: "🇮🇳" },
  { code: "bn", label: "Bengali", native: "বাংলা", flag: "🇮🇳" },
];

const GREETING: Record<LanguageCode, string> = {
  hi: "नमस्ते! मैं स्वास्थ्यमित्र हूँ।",
  mr: "नमस्कार! मी स्वास्थ्यमित्र आहे.",
  ta: "வணக்கம்! நான் ஸ்வாஸ்த்யமித்ரா.",
  bn: "নমস্কার! আমি স্বাস্থ্যমিত্র।",
};

const SUBTITLE: Record<LanguageCode, string> = {
  hi: "अपनी भाषा में विश्वसनीय स्वास्थ्य जानकारी पाएं",
  mr: "तुमच्या भाषेत विश्वसनीय आरोग्य माहिती मिळवा",
  ta: "உங்கள் மொழியில் நம்பகமான சுகாதார தகவல்",
  bn: "আপনার ভাষায় বিশ্বস্ত স্বাস্থ্য তথ্য পান",
};

export default function HomePage() {
  const { language, setLanguage } = useAppContext();

  return (
    <section style={{ display: "grid", placeItems: "center", minHeight: "calc(100vh - 80px)", padding: "24px" }}>
      <div style={{ maxWidth: "480px", width: "100%", textAlign: "center" }}>
        
        {/* Logo + Greeting */}
        <div style={{ marginBottom: "32px" }}>
          <div style={{
            width: "72px", height: "72px", borderRadius: "20px", background: "var(--primary)",
            display: "grid", placeItems: "center", fontSize: "36px", margin: "0 auto 16px",
            boxShadow: "0 8px 24px rgba(31,122,77,0.3)"
          }}>🩺</div>
          <h1 style={{ fontSize: "26px", marginBottom: "8px", color: "var(--primary)" }}>
            {GREETING[language]}
          </h1>
          <p style={{ color: "var(--muted)", fontSize: "15px", margin: 0 }}>
            {SUBTITLE[language]}
          </p>
        </div>

        {/* Language Selection Cards */}
        <div style={{ marginBottom: "28px" }}>
          <p style={{ fontSize: "13px", fontWeight: "700", color: "var(--muted)", textTransform: "uppercase", marginBottom: "12px", letterSpacing: "0.08em" }}>
            Select your language / अपनी भाषा चुनें
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                id={`lang-${lang.code}`}
                onClick={() => setLanguage(lang.code)}
                style={{
                  minHeight: "64px",
                  borderRadius: "12px",
                  border: language === lang.code ? "2px solid var(--primary)" : "2px solid var(--line)",
                  background: language === lang.code ? "var(--soft-green)" : "#fff",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                  fontWeight: "700",
                  fontSize: "15px",
                  color: language === lang.code ? "var(--primary)" : "var(--ink)",
                  transition: "all 0.15s ease",
                  boxShadow: language === lang.code ? "0 2px 8px rgba(31,122,77,0.15)" : "none",
                }}
              >
                <span style={{ fontSize: "22px" }}>{lang.flag}</span>
                <span>{lang.native}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: "grid", gap: "12px" }}>
          <Link
            to="/chat"
            id="start-chat-btn"
            style={{
              display: "grid", placeItems: "center", minHeight: "56px",
              background: "var(--primary)", color: "#fff", textDecoration: "none",
              borderRadius: "12px", fontWeight: "800", fontSize: "16px",
              boxShadow: "0 4px 16px rgba(31,122,77,0.3)",
              transition: "background 0.15s ease",
            }}
          >
            💬 {language === "hi" ? "चैट शुरू करें" : language === "mr" ? "चॅट सुरू करा" : language === "ta" ? "உரையாட தொடங்கு" : "চ্যাট শুরু করুন"}
          </Link>
          <Link
            to="/voice"
            id="start-voice-btn"
            style={{
              display: "grid", placeItems: "center", minHeight: "52px",
              background: "var(--soft-blue)", color: "var(--info)", textDecoration: "none",
              borderRadius: "12px", fontWeight: "700", fontSize: "15px",
              border: "1px solid #c5dcf0",
            }}
          >
            🎤 {language === "hi" ? "आवाज़ से पूछें" : language === "mr" ? "आवाजाने विचारा" : language === "ta" ? "குரலில் கேளுங்கள்" : "ভয়েসে জিজ্ঞেস করুন"}
          </Link>
          <Link
            to="/emergency"
            id="emergency-btn"
            style={{
              display: "grid", placeItems: "center", minHeight: "48px",
              background: "var(--soft-red)", color: "var(--danger)", textDecoration: "none",
              borderRadius: "12px", fontWeight: "700", fontSize: "14px",
              border: "1px solid #f5c5c2",
            }}
          >
            🚨 {language === "hi" ? "आपातकाल - 112" : language === "mr" ? "आणीबाणी - 112" : language === "ta" ? "அவசரம் - 112" : "জরুরী - 112"}
          </Link>
        </div>

        {/* Trust Footer */}
        <p style={{ marginTop: "24px", fontSize: "12px", color: "var(--muted)" }}>
          🔒 {language === "hi" ? "आपकी जानकारी सुरक्षित है। यह चिकित्सा निदान नहीं है।"
            : language === "mr" ? "तुमची माहिती सुरक्षित आहे. हे वैद्यकीय निदान नाही."
            : language === "ta" ? "உங்கள் தகவல் பாதுகாப்பானது. இது மருத்துவ நோயறிதல் அல்ல."
            : "আপনার তথ্য নিরাপদ। এটি চিকিৎসা নির্ণয় নয়।"}
        </p>
      </div>
    </section>
  );
}

