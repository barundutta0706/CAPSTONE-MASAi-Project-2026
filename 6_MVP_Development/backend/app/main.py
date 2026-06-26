from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import os
import sys
from dotenv import load_dotenv

# Reconfigure stdout/stderr to UTF-8 to prevent charmap encoding errors on Windows
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')
if hasattr(sys.stderr, 'reconfigure'):
    sys.stderr.reconfigure(encoding='utf-8')
from app.database.connection import engine, Base
from app.api.v1 import router_chat, router_voice, router_ocr, router_queue
from app.core.agents import SymptomUnderstandingAgent, HealthGuidanceAgent, EscalationAgent

load_dotenv()

# Initialize tables on startup (skip for startup speed / SQLite lock prevention)
# Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="SwasthyaMitra AI MVP",
    description="Backend API for SwasthyaMitra AI MVP",
    version="0.1.0"
)

# Initialize Agents
understanding_agent = SymptomUnderstandingAgent()
guidance_agent = HealthGuidanceAgent()
escalation_agent = EscalationAgent()

# Configure CORS
origins = os.getenv("CORS_ORIGINS", "http://localhost:3000,http://localhost:8000,http://localhost:3001,http://127.0.0.1:3000,http://127.0.0.1:3001").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(router_chat.router, prefix="/api/v1")
app.include_router(router_voice.router, prefix="/api/v1")
app.include_router(router_ocr.router, prefix="/api/v1")
app.include_router(router_queue.router, prefix="/api/v1")

@app.post("/api/consult")
@app.post("/api/v1/consult")
async def consult(
    audio: UploadFile = File(...),
    language: str = Form(...)
):
    """
    Core voice-first consultation endpoint.
    Accepts recorded audio file and language code, runs the agentic pipeline,
    and returns a structured JSON response.
    """
    print(f"--- Consult Request Received ---")
    print(f"Filename: {audio.filename}, Content-Type: {audio.content_type}, Language: {language}")

    # Create a temporary directory inside workspace for audio file
    temp_dir = os.path.join(os.path.dirname(__file__), "temp")
    os.makedirs(temp_dir, exist_ok=True)

    # Generate clean temp file path
    ext = os.path.splitext(audio.filename)[1] or ".webm"
    temp_file_path = os.path.join(temp_dir, f"consult_{os.getpid()}{ext}")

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

@app.get("/api/v1/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy", "version": "0.1.0"}
