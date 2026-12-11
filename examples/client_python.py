# Zero-dependency Python 3 stdlib runnable example against https://compliance.bltech.tech
import json, os, pathlib, urllib.request

BASE = "https://compliance.bltech.tech"
API_KEY = os.environ.get("BLTECH_POLAR_KEY", "")
HERE = pathlib.Path(__file__).parent

def post(ep: str, body, content_type: str = "application/json") -> dict:
    data = body.encode("utf-8") if isinstance(body, str) else json.dumps(body).encode("utf-8")
    headers = {"Content-Type": content_type, "Accept": "application/json"}
    if API_KEY:
        headers["Authorization"] = f"Bearer {API_KEY}"
    req = urllib.request.Request(f"{BASE}{ep}", data=data, headers=headers, method="POST")
    with urllib.request.urlopen(req, timeout=20) as r:
        return json.loads(r.read().decode("utf-8"))

it_res = post("/v1/parse/einvoice", (HERE / "sample-fatturapa-v12.xml").read_text(), "application/xml")
pl_res = post("/v1/parse/einvoice", (HERE / "sample-ksef-fa3.xml").read_text(), "application/xml")
print("PYTHON LIVE OK:", it_res["source_syntax"], it_res["totals"]["grand_total"], "|", pl_res["source_syntax"], pl_res["totals"]["grand_total"])
