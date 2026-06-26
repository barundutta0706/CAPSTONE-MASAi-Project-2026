import uuid
from datetime import datetime
from app.database.connection import Base, MockColumn

class Conversation(Base):
    id = MockColumn("id")
    created_at = MockColumn("created_at")
    language = MockColumn("language")
    age_group = MockColumn("age_group")
    region = MockColumn("region")

    def __init__(self, id=None, language=None, age_group="adult", region="semiUrban"):
        self.id = id or str(uuid.uuid4())
        self.created_at = datetime.utcnow()
        self.language = language
        self.age_group = age_group
        self.region = region

class Message(Base):
    id = MockColumn("id")
    conversation_id = MockColumn("conversation_id")
    role = MockColumn("role")
    content = MockColumn("content")
    timestamp = MockColumn("timestamp")
    feedback = MockColumn("feedback")
    escalation_recommended = MockColumn("escalation_recommended")

    def __init__(self, id=None, conversation_id=None, role=None, content=None, escalation_recommended=False):
        self.id = id or str(uuid.uuid4())
        self.conversation_id = conversation_id
        self.role = role
        self.content = content
        self.timestamp = datetime.utcnow()
        self.feedback = None
        self.escalation_recommended = escalation_recommended
