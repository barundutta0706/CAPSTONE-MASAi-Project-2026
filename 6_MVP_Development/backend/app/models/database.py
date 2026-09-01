import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, Boolean, ForeignKey, Text, Integer
from sqlalchemy.orm import relationship
from app.database.connection import Base


class Conversation(Base):
    """User conversation session table"""
    __tablename__ = "conversations"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False, index=True)
    language = Column(String(10), nullable=False, default="hi")  # hi, ta, bn, mr
    age_group = Column(String(20), default="adult")  # child, adult, senior
    region = Column(String(20), default="semiUrban")  # urban, semiUrban, rural

    # Relationship to messages
    messages = relationship("Message", back_populates="conversation", cascade="all, delete-orphan")

    def __repr__(self):
        return f"<Conversation(id={self.id}, language={self.language}, created={self.created_at})>"


class Message(Base):
    """Individual message in a conversation"""
    __tablename__ = "messages"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    conversation_id = Column(String(36), ForeignKey("conversations.id"), nullable=False, index=True)
    role = Column(String(20), nullable=False)  # user, assistant, system
    content = Column(Text, nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow, nullable=False, index=True)
    feedback = Column(String(20), nullable=True)  # thumbs_up, thumbs_down
    escalation_recommended = Column(Boolean, default=False, nullable=False, index=True)

    # Relationship to conversation
    conversation = relationship("Conversation", back_populates="messages")

    def __repr__(self):
        return f"<Message(id={self.id}, role={self.role}, conversation={self.conversation_id})>"


class UserProfile(Base):
    """User profile for authenticated users (Phase 3)"""
    __tablename__ = "user_profiles"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    email = Column(String(255), unique=True, nullable=True, index=True)
    hashed_password = Column(String(255), nullable=True)
    preferred_language = Column(String(10), default="hi")
    age_group = Column(String(20), default="adult")
    region = Column(String(20), default="semiUrban")
    is_active = Column(Boolean, default=True)

    def __repr__(self):
        return f"<UserProfile(id={self.id}, email={self.email})>"


class SessionFeedback(Base):
    """Feedback on conversation sessions for analytics"""
    __tablename__ = "session_feedback"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    conversation_id = Column(String(36), ForeignKey("conversations.id"), nullable=False, index=True)
    message_id = Column(String(36), ForeignKey("messages.id"), nullable=True, index=True)
    rating = Column(String(20), nullable=False)  # thumbs_up, thumbs_down, 1-5 stars
    feedback_text = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    def __repr__(self):
        return f"<SessionFeedback(id={self.id}, rating={self.rating})>"
