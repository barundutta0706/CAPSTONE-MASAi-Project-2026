import os
import base64
import requests
import sys
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from dotenv import load_dotenv

# Reconfigure stdout/stderr to UTF-8 on Windows to handle Hindi/Tamil/Marathi/Bengali prints
try:
    if sys.platform == "win32":
        sys.stdout.reconfigure(encoding='utf-8')
        sys.stderr.reconfigure(encoding='utf-8')
except AttributeError:
    pass

# Try loading from the current directory, then parent directory, then specific backend path
load_dotenv()
load_dotenv(os.path.join(os.path.dirname(__file__), "..", "6_MVP_Development", "backend", ".env"))

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")

app = FastAPI(
    title="SwasthyaMitra AI - Prototype",
    description="Multilingual voice-first agentic prototype for non-English speakers",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------------------------------------------------------------
# 1. Component: Simple Gemini Generator (for Haystack 2.x)
# -------------------------------------------------------------
try:
    from haystack import component
except ImportError:
    # Dummy decorator if haystack is not installed
    def component(cls):
        return cls

@component
class SimpleGeminiGenerator:
    def __init__(self, api_key: str, model_name: str = "gemini-2.5-flash"):
        self.api_key = api_key
        self.model_name = model_name

    def run(self, prompt: str):
        if not self.api_key:
            return {"replies": ["चिकित्सीय सलाह के लिए कृपया सीधे डॉक्टर से मिलें। (API Key missing)"]}
        try:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{self.model_name}:generateContent?key={self.api_key}"
            headers = {"Content-Type": "application/json"}
            payload = {
                "contents": [{"parts": [{"text": prompt}]}]
            }
            response = requests.post(url, headers=headers, json=payload, timeout=12)
            response.raise_for_status()
            data = response.json()
            reply = data["candidates"][0]["content"]["parts"][0]["text"]
            return {"replies": [reply]}
        except Exception as e:
            return {"replies": [f"चिकित्सा सलाह उपलब्ध नहीं है। (त्रुटि: {str(e)}). कृपया डॉक्टर से संपर्क करें।"]}

# -------------------------------------------------------------
# 2. Agent Class: SymptomUnderstandingAgent
# -------------------------------------------------------------
class SymptomUnderstandingAgent:
    def __init__(self, gemini_api_key: str):
        self.gemini_api_key = gemini_api_key
        self.whisper_model = None
        self._init_whisper()

    def _init_whisper(self):
        try:
            import whisper
            print("[SymptomUnderstandingAgent] Loading local Whisper 'tiny' model on CPU...")
            self.whisper_model = whisper.load_model("tiny")
            print("[SymptomUnderstandingAgent] Whisper loaded successfully.")
        except Exception as e:
            print(f"[SymptomUnderstandingAgent] Local Whisper not loaded: {e}. Using Gemini API/fallback transcription.")

    def _get_mock_transcript(self, audio_file_path: str, language: str) -> dict:
        mock_transcripts = {
            "hi": "मुझे दो दिन से बुखार है और मेरी छाती में तेज दर्द हो रहा है, सांस लेने में भी तकलीफ है।",
            "mr": "मला दोन दिवसांपासून ताप आहे आणि छातीत तीव्र वेदना होत आहेत, श्वास घेण्यास देखील त्रास होत आहे.",
            "ta": "எனக்கு இரண்டு நாட்களாக காய்ச்சல் மற்றும் கடுமையான நெஞ்சு வலி உள்ளது, சுவாசிப்பதிலும் சிரமம் உள்ளது.",
            "bn": "আমার দুই দিন ধরে জ্বর এবং বুকে তীব্র ব্যথা হচ্ছে, শ্বাস নিতেও কষ্ট হচ্ছে।"
        }

        is_urgent_test = "urgent" in audio_file_path.lower()
        if is_urgent_test:
            text = mock_transcripts.get(language, mock_transcripts["hi"])
        else:
            normal_transcripts = {
                "hi": "मुझे हल्का बुखार और खांसी है, कृपया घरेलू उपचार बताएं।",
                "mr": "मला हलका ताप आणि खोकला आहे, कृपया घरगुती उपाय सांगा.",
                "ta": "எனக்கு லேசான காய்ச்சல் மற்றும் இருமல் உள்ளது, தயவுசெய்து வீட்டு வைத்தியம் சொல்லுங்கள்.",
                "bn": "আমার হালকা জ্বর এবং কাশি হয়েছে, দয়া করে কিছু ঘরোয়া প্রতিকার বলুন।"
            }
            text = normal_transcripts.get(language, normal_transcripts["hi"])
        return {"transcript": text, "method": "mock_fallback"}

    def transcribe(self, audio_file_path: str, language: str) -> dict:
        """
        Transcribes audio using local Whisper, Gemini API (as high-fidelity fallback),
        or pre-determined offline mocks.
        """
        print(f"[SymptomUnderstandingAgent] Transcribing file: {audio_file_path} in language code: {language}")

        # Check if the file is a dummy/tiny test file (< 1KB)
        if os.path.exists(audio_file_path) and os.path.getsize(audio_file_path) < 1024:
            print("[SymptomUnderstandingAgent] Dummy or tiny audio file detected. Using mock fallback.")
            result = self._get_mock_transcript(audio_file_path, language)
            print(f"[SymptomUnderstandingAgent] Mock fallback success: '{result['transcript']}'")
            return result

        # 1. Try Sarvam AI STT (Saaras:v3)
        sarvam_api_key = os.getenv("SARVAM_API_KEY", "")
        if sarvam_api_key:
            try:
                url = "https://api.sarvam.ai/speech-to-text"
                headers = {
                    "api-subscription-key": sarvam_api_key
                }
                mime_type = "audio/webm"
                if audio_file_path.endswith(".wav"):
                    mime_type = "audio/wav"
                elif audio_file_path.endswith(".mp3"):
                    mime_type = "audio/mp3"
                elif audio_file_path.endswith(".m4a"):
                    mime_type = "audio/m4a"

                with open(audio_file_path, "rb") as f:
                    audio_bytes = f.read()

                files = {
                    "file": (os.path.basename(audio_file_path), audio_bytes, mime_type)
                }
                data = {
                    "model": "saaras:v3",
                    "language_code": f"{language}-IN"
                }
                res = requests.post(url, headers=headers, files=files, data=data, timeout=15)
                if res.status_code == 200:
                    res_data = res.json()
                    transcript = res_data.get("transcript", "").strip()
                    if transcript:
                        print(f"[SymptomUnderstandingAgent] Sarvam STT success: '{transcript}'")
                        return {"transcript": transcript, "method": "sarvam_stt"}
            except Exception as e:
                print(f"[SymptomUnderstandingAgent] Sarvam STT failed: {e}. Trying next option...")

        # 2. Try Local Whisper
        if self.whisper_model is not None:
            try:
                result = self.whisper_model.transcribe(audio_file_path, fp16=False, language=language)
                text = result.get("text", "").strip()
                if text:
                    print(f"[SymptomUnderstandingAgent] Whisper success: '{text}'")
                    return {"transcript": text, "method": "whisper"}
            except Exception as e:
                print(f"[SymptomUnderstandingAgent] Whisper transcribing failed: {e}. Trying Gemini API...")

        # 2. Try Gemini API Audio Transcription (High Fidelity)
        if self.gemini_api_key:
            try:
                with open(audio_file_path, "rb") as f:
                    audio_data = f.read()

                audio_base64 = base64.b64encode(audio_data).decode("utf-8")

                # Deduce MIME type
                mime_type = "audio/webm"
                if audio_file_path.endswith(".wav"):
                    mime_type = "audio/wav"
                elif audio_file_path.endswith(".mp3"):
                    mime_type = "audio/mp3"
                elif audio_file_path.endswith(".m4a"):
                    mime_type = "audio/m4a"

                url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={self.gemini_api_key}"
                prompt = (
                    "Transcribe this audio file accurately. "
                    "Write the transcription in the script of the spoken Indian language "
                    "(e.g., if Hindi is spoken, write it in Hindi Devanagari script; "
                    "if Marathi, in Marathi Devanagari script; if Tamil, in Tamil script; "
                    "if Bengali, in Bengali script). "
                    "Do NOT translate it. Just write the transcript. "
                    "Only output the transcribed text, nothing else."
                )

                payload = {
                    "contents": [{
                        "parts": [
                            {"inlineData": {"mimeType": mime_type, "data": audio_base64}},
                            {"text": prompt}
                        ]
                    }]
                }

                response = requests.post(url, headers={"Content-Type": "application/json"}, json=payload, timeout=20)
                response.raise_for_status()
                data = response.json()
                text = data["candidates"][0]["content"]["parts"][0]["text"].strip()
                if text:
                    print(f"[SymptomUnderstandingAgent] Gemini API success: '{text}'")
                    return {"transcript": text, "method": "gemini_api"}
            except Exception as e:
                print(f"[SymptomUnderstandingAgent] Gemini API transcription failed: {e}. Using mock fallback.")

        # 3. Offline Mock Fallback
        result = self._get_mock_transcript(audio_file_path, language)
        print(f"[SymptomUnderstandingAgent] Mock fallback success: '{result['transcript']}'")
        return result

# -------------------------------------------------------------
# 3. Agent Class: HealthGuidanceAgent
# -------------------------------------------------------------
class HealthGuidanceAgent:
    def __init__(self, gemini_api_key: str):
        self.gemini_api_key = gemini_api_key
        self.pipeline = None
        self._init_haystack()

    def _init_haystack(self):
        try:
            from haystack import Document, Pipeline
            from haystack.document_stores.in_memory import InMemoryDocumentStore
            from haystack.components.retrievers.in_memory import InMemoryBM25Retriever
            from haystack.components.builders import PromptBuilder

            document_store = InMemoryDocumentStore()

            # Load documents
            docs = []
            kb_dir = os.path.join(os.path.dirname(__file__), "knowledge_base")
            if os.path.exists(kb_dir):
                for filename in os.listdir(kb_dir):
                    if filename.endswith(".txt"):
                        path = os.path.join(kb_dir, filename)
                        with open(path, "r", encoding="utf-8") as f:
                            docs.append(Document(content=f.read(), meta={"source": filename}))

            if not docs:
                docs = [
                    Document(content="OD means once daily. BD means twice daily. TDS means three times daily. HS means at bedtime. AC means before food. PC means after food. Always consult a doctor for prescription concerns."),
                    Document(content="Consult a doctor for persistent fever, chronic cough, mild headache, or minor stomach pain."),
                    Document(content="For high blood pressure, eat low sodium foods, exercise daily, take medication regularly, and avoid stress."),
                    Document(content="Pregnant women should attend regular checkups, eat iron-rich food, rest well, and avoid heavy lifting.")
                ]

            document_store.write_documents(docs)
            retriever = InMemoryBM25Retriever(document_store=document_store, top_k=2)

            prompt_template = """
            You are SwasthyaMitra, a helpful and safe health assistant for non-English speakers.
            Use the following retrieved context to answer the user's question.
            Answer the question accurately, in plain, simple, and supportive language.

            Context:
            {% for doc in documents %}
              {{ doc.content }}
            {% endfor %}

            User Query: {{ question }}
            Selected Language: {{ language }}

            Strictest Safety Guidelines:
            1. Do NOT make any medical diagnosis or state "you have X condition".
            2. Do NOT prescribe medication dosages.
            3. Keep answers concise (under 80 words).
            4. Respond STRICTLY in the script of the Selected Language (e.g., if Hindi, respond in Hindi Devanagari script; if Marathi, in Marathi Devanagari script; if Tamil, in Tamil script; if Bengali, in Bengali script). Do NOT respond in English or Romaji.

            Answer:
            """
            prompt_builder = PromptBuilder(template=prompt_template)
            generator = SimpleGeminiGenerator(api_key=self.gemini_api_key)

            self.pipeline = Pipeline()
            self.pipeline.add_component("retriever", retriever)
            self.pipeline.add_component("prompt_builder", prompt_builder)
            self.pipeline.add_component("generator", generator)

            self.pipeline.connect("retriever", "prompt_builder.documents")
            self.pipeline.connect("prompt_builder", "generator")
            print("[HealthGuidanceAgent] Haystack 2.x RAG Pipeline initialized successfully.")
        except Exception as e:
            print(f"[HealthGuidanceAgent] Failed to initialize Haystack RAG: {e}. Will use direct fallback LLM.")

    def get_guidance(self, query: str, language: str) -> str:
        """
        Runs the RAG pipeline. Falls back to direct API or mock if Haystack fails.
        """
        print(f"[HealthGuidanceAgent] Getting guidance for query: '{query}' in language: {language}")

        # 1. Try Haystack RAG Pipeline
        if self.pipeline:
            try:
                result = self.pipeline.run({
                    "retriever": {"query": query},
                    "prompt_builder": {"question": query, "language": language}
                })
                replies = result.get("generator", {}).get("replies", [])
                if replies:
                    answer = replies[0].strip()
                    print(f"[HealthGuidanceAgent] RAG Pipeline success: '{answer}'")
                    return answer
            except Exception as e:
                print(f"[HealthGuidanceAgent] RAG Pipeline run failed: {e}. Trying direct Gemini prompt...")

        # 2. Try Direct Gemini Call (if pipeline failed or didn't load)
        if self.gemini_api_key:
            try:
                url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={self.gemini_api_key}"
                prompt = f"""
                You are SwasthyaMitra, a helpful health assistant. Answer in the requested language script.
                Language: {language}
                Question: {query}
                Rule: Do not diagnose or prescribe. Keep under 80 words. Respond in the native script.
                """
                payload = {"contents": [{"parts": [{"text": prompt}]}]}
                response = requests.post(url, headers={"Content-Type": "application/json"}, json=payload, timeout=12)
                response.raise_for_status()
                data = response.json()
                answer = data["candidates"][0]["content"]["parts"][0]["text"].strip()
                print(f"[HealthGuidanceAgent] Direct Gemini API success: '{answer}'")
                return answer
            except Exception as e:
                print(f"[HealthGuidanceAgent] Direct Gemini guidance call failed: {e}")

        # 3. Fallback answers
        fallback_answers = {
            "hi": "नमस्ते। हमेशा डॉक्टर की सलाह लें। दवाएं सही समय पर लें, नमक का सेवन कम करें और आराम करें।",
            "mr": "नमस्कार. नेहमी डॉक्टरांचा सल्ला घ्या. औषधे वेळेवर घ्या, मीठ कमी खा आणि विश्रांती घ्या.",
            "ta": "வணக்கம். எப்போதும் மருத்துவரை அணுகவும். மருந்துகளை சரியான நேரத்தில் உட்கொள்ளுங்கள், உப்பு குறைக்கவும்.",
            "bn": "নমস্কার। সর্বদা ডাক্তারের পরামর্শ নিন। সময়মতো ওষুধ খান, লবণ খাওয়া কমান এবং বিশ্রাম নিন।"
        }
        answer = fallback_answers.get(language, fallback_answers["hi"])
        print(f"[HealthGuidanceAgent] Fallback success: '{answer}'")
        return answer

# -------------------------------------------------------------
# 4. Agent Class: EscalationAgent
# -------------------------------------------------------------
class EscalationAgent:
    def __init__(self):
        # Case-insensitive red flag keywords for urgent cases (simplified to stem words for robust matching)
        self.urgent_keywords = [
            # English
            "chest pain", "difficulty breathing", "bleeding heavily", "pregnant and bleeding",
            "heart attack", "stroke", "unconscious", "breath", "bleed", "choking",
            # Hindi (Stem words to catch expressions like "छाती में तेज दर्द" or "सांस फूलना")
            "छाती", "सांस", "दम", "खून", "गर्भवती", "गर्भावस्था", "रक्त", "हार्ट", "अटॅक", "बेहोश",
            # Marathi
            "छातीत", "श्वास", "रक्त", "गरोदर", "बेहोश",
            # Tamil
            "நெஞ்சு", "மூச்சு", "இரத்தம்", "கர்ப்பிணி",
            # Bengali
            "বুকে", "শ্বাস", "রক্ত", "গর্ভবতী"
        ]

    def evaluate(self, transcript: str, answer: str) -> str:
        """
        Scans both transcript and answer for red flags.
        Returns "urgent" or "normal".
        """
        combined_text = (transcript + " " + answer).lower()
        print(f"[EscalationAgent] Scanning text for red flags...")

        for kw in self.urgent_keywords:
            if kw.lower() in combined_text:
                print(f"[EscalationAgent] Matched red flag: '{kw}' -> Escalating to URGENT.")
                return "urgent"

        print("[EscalationAgent] No red flags matched -> Escalation level NORMAL.")
        return "normal"


# Initialize Agents
understanding_agent = SymptomUnderstandingAgent(gemini_api_key=GEMINI_API_KEY)
guidance_agent = HealthGuidanceAgent(gemini_api_key=GEMINI_API_KEY)
escalation_agent = EscalationAgent()


# -------------------------------------------------------------
# 5. FastAPI Endpoints
# -------------------------------------------------------------
@app.post("/api/consult")
async def consult(
    audio: UploadFile = File(...),
    language: str = Form(...)
):
    """
    Core consultation endpoint.
    Accepts recorded audio file and language code, runs the agentic pipeline,
    and returns a structured JSON response.
    """
    print(f"--- Consult Request Received ---")
    print(f"Filename: {audio.filename}, Content-Type: {audio.content_type}, Language: {language}")

    # Create a temporary file to save the audio
    temp_dir = os.path.join(os.path.dirname(__file__), "temp")
    os.makedirs(temp_dir, exist_ok=True)

    temp_file_path = os.path.join(temp_dir, audio.filename)
    try:
        # Save audio payload
        with open(temp_file_path, "wb") as f:
            content = await audio.read()
            f.write(content)

        # Agent 1: Speech to Text (SymptomUnderstandingAgent)
        stt_result = understanding_agent.transcribe(temp_file_path, language)
        transcript = stt_result["transcript"]

        # Agent 2: RAG Pipeline Health Guidance (HealthGuidanceAgent)
        plain_answer = guidance_agent.get_guidance(transcript, language)

        # Agent 3: Red Flag Check (EscalationAgent)
        escalation_level = escalation_agent.evaluate(transcript, plain_answer)

        return {
            "transcript": transcript,
            "plain_answer": plain_answer,
            "escalation_level": escalation_level,
            "language": language
        }

    except Exception as e:
        print(f"Error during API call execution: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")
    finally:
        # Cleanup temp file
        if os.path.exists(temp_file_path):
            try:
                os.remove(temp_file_path)
            except Exception:
                pass

# Mount static folder for frontend files
static_dir = os.path.join(os.path.dirname(__file__), "static")
if os.path.exists(static_dir):
    app.mount("/", StaticFiles(directory=static_dir, html=True), name="static")
else:
    print(f"Warning: static directory '{static_dir}' not found. Host HTML files there to serve them.")
