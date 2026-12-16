import os, json, time
from datetime import datetime
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from google import genai
from google.genai import types
from supabase import create_client, Client

load_dotenv()
app = FastAPI(title="ECOVISION AI API - PS-34")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

client = genai.Client(api_key=GEMINI_API_KEY) if GEMINI_API_KEY else None
supabase: Client | None = create_client(SUPABASE_URL, SUPABASE_KEY) if SUPABASE_URL and SUPABASE_KEY and SUPABASE_URL.startswith("http") else None
BACKUP_FILE = "scans_backup.json"

def load_backup():
    if os.path.exists(BACKUP_FILE):
        try:
            with open(BACKUP_FILE, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            return []
    return []

def save_backup(row: dict):
    rows = load_backup()
    rows.insert(0, row)
    with open(BACKUP_FILE, "w", encoding="utf-8") as f:
        json.dump(rows[:50], f, indent=2)

PROMPT = """You are an expert polymer scientist and sustainable recycling advisor for India.
Analyze this image and identify the plastic item. Return ONLY valid raw JSON (no markdown, no backticks) with these exact keys:
{"item_name": "Short name of plastic item", "resin_code": "1 to 7", "resin_name": "Polymer acronym & full name", "recyclable": true, "recycling_instructions": "2-sentence India disposal instruction", "upcycling_idea": "Creative practical DIY reuse idea", "safety_note": "Short health/heat safety tip", "co2_saved_grams": 45}
If no plastic is present, return valid JSON with resin_code "N/A", resin_name "Non-Plastic Item", recyclable false."""

MODELS_TO_TRY = ["gemini-3.5-flash-lite", "gemini-3.5-flash", "gemini-2.5-flash"]

@app.get("/")
def health_check():
    return {"status": "online", "gemini": bool(GEMINI_API_KEY), "supabase": bool(supabase)}

@app.post("/api/scan")
async def scan_plastic(file: UploadFile = File(...)):
    if not client:
        raise HTTPException(status_code=500, detail="GEMINI_API_KEY missing in backend/.env")
    image_bytes = await file.read()
    mime_type = file.content_type or "image/jpeg"
    response_text, last_error = None, None

    for model_name in MODELS_TO_TRY:
        for _ in range(2):
            try:
                res = client.models.generate_content(model=model_name, contents=[types.Part.from_bytes(data=image_bytes, mime_type=mime_type), PROMPT])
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
        raise HTTPException(status_code=503, detail=f"AI busy: {last_error}")

    clean_json = response_text.removeprefix("```json").removeprefix("```").removesuffix("```").strip()
    try:
        data = json.loads(clean_json)
    except Exception:
        data = {"item_name": "Detected Plastic Item", "resin_code": "1", "resin_name": "PET - Polyethylene Terephthalate", "recyclable": True, "recycling_instructions": clean_json[:250], "upcycling_idea": "Clean and repurpose as a planter or desk organizer.", "safety_note": "Avoid heating single-use plastic.", "co2_saved_grams": 45}

    db_saved = False
    if supabase:
        payloads = [
            {"item_name": str(data.get("item_name", "Plastic")), "resin_code": str(data.get("resin_code", "1")), "plastic_type": str(data.get("resin_name", "PET")), "recyclable": bool(data.get("recyclable", True)), "recycling_instructions": str(data.get("recycling_instructions", "")), "upcycling_idea": str(data.get("upcycling_idea", ""))},
            {"item_name": str(data.get("item_name", "Plastic")), "resin_code": str(data.get("resin_code", "1")), "resin_name": str(data.get("resin_name", "PET")), "recyclable": bool(data.get("recyclable", True)), "recycling_instructions": str(data.get("recycling_instructions", "")), "upcycling_idea": str(data.get("upcycling_idea", ""))},
            {"item_name": str(data.get("item_name", "Plastic")), "resin_code": str(data.get("resin_code", "1")), "plastic_type": str(data.get("resin_name", "PET")), "recyclable": bool(data.get("recyclable", True))}
        ]
        for p in payloads:
            try:
                supabase.table("scans").insert(p).execute()
                db_saved = True
                break
            except Exception as e:
                print("SUPABASE INSERT TRY:", e)

    save_backup({"id": int(time.time() * 1000), "created_at": datetime.utcnow().isoformat(), **data, "db_saved": db_saved})
    data["db_saved"] = db_saved
    return data

RESET_FILE = "reset_state.json"

def get_sb_offset() -> int:
    if os.path.exists(RESET_FILE):
        try:
            with open(RESET_FILE, "r", encoding="utf-8") as f:
                return int(json.load(f).get("sb_offset", 0))
        except Exception:
            return 0
    return 0

@app.get("/api/scans")
def get_recent_scans():
    backup = load_backup()
    sb_count = 0
    if supabase:
        try:
            res = supabase.table("scans").select("id").limit(500).execute()
            sb_count = len(res.data) if res.data else 0
        except Exception:
            sb_count = 0
    net_sb = max(0, sb_count - get_sb_offset())
    total = max(len(backup), net_sb)
    if len(backup) >= total:
        return {"scans": backup}
    padded = backup + [{"item_name": "Synced Scan", "resin_code": "1", "recyclable": True}] * (total - len(backup))
    return {"scans": padded}

@app.post("/api/reset")
def reset_terrarium():
    if os.path.exists(BACKUP_FILE):
        with open(BACKUP_FILE, "w", encoding="utf-8") as f:
            json.dump([], f)
    sb_count = 0
    if supabase:
        try:
            res = supabase.table("scans").select("id").limit(500).execute()
            sb_count = len(res.data) if res.data else 0
        except Exception:
            sb_count = 0
    with open(RESET_FILE, "w", encoding="utf-8") as f:
        json.dump({"sb_offset": sb_count}, f)
    return {"status": "reset", "scans": []}

