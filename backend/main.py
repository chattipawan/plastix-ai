import os
import io
import json
from PIL import Image
from dotenv import load_dotenv
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from google import genai
from google.genai import types
from supabase import create_client

load_dotenv(override=True)

GEMINI_API_KEY = (os.getenv("GEMINI_API_KEY") or "").strip()
SUPABASE_URL = (os.getenv("SUPABASE_URL") or "").strip()
SUPABASE_KEY = (os.getenv("SUPABASE_KEY") or "").strip()

ai_client = genai.Client(api_key=GEMINI_API_KEY) if GEMINI_API_KEY else None

supabase = None
if SUPABASE_URL and SUPABASE_KEY:
    try:
        supabase = create_client(SUPABASE_URL, SUPABASE_KEY)
    except Exception as e:
        print("Supabase init warning:", e)

app = FastAPI(title="Plastix AI API - PS-34")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def health_check():
    return {
        "status": "online",
        "ai_connected": bool(ai_client),
        "db_connected": bool(supabase),
        "message": "Plastix AI Vision Backend Ready!"
    }

@app.post("/api/scan")
async def scan_plastic(file: UploadFile = File(...)):
    if not ai_client:
        raise HTTPException(status_code=500, detail="GEMINI_API_KEY missing in .env")

    try:
        image_bytes = await file.read()
        img = Image.open(io.BytesIO(image_bytes)).convert("RGB")

        prompt = """
        Analyze this image of a plastic item for a recycling & sustainability platform (PS-34).
        Return ONLY valid JSON with these exact keys:
        {
          "item_name": "Short descriptive item name (e.g., Clear PET Water Bottle)",
          "resin_code": 1,
          "plastic_type": "PET (Polyethylene Terephthalate)",
          "recyclable": true,
          "confidence": 96.5,
          "co2_saved_grams": 55,
          "preparation_steps": ["Empty all liquid and rinse briefly", "Crush bottle to save bin space", "Keep cap on if accepted locally"],
          "upcycling_ideas": [
            {"title": "Self-Watering Herb Planter", "difficulty": "Easy", "steps": "Cut bottle in half, invert top with cotton wick into water base."},
            {"title": "Vertical Balcony Garden", "difficulty": "Medium", "steps": "Cut side window, fill with soil, and hang horizontally with twine."}
          ],
          "recycling_tip": "Accepted at municipal dry-waste collection centers and PET bottle reverse-vending machines."
        }
        Note: resin_code must be an integer 1 to 7 (1=PET, 2=HDPE, 3=PVC, 4=LDPE, 5=PP, 6=PS, 7=Other).
        """

        response = ai_client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=[img, prompt],
            config=types.GenerateContentConfig(response_mime_type="application/json"),
        )

        raw_text = response.text.strip().removeprefix("```json").removeprefix("```").removesuffix("```").strip()
        result = json.loads(raw_text)

        db_saved = False
        db_error = None
        if supabase:
            try:
                supabase.table("scans").insert({
                    "item_name": str(result.get("item_name", "Plastic Item")),
                    "resin_code": int(result.get("resin_code", 1)),
                    "plastic_type": str(result.get("plastic_type", "PET")),
                    "recyclable": bool(result.get("recyclable", True)),
                    "confidence": float(result.get("confidence", 95.0)),
                    "co2_saved_grams": int(result.get("co2_saved_grams", 45))
                }).execute()
                db_saved = True
            except Exception as db_err:
                db_error = str(db_err)

        result["db_saved"] = db_saved
        if db_error:
            result["db_warning"] = db_error

        return result

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Scan error: {str(e)}")

@app.get("/api/stats")
def get_community_stats():
    if not supabase:
        return {"total_scans": 0, "recyclable_count": 0, "total_co2_saved_grams": 0, "recent_scans": []}
    try:
        res = supabase.table("scans").select("*").order("created_at", desc=True).limit(10).execute()
        all_rows = supabase.table("scans").select("recyclable, co2_saved_grams").execute().data or []
        return {
            "total_scans": len(all_rows),
            "recyclable_count": sum(1 for r in all_rows if r.get("recyclable")),
            "total_co2_saved_grams": sum(r.get("co2_saved_grams", 0) for r in all_rows),
            "recent_scans": res.data or []
        }
    except Exception as e:
        return {"total_scans": 0, "recyclable_count": 0, "total_co2_saved_grams": 0, "recent_scans": [], "error": str(e)}
