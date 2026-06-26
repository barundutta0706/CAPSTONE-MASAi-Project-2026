# SwasthyaMitra AI - Functional Prototype

This is a functional prototype of **SwasthyaMitra AI**, a multilingual, voice-first health assistant built for non-English speakers.
The prototype demonstrates the core flow and multi-agent system design (STT -> RAG Guidance -> Escalation Checking).

---

## 🏗️ Multi-Agent Architecture

The prototype backend is structured around three logical agents implemented as Python classes in `main.py`:

1.  **`SymptomUnderstandingAgent`**: Handles multilingual speech-to-text.
    *   *Primary:* Open-source local Whisper (`whisper` model) on CPU.
    *   *Secondary:* Remote Gemini 1.5 Flash transcription (highly accurate and faster on CPU).
    *   *Tertiary:* Simulated offline transcribing mocks.
2.  **`HealthGuidanceAgent`**: Manages RAG (Retrieval-Augmented Generation).
    *   Indexes local health FAQ guides inside the `knowledge_base/` directory.
    *   Builds a **Haystack 2.x** pipeline connecting an `InMemoryDocumentStore` and an `InMemoryBM25Retriever` to a `SimpleGeminiGenerator` component.
    *   Enforces safety rules: no diagnostic statements, short length limit, and native language response scripts.
3.  **`EscalationAgent`**: Performs keyword triage scans (supporting English, Hindi, Marathi, Tamil, and Bengali red flags like chest pain, bleeding, etc.) on the transcript and answer.
    *   Sets `escalation_level` to `"urgent"` or `"normal"`.

---

## ⚙️ Setup Instructions

### 1. Prerequisite Installations
Ensure you have Python 3.10+ installed.

In your terminal, navigate to the `swasthyamitra_prototype` directory:
```bash
cd swasthyamitra_prototype
```

Install the dependencies:
```bash
pip install fastapi uvicorn python-multipart requests python-dotenv haystack-ai
```
*(Optional: If you want local CPU-based Whisper to load, run `pip install openai-whisper` and make sure `ffmpeg` is installed on your system PATH).*

### 2. Configure API Key
The application reads the `GEMINI_API_KEY` to run the RAG generator and transcription fallbacks.
By default, the backend checks:
*   Local environment variables.
*   The `.env` file in the current directory.
*   The `.env` file located in `../6_MVP_Development/backend/.env`.

If the key is present, the app will run active Gemini calls. If no key is configured, it falls back to high-quality local simulated/mock transcriptions and answers, so the demo will still run completely offline.

---

## 🚀 Run the Application

Start the prototype with:
```bash
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Once started, open your web browser and navigate to:
**[http://localhost:8000](http://localhost:8000)**

---

## 🧪 Testing the Flow

1.  **Language Selection:** Select your preferred language (Hindi, Marathi, Tamil, or Bengali) using the dropdown in the header.
2.  **Record Symptoms:**
    *   Tap the **Microphone** button to start recording. Speak into your mic (e.g., in Hindi: *"मुझे दो दिन से बुखार है और सांस फूल रही है"* or describe minor symptoms like *"मुझे हल्का सर्दी और जुकाम है"*).
    *   Tap the button again to stop recording.
3.  **Inspect Response:**
    *   **What we heard (Transcript):** Displays the transcribed words.
    *   **SwasthyaMitra Guidance:** Displays a short guidance answer retrieved via RAG in your selected language.
    *   **Red Urgent Banner:** If the agent detects emergency keywords (like *chest pain*, *breath*, *सांस*, *दर्द*), a prominent warning banner pulses red: **"तत्काल ध्यान दें / Urgent Attention!"** prompting you to contact emergency services.
    *   **Remind Me Later:** Check this option to trigger an animated feedback toast notification simulating habits/scheduling.
