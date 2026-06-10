import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { getLiveSessions, deleteLiveSession } from "../services/api";

export default function HistoryPage() {
  const { messages, setMessages, language } = useAppContext();
  const [isPrivateSession, setIsPrivateSession] = useState(false);
  const [showToast, setShowToast] = useState<string | null>(null);
  const [dbSessions, setDbSessions] = useState<any[]>([]);

  // States showcase interactive toggles
  const [micStateRetries, setMicStateRetries] = useState(0);
  const [confidenceStateConfirmed, setConfidenceStateConfirmed] = useState(false);
  const [networkRetries, setNetworkRetries] = useState(0);

  const loadDbSessions = async () => {
    try {
      const data = await getLiveSessions();
      setDbSessions(data);
    } catch (err) {
      console.error("Failed to load DB sessions", err);
    }
  };

  useEffect(() => {
    loadDbSessions();
  }, []);

  const handleClearHistory = () => {
    setMessages([]);
    triggerToast(language === "hi" ? "इतिहास मिटा दिया गया!" : language === "ta" ? "வரலாறு அழிக்கப்பட்டது!" : "ইতিহাস মুছে ফেলা হয়েছে!");
  };

  const handleDeleteDbSession = async (id: string) => {
    try {
      await deleteLiveSession(id);
      loadDbSessions();
      triggerToast("Session deleted from SQLite database!");
    } catch (err) {
      console.error(err);
    }
  };

  const triggerToast = (msg: string) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 2500);
  };

  return (
    <section className="screen is-active" id="history">
      <div className="state-grid" style={{ width: "100%", display: "flex", flexDirection: "column", gap: "24px" }}>
        
        {/* Toast notification */}
        {showToast && (
          <div style={{ position: "fixed", bottom: "24px", right: "24px", background: "var(--ink)", color: "#fff", padding: "12px 24px", borderRadius: "8px", boxShadow: "var(--shadow)", zIndex: 10, fontWeight: "bold" }}>
            {showToast}
          </div>
        )}

        {/* History and Session Management Control Card */}
        <article className="card" style={{ padding: "24px" }}>
          <h2>Session Management & History</h2>
          <p style={{ color: "var(--muted)" }}>
            Review and manage conversational logs cached during your active browser session.
          </p>

          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", margin: "16px 0" }}>
            <button className="danger-action" onClick={handleClearHistory} disabled={messages.length === 0}>
              Clear Session Logs
            </button>
            <button 
              className="secondary-action" 
              onClick={() => {
                setIsPrivateSession(!isPrivateSession);
                triggerToast(
                  !isPrivateSession 
                    ? "Private Session Enabled. Logs will not be recorded." 
                    : "Standard Session Restored. Logs will be recorded."
                );
              }}
              style={{ background: isPrivateSession ? "var(--soft-green)" : "#edf3f7", border: isPrivateSession ? "1px solid var(--primary)" : "none" }}
            >
              {isPrivateSession ? "🔒 Private Session Active" : "🔓 Standard Session Mode"}
            </button>
          </div>

          <div style={{ maxHeight: "250px", overflowY: "auto", border: "1px solid var(--line)", borderRadius: "8px", background: "#f8fafb", padding: "12px" }}>
            <h3>Active Session Logs</h3>
            {messages.length === 0 ? (
              <p style={{ color: "var(--muted)", fontSize: "14px" }}>No conversation logs found for this session.</p>
            ) : (
              <div style={{ display: "grid", gap: "8px" }}>
                {messages.map((msg, index) => (
                  <div key={msg.id} style={{ display: "flex", gap: "8px", borderBottom: index < messages.length - 1 ? "1px solid var(--line)" : "none", paddingBottom: "8px", fontSize: "13px" }}>
                    <strong style={{ color: msg.role === "user" ? "var(--info)" : "var(--primary)" }}>
                      {msg.role === "user" ? "User:" : "AI:"}
                    </strong>
                    <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "80%" }}>
                      {msg.content}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ maxHeight: "250px", overflowY: "auto", border: "1px solid var(--line)", borderRadius: "8px", background: "#f8fafb", padding: "12px", marginTop: "16px" }}>
            <h3>Saved Database Conversations (SQLite)</h3>
            {dbSessions.length === 0 ? (
              <p style={{ color: "var(--muted)", fontSize: "14px" }}>No conversation records stored in backend database.</p>
            ) : (
              <div style={{ display: "grid", gap: "8px" }}>
                {dbSessions.map((session) => (
                  <div key={session.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--line)", paddingBottom: "8px", fontSize: "13px" }}>
                    <div>
                      <strong>Session:</strong> {session.id.substring(0, 8)}... <span style={{ color: "var(--muted)" }}>({session.language.toUpperCase()})</span>
                      <span style={{ display: "block", fontSize: "11px", color: "var(--muted)" }}>Created: {new Date(session.created_at).toLocaleTimeString()}</span>
                    </div>
                    <button 
                      className="danger" 
                      onClick={() => handleDeleteDbSession(session.id)}
                      style={{ minHeight: "28px", height: "28px", padding: "0 8px", fontSize: "11px", fontWeight: "bold" }}
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </article>

        {/* Interactive Prototype States Showcase */}
        <div>
          <h2 style={{ marginBottom: "16px" }}>Interactive Prototype States</h2>
          <p style={{ color: "var(--muted)", marginTop: "-12px", marginBottom: "20px" }}>
            These cards demonstrate the UX handling for different edge cases and network events as specified in the UI requirements.
          </p>

          <div className="state-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "16px" }}>
            
            {/* State 1: Mic Permission Denied */}
            <section className="state-card" style={{ padding: "20px" }}>
              <span className="state-label warning" style={{ marginBottom: "12px" }}>Voice</span>
              <h3>Mic permission denied</h3>
              <p style={{ fontSize: "14px", color: "var(--muted)" }}>
                Microphone access is blocked. Text chat remains available.
              </p>
              <div style={{ fontSize: "12px", color: "var(--muted)", margin: "8px 0" }}>
                Retries: {micStateRetries}
              </div>
              <div className="action-row compact">
                <Link to="/chat" className="primary-action" style={{ display: "grid", placeItems: "center", textDecoration: "none", height: "40px", fontSize: "13px" }}>
                  Use Text
                </Link>
                <button className="secondary-action" onClick={() => setMicStateRetries((r) => r + 1)}>
                  Retry
                </button>
              </div>
            </section>

            {/* State 2: Low transcription confidence */}
            <section className="state-card" style={{ padding: "20px" }}>
              <span className="state-label info" style={{ marginBottom: "12px" }}>Transcript</span>
              <h3>Low confidence</h3>
              <p style={{ fontSize: "14px", color: "var(--muted)" }}>
                {confidenceStateConfirmed ? "✔️ Transcription approved." : "“मेरे सिर में दर्द है”"}
              </p>
              <div style={{ fontSize: "12px", color: "var(--muted)", margin: "8px 0" }}>
                Status: {confidenceStateConfirmed ? "Confirmed" : "Awaiting review"}
              </div>
              <div className="action-row compact">
                <button 
                  className="primary-action" 
                  disabled={confidenceStateConfirmed}
                  onClick={() => {
                    setConfidenceStateConfirmed(true);
                    triggerToast("Transcription confirmed!");
                  }}
                >
                  Confirm
                </button>
                <button 
                  className="secondary-action" 
                  onClick={() => {
                    setConfidenceStateConfirmed(false);
                    triggerToast("Re-recording simulated.");
                  }}
                >
                  Record Again
                </button>
              </div>
            </section>

            {/* State 3: Network Timeout / Delay */}
            <section className="state-card" style={{ padding: "20px" }}>
              <span className="state-label danger" style={{ marginBottom: "12px" }}>Network</span>
              <h3>Response delayed</h3>
              <p style={{ fontSize: "14px", color: "var(--muted)" }}>
                Connection is slow. Retry or call emergency help if symptoms are serious.
              </p>
              <div style={{ fontSize: "12px", color: "var(--muted)", margin: "8px 0" }}>
                Timeout retries: {networkRetries}
              </div>
              <div className="action-row compact">
                <button className="primary-action" onClick={() => setNetworkRetries((r) => r + 1)}>
                  Retry
                </button>
                <Link to="/emergency" className="danger-action" style={{ display: "grid", placeItems: "center", textDecoration: "none", height: "40px", fontSize: "13px", padding: "0 16px" }}>
                  112
                </Link>
              </div>
            </section>

            {/* State 4: Empty state */}
            <section className="state-card" style={{ padding: "20px" }}>
              <span className="state-label neutral" style={{ marginBottom: "12px" }}>History</span>
              <h3>No saved conversations</h3>
              <p style={{ fontSize: "14px", color: "var(--muted)" }}>
                Start a new session to ask a health question.
              </p>
              <Link to="/chat" className="primary-action" style={{ display: "grid", placeItems: "center", textDecoration: "none", height: "40px", fontSize: "13px" }}>
                New Session
              </Link>
            </section>

          </div>
        </div>

      </div>
    </section>
  );
}
