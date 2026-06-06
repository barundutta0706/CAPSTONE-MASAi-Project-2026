import { useMemo, useState } from "react";
import { hospitals } from "./data/healthTopics";
import { languages, uiText } from "./data/i18n";
import { sendMockChat, transcribeMockVoice } from "./services/mockApi";
import type { LanguageCode, Message, Screen, UserProfile } from "./types";

const initialProfile: UserProfile = {
  ageGroup: "adult",
  region: "semiUrban",
  voiceSpeed: 1,
  voiceVolume: 80,
  voiceGender: "female"
};

function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [language, setLanguage] = useState<LanguageCode>("hi");
  const [profile, setProfile] = useState<UserProfile>(initialProfile);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");
  const [voiceState, setVoiceState] = useState<"idle" | "recording" | "review" | "playing">("idle");
  const [transcript, setTranscript] = useState("");
  const text = uiText[language];
  const canSend = input.trim().length >= 5 && input.trim().length <= 500;
  const latestEscalation = messages.some((message) => message.escalationRecommended);

  const sessionSummary = useMemo(() => {
    if (!messages.length) return "No messages yet";
    return `${messages.filter((message) => message.role === "user").length} question(s) this session`;
  }, [messages]);

  async function submitChat(messageText = input) {
    const trimmed = messageText.trim();
    if (trimmed.length < 5 || trimmed.length > 500) {
      setError("Question must be 5-500 characters. Image upload is excluded from this MVP.");
      return;
    }
    setError("");
    setIsSending(true);
    const userMessage: Message = { id: makeId("user"), role: "user", content: trimmed };
    setMessages((current) => [...current, userMessage]);
    setInput("");

    try {
      const response = await sendMockChat(trimmed, language, profile);
      setMessages((current) => [
        ...current,
        {
          id: makeId("assistant"),
          role: "assistant",
          content: response.answer,
          escalationRecommended: response.escalationRecommended,
          followUps: response.followUps
        }
      ]);
    } catch {
      setError("Mock API failed. Your question was preserved; try again.");
      setInput(trimmed);
    } finally {
      setIsSending(false);
      setScreen("chat");
    }
  }

  async function startVoiceFlow() {
    setVoiceState("recording");
    const result = await transcribeMockVoice(language);
    setTranscript(result.text);
    setVoiceState("review");
  }

  function submitTranscript() {
    setVoiceState("playing");
    void submitChat(transcript);
  }

  function updateMessage(id: string, patch: Partial<Message>) {
    setMessages((current) => current.map((message) => (message.id === id ? { ...message, ...patch } : message)));
  }

  return (
    <div className="app-shell">
      <aside className="side-nav" aria-label="Main navigation">
        <div className="brand">
          <span className="brand-icon" aria-hidden="true">+</span>
          <div>
            <strong>SwasthyaMitra AI</strong>
            <span>Mock React MVP</span>
          </div>
        </div>
        {(["home", "chat", "voice", "settings", "emergency", "history"] as Screen[]).map((item) => (
          <button
            key={item}
            className={screen === item ? "nav-item active" : "nav-item"}
            onClick={() => setScreen(item)}
          >
            {item[0].toUpperCase() + item.slice(1)}
          </button>
        ))}
      </aside>

      <main className="workspace">
        <header className="top-bar">
          <div>
            <p className="eyebrow">Interactive scaffold</p>
            <h1>{screen === "home" ? "Welcome" : screen[0].toUpperCase() + screen.slice(1)}</h1>
            <p>{sessionSummary}</p>
          </div>
          <div className="top-actions">
            <label>
              <span className="field-label">Language</span>
              <select value={language} onChange={(event) => setLanguage(event.target.value as LanguageCode)}>
                {Object.entries(languages).map(([code, value]) => (
                  <option key={code} value={code}>
                    {value.nativeName} ({value.label})
                  </option>
                ))}
              </select>
            </label>
            <button className="danger-button" onClick={() => setScreen("emergency")}>
              112
            </button>
          </div>
        </header>

        {screen === "home" && (
          <section className="screen-grid">
            <article className="phone-panel">
              <p className="large-greeting">{languages[language].greeting}</p>
              <h2>{text.assistant}</h2>
              <p>{text.privacy}</p>
              <div className="action-stack">
                <button className="primary-button" onClick={() => setScreen("chat")}>
                  {text.startChat}
                </button>
                <button className="secondary-button" onClick={() => setScreen("voice")}>
                  {text.useVoice}
                </button>
              </div>
            </article>
            <aside className="card">
              <h2>MVP choices locked</h2>
              <ul>
                <li>Image attachment excluded for now</li>
                <li>Mock APIs only</li>
                <li>Placeholder translations enabled</li>
                <li>Seed health KB and hospital list stubbed locally</li>
              </ul>
            </aside>
          </section>
        )}

        {screen === "chat" && (
          <section className="chat-layout">
            <div className="chat-window" aria-live="polite">
              {!messages.length && (
                <div className="empty-state">
                  <h2>Ask a health question</h2>
                  <p>Try: "I have fever for 3 days" or "difficulty breathing".</p>
                </div>
              )}
              {messages.map((message) => (
                <article key={message.id} className={`message ${message.role}`}>
                  {message.escalationRecommended && <div className="alert">See a doctor immediately. Emergency help is available.</div>}
                  {message.content.split("\n").map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                  {message.role === "assistant" && (
                    <div className="message-actions">
                      <button onClick={() => updateMessage(message.id, { copied: true })}>
                        {message.copied ? "Copied" : "Copy"}
                      </button>
                      <button onClick={() => updateMessage(message.id, { feedback: "up" })}>
                        {message.feedback === "up" ? "Helpful selected" : "Helpful"}
                      </button>
                      <button onClick={() => updateMessage(message.id, { feedback: "down" })}>
                        {message.feedback === "down" ? "Improve selected" : "Improve"}
                      </button>
                    </div>
                  )}
                  {message.followUps && (
                    <div className="chips">
                      {message.followUps.map((followUp) => (
                        <button key={followUp} onClick={() => submitChat(followUp)}>
                          {followUp}
                        </button>
                      ))}
                    </div>
                  )}
                </article>
              ))}
              {isSending && <div className="typing">SwasthyaMitra is checking safe guidance...</div>}
            </div>
            <form
              className="chat-form"
              onSubmit={(event) => {
                event.preventDefault();
                void submitChat();
              }}
            >
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder={text.askPlaceholder}
                aria-label="Health question"
              />
              <button type="button" className="secondary-button" onClick={() => setScreen("voice")}>
                Voice
              </button>
              <button type="submit" className="primary-button" disabled={isSending || !canSend}>
                {text.send}
              </button>
            </form>
            {error && <p className="form-error">{error}</p>}
            {latestEscalation && (
              <button className="wide-danger" onClick={() => setScreen("emergency")}>
                Open emergency options
              </button>
            )}
          </section>
        )}

        {screen === "voice" && (
          <section className="screen-grid">
            <article className="voice-panel">
              <div className={`record-orb ${voiceState}`}>{voiceState === "idle" ? "Ready" : voiceState}</div>
              <h2>Voice mode</h2>
              <p>Mock microphone flow: record, review transcript, then send to chat.</p>
              {voiceState === "review" && (
                <div className="transcript-box">
                  <span>Low confidence transcript</span>
                  <strong>{transcript}</strong>
                </div>
              )}
              <div className="action-row">
                <button className="primary-button" onClick={startVoiceFlow}>
                  {text.record}
                </button>
                <button className="secondary-button" disabled={voiceState !== "review"} onClick={submitTranscript}>
                  {text.confirmTranscript}
                </button>
              </div>
            </article>
            <aside className="card">
              <h2>Permission fallback</h2>
              <p>If microphone access is denied, users stay in text chat with the same safety and emergency controls.</p>
              <button className="secondary-button" onClick={() => setScreen("chat")}>Use text instead</button>
            </aside>
          </section>
        )}

        {screen === "settings" && (
          <section className="settings-grid">
            <label className="card">
              <span className="field-label">Age group</span>
              <select value={profile.ageGroup} onChange={(event) => setProfile({ ...profile, ageGroup: event.target.value as UserProfile["ageGroup"] })}>
                <option value="child">Child</option>
                <option value="adult">Adult</option>
                <option value="senior">Senior</option>
              </select>
            </label>
            <label className="card">
              <span className="field-label">Region</span>
              <select value={profile.region} onChange={(event) => setProfile({ ...profile, region: event.target.value as UserProfile["region"] })}>
                <option value="urban">Urban</option>
                <option value="semiUrban">Semi-urban</option>
                <option value="rural">Rural</option>
              </select>
            </label>
            <label className="card">
              <span className="field-label">Voice speed</span>
              <input
                type="range"
                min="0.8"
                max="2"
                step="0.1"
                value={profile.voiceSpeed}
                onChange={(event) => setProfile({ ...profile, voiceSpeed: Number(event.target.value) })}
              />
            </label>
          </section>
        )}

        {screen === "emergency" && (
          <section className="emergency-panel">
            <h2>Need immediate help?</h2>
            <a className="call-button" href="tel:112">Call 112</a>
            <p>Location is mocked. If location permission is denied, call 112 or visit the nearest known care center.</p>
            <div className="hospital-list">
              {hospitals.map((hospital) => (
                <div key={hospital.name}>
                  <strong>{hospital.name}</strong>
                  <span>{hospital.distance} - {hospital.type}</span>
                </div>
              ))}
            </div>
            <button className="secondary-button" disabled>Video consult coming soon</button>
          </section>
        )}

        {screen === "history" && (
          <section className="screen-grid">
            <article className="card">
              <h2>Session privacy</h2>
              <p>History is local-only in this mock scaffold. Server history and deletion APIs come later.</p>
              <button className="primary-button" onClick={() => setMessages([])}>
                {text.newSession}
              </button>
            </article>
            <article className="card">
              <h2>Saved conversations</h2>
              <p>{messages.length ? sessionSummary : "No saved conversations yet."}</p>
            </article>
          </section>
        )}
      </main>
    </div>
  );
}
