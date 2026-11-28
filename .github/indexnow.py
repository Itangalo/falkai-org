"""Skickar ändrade sidor i senaste committen till IndexNow (Bing m.fl.)."""
import json, os, subprocess, sys, urllib.request

HOST = "falkai.org"
KEY = os.environ["INDEXNOW_KEY"]
SKIP_FILES = {"robots.txt", "BingSiteAuth.xml", f"{KEY}.txt", "404.html", "nav.js", "footer.js"}

if len(sys.argv) > 1:  # manuell körning: URL:er som argument
    urls = sys.argv[1:]
elif set(os.environ.get("BEFORE_SHA", "")) == {"0"}:
    print("Första pushen till grenen – inget att jämföra med.")
    sys.exit(0)
else:
    files = subprocess.run(
        ["git", "diff", "--name-only", "--diff-filter=AM", os.environ.get("BEFORE_SHA") or "HEAD~1", "HEAD"],
        capture_output=True, text=True, check=True).stdout.split("\n")
    urls = []
    for f in files:
        if not f or f.startswith(("p/", ".github/")) or f in SKIP_FILES:
            continue
        if not f.endswith((".html", ".md", ".txt", ".xml")):
            continue
        if f.endswith(".html") and 'http-equiv="refresh"' in open(f, encoding="utf-8").read():
            continue  # sidor som bara skickar vidare till en ny adress
        path = "/" + f
        if path.endswith("/index.html"):
            path = path[: -len("index.html")]
        urls.append(f"https://{HOST}{path}")

print("URL:er:", urls)
if not urls:
    print("Inget att pinga.")
    sys.exit(0)
body = json.dumps({"host": HOST, "key": KEY,
                   "keyLocation": f"https://{HOST}/{KEY}.txt",
                   "urlList": urls}).encode()
req = urllib.request.Request("https://api.indexnow.org/indexnow", data=body,
                             headers={"Content-Type": "application/json; charset=utf-8"})
print("IndexNow svarade:", urllib.request.urlopen(req).status)
