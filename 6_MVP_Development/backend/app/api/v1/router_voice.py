from fastapi import APIRouter, HTTPException, status
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from app.core.voice_service import transcribe_audio, synthesize_speech
import io

router = APIRouter(prefix="/voice", tags=["voice"])

class TranscribeRequest(BaseModel):
    audio: str  # Base64 encoded audio string
    language: str = "hi"

class SynthesizeRequest(BaseModel):
    text: str
    language: str = "hi"
    gender: str = "female"

@router.post("/transcribe")
def transcribe_endpoint(request: TranscribeRequest):
    """
    Transcribes uploaded base64 audio string to text.
    Uses Sarvam AI Saaras:v3 if configured, else falls back to mock translation.
    """
    if not request.audio:
        raise HTTPException(status_code=400, detail="Missing audio payload")
        
    result = transcribe_audio(request.audio, request.language)
    return result

@router.post("/synthesize")
def synthesize_endpoint(request: SynthesizeRequest):
    """
    Synthesizes input text to speech.
    Returns a streamed binary WAV audio response (16kHz, mono).
    """
    if not request.text:
        raise HTTPException(status_code=400, detail="Missing text for synthesis")
        
    wav_bytes = synthesize_speech(request.text, request.language, request.gender)
    return StreamingResponse(io.BytesIO(wav_bytes), media_type="audio/wav")
