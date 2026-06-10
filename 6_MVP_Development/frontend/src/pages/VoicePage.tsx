import React, { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { sendLiveChat } from "../services/api";
import type { Message, LanguageCode } from "../types";

// Browser Speech API type declarations
declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition;
    webkitSpeechRecognition: typeof SpeechRecognition;
  }
}

type VoiceState =
  | "idle"
  | "recording"
  | "processing"
  | "review"
  | "playing"
  | "permission_denied"
  | "unsupported";

// Maps our language codes to BCP-47 tags for Web Speech API
const LANG_BCP47: Record<LanguageCode, string> = {
  hi: "hi-IN",
  mr: "mr-IN",
  ta: "ta-IN",
  bn: "bn-IN",
};

const LANG_LABEL: Record<LanguageCode, string> = {
  hi: "हिंदी",
  mr: "मराठी",
  ta: "தமிழ்",
  bn: "বাংলা",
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
    low_conf: "कम विश्वसनीयता — कृपया जाँचें",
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
    low_conf: "कमी विश्वसनीयता — कृपया तपासा",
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
    low_conf: "குறைந்த நம்பகத்தன்மை — சரிபார்க்கவும்",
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
    low_conf: "কম নির্ভরযোগ্যতা — যাচাই করুন",
  },
};

