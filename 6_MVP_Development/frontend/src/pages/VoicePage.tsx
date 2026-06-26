import React, { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { sendVoiceConsult, sendLiveChat } from "../services/api";
import type { Message, LanguageCode } from "../types";

type VoiceState =
  | "idle"
  | "recording"
  | "processing"
  | "playing"
  | "permission_denied"
  | "unsupported";

const LANG_BCP47: Record<LanguageCode, string> = {
  hi: "hi-IN",
  ta: "ta-IN",
  bn: "bn-IN",
  mr: "mr-IN", // keep in types/map just in case, but filter from options
};

const LANG_LABEL: Record<LanguageCode, string> = {
  hi: "हिंदी",
  ta: "தமிழ்",
  bn: "বাংলা",
  mr: "मराठी",
};

const UI: Record<LanguageCode, Record<string, string>> = {
  hi: {
    tap: "पूछने के लिए टैप करें",
    instruction: "अपनी भाषा में बोलकर कोई भी स्वास्थ्य प्रश्न पूछें।",
    listening: "सुन रहा हूँ...",
    speak_clearly: "कृपया स्पष्ट बोलें",
    processing: "प्रोसेस कर रहा हूँ...",
    transcribing: "आवाज को समझा जा रहा है...",
    we_heard: "हमने सुना:",
    send: "भेजें",
    record_again: "दोबारा रिकॉर्ड करें",
    response: "सहायक की आवाज सुनें",
    speak_again: "दोबारा पूछें",
    go_chat: "चैट पर जाएं",
    replay: "दोबारा सुनें",
    read_text: "पाठ पढ़ें",
    hide_text: "पाठ छुपाएं",
    mic_denied: "माइक्रोफ़ोन अनुमति नहीं मिली",
    mic_denied_msg: "कृपया ब्राउज़र में माइक्रोफ़ोन की अनुमति दें।",
    retry: "पुनः प्रयास करें",
    use_text: "टेक्स्ट चैट करें",
    unsupported: "यह ब्राउज़र वॉयस रिकॉर्डिंग को सपोर्ट नहीं करता। Chrome/Edge का उपयोग करें।",
  },
  ta: {
    tap: "பேச தட்டவும்",
    instruction: "உங்கள் சுகாதார கேள்வியை குரல் வழியாக கேட்கலாம்.",
    listening: "கேட்கிறது...",
    speak_clearly: "தெளிவாக பேசவும்",
    processing: "செயலாக்குகிறது...",
    transcribing: "குரலை புரிந்துகொள்கிறது...",
    we_heard: "நாங்கள் கேட்டது:",
    send: "அனுப்பு",
    record_again: "மீண்டும் பதிவு செய்",
    response: "உதவியாளர் குரலை கேட்கவும்",
    speak_again: "மீண்டும் கேளுங்கள்",
    go_chat: "சாட் திரைக்கு செல்",
    replay: "மீண்டும் கேள்",
    read_text: "உரையை படி",
    hide_text: "உரையை மறை",
    mic_denied: "மைக்ரோஃபோன் அனுமதி மறுக்கப்பட்டது",
    mic_denied_msg: "உலாவியில் மைக்ரோஃபோன் அனுமதி வழங்கவும்.",
    retry: "மீண்டும் முயற்சி",
    use_text: "உரை அரட்டை பயன்படுத்து",
    unsupported: "இந்த உலாவி குரல் பதிவை ஆதரிக்கவில்லை. Chrome பயன்படுத்தவும்.",
  },
  bn: {
    tap: "বলতে ট্যাপ করুন",
    instruction: "আপনার মাতৃভাষায় স্বাস্থ্য বিষয়ক প্রশ্নটি বলুন।",
    listening: "শুনছি...",
    speak_clearly: "দয়া করে স্পষ্ট বলুন",
    processing: "প্রক্রিয়া চলছে...",
    transcribing: "ভয়েস বোঝা হচ্ছে...",
    we_heard: "আমরা শুনেছি:",
    send: "পাঠান",
    record_again: "আবার রেকর্ড করুন",
    response: "সহকারীর কথা শুনুন",
    speak_again: "আবার জিজ্ঞেস করুন",
    go_chat: "চ্যাট স্ক্রিনে যান",
    replay: "আবার শুনুন",
    read_text: "পাঠ্য পড়ুন",
    hide_text: "পাঠ্য লুকান",
    mic_denied: "মাইক্রোফোন অনুমতি প্রত্যাখ্যাত",
    mic_denied_msg: "ব্রাউজারে মাইক্রোফোন অনুমতি দিন।",
    retry: "পুনরায় চেষ্টা করুন",
    use_text: "টেক্সট চ্যাট ব্যবহার করুন",
    unsupported: "এই ব্রাউজার ভয়েস রেকর্ডিং সমর্থন করে না। Chrome ব্যবহার করুন।",
  },
  mr: {
    tap: "विचारण्यासाठी टॅप करा",
    instruction: "तुमच्या भाषेत आरोग्य प्रश्न विचारा.",
    listening: "ऐकत आहे...",
    speak_clearly: "कृपया स्पष्ट बोला",
    processing: "प्रक्रिया सुरू आहे...",
    transcribing: "आवाज समजत आहे...",
    we_heard: "आम्ही ऐकले:",
    send: "पाठवा",
    record_again: "पुन्हा रेकॉर्ड करा",
    response: "सहाय्यकाचा आवाज ऐका",
    speak_again: "पुन्हा विचारा",
    go_chat: "चॅटवर जा",
    replay: "पुन्हा ऐका",
    read_text: "मजकूर वाचा",
    hide_text: "मजकूर लपवा",
    mic_denied: "मायक्रोफोनची परवानगी नाकारली",
    mic_denied_msg: "कृपया ब्राउझरमध्ये मायक्रोफोनची परवानगी द्या.",
    retry: "पुन्हा प्रयत्न करा",
    use_text: "मजकूर चॅट वापरा",
    unsupported: "हा ब्राउझर व्हॉइस रेकॉर्डिंग सपोर्ट करत नाही. Chrome वापरा.",
  }
};

export default function VoicePage() {
  const { language, setLanguage, profile, setMessages, sessionId, setSessionId } =
    useAppContext();

  const [voiceState, setVoiceState] = useState<VoiceState>("idle");
  const [timer, setTimer] = useState(0);
  const [transcription, setTranscription] = useState("");
  const [chatResponseText, setChatResponseText] = useState("");
  const [escalationLevel, setEscalationLevel] = useState<"normal" | "urgent">("normal");
  const [showTextFallback, setShowTextFallback] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [remindLater, setRemindLater] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const timerRef = useRef<number | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);

  const t = UI[language] || UI["hi"];

  // ── Recording timer tick ──────────────────────────────────────────
  useEffect(() => {
    if (voiceState === "recording") {
      setTimer(0);
      timerRef.current = window.setInterval(() => {
        setTimer((prev) => {
          if (prev >= 29) {
            stopRecording();
            return 30;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [voiceState]);

  // ── Cleanup on unmount ────────────────────────────────────────────
  useEffect(() => {
    return () => {
      if (audioElRef.current) {
        audioElRef.current.pause();
      }
      window.speechSynthesis?.cancel();
    };
  }, []);

  // ── Start Audio Recording ─────────────────────────────────────────
  const startRecording = async () => {
    audioChunksRef.current = [];
    setRemindLater(false);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setVoiceState("unsupported");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioStreamRef.current = stream;

      // Determine supported mime type
      let options = { mimeType: "audio/webm" };
      if (!MediaRecorder.isTypeSupported("audio/webm")) {
        options = { mimeType: "audio/ogg" };
      }
      if (!MediaRecorder.isTypeSupported("audio/ogg")) {
        options = { mimeType: "" }; // Let browser choose
      }

      const mediaRecorder = new MediaRecorder(stream, options);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const mimeType = mediaRecorder.mimeType || "audio/webm";
        const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
        await uploadAudio(audioBlob);
      };

      mediaRecorder.start(250); // Slice every 250ms
      setVoiceState("recording");
      setTimer(0);
    } catch (err) {
      console.error("Microphone access denied:", err);
      setVoiceState("permission_denied");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    if (audioStreamRef.current) {
      audioStreamRef.current.getTracks().forEach((track) => track.stop());
    }
  };

  const handleCancelRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    if (audioStreamRef.current) {
      audioStreamRef.current.getTracks().forEach((track) => track.stop());
    }
    audioChunksRef.current = [];
    setVoiceState("idle");
    setTimer(0);
  };

  // ── Upload Audio and Execute RAG Pipeline ────────────────────────
  const uploadAudio = async (blob: Blob) => {
    setVoiceState("processing");
    try {
      // 1. Send audio file to consult endpoint
      const response = await sendVoiceConsult(blob, language);
      setTranscription(response.transcript);
      setChatResponseText(response.plain_answer);
      setEscalationLevel(response.escalation_level);

      // 2. Save questions/replies to app session context
      const userMsg: Message = {
        id: `user-${Date.now()}`,
        role: "user",
        content: response.transcript,
      };
      const assistantMsg: Message = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: response.plain_answer,
        escalationRecommended: response.escalation_level === "urgent",
      };
      setMessages((prev) => [...prev, userMsg, assistantMsg]);

      setVoiceState("playing");
      setShowTextFallback(false);

      // 3. Spoken TTS output
      await playResponseAudio(response.plain_answer);
    } catch (error) {
      console.error("Consultation upload failed:", error);
      setVoiceState("idle");
    }
  };

  // ── Play Synthesized Audio (Sarvam AI API first, WebSpeech second) ─
  const playResponseAudio = async (text: string) => {
    try {
      if (audioElRef.current) {
        audioElRef.current.pause();
        audioElRef.current = null;
      }
      window.speechSynthesis?.cancel();

      // Request synthesized voice blob from backend
      const { synthesizeLiveVoice } = await import("../services/api");
      const audioBlob = await synthesizeLiveVoice(text, language, profile.voiceGender);

      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);
      audioElRef.current = audio;

      audio.onplay = () => setIsPlaying(true);
      audio.onended = () => setIsPlaying(false);
      audio.onerror = () => {
        fallbackSpeak(text);
      };

      audio.play();
      setIsPlaying(true);
    } catch (e) {
      console.error("Backend TTS synthesis failed, using browser fallback:", e);
      fallbackSpeak(text);
    }
  };

  const fallbackSpeak = (text: string) => {
    window.speechSynthesis?.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = LANG_BCP47[language] || "hi-IN";
    utter.rate = profile.voiceSpeed ?? 1;
    utter.volume = (profile.voiceVolume ?? 80) / 100;

    utter.onstart = () => setIsPlaying(true);
    utter.onend = () => setIsPlaying(false);
    utter.onerror = () => setIsPlaying(false);

    window.speechSynthesis?.speak(utter);
    setIsPlaying(true);
  };

  const handleTogglePlay = () => {
    if (audioElRef.current) {
      if (isPlaying) {
        audioElRef.current.pause();
        setIsPlaying(false);
      } else {
        audioElRef.current.play();
        setIsPlaying(true);
      }
    } else {
      if (isPlaying) {
        window.speechSynthesis?.pause();
        setIsPlaying(false);
      } else {
        window.speechSynthesis?.resume();
        setIsPlaying(true);
      }
    }
  };

  const handleReplay = () => {
    if (chatResponseText) {
      playResponseAudio(chatResponseText);
    }
  };

  const handleSpeakAgain = () => {
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current = null;
    }
    window.speechSynthesis?.cancel();
    setIsPlaying(false);
    setChatResponseText("");
    setTranscription("");
    setEscalationLevel("normal");
    setVoiceState("idle");
  };

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
    }, 3000);
  };

  const formatTimer = (secs: number) => {
    const min = Math.floor(secs / 60);
    const sec = secs % 60;
    return `${min.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
  };

  return (
    <section className="screen is-active" id="voice">
      <div className="voice-grid">
        <div className="voice-stage" style={{ minHeight: "calc(100vh - 150px)" }}>

          {/* ── Header ── */}
          <header className="mobile-header">
            <Link to="/chat" className="nav-item small-icon"
              style={{ display: "grid", placeItems: "center", textDecoration: "none", height: "48px", width: "48px" }}>
              ‹
            </Link>
            <strong>🎤 Voice mode</strong>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              style={{ padding: "4px 8px", borderRadius: "4px", border: "1px solid var(--line)", background: "transparent", fontWeight: "bold" }}
            >
              <option value="hi">हिंदी</option>
              <option value="ta">தமிழ்</option>
              <option value="bn">বাংলা</option>
            </select>
          </header>

          {/* ── 1. IDLE ── */}
          {voiceState === "idle" && (
            <div style={{ padding: "40px 20px", textAlign: "center" }}>
              <button
                id="voice-record-btn"
                onClick={startRecording}
                className="recording-orb"
                style={{ cursor: "pointer", border: "none" }}
                aria-label="Start recording"
              >
                <span style={{ animation: "none", background: "var(--primary)", opacity: 0.1 }} />
                <strong style={{ fontSize: "14px", color: "var(--primary)", zIndex: 1, position: "relative" }}>
                  🎤 TAP
                </strong>
              </button>
              <h2 style={{ marginTop: "24px" }}>{t.tap}</h2>
              <p style={{ color: "var(--muted)" }}>{t.instruction}</p>
              <p style={{ fontSize: "12px", color: "var(--muted)", marginTop: "8px" }}>
                Language: <strong style={{ color: "var(--primary)" }}>{LANG_LABEL[language]}</strong>
              </p>
            </div>
          )}

          {/* ── 2. RECORDING ── */}
          {voiceState === "recording" && (
            <div style={{ padding: "40px 20px", textAlign: "center" }}>
              <div className="recording-orb">
                <span />
                <strong style={{ zIndex: 1, position: "relative" }}>REC</strong>
              </div>
              <h2 style={{ marginTop: "24px" }}>{t.listening}</h2>
              <p>{t.speak_clearly}</p>
              <div className="timer">{formatTimer(timer)} / 00:30</div>
              <div className="action-row" style={{ justifyContent: "center" }}>
                <button className="danger-action" onClick={stopRecording}>⏹ Stop</button>
                <button className="secondary-action" onClick={handleCancelRecording}>Cancel</button>
              </div>
            </div>
          )}

          {/* ── 3. PROCESSING ── */}
          {voiceState === "processing" && (
            <div style={{ padding: "80px 20px", textAlign: "center" }}>
              <div style={{
                width: "48px", height: "48px",
                border: "4px solid var(--line)", borderTopColor: "var(--primary)",
                borderRadius: "50%", animation: "spin 0.8s linear infinite",
                margin: "0 auto 24px auto"
              }} />
              <h2>{t.processing}</h2>
              <p style={{ color: "var(--muted)" }}>{t.transcribing}</p>
            </div>
          )}

          {/* ── 4. PLAYING RESPONSE ── */}
          {voiceState === "playing" && (
            <div style={{ padding: "24px" }}>
              <span className="language-pill" style={{ marginBottom: "16px", display: "inline-block" }}>
                Voice Assistant · {LANG_LABEL[language]}
              </span>

              {/* Transcript box */}
              <div style={{ background: "#edf3f7", padding: "16px", borderRadius: "10px", margin: "0 0 20px 0", textAlign: "left", border: "1px solid var(--line)" }}>
                <strong style={{ fontSize: "12px", color: "var(--muted)", textTransform: "uppercase" }}>
                  {language === "hi" ? "हमने सुना (Transcript):" : language === "ta" ? "நாங்கள் கேட்டது:" : "আমরা শুনেছি:"}
                </strong>
                <p style={{ margin: "6px 0 0", fontStyle: "italic", fontSize: "16px", color: "var(--ink)", fontWeight: "600" }}>
                  "{transcription}"
                </p>
              </div>

              {/* Red Urgent Warning Banner */}
              {escalationLevel === "urgent" && (
                <div style={{
                  background: "var(--soft-red)", border: "1px solid var(--danger)",
                  color: "var(--danger)", padding: "16px", borderRadius: "10px",
                  margin: "0 0 20px 0", textAlign: "left", display: "flex", alignItems: "flex-start", gap: "12px"
                }}>
                  <span style={{ fontSize: "24px" }}>🚨</span>
                  <div>
                    <h3 style={{ margin: 0, color: "var(--danger)", fontWeight: "700" }}>
                      {language === "hi" ? "तत्काल ध्यान दें / Urgent Attention!" : language === "ta" ? "அவசர உதவி தேவை / Urgent Attention!" : "জরুরী চিকিৎসা প্রয়োজন / Urgent Attention!"}
                    </h3>
                    <p style={{ margin: "4px 0 0", fontSize: "13px", color: "var(--ink)", lineHeight: "1.4" }}>
                      {language === "hi" ? "गंभीर लक्षण पाए गए हैं। कृपया तुरंत किसी डॉक्टर या नजदीकी आपातकालीन केंद्र से संपर्क करें।" :
                       language === "ta" ? "ஆபத்தான அறிகுறிகள் கண்டறியப்பட்டுள்ளன. தயவுசெய்து உடனடியாக மருத்துவரை அணுகவும்." :
                       "বিপদের লক্ষণ দেখা গেছে। দয়া করে অবিলম্বে ডাক্তার অথবা নিকটবর্তী হাসপাতালে যান।"}
                    </p>
                  </div>
                </div>
              )}

              <h2 style={{ marginBottom: "8px" }}>Response Answer</h2>
              <p style={{ color: "var(--muted)", marginBottom: "20px" }}>{t.response}</p>

              {/* Audio Player UI */}
              <section className="audio-panel">
                <div style={{ display: "flex", alignItems: "center", gap: "4px", marginBottom: "12px" }}>
                  <span style={{
                    width: "8px", height: "8px", borderRadius: "50%",
                    background: isPlaying ? "var(--primary)" : "var(--muted)",
                    animation: isPlaying ? "pulse 1s infinite" : "none"
                  }} />
                  <span style={{ fontSize: "12px", color: "var(--muted)", fontWeight: "700" }}>
                    {isPlaying ? "Speaking..." : "Paused"}
                  </span>
                </div>

                <div className="audio-bar">
                  <button aria-label="Play or pause" onClick={handleTogglePlay}
                    style={{ background: "var(--primary)", color: "#fff" }}>
                    {isPlaying ? "⏸" : "▶"}
                  </button>
                  <div className="progress">
                    <span style={{ width: isPlaying ? "100%" : "0%", transition: "width 12s linear" }} />
                  </div>
                  <span style={{ fontSize: "12px", color: "var(--muted)" }}>
                    {isPlaying ? "●●●" : "—"}
                  </span>
                </div>

                <div className="action-row compact" style={{ marginTop: "16px" }}>
                  <button onClick={handleReplay}>🔁 {t.replay}</button>
                  <button onClick={() => setShowTextFallback(!showTextFallback)}>
                    {showTextFallback ? `👁 ${t.hide_text}` : `📄 ${t.read_text}`}
                  </button>
                </div>
              </section>

              {/* Text fallback display */}
              {showTextFallback && (
                <div style={{
                  marginTop: "16px", border: "1px solid var(--line)",
                  padding: "16px", borderRadius: "10px",
                  background: "#f8fafb", textAlign: "left"
                }}>
                  <h3 style={{ margin: "0 0 12px", fontSize: "14px", color: "var(--muted)", textTransform: "uppercase", fontWeight: "700" }}>
                    Response Text
                  </h3>
                  <p style={{ fontSize: "14px", lineHeight: "1.7", whiteSpace: "pre-line", margin: 0 }}>
                    {chatResponseText}
                  </p>
                </div>
              )}

              {/* Remind me later toggle */}
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "16px", background: "#f8fafb", padding: "12px", borderRadius: "8px", border: "1px solid var(--line)" }}>
                <input
                  type="checkbox"
                  id="remindLater"
                  checked={remindLater}
                  onChange={(e) => {
                    setRemindLater(e.target.checked);
                    if (e.target.checked) {
                      triggerToast(
                        language === "hi" ? "अनुस्मारक सेट कर दिया गया है! (Reminder saved)" :
                        language === "ta" ? "நினைவூட்டல் அமைக்கப்பட்டது! (Reminder saved)" :
                        "অনুস্মারক সেট করা হয়েছে! (Reminder saved)"
                      );
                    }
                  }}
                  style={{ width: "18px", height: "18px", cursor: "pointer" }}
                />
                <label htmlFor="remindLater" style={{ fontSize: "13px", fontWeight: "600", cursor: "pointer", color: "var(--ink)" }}>
                  {language === "hi" ? "मुझे बाद में याद दिलाएं (Remind me later)" :
                   language === "ta" ? "எனக்கு பின்னர் நினைவூட்டு (Remind me later)" :
                   "আমাকে পরে মনে করিয়ে দেবেন (Remind me later)"}
                </label>
              </div>

              <div className="action-row" style={{ justifyContent: "center", marginTop: "24px" }}>
                <button id="voice-speak-again-btn" className="primary-action" onClick={handleSpeakAgain}>
                  🎤 {t.speak_again}
                </button>
                <Link to="/chat" className="secondary-action"
                  style={{ display: "grid", placeItems: "center", textDecoration: "none", padding: "0 16px" }}>
                  💬 {t.go_chat}
                </Link>
              </div>
            </div>
          )}

          {/* ── 5. PERMISSION DENIED ── */}
          {voiceState === "permission_denied" && (
            <div style={{ padding: "24px" }}>
              <div style={{
                background: "var(--soft-red)", borderLeft: "4px solid var(--danger)",
                padding: "24px", borderRadius: "10px", marginBottom: "24px", textAlign: "left"
              }}>
                <h3 style={{ color: "var(--danger)", margin: "0 0 8px" }}>🎙️ {t.mic_denied}</h3>
                <p style={{ margin: 0, fontSize: "14px" }}>{t.mic_denied_msg}</p>
              </div>
              <div className="action-row" style={{ justifyContent: "center" }}>
                <button className="primary-action" onClick={() => setVoiceState("idle")}>{t.retry}</button>
                <Link to="/chat" className="secondary-action"
                  style={{ display: "grid", placeItems: "center", textDecoration: "none", padding: "0 16px" }}>
                  {t.use_text}
                </Link>
              </div>
            </div>
          )}

          {/* ── 6. UNSUPPORTED BROWSER ── */}
          {voiceState === "unsupported" && (
            <div style={{ padding: "24px" }}>
              <div style={{
                background: "var(--soft-yellow)", borderLeft: "4px solid var(--warning)",
                padding: "24px", borderRadius: "10px", marginBottom: "24px", textAlign: "left"
              }}>
                <h3 style={{ color: "var(--warning)", margin: "0 0 8px" }}>⚠️ Browser Not Supported</h3>
                <p style={{ margin: 0, fontSize: "14px" }}>{t.unsupported}</p>
              </div>
              <Link to="/chat" className="primary-action"
                style={{ display: "grid", placeItems: "center", textDecoration: "none", maxWidth: "240px", margin: "0 auto" }}>
                💬 {t.use_text}
              </Link>
            </div>
          )}

        </div>

        {/* ── Sidebar Panel ── */}
        <aside className="context-panel">
          <h2>Voice Pipeline</h2>
          <div className="priority-list">
            <span>
              <strong>STT:</strong> Sarvam AI saaras:v3 (Fallback: Whisper tiny / Gemini Flash)
            </span>
            <span>
              <strong>Languages:</strong> Hindi · Tamil · Bengali
            </span>
            <span>
              <strong>RAG:</strong> Haystack 2.x BM25 FAQ Pipeline
            </span>
            <span>
              <strong>TTS:</strong> Sarvam AI bulbul:v3 Speech Synthesizer
            </span>
            <span>
              <strong>Safety:</strong> Red-flag escalation checking
            </span>
          </div>

          <div style={{
            marginTop: "20px", background: "var(--soft-green)",
            borderLeft: "4px solid var(--primary)", padding: "14px", borderRadius: "8px"
          }}>
            <strong style={{ fontSize: "13px", color: "var(--primary)" }}>Current Status</strong>
            <p style={{ fontSize: "13px", margin: "6px 0 0", color: "var(--ink)" }}>
              {voiceState === "idle" && "Ready — tap the orb to speak"}
              {voiceState === "recording" && "🔴 Recording your voice..."}
              {voiceState === "processing" && "⏳ Processing with SwasthyaMitra Agents..."}
              {voiceState === "playing" && "🔊 Speaking response aloud"}
              {voiceState === "permission_denied" && "❌ Microphone access blocked"}
              {voiceState === "unsupported" && "⚠️ Browser does not support Web Audio API"}
            </p>
          </div>

          <div style={{ marginTop: "16px" }}>
            <Link to="/emergency" style={{
              display: "flex", alignItems: "center", gap: "8px",
              background: "var(--soft-red)", color: "var(--danger)",
              padding: "12px 16px", borderRadius: "8px", textDecoration: "none",
              fontWeight: "700", fontSize: "14px", border: "1px solid #f5c5c2"
            }}>
              🚨 Emergency — Call 112
            </Link>
          </div>
        </aside>
      </div>

      {/* Toast Notification */}
      {showToast && (
        <div style={{
          position: "fixed",
          bottom: "24px",
          right: "24px",
          background: "var(--primary)",
          color: "#fff",
          padding: "12px 24px",
          borderRadius: "8px",
          boxShadow: "0 4px 16px rgba(31,122,77,0.3)",
          zIndex: 2000,
          fontWeight: "bold",
          display: "flex",
          alignItems: "center",
          gap: "8px",
          animation: "slideIn 0.3s ease-out"
        }}>
          <span>✓</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Spin keyframe for processing loader */}
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes slideIn {
          from { transform: translateY(100px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
      `}</style>
    </section>
  );
}
