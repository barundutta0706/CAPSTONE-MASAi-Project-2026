from fastapi import APIRouter, UploadFile, File, Form, HTTPException, status
from app.core.llm_service import call_llm_vision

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

    # Supported mime types
    supported_types = ["image/jpeg", "image/png", "image/webp", "image/gif"]
    if file.content_type not in supported_types:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported image format: {file.content_type}. Only JPEG, PNG, WEBP, and GIF are supported."
        )

    try:
        image_bytes = await file.read()
        result = call_llm_vision(image_bytes, file.content_type, language)
        return {
            "status": "success",
            "transcription": result
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"OCR analysis failed: {str(e)}"
        )
