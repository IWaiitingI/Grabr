import asyncio
from playwright.async_api import async_playwright
import pandas as pd
import requests
import json
import os
from datetime import datetime
import difflib

# --- CONFIG ---
OPENROUTER_API_KEY = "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"

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CSV_PATH = os.path.join(BASE_DIR, "Liens.csv")
TEXT_DIR = os.path.join(BASE_DIR, "db_text")
ALERTS_JSON = os.path.join(BASE_DIR, "alertes_finales.json")

os.makedirs(TEXT_DIR, exist_ok=True)

# --- SCRAPING ---
async def get_site_content(url, selector):
    async with async_playwright() as p:
        try:
            browser = await p.chromium.launch(headless=True)
            page = await browser.new_page()
            await page.goto(url, wait_until="networkidle", timeout=60000)

            content = ""

            if selector:
                element = await page.query_selector(selector)
                if element:
                    content = await element.inner_text()

            if len(content.strip()) < 10:
                print("Sélecteur vide → fallback body")
                content = await page.inner_text("body")

            await browser.close()
            return " ".join(content.split())

        except Exception as e:
            print(f"Erreur scraping : {e}")
            return None


# --- FILTRe ---
def is_big_change(old, new):
    if not old:
        return True

    ratio = difflib.SequenceMatcher(None, old, new).ratio()
    change_percent = (1 - ratio) * 100

    print(f"Changement détecté : {change_percent:.1f}%")

    return change_percent > 8


# --- ANALYSE IA ---
def analyze_changes(entreprise, old_text, new_text):
    print(f"Analyse {entreprise}...")

    prompt = f"""
Compare ces deux versions du site de {entreprise}.

ANCIEN:
{old_text[:1500]}

NOUVEAU:
{new_text[:1500]}

Détecte uniquement les changements STRATÉGIQUES (produit, levée de fonds, recrutement, innovation).

Réponds UNIQUEMENT en JSON :
{{
    "important": true ou false,
    "resume": "résumé clair",
    "categorie": "Produit | Techno | RH | Business"
}}
"""

    try:
        response = requests.post(
            url="https://openrouter.ai/api/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {OPENROUTER_API_KEY}",
                "Content-Type": "application/json"
            },
            json={
                "model": "nvidia/nemotron-3-super-120b-a12b:free", 
                "messages": [
                    {"role": "user", "content": prompt}
                ]
            },
            timeout=30
        )

        data = response.json()

        if "error" in data:
            print(f"API ERROR: {data['error']}")
            return fallback_analysis(old_text, new_text)

        if "choices" not in data:
            print(f"Réponse inattendue: {data}")
            return fallback_analysis(old_text, new_text)

        text = data["choices"][0]["message"]["content"].strip()

        if "```" in text:
            text = text.split("```")[1]

        return json.loads(text)

    except Exception as e:
        print(f"Erreur IA : {e}")
        return fallback_analysis(old_text, new_text)
import difflib

def fallback_analysis(old, new):
    ratio = difflib.SequenceMatcher(None, old, new).ratio()
    change_percent = (1 - ratio) * 100

    return {
        "important": change_percent > 10,
        "resume": f"Changement détecté ({change_percent:.1f}%)",
        "categorie": "Auto"
    }


# --- SAUVEGARDE ---
def save_alert(entreprise, analysis, url):
    alerts = []

    if os.path.exists(ALERTS_JSON):
        with open(ALERTS_JSON, "r", encoding="utf-8") as f:
            try:
                alerts = json.load(f)
            except:
                alerts = []

    analysis["entreprise"] = entreprise
    analysis["url"] = url
    analysis["date"] = datetime.now().strftime("%d/%m/%Y %H:%M")

    alerts.append(analysis)

    with open(ALERTS_JSON, "w", encoding="utf-8") as f:
        json.dump(alerts, f, indent=4, ensure_ascii=False)


# --- MAIN ---
async def main():
    if not os.path.exists(CSV_PATH):
        print("CSV introuvable")
        return

    df = pd.read_csv(CSV_PATH, sep=None, engine="python")

    for _, row in df.iterrows():
        ent = row["Entreprise"]
        url = row["URL"]
        selector = row["Container"]
        id_site = row["ID"]

        path_text = os.path.join(
            TEXT_DIR, f"{ent}_{id_site}.txt"
        )

        print(f"\nScan de {ent}...")

        new_txt = await get_site_content(url, selector)

        if not new_txt:
            continue

        if os.path.exists(path_text):
            with open(path_text, "r", encoding="utf-8") as f:
                old_txt = f.read()

            if new_txt != old_txt and is_big_change(old_txt, new_txt):

                result = analyze_changes(ent, old_txt, new_txt)

                if result.get("important"):
                    print(f"🚨 ALERTE : {result.get('resume')}")
                    save_alert(ent, result, url)
                else: 
                    print("Changement non stratégique")

            else:
                print("Pas de changement significatif")

        else:
            print("Initialisation")

        # sauvegarde systématique
        with open(path_text, "w", encoding="utf-8") as f:
            f.write(new_txt)


if __name__ == "__main__":
    asyncio.run(main())