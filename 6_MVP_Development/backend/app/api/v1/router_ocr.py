from fastapi import APIRouter, UploadFile, File, Form, HTTPException, status
from app.core.llm_service import call_llm_vision
from app.middleware import validate_file_upload
import logging

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/ocr", tags=["ocr"])

@router.post("")
async def ocr_endpoint(
    file: UploadFile = File(...),
    language: str = Form("hi")
):
    """
    POST /api/v1/ocr
    Accepts a prescription image and extracts text and local explanation in the target language.
    """
    if not file:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No prescription image file uploaded"
        )

    # Read file content for validation
    image_bytes = await file.read()

    # Validate file upload
    is_valid, error_message = validate_file_upload(image_bytes, "image", file.content_type)
    if not is_valid:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=error_message
        )

    try:
        result = call_llm_vision(image_bytes, file.content_type, language)
        return {
            "status": "success",
            "transcription": result
        }
    except Exception as e:
        logger.error(f"OCR analysis failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="OCR analysis failed. Please try again."
        )
