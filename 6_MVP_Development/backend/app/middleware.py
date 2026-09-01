"""
Middleware for rate limiting and security headers.
Phase 4: Production-grade security and API protection.
"""
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from secure import Secure
from fastapi import Request, Response
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.types import ASGIApp
import time

# Initialize rate limiter
limiter = Limiter(
    key_func=get_remote_address,
    default_limits=["100/minute"],  # Global default
    storage_uri="memory://",  # Can upgrade to redis:// for distributed systems
    strategy="fixed-window"
)

# Initialize security headers (using secure 2.0.1 API)
secure_headers = Secure.with_default_headers()


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    """Add security headers to all responses."""

    def __init__(self, app: ASGIApp):
        super().__init__(app)

    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)

        # Add security headers manually
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        response.headers["Referrer-Policy"] = "no-referrer"
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        response.headers["Content-Security-Policy"] = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'"

        return response


class RequestLoggingMiddleware(BaseHTTPMiddleware):
    """Log request details for monitoring and debugging."""

    async def dispatch(self, request: Request, call_next):
        start_time = time.time()

        # Process request
        response = await call_next(request)

        # Calculate processing time
        process_time = time.time() - start_time
        response.headers["X-Process-Time"] = str(process_time)

        # Log request details (will be structured JSON in Phase 5)
        print(f"[{request.method}] {request.url.path} - Status: {response.status_code} - Time: {process_time:.4f}s")

        return response


# Rate limit configurations for different endpoints
RATE_LIMITS = {
    "health": "200/minute",           # Health check - allow frequent polling
    "chat": "100/minute",             # Text chat - standard limit
    "voice_transcribe": "50/minute",  # Voice STT - more expensive
    "voice_synthesize": "50/minute",  # Voice TTS - more expensive
    "consult": "30/minute",           # Full consultation - most expensive
    "ocr": "10/minute",               # OCR - very expensive (image processing)
    "queue": "20/minute",             # Queue booking - prevent spam
    "feedback": "50/minute",          # Feedback submission
}


def get_rate_limit(endpoint: str) -> str:
    """Get rate limit for a specific endpoint."""
    return RATE_LIMITS.get(endpoint, "100/minute")


# Input validation utilities

MAX_FILE_SIZES = {
    "audio": 5 * 1024 * 1024,    # 5 MB for audio files
    "image": 10 * 1024 * 1024,   # 10 MB for images (OCR)
}

ALLOWED_MIME_TYPES = {
    "audio": [
        "audio/webm",
        "audio/wav",
        "audio/mp3",
        "audio/mpeg",
        "audio/ogg",
        "audio/m4a",
    ],
    "image": [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/webp",
        "image/gif",
    ],
}


def validate_file_upload(file_content: bytes, file_type: str, content_type: str = None) -> tuple[bool, str]:
    """
    Validate uploaded file size and MIME type.

    Args:
        file_content: File content in bytes
        file_type: Type of file ("audio" or "image")
        content_type: MIME type from upload (optional)

    Returns:
        Tuple of (is_valid, error_message)
    """
    # Check file size
    max_size = MAX_FILE_SIZES.get(file_type, 5 * 1024 * 1024)
    if len(file_content) > max_size:
        return False, f"File too large. Maximum size: {max_size / (1024 * 1024):.1f} MB"

    # Check MIME type if provided
    if content_type:
        allowed_types = ALLOWED_MIME_TYPES.get(file_type, [])
        if content_type not in allowed_types:
            return False, f"Invalid file type. Allowed types: {', '.join(allowed_types)}"

    return True, ""


def sanitize_text_input(text: str, max_length: int = 1000) -> str:
    """
    Sanitize text input to prevent XSS and injection attacks.

    Args:
        text: Input text to sanitize
        max_length: Maximum allowed length

    Returns:
        Sanitized text
    """
    # Truncate to max length
    text = text[:max_length]

    # Remove potentially dangerous characters
    # Note: This is basic sanitization. For production, consider using a library like bleach
    dangerous_chars = ["<script", "</script", "javascript:", "onerror=", "onclick="]
    for char in dangerous_chars:
        text = text.replace(char, "")

    return text.strip()
