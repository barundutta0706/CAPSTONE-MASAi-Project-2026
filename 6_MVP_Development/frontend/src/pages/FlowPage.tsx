import React, { useState } from "react";

interface FlowStep {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  sees: string;
  agentName: string;
  agentRole: string;
  services: string[];
  techDetails: string;
  color: string;
}

const FLOW_STEPS: FlowStep[] = [
  {
    id: "onboarding",
    title: "1. Welcome & Onboarding",
    subtitle: "Setting language & profile context",
    icon: "👤",
    sees: "A simple, clean welcoming screen. You select your preferred dialect/language (Hindi, Tamil, or Bengali) and choose a profile type (e.g. Adult vs. Senior, Semi-urban vs. Rural).",
    agentName: "Session Context Initialization",
    agentRole: "Locks in language preferences and persona parameters to ensure all subsequent explanations use regional phrasing, suitable text sizes, and local vocabulary depths.",
    services: ["Frontend State Management", "Localized Content Mapping"],
    techDetails: "React Client Context API stores the regional context dynamically across the browser session.",
    color: "#3b82f6",
  },
  {
    id: "symptom_input",
    title: "2. Asking Your Question",
    subtitle: "Voice, image, or text input",
    icon: "🎤",
    sees: "You tap the large microphone button and describe symptoms in your native language, or click the camera button to upload an image of a handwritten prescription.",
    agentName: "Input Capture & Routing",
    agentRole: "Collects multi-modal inputs (voice waves or image pixels) and hands them over to specialized speech and vision models.",
    services: ["Browser Web Audio API", "File Upload Handler"],
    techDetails: "Web browser records audio in WebM/WAV format or handles JPG/PNG image selection.",
    color: "#8b5cf6",
  },
  {
    id: "understanding_agent",
    title: "3. Symptom Understanding Agent",
    subtitle: "Transcribing and parsing inputs",
    icon: "🧠",
    sees: "A brief, clean loading animation. Behind the scenes, your voice is transcribed and any prescription image is translated into clear text.",
    agentName: "SymptomUnderstandingAgent",
    agentRole: "Performs Speech-to-Text transcription or OCR analysis on prescriptions. Resolves medical symbols like OD/BD/TDS into simple instructions (once/twice daily).",
    services: ["Sarvam AI Speech-to-Text (Saaras)", "Gemini 2.5 Flash Vision (OCR)"],
    techDetails: "Sends audio payload to Sarvam STT. For images, passes raw bytes directly to Gemini 2.5 Flash's multi-modal model to transcribe handwritten text.",
    color: "#06b6d4",
  },
  {
    id: "safety_scan",
    title: "4. Safety & Triage Scan",
    subtitle: "Identifying emergency red flags",
    icon: "🛡️",
    sees: "The system scans the translated symptoms for any severe warning signs that require immediate doctor visits instead of simple home monitoring.",
    agentName: "EscalationAgent",
    agentRole: "Evaluates symptoms against a list of critical clinical warning signs (severe chest pain, high fever, breathing issues, severe bleeding). Sets the safety severity state to 'urgent' or 'routine'.",
    services: ["Rule-based Keyword Scanner", "Multi-lingual Regex Classifier"],
    techDetails: "Performs real-time, low-latency parsing. If warning conditions match, overrides normal RAG guidance to display the Emergency Banner immediately.",
    color: "#ef4444",
  },
  {
    id: "health_guidance",
    title: "5. Vetted RAG Retrieval",
    subtitle: "Retrieving trusted medical guidance",
    icon: "📚",
    sees: "A structured consultation card is prepared showing safe home care remedies, common reasons for the symptoms, and guidelines on when to seek professional help.",
    agentName: "HealthGuidanceAgent",
    agentRole: "Performs Retrieval-Augmented Generation (RAG). Queries a local library of vetted health files rather than hallucinating answers from the general internet.",
    services: ["Vetted Health Guides Database", "Gemini 2.5 Flash Generative API"],
    techDetails: "Locates exact matches in the text-based local RAG index. Provides Gemini with the verified text blocks to synthesize a simple response under 80 words in the active regional script.",
    color: "#10b981",
  },
  {
    id: "output_playback",
    title: "6. Response & Playback",
    subtitle: "Voice readout and care pass PDF",
    icon: "🔊",
    sees: "A natural voice reads out the guidance card in the selected language. A 'Download Care Passport' button allows you to download a formatted SOAP summary PDF to take to your local clinic.",
    agentName: "Response Delivery System",
    agentRole: "Converts the generated native script text into natural-sounding regional speech audio, and drafts a standard medical record summary.",
    services: ["Sarvam AI Text-to-Speech (Bulbul)", "jsPDF Document Engine"],
    techDetails: "Invokes Sarvam TTS API to render high-quality regional voice streams. Generates a client-side vector PDF using jsPDF.",
    color: "#f59e0b",
  },
  {
    id: "emergency_portal",
    title: "7. Emergency & Clinic Booking",
    subtitle: "Immediate triage action",
    icon: "🚨",
    sees: "For critical symptoms, a bright red banner appears. You can tap to call Emergency (112) or book a remote digital queue ticket at the nearest hospital.",
    agentName: "Triage & Queue Manager",
    agentRole: "Integrates with hospital queues. Registers your ticket and broadcasts your patient check-in rights out loud in the clinic's local language so you aren't turned away.",
    services: ["FastAPI Queue Booking API", "Web Speech Synthesis API"],
    techDetails: "Submits clinic check-in request to backend. Uses browser TTS to speak out loud for accessibility at clinic arrival.",
    color: "#dc2626",
  },
];

