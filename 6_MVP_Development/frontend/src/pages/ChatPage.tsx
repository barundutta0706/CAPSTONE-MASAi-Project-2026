import React, { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { sendLiveChat, sendLiveFeedback, uploadPrescriptionOCR } from "../services/api";
import type { Message, LanguageCode } from "../types";
import HealthCard from "../components/HealthCard";
import { jsPDF } from "jspdf";

const SYMPTOMS_BY_PART: Record<string, Record<LanguageCode, string[]>> = {
  head: {
    hi: ["सिरदर्द (Headache)", "चक्कर आना (Dizziness)", "धुंधली दृष्टि (Blurred Vision)"],
    mr: ["डोकेदुखी (Headache)", "चक्कर येणे (Dizziness)", "अस्पष्ट दृष्टी (Blurred Vision)"],
    ta: ["தலைவலி (Headache)", "தலைச்சுற்றல் (Dizziness)", "மங்கலான பார்வை (Blurred Vision)"],
    bn: ["মাথাব্যথা (Headache)", "মাথা ঘোরা (Dizziness)", "ঝাপসা দৃষ্টি (Blurred Vision)"]
  },
  chest: {
    hi: ["सीने में दर्द (Chest Pain)", "सांस की तकलीफ (Breathing Trouble)", "तेज धड़कन (Palpitations)"],
    mr: ["छातीत दुखणे (Chest Pain)", "श्वास घेण्यास त्रास (Breathing Trouble)", "धडधडणे (Palpitations)"],
    ta: ["மார்பு வலி (Chest Pain)", "சுவாசக் கோளாறு (Breathing Trouble)", "நெஞ்சு படபடப்பு (Palpitations)"],
    bn: ["বুকে ব্যথা (Chest Pain)", "শ্বাসকষ্ট (Breathing Trouble)", "বুক ধড়ফড়ানি (Palpitations)"]
  },
  abdomen: {
    hi: ["पेट दर्द (Stomach Ache)", "उल्टी आना (Nausea)", "एसिडिटी (Acid Reflux)"],
    mr: ["पोटदुखी (Stomach Ache)", "उलटी वाटणे (Nausea)", "अॅसिडिटी (Acid Reflux)"],
    ta: ["வயிற்று வலி (Stomach Ache)", "குமட்டல் (Nausea)", "அசிடிட்டி (Acid Reflux)"],
    bn: ["পেট ব্যথা (Stomach Ache)", "বমি বমি ভাব (Nausea)", "অ্যাসিডিটি (Acid Reflux)"]
  },
  pelvis: {
    hi: ["पेट में ऐंठन (Cramps)", "मासिक धर्म का दर्द (Period Pain)", "पेल्विक दबाव (Pelvic Pressure)"],
    mr: ["पोटात पेटके येणे (Cramps)", "मासिक पाळीचा त्रास (Period Pain)", "पेल्विक दाब (Pelvic Pressure)"],
    ta: ["வயிற்று பிடிப்பு (Cramps)", "மாதவிடாய் வலி (Period Pain)", "இடுப்பு பகுதி வலி (Pelvic Pressure)"],
    bn: ["তলপেটে মোচড় (Cramps)", "মাসিকের ব্যথা (Period Pain)", "শ্রোণীচক্রে চাপ (Pelvic Pressure)"]
  }
};

export default function ChatPage() {
  const { language, setLanguage, text, profile, messages, setMessages, sessionId, setSessionId } = useAppContext();
  const [inputText, setInputText] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [showBodyMap, setShowBodyMap] = useState(false);
  const [activePart, setActivePart] = useState<string | null>(null);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [ocrUploading, setOcrUploading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto scroll to bottom when messages list changes
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Character length validation
  useEffect(() => {
    if (inputText.length > 0 && inputText.length < 5) {
      setValidationError(
        language === "hi"
          ? "प्रश्न कम से कम 5 अक्षरों का होना चाहिए।"
          : language === "mr"
            ? "प्रश्न किमान ५ अक्षरांचा असावा."
            : language === "ta"
            ? "கேள்வி குறைந்தது 5 எழுத்துகளாக இருக்க வேண்டும்."
            : "প্রশ্নটি কমপক্ষে ৫ অক্ষরের হতে হবে।"
      );
    } else if (inputText.length > 500) {
      setValidationError(
        language === "hi"
          ? "प्रश्न 500 अक्षरों से अधिक नहीं हो सकता।"
          : language === "mr"
            ? "प्रश्न ५०० अक्षरांपेक्षा जास्त असू शकत नाही."
            : language === "ta"
            ? "கேள்வி 500 எழுத்துகளுக்கு மிகாமல் இருக்க வேண்டும்."
            : "প্রশ্ন ৫০০ অক্ষরের বেশি হতে পারবে না।"
      );
    } else {
      setValidationError(null);
    }
  }, [inputText, language]);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (inputText.trim().length < 5 || inputText.length > 500 || isLoading) return;

    const userMessageText = inputText.trim();
    setInputText("");

    // Add user message
    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: "user",
      content: userMessageText,
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      // Send message to Live Backend API
      const chatResponse = await sendLiveChat(userMessageText, language, profile, sessionId);

      if (!sessionId && chatResponse.session_id) {
        setSessionId(chatResponse.session_id);
      }

      const assistantMsg: Message = {
        id: chatResponse.id,
        role: "assistant",
        content: chatResponse.answer,
        escalationRecommended: chatResponse.escalationRecommended,
        followUps: chatResponse.followUps,
        healthCard: chatResponse.health_card,
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (error) {
      // Simulate Error State
      const errorMsg: Message = {
        id: `error-${Date.now()}`,
        role: "assistant",
        content:
          language === "hi"
            ? "कनेक्शन धीमा है या एरर आया है। कृपया दोबारा प्रयास करें।"
            : language === "ta"
              ? "இணைப்பு தாமதமானது. மீண்டும் முயற்சிக்கவும்."
              : "সংযোগ ধীরগতি বা ত্রুটি ঘটেছে। পুনরায় চেষ্টা করুন।",
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFollowUpClick = (question: string) => {
    setInputText(question);
    // Submit using a small timeout so state updates
    setTimeout(() => {
      const sendBtn = document.querySelector(".send-button") as HTMLButtonElement;
      sendBtn?.click();
    }, 50);
  };

  const handleCopy = (id: string, content: string) => {
    navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleFeedback = async (id: string, type: "up" | "down") => {
    try {
      await sendLiveFeedback(id, type);
      setMessages((prev) =>
        prev.map((msg) => (msg.id === id ? { ...msg, feedback: msg.feedback === type ? undefined : type } : msg))
      );
    } catch (error) {
      console.error("Failed to submit feedback", error);
    }
  };

  const handleSelectSymptoms = () => {
    if (selectedSymptoms.length > 0 && activePart) {
      const partLabelMap: Record<LanguageCode, Record<string, string>> = {
        hi: { head: "सिर", chest: "छाती", abdomen: "पेट", pelvis: "पेडू" },
        mr: { head: "डोके", chest: "छाती", abdomen: "पोट", pelvis: "पेडू" },
        ta: { head: "தலை", chest: "மார்பு", abdomen: "வயிறு", pelvis: "இடுப்பு" },
        bn: { head: "মাথা", chest: "বুক", abdomen: "পেট", pelvis: "তলপেট" }
      };

      const partLabel = partLabelMap[language]?.[activePart] || activePart;
      const symptomsQuery = `${partLabel}: ${selectedSymptoms.join(", ")}`;
      setInputText(prev => prev.trim() ? `${prev} | ${symptomsQuery}` : symptomsQuery);
    }
    setShowBodyMap(false);
    setActivePart(null);
    setSelectedSymptoms([]);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setOcrUploading(true);

    const userMsg: Message = {
      id: `user-ocr-${Date.now()}`,
      role: "user",
      content: `📷 Uploaded Prescription: ${file.name}`,
    };
    setMessages(prev => [...prev, userMsg]);

    try {
      const response = await uploadPrescriptionOCR(file, language);

      const assistantMsg: Message = {
        id: `assistant-ocr-${Date.now()}`,
        role: "assistant",
        content: response.transcription,
        followUps: language === "hi"
          ? ["दवाइयों की खुराक समझाएं।", "सावधानियां क्या हैं?", "अन्य सुझाव।"]
          : language === "ta"
            ? ["மருந்தின் அளவை விளக்குங்கள்.", "பாதுகாப்பு குறிப்புகள்.", "இதர ஆலோசனைகள்."]
            : ["ওষুধের ডোজ বুঝিয়ে দিন।", "কী কী সতর্কতা নেব?", "অন্যান্য পরামর্শ।"],
      };
      setMessages(prev => [...prev, assistantMsg]);
    } catch (error: any) {
      const errorMsg: Message = {
        id: `error-ocr-${Date.now()}`,
        role: "assistant",
        content: language === "hi"
          ? `पर्चा स्कैन करने में त्रुटि: ${error.message || "दोबारा प्रयास करें।"}`
          : language === "ta"
            ? `பரிந்துரை ஸ்கேன் செய்வதில் பிழை: ${error.message || "மீண்டும் முயற்சிக்கவும்."}`
            : `প্রেসক্রিপশন স্ক্যান করতে ত্রুটি: ${error.message || "পুনরায় চেষ্টা করুন।"}`
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setOcrUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const generateCarePassport = () => {
    if (messages.length === 0) return;

    const doc = new jsPDF();

    // Header
    doc.setFillColor(31, 122, 77); // primary green
    doc.rect(0, 0, 210, 30, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text("SwasthyaMitra AI - Doctor-Patient Care Passport", 15, 18);

    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 155, 18);

    // Patient profile
    doc.setTextColor(33, 33, 33);
    doc.setFillColor(245, 245, 245);
    doc.rect(15, 38, 180, 24, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("PATIENT PROFILE", 20, 44);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(`Age Group: ${profile.ageGroup.toUpperCase()}`, 20, 50);
    doc.text(`Region: ${profile.region.toUpperCase()}`, 20, 56);
    doc.text(`Language Preferred: ${language.toUpperCase()}`, 90, 50);
    doc.text(`Session ID: ${sessionId || "N/A"}`, 90, 56);

    let y = 74;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(31, 122, 77);
    doc.text("CLINICAL SUMMARY (SOAP FORMAT)", 15, y);
    y += 10;

    const userQueries = messages.filter(m => m.role === "user").map(m => m.content);
    const assistantReplies = messages.filter(m => m.role === "assistant").map(m => m.content);

    // Subjective
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(33, 33, 33);
    doc.text("Subjective (Patient Symptoms)", 15, y);
    y += 6;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    const subjectiveText = userQueries.length > 0 ? userQueries.join(" | ") : "No symptoms reported directly by text.";
    const subjectiveLines = doc.splitTextToSize(subjectiveText, 180);
    doc.text(subjectiveLines, 15, y);
    y += (subjectiveLines.length * 5) + 6;

    // Objective & Assessment
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("Objective & Assessment (Red Flags Check)", 15, y);
    y += 6;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    const hasRedFlags = messages.some(m => m.escalationRecommended);
    const assessmentText = hasRedFlags
      ? "WARNING: System detected critical red-flag symptoms. Urgent emergency services (112) check-in recommended."
      : "No critical red-flag alerts detected during the session. Regular monitoring advised.";
    const assessmentLines = doc.splitTextToSize(assessmentText, 180);
    doc.text(assessmentLines, 15, y);
    y += (assessmentLines.length * 5) + 6;

    // Plan
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("Plan (Home Care & Advice)", 15, y);
    y += 6;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);

    let planText = "No clinical advice plan recorded.";
    if (assistantReplies.length > 0) {
      planText = assistantReplies[assistantReplies.length - 1].replace(/#{1,6}\s?/g, "").replace(/\*{1,2}/g, "");
    }
    const planLines = doc.splitTextToSize(planText, 180);
    if (y + (planLines.length * 5) > 275) {
      doc.addPage();
      y = 20;
    }
    doc.text(planLines, 15, y);
    y += (planLines.length * 5) + 12;

    // Footer
    if (y + 20 > 275) {
      doc.addPage();
      y = 20;
    }
    doc.setFillColor(254, 242, 242);
    doc.rect(15, y, 180, 16, "F");
    doc.setTextColor(201, 51, 43);
    doc.setFont("helvetica", "italic");
    doc.setFontSize(8);
    const disclaimerText = "Disclaimer: This document is generated by SwasthyaMitra AI health assistant for educational and triage support. It does NOT replace a formal medical checkup. Always verify with a qualified doctor.";
    const disclaimerLines = doc.splitTextToSize(disclaimerText, 170);
    doc.text(disclaimerLines, 20, y + 6);

    doc.save(`Care_Passport_${sessionId || "Session"}.pdf`);
  };

  // Helper to parse structure out of our mock response string for rich visual representation
  const renderMessageContent = (msg: Message) => {
    if (msg.role === "user") {
      return <p>{msg.content}</p>;
    }

    // Parse the markdown-like content generated by sendMockChat
    const lines = msg.content.split("\n");
    const paragraphs: string[] = [];
    let homeCareList: string[] = [];
    let seeDoctorList: string[] = [];
    let isHomeCareSection = false;
    let isSeeDoctorSection = false;
    let title = "";

    lines.forEach((line) => {
      const trimmed = line.trim();
      if (!trimmed) return;

      if (trimmed.includes("के लिए सामान्य जानकारी") || trimmed.includes("வழிகாட்டல்") || trimmed.includes("পরামর্শ")) {
        title = trimmed;
      } else if (trimmed.startsWith("घर पर देखभाल:") || trimmed.startsWith("Home care:")) {
        isHomeCareSection = true;
        isSeeDoctorSection = false;
      } else if (trimmed.startsWith("डॉक्टर से मिलें अगर:") || trimmed.startsWith("See doctor if:")) {
        isHomeCareSection = false;
        isSeeDoctorSection = true;
      } else if (trimmed.startsWith("- ")) {
        const item = trimmed.substring(2);
        if (isHomeCareSection) {
          homeCareList.push(item);
        } else if (isSeeDoctorSection) {
          seeDoctorList.push(item);
        } else {
          paragraphs.push(trimmed);
        }
      } else {
        isHomeCareSection = false;
        isSeeDoctorSection = false;
        paragraphs.push(trimmed);
      }
    });

    return (
      <>
        {title && <div className="message-title">{title}</div>}
        {paragraphs.map((p, idx) => (
          <p key={idx} style={{ fontSize: "14px", lineHeight: "1.5", margin: "8px 0" }}>
            {p}
          </p>
        ))}

        {(homeCareList.length > 0 || seeDoctorList.length > 0) && (
          <div className="guidance-grid">
            {homeCareList.length > 0 && (
              <div style={{ background: "var(--soft-green)", borderLeft: "4px solid var(--primary)", padding: "12px", borderRadius: "6px" }}>
                <strong>
                  {language === "hi" ? "घर पर देखभाल" : language === "ta" ? "வீட்டு பராமரிப்பு" : "বাড়িতে যত্ন"}
                </strong>
                <ul style={{ paddingLeft: "16px", margin: "8px 0 0 0" }}>
                  {homeCareList.map((item, idx) => (
                    <li key={idx} style={{ fontSize: "13px", marginBottom: "4px" }}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
            {seeDoctorList.length > 0 && (
              <div className="warning-box">
                <strong>
                  {language === "hi" ? "डॉक्टर से मिलें" : language === "ta" ? "மருத்துவரை பார்க்கவும்" : "ডাক্তার দেখান"}
                </strong>
                <ul style={{ paddingLeft: "16px", margin: "8px 0 0 0" }}>
                  {seeDoctorList.map((item, idx) => (
                    <li key={idx} style={{ fontSize: "13px", marginBottom: "4px" }}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {msg.escalationRecommended && (
          <div className="severity urgent" style={{ marginTop: "12px", borderLeft: "4px solid var(--danger)", padding: "12px", borderRadius: "6px" }}>
            <strong>
              {language === "hi" ? "⚠️ तत्काल आपातकालीन ध्यान दें" : language === "ta" ? "⚠️ அவசர உதவி தேவை" : "⚠️ জরুরী চিকিৎসা প্রয়োজন"}
            </strong>
            <p style={{ margin: "4px 0 0 0", fontSize: "13px" }}>
              {language === "hi"
                ? "ये रेड-फ्लैग लक्षण हो सकते हैं। कृपया तुरंत 112 डायल करें या नजदीकी अस्पताल जाएं।"
                : language === "ta"
                  ? "இவை ஆபத்தான அறிகுறிகள். தயவுசெய்து உடனே 112 ஐ அழைக்கவும்."
                  : "এগুলি বিপদের লক্ষণ। দয়া করে অবিলম্বে ১১২ নম্বরে ফোন করুন।"}
            </p>
          </div>
        )}

        {msg.healthCard && (
          <div style={{ marginTop: "16px" }}>
            <HealthCard {...msg.healthCard} />
          </div>
        )}
      </>
    );
  };

  const getSuggestedQuestions = () => {
    if (messages.length === 0) {
      // Welcome seed Prompts
      if (language === "hi") return ["मुझे पिछले 3 दिन से बुखार है।", "दस्त होने पर क्या करें?", "शिशु के टीकाकरण की जानकारी।"];
      if (language === "mr") return ["मला 3 दिवसांपासून ताप आहे.", "जुलाब झाल्यास काय करावे?", "गर्भवती महिलांनी काय काळजी घ्यावी?"];
      if (language === "ta") return ["காய்ச்சல் வந்தால் என்ன செய்ய வேண்டும்?", "குழந்தைக்கு வயிற்றுப்போக்கு.", "உணவு முறை ஆலோசனைகள்."];
      return ["জ্বর ও কাশির জন্য ঘরোয়া উপায়।", "বাচ্চাদের ডায়রিয়া হলে করণীয়।", "গর্ভবতী মায়ের যত্ন।"];
    }

    // Get last assistant message suggestions
    const lastAssistantMessage = [...messages].reverse().find((m) => m.role === "assistant");
    return lastAssistantMessage?.followUps ?? [];
  };

  const placeholder = text?.askPlaceholder || "Type your health question...";

  return (
    <section className="screen is-active" id="chat">
      <div className="chat-layout">
        <div className="chat-window" aria-label="Conversation window" style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 150px)" }}>

          <header className="mobile-header">
            <Link to="/" className="nav-item small-icon" style={{ display: "grid", placeItems: "center", textDecoration: "none", height: "48px", width: "48px" }}>
              ‹
            </Link>
            <strong>SwasthyaMitra Chat</strong>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <button
                type="button"
                onClick={generateCarePassport}
                disabled={messages.length === 0}
                style={{
                  fontSize: "11px",
                  fontWeight: "700",
                  padding: "4px 8px",
                  borderRadius: "6px",
                  background: messages.length === 0 ? "#edf3f7" : "var(--primary)",
                  color: messages.length === 0 ? "var(--muted)" : "#fff",
                  border: "none",
                  cursor: messages.length === 0 ? "not-allowed" : "pointer",
                  minHeight: "36px",
                  whiteSpace: "nowrap"
                }}
              >
                📄 {language === "hi" ? "केयर पासपोर्ट" : language === "ta" ? "பாஸ்போர்ட்" : "পাসপোর্ট"}
              </button>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                style={{ padding: "4px 8px", borderRadius: "4px", border: "1px solid var(--line)", background: "transparent", fontWeight: "bold", minHeight: "36px" }}
              >
                <option value="hi">हिंदी (Hi)</option>
                <option value="ta">தமிழ் (Ta)</option>
                <option value="bn">বাংলা (Bn)</option>
              </select>
            </div>
          </header>

          <div className="chat-messages-container" style={{ flex: 1, overflowY: "auto", padding: "16px 0" }}>
            <div className="date-divider">Today</div>

            {messages.length === 0 && (
              <div style={{ textAlign: "center", padding: "32px", color: "var(--muted)" }}>
                <p>{language === "hi" ? "नमस्ते! अपना स्वास्थ्य प्रश्न नीचे लिखें या सुझावों में से चुनें।" :
                    language === "ta" ? "வணக்கம்! உங்கள் கேள்விகளை கீழே எழுதுங்கள்." :
                    "হ্যালো! আপনার স্বাস্থ্য বিষয়ক প্রশ্নটি নীচে লিখুন।"}</p>
              </div>
            )}

            {messages.map((msg) => (
              <article key={msg.id} className={`message ${msg.role === "user" ? "user-message" : "assistant-message"}`}>
                {renderMessageContent(msg)}

                {msg.role === "assistant" && (
                  <div className="feedback-row" aria-label="Response feedback">
                    <button
                      aria-label="Helpful response"
                      onClick={() => handleFeedback(msg.id, "up")}
                      style={{ background: msg.feedback === "up" ? "var(--soft-green)" : "#edf3f7", border: msg.feedback === "up" ? "1px solid var(--primary)" : "none" }}
                    >
                      👍
                    </button>
                    <button
                      aria-label="Not helpful response"
                      onClick={() => handleFeedback(msg.id, "down")}
                      style={{ background: msg.feedback === "down" ? "var(--soft-red)" : "#edf3f7", border: msg.feedback === "down" ? "1px solid var(--danger)" : "none" }}
                    >
                      👎
                    </button>
                    <button onClick={() => handleCopy(msg.id, msg.content)}>
                      {copiedId === msg.id ? (language === "hi" ? "कॉपी हुआ!" : language === "ta" ? "நகலெடுக்கப்பட்டது!" : "কপি হয়েছে!") : "Copy"}
                    </button>
                  </div>
                )}
              </article>
            ))}

            {isLoading && (
              <article className="message assistant-message">
                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                  <span style={{ fontSize: "14px", color: "var(--muted)" }}>
                    {language === "hi" ? "सोच रहा हूँ..." : language === "ta" ? "பதில் தேடுகிறது..." : "ভাবছি..."}
                  </span>
                  <div className="pulse-loader" style={{ width: "8px", height: "8px", background: "var(--primary)", borderRadius: "50%", animation: "pulse 1s infinite" }}></div>
                </div>
              </article>
            )}

            {ocrUploading && (
              <article className="message assistant-message">
                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                  <span style={{ fontSize: "14px", color: "var(--muted)" }}>
                    {language === "hi" ? "पर्चा स्कैन हो रहा है..." : language === "ta" ? "பரிந்துரை ஸ்கேன் செய்யப்படுகிறது..." : "প্রেসক্রিপশন স্ক্যান করা হচ্ছে..."}
                  </span>
                  <div className="pulse-loader" style={{ width: "8px", height: "8px", background: "var(--info)", borderRadius: "50%", animation: "pulse 1s infinite" }}></div>
                </div>
              </article>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Suggested follow-up list */}
          {getSuggestedQuestions().length > 0 && (
            <div className="suggestions" aria-label="Suggested questions" style={{ padding: "0 16px 8px 16px" }}>
              {getSuggestedQuestions().map((q, idx) => (
                <button key={idx} onClick={() => handleFollowUpClick(q)} disabled={isLoading || ocrUploading}>
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Chat Form */}
          <form className="chat-input" onSubmit={handleSubmit} style={{ gridTemplateColumns: "1fr 52px 52px 52px auto", gap: "6px" }}>
            <input type="file" ref={fileInputRef} onChange={handleFileChange} style={{ display: "none" }} accept="image/*" />
            <div style={{ display: "flex", flexDirection: "column", width: "100%" }}>
              <input
                id="chat-question"
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={placeholder}
                disabled={isLoading || ocrUploading}
                autoComplete="off"
                style={{ width: "100%", borderColor: validationError ? "var(--danger)" : "var(--line)" }}
              />
              {validationError && (
                <span style={{ color: "var(--danger)", fontSize: "11px", marginTop: "4px", fontWeight: "700" }}>
                  {validationError}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isLoading || ocrUploading}
              style={{
                padding: 0,
                background: "var(--soft-blue)",
                color: "var(--info)",
                borderRadius: "8px",
                fontSize: "20px",
                display: "grid",
                placeItems: "center",
                border: "1px solid var(--line)",
                cursor: "pointer",
                height: "48px"
              }}
              title="Upload Prescription"
            >
              📷
            </button>

            <button
              type="button"
              onClick={() => setShowBodyMap(true)}
              disabled={isLoading || ocrUploading}
              style={{
                padding: 0,
                background: "var(--soft-blue)",
                color: "var(--info)",
                borderRadius: "8px",
                fontSize: "20px",
                display: "grid",
                placeItems: "center",
                border: "1px solid var(--line)",
                cursor: "pointer",
                height: "48px"
              }}
              title="Open Body Map"
            >
              👤
            </button>

            <Link to="/voice" className="mic-button" style={{ display: "grid", placeItems: "center", textDecoration: "none", height: "48px", borderRadius: "8px" }}>
              🎤
            </Link>

            <button
              type="submit"
              className="send-button"
              disabled={inputText.trim().length < 5 || inputText.length > 500 || isLoading || ocrUploading}
              style={{ height: "48px" }}
            >
              {text?.send || "Send"}
            </button>
          </form>

          {/* Floating Emergency Button */}
          <Link to="/emergency" style={{
            position: "absolute",
            bottom: "80px",
            right: "16px",
            background: "var(--danger)",
            color: "white",
            padding: "10px 16px",
            borderRadius: "24px",
            textDecoration: "none",
            fontWeight: "bold",
            boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            zIndex: 10
          }}>
            🚨 Call 112
          </Link>

        </div>

        <aside className="workflow-strip">
          <h2>Chat states</h2>
          <ol>
            <li><strong>Input validation:</strong> 5-500 characters check active</li>
            <li><strong>Latency simulation:</strong> 650ms loading response</li>
            <li><strong>Safety screening:</strong> Automatic red-flag symptom scan</li>
            <li><strong>Suggested Follow-ups:</strong> Refines subsequent questions</li>
            <li><strong>Feedback & Export:</strong> Copy text and log thumbs ratings</li>
          </ol>
          <div className="emergency-banner" style={{ marginTop: "24px", background: "var(--soft-red)", borderLeft: "4px solid var(--danger)", padding: "16px", borderRadius: "8px" }}>
            <h3 style={{ color: "var(--danger)", marginBottom: "8px" }}>Emergency Mode</h3>
            <p style={{ fontSize: "13px", color: "var(--ink)", margin: "0 0 12px 0" }}>
              Need immediate help? Skip the bot and call emergency services or find nearby health clinics.
            </p>
            <Link to="/emergency" className="danger-button" style={{ display: "grid", placeItems: "center", textDecoration: "none", height: "40px", fontSize: "14px", fontWeight: "bold" }}>
              Emergency Portal (112)
            </Link>
          </div>
        </aside>

      </div>

      {showBodyMap && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100vw",
          height: "100vh",
          backgroundColor: "rgba(0,0,0,0.4)",
          display: "grid",
          placeItems: "center",
          zIndex: 1000
        }}>
          <div style={{
            background: "#fff",
            borderRadius: "12px",
            padding: "24px",
            maxWidth: "400px",
            width: "90%",
            boxShadow: "0 10px 25px rgba(0,0,0,0.2)",
            border: "1px solid var(--line)",
            textAlign: "center"
          }}>
            <h3 style={{ marginTop: 0, color: "var(--primary)" }}>👤 {language === "hi" ? "विजुअल बॉडी मैप" : language === "ta" ? "உடல் வரைபடம்" : "ভিস্যুয়াল বডি ম্যাপ"}</h3>
            <p style={{ fontSize: "12px", color: "var(--muted)", marginBottom: "12px" }}>
              {language === "hi" ? "लक्षण चुनने के लिए शरीर के किसी हिस्से पर क्लिक करें:" :
               language === "ta" ? "அறிகுறிகளைத் தேர்ந்தெடுக்க உடல் பகுதியை சொடுக்கவும்:" :
               "লক্ষণ নির্বাচন করতে শরীরের কোন অংশে ক্লিক করুন:"}
            </p>

            <div style={{ background: "#f0f4f8", padding: "15px", borderRadius: "8px", position: "relative" }}>
              <svg viewBox="0 0 100 200" width="100" height="200" style={{ margin: "0 auto", display: "block" }}>
                {/* Head */}
                <circle
                  cx="50"
                  cy="30"
                  r="16"
                  fill={activePart === "head" ? "var(--primary)" : "#ccd6dd"}
                  stroke="var(--primary)"
                  strokeWidth="2"
                  onClick={() => {
                    setActivePart("head");
                    setSelectedSymptoms([]);
                  }}
                  style={{ cursor: "pointer", transition: "fill 0.2s" }}
                />
                {/* Neck */}
                <rect x="47" y="46" width="6" height="10" fill="#ccd6dd" stroke="var(--primary)" strokeWidth="2" />
                {/* Torso/Chest */}
                <rect
                  x="30"
                  y="56"
                  width="40"
                  height="50"
                  rx="5"
                  fill={activePart === "chest" ? "var(--primary)" : "#ccd6dd"}
                  stroke="var(--primary)"
                  strokeWidth="2"
                  onClick={() => {
                    setActivePart("chest");
                    setSelectedSymptoms([]);
                  }}
                  style={{ cursor: "pointer", transition: "fill 0.2s" }}
                />
                {/* Abdomen */}
                <rect
                  x="35"
                  y="106"
                  width="30"
                  height="30"
                  rx="3"
                  fill={activePart === "abdomen" ? "var(--primary)" : "#ccd6dd"}
                  stroke="var(--primary)"
                  strokeWidth="2"
                  onClick={() => {
                    setActivePart("abdomen");
                    setSelectedSymptoms([]);
                  }}
                  style={{ cursor: "pointer", transition: "fill 0.2s" }}
                />
                {/* Pelvis */}
                <rect
                  x="35"
                  y="136"
                  width="30"
                  height="20"
                  rx="2"
                  fill={activePart === "pelvis" ? "var(--primary)" : "#ccd6dd"}
                  stroke="var(--primary)"
                  strokeWidth="2"
                  onClick={() => {
                    setActivePart("pelvis");
                    setSelectedSymptoms([]);
                  }}
                  style={{ cursor: "pointer", transition: "fill 0.2s" }}
                />
              </svg>
            </div>

            <div style={{ marginTop: "12px" }}>
              <strong style={{ display: "block", fontSize: "14px", marginBottom: "8px", color: "var(--ink)" }}>
                {language === "hi" ? "चयनित भाग: " : language === "ta" ? "தேர்ந்தெடுக்கப்பட்ட பகுதி: " : "নির্বাচিত অংশ: "}
                {activePart ? activePart.toUpperCase() : "None"}
              </strong>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", justifyContent: "center", minHeight: "30px" }}>
                {activePart && (SYMPTOMS_BY_PART[activePart]?.[language] || []).map((symptom) => {
                  const isSelected = selectedSymptoms.includes(symptom);
                  return (
                    <button
                      key={symptom}
                      type="button"
                      onClick={() => {
                        setSelectedSymptoms(prev =>
                          prev.includes(symptom) ? prev.filter(s => s !== symptom) : [...prev, symptom]
                        );
                      }}
                      style={{
                        minHeight: "32px",
                        padding: "4px 10px",
                        fontSize: "12px",
                        fontWeight: "bold",
                        borderRadius: "6px",
                        border: "none",
                        cursor: "pointer",
                        background: isSelected ? "var(--primary)" : "#edf3f7",
                        color: isSelected ? "#fff" : "var(--ink)",
                        transition: "all 0.15s ease"
                      }}
                    >
                      {symptom}
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "center", gap: "10px", marginTop: "20px" }}>
              <button
                type="button"
                onClick={handleSelectSymptoms}
                className="primary-action"
                style={{ minHeight: "36px", padding: "0 20px" }}
              >
                ✓ {language === "hi" ? "चुनें" : language === "ta" ? "தேர்ந்தெடு" : "নির্বাচন করুন"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowBodyMap(false);
                  setActivePart(null);
                  setSelectedSymptoms([]);
                }}
                className="secondary-action"
                style={{ minHeight: "36px", padding: "0 20px" }}
              >
                {language === "hi" ? "रद्द करें" : language === "ta" ? "ரத்துசெய்" : "বাতিল"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
