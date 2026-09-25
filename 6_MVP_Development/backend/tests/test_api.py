import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.database.connection import init_db

@pytest.fixture(scope="module", autouse=True)
def setup_db():
    init_db()

client = TestClient(app)

def test_health_check():
    """Verifies backend boot state and health endpoint."""
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["version"] == "0.2.0"

def test_chat_pipeline():
    """Tests submitting user message to chat route."""
    payload = {
        "message": "मुझे बुखार है",
        "language": "hi",
        "user_context": {
            "ageGroup": "adult",
            "region": "semiUrban",
            "voiceSpeed": 1.0,
            "voiceVolume": 80.0,
            "voiceGender": "female"
        }
    }
    response = client.post("/api/v1/chat/", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "id" in data
    assert "answer" in data
    assert "follow_ups" in data
    assert data["escalation_recommended"] is False

def test_chat_escalation():
    """Checks red-flag symptom triggers emergency flags."""
    payload = {
        "message": "मुझे छाती में दर्द हो रहा है और सांस लेने में कठिनाई है",
        "language": "hi"
    }
    response = client.post("/api/v1/chat/", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["escalation_recommended"] is True