interface SimulationCase {
  id: string;
  name: string;
  icon: string;
  query: string;
  language: string;
  type: "routine" | "urgent" | "ocr";
  steps: string[]; // Step IDs that this case lights up
}

const SIMULATION_CASES: SimulationCase[] = [
  {
    id: "case_fever",
    name: "Hindi Voice: Mild Fever",
    icon: "🌡️",
    query: "मुझे दो दिन से हल्का बुखार है, क्या करूँ?",
    language: "Hindi",
    type: "routine",
    steps: ["onboarding", "symptom_input", "understanding_agent", "safety_scan", "health_guidance", "output_playback"],
  },
  {
    id: "case_chest_pain",
    name: "Tamil Voice: Severe Chest Pain",
    icon: "💔",
    query: "நெஞ்சு வலி அதிகமாக இருக்கிறது, மூச்சு விட கடினமாக உள்ளது.",
    language: "Tamil",
    type: "urgent",
    steps: ["onboarding", "symptom_input", "understanding_agent", "safety_scan", "emergency_portal"],
  },
  {
    id: "case_ocr",
    name: "Prescription Upload (OCR)",
    icon: "📄",
    query: "Uploaded prescription photo: 'Tab Paracetamol 650mg TDS x 3 days'",
    language: "English / Bengali User",
    type: "ocr",
    steps: ["onboarding", "symptom_input", "understanding_agent", "safety_scan", "health_guidance", "output_playback"],
  },
];

