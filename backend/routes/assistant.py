import os
from flask import Blueprint, request
import google.generativeai as genai


assistant_bp = Blueprint("assistant", __name__)


@assistant_bp.post("/assistant")
def assistant():
    data = request.get_json(silent=True) or {}
    query = (data.get("query") or "").strip()
    category = (data.get("category") or "other").lower()
    if not query:
        return {"error": "query is required"}, 400

    api_key = os.getenv("GEMINI_API_KEY", "")
    if not api_key:
        return {"response": "Gemini API key missing. Please set GEMINI_API_KEY in backend environment."}, 200

    genai.configure(api_key=api_key)
    # Model names must match what `genai.list_models()` returns for your key.
    preferred = os.getenv("GEMINI_MODEL_ASSISTANT", "models/gemini-2.5-flash")
    model_candidates = [
        preferred,
        "models/gemini-2.5-flash",
        "models/gemini-2.0-flash",
        "models/gemini-flash-latest",
        "models/gemini-pro-latest",
    ]
    prompt = (
        "You are EcoBin assistant. Give concise recycling and upcycling guidance.\n"
        f"Detected category: {category}\n"
        f"User query: {query}\n"
        "Respond in 4-7 lines with practical action points."
    )
    last_error = None
    for name in model_candidates:
        try:
            model = genai.GenerativeModel(name)
            result = model.generate_content(
                prompt,
                generation_config={"temperature": 0.4, "max_output_tokens": 512},
            )
            return {"response": result.text}, 200
        except Exception as e:
            error_msg = str(e).lower()
            if "quota exceeded" in error_msg or "rate limit" in error_msg:
                print(f"Gemini quota exceeded for assistant: {e}")
                return {"response": f"I understand you're asking about {category} recycling. For now, please sort {category} items into the designated {category} bin. Check local recycling guidelines for specific instructions."}, 200
            last_error = e
            continue

    print(f"/assistant failed: {type(last_error).__name__}: {last_error}")
    return {"response": "Assistant request failed. Try again shortly."}, 200
