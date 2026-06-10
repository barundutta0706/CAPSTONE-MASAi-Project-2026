from pydantic import BaseModel, Field
from typing import List, Optional

class UserProfileSchema(BaseModel):
    ageGroup: str = "adult"
    region: str = "semiUrban"
    voiceSpeed: float = 1.0
    voiceVolume: float = 80.0
    voiceGender: str = "female"

class ChatRequest(BaseModel):
    session_id: Optional[str] = None
    message: str = Field(..., min_length=5, max_length=500)
    language: str = "hi"
    user_context: Optional[UserProfileSchema] = None

class ChatResponseSchema(BaseModel):
    id: str
    session_id: str
    answer: str
    escalation_recommended: bool
    follow_ups: List[str]
    health_card: Optional[dict] = None

class FeedbackRequest(BaseModel):
    message_id: str
    feedback: str  # "up" or "down"

class TranscriptionResponse(BaseModel):
    text: str
    confidence: float
