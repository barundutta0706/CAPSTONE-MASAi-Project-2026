#!/usr/bin/env python
"""Test database connection and persistence."""
import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.dirname(__file__))

from app.database.connection import init_db, check_db_health, SessionLocal
from app.models.database import Conversation, Message

def test_database_persistence():
    """Test that database persists data correctly."""
    print("=" * 60)
    print("SwasthyaMitra AI - Database Persistence Test")
    print("=" * 60)

    # Initialize database
    print("\n1. Initializing database...")
    init_db()
    print("✅ Database initialized")

    # Check health
    print("\n2. Checking database health...")
    if check_db_health():
        print("✅ Database connection healthy")
    else:
        print("❌ Database health check failed")
        return False

    # Create a test session
    print("\n3. Creating test conversation...")
    db = SessionLocal()
    try:
        conversation = Conversation(
            language="hi",
            age_group="adult",
            region="urban"
        )
        db.add(conversation)
        db.commit()
        db.refresh(conversation)
        print(f"✅ Created conversation: {conversation.id}")

        # Add a test message
        print("\n4. Adding test message...")
        message = Message(
            conversation_id=conversation.id,
            role="user",
            content="मुझे बुखार है (I have fever)",
            escalation_recommended=False
        )
        db.add(message)
        db.commit()
        db.refresh(message)
        print(f"✅ Created message: {message.id}")

        # Query back the data
        print("\n5. Querying data back...")
        conversations = db.query(Conversation).all()
        print(f"✅ Found {len(conversations)} conversation(s)")

        messages = db.query(Message).all()
        print(f"✅ Found {len(messages)} message(s)")

        # Display the data
        print("\n6. Data verification:")
        for conv in conversations:
            print(f"   - Conversation {conv.id}: {conv.language}, created at {conv.created_at}")
            conv_messages = db.query(Message).filter(Message.conversation_id == conv.id).all()
            for msg in conv_messages:
                print(f"     └─ Message: {msg.role} - {msg.content[:50]}...")

        print("\n" + "=" * 60)
        print("✅ DATABASE PERSISTENCE TEST PASSED")
        print("=" * 60)
        return True

    except Exception as e:
        print(f"\n❌ Error: {e}")
        import traceback
        traceback.print_exc()
        return False
    finally:
        db.close()


if __name__ == "__main__":
    success = test_database_persistence()
    sys.exit(0 if success else 1)