export default function FlowPage() {
  const [selectedStep, setSelectedStep] = useState<FlowStep>(FLOW_STEPS[0]);
  const [activeSimulation, setActiveSimulation] = useState<SimulationCase | null>(null);
  const [simCurrentStepIndex, setSimCurrentStepIndex] = useState<number>(-1);
  const [simIntervalId, setSimIntervalId] = useState<any>(null);

  const handleStepClick = (step: FlowStep) => {
    // If a simulation is active, stop it
    stopSimulation();
    setSelectedStep(step);
  };

  const startSimulation = (simCase: SimulationCase) => {
    stopSimulation();
    setActiveSimulation(simCase);
    setSimCurrentStepIndex(0);

    // Auto-select the first step in the case
    const firstStep = FLOW_STEPS.find(s => s.id === simCase.steps[0]);
    if (firstStep) setSelectedStep(firstStep);

    let index = 0;
    const interval = setInterval(() => {
      index++;
      if (index < simCase.steps.length) {
        setSimCurrentStepIndex(index);
        const nextStepId = simCase.steps[index];
        const nextStep = FLOW_STEPS.find(s => s.id === nextStepId);
        if (nextStep) setSelectedStep(nextStep);
      } else {
        clearInterval(interval);
      }
    }, 1800); // 1.8 seconds per step visualization

    setSimIntervalId(interval);
  };

  const stopSimulation = () => {
    if (simIntervalId) {
      clearInterval(simIntervalId);
      setSimIntervalId(null);
    }
    setActiveSimulation(null);
    setSimCurrentStepIndex(-1);
  };

  return (
    <div className="flow-container" style={{ padding: "24px", maxWidth: "1200px", margin: "0 auto" }}>
      <header style={{ marginBottom: "28px" }}>
        <h1 style={{ color: "var(--primary)", fontSize: "28px", fontWeight: "800", margin: "0 0 6px" }}>
          🔄 Interactive App Flow & AI Agents
        </h1>
        <p style={{ color: "var(--muted)", margin: 0, fontSize: "15px" }}>
          Learn how SwasthyaMitra AI's speech-to-text, vision scanners, and triage agents coordinate behind the scenes to guide patients.
        </p>
      </header>

      {/* Simulator Section */}
      <section style={{
        background: "var(--surface)",
        border: "1px solid var(--line)",
        borderRadius: "12px",
        padding: "20px",
        marginBottom: "24px",
        boxShadow: "var(--shadow)"
      }}>
        <h2 style={{ fontSize: "18px", fontWeight: "800", marginBottom: "12px", display: "flex", alignItems: "center", gap: "8px" }}>
          <span>🚀</span> Interactive Flow Simulator
        </h2>
        <p style={{ color: "var(--muted)", fontSize: "14px", marginBottom: "16px" }}>
          Select a sample case below to watch the consultation route live through our multi-agent architecture:
        </p>

        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "20px" }}>
          {SIMULATION_CASES.map((simCase) => {
            const isRunning = activeSimulation?.id === simCase.id;
            return (
              <button
                key={simCase.id}
                onClick={() => startSimulation(simCase)}
                style={{
                  minHeight: "44px",
                  padding: "0 16px",
                  borderRadius: "8px",
                  border: isRunning ? "2px solid var(--primary)" : "1px solid var(--line)",
                  background: isRunning ? "var(--soft-green)" : "#fff",
                  color: isRunning ? "var(--primary)" : "var(--ink)",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  fontWeight: "bold",
                  cursor: "pointer",
                  transition: "all 0.2s ease"
                }}
              >
                <span>{simCase.icon}</span>
                <span>{simCase.name}</span>
              </button>
            );
          })}
          {activeSimulation && (
            <button
              onClick={stopSimulation}
              style={{
                minHeight: "44px",
                padding: "0 16px",
                borderRadius: "8px",
                border: "1px solid var(--danger)",
                background: "var(--soft-red)",
                color: "var(--danger)",
                fontWeight: "bold",
                cursor: "pointer"
              }}
            >
              ⏹️ Stop Simulation
            </button>
          )}
        </div>

        {activeSimulation && (
          <div style={{
            background: "rgba(0, 0, 0, 0.03)",
            border: "1px dashed var(--line)",
            borderRadius: "8px",
            padding: "16px",
            fontSize: "14px",
            display: "flex",
            flexDirection: "column",
            gap: "8px"
          }}>
            <div>
              <strong>Patient Query:</strong> <span style={{ fontFamily: "monospace", fontStyle: "italic", fontSize: "14px" }}>"{activeSimulation.query}"</span>
            </div>
            <div style={{ display: "flex", gap: "24px" }}>
              <div><strong>Language:</strong> {activeSimulation.language}</div>
              <div>
                <strong>Triage Result:</strong>{" "}
                <span style={{
                  padding: "2px 8px",
                  borderRadius: "4px",
                  fontSize: "12px",
                  fontWeight: "bold",
                  background: activeSimulation.type === "urgent" ? "var(--soft-red)" : "var(--soft-green)",
                  color: activeSimulation.type === "urgent" ? "var(--danger)" : "var(--success)"
                }}>
                  {activeSimulation.type.toUpperCase()}
                </span>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Main Grid: Flowchart + Detail Panel */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 420px", gap: "24px" }} className="flow-grid-layout">

        {/* Flowchart Panel */}
        <div style={{
          background: "var(--surface)",
          border: "1px solid var(--line)",
          borderRadius: "12px",
          padding: "24px",
          display: "flex",
          flexDirection: "column",
          gap: "16px",
          justifyContent: "space-between",
          boxShadow: "var(--shadow)"
        }}>
          <h2 style={{ fontSize: "18px", fontWeight: "800", margin: "0 0 10px" }}>🗺️ System Pipeline Map</h2>

          <div style={{ display: "flex", flexDirection: "column", gap: "8px", position: "relative" }}>
            {FLOW_STEPS.map((step, idx) => {
              const isSelected = selectedStep.id === step.id;

              // Simulation state styling
              let isSimActive = false;
              let isSimCompleted = false;
              if (activeSimulation) {
                const simStepIndex = activeSimulation.steps.indexOf(step.id);
                if (simStepIndex !== -1) {
                  if (simStepIndex === simCurrentStepIndex) {
                    isSimActive = true;
                  } else if (simStepIndex < simCurrentStepIndex) {
                    isSimCompleted = true;
                  }
                }
              }

              // Node color overrides
              const borderStyle = isSimActive
                ? `3px solid ${step.color}`
                : isSelected
                ? `2px solid var(--primary)`
                : `1px solid var(--line)`;

              const bgStyle = isSimActive
                ? `${step.color}15` // 15% opacity tint
                : isSelected
                ? "var(--soft-green)"
                : isSimCompleted
                ? "#f3f4f6"
                : "#fff";

              const opacity = activeSimulation && !isSimActive && !isSimCompleted ? 0.45 : 1;

              return (
                <React.Fragment key={step.id}>
                  {/* Step Card */}
                  <div
                    onClick={() => handleStepClick(step)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "16px",
                      padding: "16px",
                      borderRadius: "10px",
                      border: borderStyle,
                      background: bgStyle,
                      cursor: "pointer",
                      opacity: opacity,
                      transition: "all 0.25s ease",
                      boxShadow: isSelected || isSimActive ? "0 4px 12px rgba(0,0,0,0.06)" : "none",
                      position: "relative",
                      transform: isSimActive ? "scale(1.02)" : "none",
                      zIndex: isSimActive ? 2 : 1
                    }}
                  >
                    <div style={{
                      width: "42px",
                      height: "42px",
                      borderRadius: "50%",
                      background: step.color,
                      color: "#fff",
                      display: "grid",
                      placeItems: "center",
                      fontSize: "20px",
                      fontWeight: "bold",
                      flexShrink: 0
                    }}>
                      {step.icon}
                    </div>

                    <div style={{ flexGrow: 1 }}>
                      <div style={{ fontWeight: "800", color: isSelected ? "var(--primary)" : "var(--ink)", fontSize: "15px" }}>
                        {step.title}
                      </div>
                      <div style={{ fontSize: "13px", color: "var(--muted)", marginTop: "2px" }}>
                        {step.subtitle}
                      </div>
                    </div>

                    {isSimActive && (
                      <span style={{
                        position: "absolute",
                        right: "16px",
                        top: "16px",
                        width: "12px",
                        height: "12px",
                        borderRadius: "50%",
                        background: step.color,
                        boxShadow: `0 0 8px ${step.color}`,
                        animation: "pulse 1s infinite"
                      }} />
                    )}

                    {isSimCompleted && (
                      <span style={{ fontSize: "16px", color: "var(--success)" }}>✅</span>
                    )}
                  </div>

                  {/* Connective Arrow (except after last step) */}
                  {idx < FLOW_STEPS.length - 1 && (
                    <div style={{
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      height: "20px",
                      opacity: opacity,
                      transition: "opacity 0.2s"
                    }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="12" y1="5" x2="12" y2="19"></line>
                        <polyline points="19 12 12 19 5 12"></polyline>
                      </svg>
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Details Sidebar Card */}
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>

          <div style={{
            background: "var(--surface)",
            border: `1px solid var(--line)`,
            borderRadius: "12px",
            padding: "24px",
            boxShadow: "var(--shadow)",
            position: "sticky",
            top: "24px",
            borderLeft: `5px solid ${selectedStep.color}`
          }}>
            <header style={{ marginBottom: "18px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "6px" }}>
                <span style={{ fontSize: "24px" }}>{selectedStep.icon}</span>
                <h3 style={{ margin: 0, fontSize: "18px", fontWeight: "800" }}>{selectedStep.title}</h3>
              </div>
              <span style={{ fontSize: "13px", color: "var(--muted)", fontStyle: "italic" }}>
                {selectedStep.subtitle}
              </span>
            </header>

            <div style={{ display: "flex", flexDirection: "column", gap: "18px", fontSize: "14px" }}>
              <div>
                <strong style={{ display: "block", color: "var(--muted)", textTransform: "uppercase", fontSize: "11px", letterSpacing: "0.05em", marginBottom: "4px" }}>
                  👤 User Perspective
                </strong>
                <p style={{ margin: 0, color: "var(--ink)", lineHeight: "1.5" }}>
                  {selectedStep.sees}
                </p>
              </div>

              <div style={{
                background: "var(--soft-green)",
                border: "1px solid rgba(16, 185, 129, 0.2)",
                padding: "12px",
                borderRadius: "8px"
              }}>
                <strong style={{ display: "block", color: "var(--primary)", textTransform: "uppercase", fontSize: "11px", letterSpacing: "0.05em", marginBottom: "4px" }}>
                  🤖 AI Agent Task
                </strong>
                <div style={{ fontWeight: "800", fontSize: "13px", marginBottom: "4px", color: "var(--primary-dark)" }}>
                  {selectedStep.agentName}
                </div>
                <p style={{ margin: 0, fontSize: "13px", color: "#1e3a2f", lineHeight: "1.4" }}>
                  {selectedStep.agentRole}
                </p>
              </div>

              <div>
                <strong style={{ display: "block", color: "var(--muted)", textTransform: "uppercase", fontSize: "11px", letterSpacing: "0.05em", marginBottom: "6px" }}>
                  ⚙️ Active Services
                </strong>
                <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                  {selectedStep.services.map((srv, i) => (
                    <span key={i} style={{
                      padding: "4px 8px",
                      background: "var(--soft-blue)",
                      color: "var(--info)",
                      borderRadius: "6px",
                      fontSize: "12px",
                      fontWeight: "bold"
                    }}>
                      {srv}
                    </span>
                  ))}
                </div>
              </div>

              <div style={{
                borderTop: "1px solid var(--line)",
                paddingTop: "14px"
              }}>
                <strong style={{ display: "block", color: "var(--muted)", textTransform: "uppercase", fontSize: "11px", letterSpacing: "0.05em", marginBottom: "4px" }}>
                  💻 Technical Engine
                </strong>
                <p style={{ margin: 0, color: "var(--muted)", fontSize: "13px", fontFamily: "monospace" }}>
                  {selectedStep.techDetails}
                </p>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Responsive adjustments styles */}
      <style>{`
        @media (max-width: 900px) {
          .flow-grid-layout {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
