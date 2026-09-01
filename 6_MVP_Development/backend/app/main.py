from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
import os
import sys
import uuid
from dotenv import load_dotenv

# Reconfigure stdout/stderr to UTF-8 to prevent charmap encoding errors on Windows
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')
if hasattr(sys.stderr, 'reconfigure'):
    sys.stderr.reconfigure(encoding='utf-8')

from app.database.connection import engine, Base, init_db, check_db_health
from app.api.v1 import router_chat, router_voice, router_ocr, router_queue
from app.core.agents import SymptomUnderstandingAgent, HealthGuidanceAgent, EscalationAgent
from app.middleware import (
    limiter,
    SecurityHeadersMiddleware,
    RequestLoggingMiddleware,
    validate_file_upload
)

load_dotenv()

app = FastAPI(
    title="SwasthyaMitra AI MVP",
    description="Backend API for SwasthyaMitra AI MVP - Production-Grade Healthcare AI",
    version="0.2.0"  # Updated to 0.2.0 with security features
)

# Add rate limiter to app state
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# Initialize database tables on startup
@app.on_event("startup")
async def startup_event():
    """Initialize database and agents on application startup."""
    print("Initializing database tables...")
    init_db()

    # Verify database health
    if check_db_health():
        print("✅ Database connection healthy")
    else:
        print("⚠️ Database health check failed")

    print("✅ Application startup complete")

# Initialize Agents
understanding_agent = SymptomUnderstandingAgent()
guidance_agent = HealthGuidanceAgent()
escalation_agent = EscalationAgent()

# Add Security Middleware (Phase 4: Production Security)
app.add_middleware(SecurityHeadersMiddleware)
app.add_middleware(RequestLoggingMiddleware)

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
@limiter.limit("30/minute")  # Rate limit: 30 consultations per minute
async def consult(
    request: Request,
    audio: UploadFile = File(...),
    language: str = Form(...)
):
    """
    Core voice-first consultation endpoint.
    Accepts recorded audio file and language code, runs the agentic pipeline,
    and returns a structured JSON response.
    Rate limited to 30 requests/minute.
    """
    # PRIVACY: Log request metadata only, no PHI
    import logging
    logger = logging.getLogger(__name__)

    # Validate language code
    SUPPORTED_LANGUAGES = ["hi", "ta", "bn", "mr", "en"]
    if language not in SUPPORTED_LANGUAGES:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported language code: {language}. Supported languages: {', '.join(SUPPORTED_LANGUAGES)}"
        )

    # Read audio content
    content = await audio.read()

    logger.info(f"[Consult API] Request received - Content-Type: {audio.content_type}, Language: {language}, Size: {len(content)} bytes")

    # Validate file size and type (Phase 4: Security)
    is_valid, error_msg = validate_file_upload(content, "audio", audio.content_type)
    if not is_valid:
        raise HTTPException(status_code=400, detail=error_msg)

    # Create a temporary directory inside workspace for audio file
    temp_dir = os.path.join(os.path.dirname(__file__), "temp")
    os.makedirs(temp_dir, exist_ok=True)

    # Generate unique temp file path to prevent race conditions
    ext = os.path.splitext(audio.filename)[1] or ".webm"
    temp_file_path = os.path.join(temp_dir, f"consult_{uuid.uuid4().hex}{ext}")

    try:
        # Save audio payload
        with open(temp_file_path, "wb") as f:
            f.write(content)

        # Agent 1: Speech to Text (SymptomUnderstandingAgent)
        stt_result = await understanding_agent.transcribe(temp_file_path, language)
        transcript = stt_result["transcript"]

        # Agent 2: RAG Pipeline Health Guidance (HealthGuidanceAgent)
        plain_answer = await guidance_agent.get_guidance(transcript, language)

        # Agent 3: Red Flag Check (EscalationAgent)
        escalation_level = escalation_agent.evaluate(transcript, plain_answer)

        return {
            "transcript": transcript,
            "plain_answer": plain_answer,
            "escalation_level": escalation_level,
            "language": language
        }

    except Exception as e:
        # SECURITY: Log detailed error server-side but don't expose to client
        import logging
        logging.error(f"[Consult API] Error during consultation: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail="Unable to process consultation. Please try again or contact support.")
    finally:
        # Cleanup temp file
        if os.path.exists(temp_file_path):
            try:
                os.remove(temp_file_path)
            except Exception:
                pass

@app.get("/api/v1/health")
@limiter.limit("200/minute")  # Higher limit for health checks
async def health_check(request: Request):
    """Health check endpoint with database status. Rate limited to 200 requests/minute."""
    db_healthy = check_db_health()
    return {
        "status": "healthy" if db_healthy else "degraded",
        "version": "0.2.0",
        "database": "connected" if db_healthy else "disconnected",
        "security": "enabled",  # Indicate security features are active
        "rate_limiting": "enabled"
    }
