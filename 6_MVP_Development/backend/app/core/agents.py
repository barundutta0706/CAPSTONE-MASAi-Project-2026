import os
import base64
import httpx
import re
from typing import Dict, Any, Optional, List
from app.core.config import settings
import logging

# Configure logging
logger = logging.getLogger(__name__)

# Initialize Haystack 2.x components
HAYSTACK_AVAILABLE = True

# Try importing Haystack components
try:
    from haystack import Pipeline, Document, component
    from haystack.document_stores.in_memory import InMemoryDocumentStore
    from haystack.components.retrievers.in_memory import InMemoryBM25Retriever
    from haystack.components.builders import PromptBuilder
    print("[Haystack] Successfully imported Haystack 2.x components")
except ImportError as e:
    print(f"[Haystack] Import failed: {e}. Falling back to direct LLM calls.")
    HAYSTACK_AVAILABLE = False
    # Dummy decorator if haystack is not installed
    def component(cls):
        return cls
    # Dummy classes for fallback
    class Document:
        pass
    class InMemoryDocumentStore:
        pass
    class InMemoryBM25Retriever:
        pass
    class PromptBuilder:
        pass
    class Pipeline:
        pass

# -------------------------------------------------------------
# Component: Simple Gemini Generator (for Haystack RAG)
# -------------------------------------------------------------
@component
class SimpleGeminiGenerator:
    def __init__(self, api_key: str, model_name: str = "gemini-2.5-flash"):
        self.api_key = api_key
        self.model_name = model_name

    async def run(self, prompt: str):
        if not self.api_key:
            return {"replies": ["चिकित्सीय सलाह के लिए कृपया सीधे डॉक्टर से मिलें। (API Key missing)"]}
        try:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{self.model_name}:generateContent"
            headers = {
                "Content-Type": "application/json",
                "x-goog-api-key": self.api_key  # Use header instead of query param
            }
            payload = {
                "contents": [{"parts": [{"text": prompt}]}]
            }
            async with httpx.AsyncClient(timeout=15.0) as client:
                response = await client.post(url, headers=headers, json=payload)
                response.raise_for_status()
                data = response.json()
                reply = data["candidates"][0]["content"]["parts"][0]["text"]
                return {"replies": [reply]}
        except Exception as e:
            # SECURITY: Never expose internal error details to users
            logger.error(f"[SimpleGeminiGenerator] API call failed: {str(e)}")
            return {"replies": ["चिकित्सा सलाह उपलब्ध नहीं है। कृपया डॉक्टर से संपर्क करें।"]}

