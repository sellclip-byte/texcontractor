#!/usr/bin/env python3
"""Public business emails of local home-improvement stores (OpenStreetMap email / contact:email tags).
Output is ENCRYPTED by the workflow before commit (repo is public). Data (c) OpenStreetMap contributors (ODbL)."""
import json, os, re, sys, time, importlib.util
spec = importlib.util.spec_from_file_location("s", os.path.join(os.path.dirname(__file__), "osm-stores.py"))
src = open(spec.origin).read().split("os.makedirs(")[0]   # reuse filters + fetch, skip the main loop
g = {"__file__": spec.origin}; exec(src, g)
STATES, SHOPS, BIG, KEEP, BAD, fetch = g["STATES"], g["SHOPS"], g["BIG"], g["KEEP"], g["BAD"], g["fetch"]
EM = re.compile(r"^[^@\s,;]+@[^@\s,;]+\.[a-z]{2,}$", re.I)
only = sys.argv[1:] or STATES
out, summary = [], {}
for st in only:
    q = '[out:json][timeout:200];area["ISO3166-2"="US-%s"][admin_level=4]->.a;(nwr[shop~"^(%s)$"][~"^(email|contact:email)$"~"."](area.a););out center tags;' % (st, SHOPS)
    print(st, flush=True)
    els = fetch(q)
    if els is None:
        summary[st] = -1; print("  FAILED", flush=True); continue
    n0 = len(out); seen = set()
    for e in els:
        t = e.get("tags", {})
        n = (t.get("name") or t.get("brand") or "").strip()
        if not n or BIG.search(n) or BIG.search(t.get("brand", "")) or not KEEP.search(n) or BAD.search(n):
            continue
        em = (t.get("email") or t.get("contact:email") or "").split(";")[0].strip().lower()
        if not EM.match(em) or em in seen: continue
        seen.add(em)
        lat = e.get("lat", (e.get("center") or {}).get("lat")); lon = e.get("lon", (e.get("center") or {}).get("lon"))
        street = " ".join(x for x in [t.get("addr:housenumber"), t.get("addr:street")] if x)
        out.append([n, em, t.get("addr:city", ""), t.get("shop", ""), street, st, lat, lon])
    summary[st] = len(out) - n0; print("  ", summary[st], flush=True)
    # save after every state, so a timeout still keeps what was found
    os.makedirs("_osm/tmp", exist_ok=True)
    json.dump(out, open("_osm/tmp/emails.json", "w"))
    json.dump(summary, open("_osm/emails_summary.json", "w"), indent=0)
    time.sleep(8)
print(summary)
