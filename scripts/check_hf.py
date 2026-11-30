import urllib.request
import json

def check_hf():
    url = "https://huggingface.co/api/datasets/plant_village"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    try:
        with urllib.request.urlopen(req, timeout=5) as resp:
            data = json.loads(resp.read().decode('utf-8'))
            print("[INFO] HF dataset found:", data.get("id"))
    except Exception as e:
        print("[ERROR] HF plant_village not found or:", e)

check_hf()
