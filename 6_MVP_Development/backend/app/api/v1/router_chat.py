from fastapi import APIRouter, Depends, HTTPException, status
# from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.models.database import Conversation, Message
from app.models.schemas import ChatRequest, ChatResponseSchema, FeedbackRequest
from app.core.safety_validator import assess_escalation, sanitize_response
from app.core.health_retriever import search_health_kb
from app.core.llm_service import call_llm
from app.middleware import sanitize_text_input
import uuid
from typing import List, Any

# Session dummy type to support FastAPI dependency injection type hint
Session = Any

router = APIRouter(prefix="/chat", tags=["chat"])

# Static hospital data for demo purposes (production: use Google Places API)
HOSPITALS_BY_CITY = {
    "pune": [
        {"name": "KEM Hospital, Pune", "phone": "020-26128000", "address": "Rasta Peth, Pune", "emergency": True},
        {"name": "Sassoon General Hospital", "phone": "020-26128000", "address": "Pune Station Area", "emergency": True},
        {"name": "Ruby Hall Clinic", "phone": "020-66455555", "address": "Wanowrie, Pune", "emergency": True},
    ],
    "mumbai": [
        {"name": "KEM Hospital, Mumbai", "phone": "022-24136051", "address": "Parel, Mumbai", "emergency": True},
        {"name": "Nair Hospital", "phone": "022-23027600", "address": "Mumbai Central", "emergency": True},
        {"name": "Tata Memorial", "phone": "022-24177000", "address": "Parel, Mumbai", "emergency": False},
    ],
    "nashik": [
        {"name": "Dr. Vasantrao Pawar Medical College", "phone": "0253-2229000", "address": "Adgaon, Nashik", "emergency": True},
        {"name": "Wockhardt Hospital Nashik", "phone": "0253-6690000", "address": "College Road, Nashik", "emergency": True},
    ],
    "default": [
        {"name": "National Emergency Services", "phone": "112", "address": "Call for nearest hospital", "emergency": True},
        {"name": "Govt. Health Helpline", "phone": "104", "address": "Free health advisory", "emergency": False},
    ]
}

@router.get("/hospitals")
def get_hospitals(city: str = "default"):
    """Returns a list of nearby hospitals for demo purposes."""
    city_key = city.lower().strip()
    hospitals = HOSPITALS_BY_CITY.get(city_key, HOSPITALS_BY_CITY["default"])
    return {"city": city_key, "hospitals": hospitals}



