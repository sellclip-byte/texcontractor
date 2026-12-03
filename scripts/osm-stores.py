#!/usr/bin/env python3
"""Download home-improvement stores for every US state from OpenStreetMap (Overpass API).
Output: _osm/stores/<ST>.json  rows = [name, lat, lon, shop, address, city, phone, partner]
Data © OpenStreetMap contributors (ODbL). Big-box chains go to _osm/chains/<ST>.json (owner 12-02: show them mixed, max 2 per ring page)."""
import json, os, re, sys, time, urllib.parse, urllib.request
STATES = "AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split()
SHOPS = "hardware|doityourself|trade|glaziery|doors|windows|bathroom_furnishing|plumbing|electrical|paint|flooring|tiles|kitchen|appliance|building_materials|lumber|fireplace|lighting|security|locksmith|curtain|carpet|hvac"
BIG = re.compile(r"home depot|lowe'?s|menards|walmart|floor ?(&|and) ?decor|ikea|best buy|costco|sam'?s club|harbor freight|sherwin|ll flooring|lumber liquidators|tile shop|target|northern tool|tractor supply|at home|bed bath|grainger|fastenal", re.I)
KEEP = re.compile(r"hardware|\bace\b|lumber|wood ?yard|supply|supplies|glass|mirror|door|window|floor|carpet|tile|stone|granite|marble|paint|lighting|chandelier|electric|plumb|kitchen|cabinet|bath|lock|security|appliance|fireplace|blind|shade|curtain|building|materials|home center|true value|do it best|hvac|air supply|millwork|hearth|faucet|fixture", re.I)
BAD = re.compile(r"asurion|ubreakifix|repair|pawn|car pros|restaurant|properties|metals|cake|laundry|exterminat|realty|pizza|cafe|grill|\bbar\b|salon|church|school|apartment|insurance|mobile power|remodel|install|contractor|construction|roofing co|services\b|bbq|marine|boat|\bauto\b|uniform|medical|dental|pool|spa\b|barber|turbine|oilfield|janitor|vape|tobacco|firearm|\bgun\b|pharmac", re.I)
MIRRORS = ["https://overpass-api.de/api/interpreter", "https://overpass.private.coffee/api/interpreter", "https://overpass.kumi.systems/api/interpreter"]
CHAIN = re.compile(r"home depot|lowe[\u2019']?s home|^lowe[\u2019']?s$|menards|floor ?(&|and) ?decor|harbor freight|sherwin|tile shop|ll flooring|lumber liquidators|northern tool|tractor supply", re.I)
def fetch(q):
    data = urllib.parse.urlencode({"data": q}).encode()
    for attempt in range(6):
        u = MIRRORS[attempt % len(MIRRORS)]
        try:
            req = urllib.request.Request(u, data=data, headers={"User-Agent": "ProsRing-stores/1.0 (support@prosring.com)"})
            with urllib.request.urlopen(req, timeout=300) as r:
                t = r.read().decode()
            if t.lstrip().startswith("{"):
                return json.loads(t)["elements"]
            print("  bad reply", u, t[:80].replace("\n", " "), flush=True)
        except Exception as e:
            print("  error", u, e, flush=True)
        time.sleep(30 + attempt * 20)
    return None
def dom(t):
    w = (t.get("website") or t.get("contact:website") or t.get("brand:website") or "").strip()
    m = re.match(r"(?:https?://)?(?:www\.)?([a-z0-9.-]+\.[a-z]{2,})", w.lower())
    return m.group(1) if m else ""
def phone(p):
    d = re.sub(r"\D", "", p or "")[-10:]
    return "(%s) %s-%s" % (d[:3], d[3:6], d[6:]) if len(d) == 10 else ""
os.makedirs("_osm/stores", exist_ok=True); os.makedirs("_osm/chains", exist_ok=True)
only = sys.argv[1:] or STATES
summary = {}
for st in only:
    q = '[out:json][timeout:280];area["ISO3166-2"="US-%s"][admin_level=4]->.a;(nwr[shop~"^(%s)$"](area.a););out center tags;' % (st, SHOPS)
    print(st, flush=True)
    els = fetch(q)
    if els is None:
        print("  FAILED", st, flush=True); summary[st] = -1; continue
    rows, seen, chains = [], set(), []
    for e in els:
        t = e.get("tags", {})
        n = (t.get("name") or t.get("brand") or "").strip()
        lat = e.get("lat", (e.get("center") or {}).get("lat")); lon = e.get("lon", (e.get("center") or {}).get("lon"))
        cb = n if CHAIN.search(n) else (t.get("brand", "") if CHAIN.search(t.get("brand", "")) else "")
        if cb and lat is not None:
            addr = " ".join(x for x in [t.get("addr:housenumber"), t.get("addr:street")] if x)
            chains.append([cb, round(lat, 5), round(lon, 5), t.get("shop", ""), addr, t.get("addr:city", ""), phone(t.get("phone") or t.get("contact:phone")), 0, "", 1, dom(t)])
            continue
        if not n or BIG.search(n) or BIG.search(t.get("brand", "")) or not KEEP.search(n) or BAD.search(n):
            continue
        if lat is None: continue
        k = (n.lower(), round(lat, 3), round(lon, 3))
        if k in seen: continue
        seen.add(k)
        addr = " ".join(x for x in [t.get("addr:housenumber"), t.get("addr:street")] if x)
        rows.append([n, round(lat, 5), round(lon, 5), t.get("shop", ""), addr, t.get("addr:city", ""), phone(t.get("phone") or t.get("contact:phone")), 0, "", 0, dom(t)])
    with open("_osm/stores/%s.json" % st, "w") as f:
        json.dump(rows, f, separators=(",", ":"))
    with open("_osm/chains/%s.json" % st, "w") as f:
        json.dump(chains, f, separators=(",", ":"))
    summary[st] = len(rows); print("  ", len(rows), "chains", len(chains), flush=True)
    time.sleep(15)
json.dump(summary, open("_osm/stores/_summary.json", "w"), indent=0)
print(summary)