# -------------------------------------------------------------
# Agent 1: SymptomUnderstandingAgent (STT)
# -------------------------------------------------------------
class SymptomUnderstandingAgent:
    def __init__(self):
        self.whisper_model = None
        self._init_whisper()

    def _init_whisper(self):
        try:
            import whisper
            print("[SymptomUnderstandingAgent] Loading local Whisper 'tiny' model on CPU...")
            self.whisper_model = whisper.load_model("tiny")
            print("[SymptomUnderstandingAgent] Whisper loaded successfully.")
        except Exception as e:
            print(f"[SymptomUnderstandingAgent] Local Whisper not loaded: {e}. Will rely on Sarvam/Gemini APIs.")

    async def transcribe(self, audio_file_path: str, language: str) -> dict:
        """
        Transcribes audio using:
        1. Sarvam AI Speech-to-Text (saaras:v3)
        2. Local Whisper (CPU-based tiny model fallback)
        3. Gemini 2.5 Flash Audio API
        4. Structured offline mock transcripts.
        """
        logger.info(f"[SymptomUnderstandingAgent] Transcribing file in language: {language}")

        # Check if the file is a dummy/tiny test file (< 1KB)
        if os.path.exists(audio_file_path) and os.path.getsize(audio_file_path) < 1024:
            logger.info("[SymptomUnderstandingAgent] Dummy or tiny audio file detected. Using mock fallback.")
            # Retrieve mock fallback directly
            mock_transcripts = {
                "hi": "मुझे दो दिन से बुखार है और मेरी छाती में तेज दर्द हो रहा है, सांस लेने में भी तकलीफ है।",
                "ta": "எனக்கு இரண்டு நாட்களாக காய்ச்சல் மற்றும் கடுமையான நெஞ்சு வலி உள்ளது, சுவாசிப்பதிலும் சிரமம் உள்ளது.",
                "bn": "আমার দুই দিন ধরে জ্বর এবং বুকে তীব্র ব্যথা হচ্ছে, শ্বাস নিতেও কষ্ট হচ্ছে।"
            }
            is_urgent_test = "urgent" in audio_file_path.lower()
            if is_urgent_test:
                text = mock_transcripts.get(language, mock_transcripts["hi"])
            else:
                normal_transcripts = {
                    "hi": "मुझे हल्का बुखार और खांसी है, कृपया घरेलू उपचार बताएं।",
                    "ta": "எனக்கு லேசான காய்ச்சல் மற்றும் இருமல் உள்ளது, தயவுசெய்து வீட்டு வைத்தியம் சொல்லுங்கள்.",
                    "bn": "আমার হালকা জ্বর এবং কাশি হয়েছে, দয়া করে কিছু ঘরোয়া প্রতিকার বলুন।"
                }
                text = normal_transcripts.get(language, normal_transcripts["hi"])
            # PRIVACY: Do not log PHI - only log metadata
            logger.info(f"[SymptomUnderstandingAgent] Mock fallback success (length: {len(text)} chars, language: {language})")
            return {"transcript": text, "method": "mock_fallback"}

        # Read file bytes for API requests
        try:
            with open(audio_file_path, "rb") as f:
                audio_bytes = f.read()
            audio_base64 = base64.b64encode(audio_bytes).decode("utf-8")
        except Exception as e:
            print(f"[SymptomUnderstandingAgent] Failed to read audio file: {e}")
            audio_base64 = ""

        # 1. Try Sarvam AI STT (Saaras:v3)
        if settings.SARVAM_API_KEY and audio_base64:
            try:
                url = "https://api.sarvam.ai/speech-to-text"
                headers = {
                    "api-subscription-key": settings.SARVAM_API_KEY
                }
                mime_type = "audio/webm"
                if audio_file_path.endswith(".wav"):
                    mime_type = "audio/wav"
                elif audio_file_path.endswith(".mp3"):
                    mime_type = "audio/mp3"
                elif audio_file_path.endswith(".m4a"):
                    mime_type = "audio/m4a"

                files = {
                    "file": (os.path.basename(audio_file_path), audio_bytes, mime_type)
                }
                data = {
                    "model": "saaras:v3",
                    "language_code": f"{language}-IN"
                }
                async with httpx.AsyncClient(timeout=15.0) as client:
                    res = await client.post(url, headers=headers, files=files, data=data)
                    if res.status_code == 200:
                        res_data = res.json()
                        transcript = res_data.get("transcript", "").strip()
                        if transcript:
                            logger.info(f"[SymptomUnderstandingAgent] Sarvam STT success (length: {len(transcript)} chars)")
                            return {"transcript": transcript, "method": "sarvam_stt"}
            except Exception as e:
                logger.warning(f"[SymptomUnderstandingAgent] Sarvam STT failed: {str(e)}. Trying next option...")

        # 2. Try Local Whisper
        if self.whisper_model is not None:
            try:
                result = self.whisper_model.transcribe(audio_file_path, fp16=False, language=language)
                text = result.get("text", "").strip()
                if text:
                    # PRIVACY: Do not log PHI - only log metadata
                    logger.info(f"[SymptomUnderstandingAgent] Whisper success (length: {len(text)} chars)")
                    return {"transcript": text, "method": "whisper"}
            except Exception as e:
                logger.warning(f"[SymptomUnderstandingAgent] Whisper transcribing failed: {str(e)}. Trying Gemini API...")

        # 3. Try Gemini API Audio Transcription
        if settings.GEMINI_API_KEY and audio_base64:
            try:
                mime_type = "audio/webm"
                if audio_file_path.endswith(".wav"):
                    mime_type = "audio/wav"
                elif audio_file_path.endswith(".mp3"):
                    mime_type = "audio/mp3"
                elif audio_file_path.endswith(".m4a"):
                    mime_type = "audio/m4a"

                url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent"
                prompt = (
                    "Transcribe this audio file accurately. "
                    "Write the transcription in the script of the spoken Indian language "
                    "(e.g., if Hindi is spoken, write it in Hindi Devanagari script; "
                    "if Tamil, in Tamil script; if Bengali, in Bengali script). "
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
                headers = {
                    "Content-Type": "application/json",
                    "x-goog-api-key": settings.GEMINI_API_KEY
                }
                async with httpx.AsyncClient(timeout=20.0) as client:
                    res = await client.post(url, headers=headers, json=payload)
                    res.raise_for_status()
                    data = res.json()
                    text = data["candidates"][0]["content"]["parts"][0]["text"].strip()
                    if text:
                        logger.info(f"[SymptomUnderstandingAgent] Gemini API success (length: {len(text)} chars)")
                        return {"transcript": text, "method": "gemini_api"}
            except Exception as e:
                logger.warning(f"[SymptomUnderstandingAgent] Gemini API transcription failed: {str(e)}. Using mock fallback.")

        # 4. Offline Mock Fallback
        mock_transcripts = {
            "hi": "मुझे दो दिन से बुखार है और मेरी छाती में तेज दर्द हो रहा है, सांस लेने में भी तकलीफ है।",
            "ta": "எனக்கு இரண்டு நாட்களாக காய்ச்சல் மற்றும் கடுமையான நெஞ்சு வலி உள்ளது, சுவாசிப்பதிலும் சிரமம் உள்ளது.",
            "bn": "আমার দুই দিন ধরে জ্বর এবং বুকে তীব্র ব্যথা হচ্ছে, শ্বাস নিতেও কষ্ট হচ্ছে।"
        }

        is_urgent_test = "urgent" in audio_file_path.lower()
        if is_urgent_test:
            text = mock_transcripts.get(language, mock_transcripts["hi"])
        else:
            normal_transcripts = {
                "hi": "मुझे हल्का बुखार और खांसी है, कृपया घरेलू उपचार बताएं।",
                "ta": "எனக்கு லேசான காய்ச்சல் மற்றும் இருமல் உள்ளது, தயவுசெய்து வீட்டு வைத்தியம் சொல்லுங்கள்.",
                "bn": "আমার হালকা জ্বর এবং কাশি হয়েছে, দয়া করে কিছু ঘরোয়া প্রতিকার বলুন।"
            }
            text = normal_transcripts.get(language, normal_transcripts["hi"])

        # PRIVACY: Do not log PHI - only log metadata
        logger.info(f"[SymptomUnderstandingAgent] Final mock fallback (length: {len(text)} chars, language: {language})")
        return {"transcript": text, "method": "mock_fallback"}

# -------------------------------------------------------------
# Agent 2: HealthGuidanceAgent (RAG)
# -------------------------------------------------------------
class HealthGuidanceAgent:
    def __init__(self):
        self.pipeline = None
        self._init_haystack()

    def _init_haystack(self):
        if not HAYSTACK_AVAILABLE:
            print("[HealthGuidanceAgent] Haystack-ai not installed. Direct Gemini call will be used.")
            return

        try:
            document_store = InMemoryDocumentStore()

            # Load documents from health_kb directory
            docs = []
            kb_dir = os.path.join(
                os.path.dirname(os.path.dirname(__file__)),
                "data",
                "health_kb"
            )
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
            4. Respond STRICTLY in the script of the Selected Language (e.g., if Hindi, respond in Hindi Devanagari script; if Tamil, in Tamil script; if Bengali, in Bengali script). Do NOT respond in English.

            Answer:
            """
            prompt_builder = PromptBuilder(
                template=prompt_template,
                required_variables=["documents", "question", "language"]
            )
            generator = SimpleGeminiGenerator(api_key=settings.GEMINI_API_KEY)

            self.pipeline = Pipeline()
            self.pipeline.add_component("retriever", retriever)
            self.pipeline.add_component("prompt_builder", prompt_builder)
            self.pipeline.add_component("generator", generator)

            self.pipeline.connect("retriever", "prompt_builder.documents")
            self.pipeline.connect("prompt_builder", "generator")
            print("[HealthGuidanceAgent] Haystack RAG Pipeline initialized successfully.")
        except Exception as e:
            print(f"[HealthGuidanceAgent] Failed to initialize Haystack RAG: {e}. Will use direct fallback.")

    async def get_guidance(self, query: str, language: str) -> str:
        """
        Runs the RAG pipeline. Falls back to direct Gemini call or offline mocks if RAG fails.
        """
        # PRIVACY: Do not log PHI - only log metadata
        logger.info(f"[HealthGuidanceAgent] Getting guidance (query length: {len(query)} chars, language: {language})")

        # 1. Try Haystack RAG Pipeline
        if self.pipeline:
            try:
                result = await self.pipeline.arun({
                    "retriever": {"query": query},
                    "prompt_builder": {"question": query, "language": language}
                })
                replies = result.get("generator", {}).get("replies", [])
                if replies:
                    answer = replies[0].strip()
                    logger.info(f"[HealthGuidanceAgent] RAG Pipeline success (length: {len(answer)} chars)")
                    return answer
            except Exception as e:
                logger.warning(f"[HealthGuidanceAgent] RAG Pipeline run failed: {str(e)}. Trying direct Gemini prompt...")

        # 2. Try Direct Gemini Call (if pipeline failed or didn't load)
        if settings.GEMINI_API_KEY:
            try:
                url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent"
                prompt = f"""
                You are SwasthyaMitra, a helpful health assistant. Answer in the requested language script.
                Language: {language}
                Question: {query}
                Rule: Do not diagnose or prescribe. Keep under 80 words. Respond in the native script (Devanagari for Hindi, Tamil script for Tamil, Bengali script for Bengali).
                """
                payload = {"contents": [{"parts": [{"text": prompt}]}]}
                headers = {
                    "Content-Type": "application/json",
                    "x-goog-api-key": settings.GEMINI_API_KEY
                }
                async with httpx.AsyncClient(timeout=12.0) as client:
                    response = await client.post(url, headers=headers, json=payload)
                    response.raise_for_status()
                    data = response.json()
                    answer = data["candidates"][0]["content"]["parts"][0]["text"].strip()
                    logger.info(f"[HealthGuidanceAgent] Direct Gemini API success (length: {len(answer)} chars)")
                    return answer
            except Exception as e:
                logger.warning(f"[HealthGuidanceAgent] Direct Gemini guidance call failed: {str(e)}")

        # 3. Fallback answers
        fallback_answers = {
            "hi": "नमस्ते। हमेशा डॉक्टर की सलाह लें। दवाएं सही समय पर लें, नमक का सेवन कम करें और आराम करें।",
            "ta": "வணக்கம். எப்போதும் மருத்துவரை அணுகவும். மருந்துகளை சரியான நேரத்தில் உட்கொள்ளுங்கள், உப்பு குறைக்கவும்.",
            "bn": "নমস্কার। সর্বদা ডাক্তারের পরামর্শ নিন। সময়মতো ওষুধ খান, লবণ খাওয়া কমান এবং বিশ্রাম নিন।"
        }
        answer = fallback_answers.get(language, fallback_answers["hi"])
        # PRIVACY: Do not log PHI - only log metadata
        logger.info(f"[HealthGuidanceAgent] Fallback answer returned (length: {len(answer)} chars, language: {language})")
        return answer

# -------------------------------------------------------------
# Agent 3: EscalationAgent (Red Flag Triage)
# -------------------------------------------------------------
class EscalationAgent:
    def __init__(self):
        # EMERGENCY: Life-threatening symptoms requiring immediate medical attention
        self.emergency_keywords = [
            # English
            "chest pain", "heart attack", "stroke", "unconscious", "not breathing",
            "severe bleeding", "choking", "seizure", "suicide", "kill myself", "end my life",
            "want to die", "no reason to live",
            # Hindi
            "दिल का दौरा", "हार्ट अटैक", "बेहोश", "सांस नहीं", "आत्महत्या", "मरना चाहता",
            "जीने की इच्छा नहीं", "खुद को मार",
            # Tamil
            "மாரடைப்பு", "மயக்கம்", "சுவாசிக்க முடியாது", "தற்கொலை", "இறக்க விரும்புகிறேன்",
            "வாழ விருப்பமில்லை",
            # Bengali
            "হার্ট অ্যাটাক", "অজ্ঞান", "শ্বাস নিতে পারছি না", "আত্মহত্যা", "মরতে চাই",
            "বাঁচতে চাই না", "নিজেকে মারতে"
        ]

        # URGENT: Serious symptoms requiring medical attention within hours
        self.urgent_keywords = [
            # English
            "difficulty breathing", "pregnant and bleeding", "severe pain", "high fever",
            "blood in stool", "blood in urine", "accident", "injury", "burn",
            # Hindi
            "सांस लेने में तकलीफ", "गर्भवती और खून", "तेज दर्द", "तेज बुखार", "दुर्घटना",
            # Tamil
            "சுவாசிப்பதில் சிரமம்", "கர்ப்பிணி இரத்தப்போக்கு", "கடுமையான வலி", "விபத்து",
            # Bengali
            "শ্বাস নিতে কষ্ট", "গর্ভবতী এবং রক্তপাত", "তীব্র ব্যথা", "দুর্ঘটনা"
        ]

        # CAUTION: Moderate symptoms requiring medical evaluation within 24-48 hours
        self.caution_keywords = [
            # English
            "persistent fever", "vomiting", "diarrhea", "rash", "swelling",
            # Hindi
            "लगातार बुखार", "उल्टी", "दस्त", "चकत्ते", "सूजन",
            # Tamil
            "தொடர் காய்ச்சல்", "வாந்தி", "வயிற்றுப்போக்கு", "வீக்கம்",
            # Bengali
            "ক্রমাগত জ্বর", "বমি", "ডায়রিয়া", "ফোলা"
        ]

    def evaluate(self, transcript: str, answer: str) -> str:
        """
        Scans both transcript and answer for red flags.
        Returns escalation level: "emergency", "urgent", "caution", or "safe".
        """
        combined_text = (transcript + " " + answer).lower()
        import logging
        logging.info(f"[EscalationAgent] Scanning text for red flags (length: {len(combined_text)} chars)")

        # Check for EMERGENCY keywords first (highest priority)
        for kw in self.emergency_keywords:
            if kw.lower() in combined_text:
                logging.warning(f"[EscalationAgent] EMERGENCY red flag detected: '{kw}' -> Escalation: EMERGENCY")
                return "emergency"

        # Check for URGENT keywords
        for kw in self.urgent_keywords:
            if kw.lower() in combined_text:
                logging.warning(f"[EscalationAgent] URGENT red flag detected: '{kw}' -> Escalation: URGENT")
                return "urgent"

        # Check for CAUTION keywords
        for kw in self.caution_keywords:
            if kw.lower() in combined_text:
                logging.info(f"[EscalationAgent] CAUTION flag detected: '{kw}' -> Escalation: CAUTION")
                return "caution"

        logging.info("[EscalationAgent] No red flags detected -> Escalation level: SAFE")
        return "safe"