@router.post("/", response_model=ChatResponseSchema)
def chat_endpoint(request: ChatRequest, db: Session = Depends(get_db)):
    """
    Main chat handler: searches the local health cards KB, checks red flags,
    calls LLM (with mockup fallback), and records logs in SQLite.
    """
    # Sanitize user input
    sanitized_message = sanitize_text_input(request.message, max_length=500)

    session_id = request.session_id

    # 1. Create or retrieve Conversation Session
    if not session_id:
        conversation = Conversation(
            id=str(uuid.uuid4()),
            language=request.language,
            age_group=request.user_context.ageGroup if request.user_context else "adult",
            region=request.user_context.region if request.user_context else "semiUrban"
        )
        db.add(conversation)
        db.commit()
        db.refresh(conversation)
        session_id = conversation.id
    else:
        conversation = db.query(Conversation).filter(Conversation.id == session_id).first()
        if not conversation:
            conversation = Conversation(
                id=session_id,
                language=request.language,
                age_group=request.user_context.ageGroup if request.user_context else "adult",
                region=request.user_context.region if request.user_context else "semiUrban"
            )
            db.add(conversation)
            db.commit()

    # 2. Safety Escalation Scan
    escalation_recommended = assess_escalation(sanitized_message)

    # 3. Retrieve Health Knowledge Base Card
    kb_topic = search_health_kb(sanitized_message)

    # 4. Generate AI Advice
    profile_desc = "Adult, Semi-urban"
    if request.user_context:
        profile_desc = f"{request.user_context.ageGroup.capitalize()}, {request.user_context.region.capitalize()}"

    raw_answer = call_llm(sanitized_message, request.language, profile_desc, kb_topic)

    # 5. Sanitize with Safety Disclaimer
    sanitized_answer = sanitize_response(raw_answer, request.language)

    # 6. Save messages to DB
    user_msg = Message(
        id=str(uuid.uuid4()),
        conversation_id=session_id,
        role="user",
        content=sanitized_message,
        escalation_recommended=escalation_recommended
    )

    assistant_msg_id = str(uuid.uuid4())
    assistant_msg = Message(
        id=assistant_msg_id,
        conversation_id=session_id,
        role="assistant",
        content=sanitized_answer,
        escalation_recommended=escalation_recommended
    )

    db.add(user_msg)
    db.add(assistant_msg)
    db.commit()

    # 7. Generate Follow-ups based on language
    follow_up_map = {
        "hi": ["घर पर क्या देखभाल कर सकते हैं?", "डॉक्टर से कब मिलना चाहिए?", "गंभीर लक्षण क्या हैं?"],
        "ta": ["வீட்டில் என்ன செய்யலாம்?", "மருத்துவரை எப்போது பார்க்க வேண்டும்?", "ஆபத்தான அறிகுறிகள் என்ன?"],
        "mr": ["घरी काय काळजी घ्यावी?", "डॉक्टरकडे कधी जावे?", "गंभीर लक्षणे कोणती?"],
        "bn": ["বাড়িতে কী যত্ন নেব?", "কখন ডাক্তার দেখাব?", "গুরুতর লক্ষণ কী কী?"],
        "en": ["What home care can I do?", "When should I see a doctor?", "What are serious symptoms?"]
    }
    follow_ups = follow_up_map.get(request.language, follow_up_map["hi"])


    # 8. Build Health Card if topic was found
    health_card = None
    if kb_topic:
        lang = request.language
        health_card = {
            "title": kb_topic.get(f"title_{lang}", kb_topic.get("title_en", "")),
            "category": kb_topic.get("category", ""),
            "home_care": kb_topic.get(f"home_care_{lang}", []),
            "see_doctor": kb_topic.get(f"see_doctor_{lang}", []),
            "urgent": kb_topic.get(f"urgent_{lang}", [])
        }

    return ChatResponseSchema(
        id=assistant_msg_id,
        session_id=session_id,
        answer=sanitized_answer,
        escalation_recommended=escalation_recommended,
        follow_ups=follow_ups,
        health_card=health_card
    )

@router.post("/feedback")
def log_feedback(request: FeedbackRequest, db: Session = Depends(get_db)):
    """Updates thumbs rating of assistant responses."""
    msg = db.query(Message).filter(Message.id == request.message_id).first()
    if not msg:
        raise HTTPException(status_code=404, detail="Message not found")

    msg.feedback = request.feedback
    db.commit()
    return {"status": "success", "message_id": request.message_id, "feedback": request.feedback}

@router.get("/sessions", response_model=List[dict])
def get_conversations(db: Session = Depends(get_db)):
    """Fetches list of conversations stored in SQLite."""
    conversations = db.query(Conversation).order_by(Conversation.created_at.desc()).all()
    results = []
    for conv in conversations:
        # Get count of user questions in this conversation
        user_msg_count = db.query(Message).filter(Message.conversation_id == conv.id, Message.role == "user").count()
        results.append({
            "id": conv.id,
            "created_at": conv.created_at.isoformat(),
            "language": conv.language,
            "messages_count": user_msg_count
        })
    return results

@router.delete("/sessions/{session_id}")
def delete_conversation(session_id: str, db: Session = Depends(get_db)):
    """Removes conversation and cascade-deletes messages."""
    conv = db.query(Conversation).filter(Conversation.id == session_id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation session not found")
    db.delete(conv)
    db.commit()
    return {"status": "deleted", "session_id": session_id}
