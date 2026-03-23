from fastapi import FastAPI, BackgroundTasks, Query
from fastapi.middleware.cors import CORSMiddleware
import json
import os
from apscheduler.schedulers.background import BackgroundScheduler
from Test_Grabr import main as run_scraper_logic

app = FastAPI()


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ALERTS_JSON = os.path.join(BASE_DIR, "alertes_finales.json")

# --- SCRAPER AUTO ---
def scheduled_scan():
    print("Lancement du scan automatique...")
    import asyncio
    asyncio.run(run_scraper_logic())

scheduler = BackgroundScheduler()
scheduler.add_job(scheduled_scan, 'interval', hours=24)
scheduler.start()

# --- GET ALERTS ---
@app.get("/api/alerts")
async def get_alerts(company: str = Query(None)):
    if not os.path.exists(ALERTS_JSON):
        return []

    try:
        with open(ALERTS_JSON, "r", encoding="utf-8") as f:
            data = json.load(f)[::-1]

        if company:
            data = [
                a for a in data
                if a["entreprise"].strip().lower() == company.strip().lower()
            ]

        return data

    except Exception as e:
        print("ERROR:", e)
        return []

# --- SCAN MANUEL ---
@app.post("/api/scan")
async def start_scan(background_tasks: BackgroundTasks):
    background_tasks.add_task(run_scraper_logic)
    return {"status": "success", "message": "Scan manuel lancé"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)