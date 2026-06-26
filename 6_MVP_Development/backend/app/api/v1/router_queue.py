from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel
from typing import Optional
import random
import uuid

router = APIRouter(prefix="/queue", tags=["queue"])

class QueueBookRequest(BaseModel):
    hospital_name: str
    city: str
    patient_name: Optional[str] = "Patient"
    language: str = "hi"

class QueueBookResponse(BaseModel):
    pass_id: str
    token_number: int
    queue_position: int
    estimated_wait_minutes: int
    hospital_name: str
    city: str
    patient_name: str
    rights_broadcast_text: str

@router.post("/book", response_model=QueueBookResponse)
def book_queue_token(request: QueueBookRequest):
    """
    POST /api/v1/queue/book
    Simulates remote token booking for a given hospital in a city.
    """
    if not request.hospital_name or not request.city:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Hospital name and City are required"
        )

    # Generate a random token between 12 and 80
    token_number = random.randint(12, 80)
    # Position is typically token_number - current_active (e.g. 3 to 10 people ahead)
    queue_position = random.randint(3, 10)
    # Estimate wait: roughly 10 minutes per person in line
    estimated_wait_minutes = queue_position * 12 + random.randint(-5, 5)
    if estimated_wait_minutes < 5:
        estimated_wait_minutes = 15

    # Generate a readable pass ID
    pass_id = f"SM-{random.randint(100, 999)}-{token_number:02d}"

    # Setup the localized rights message for the audio broadcast
    rights_broadcast_templates = {
        "hi": "टोकन नंबर {token}. आपका नाम {name} है। आपका स्थान कतार में {pos} नंबर पर है। इलाज आपका अधिकार है, कृपया अपनी बारी की प्रतीक्षा करें।",
        "ta": "டோக்கன் எண் {token}. உங்கள் பெயர் {name}. வரிசையில் உங்கள் இடம் {pos}. சிகிச்சை உங்கள் உரிமை, தயவுசெய்து உங்கள் முறைக்காக காத்திருக்கவும்.",
        "mr": "टोकन क्रमांक {token}. तुमचे नाव {name}. रांगेतील तुमचे स्थान {pos} आहे. उपचार हा तुमचा हक्क आहे, कृपया आपल्या बारीची प्रतीक्षा करा.",
        "bn": "টোকেন নম্বর {token}। আপনার নাম {name}। লাইনে আপনার অবস্থান {pos} নম্বর। চিকিৎসা আপনার অধিকার, অনুগ্রহ করে আপনার পালার জন্য অপেক্ষা করুন।"
    }

    raw_template = rights_broadcast_templates.get(request.language, rights_broadcast_templates["hi"])
    rights_broadcast_text = raw_template.format(token=token_number, name=request.patient_name, pos=queue_position)

    return QueueBookResponse(
        pass_id=pass_id,
        token_number=token_number,
        queue_position=queue_position,
        estimated_wait_minutes=estimated_wait_minutes,
        hospital_name=request.hospital_name,
        city=request.city,
        patient_name=request.patient_name,
        rights_broadcast_text=rights_broadcast_text
    )
