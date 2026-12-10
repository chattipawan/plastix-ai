import os
import json
import time
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from google import genai
from google.genai import types
from supabase import create_client, Client

load_dotenv()

app = FastAPI(title="Plastix AI API - PS-34")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

client = genai.Client(api_key=GEMINI_API_KEY) if GEMINI_API_KEY else None
supabase: Client | None = (
    create_client(SUPABASE_URL, SUPABASE_KEY)
    if SUPABASE_URL and SUPABASE_KEY and SUPABASE_URL.startswith("http")
    else None
)

PROMPT = """
You are an expert polymer scientist and sustainable recycling advisor for India.
Analyze this image and identify the plastic item. Return ONLY valid raw JSON (no markdown, no backticks) with these exact keys:
{
  "item_name": "Short name of the plastic item (e.g., Clear PET Water Bottle)",
  "resin_code": "Number 1 to 7 (e.g., 1)",
  "plastic_type": "Polymer acronym & full name (e.g., PET - Polyethylene Terephthalate)",
  "recyclable": true,
  "recycling_instructions": "Clear, actionable 2-sentence preparation & disposal instruction for India",
  "upcycling_idea": "Creative, practical DIY reuse/upcycling idea with short steps",
  "safety_note": "Short health/heat safety tip for this plastic type",
  "co2_saved_grams": 45
}
If the image does not contain plastic, still return valid JSON with resin_code "N/A", recyclable false, and helpful guidance.
"""

MODELS_TO_TRY = ["gemini-3.5-flash-lite", "gemini-3.5-flash"]

@app.get("/")
def health_check():
    return {
        "status": "online",
        "gemini_configured": bool(GEMINI_API_KEY),
        "supabase_configured": bool(supabase),
    }

@app.post("/api/scan")
async def scan_plastic(file: UploadFile = File(...)):
    if not client:
        raise HTTPException(status_code=500, detail="GEMINI_API_KEY missing in backend/.env")

    image_bytes = await file.read()
    mime_type = file.content_type or "image/jpeg"

    last_error = None
    response_text = None

    for model_name in MODELS_TO_TRY:
        for attempt in range(2):
            try:
                res = client.models.generate_content(
                    model=model_name,
                    contents=[
                        types.Part.from_bytes(data=image_bytes, mime_type=mime_type),
                        PROMPT,
                    ],
                )
                response_text = res.text.strip()
                break
            except Exception as e:
                last_error = str(e)
                if "503" in last_error or "UNAVAILABLE" in last_error or "429" in last_error:
                    time.sleep(1)
                    continue
                break
        if response_text:
            break

    if not response_text:
        raise HTTPException(status_code=503, detail=f"AI busy across fallback models: {last_error}")

    clean_json = response_text.removeprefix("```json").removeprefix("```").removesuffix("```").strip()
    try:
        data = json.loads(clean_json)
    except Exception:
        data = {
            "item_name": "Detected Plastic Item",
            "resin_code": "1",
            "plastic_type": "PET / Mixed Polymer",
            "recyclable": True,
            "recycling_instructions": clean_json[:250],
            "upcycling_idea": "Clean and repurpose as a self-watering planter or desk organizer.",
            "safety_note": "Avoid heating or storing hot liquids in single-use plastic.",
            "co2_saved_grams": 40,
        }

    # Try saving to Supabase 'scans' table without breaking scan response if schema differs
    db_saved = False
    if supabase:
        for table_name in ["scans", "plastic_scans"]:
            try:
                supabase.table(table_name).insert({
                    "item_name": str(data.get("item_name", "Plastic Item")),
                    "resin_code": str(data.get("resin_code", "1")),
                    "plastic_type": str(data.get("resin_name", "PET")),
                    "recyclable": bool(data.get("recyclable", True)),
                    "recycling_instructions": str(data.get("recycling_instructions", "")),
                    "upcycling_idea": str(data.get("upcycling_idea", "")),
                }).execute()
                db_saved = True
                break
            except Exception:
                continue

    data["db_saved"] = db_saved
    return data

@app.get("/api/scans")
def get_recent_scans():
    if not supabase:
        return {"scans": []}
    for table_name in ["scans", "plastic_scans"]:
        try:
            res = supabase.table(table_name).select("*").order("created_at", desc=True).limit(10).execute()
            return {"scans": res.data or []}
        except Exception:
            continue
    return {"scans": []}
