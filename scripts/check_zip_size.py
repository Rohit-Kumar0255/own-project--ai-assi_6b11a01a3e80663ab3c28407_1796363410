import urllib.request

url = "https://github.com/pratikkayal/PlantDoc-Dataset/archive/refs/heads/master.zip"
req = urllib.request.Request(url, method='HEAD', headers={"User-Agent": "Mozilla/5.0"})
try:
    with urllib.request.urlopen(req) as response:
        print("[INFO] Headers:", dict(response.headers))
        content_length = response.headers.get('Content-Length')
        print("[INFO] Content-Length:", content_length)
except Exception as e:
    print("[ERROR]", e)
