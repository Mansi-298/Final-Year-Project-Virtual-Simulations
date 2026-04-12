import io
import json
import os
import re
import random
from flask import Blueprint, request
from PIL import Image
import google.generativeai as genai


classify_bp = Blueprint("classify", __name__)

CATEGORY_KEYS = {"paper", "metal", "plastic", "other"}


def _simple_classification_fallback():
    """
    Simple fallback classification when AI quota is exceeded.
    Returns a random category with moderate confidence.
    """
    categories = ["paper", "metal", "plastic", "other"]
    category = random.choice(categories)
    confidence = random.uniform(0.6, 0.8)  # Moderate confidence
    return {"category": category, "confidence": confidence}


def _normalize_response(raw_text: str):
    cleaned = (raw_text or "").strip()
    cleaned = cleaned.replace("```json", "").replace("```", "").strip()

    # Gemini sometimes wraps JSON with extra text; extract first JSON object.
    if not cleaned.startswith("{"):
        match = re.search(r"\{[\s\S]*\}", cleaned)
        if match:
            cleaned = match.group(0)

    data = json.loads(cleaned)
    category = str(data.get("category", "other")).lower()
    confidence = float(data.get("confidence", 0.5))
    if category not in CATEGORY_KEYS:
        category = "other"
    confidence = max(0.0, min(1.0, confidence))
    return {"category": category, "confidence": confidence}


def _classify_with_gemini(image_obj):
    api_key = os.getenv("GEMINI_API_KEY", "")
    if not api_key:
        raise ValueError("GEMINI_API_KEY not configured")
    genai.configure(api_key=api_key)
    # Model names must match what `genai.list_models()` returns for your key.
    preferred = os.getenv("GEMINI_MODEL_CLASSIFY", "models/gemini-2.5-flash")
    model_candidates = [
        preferred,
        "models/gemini-2.5-flash",
        "models/gemini-2.0-flash",
        "models/gemini-flash-latest",
        "models/gemini-pro-latest",
    ]
    prompt = (
        "You are classifying a single waste item.\n"
        "Choose exactly ONE category key from: paper, metal, plastic, other.\n"
        "Return ONLY a JSON object with this schema:\n"
        "{\"category\":\"paper|metal|plastic|other\",\"confidence\":0.0}\n"
        "No markdown, no explanation, no extra keys."
    )
    last_error = None
    for name in model_candidates:
        try:
            model = genai.GenerativeModel(name)
            response = model.generate_content(
                [prompt, image_obj],
                generation_config={
                    "temperature": 0.0,
                    "top_p": 0.1,
                    "max_output_tokens": 128,
                },
            )
            return _normalize_response(response.text)
        except Exception as e:
            last_error = e
            continue
    raise last_error


@classify_bp.post("/classify")
def classify_image():
    if "image" not in request.files:
        return {"error": "image file required"}, 400
    file = request.files["image"]
    image_bytes = file.read()

    try:
        image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        result = _classify_with_gemini(image)
    except Exception as e:
        error_msg = str(e).lower()
        if "quota exceeded" in error_msg or "rate limit" in error_msg:
            print(f"Gemini quota exceeded, using fallback classification: {e}")
            result = _simple_classification_fallback()
        else:
            # Log actual error so misclassification isn't silent.
            print(f"/classify failed: {type(e).__name__}: {e}")
            result = {"category": "other", "confidence": 0.5}

    return result, 200
