import os
import io
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_health():
    """Verify that backend serves index.html or runs endpoints."""
    # Test consult endpoint with simulated files
    dummy_file = io.BytesIO(b"RIFF....WAVEfmt ....data....")

    # Test normal symptom query
    response = client.post(
        "/api/consult",
        files={"audio": ("normal_symptom.wav", dummy_file, "audio/wav")},
        data={"language": "hi"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "transcript" in data
    assert "plain_answer" in data
    assert "escalation_level" in data
    assert data["escalation_level"] == "normal"
    print("Normal query test passed!")

    # Test urgent/escalated symptom query
    dummy_file_urgent = io.BytesIO(b"RIFF....WAVEfmt ....data....")
    response_urgent = client.post(
        "/api/consult",
        files={"audio": ("urgent_chest_pain.wav", dummy_file_urgent, "audio/wav")},
        data={"language": "hi"}
    )
    assert response_urgent.status_code == 200
    data_urgent = response_urgent.json()
    assert data_urgent["escalation_level"] == "urgent"
    print("Urgent query test passed!")

if __name__ == "__main__":
    test_health()
    print("All automated backend tests completed successfully!")
