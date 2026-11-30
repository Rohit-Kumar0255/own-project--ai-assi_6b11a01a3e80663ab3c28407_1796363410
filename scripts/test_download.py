import urllib.request
import sys

print("[INFO] Testing urllib connection to GitHub...")
try:
    req = urllib.request.Request(
        "https://api.github.com/repos/pratikkayal/PlantDoc-Dataset",
        headers={"User-Agent": "Mozilla/5.0"}
    )
    with urllib.request.urlopen(req, timeout=10) as response:
        print("[SUCCESS] Connected! HTTP status:", response.status)
        data = response.read().decode('utf-8')
        print("[INFO] Response excerpt:", data[:200])
except Exception as e:
    print("[ERROR] Connection failed:", e)
