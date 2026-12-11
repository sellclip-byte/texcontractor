/* TexContractor ring catalog (owner idea 12-01; ROUND version owner 12-03: circle photos, slow ring in site colors,
   pros turn around the circle, 8 on computer / 5 on phone, 'Next N pros' button; hover or tap pauses it).
   Point at a service photo -> the nearest local pros turn slowly around the photo edge.
   Move to another service -> the old ring goes away and the new one shows.
   Click a pro -> small card inside the photo (Text / Call / View profile); profile opens in a side panel.
   Clicking the service NAME still goes to the normal service page (SEO pages stay as they are). */
(function () {
  'use strict';
  var MOBILE = window.innerWidth < 1025 || !(window.matchMedia && matchMedia('(pointer:fine)').matches);
  var SB = 'https://rryehtaskbjnfbodymjj.supabase.co', KEY = 'sb_publishable_10LgFmHximAplWyQXKNopw_2peqDb7r';
  var ALIAS = { 'Lawn Mower, Water Pump, Zero-Turn, Drive Mower and Weed Eater Repair': 'Lawn Mower, Water Pump & Outdoor Equipment Repair', 'Barber and Hair Styling Services': 'Barber & Hair Styling Services', 'Tutoring and Education Services': 'Tutoring & Education Services', 'Towing, key programming, window tinting and tire services': 'General Automotive Services: Towing, Key Programming, Window Tinting & Tire Services', 'Private Taxi and Transportation Services': 'Private Taxi & Transportation Services', 'Specialty Meal Preparation and Dietary Cooking': 'Specialty Meal Preparation & Dietary Cooking', 'Dog Training and Horse Riding Lessons': 'Dog Training & Horse Riding Lessons' };
  var IMPORT_OWNERS = ['6d83440a', '6e632781'];
  var NEIGHBORS = { TX: 'OK LA NM AR', OK: 'TX KS AR', LA: 'TX AR MS', NM: 'TX AZ CO OK', AR: 'TX OK LA MO' };
  var PAGE = MOBILE ? 5 : 8, COLORS = ['#1d4ed8', '#15803d', '#b45309', '#7c3aed', '#be123c', '#0e7490', '#4d7c0f'];

  function need(src, test) { return test() ? Promise.resolve() : new Promise(function (ok) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = ok; document.head.appendChild(s); }); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ld(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (_) { return null; } }
  function sv(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} }
  function miles(a, b, c, d) { var R = 3958.8, t = Math.PI / 180, x = (c - a) * t, y = (d - b) * t, h = Math.sin(x / 2) * Math.sin(x / 2) + Math.cos(a * t) * Math.cos(c * t) * Math.sin(y / 2) * Math.sin(y / 2); return 2 * R * Math.asin(Math.sqrt(h)); }
  function media(p) { return p ? SB + '/storage/v1/object/public/texcontractor-media/' + String(p).split('/').map(encodeURIComponent).join('/') : ''; }
  function initials(n) { return String(n || '?').replace(/[^A-Za-z0-9 ]/g, '').split(' ').filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase() || '?'; }
  function color(n) { var h = 0; String(n).split('').forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return COLORS[h % COLORS.length]; }

  var css = '' +
    '.trc-on .services-grid{row-gap:70px!important;column-gap:40px!important;padding:40px 24px 0}' +
    '.trc-on .services-grid .service-card{grid-column:span 4!important;display:flex!important;flex-direction:column;align-items:center;text-align:center;background:none!important;box-shadow:none!important;border:0!important;overflow:visible!important}' +
    '.trc-on .services-grid .service-card .img-wrapper{position:relative;width:min(100%,250px)!important;height:auto!important;aspect-ratio:1/1!important;overflow:visible!important;background:none!important;margin:14px auto 0!important;border-radius:50%!important}' +
    '.trc-on .services-grid .service-card .img-wrapper:before{content:"";position:absolute;inset:-9px;border-radius:50%;background:conic-gradient(#1d4ed8,#93c5fd,#f5b84b,#3b82f6,#1d4ed8);z-index:0}' +
    '.trc-on .services-grid .service-card .img-wrapper:after{content:"";position:absolute;inset:-3px;border-radius:50%;background:#fff;z-index:0}' +
    '.trc-card.trc-live .img-wrapper:before{animation:trcSpin 9s linear infinite}.trc-card.trc-hold .img-wrapper:before{animation-play-state:paused}' +
    '@keyframes trcSpin{to{transform:rotate(360deg)}}' +
    '.trc-on .services-grid .service-card .img-wrapper img{position:relative;z-index:1;width:100%!important;height:100%!important;aspect-ratio:1/1!important;object-fit:cover!important;border-radius:50%!important;border:4px solid #fff!important;box-sizing:border-box;box-shadow:0 10px 26px rgba(29,78,216,.18);transition:filter .4s,transform .2s;transform:none!important}' +
    '.trc-on .services-grid .service-title{margin-top:30px!important;text-align:center!important}' +
    '.trc-card.trc-dim .img-wrapper img{filter:brightness(.6)}' +
    '@media(max-width:1024px){.trc-on .services-grid{row-gap:64px!important;padding:34px 12px 0}.trc-on .services-grid .service-card .img-wrapper{width:min(74vw,300px)!important}}' +
    '.trc-layer{position:absolute;inset:0;z-index:3;pointer-events:none}' +
    '.trc-cam{position:absolute;left:-5px;bottom:-5px;width:20px;height:20px;border-radius:50%;border:2px solid #fff;background:#0f766e url(/img/cam/cam-badge.svg) center/cover;box-shadow:0 1px 4px rgba(0,0,0,.35)}' +
    '.trc-av{position:absolute;width:48px;height:48px;margin:-24px 0 0 -24px;border-radius:50%;border:3px solid #fff;background:#1d4ed8 center/cover no-repeat;color:#fff;font:900 13px Arial,sans-serif;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(0,0,0,.28);pointer-events:auto;cursor:pointer;transition:transform .2s;opacity:0;animation:trcIn .45s forwards}' +
    '@keyframes trcIn{to{opacity:1}}' +
    // Owner 12-11: registered pros = two-color neon ring (blue + cyan, like ProsRing) spinning slowly, instead of the green live pulse
    '.trc-av.trc-on{opacity:1;width:54px;height:54px;margin:-27px 0 0 -27px;z-index:4;border:3px solid #fff;animation:none;box-shadow:0 4px 12px rgba(0,0,0,.28)}' +
    '.trc-av.trc-roam{z-index:3}.trc-av.trc-roam:before{content:"";position:absolute;inset:-8px;border-radius:50%;pointer-events:none;background:conic-gradient(from 0deg,#f59e0b,#fde047,#f97316,#fde047,#f59e0b);-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 5px),#000 calc(100% - 4px));mask:radial-gradient(farthest-side,transparent calc(100% - 5px),#000 calc(100% - 4px));filter:drop-shadow(0 0 4px #fde047) drop-shadow(0 0 7px #f97316);animation:trcSpin 2.4s linear infinite,trcRoamIn .6s ease-out}@keyframes trcRoamIn{from{opacity:0}to{opacity:1}}' +
    '.trc-av.trc-on:before{content:"";position:absolute;inset:-8px;border-radius:50%;pointer-events:none;background:conic-gradient(from 0deg,#2563eb,#22d3ee,#2563eb,#22d3ee,#2563eb);-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 5px),#000 calc(100% - 4px));mask:radial-gradient(farthest-side,transparent calc(100% - 5px),#000 calc(100% - 4px));filter:drop-shadow(0 0 4px #22d3ee) drop-shadow(0 0 7px #2563eb);animation:trcSpin 3.2s linear infinite}@keyframes trcSpin{to{transform:rotate(360deg)}}' +
    '.trc-av:hover,.trc-av.sel{transform:scale(1.35);z-index:5;border-color:#facc15}' +
    '.trc-mid{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none;padding:6px;z-index:4}' +
    '.trc-box{pointer-events:auto;background:#fff;color:#0f172a;border-radius:16px;padding:12px 14px;width:min(300px,96%);box-shadow:0 12px 34px rgba(0,0,0,.35);text-align:left;font-family:"Trebuchet MS","Segoe UI",Arial,sans-serif}' +
    '.trc-box{position:relative}.trc-box .trc-who{padding-right:26px}.trc-x{position:absolute;top:6px;right:8px;width:28px;height:28px;border:0;border-radius:50%;background:#f1f5f9;color:#0f172a;font-size:14px;font-weight:900;cursor:pointer;line-height:28px;padding:0}.trc-x:hover{background:#e2e8f0}' +
    '.trc-box.dark{background:rgba(15,23,42,.86);color:#fff;text-align:center}' +
    '.trc-box b.q{display:block;font-size:1.1rem;margin-bottom:8px}.trc-box input{width:100%;font-size:20px;text-align:center;padding:9px;border-radius:10px;border:0;font-weight:800;letter-spacing:2px;box-sizing:border-box}' +
    '.trc-box small{display:block;margin-top:6px;color:#cbd5e1;min-height:1.2em}' +
    '.trc-who{display:flex;align-items:center;gap:12px}.trc-ph{width:54px;height:54px;border-radius:50%;background:#1d4ed8 center/cover;flex:none;color:#fff;font-weight:900;display:flex;align-items:center;justify-content:center;font-size:19px}' +
    '.trc-nm{font-weight:900;font-size:1.04rem;line-height:1.2}.trc-mt{color:#475569;font-size:.88rem;margin-top:3px}' +
    '.trc-bt{display:flex;gap:8px;margin-top:12px}.trc-bt button{flex:1;border:0;border-radius:999px;padding:9px 6px;font:inherit;font-weight:900;color:#fff;cursor:pointer;font-size:.96rem}.trc-t{background:#1d4ed8}.trc-c{background:#15803d}' +
    '.trc-pf{display:inline-block;margin-top:9px;font-weight:800;color:#1d4ed8;background:none;border:0;font:inherit;cursor:pointer;text-decoration:underline;padding:0}' +
    '.trc-num{margin-top:8px;font-weight:900;font-size:1.08rem}' +
    '.trc-bar{display:none;flex-direction:column;align-items:center;gap:8px;margin-top:8px;font:700 .95rem "Trebuchet MS",Arial,sans-serif;color:#1e293b}' +
    '.trc-card.trc-live .trc-bar{display:flex}' +
    '.trc-bar .nx{background:#1d4ed8;color:#fff;border:0;border-radius:999px;padding:10px 20px;font:800 1rem "Trebuchet MS",Arial,sans-serif;cursor:pointer;box-shadow:0 4px 12px rgba(29,78,216,.3)}' +
    '.trc-bar .rq{background:none;border:0;color:#1d4ed8;font:700 .9rem "Trebuchet MS",Arial,sans-serif;text-decoration:underline;cursor:pointer;padding:0}' +
    '.trc-side{position:fixed;top:0;right:0;bottom:0;width:min(540px,92vw);background:#fff;box-shadow:-16px 0 40px rgba(0,0,0,.25);transform:translateX(105%);transition:transform .35s;z-index:2000;display:flex;flex-direction:column;font-family:"Trebuchet MS","Segoe UI",Arial,sans-serif;color:#0f172a}' +
    '.trc-side.open{transform:none}.trc-side header{display:flex;justify-content:space-between;align-items:center;padding:10px 14px;border-bottom:1px solid #e2e8f0;font-weight:900}' +
    '.trc-side header button{border:0;background:#0f172a;color:#fff;border-radius:999px;width:36px;height:36px;font-size:18px;cursor:pointer}' +
    '.trc-sb{flex:1;overflow:auto;padding:20px 22px 30px}.trc-sb .hd{display:flex;gap:16px;align-items:center}.trc-sb .trc-ph{width:84px;height:84px;border-radius:18px;font-size:28px}' +
    '.trc-sb h2{margin:0;font-size:1.45rem;line-height:1.15}.trc-sb .tags{display:flex;flex-wrap:wrap;gap:6px;margin:14px 0}.trc-sb .tags span{background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46;border-radius:999px;padding:3px 10px;font-weight:800;font-size:.85rem}' +
    '.trc-sb p{line-height:1.55;white-space:pre-line}.trc-sb .gal{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:10px}.trc-sb .gal img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px}' +
    '.trc-sb .trc-bt button{padding:12px;font-size:1.02rem}.trc-sb a.full{display:inline-block;margin-top:16px;font-weight:800;color:#1d4ed8}';

  var here = null, geo = ld('tc_ring_geo2') || {}, cache = {}, active = null, side = null;
  function loc() { var s = ld('texcontractor-location') || {}; return s; }

  async function zipLookup(z) { var r = await fetch('https://api.zippopotam.us/us/' + z); if (!r.ok) return null; var d = await r.json(), p = d && d.places && d.places[0]; return p ? { zip: z, city: p['place name'], state: p['state abbreviation'], lat: +p.latitude, lng: +p.longitude } : null; }
  async function ensureHere() {
    if (here) return here;
    // owner 12-01: the visitor types the ZIP in the photo the first time (remembered after that)
    var c = ld('tc_ring_zip'), s = loc(), z = String(s.zip || '').replace(/\D/g, '').slice(0, 5);
    // a ZIP the visitor typed in the site's search bar counts too (not the automatic guess from the connection)
    if (z.length === 5 && !s.guess && (!c || c.zip !== z)) { try { var v = await zipLookup(z); if (v) { sv('tc_ring_zip', v); c = v; } } catch (_) {} }
    if (c && c.zip) here = c;
    return here;
  }
  // owner 12-11 speed: city coordinates ship with the site (/geo/<state>.json) — no outside geocoding on open
  var sgeo = {}, sgeoSt = {};
  function loadStateGeo(st) { var s = String(st || '').toLowerCase(); if (!s) return Promise.resolve(); if (!sgeoSt[s]) sgeoSt[s] = fetch('https://rryehtaskbjnfbodymjj.supabase.co/storage/v1/object/public/texcontractor-media/62ac5967-72fb-4a0d-8735-322b40d8ebb2/site-geo/' + s + '.json').then(function (r) { return r.ok ? r.json() : {}; }).then(function (d) { Object.keys(d || {}).forEach(function (c) { sgeo[s + '|' + c] = d[c]; }); }).catch(function () {}); return sgeoSt[s]; }
  async function cityGeo(city, state) { var k = (state + '|' + city).toLowerCase(); if (k in sgeo) return sgeo[k]; if (k in geo) return geo[k]; var v = null; try { var r = await fetch('https://api.zippopotam.us/us/' + encodeURIComponent(state.toLowerCase()) + '/' + encodeURIComponent(city.toLowerCase())); if (r.ok) { var d = await r.json(), ps = (d && d.places) || []; if (ps.length) v = ps.map(function (p) { return [+p.latitude, +p.longitude]; }); } } catch (_) { return null; } geo[k] = v; sv('tc_ring_geo2', geo); return v; }
  async function rest(path, params) { var out = []; for (var off = 0; off < 4000; off += 1000) { var q = new URLSearchParams(params); q.set('limit', '1000'); q.set('offset', String(off)); var r = await fetch(SB + '/rest/v1/' + path + '?' + q, { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } }); if (!r.ok) throw new Error('load ' + r.status); var rows = await r.json(); out = out.concat(rows); if (rows.length < 1000) break; } return out; }
  async function loadState(svc, state) {
    var blocked = new Set((ld('texcontractor-blocked-providers') || []).map(String));
    // owner 12-11: a slow/failed load must NOT look like 'no pros here' (that pulled Shreveport LA roofers into Arlington) -> retry once, then report failure
    var get = function (path, params) { return rest(path, params).catch(function () { return new Promise(function (r) { setTimeout(r, 800); }).then(function () { return rest(path, params); }); }); };
    var a = get('texcontractor_public_services', { select: 'id,owner_id,display_name,city,state,service,profile_photo_path,avail_from,avail_to,accepts_cam', is_published: 'eq.true', service: 'eq.' + svc, state: 'ilike.' + state });
    var b = get('texcontractor_approved_imported_directory', { select: 'id,business_name,city,state,service', service: 'eq.' + svc, state: 'ilike.' + state }).catch(function () { return []; });
    var res = await Promise.all([a, b]), pros = [];
    res[0].forEach(function (p) { if (blocked.has(String(p.id))) return; var imp = IMPORT_OWNERS.some(function (o) { return String(p.owner_id || '').indexOf(o) === 0; }); pros.push({ kind: 's', id: p.id, name: p.display_name || 'Local pro', city: p.city || '', state: p.state || state, photo: media(p.profile_photo_path), tier: imp ? 1 : 0, cam: !!p.accepts_cam, af: p.avail_from, at: p.avail_to }); });
    res[1].forEach(function (p) { if (blocked.has(String(p.id))) return; pros.push({ kind: 'i', id: p.id, name: p.business_name || 'Local pro', city: p.city || '', state: p.state || state, photo: '', tier: 2 }); });
    return pros;
  }
  async function prosFor(svc) {
    var key = svc + '|' + here.zip; if (cache[key]) return cache[key];
    var all = await loadState(svc, here.state), nb = (NEIGHBORS[here.state] || '').split(' ').filter(Boolean);
    if (all.length < PAGE && nb.length) { var more = await Promise.all(nb.map(function (s) { return loadState(svc, s).catch(function () { return []; }); })); more.forEach(function (m) { all = all.concat(m); }); }
    var cities = {}; all.forEach(function (p) { if (p.city) cities[(p.state + '|' + p.city).toLowerCase()] = [p.city, p.state]; });
    var sts = {}; all.forEach(function (p) { if (p.state) sts[String(p.state).toLowerCase()] = 1; });
    await Promise.race([Promise.all(Object.keys(sts).map(loadStateGeo)), new Promise(function (r) { setTimeout(r, 1500); })]);
    var keys = Object.keys(cities).filter(function (k) { return !(k in sgeo) && !(k in geo); }), i = 0, work = async function () { while (i < keys.length) { var k = keys[i++]; await cityGeo(cities[k][0], cities[k][1]); } };
    if (keys.length) await Promise.race([Promise.all([work(), work(), work(), work(), work(), work()]), new Promise(function (r) { setTimeout(r, 1200); })]);
    // a city name can exist twice in one state (Mansfield / Port Mansfield): use the closest one, never the average
    all.forEach(function (p) { var gk = (p.state + '|' + p.city).toLowerCase(), g = sgeo[gk] || geo[gk]; p.mi = g && g.length ? Math.min.apply(null, g.map(function (q) { return miles(here.lat, here.lng, q[0], q[1]); })) : (p.city.toLowerCase() === String(here.city).toLowerCase() ? 3 : 150); });
    var band = function (m) { return m <= 15 ? 0 : m <= 30 ? 1 : m <= 60 ? 2 : m <= 120 ? 3 : 4; };
    all.sort(function (x, y) { return band(x.mi) - band(y.mi) || x.tier - y.tier || x.mi - y.mi; });
    cache[key] = all; return all;
  }

  function svcOf(card) { var t = (card.querySelector('.service-title') || {}).textContent || ''; t = t.trim(); var img = card.querySelector('img'); if (img && img.alt && ALIAS[img.alt]) return ALIAS[img.alt]; return ALIAS[t] || t || (img && img.alt) || ''; } // the title is the service name (a photo's alt can be a description, e.g. babysitting)
  // same pictures the site already uses for pros without a photo: trade cartoon, or the state flag
  function avatarOf(card, p) {
    var ic = ''; try { ic = window.TexStateAvatar ? TexStateAvatar.tradeIcon({ service: svcOf(card), key: p.kind + p.id, name: p.name }) : ''; } catch (_) {}
    if (ic) return ic;
    var c = String(p.state || '').trim().toUpperCase(); return /^[A-Z]{2}$/.test(c) ? 'state-flags/' + c.toLowerCase() + '.svg' : '';
  }
  function profUrl(p) { return 'profile.html?' + (p.kind === 'i' ? 'imported=' : 'contractor=') + encodeURIComponent(p.id); }
  function phHtml(p, card) { var pic = p.photo || (card ? avatarOf(card, p) : ''); return pic ? '<div class="trc-ph" style="background:#e2e8f0 url(&quot;' + esc(pic) + '&quot;) center/cover"></div>' : '<div class="trc-ph" style="background:' + color(p.name) + '">' + esc(initials(p.name)) + '</div>'; }
  function where(p) { return esc(p.city) + (p.city ? ', ' : '') + esc(p.state) + (p.mi < 150 ? ' · about ' + Math.max(1, Math.round(p.mi)) + ' mi' : ''); }

  function setup(card) {
    var wrap = card.querySelector('.img-wrapper'); if (!wrap) return;
    card.classList.add('trc-card');
    var st = { all: null, off: 0, t: 0, raf: 0, sel: null, hold: false, paused: false, token: 0, items: [] }; card._trc = st;
    var layer = document.createElement('div'); layer.className = 'trc-layer'; layer.innerHTML = '<div class="trc-orbit"></div><div class="trc-mid"></div>'; wrap.appendChild(layer);
    var bar = document.createElement('div'); bar.className = 'trc-bar'; bar.innerHTML = '<span class="cnt"></span><button type="button" class="nx">Next ' + PAGE + ' pros ›</button><button type="button" class="rq">Not sure? Post one request</button>';
    card.appendChild(bar);
    // clicks inside the photo or the bar stay on this page; the service NAME still opens the service page
    card.addEventListener('click', function (e) {
      if (!e.target.closest('.img-wrapper,.trc-bar')) return;
      e.preventDefault();
      var b = e.target.closest('button');
      if (b && b.classList.contains('nx')) { st.off = st.off + st.page < st.all.length ? st.off + st.page : 0; draw(card); return; }
      if (b && b.classList.contains('rq')) { location.href = 'requests.html?post=1&service=' + encodeURIComponent(svcOf(card)) + '&src=ring_catalog'; return; }
      if (!e.target.closest('.trc-box,.trc-av')) { if (st.sel) closeInfo(card); else if (!card.querySelector('.trc-mid').innerHTML) location.href = card.getAttribute('href') || 'contractor.html'; }
    });
    // owner 12-03: like ProsRing, pointing at a circle (or touching it) pauses the turning; it goes on after
    // owner 12-03 20:35: one circle at a time (several turning together makes people dizzy): point at a circle -> its pros come and turn; move to another -> the old one goes away
    card.addEventListener('mouseenter', function () { activate(card); });
    card.addEventListener('touchstart', function () { st.hold = true; card.classList.add('trc-hold'); clearTimeout(st.ht); st.ht = setTimeout(function () { if (!st.sel) { st.hold = false; card.classList.remove('trc-hold'); } }, 2500); }, { passive: true });
  }
  function activate(card) { if (active && active !== card && active._trc) stop(active); active = card; card._trc.paused = false; go(card); }
  function closeInfo(card) { var st = card._trc; st.sel = null; st.hold = false; card.classList.remove('trc-dim', 'trc-hold'); card.querySelector('.trc-mid').innerHTML = ''; card.querySelectorAll('.trc-av.sel').forEach(function (x) { x.classList.remove('sel'); }); }
  var asking = null, seen = new Set();
  function askZip(card) {
    if (asking && asking !== card && document.body.contains(asking)) return;
    asking = card; card.classList.add('trc-dim');
    var mid = card.querySelector('.trc-mid');
    mid.innerHTML = '<div class="trc-box dark"><b class="q">Please add your ZIP code to show the technicians around you</b><input inputmode="numeric" maxlength="5" placeholder="75052" aria-label="ZIP code"><small></small></div>';
    var inp = mid.querySelector('input'), msg = mid.querySelector('small'); setTimeout(function () { inp.focus(); }, 30);
    var sz = String(loc().zip || '').replace(/\D/g, '').slice(0, 5); if (sz.length === 5) inp.placeholder = sz;
    inp.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); });
    inp.addEventListener('input', async function () {
      var z = inp.value.replace(/\D/g, '').slice(0, 5); inp.value = z; if (z.length < 5) { msg.textContent = ''; return; }
      msg.textContent = 'Checking…'; var v = null; try { v = await zipLookup(z); } catch (_) {}
      if (!v) { msg.textContent = 'We could not find this ZIP code.'; return; }
      here = v; sv('tc_ring_zip', v);
      var s = loc(); s.zip = v.zip; s.city = v.city; s.state = v.state; sv('texcontractor-location', s);
      mid.innerHTML = ''; card.classList.remove('trc-dim'); asking = null; activate(card);
    });
  }
  async function go(card) {
    var st = card._trc; st.paused = false;
    if (card.classList.contains('trc-live')) return;
    var my = ++st.token;
    if (!(await ensureHere())) { if (my === st.token) askZip(card); return; }
    if (my !== st.token) return;
    var mid = card.querySelector('.trc-mid');
    if (!st.all) {
      mid.innerHTML = '<div class="trc-box dark" style="width:auto">Finding pros near ' + esc(here.city) + '…</div>';
      var all = [], failed = false; try { all = await prosFor(svcOf(card)); } catch (_) { failed = true; }
      if (my !== st.token) return;
      if (failed) { mid.innerHTML = '<div class="trc-box dark">Connection is slow. <a href="#" style="color:#facc15;font-weight:900">Tap to try again</a></div>'; mid.querySelector('a').addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); mid.innerHTML = ''; activate(card); }); return; }
      st.all = all.filter(liveNow).concat(all.filter(function (p) { return !liveNow(p); })); st.off = 0; mid.innerHTML = '';
    }
    if (!st.all.length) { mid.innerHTML = '<div class="trc-box dark">No pros listed near you yet.<br><a style="color:#facc15;font-weight:900" href="requests.html?post=1&service=' + encodeURIComponent(svcOf(card)) + '&src=ring_catalog">Post a request</a></div>'; return; }
    card.classList.add('trc-live'); draw(card); spin(card);
  }
  function stop(card) { var st = card._trc; st.token++; cancelAnimationFrame(st.raf); st.hold = false; if (asking === card) asking = null; card.classList.remove('trc-live', 'trc-dim', 'trc-hold'); card.querySelector('.trc-orbit').innerHTML = ''; card.querySelector('.trc-mid').innerHTML = ''; st.sel = null; st.items = []; }
  function draw(card) {
    var st = card._trc, w0 = card.querySelector('.img-wrapper'); st.page = PAGE;
    var list = st.all.slice(st.off, st.off + st.page), orb = card.querySelector('.trc-orbit'); orb.innerHTML = ''; closeInfo(card);
    card.querySelector('.trc-bar .cnt').textContent = 'Showing pros ' + (st.off + 1) + '–' + (st.off + list.length) + ' of ' + st.all.length + ' near you';
    var nx = card.querySelector('.trc-bar .nx'); nx.textContent = st.all.length > st.page ? (st.off + st.page < st.all.length ? 'Next ' + Math.min(st.page, st.all.length - st.off - st.page) + ' pros ›' : 'Back to the closest ›') : ''; nx.style.display = st.all.length > st.page ? '' : 'none';
    st.items = list.map(function (p) {
      var a = document.createElement('div'); a.className = 'trc-av' + (liveNow(p) ? ' trc-on' : ''); a.title = p.name;
      var pic = p.photo || avatarOf(card, p);
      if (pic) { a.style.backgroundImage = 'url("' + pic + '")'; a.style.backgroundColor = '#e2e8f0'; } else { a.textContent = initials(p.name); a.style.background = color(p.name); }

      if (p.cam) { a.title = p.name + ' · Gives estimates on the cam'; var cb = document.createElement('i'); cb.className = 'trc-cam'; cb.title = 'Gives estimates on the cam'; a.appendChild(cb); }
      a.addEventListener('mouseenter', function () { st.hold = true; card.classList.add('trc-hold'); }); a.addEventListener('mouseleave', function () { if (!st.sel) { st.hold = false; card.classList.remove('trc-hold'); } });
      a.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); pick(card, p, a); });
      orb.appendChild(a); return a;
    });
    place(card);
  }
  // owner 12-02: pros who signed up themselves flash green while available (own hours CT; none set = 8am-7pm)
  function liveNow(p) {
    if (p.tier !== 0) return false;
    var f = p.af, t = p.at; if (f == null || t == null) { f = 8; t = 19; } f = +f; t = +t;
    if (f === 0 && t >= 24) return true; if (f === t) return false; // same from/to = never live (owner-hidden)
    return true; // Owner 12-10: registered pros always glow green (priority); availability shows on their profile
    var h; try { h = +new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', hour: 'numeric', hourCycle: 'h23' }).format(new Date()) % 24; } catch (_) { h = new Date().getHours(); }
    return f < t ? (h >= f && h < t) : (h >= f || h < t);
  }
  function place(card) {
    var st = card._trc, w = card.querySelector('.img-wrapper'), W = w.clientWidth, R = W / 2 + 6, n = st.items.length, base = st.t * 0.0054 - Math.PI / 2;
    st.items.forEach(function (a, i) { var ang = base + (i / n) * Math.PI * 2; a.style.left = (W / 2 + R * Math.cos(ang)) + 'px'; a.style.top = (W / 2 + R * Math.sin(ang)) + 'px'; });
  }
  function spin(card) {
    var st = card._trc; cancelAnimationFrame(st.raf); var last = performance.now();
    (function f(now) { if (!card.classList.contains('trc-live')) return; var dt = now - last; last = now; if (!st.sel && !st.paused && !st.hold) { st.t += dt * 0.013; place(card); } st.raf = requestAnimationFrame(f); })(last);
  }
  function pick(card, p, a) {
    document.querySelectorAll('.trc-card').forEach(function (c) { if (c !== card && c._trc && c._trc.sel) closeInfo(c); });
    var st = card._trc; st.sel = p; st.hold = true; card.classList.add('trc-dim', 'trc-hold'); card.querySelectorAll('.trc-av.sel').forEach(function (x) { x.classList.remove('sel'); }); a.classList.add('sel');
    var mid = card.querySelector('.trc-mid');
    mid.innerHTML = '<div class="trc-box"><button type="button" class="trc-x" aria-label="Close">✕</button><div class="trc-who">' + phHtml(p, card) + '<div><div class="trc-nm">' + esc(p.name) + '</div><div class="trc-mt">' + where(p) + '</div></div></div>' +
      '<div class="trc-bt"><button class="trc-t" type="button">💬 Text</button><button class="trc-c" type="button">📞 Call</button></div><div class="trc-num" hidden></div><button class="trc-pf" type="button">View full profile</button></div>';
    var box = mid.querySelector('.trc-box');
    box.querySelector('.trc-t').addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); contact(card, p, 'text', this, box); });
    box.querySelector('.trc-c').addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); contact(card, p, 'call', this, box); });
    box.querySelector('.trc-x').addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); closeInfo(card); });
    box.querySelector('.trc-pf').addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); openSide(card, p); });
  }
  function sideEl() {
    if (side) return side;
    side = document.createElement('aside'); side.className = 'trc-side'; side.setAttribute('aria-hidden', 'true');
    side.innerHTML = '<header><span>Pro profile</span><button type="button" aria-label="Close">✕</button></header><div class="trc-sb"></div>';
    document.body.appendChild(side);
    side.querySelector('header button').addEventListener('click', function () { side.classList.remove('open'); side.setAttribute('aria-hidden', 'true'); });
    return side;
  }
  async function openSide(card, p) {
    var s = sideEl(), b = s.querySelector('.trc-sb');
    b.innerHTML = '<div class="hd">' + phHtml(p, card) + '<div><h2>' + esc(p.name) + '</h2><div class="trc-mt">' + esc(svcOf(card)) + '<br>📍 ' + where(p) + '</div></div></div><div class="more">Loading…</div>' +
      '<div class="trc-bt"><button class="trc-t" type="button">💬 Text</button><button class="trc-c" type="button">📞 Call</button></div><div class="trc-num" hidden></div>' +
      '<a class="full" href="' + profUrl(p) + '" target="_blank" rel="noopener">Open the full profile page ↗</a>';
    b.querySelector('.trc-t').onclick = function () { contact(card, p, 'text', this, b); };
    b.querySelector('.trc-c').onclick = function () { contact(card, p, 'call', this, b); };
    s.classList.add('open'); s.setAttribute('aria-hidden', 'false');
    var more = '';
    try {
      if (p.kind === 's') {
        var r = await fetch(SB + '/rest/v1/texcontractor_public_services?select=years,about,work_photo_paths,insured,licensed,speaks_spanish,background_check,accepts_cam&id=eq.' + encodeURIComponent(p.id), { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } });
        var d = (await r.json())[0] || {}, tags = [], y = String(d.years || '').trim();
        if (/^[1-9]\d?\+?$/.test(y)) tags.push(y + ' years'); if (d.insured) tags.push('Insured'); if (d.licensed) tags.push('Licensed'); if (d.background_check) tags.push('Background check'); if (d.speaks_spanish) tags.push('Habla español'); if (d.accepts_cam) tags.push('📱 Estimates on the cam');
        if (tags.length) more += '<div class="tags">' + tags.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>';
        if (d.about) more += '<p>' + esc(String(d.about).replace(/(\+?1[\s.\-]*)?\(?\d{3}\)?[\s.\-]*\d{3}[\s.\-]*\d{4}\b/g, '')) + '</p>';
        var w = Array.isArray(d.work_photo_paths) ? d.work_photo_paths : [];
        if (w.length) more += '<b>Work photos</b><div class="gal">' + w.slice(0, 6).map(function (x) { return '<img loading="lazy" alt="Work photo" src="' + esc(media(x)) + '">'; }).join('') + '</div>';
      } else more = '<div class="tags"><span>Local provider</span></div>';
    } catch (_) {}
    var m = b.querySelector('.more'); if (m) m.innerHTML = more;
  }
  async function contact(card, p, how, btn, box) {
    var old = btn.textContent; btn.textContent = 'One moment…';
    try {
      await need('tex-quick-signup.js?v=20261123b', function () { return window.TexQuickSignup; });
      await need('tex-sms-message.js?v=20261203b', function () { return window.TexSmsMessage; });
      await need('tex-sms-open.js?v=20261123c', function () { return window.texOpenSms; });
      var token = window.TexAuth ? await TexAuth.getAccessToken() : null;
      if (!token) { if (!(window.TexQuickSignup && await TexQuickSignup.require({ name: p.name }))) { btn.textContent = old; return; } token = await TexAuth.getAccessToken(); if (!token) { btn.textContent = old; return; } }
      var r = await fetch(SB + '/rest/v1/rpc/' + (p.kind === 'i' ? 'texcontractor_imported_phone' : 'get_contractor_phone'), { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, body: JSON.stringify(p.kind === 'i' ? { p_id: p.id } : { p_service_id: p.id }) });
      if (!r.ok) throw 0; var rows = await r.json();
      var phone = String(p.kind === 'i' ? (typeof rows === 'string' ? rows : (rows && rows.phone) || '') : (rows && rows[0] && rows[0].phone) || '').replace(/[^\d+]/g, '');
      if (!phone) throw 0;
      btn.textContent = old;
      try { window.texVisit && texVisit(how === 'text' ? 'ring_text' : 'ring_call'); } catch (_) {}
      if (how === 'text') { var msg = window.TexSmsMessage ? TexSmsMessage({ name: p.name, service: svcOf(card), person: p.kind !== 'i', profileUrl: 'https://texcontractor.com/' + profUrl(p) }) : ''; if (window.texOpenSms) texOpenSms(phone, msg, {}); else location.href = 'sms:' + phone + '?body=' + encodeURIComponent(msg); }
      else { var dg = phone.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, ''), f = dg.length === 10 ? '(' + dg.slice(0, 3) + ') ' + dg.slice(3, 6) + '-' + dg.slice(6) : phone, n = box.querySelector('.trc-num'); n.hidden = false; n.innerHTML = '📞 <a href="tel:' + esc(phone) + '">' + esc(f) + '</a>'; }
    } catch (_) { btn.textContent = old; alert('This pro\'s number is not available right now. Try another pro or post a request.'); }
  }

  function init() {
    var grid = document.querySelector('.services-grid'); if (!grid) return;
    need('tex-state-avatar.js?v=20261129lazy', function () { return window.TexStateAvatar; });
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    document.documentElement.classList.add('trc-on');
    // owner 12-11: in every catalog ring a gold/orange neon ring visits 6 other pros: ~4.5 s on each, next every 8-10 s, then stops; signed-up pros keep their blue ring
    (function roam() {
      document.querySelectorAll('.trc-orbit').forEach(function (o) {
        var now = Date.now(), n = +(o.dataset.roamN || 0);
        if (!o.querySelector('.trc-av')) return;
        if (!o.dataset.roamAt) { o.dataset.roamAt = String(now + 1500 + Math.random() * 4000); return; }
        if (n >= 6 || +o.dataset.roamAt > now) return;
        o.dataset.roamAt = String(now + 8000 + Math.random() * 2000); o.dataset.roamN = String(n + 1);
        var last = o.querySelector('.trc-av.trc-roam'); if (last) last.classList.remove('trc-roam');
        var pool = [].slice.call(o.querySelectorAll('.trc-av:not(.trc-on)')).filter(function (a) { return a !== last && a.dataset.roamed !== '1'; });
        if (!pool.length) return;
        var pick = pool[Math.floor(Math.random() * pool.length)]; pick.classList.add('trc-roam'); pick.dataset.roamed = '1';
        setTimeout(function () { pick.classList.remove('trc-roam'); }, 4500);
      });
      setTimeout(roam, 1000);
    })();
    grid.querySelectorAll('.service-card').forEach(setup);
    // owner 12-03: tap anywhere outside the pro's box (empty space, side of the page) -> the box closes and you stay here
    document.addEventListener('click', function (e) { if (e.target.closest('.trc-box,.trc-av,.trc-side')) return; grid.querySelectorAll('.trc-card').forEach(function (c) { if (c._trc && c._trc.sel && !c.contains(e.target)) closeInfo(c); }); }, true);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') grid.querySelectorAll('.trc-card').forEach(function (c) { if (c._trc && c._trc.sel) closeInfo(c); }); });
    // owner 12-03: the pros come around every circle on screen by themselves (no need to point first)
    if (MOBILE && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (en) { var c = en.target; if (!c._trc) return; if (en.isIntersecting) { seen.add(c); activate(c); } else { seen.delete(c); if (active === c) { stop(c); active = null; } } }); }, { threshold: 0.6 });
      grid.querySelectorAll('.trc-card').forEach(function (c) { io.observe(c); });
    }
    window.addEventListener('resize', function () { grid.querySelectorAll('.trc-card.trc-live').forEach(place); });
    window.dispatchEvent(new Event('resize'));
  }
  if (document.readyState !== 'loading') init(); else document.addEventListener('DOMContentLoaded', init);
})();
