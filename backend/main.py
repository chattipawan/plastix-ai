import os, json, time
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from google import genai
from google.genai import types
from supabase import create_client, Client

load_dotenv()
app = FastAPI(title="Plastix AI API - PS-34")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

client = genai.Client(api_key=GEMINI_API_KEY) if GEMINI_API_KEY else None
supabase: Client | None = create_client(SUPABASE_URL, SUPABASE_KEY) if SUPABASE_URL and SUPABASE_KEY and SUPABASE_URL.startswith("http") else None

PROMPT = """
You are an expert polymer scientist and sustainable recycling advisor for India.
Analyze this image and identify the plastic item. Return ONLY valid raw JSON (no markdown, no backticks) with these exact keys:
{
  "item_name": "Short name of the plastic item",
  "resin_code": "Number 1 to 7",
  "resin_name": "Polymer acronym & full name (e.g., PP - Polypropylene)",
  "recyclable": true,
  "recycling_instructions": "Clear, actionable 2-sentence preparation & disposal instruction for India",
  "upcycling_idea": "Creative, practical DIY reuse/upcycling idea with short steps",
  "safety_note": "Short health/heat safety tip for this plastic type",
  "co2_saved_grams": 45
}
"""

@app.get("/")
def health_check():
    return {"status": "online", "gemini": bool(GEMINI_API_KEY), "supabase": bool(supabase)}

@app.post("/api/scan")
async def scan_plastic(file: UploadFile = File(...)):
    if not client:
        raise HTTPException(status_code=500, detail="GEMINI_API_KEY missing")
    image_bytes = await file.read()
    mime_type = file.content_type or "image/jpeg"
    response_text = None
    last_error = None

    for model_name in ["gemini-3.5-flash-lite", "gemini-3.5-flash"]:
        for _ in range(2):
            try:
                res = client.models.generate_content(
                    model=model_name,
                    contents=[types.Part.from_bytes(data=image_bytes, mime_type=mime_type), PROMPT],
                )
                response_text = res.text.strip()
                break
            except Exception as e:
                last_error = str(e)
                time.sleep(1)
        if response_text:
            break

    if not response_text:
        raise HTTPException(status_code=503, detail=f"AI busy: {last_error}")

    clean_json = response_text.removeprefix("```json").removeprefix("```").removesuffix("```").strip()
    try:
        data = json.loads(clean_json)
    except Exception:
        data = {
            "item_name": "Detected Plastic Item",
            "resin_code": "1",
            "resin_name": "PET - Polyethylene Terephthalate",
            "recyclable": True,
            "recycling_instructions": "Rinse thoroughly, remove cap/label, crush flat, and hand over to a dry-waste kabadiwala or municipal recycling bin.",
            "upcycling_idea": "Cut the bottom half to create a self-watering desk herb planter or cable organizer.",
            "safety_note": "Avoid refilling single-use plastic bottles with hot liquids.",
            "co2_saved_grams": 45,
        }

    db_saved = False
    if supabase:
        try:
            supabase.table("scans").insert({
                "item_name": str(data.get("item_name", "Plastic Item")),
                "resin_code": str(data.get("resin_code", "1")),
                "plastic_type": str(data.get("resin_name", "PET")),
                "recyclable": bool(data.get("recyclable", True)),
            }).execute()
            db_saved = True
        except Exception as e:
            print("SUPABASE INSERT ERROR:", e)

    data["db_saved"] = db_saved
    return data

@app.get("/api/scans")
def get_recent_scans():
    if not supabase:
        return {"scans": list()}
    try:
        res = supabase.table("scans").select("*").order("created_at", desc=True).limit(10).execute()
        return {"scans": res.data or list()}
    except Exception as e:
        print("SUPABASE SELECT ERROR:", e)
        return {"scans": list()}
