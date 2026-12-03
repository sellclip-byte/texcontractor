#!/usr/bin/env python3
"""Fast: only big home-improvement chains, per state -> _osm/chains/<ST>.json (owner 12-02). Data (c) OpenStreetMap contributors."""
import json, os, re, sys, time, urllib.parse, urllib.request
STATES = "TX AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN UT VT VA WA WV WI WY".split()
BR = "The Home Depot|Home Depot|Lowe's|Lowe’s|Lowe's Home Improvement|Menards|Floor & Decor|Harbor Freight Tools|Harbor Freight|Sherwin-Williams|The Tile Shop|LL Flooring|Lumber Liquidators|Northern Tool \\+ Equipment|Northern Tool|Tractor Supply Company|Tractor Supply"
MIRRORS = ["https://overpass-api.de/api/interpreter", "https://maps.mail.ru/osm/tools/overpass/api/interpreter", "https://overpass.private.coffee/api/interpreter", "https://overpass.kumi.systems/api/interpreter"]
# big/slow states are split into latitude bands (owner 12-03: CA KY MT NM kept failing)
TILES = {"CA": (32.5, -124.5, 42.05, -114.1, 6), "KY": (36.49, -89.6, 39.15, -81.9, 3), "MT": (44.35, -116.1, 49.01, -104.0, 3), "NM": (31.3, -109.1, 37.01, -103.0, 3), "TX": None}
def fetch(q):
    data = urllib.parse.urlencode({"data": q}).encode()
    for a in range(10):
        try:
            req = urllib.request.Request(MIRRORS[a % len(MIRRORS)], data=data, headers={"User-Agent": "ProsRing-chains/1.0 (support@prosring.com)"})
            with urllib.request.urlopen(req, timeout=120) as r:
                t = r.read().decode()
            if t.lstrip().startswith("{"): return json.loads(t)["elements"]
        except Exception as e: print(" err", e, flush=True)
        time.sleep(10 + a * 6)
    return None
def dom(t):
    w = (t.get("website") or t.get("brand:website") or "").lower()
    m = re.match(r"(?:https?://)?(?:www\.)?([a-z0-9.-]+\.[a-z]{2,})", w); return m.group(1) if m else ""
def phone(p):
    d = re.sub(r"\D", "", p or "")[-10:]
    return "(%s) %s-%s" % (d[:3], d[3:6], d[6:]) if len(d) == 10 else ""
os.makedirs("_osm/chains", exist_ok=True)
tot = {}
for st in (sys.argv[1:] or STATES):
    if os.path.exists("_osm/chains/%s.json" % st) and not sys.argv[1:]:
        continue
    tl = TILES.get(st)
    if tl:
        s0, w0, n0, e0, k = tl; els = []; bad = False
        for i in range(k):
            a1 = s0 + (n0 - s0) * i / k; a2 = s0 + (n0 - s0) * (i + 1) / k
            q = '[out:json][timeout:170];area["ISO3166-2"="US-%s"][admin_level=4]->.a;(nwr["shop"]["brand"~"^(%s)$"](area.a)(%.3f,%.3f,%.3f,%.3f);nwr["shop"]["name"~"^(%s)$"](area.a)(%.3f,%.3f,%.3f,%.3f););out center tags;' % (st, BR, a1, w0, a2, e0, BR, a1, w0, a2, e0)
            part = fetch(q)
            if part is None: bad = True; print(st, "tile", i, "FAILED", flush=True); break
            print(st, "tile", i, len(part), flush=True); els += part; time.sleep(3)
        if bad: print(st, "FAILED", flush=True); continue
    else:
        q = '[out:json][timeout:180];area["ISO3166-2"="US-%s"][admin_level=4]->.a;(nwr["shop"]["brand"~"^(%s)$"](area.a);nwr["shop"]["name"~"^(%s)$"](area.a););out center tags;' % (st, BR, BR)
        els = fetch(q)
        if els is None: print(st, "FAILED", flush=True); continue
    rows, seen = [], set()
    for e in els:
        t = e.get("tags", {}); n = (t.get("brand") or t.get("name") or "").strip()
        lat = e.get("lat", (e.get("center") or {}).get("lat")); lon = e.get("lon", (e.get("center") or {}).get("lon"))
        if not n or lat is None: continue
        k = (n.lower(), round(lat, 3), round(lon, 3))
        if k in seen: continue
        seen.add(k)
        addr = " ".join(x for x in [t.get("addr:housenumber"), t.get("addr:street")] if x)
        rows.append([n, round(lat, 5), round(lon, 5), t.get("shop", "doityourself"), addr, t.get("addr:city", ""), phone(t.get("phone") or t.get("contact:phone")), 0, "", 1, dom(t)])
    json.dump(rows, open("_osm/chains/%s.json" % st, "w"), separators=(",", ":"))
    tot[st] = len(rows); print(st, len(rows), flush=True); time.sleep(3)
print(tot)