export default function VoicePage() {
  const { language, setLanguage, profile, setMessages, sessionId, setSessionId } =
    useAppContext();

  const [voiceState, setVoiceState] = useState<VoiceState>("idle");
  const [timer, setTimer] = useState(0);
  const [transcription, setTranscription] = useState("");
  const [confidence, setConfidence] = useState(1.0);
  const [chatResponseText, setChatResponseText] = useState("");
  const [showTextFallback, setShowTextFallback] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const timerRef = useRef<number | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const synthRef = useRef<SpeechSynthesisUtterance | null>(null);

  const t = UI[language];

  // ── Check Web Speech API support ──────────────────────────────────
  const SpeechRec =
    typeof window !== "undefined"
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  // ── Recording timer tick ──────────────────────────────────────────
  useEffect(() => {
    if (voiceState === "recording") {
      setTimer(0);
      timerRef.current = window.setInterval(() => {
        setTimer((prev) => {
          if (prev >= 29) {
            stopRecognition();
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
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [voiceState]);

  // ── Cleanup on unmount ────────────────────────────────────────────
  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
      window.speechSynthesis?.cancel();
    };
  }, []);

  const stopRecognition = useCallback(() => {
    recognitionRef.current?.stop();
  }, []);

  // ── START: Launch browser STT ────────────────────────────────────
  const handleStartRecording = () => {
    if (!SpeechRec) {
      setVoiceState("unsupported");
      return;
    }

    const recognition = new SpeechRec();
    recognition.lang = LANG_BCP47[language];
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognitionRef.current = recognition;

    recognition.onstart = () => {
      setVoiceState("recording");
      setTimer(0);
    };

    recognition.onresult = (event) => {
      const result = event.results[0][0];
      setTranscription(result.transcript.trim());
      setConfidence(result.confidence || 0.9);
      setVoiceState("review");
    };

    recognition.onerror = (event) => {
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setVoiceState("permission_denied");
      } else {
        // Network error / aborted — go back to idle with transcription fallback
        setVoiceState("idle");
      }
    };

    recognition.onend = () => {
      // If still in recording state and no result, go idle
      setVoiceState((prev) => (prev === "recording" ? "idle" : prev));
    };

    try {
      recognition.start();
    } catch {
      setVoiceState("permission_denied");
    }
  };

  const handleCancelRecording = () => {
    recognitionRef.current?.abort();
    setVoiceState("idle");
    setTimer(0);
  };

  const handleStopRecording = () => {
    stopRecognition(); // triggers onresult → "review"
  };

  // ── CONFIRM: Send transcript to backend, then TTS ────────────────
  const handleConfirmTranscript = async () => {
    setVoiceState("processing");
    try {
      const userMsg: Message = {
        id: `user-${Date.now()}`,
        role: "user",
        content: transcription,
      };
      setMessages((prev) => [...prev, userMsg]);

      const chatRes = await sendLiveChat(transcription, language, profile, sessionId);
      if (!sessionId && chatRes.session_id) {
        setSessionId(chatRes.session_id);
      }
      setChatResponseText(chatRes.answer);

      const assistantMsg: Message = {
        id: chatRes.id,
        role: "assistant",
        content: chatRes.answer,
        escalationRecommended: chatRes.escalationRecommended,
        followUps: chatRes.followUps,
      };
      setMessages((prev) => [...prev, assistantMsg]);

      // ── TTS: Use Web Speech Synthesis (always available, free) ──
      speakText(chatRes.answer);

      setVoiceState("playing");
      setShowTextFallback(false);
    } catch {
      setVoiceState("idle");
    }
  };

  // ── Web Speech Synthesis TTS ─────────────────────────────────────
  const speakText = (text: string) => {
    window.speechSynthesis?.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = LANG_BCP47[language];
    utter.rate = profile.voiceSpeed ?? 1;
    utter.volume = (profile.voiceVolume ?? 80) / 100;

    utter.onstart = () => setIsPlaying(true);
    utter.onend = () => setIsPlaying(false);
    utter.onerror = () => setIsPlaying(false);

    synthRef.current = utter;
    window.speechSynthesis?.speak(utter);
    setIsPlaying(true);
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      window.speechSynthesis?.pause();
      setIsPlaying(false);
    } else {
      window.speechSynthesis?.resume();
      setIsPlaying(true);
    }
  };

  const handleReplay = () => {
    if (chatResponseText) speakText(chatResponseText);
  };

  const handleSpeakAgain = () => {
    window.speechSynthesis?.cancel();
    setIsPlaying(false);
    setChatResponseText("");
    setTranscription("");
    setVoiceState("idle");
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
              <option value="mr">मराठी</option>
              <option value="ta">தமிழ்</option>
              <option value="bn">বাংলা</option>
            </select>
          </header>

          {/* ── 1. IDLE ── */}
          {voiceState === "idle" && (
            <div style={{ padding: "40px 20px", textAlign: "center" }}>
              <button
                id="voice-record-btn"
                onClick={handleStartRecording}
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
                <button className="danger-action" onClick={handleStopRecording}>⏹ Stop</button>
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

          {/* ── 4. REVIEW TRANSCRIPT ── */}
          {voiceState === "review" && (
            <div style={{ padding: "24px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
                <span className="state-label" style={{
                  background: confidence >= 0.85 ? "var(--soft-green)" : "var(--soft-yellow)",
                  color: confidence >= 0.85 ? "var(--success)" : "var(--warning)",
                  padding: "4px 10px", borderRadius: "999px", fontSize: "12px", fontWeight: "700"
                }}>
                  {confidence >= 0.85 ? "✓ Good quality" : `⚠ ${t.low_conf}`} · {(confidence * 100).toFixed(0)}%
                </span>
              </div>

              <h2 style={{ marginBottom: "8px" }}>Review Transcript</h2>
              <p style={{ color: "var(--muted)", marginBottom: "12px" }}>{t.we_heard}</p>

              <div style={{
                background: "#f8fafb", border: "1px solid var(--line)",
                padding: "20px", borderRadius: "12px",
                fontSize: "18px", fontWeight: "700", lineHeight: "1.5",
                margin: "0 0 20px 0", textAlign: "left"
              }}>
                "{transcription}"
              </div>

              {confidence < 0.85 && (
                <div style={{
                  background: "var(--soft-yellow)", borderLeft: "4px solid var(--warning)",
                  padding: "12px 16px", borderRadius: "8px", marginBottom: "16px"
                }}>
                  <strong style={{ color: "var(--warning)", fontSize: "13px" }}>⚠️ {t.low_conf}</strong>
                  <p style={{ margin: "4px 0 0", fontSize: "13px", color: "var(--ink)" }}>
                    Background noise may have affected accuracy. Verify or record again.
                  </p>
                </div>
              )}

              <div className="action-row" style={{ justifyContent: "center" }}>
                <button id="voice-send-btn" className="primary-action" onClick={handleConfirmTranscript}>
                  ✓ {t.send}
                </button>
                <button className="secondary-action" onClick={handleStartRecording}>
                  🔄 {t.record_again}
                </button>
              </div>
            </div>
          )}

          {/* ── 5. PLAYING RESPONSE ── */}
          {voiceState === "playing" && (
            <div style={{ padding: "24px" }}>
              <span className="language-pill" style={{ marginBottom: "16px", display: "inline-block" }}>
                Web Speech TTS · {LANG_LABEL[language]}
              </span>
              <h2 style={{ marginBottom: "8px" }}>Spoken Response</h2>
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

              {/* Text fallback */}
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

          {/* ── 6. PERMISSION DENIED ── */}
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

          {/* ── 7. UNSUPPORTED BROWSER ── */}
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
              <strong>STT:</strong> Browser Web Speech API (Chrome/Edge native, free)
            </span>
            <span>
              <strong>Languages:</strong> Hindi · Marathi · Tamil · Bengali
            </span>
            <span>
              <strong>TTS:</strong> Web Speech Synthesis (browser built-in, instant)
            </span>
            <span>
              <strong>Backend:</strong> Gemini 1.5 Flash via FastAPI
            </span>
            <span>
              <strong>Safety:</strong> Red-flag escalation before TTS plays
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
              {voiceState === "processing" && "⏳ Processing with Gemini..."}
              {voiceState === "review" && "📋 Review transcript before sending"}
              {voiceState === "playing" && "🔊 Speaking response aloud"}
              {voiceState === "permission_denied" && "❌ Microphone access blocked"}
              {voiceState === "unsupported" && "⚠️ Browser does not support Web Speech"}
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

      {/* Spin keyframe for processing loader */}
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </section>
  );
}
