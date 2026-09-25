import io
import wave
import requests
import redis
from app.core.config import settings

# Initialize Redis connection gracefully (falls back silently if Redis server is offline)
redis_client = None
try:
    if settings.REDIS_URL:
        redis_client = redis.Redis.from_url(settings.REDIS_URL, socket_connect_timeout=1)
except Exception:
    pass

def get_silent_wav() -> bytes:
    """Generates a small valid 1-second silent WAV file (16kHz mono, 16-bit) in memory."""
    output = io.BytesIO()
    with wave.open(output, 'wb') as wav:
        wav.setnchannels(1)
        wav.setsampwidth(2)  # 16-bit PCM
        wav.setframerate(16000)  # 16kHz sample rate
        # Write 1 second of silent samples (16000 samples * 2 bytes = 32000 bytes)
        wav.writeframes(b'\x00' * 32000)
    return output.getvalue()

def transcribe_audio(audio_base64: str, language: str) -> dict:
    """
    Transcribes audio using Sarvam AI Saaras API if key is present;
    otherwise, falls back to localized mock transcription responses.
    """
    if settings.SARVAM_API_KEY:
        try:
            # Call Sarvam AI STT saaras:v3
            url = "https://api.sarvam.ai/speech-to-text"
            headers = {
                "api-subscription-key": settings.SARVAM_API_KEY,
                "Content-Type": "application/json"
            }
            payload = {
                "model": "saaras:v3",
                "language_code": f"{language}-IN",
                "audio": audio_base64
            }
            res = requests.post(url, json=payload, headers=headers, timeout=10)
            if res.status_code == 200:
                data = res.json()
                return {
                    "text": data.get("transcript", ""),
                    "confidence": data.get("confidence", 0.9)
                }
        except Exception:
            pass

    # Mock Fallback (Confidence < 0.85 will trigger low confidence UI state in the frontend)
    mock_transcripts = {
        "hi": "मुझे 3 दिन से बुखार है",
        "ta": "எனக்கு மூன்று நாட்களாக காய்ச்சல் உள்ளது",
        "bn": "আমার তিন দিন ধরে জ্বর আছে",
        "en": "I have had a fever for 3 days"
    }
    return {
        "text": mock_transcripts.get(language, "मुझे बुखार है"),
        "confidence": 0.82
    }

def synthesize_speech(text: str, language: str, gender: str = "female") -> bytes:
    """
    Synthesizes speech using Sarvam AI Bulbul API if key is present;
    otherwise, falls back to generating silent WAV audio bytes.
    Exposes Redis caching to minimize external API costs.
    """
    cache_key = f"tts:{language}:{gender}:{text[:60]}" # cache index based on text preview

    # 1. Try fetching from Redis cache
    if redis_client:
        try:
            cached_audio = redis_client.get(cache_key)
            if cached_audio:
                return cached_audio
        except Exception:
            pass

    wav_bytes = None

    # 2. Try calling remote API
    if settings.SARVAM_API_KEY:
        try:
            url = "https://api.sarvam.ai/text-to-speech"
            headers = {
                "api-subscription-key": settings.SARVAM_API_KEY,
                "Content-Type": "application/json"
            }

            # Map valid speakers for Bulbul:v3
            speaker_map = {
                "hi": {"female": "shruti", "male": "shubh"},
                "ta": {"female": "kavitha", "male": "gokul"},
                "bn": {"female": "rupali", "male": "kabir"},
                "mr": {"female": "shruti", "male": "shubh"},
                "en": {"female": "shruti", "male": "shubh"}
            }
            lang_speakers = speaker_map.get(language, speaker_map["hi"])
            speaker = lang_speakers.get(gender, lang_speakers["female"])

            payload = {
                "text": text,
                "target_language_code": f"{language}-IN",
                "speaker": speaker,
                "model": "bulbul:v3",
                "sample_rate": 16000,
                "enable_preprocessing": True
            }
            res = requests.post(url, json=payload, headers=headers, timeout=10)
            if res.status_code == 200:
                data = res.json()
                if "audios" in data and len(data["audios"]) > 0:
                    import base64
                    wav_bytes = base64.b64decode(data["audios"][0])
        except Exception as e:
            print(f"[voice_service] Sarvam TTS call failed: {e}")

    # 3. Fallback to Silent WAV
    if not wav_bytes:
        wav_bytes = get_silent_wav()

    # 4. Cache the resulting WAV bytes for 24 hours (86400 seconds)
    if redis_client and wav_bytes:
        try:
            redis_client.setex(cache_key, 86400, wav_bytes)
        except Exception:
            pass

    return wav_bytes
