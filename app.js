/* ProsRing — one page: issue → ZIP → ring of real pros → text/call (phone code) or post a request.
   Data: the TexContractor database (same pros, same pictures). Pros stay hidden until issue + ZIP are given. */
(function () {
  'use strict';
  var SB = 'https://rryehtaskbjnfbodymjj.supabase.co';
  var KEY = 'sb_publishable_10LgFmHximAplWyQXKNopw_2peqDb7r';
  var IMPORT_OWNERS = ['6d83440a', '6e632781']; // listings imported by the team (verified ads) — not self-signed
  var REQ_BUCKET = 'texcontractor-requests';
  var $ = function (id) { return document.getElementById(id); };
  var isPhone = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);

  // ---------- services (DB names → what people say) ----------
  var SERVICES = [
    ['Central Air Conditioning Repair or Maintenance', 'AC repair', 'air conditioning cooling cool cold warm hot hvac a/c freon compressor thermostat unit'],
    ['Heating System Repair or Maintenance', 'Heating / furnace', 'heater furnace heat hvac'],
    ['Plumbing Pipe Repair', 'Plumbing / leaks', 'plumber pipe leak leaky leaking water heater faucet toilet sink shower burst'],
    ['Plumbing Drain Repair', 'Clogged drain', 'drain clog clogged sewer plumber backed slow'],
    ['Electrical and Wiring Repair', 'Electrical', 'electrician wiring outlet breaker power lights light switch sparks panel'],
    ['Handyman', 'Handyman', 'fix repair odd jobs'],
    ['Roof Repair or Maintenance', 'Roofing / roof repair', 'roofer roofing roof leak shingles storm hail'],
    ['Garage Door Repair', 'Garage door', 'garage opener spring stuck door wont open'],
    ['Appliance Repair or Maintenance', 'Appliance repair', 'washer dryer fridge refrigerator dishwasher oven stove microwave freezer ice cold'],
    ['Lawn Mower, Water Pump & Outdoor Equipment Repair', 'Lawn mower repair', 'mower lawnmower small engine pump equipment start blade'],
    ['Outdoor Landscaping and Design', 'Lawn & landscaping', 'yard lawn grass landscaping gardening'],
    ['Tree Trimming and Removal', 'Tree trimming', 'tree removal stump'],
    ['House Cleaning', 'House cleaning', 'maid cleaner clean'],
    ['Carpet Cleaning', 'Carpet cleaning', 'carpet rug steam'],
    ['Pest Control Services', 'Pest control', 'bugs roaches termites exterminator rats'],
    ['Interior Painting', 'Painting', 'painter paint walls'],
    ['Drywall Repair and Texturing', 'Drywall repair', 'sheetrock wall hole texture'],
    ['Floor Installation or Replacement', 'Flooring', 'floor tile wood laminate vinyl'],
    ['Fence and Gate Installation', 'Fence & gate', 'fence gate'],
    ['Concrete Installation', 'Concrete', 'driveway slab patio cement'],
    ['Home Foundation Repair', 'Foundation repair', 'foundation crack slab'],
    ['Bathroom Remodel', 'Bathroom remodel', 'bathroom shower tub remodel'],
    ['Deck or Porch Remodel or Addition', 'Deck & porch', 'deck porch patio'],
    ['General Contracting', 'General contractor', 'contractor remodel build addition'],
    ['Door Installation', 'Door installation', 'door install'],
    ['Window Repair', 'Window repair', 'window glass'],
    ['Lock Installation and Repair', 'Locksmith', 'lock key locked out locksmith'],
    ['Gutter Cleaning and Maintenance', 'Gutters', 'gutter'],
    ['Pressure Washing', 'Pressure washing', 'power wash'],
    ['Swimming Pool Cleaning & Maintenance', 'Pool service', 'pool'],
    ['Junk Removal', 'Junk removal', 'haul trash debris'],
    ['Local Moving (under 50 miles)', 'Movers', 'moving move truck'],
    ['Furniture Moving and Heavy Lifting', 'Heavy lifting', 'furniture moving help'],
    ['Furniture Assembly', 'Furniture assembly', 'assemble ikea'],
    ['TV Mounting', 'TV mounting', 'tv mount'],
    ['Lighting Installation', 'Lighting install', 'lights fixture fan'],
    ['Metalwork', 'Welding & metalwork', 'welding welder metal'],
    ['Mobile Auto Mechanic', 'Mobile mechanic', 'car auto mechanic'],
    ['Mobile Auto Detailing', 'Car detailing', 'car wash detail'],
    ['General Automotive Services: Towing, Key Programming, Window Tinting & Tire Services', 'Towing & tires', 'tow tire key car'],
    ['Window Tinting', 'Window tinting', 'tint'],
    ['Upholstery and Furniture Cleaning', 'Upholstery cleaning', 'couch sofa'],
    ['Computer Repair', 'Computer repair', 'laptop pc'],
    ['Home Inspection Consulting', 'Home inspection', 'inspector'],
    ['General Labor and Helpers', 'Helpers & labor', 'labor helper'],
    ['Interior Design', 'Interior design', 'designer'],
    ['Architectural Services', 'Architect', 'plans'],
    ['Notarization', 'Notary', 'notary public'],
    ['Barber & Hair Styling Services', 'Barber & hair', 'haircut hair stylist'],
    ['Dog Grooming', 'Dog grooming', 'pet groomer'],
    ['Dog Training', 'Dog training', 'pet trainer'],
    ['Babysitting & Childcare Services', 'Babysitting', 'childcare nanny'],
    ['Tutoring & Education Services', 'Tutoring', 'tutor'],
    ['Personal Training', 'Personal trainer', 'fitness gym'],
    ['In-Home Nursing Care', 'In-home care', 'nurse caregiver'],
    ['Wedding and Event Photography', 'Photographer', 'photography'],
    ['DJ Services', 'DJ', 'music party'],
    ['Event Planning', 'Event planner', 'party'],
    ['Wedding and Event Makeup', 'Makeup artist', 'makeup'],
    ['Wedding Officiant', 'Wedding officiant', 'officiant'],
    ['Private Taxi & Transportation Services', 'Rides & transport', 'taxi ride driver'],
    ['Specialty Meal Preparation & Dietary Cooking', 'Meal prep / chef', 'cook chef'],
    ['Dog Training & Horse Riding Lessons', 'Horse riding lessons', 'horse']
  ];
  if (window.PR_ES_KW) SERVICES.forEach(function (x) { var k = window.PR_ES_KW[x[0]]; if (k) x[2] += ' ' + k; });
  var LABEL = {}; SERVICES.forEach(function (s) { LABEL[s[0]] = s[1]; });

  // ---------- small helpers ----------
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function digits(s) { return String(s || '').replace(/\D/g, ''); }
  function e164(s) { var d = digits(s); if (d.length === 10) return '+1' + d; if (d.length === 11 && d[0] === '1') return '+' + d; return ''; }
  function fmtPhone(s) { var d = digits(s); if (d.length === 11 && d[0] === '1') d = d.slice(1); return d.length === 10 ? '(' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6) : String(s || ''); }
  function show(id, on) { var e = $(id); if (!e) { try { logErr('missing #' + id); } catch (_) {} return; } e.hidden = !on; }
  // events → our own ProsRing log (admin page). Silent if it fails.
  var SID = (function () { try { var v = sessionStorage.getItem('pr_sid'); if (!v) { v = Math.random().toString(36).slice(2) + Date.now().toString(36); sessionStorage.setItem('pr_sid', v); } return v; } catch (_) { return 'x' + Date.now(); } })();
  var SRC = (function () { try { var q = new URLSearchParams(location.search), s = q.get('utm_source') || q.get('src') || ''; if (!s && document.referrer) { var h = new URL(document.referrer).hostname.replace(/^www\./, ''); if (h && h !== location.hostname) s = h; } return s.slice(0, 60); } catch (_) { return ''; } })();
  var DEVICE = isPhone ? 'mobile' : 'desktop';
  // owner 12-05 21:16: some phones showed an empty page. Report any script error to our log, and never show a frozen 'back' page
  var errSent = 0;
  function logErr(m) { if (errSent++ > 2) return; try { fetch(SB + '/rest/v1/rpc/prosring_log', { method: 'POST', keepalive: true, headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_sid: SID, p_ev: 'view', p_service: null, p_state: null, p_city: null, p_detail: ('jserr ' + m).slice(0, 240), p_device: DEVICE, p_src: SRC || null }) }).catch(function () {}); } catch (_) {} }
  addEventListener('error', function (e) { logErr((e.message || 'error') + ' @' + (e.lineno || '?') + ':' + (e.colno || '?') + ' ' + navigator.userAgent.slice(0, 90)); });
  addEventListener('unhandledrejection', function (e) { var r = e.reason; logErr('promise ' + (r && (r.message || r)) ); });
  addEventListener('pageshow', function (e) { if (e.persisted) location.reload(); });
  // an old copy of the page kept by the phone + today's script = missing parts: load a fresh copy once
  (function () { try { if (!document.getElementById('chips') || !document.getElementById('pb-req') || !document.getElementById('sel-far-post') || !document.getElementById('side-card') || !document.getElementById('mode-sw')) { logErr('stale html ' + navigator.userAgent.slice(0, 80)); if (!sessionStorage.getItem('pr_fresh')) { sessionStorage.setItem('pr_fresh', '1'); location.replace(location.pathname + '?fresh=' + Date.now() + (location.search ? '&' + location.search.slice(1) : '') + location.hash); } } } catch (_) {} })();
  setTimeout(function () { if (!window.__prReady) logErr('not ready after 6s ' + navigator.userAgent.slice(0, 90)); }, 6000);
  var EV = { pr_poll: 'poll', pr_view: 'view', pr_issue: 'issue', pr_zip: 'zip', pr_ring: 'ring', pr_ring_empty: 'ring_empty', pr_pick: 'pick', pr_contact_tap: 'contact_tap', pr_code_sent: 'code_sent', pr_verified: 'verified', pr_contact: 'contact', pr_nudge: 'nudge', pr_req_open: 'req_open', pr_request_posted: 'req_posted', pr_far: 'far', pr_far_post: 'far_post', pr_split_cust: 'split_cust', pr_split_pro: 'split_pro', pr_appad_show: 'appad', pr_appad_click: 'appad_click', pr_cam: 'cam', pr_cam_click: 'cam_click', pr_cam_close: 'cam_close', pr_free_gate: 'free_gate', pr_hire_saved: 'hire', pr_scam_video: 'scam_video', pr_agreement: 'agreement' };
  function track(name, data) {
    try { if (window.gtag) gtag('event', name, data || {}); } catch (_) {}
    var ev = EV[name]; if (!ev) return;
    try {
      fetch(SB + '/rest/v1/rpc/prosring_log', { method: 'POST', keepalive: true, headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_sid: SID, p_ev: ev, p_service: st.service || null, p_state: st.state || null, p_city: st.city || null, p_detail: data ? (['how', 'tier', 'free', 'count', 'pref', 'shown', 'near', 'photos', 'cam', 'vote', 'lang'].filter(function (k) { return data[k] != null; }).map(function (k) { return k + '=' + data[k]; }).join(' ') || null) : null, p_device: DEVICE, p_src: SRC || null }) }).catch(function () {});
    } catch (_) {}
  }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  var NAV0 = (function () { try { return JSON.parse(sessionStorage.getItem('pr_nav') || 'null'); } catch (_) { return null; } })(); // read before the first go() overwrites it
  function store(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); } catch (_) {} }
  function load(k, json) { try { var v = localStorage.getItem(k); return json ? (v ? JSON.parse(v) : null) : v; } catch (_) { return null; } }

  // ---------- auth (Supabase phone code, same accounts as TexContractor) ----------
  var SESSION_KEY = 'prosring_session';
  var session = load(SESSION_KEY, true);
  function authHeaders(token) { return { apikey: KEY, Authorization: 'Bearer ' + (token || KEY), 'Content-Type': 'application/json' }; }
  async function api(path, opts) {
    var r = await fetch(SB + path, opts);
    var txt = await r.text(); var body = null; try { body = txt ? JSON.parse(txt) : null; } catch (_) { body = txt; }
    if (!r.ok) { var m = (body && (body.msg || body.message || body.error_description || body.error)) || ('Error ' + r.status); var er = new Error(m); er.status = r.status; throw er; }
    return body;
  }
  function saveSession(s) {
    if (!s || !s.access_token) { session = null; store(SESSION_KEY, null); renderProfile(); return; }
    session = { access_token: s.access_token, refresh_token: s.refresh_token, expires_at: s.expires_at || (Math.floor(Date.now() / 1000) + (s.expires_in || 3600)), user: s.user || (session && session.user) };
    store(SESSION_KEY, session); renderProfile();
    // owner 12-04: remember this device for this phone, so signing in again here needs no new code (no extra SMS)
    try { var ph = session.user && session.user.phone ? e164(session.user.phone) : ''; if (ph && session.refresh_token) store(REMEMBER_KEY, { phone: ph, rt: session.refresh_token }); } catch (_) {}
  }
  var REMEMBER_KEY = 'prosring_remember';
  try { if (session && session.user && session.user.phone && session.refresh_token && !load(REMEMBER_KEY, true)) store(REMEMBER_KEY, { phone: e164(session.user.phone), rt: session.refresh_token }); } catch (_) {}
  // returns true when this browser already confirmed this phone before and the saved sign-in still works
  async function tryRemembered(phone) {
    var p = e164(phone), r = load(REMEMBER_KEY, true);
    if (!p || !r || r.phone !== p || !r.rt) return false;
    try {
      var s = await api('/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: authHeaders(), body: JSON.stringify({ refresh_token: r.rt }) });
      if (!s || !s.access_token) return false;
      saveSession(s); track('pr_remembered'); return true;
    } catch (e) { if (e && (e.status === 400 || e.status === 401 || e.status === 403)) store(REMEMBER_KEY, null); return false; }
  }
  // owner 12-04: a member who confirmed the phone on this device before is signed back in by itself when they tap Text/Call or post (no phone box, no code)
  async function silentRemembered(phone) { var r = load(REMEMBER_KEY, true); if (!r || !r.phone) return false; if (phone && e164(phone) !== r.phone) return false; return tryRemembered(r.phone); }
  async function token() {
    if (!session) return '';
    if (session.expires_at && session.expires_at - 60 > Date.now() / 1000) return session.access_token;
    try {
      var s = await api('/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: authHeaders(), body: JSON.stringify({ refresh_token: session.refresh_token }) });
      saveSession(s); return s.access_token;
    } catch (e) {
      // owner 12-03: once you confirm your phone you stay signed in. Only sign out when the server really refuses the saved sign-in,
      // never because of a weak signal or a network hiccup.
      if (e && (e.status === 400 || e.status === 401 || e.status === 403)) { saveSession(null); return ''; }
      return session ? session.access_token : '';
    }
  }
  // owner 12-03: one tap sent the code twice (two SMS). Same request again within a few seconds reuses the first one.
  var _inflight = {};
  function once(key, fn) { var x = _inflight[key]; if (x && Date.now() - x.t < 8000) return x.p; var pr = fn(); _inflight[key] = { t: Date.now(), p: pr }; pr.catch(function () { delete _inflight[key]; }); return pr; }
  function sendCode(phone) { var p = e164(phone); return once('otp' + p, function () { return sendCode1(phone); }); }
  function verifyCode(phone, code) { return once('vf' + e164(phone) + digits(code), function () { return verifyCode1(phone, code); }); }
  async function sendCode1(phone) {
    var p = e164(phone); if (!p) throw new Error('Enter a 10-digit U.S. mobile number.');
    await api('/auth/v1/otp', { method: 'POST', headers: authHeaders(), body: JSON.stringify({ phone: p, create_user: true, channel: 'sms', data: { account_intent: 'customer', signup_source: 'prosring' } }) });
    track('pr_code_sent'); return p;
  }
  async function verifyCode1(phone, code) {
    var t = digits(code); if (t.length < 4) throw new Error('Enter the code we texted you.');
    var s = await api('/auth/v1/verify', { method: 'POST', headers: authHeaders(), body: JSON.stringify({ type: 'sms', phone: e164(phone), token: t }) });
    if (!s || !s.access_token) throw new Error('That code did not work. Try again.');
    saveSession(s); track('pr_verified');
    try { var md = (s.user && s.user.user_metadata) || {}; if (!md.prosring_at) { var u = await api('/auth/v1/user', { method: 'PUT', headers: authHeaders(s.access_token), body: JSON.stringify({ data: { prosring_at: new Date().toISOString() } }) }); if (u && u.id) { session.user = u; store(SESSION_KEY, session); } } } catch (_) {}
    try { await api('/rest/v1/rpc/texcontractor_claim_my_phone_listings', { method: 'POST', headers: authHeaders(s.access_token), body: '{}' }); } catch (_) {}
    return s;
  }
  var RESUME_KEY = 'prosring_resume';
  function rememberResume() { store(RESUME_KEY, { service: st.service, zip: st.zip, at: Date.now() }); }
  async function sendEmailLink(email) {
    var e = String(email || '').trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) throw new Error('Enter a valid email address.');
    rememberResume();
    await api('/auth/v1/otp?redirect_to=' + encodeURIComponent(location.origin + '/'), { method: 'POST', headers: authHeaders(), body: JSON.stringify({ email: e, create_user: true, data: { account_intent: 'customer', signup_source: 'prosring' } }) });
    track('pr_code_sent');
  }
  function googleSignIn() {
    rememberResume(); track('pr_google');
    location.assign(SB + '/auth/v1/authorize?provider=google&redirect_to=' + encodeURIComponent(location.origin + '/'));
  }
  // coming back from the email link or Google: the session is in the URL hash
  async function captureLinkSession() {
    if (!location.hash || location.hash.indexOf('access_token=') < 0) return false;
    var v = new URLSearchParams(location.hash.slice(1)), at = v.get('access_token'), rt = v.get('refresh_token');
    history.replaceState({}, document.title, location.pathname + location.search);
    if (!at || !rt) return false;
    var user = null; try { user = await api('/auth/v1/user', { headers: authHeaders(at) }); } catch (_) {}
    saveSession({ access_token: at, refresh_token: rt, expires_at: Number(v.get('expires_at') || 0) || undefined, user: user });
    track('pr_verified');
    try { var md = (user && user.user_metadata) || {}; if (!md.prosring_at) { var u = await api('/auth/v1/user', { method: 'PUT', headers: authHeaders(at), body: JSON.stringify({ data: { prosring_at: new Date().toISOString() } }) }); if (u && u.id) { session.user = u; store(SESSION_KEY, session); renderProfile(); } } } catch (_) {}
    return true;
  }
  function myPhone() { var u = session && session.user; return u ? (u.phone || (u.user_metadata && u.user_metadata.contact_phone) || '') : ''; }
  async function rpc(name, args, needAuth) {
    var t = needAuth ? await token() : '';
    if (needAuth && !t) throw new Error('Please confirm your phone first.');
    return api('/rest/v1/rpc/' + name, { method: 'POST', headers: authHeaders(t), body: JSON.stringify(args || {}) });
  }

  function agreed(boxId, labelId, msgEl) {
    if ($(boxId).checked) { $(labelId).classList.remove('bad'); return true; }
    var l = $(labelId); l.classList.remove('bad'); void l.offsetWidth; l.classList.add('bad');
    if (msgEl) { msgEl.className = 'msg'; msgEl.textContent = 'Please check the box to agree.'; }
    return false;
  }
  ['auth-agree', 'req-agree'].forEach(function (id) { $(id).addEventListener('change', function () { if (this.checked) $(id + '-l').classList.remove('bad'); }); });

  // ---------- layout ----------
  var stage = $('stage');
  var dims = { S: 700, C: 300, av: 52, mobile: false };
  function layout() {
    var w = stage.clientWidth, h = stage.clientHeight, mobile = w <= 640;
    var S = Math.min(w, h, 860);
    var C = mobile ? Math.max(250, Math.min(300, Math.round(S * 0.72))) : Math.max(280, Math.min(330, Math.round(S * 0.44)));
    var av = mobile ? 50 : (S < 640 ? 48 : 56);
    var later = typeof st !== 'undefined' && st && /^(ring|auth|done)$/.test(st.step || '');
    var band = (mobile || later) ? av * 1.2 : Math.max(av * 1.2, Math.min(140, Math.round((S * 0.76 - C) / 2))); // owner 12-05: wider colored ring on computers so the technicians with their tools are big
    dims = { S: S, C: C, av: av, band: band, mobile: mobile };
    document.documentElement.style.setProperty('--band', band + 'px');
    document.documentElement.style.setProperty('--S', S + 'px');
    document.documentElement.style.setProperty('--C', C + 'px');
    document.documentElement.style.setProperty('--av', av + 'px');
    if (ring.list.length) placePros(false);
    try { if (st.sel && $('ring-sel').parentNode === $('side-card') && !dockSel(true)) { dockSel(false); show('ring-pick', false); $('core').classList.add('rqbig'); } } catch (_) {}
    placeTrades();
    placeDd();
  }
  // owner 12-04: 59 trade faces, fixed (decoration only), in two rings between the white circle and the colored ring (phones: hidden once the real pros show)
  var TRADES = 'plumber ac elec mower roof handyman clean appliance garage pest painting locksmith tree heating landscape movers mechanic pool flooring gutter fence window door carpet concrete junk tow welding tv computer drywall deck bathroom foundation lighting pressure tint detailing interior gc inspection architect'.split(' '); // owner 12-05: fewer, bigger faces (one ring), most-needed trades first
  function placeTrades() {
    var box = $('trades'); if (!box) return;
    box.classList.toggle('off', /^(ring|auth|done)$/.test(st.step || '')); // owner 12-05: once the real pros show, the decoration gives them the space (computers too) // owner 12-04: on phones the faces give their place to the 12 real pros
    if (!box.dataset.n) { // one small sprite (37KB) instead of 59 files; faded in only after it has loaded, so the page opens as fast as before
      box.dataset.n = TRADES.length;
      var build = function () { var h = ''; TRADES.forEach(function (t, i) { var cutRows = dims.mobile ? 5 : 2; if (!dims.mobile && i >= 24) return; h += '<i style="background-position:' + (i % 8) / 7 * 100 + '% ' + Math.floor(i / 8) / cutRows * 100 + '%"></i>'; }); box.innerHTML = h; placeTrades(); var im = new Image(); im.onload = function () { box.classList.add('ready'); }; im.src = dims.mobile ? 'img/trades-sprite3.webp' : 'img/trades-sprite4.webp'; };
      if (document.readyState === 'complete') setTimeout(build, 300); else window.addEventListener('load', function () { setTimeout(build, 300); });
      return;
    }
    var band = dims.band, r0 = dims.C / 2, cut = !dims.mobile, gs = Math.round(band * (cut ? 0.9 : 0.86)), gw = cut ? Math.round(gs * 0.8) : gs, gr = r0 + band * (cut ? 0.5 : 0.47), G = [{ r: gr, n: Math.min(TRADES.length, Math.floor(2 * Math.PI * gr / (cut ? gs * 1.06 : gs * 1.08))), s: gs, w: gw }];
    box.classList.toggle('cut', cut); // owner 12-05: computers = whole technician with his tools (no circle), standing around the ring
    var els = box.children, k = 0;
    for (var j = 0; j < els.length; j++) els[j].style.display = 'none';
    G.forEach(function (g) { for (var i = 0; i < g.n && k < els.length; i++, k++) { els[k].style.display = ''; var a = -Math.PI / 2 + i * 2 * Math.PI / g.n, e = els[k]; e.style.width = g.w + 'px'; e.style.height = g.s + 'px'; e.style.left = (g.r * Math.cos(a) - g.w / 2) + 'px'; e.style.top = (g.r * Math.sin(a) - g.s / 2) + 'px'; } });
  }
  window.addEventListener('resize', layout);

  // ---------- state ----------
  var st = { mode: (function(){ try { return localStorage.getItem('pr-mode') === 'co' ? 'co' : 'ind'; } catch (_) { return 'ind'; } })(), service: '', zip: '', city: '', state: '', lat: null, lng: null, sel: null, cnt: 5, pref: 'both', photos: [], afterAuth: null, nudgeTimer: null };
  var ring = { list: [], all: [], page: 0, states: [], token: 0 };

  // owner 12-16: a refresh keeps the visitor on the same screen (same tab only; a new visit starts at the first page)
  function saveNav() { try { var rq = document.getElementById('req'); sessionStorage.setItem('pr_nav', JSON.stringify({ step: document.body.classList.contains('split-on') ? 'split' : st.step, service: st.service, zip: st.zip, sel: st.sel ? String(st.sel.id) + '|' + st.sel.kind : '', req: !!(rq && !rq.hidden) })); } catch (_) {} }
  function go(step) {
    ['s-issue', 's-zip', 's-ring', 's-auth', 's-done', 's-rq'].forEach(function (s) { show(s, s === 's-' + step); });
    if (step !== 'rq') { try { show('rq-wrap', false); document.body.classList.remove('rq-mode'); } catch (_) {} }
    st.step = step;
    if (step !== 'issue' && document.body.classList.contains('split-on')) { document.body.classList.remove('split-on'); try { $('split').hidden = true; } catch (_) {} }
    saveNav();
    try { var fc0 = $('full-card'); if (fc0 && FULL && FULL.el) { fc0.hidden = !((step === 'ring' && st.sel && FULL.el === $('ring-sel')) || (step === 'rq' && FULL.el === $('rq-one'))); document.body.classList.toggle('full-on', !fc0.hidden); } } catch (_) {}
    try { var sc0 = $('side-card'); if (sc0 && $('ring-sel').parentNode === sc0) sc0.hidden = !(step === 'ring' && st.sel); } catch (_) {}
    try { $('trades').classList.toggle('off', /^(ring|auth|done)$/.test(step)); } catch (_) {}
    try { if (!dims.mobile) layout(); } catch (_) {}
    if (step !== 'ring') { try { var hb = $('hello-pros'); if (hb) hb.querySelectorAll('img.stay').forEach(function (im) { im.classList.remove('on'); setTimeout(function () { im.remove(); }, im.classList.contains('cam-ad') ? 3400 : 2800); }); } catch (_) {} }
    if (step === 'zip' || step === 'ring') { try { hello(step); } catch (_) {} }
    document.body.setAttribute('data-step', step); // 12-17: lets the desktop design know the step
    $('core').classList.toggle('wide', step === 'auth');
    $('core').classList.remove('rqbig');
    // owner 12-05 20:56: phone step 1 = a full panel of service buttons (no ring); from the ZIP step on, the ring comes back
    var pg = isPhone && step === 'issue'; document.body.classList.toggle('pgrid', pg);
    // owner 12-05 21:10: on phones, while the pros show, a small pill in the empty space above offers 'Add to home screen'
    try { var inApp = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone; var ap = $('a2hs-pill');
      // owner 12-07: show it only on 2 visits, 6 s each, never over the request form / pro card / sheets
      var a2n = 0; try { a2n = +(localStorage.getItem('pr_a2hs_pill') || 0); } catch (_) {}
      var a2busy = ['req', 'ring-sel', 'a2hs-sheet', 'nudge', 'cam-side'].some(function (id) { var e = document.getElementById(id); return e && !e.hidden; });
      if (isPhone && step === 'ring' && !inApp && !a2busy && (window.__a2shown || a2n < 2) && !window.__a2done) { var nb2 = document.querySelector('.tnav').getBoundingClientRect().bottom; ap.style.top = Math.round(nb2 + 10) + 'px'; ap.hidden = false;
        if (!window.__a2shown) { window.__a2shown = 1; try { localStorage.setItem('pr_a2hs_pill', String(a2n + 1)); } catch (_) {} setTimeout(function () { window.__a2done = 1; ap.hidden = true; }, 6000); } } else ap.hidden = true; } catch (_) {}
    if (pg) { try { var nvb = document.querySelector('.tnav').getBoundingClientRect().bottom; document.documentElement.style.setProperty('--pgtop', Math.round(nvb + 10) + 'px'); } catch (_) {} }
    if (step !== 'ring') hideNudge();
    show('orbit-wrap', step === 'ring' || step === 'auth' || step === 'done');
    if (step === 'issue') closeDd();
    if (step === 'zip') setTimeout(function () { $('zip').focus(); }, 60);
    hintFor(step);
  }
  // soft green hint bubble: shows gently once, and once more if the person is still on that step
  var HINTS = { issue: 'No need to search around.<br><b>All in one place.</b>', zip: '<b>Thousands of pros</b><br>across the US', req: 'You’re almost ready!<br><b>Be ready for a message from your pros.</b>' };
  var hintT = [], hintSeen = {};
  function hintFor(step) {
    hintT.forEach(clearTimeout); hintT = []; hideHint();
    var t = HINTS[step]; if (!t || (hintSeen[step] || 0) >= 2) return;
    if (isPhone && step === 'issue') return;
    var showIt = function () { if (curHintStep() !== step) return; hintSeen[step] = (hintSeen[step] || 0) + 1; if (ARC[step]) { showArc(step === 'zip' ? (st.mode === 'co' ? ARC.zipCo : ARC.zipM) : ARC[step], step); return; } $('bubble-t').innerHTML = t; var b = $('bubble'); placeBubble(b, step); b.hidden = false; b.classList.remove('out'); void b.offsetWidth; b.classList.add('in'); hintT.push(setTimeout(hideHint, 5200)); };
    hintT.push(setTimeout(showIt, 900));
    if ((hintSeen[step] || 0) === 0 && step !== 'req') hintT.push(setTimeout(showIt, 14000));
  }
  function curHintStep() { return !$('req').hidden ? 'req' : st.step; }
  // keep the bubble fully outside the big ring (never hidden behind it)
  function placeBubble(b, step) {
    b.classList.remove('fx'); b.style.left = b.style.top = '';
    var ring = step === 'req' ? $('req-form') : (document.querySelector('.h2') || $('core')); var r = ring.getBoundingClientRect();
    var W = innerWidth, H = innerHeight, sz = W <= 640 ? 118 : 150, gap = 18, x, y;
    if (r.left - sz - gap >= 12) { x = r.left - sz - gap; y = Math.max(76, r.top + r.height * 0.12); }
    else if (r.top - sz - 8 >= 70) { x = (W - sz) / 2; y = r.top - sz - 8; }
    else { x = 12; y = 76; }
    b.classList.add('fx'); b.style.left = Math.round(x) + 'px'; b.style.top = Math.round(y) + 'px';
  }
  // big gradient words that wrap over the top of the big ring, stay a few seconds, then fade
  var ARC = { issue: 'Top Rated Local Pros', zip: 'Thousands of pros across the US', zipM: 'No calls or texts until you message a pro', zipCo: 'Top Rated Companies', ringM: 'Talk to the pro directly. No middleman.', ringCo: 'Top Rated Companies · Tap to call', req: 'Almost ready! Expect a message from your pros.', pickM: 'Choose your pro. Text or call them directly.', pickCo: 'Choose a company. Call them directly.' };
  function showArc(txt, step) {
    var isReq = step === 'req', ring = isReq ? $('req-form') : document.querySelector('.h2'); if (!ring) return;
    var r = ring.getBoundingClientRect(), mob = innerWidth <= 640, stars = step === 'zip' || step === 'ring' || step === 'issue', fs = isReq ? (mob ? 17 : 27) : (stars ? (mob ? 17 : 28) : (mob ? 21 : 34));
    var pick = step === 'ring' && innerWidth <= 640, R = r.width / 2 + (mob ? 12 : 22) + fs * 0.25, R2 = R + fs * 1.35, R3 = R2 + fs * 1.55, RO = pick ? R3 : (stars ? R2 : R), size = Math.ceil(2 * RO + fs * 2 + 20), c = size / 2; // owner 12-13: a line over the stars on the ring, a few seconds
    // tall oval (request form on phones): curve the words around its rounded top
    var cy = r.height > r.width + 4 ? r.top + r.width / 2 : r.top + r.height / 2;
    var a = $('arc'); a.setAttribute('width', size); a.setAttribute('height', size); a.setAttribute('viewBox', '0 0 ' + size + ' ' + size);
    a.classList.toggle('dark', isReq);
    var nv = document.querySelector('.tnav'), nb = (!isReq && nv) ? nv.getBoundingClientRect().bottom + 4 : 0, top0 = cy - c, apex = cy - (pick ? R3 + fs * 0.3 : (stars ? R2 + fs * 0.4 : R)) - fs; if (nb && apex < nb) top0 += nb - apex; // keep the words under the top menu
    a.style.left = Math.round(r.left + r.width / 2 - c) + 'px'; a.style.top = Math.round(top0) + 'px';
    $('arcp').setAttribute('d', 'M ' + (c - R) + ' ' + c + ' A ' + R + ' ' + R + ' 0 0 1 ' + (c + R) + ' ' + c);
    var g = $('arcg'); g.setAttribute('x1', c - R); g.setAttribute('x2', c + R);
    $('arc-x').style.fontSize = fs + 'px'; $('arc-t').textContent = txt;
    var as = $('arc-s'); if (as) { if (stars) { $('arcp2').setAttribute('d', 'M ' + (c - R2) + ' ' + c + ' A ' + R2 + ' ' + R2 + ' 0 0 1 ' + (c + R2) + ' ' + c); as.style.fontSize = Math.round(fs * 1.5) + 'px'; as.removeAttribute('hidden'); } else as.setAttribute('hidden', ''); } // owner 12-10: gold stars over the phone ZIP words
    var ac = $('arc-c'); if (ac) { clearTimeout(st.pickT); ac.classList.remove('gone'); if (pick) { $('arcp3').setAttribute('d', 'M ' + (c - R3) + ' ' + c + ' A ' + R3 + ' ' + R3 + ' 0 0 1 ' + (c + R3) + ' ' + c); ac.style.fontSize = Math.round(fs * 1.05) + 'px'; $('arc-ct').textContent = st.mode === 'co' ? ARC.pickCo : ARC.pickM; ac.removeAttribute('hidden'); st.pickT = setTimeout(function () { ac.classList.add('gone'); }, 4500); } else ac.setAttribute('hidden', ''); }
    a.removeAttribute('hidden'); a.classList.remove('out', 'in'); void a.getBoundingClientRect(); a.classList.add('in');
    if (step !== 'ring') hintT.push(setTimeout(hideArc, isReq ? 15000 : 6500)); // owner 12-10: ring words stay while the pros turn
  }
  function hideArc() { var a = $('arc'); if (a.hasAttribute('hidden')) return; a.classList.remove('in'); a.classList.add('out'); setTimeout(function () { if (a.classList.contains('out')) a.setAttribute('hidden', ''); }, 900); }
  function hideHint() { hideArc(); var b = $('bubble'); if (b.hidden) return; b.classList.remove('in'); b.classList.add('out'); setTimeout(function () { if (b.classList.contains('out')) b.hidden = true; }, 700); }

  // ---------- 1. issue ----------
  var ddIndex = -1;
  var STOP = { not: 1, the: 1, and: 1, for: 1, with: 1, my: 1, is: 1, a: 1, an: 1, of: 1, in: 1, on: 1, to: 1, it: 1, wont: 0, need: 1, help: 1, fix: 1, repair: 0, broken: 1, working: 1, work: 1, please: 1 };
  function matches(q) {
    q = String(q || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9/ ]+/g, ' ').trim();
    if (!q) return SERVICES;
    var words = q.split(/\s+/).filter(function (w) { return w.length >= 2 && !STOP[w]; });
    if (!words.length) return SERVICES;
    var scored = SERVICES.map(function (s, i) {
      var hay = (' ' + s[1] + ' ' + s[0] + ' ' + s[2] + ' ').toLowerCase(), sc = 0;
      words.forEach(function (w) { if (hay.indexOf(' ' + w) >= 0) sc += 2; else if (w.length >= 4 && hay.indexOf(w) >= 0) sc += 1; });
      return { s: s, sc: sc, i: i };
    }).filter(function (x) { return x.sc > 0; });
    scored.sort(function (a, b) { return b.sc - a.sc || a.i - b.i; });
    return scored.map(function (x) { return x.s; });
  }
  // rotating example problems in the empty search box (like the big sites)
  (function () {
    var EX = ['AC not cooling', 'Leaky faucet', 'Garage door stuck', 'Lawn mower won\'t start', 'Clogged drain', 'Roof leak after storm', 'Outlet not working', 'House cleaning', 'Fridge not cold', 'Tree trimming'];
    var inp = $('issue'), k = 0, pos = 0, dir = 1, wait = 0;
    setInterval(function () {
      if (document.hidden || !inp.offsetParent) return; // 12-17: no work while the box is not on screen
      if (document.activeElement === inp || inp.value) { inp.classList.remove('ex'); return; }
      inp.classList.add('ex');
      var t = window.PR_T ? PR_T(EX[k]) : EX[k];
      if (wait > 0) { wait--; return; }
      pos += dir;
      if (pos >= t.length) { dir = -1; wait = 22; }
      if (pos <= 0) { dir = 1; k = (k + 1) % EX.length; wait = 3; }
      inp.placeholder = t.slice(0, Math.max(0, pos)) + (pos < t.length ? '|' : '');
    }, 70);
    inp.addEventListener('focus', function () { inp.classList.remove('ex'); inp.placeholder = window.PR_T ? PR_T('Type your problem…') : 'Type your problem…'; });
  })();
  function openDd() {
    var list = matches($('issue').value);
    var dd = $('dd');
    dd.innerHTML = list.length ? list.map(function (s, i) { var k = SERVICES.indexOf(s); return '<button type="button" class="opt" role="option" data-svc="' + esc(s[0]) + '" id="opt' + i + '"><i class="oi">' + (ICON[k] || '🛠️') + '</i><span>' + esc(String(s[1]).split(' / ')[0]) + '</span></button>'; }).join('')
      : '<p class="hint" style="padding:12px">No match. Try another word, like “leak” or “AC”.</p>';
    dd.hidden = false; ddIndex = -1; $('issue').setAttribute('aria-expanded', 'true'); placeDd();
  }
  function closeDd() { $('dd').hidden = true; $('issue').setAttribute('aria-expanded', 'false'); }
  function placeDd() {
    var dd = $('dd'); if (dd.hidden) return;
    var r = document.querySelector('.combo').getBoundingClientRect();
    var w = Math.min(380, window.innerWidth - 32); // owner 12-06: card list like the phone
    dd.style.position = 'fixed'; dd.style.transform = 'none';
    dd.style.left = Math.max(16, Math.min(window.innerWidth - w - 16, r.left + r.width / 2 - w / 2)) + 'px';
    dd.style.top = (r.bottom + 6) + 'px';
    dd.style.maxHeight = Math.max(200, Math.min(460, window.innerHeight - r.bottom - 64)) + 'px';
  }
  function pickService(svc) {
    st.service = svc; $('issue').value = LABEL[svc] || svc; closeDd();
    $('zip-issue').textContent = LABEL[svc] || svc;
    track('pr_issue', { service: svc });
    go('zip');
    if (/^\d{5}$/.test($('zip').value)) {
      var quick = st.quick; st.quick = false;
      checkZip().then(function () { if (quick && !$('show-btn').disabled) $('show-btn').click(); });
    }
  }
  // owner 12-05 20:52: on phones no typing and no drop-down: big service buttons you flick up/down inside the circle
  var ICON = ['❄️','🔥','🚰','🪠','⚡','🔧','🏠','🚪','🧺','🚜','🌿','🌳','🧹','🧽','🐜','🎨','🧱','🪵','🚧','🏗️','🏚️','🛁','🪑','👷','🚪','🪟','🔑','🌧️','💦','🏊','🗑️','🚚','💪','🪛','📺','💡','🔥','🔩','🚗','🛞','🕶️','🛋️','💻','🔍','🙋','🛋️','📐','✍️','💈','🐕','🦮','🍼','📚','🏋️','🧓','📷','🎧','🎉','💄','💍','🚕','🍲','🐎'];
  function buildChips() {
    var box = $('chips-in'); if (!box || box.childElementCount) return;
    SERVICES.forEach(function (x, i) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.setAttribute('role', 'listitem');
      b.innerHTML = '<i>' + (ICON[i] || '🛠️') + '</i><span></span>'; b.lastChild.textContent = String(x[1]).split(' / ')[0];
      b.addEventListener('click', function () { pickService(x[0]); }); box.appendChild(b);
    });
    var pos = function () { var max = box.scrollHeight - box.clientHeight; $('ch-up').disabled = box.scrollTop < 4; $('ch-dn').disabled = box.scrollTop > max - 4;
      var rowH = box.firstChild ? box.firstChild.offsetHeight + 8 : 48, rows = Math.max(1, Math.floor((box.clientHeight + 8) / rowH)), first = Math.round(box.scrollTop / rowH) * 2 + 1; $('ch-pos').textContent = first + '–' + Math.min(SERVICES.length, first + rows * 2 - 1) + ' of ' + SERVICES.length; };
    window.addEventListener('resize', function () { setTimeout(pos, 100); });
    box.addEventListener('scroll', pos, { passive: true });
    $('ch-up').addEventListener('click', function () { box.scrollBy({ top: -box.clientHeight, behavior: 'smooth' }); });
    $('ch-dn').addEventListener('click', function () { box.scrollBy({ top: box.clientHeight, behavior: 'smooth' }); });
    setTimeout(pos, 50);
  }
  if (isPhone) { document.body.classList.add('chips-on'); show('chips', true); buildChips(); try { document.querySelector('#s-issue .q').textContent = 'What do you need?'; } catch (_) {} if (st.step === 'issue') go('issue'); }
  $('issue').addEventListener('focus', openDd);
  $('issue').addEventListener('input', openDd);
  $('dd-btn').addEventListener('click', function () { if ($('dd').hidden) { $('issue').focus(); openDd(); } else closeDd(); });
  $('issue').addEventListener('keydown', function (e) {
    var opts = $('dd').querySelectorAll('.opt'); if (!opts.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); ddIndex = (ddIndex + (e.key === 'ArrowDown' ? 1 : -1) + opts.length) % opts.length;
      opts.forEach(function (o, i) { o.classList.toggle('on', i === ddIndex); }); opts[ddIndex].scrollIntoView({ block: 'nearest' });
      $('issue').setAttribute('aria-activedescendant', opts[ddIndex].id);
    } else if (e.key === 'Enter') { e.preventDefault(); pickService((opts[ddIndex] || opts[0]).dataset.svc); }
    else if (e.key === 'Escape') closeDd();
  });
  $('dd').addEventListener('mousedown', function (e) { e.preventDefault(); });
  $('dd').addEventListener('click', function (e) { var b = e.target.closest('.opt'); if (b) pickService(b.dataset.svc); });
  document.addEventListener('click', function (e) { if (!e.target.closest('#dd,.combo')) closeDd(); });

  // ---------- 2. ZIP ----------
  var zipCache = load('prosring_zips', true) || {};
  async function zipLookup(zip) {
    if (zipCache[zip]) return zipCache[zip];
    var r = await fetch('https://api.zippopotam.us/us/' + zip);
    if (!r.ok) return null;
    var d = await r.json(); var p = d && d.places && d.places[0]; if (!p) return null;
    var v = { city: p['place name'], state: p['state abbreviation'], lat: +p.latitude, lng: +p.longitude };
    zipCache[zip] = v; store('prosring_zips', zipCache); return v;
  }
  var zipSeq = 0;
  async function checkZip() {
    var z = digits($('zip').value).slice(0, 5); $('zip').value = z; st.zip = z;
    var area = $('zip-area'); area.className = 'area'; $('show-btn').disabled = true;
    if (z.length < 5) { area.textContent = ''; return; }
    var my = ++zipSeq; area.textContent = 'Checking…';
    var v = null; try { v = await zipLookup(z); } catch (_) {}
    if (my !== zipSeq) return;
    if (!v) { area.className = 'area bad'; area.textContent = 'We could not find this ZIP code.'; return; }
    st.city = v.city; st.state = v.state; st.lat = v.lat; st.lng = v.lng; store('prosring_zip', z);
    area.textContent = '📍 ' + v.city + ', ' + v.state;
    $('show-btn').disabled = false;
  }
  $('zip').addEventListener('input', checkZip);
  $('zip').addEventListener('keydown', function (e) { if (e.key === 'Enter' && !$('show-btn').disabled) $('show-btn').click(); });
  // owner 12-09: customer picks Independent pros or Companies (rated 4+, call only)
  function setMode(m) {
    st.mode = m === 'co' ? 'co' : 'ind'; try { localStorage.setItem('pr-mode', st.mode); } catch (_) {}
    document.querySelectorAll('#mode-sw button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-mode') === st.mode); b.setAttribute('aria-pressed', b.getAttribute('data-mode') === st.mode ? 'true' : 'false'); });
    $('show-btn').textContent = st.mode === 'co' ? 'Show me the companies around' : 'Show me the pros around';
  }
  document.querySelectorAll('#mode-sw button').forEach(function (b) { b.addEventListener('click', function () { setMode(b.getAttribute('data-mode')); track('pr_mode', { mode: st.mode }); try { if (st.step === 'zip') { hintT.forEach(clearTimeout); hintT = []; showArc(st.mode === 'co' ? ARC.zipCo : ARC.zipM, 'zip'); } } catch (_) {} }); }); // owner 12-10: stars + words follow the Independent/Companies choice
  setMode(st.mode);
  $('show-btn').addEventListener('click', function () { track('pr_zip', { service: st.service, state: st.state, mode: st.mode }); startRing(); });
  document.querySelectorAll('[data-back]').forEach(function (b) {
    b.addEventListener('click', function () { clearRing(); if (b.dataset.back === 'issue') { st.quick = !!b.dataset.quick; $('issue').value = ''; go('issue'); } else go('zip'); });
  });

  // ---------- 3. ring of real pros ----------
  // owner 12-11: a slow/failed first load must not look like 'no pros' (that pulls in far neighbor states) -> retry twice
  function fetchRetry(path, params) { return fetchAll(path, params).catch(function () { return new Promise(function (r) { setTimeout(r, 700); }).then(function () { return fetchAll(path, params); }); }).catch(function () { return new Promise(function (r) { setTimeout(r, 1500); }).then(function () { return fetchAll(path, params); }); }); }
  async function fetchAll(path, params) {
    var out = [];
    for (var off = 0; off < 5000; off += 1000) {
      var q = new URLSearchParams(params); q.set('limit', '1000'); q.set('offset', String(off));
      var rows = await api('/rest/v1/' + path + '?' + q.toString(), { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } });
      out = out.concat(rows || []); if (!rows || rows.length < 1000) break;
    }
    return out;
  }
  var geoCache = load('prosring_geo2', true) || {};
  // owner 12-11 speed: city coordinates ship with the site (/geo/<state>.json) so "Go" needs no outside geocoding
  var staticGeo = {}, geoStates = {};
  function loadStateGeo(state) {
    var s = String(state || '').toLowerCase(); if (!s) return Promise.resolve();
    if (!geoStates[s]) geoStates[s] = fetch('https://rryehtaskbjnfbodymjj.supabase.co/storage/v1/object/public/texcontractor-media/62ac5967-72fb-4a0d-8735-322b40d8ebb2/site-geo/' + s + '.json').then(function (r) { return r.ok ? r.json() : {}; }).then(function (d) { Object.keys(d || {}).forEach(function (c) { staticGeo[s + '|' + c] = d[c]; }); }).catch(function () {});
    return geoStates[s];
  }
  async function cityGeo(city, state) {
    var k = (state + '|' + city).toLowerCase();
    if (k in staticGeo) return staticGeo[k];
    if (k in geoCache) return geoCache[k];
    var v = null;
    try {
      var r = await fetch('https://api.zippopotam.us/us/' + encodeURIComponent(state.toLowerCase()) + '/' + encodeURIComponent(city.toLowerCase()));
      if (r.ok) { var d = await r.json(); var ps = (d && d.places) || []; if (ps.length) { v = ps.map(function (p) { return [+p.latitude, +p.longitude]; }); } }
    } catch (_) { return null; }
    geoCache[k] = v; try { localStorage.setItem('prosring_geo2', JSON.stringify(geoCache)); } catch (_) {}
    return v;
  }
  function miles(a, b, c, d) {
    var R = 3958.8, t = Math.PI / 180, x = (c - a) * t, y = (d - b) * t;
    var h = Math.sin(x / 2) * Math.sin(x / 2) + Math.cos(a * t) * Math.cos(c * t) * Math.sin(y / 2) * Math.sin(y / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  function mediaUrl(p) { return p ? SB + '/storage/v1/object/public/texcontractor-media/' + String(p).split('/').map(encodeURIComponent).join('/') : ''; }

  var NEIGHBORS = {AL:'FL GA MS TN',AZ:'CA NV UT NM CO',AR:'LA MS TN MO OK TX',CA:'OR NV AZ',CO:'WY NE KS OK NM AZ UT',CT:'NY MA RI',DE:'MD PA NJ',DC:'MD VA',FL:'AL GA',GA:'FL AL TN NC SC',ID:'WA OR NV UT WY MT',IL:'WI IA MO KY IN',IN:'IL MI OH KY',IA:'MN WI IL MO NE SD',KS:'NE MO OK CO',KY:'IL IN OH WV VA TN MO',LA:'TX AR MS',ME:'NH',MD:'VA WV PA DE DC',MA:'RI CT NY VT NH',MI:'WI IN OH',MN:'ND SD IA WI',MS:'LA AR TN AL',MO:'IA IL KY TN AR OK KS NE',MT:'ID WY SD ND',NE:'SD IA MO KS CO WY',NV:'CA OR ID UT AZ',NH:'ME MA VT',NJ:'NY PA DE',NM:'AZ UT CO OK TX',NY:'PA NJ CT MA VT',NC:'VA TN GA SC',ND:'MN SD MT',OH:'PA WV KY IN MI',OK:'KS MO AR TX NM CO',OR:'WA ID NV CA',PA:'NY NJ DE MD WV OH',RI:'CT MA',SC:'NC GA',SD:'ND MN IA NE WY MT',TN:'KY VA NC GA AL MS AR MO',TX:'NM OK AR LA',UT:'ID WY CO NM AZ NV',VT:'NY NH MA',VA:'MD DC WV KY TN NC',WA:'ID OR',WV:'OH PA MD VA KY',WI:'MN IA IL MI',WY:'MT SD NE CO UT ID'};
  // owner 12-09: companies = rated 4+ only (owner 12-10), their public office number, call only
  async function loadCompanies(state) {
    var rows = await fetchRetry('texcontractor_public_services', { select: 'id,display_name,city,state,service,rating,logo_url,company_phone,company_address', is_published: 'eq.true', account_type: 'eq.company', rating: 'gte.4', service: 'eq.' + st.service, state: 'ilike.' + state, order: 'rating.desc' }).catch(function () { return []; });
    var blocked = new Set((load('texcontractor-blocked-providers', true) || []).map(String));
    var pros = rows.filter(function (p) { return p.company_phone && !blocked.has(String(p.id)); }).map(function (p) { return { kind: 'c', co: true, id: p.id, name: p.display_name || 'Local company', city: p.city || '', state: p.state || state, service: p.service, photo: '', logo: p.logo_url || '', rate: +p.rating, tel: String(p.company_phone), addr: p.company_address || '', tier: 1, es: false, about: '', work: [] }; });
    return withDistance(pros);
  }
  async function loadPros(state) {
    var svc = st.service;
    if (st.mode === 'co') return loadCompanies(state);
    var a = fetchRetry('texcontractor_public_services', { select: 'id,owner_id,display_name,years,city,state,service,about,profile_photo_path,work_photo_paths,speaks_spanish,accepts_cam,avail_from,avail_to', is_published: 'eq.true', account_type: 'eq.independent', service: 'eq.' + svc, state: 'ilike.' + state, order: 'created_at.desc' }).catch(function () { return []; });
    var b = fetchAll('texcontractor_approved_imported_directory', { select: 'id,business_name,city,state,service,speaks_spanish', service: 'eq.' + svc, state: 'ilike.' + state, order: 'id.asc' }).catch(function () { return []; });
    var res = await Promise.all([a, b]);
    var blocked = new Set((load('texcontractor-blocked-providers', true) || []).map(String));
    var pros = [];
    res[0].forEach(function (p) {
      if (blocked.has(String(p.id))) return;
      var imported = IMPORT_OWNERS.some(function (o) { return String(p.owner_id || '').indexOf(o) === 0; });
      pros.push({ kind: 's', id: p.id, name: p.display_name || 'Local pro', city: p.city || '', state: p.state || state, service: p.service, photo: mediaUrl(p.profile_photo_path), tier: imported ? 1 : 0, es: !!p.speaks_spanish, cam: !!p.accepts_cam, af: p.avail_from, at: p.avail_to, about: p.about || '', work: (Array.isArray(p.work_photo_paths) ? p.work_photo_paths : []).slice(0, 4).map(mediaUrl) });
    });
    res[1].forEach(function (p) {
      if (blocked.has(String(p.id))) return;
      pros.push({ kind: 'i', id: p.id, name: p.business_name || 'Local pro', city: p.city || '', state: p.state || state, service: p.service, photo: '', tier: 2, es: !!p.speaks_spanish });
    });
    return withDistance(pros);
  }
  async function withDistance(pros) {
    // distance: geocode each pro city (cached), max ~2.5 s
    var cities = {}; pros.forEach(function (p) { var k = (p.state + '|' + p.city).toLowerCase(); if (p.city) cities[k] = [p.city, p.state]; });
    var sts = {}; pros.forEach(function (p) { if (p.state) sts[String(p.state).toLowerCase()] = 1; });
    await Promise.race([Promise.all(Object.keys(sts).map(loadStateGeo)), sleep(1500)]);
    var keys = Object.keys(cities).filter(function (k) { return !(k in staticGeo) && !(k in geoCache); }), i = 0;
    var worker = async function () { while (i < keys.length) { var k = keys[i++]; await cityGeo(cities[k][0], cities[k][1]); } };
    if (keys.length) await Promise.race([Promise.all([worker(), worker(), worker(), worker(), worker(), worker(), worker(), worker()]), sleep(1200)]);
    var myCity = st.city.toLowerCase();
    pros.forEach(function (p) {
      var gk = (p.state + '|' + p.city).toLowerCase(), g = staticGeo[gk] || geoCache[gk];
      p.mi = g && g.length ? Math.min.apply(null, g.map(function (q) { return miles(st.lat, st.lng, q[0], q[1]); })) : (p.city.toLowerCase() === myCity ? 3 : 120);
    });
    // nearest first; inside the same distance band: self-signed → verified ads → directory
    var band = function (m) { return m <= 15 ? 0 : m <= 30 ? 1 : m <= 60 ? 2 : m <= 120 ? 3 : 4; };
    pros.sort(function (x, y) { return band(x.mi) - band(y.mi) || x.tier - y.tier || (y.rate || 0) - (x.rate || 0) || x.mi - y.mi || String(x.name).localeCompare(String(y.name)); });
    return pros;
  }

  // fit as many pros as possible around the core (owner: show ~30 at first so it feels like a big network)
  var PAGE = 30; function pageWant() { return dims.mobile ? 12 : PAGE; } // owner 12-03: phones show 12 bigger pros
  function fitRings(N) {
    var S = dims.S, C = dims.C, gap = dims.mobile ? 4 : 14, edge = S / 2 - 2, minAv = dims.mobile ? 40 : 40, best = null;
    for (var av = dims.av; av >= minAv; av -= 2) {
      var rings = [], r = C / 2 + (dims.mobile ? 0 : dims.band) + gap + av / 2, cap = 0; // owner 12-04: on computers the real pros orbit OUTSIDE the colored ring; the fixed trade faces fill the inside
      while (r + av / 2 <= edge || !rings.length) { var c = Math.max(4, Math.floor(2 * Math.PI * r / (av + 6))); rings.push({ r: r, c: c }); cap += c; r += av + 8; if (rings.length > 4) break; }
      best = { av: av, rings: rings, cap: cap };
      if (cap >= N) break;
    }
    return best;
  }
  function pageSize() { return Math.max(8, Math.min(pageWant(), fitRings(pageWant()).cap)); }
  function clearRing() { ring.token++; ring.list = []; ring.all = []; ring.page = 0; ring.off = 0; ring.states = []; $('orbit').innerHTML = ''; st.sel = null; try { dockSel(false); } catch (_) {} hideNudge(); }
  function sortAll(list) {
    var band = function (m) { return m <= 15 ? 0 : m <= 30 ? 1 : m <= 60 ? 2 : m <= 120 ? 3 : 4; };
    var home = String(st.state || '').toUpperCase(), away = function (p) { return String(p.state || '').toUpperCase() === home ? 0 : 1; };
    list.sort(function (x, y) { return away(x) - away(y) || band(x.mi) - band(y.mi) || x.tier - y.tier || x.mi - y.mi || String(x.name).localeCompare(String(y.name)); });
    return list;
  }
  function showPage(animate) {
    var size = pageSize(), from = ring.off || 0;
    ring.list = ring.all.slice(from, from + size);
    var to = from + ring.list.length, first = from === 0;
    var co = st.mode === 'co';
    $('ring-count').textContent = first ? (ring.list.length === 1 ? (co ? 'The closest company' : 'The closest pro') : 'The ' + ring.list.length + (co ? ' closest companies' : ' closest pros')) : 'Next closest: ' + (from + 1) + '–' + to;
    if ($('ring-hint')) { $('ring-hint').classList.remove('tag'); $('ring-hint').textContent = co ? 'Only 4★ & 5★ rated · Tap to call' : 'Tap a pro to text or call'; if (innerWidth > 640 && st.step === 'ring') ringArc(); }
    $('ring-more').textContent = co ? 'More companies ›' : 'More pros ›';
    $('ring-more').disabled = false;
    show('ring-back', !first);
    stage.classList.remove('paused'); st.sel = null; setTimeout(saveNav, 0); show('ring-sel', false); dockSel(false); show('ring-pick', true);
    placePros(true);
  }
  // add the closest pros from the states next door (once per state), keeping what was already shown in place
  async function addNeighbors(keep) {
    var next = (NEIGHBORS[st.state] || '').split(' ').filter(function (s) { return s && ring.states.indexOf(s) < 0; });
    if (!next.length) return false;
    var my = ring.token, add = [];
    try { var res = await Promise.all(next.map(function (s) { return loadPros(s).catch(function () { return []; }); })); res.forEach(function (r) { add = add.concat(r); }); } catch (_) {}
    if (my !== ring.token) return false;
    ring.states = ring.states.concat(next);
    ring.all = ring.all.slice(0, keep).concat(sortAll(ring.all.slice(keep).concat(add)));
    return true;
  }
  async function morePros() {
    var size = pageSize(), btn = $('ring-more'), start = (ring.off || 0) + ring.list.length, my = ring.token;
    // not a full page left in this state → bring in the states next door first
    if (ring.all.length - start < size && (NEIGHBORS[st.state] || '').split(' ').some(function (s) { return s && ring.states.indexOf(s) < 0; })) {
      btn.disabled = true; btn.textContent = 'Looking next door…';
      await addNeighbors(start);
      if (my !== ring.token) return;
    }
    if (start < ring.all.length) { ring.off = start; showPage(true); track('pr_more', { shown: Math.ceil(start / size) }); }
    else { btn.textContent = st.mode === 'co' ? 'No more companies nearby' : 'No more pros nearby'; btn.disabled = true; }
  }
  // owner 12-10: phone ring = gold stars + one line over the turning pros; waits until the 'Add to home screen' pill is gone
  function ringArc() {
    try {
      clearTimeout(st.ringArcT);
      if (st.step !== 'ring' || st.sel) return;
      var txt = st.mode === 'co' ? ARC.ringCo : ARC.ringM;
      // computers: the pros circle around the words, so the line goes inside the circle under the count (gold stars + words)
      if (innerWidth > 640) { var h = $('ring-hint'); if (h) { h.innerHTML = '<span class="hstars">★★★★★</span><span class="htxt"></span>'; h.lastChild.textContent = txt; h.classList.add('tag'); } return; }
      var ap = $('a2hs-pill'); if (ap && !ap.hidden) { st.ringArcT = setTimeout(ringArc, 700); return; }
      showArc(txt, 'ring');
    } catch (_) {}
  }
  // owner 12-10: Estimate on the Cam tip = thin strip, ONCE per visit, only when no other popup is showing (never over the text)
  function camTip() {
    return; // owner 12-21 23:37: Estimate on the Cam pop-up turned OFF (links already everywhere; don't bother visitors)
    try {
      if (st.mode === 'co') return;
      try { if (sessionStorage.getItem('pr_camtip')) return; } catch (_) {}
      var t = $('cam-toast'); if (!t) return;
      var tries = 0;
      function busy() { return ['nudge', 'req', 'ring-sel', 'a2hs-sheet', 'cam-side'].some(function (id) { var e = document.getElementById(id); return e && !e.hidden && e.offsetParent !== null; }) || document.body.classList.contains('reqopen') || !!document.querySelector('.welcome.show, #welcome.show'); }
      function tryShow() {
        if (st.step !== 'ring' || st.mode === 'co') return;
        var gap = 90000 - (Date.now() - (st.nudgeAt || 0)); if (gap > 0) { st.camTipT = setTimeout(tryShow, gap + 200); return; } // owner 12-12: at least 1.5 min between the request popup and the cam ad
        if (busy()) { if (++tries < 12) st.camTipT = setTimeout(tryShow, 3000); return; }
        try { sessionStorage.setItem('pr_camtip', '1'); } catch (_) {}
        st.camAt = Date.now(); show('cam-toast', true); track('pr_cam', { lang: document.documentElement.lang || 'en' }); st.camTipT = setTimeout(function () { show('cam-toast', false); }, 12000); // 12-17: 12 s, time to read it
      }
      clearTimeout(st.camTipT); st.camTipT = setTimeout(tryShow, 9000);
      var x = t.querySelector('.ct-x'); if (x && !x._b) { x._b = 1; x.addEventListener('click', function () { clearTimeout(st.camTipT); show('cam-toast', false); track('pr_cam_close', { lang: document.documentElement.lang || 'en' }); }); } var ca = t.querySelector('.ct-a'); if (ca && !ca._b) { ca._b = 1; ca.addEventListener('click', function () { track('pr_cam_click', { lang: document.documentElement.lang || 'en' }); }); }
    } catch (_) {}
  }
  async function startRing() {
    clearRing(); var my = ring.token;
    $('ring-sub').textContent = (LABEL[st.service] || st.service) + ' · ' + st.city + ', ' + st.state;
    show('ring-sel', false); dockSel(false); show('ring-none', false); show('ring-pick', true); show('ring-nav', false);
    $('ring-count').textContent = st.mode === 'co' ? 'Finding companies…' : 'Finding pros…';
    go('ring'); show('spin', true);
    camTip(); // owner 12-10: cam strip once per visit, after other popups are gone
    var pros = [];
    try { pros = await loadPros(st.state); } catch (_) {}
    if (my !== ring.token) return;
    show('spin', false);
    ring.states = [st.state];
    ring.all = pros; ring.off = 0;
    if (pros.length < pageSize()) {
      // fewer than a full ring in this state: add the closest pros from the states next door
      $('ring-count').textContent = 'Looking next door…'; show('spin', true);
      await addNeighbors(0); show('spin', false);
      if (my !== ring.token) return;
      if (!ring.all.length) { try { document.querySelector('#ring-none .big').textContent = st.mode === 'co' ? 'No rated companies here yet' : 'No pros listed here yet'; } catch (_) {} show('ring-pick', false); show('ring-none', true); track('pr_ring_empty', { service: st.service, state: st.state }); return; }
    }
    show('ring-nav', true);
    track('pr_ring', { service: st.service, state: st.state, shown: Math.min(pageSize(), ring.all.length), near: ring.all.filter(function (p) { return p.mi <= 60; }).length });
    showPage(true);
    ringArc(); // owner 12-10: stars + words over the turning pros (phone)
    clearTimeout(st.nudgeTimer); st.nudgeTimer = setTimeout(showNudge, isPhone ? 1200 : 4500);
  }
  $('ring-more').addEventListener('click', morePros);
  $('ring-back').addEventListener('click', function () { if (ring.off > 0) { ring.off = Math.max(0, ring.off - pageSize()); showPage(true); } });
  function placePros(animate) {
    var orbit = $('orbit'), S = dims.S, list = ring.list, N = list.length;
    var f = fitRings(N), av = f.av, R = f.rings, cap = f.cap, cnt = [], tot = 0;
    // closest pros on the inner ring; spread the rest evenly over the outer rings
    R.forEach(function (g) { var n = Math.min(g.c, Math.round(g.c * Math.min(1, N / cap))); cnt.push(n); tot += n; });
    for (var gi = 0; tot < N && gi < R.length; gi++) { var add = Math.min(R[gi].c - cnt[gi], N - tot); cnt[gi] += add; tot += add; }
    for (gi = R.length - 1; tot > N && gi >= 0; gi--) { var cut = Math.min(cnt[gi], tot - N); cnt[gi] -= cut; tot -= cut; }
    var slot = [];
    R.forEach(function (g, ri) { for (var k = 0; k < cnt[ri]; k++) slot.push({ r: g.r, a: -Math.PI / 2 + (ri % 2 ? Math.PI / cnt[ri] : 0) + k * 2 * Math.PI / cnt[ri] }); });
    if (animate) orbit.innerHTML = '';
    list.forEach(function (p, i) {
      var q = slot[i]; if (!q) { if (p.el) p.el.remove(); return; }
      var sz = av, x = S / 2 + q.r * Math.cos(q.a), y = S / 2 + q.r * Math.sin(q.a);
      var b = p.el;
      if (!b || animate) {
        b = document.createElement('button'); b.type = 'button'; b.className = 'pro' + (liveNow(p) ? ' live' : '') + (p.tier === 0 ? ' ring' : '');
        b.title = p.name + (p.city ? ' · ' + p.city : '');
        b.setAttribute('aria-label', p.name + ', ' + p.city + (p.mi < 200 ? ', about ' + Math.max(1, Math.round(p.mi)) + ' miles' : ''));
        b.style.animationDelay = (0.15 + i * 0.05) + 's';
        var c = document.createElement('span'); c.className = 'counter';
        var avEl = document.createElement('span'); avEl.className = 'avatar';
        avEl.style.animationDelay = (i * 0.21) + 's';
        if (p.co) { avEl.className = 'avatar co-logo'; avEl.appendChild(coLogo(p)); b.classList.add('co'); }
        else { try { TexStateAvatar.apply(avEl, { name: p.name, state: p.state, photoUrl: p.photo, service: p.service, key: p.kind + p.id }); } catch (_) {} avEl.removeAttribute('title'); }
        c.appendChild(avEl);
        if (p.co && p.rate) { var rb = document.createElement('i'); rb.className = 'co-rate'; rb.innerHTML = p.rate.toFixed(1) + ' <b>★</b>'; c.appendChild(rb); }
        if (p.tier === 0) { var bd = document.createElement('i'); bd.className = 'badge'; bd.title = 'Signed up on ProsRing'; bd.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 12l5 5L20 7"/></svg>'; c.appendChild(bd); }
        b.appendChild(c);
        b.addEventListener('click', function () { selectPro(p); });
        orbit.appendChild(b); p.el = b; ctDecor(b, p);
      }
      b.style.setProperty('--sz', sz + 'px'); b.style.left = x + 'px'; b.style.top = y + 'px';
      b.classList.toggle('lft', x < S / 2);
    });
    if (animate) popTags(list);
    roamStart();
  }
  // owner 12-11: a second neon ring hops from one other (not signed-up) pro to the next every 7-9 s, like live activity; signed-up pros keep their own ring
  // owner 12-11: gold/orange neon ring visits 6 random other pros: stays ~4.5 s on each, next one every 8-10 s, then stops (signed-up pros keep their blue ring)
  var roamT = null, roamOff = null, roamEl = null, roamN = 0;
  function roamStep() {
    clearTimeout(roamT); clearTimeout(roamOff);
    var orbit = $('orbit'); if (!orbit || roamN >= 6) return;
    var pool = [].slice.call(orbit.querySelectorAll('.pro:not(.ring):not(.co)')).filter(function (x) { return x !== roamEl; });
    if (!pool.length) return;
    roamEl = pool[Math.floor(Math.random() * pool.length)]; roamEl.classList.add('roam'); roamN++;
    var el = roamEl; roamOff = setTimeout(function () { el.classList.remove('roam'); }, 4500);
    roamT = setTimeout(roamStep, 8000 + Math.random() * 2000);
  }
  function roamStart() { clearTimeout(roamT); clearTimeout(roamOff); if (roamEl) roamEl.classList.remove('roam'); roamN = 0; roamT = setTimeout(roamStep, 2500); msgStart(); }
  // owner 12-12: message bubbles pop on the pros around the ring (decoration only: no text, no numbers).
  // Busier in the morning, lighter in the evening, none at night (visitor's local time).
  var msgT = null;
  // quiet time after each burst (ms) by visitor's local hour; 0 = none at night
  function msgGap() {
    var h = new Date().getHours(), r = Math.random();
    if (h >= 22 || h < 6) return 0;
    if (h === 6) return 15000 + r * 20000;
    if (h <= 10) return 2500 + r * 11000;
    if (h <= 16) return 5000 + r * 17000;
    if (h <= 19) return 10000 + r * 22000;
    return 20000 + r * 30000;
  }
  // bursts of 1-4 bubbles, each one a short random moment after the other, then a random quiet time
  function msgBurst() {
    var h = new Date().getHours(), sizes = h >= 7 && h <= 10 ? [1, 2, 2, 3, 3, 4, 4] : h <= 16 ? [1, 1, 2, 2, 3, 4] : [1, 1, 1, 2, 2, 3];
    return sizes[Math.floor(Math.random() * sizes.length)];
  }
  function msgPop() {
    var orbit = $('orbit'); if (!orbit || st.step !== 'ring' || !orbit.offsetParent || document.hidden) return;
    if (orbit.querySelectorAll('.msgb').length >= 4) return;
    var pool = [].slice.call(orbit.querySelectorAll('.pro')).filter(function (x) { return !x.querySelector('.msgb'); });
    if (!pool.length) return;
    popOn(pool[Math.floor(Math.random() * pool.length)]);
  }
  function popOn(p) {
    var b = document.createElement('span');
    b.className = 'msgb'; b.setAttribute('aria-hidden', 'true'); b.innerHTML = '<i></i><i></i><i></i>';
    var stay = 1800 + Math.random() * 1600;
    // owner 12-16: about 2 of every 7 pops are an incoming phone call (ringing phone), then it goes away
    if (Math.random() < 2 / 7) { b.className = 'msgb callb'; b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg>'; stay = 2600 + Math.random() * 1800; }
    p.appendChild(b); setTimeout(function () { b.classList.add('out'); }, stay); setTimeout(function () { b.remove(); }, stay + 500);
  }
  // owner 12-17 20:09: a short kind note above-left of the circle (computer): respect the pros' hours; it fades in and out every few seconds
  (function () {
    var n = document.createElement('div'); n.id = 'hours-note'; n.setAttribute('aria-hidden', 'true');
    n.innerHTML = '<b>Be kind to local pros</b>Text or call them during<br>their working hours.';
    document.body.appendChild(n);
    function place() {
      var c = $('core'), ok = innerWidth >= 1100 && c && c.offsetParent && !document.body.classList.contains('split-on') && !document.body.classList.contains('pgrid') && !document.body.classList.contains('reqopen') && !c.classList.contains('wide') && !c.classList.contains('rqbig') && /^(issue|zip|ring)$/.test(st.step || '');
      if (!ok) { n.style.display = 'none'; return false; }
      var r = c.getBoundingClientRect(), R = dims.C / 2 + (dims.band || 0), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      n.style.display = ''; var ex = R * 0.72; n.style.left = Math.max(200, cx - ex - 270) + 'px'; n.style.width = Math.min(270, cx - ex - 200) + 'px'; n.style.top = Math.max(150, cy - R - 6) + 'px';
      return parseFloat(n.style.width) > 150;
    }
    var on = false;
    function tick() { if (!place()) { n.classList.remove('on'); on = false; } else { on = !on; n.classList.toggle('on', on); } setTimeout(tick, on ? 6000 : 3500); }
    setTimeout(tick, 4000); window.addEventListener('resize', place);
  })();
  // owner 12-17 13:44: the same messages and calls also pop on the technicians around the home-page circle
  var tradeT = null;
  function tradePop() {
    var box = $('trades'); if (!box || st.step === 'ring' || box.classList.contains('off') || !box.classList.contains('ready') || document.body.classList.contains('split-on') || document.hidden || !box.offsetParent) return;
    if (box.querySelectorAll('.msgb').length >= 3) return;
    var pool = [].slice.call(box.children).filter(function (x) { return x.style.display !== 'none' && !x.querySelector('.msgb'); });
    if (!pool.length) return; var e = pool[Math.floor(Math.random() * pool.length)]; popOn(e);
    // left-side technicians get the bubble on their outer (left) side, so it never hides behind the center circle
    var mb = e.querySelector('.msgb'); if (mb && parseFloat(e.style.left) + e.offsetWidth / 2 < 0) mb.classList.add('lf');
  }
  function tradeStep() {
    clearTimeout(tradeT);
    var gap = msgGap(); if (!gap) { tradeT = setTimeout(tradeStep, 600000); return; }
    var n = msgBurst(), t = 0;
    for (var i = 0; i < n; i++) { setTimeout(tradePop, t); t += 150 + Math.random() * 900; }
    tradeT = setTimeout(tradeStep, t + gap);
  }
  tradeT = setTimeout(tradeStep, 2500 + Math.random() * 2000);
  function msgStep() {
    clearTimeout(msgT);
    var orbit = $('orbit'); if (!orbit || st.step !== 'ring' || !orbit.offsetParent) return;
    var gap = msgGap(); if (!gap) return;
    var n = msgBurst(), t = 0;
    for (var i = 0; i < n; i++) { setTimeout(msgPop, t); t += 150 + Math.random() * 900; }
    msgT = setTimeout(msgStep, t + gap);
  }
  function msgStart() { clearTimeout(msgT); if (msgGap()) msgT = setTimeout(msgStep, 1200 + Math.random() * 2500); }
  // owner 12-11: once per ring, a tag pops next to signed-up pros ("Talk directly") and the top 2-3 rated companies ("Top rated 4.9"),
  // stays for one full turn of the neon ring (3.2s), then hides. No "recommended" (we don't vet pros).
  function popTags(list) {
    clearTimeout(st.tagTimer);
    var cos = list.filter(function (p) { return p.co && p.rate >= 4.5 && p.el; }).sort(function (a, b) { return b.rate - a.rate; }).slice(0, 3);
    var who = list.filter(function (p) { return p.tier === 0 && !p.co && p.el; }).concat(cos);
    if (!who.length) return;
    st.tagTimer = setTimeout(function () {
      who.forEach(function (p) {
        var c = p.el.querySelector('.counter'); if (!c || c.querySelector('.pr-tag')) return;
        var t = document.createElement('i');
        if (p.co) { t.className = 'pr-tag tr'; t.innerHTML = '<b>\u2605</b> Top rated ' + p.rate.toFixed(1); }
        else { t.className = 'pr-tag td'; t.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8l-4 4V6a2 2 0 0 1 2-2z"/></svg>Talk directly'; }
        c.appendChild(t); p.el.classList.add('tagged');
        setTimeout(function () { t.remove(); if (p.el) p.el.classList.remove('tagged'); }, 3900);
      });
    }, 1300);
  }
  // owner 12-09: company tile = its logo, or its initials on a brand color
  var CO_COL = ['#1D4ED8', '#DC2626', '#059669', '#7C3AED', '#EA580C', '#0F766E', '#B91C1C', '#2563EB', '#9333EA', '#0369A1'];
  function coLogo(p) {
    var w = document.createElement('span'); w.className = 'co-tile';
    if (p.logo) { var im = document.createElement('img'); im.src = p.logo; im.alt = ''; im.loading = 'lazy'; im.onerror = function () { im.remove(); w.appendChild(coInit(p)); }; w.appendChild(im); }
    else w.appendChild(coInit(p));
    return w;
  }
  function coInit(p) {
    var words = String(p.name || '').replace(/[^A-Za-z0-9 &]/g, ' ').split(/\s+/).filter(function (x) { return x && !/^(the|of|and|&|llc|inc|co|corp|company|services?|ltd)$/i.test(x); });
    var t = ((words[0] || '?').charAt(0) + (words[1] || '').charAt(0)).toUpperCase();
    var h = 0; String(p.name).split('').forEach(function (ch) { h = (h * 31 + ch.charCodeAt(0)) >>> 0; });
    var s = document.createElement('span'); s.className = 'co-init'; s.textContent = t; s.style.background = CO_COL[h % CO_COL.length]; return s;
  }
  function starsHtml(r) {
    var out = '<b class="rnum">' + r.toFixed(1) + '</b>';
    for (var k = 1; k <= 5; k++) { var f = Math.max(0, Math.min(1, r - (k - 1))); out += '<span class="rstar" style="--f:' + Math.round(f * 100) + '%">★</span>'; }
    return out;
  }
  // signed-up pros glow green while inside their hours (Central time); no hours set = 8am-7pm
  function liveNow(p) {
    if (p.tier !== 0) return false;
    var h; try { h = +new Intl.DateTimeFormat('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone: 'America/Chicago' }).format(new Date()); } catch (_) { h = new Date().getHours(); }
    var f = (p.af == null || p.at == null) ? 8 : +p.af, t = (p.af == null || p.at == null) ? 19 : +p.at;
    if (f === 0 && t >= 24) return true; if (f === t) return false; // same from/to = never live (owner-hidden)
    return f < t ? (h >= f && h < t) : (h >= f || h < t);
  }
  // owner 12-07 23:52: on computers the pro card opens in its own circle on the right; the ring stays as it is (phones unchanged)
  function proEdge() {
    var sr = stage.getBoundingClientRect(), m = stage.clientWidth / 2 + dims.C / 2 + dims.band + dims.av / 2;
    ring.list.forEach(function (q) { if (q.el && !q.el.hidden) { var r = q.el.getBoundingClientRect(); if (r.width) m = Math.max(m, r.right - sr.left); } });
    return m;
  }
  function sideSize() {
    if (isPhone || dims.mobile) return 0;
    var w = stage.clientWidth, h = stage.clientHeight;
    if (w - (w / 2 + dims.C / 2 + dims.band) - 40 < 360) return 0;
    return Math.round(Math.min(dims.C + dims.band * 2 - 16, h - 24, Math.max(360, w - proEdge() - 40)));
  }
  function dockSel(on) {
    var sc = $('side-card'), sel = $('ring-sel'); if (!sc) return false;
    if (on) { var z = sideSize(); if (!z) on = false; else { var w0 = stage.clientWidth; sc.style.setProperty('--Z', z + 'px'); sc.style.left = Math.round(Math.min(proEdge() + 16 + z / 2, w0 - z / 2 - 24)) + 'px'; } }
    if (on) { if (sel.parentNode !== sc) sc.appendChild(sel); sc.hidden = false; }
    else { if (sel.parentNode === sc) $('s-ring').appendChild(sel); sc.hidden = true; }
    document.body.classList.toggle('side-on', on);
    return on;
  }
  // owner 12-16: desktop ring step, no pro picked yet -> an 'add to home screen' ad on the right; it hides when a pro card opens there
  function appAd() {
    // owner 12-21: the round ProsRing video (media/prosring-circle.mp4) sits here instead of the home-screen card; it plays by itself ONCE then stops on the last screen (owner 12-21 21:28), and hides while a pro card is open on the right
    var ad = $('app-ad'); if (!ad) return; var v = $('pr-circ-v');
    var z = (st.step === 'ring' && !st.sel && ring.list.length && !document.body.classList.contains('side-on') && !document.body.classList.contains('reqopen')) ? sideSize() : 0;
    if (z) { var w0 = stage.clientWidth, room = w0 - proEdge() - 48; z = Math.min(z, 400, room); if (z < 240) z = 0; }
    if (!z) { if (!ad.hidden) { ad.hidden = true; try { v && v.pause(); } catch (_) {} } return; }
    ad.style.setProperty('--Z', z + 'px'); ad.style.left = Math.round(proEdge() + 28 + z / 2) + 'px';
    if (ad.hidden) { ad.hidden = false; if (v) { if (v.preload === 'none') { v.preload = 'auto'; } if (!v.dataset.w) { v.dataset.w = '1'; v.addEventListener('ended', function () { appAd.n = (appAd.n || 0) + 1; if (appAd.n >= 1) ad.classList.add('done'); if (appAd.n < 1) { v.currentTime = 0; try { var p2 = v.play(); if (p2 && p2.catch) p2.catch(function () {}); } catch (_) {} } }); } if ((appAd.n || 0) < 1 && !v.ended) { try { var pp = v.play(); if (pp && pp.catch) pp.catch(function () {}); } catch (_) {} } } if (!appAd.t) { appAd.t = Date.now(); track('pr_appad_show'); } }
  }
  (function () { if (!isPhone) { setInterval(function () { if (document.hidden) return; try { appAd(); } catch (_) {} }, 700); } })(); // 12-21: keeps checking so the round video comes back when a pro card closes
  // owner 12-15: on phones a pro card or a request opens FULL screen under the top buttons, with a Back button
  var FULL = { el: null, home: null, back: null };
  function fullOpen(id, backFn) {
    var fc = $('full-card'), el = $(id); if (!fc || !el) return false;
    if (!(isPhone || dims.mobile || window.innerWidth < 900)) return false;
    if (FULL.el && FULL.el !== el) fullClose();
    if (el.parentNode !== fc) { FULL.home = el.parentNode; FULL.next = el.nextSibling; fc.appendChild(el); }
    var b2 = $('full-back2'); if (!b2) { b2 = document.createElement('button'); b2.id = 'full-back2'; b2.type = 'button'; b2.className = 'full-back2'; b2.textContent = '‹ Back'; b2.addEventListener('click', function (e) { e.stopPropagation(); var f = FULL.back; if (f) f(); else fullClose(); }); }
    fc.appendChild(b2);
    FULL.el = el; FULL.back = backFn;
    if (fc.parentNode !== document.body) document.body.appendChild(fc);
    var tp = 0; document.querySelectorAll('header.top, header.top .tnav').forEach(function (h) { var r = h.getBoundingClientRect(); if (r.height && r.bottom > tp) tp = r.bottom; }); fc.style.top = Math.round(tp) + 'px';
    fc.hidden = false; fc.scrollTop = 0; try { hideNudge(); } catch (_) {}
    document.body.classList.add('full-on'); return true;
  }
  function fullClose() {
    var fc = $('full-card'); if (!fc) return;
    if (FULL.el && FULL.el.parentNode === fc && FULL.home) FULL.home.insertBefore(FULL.el, FULL.next && FULL.next.parentNode === FULL.home ? FULL.next : null);
    FULL.el = null; FULL.back = null; fc.hidden = true; document.body.classList.remove('full-on');
  }
  function fullSel(on) { if (!on) { if (FULL.el === $('ring-sel')) fullClose(); return false; } return fullOpen('ring-sel', function () { unselect(); }); }
  if ($('full-back')) $('full-back').addEventListener('click', function (e) { e.stopPropagation(); var f = FULL.back; if (f) f(); else fullClose(); });
  function selectPro(p) {
    setTimeout(saveNav, 0);
    st.sel = p; hideNudge(); try { hideArc(); } catch (_) {}
    ring.list.forEach(function (q) { if (q.el) { q.el.classList.toggle('on', q === p); q.el.classList.toggle('dim', q !== p); } });
    stage.classList.add('paused');
    $('sel-name').textContent = p.name;
    $('sel-sub').textContent = (LABEL[p.service] || p.service) + ' · ' + p.city + (p.mi < 200 ? ' · ' + (p.mi < 1.5 ? 'about 1 mi' : Math.round(p.mi) + ' mi') : '') + (p.es ? ' · Habla español' : '');
    // owner 12-05: bigger card inside the circle: photo, short about, up to 4 work photos (hover / tap to zoom)
    var av = $('sel-av'); if (p.photo) { av.src = p.photo; av.hidden = false; } else { av.removeAttribute('src'); av.hidden = true; }
    // owner 12-09: company card = logo + name + rating stars + Call (no text, no cam)
    var lg = $('sel-logo'); if (lg) { lg.innerHTML = ''; if (p.co) lg.appendChild(coLogo(p)); lg.hidden = !p.co; }
    var rt = $('sel-rate'); if (rt) { if (p.co && p.rate) { rt.innerHTML = starsHtml(p.rate); rt.hidden = false; } else { rt.innerHTML = ''; rt.hidden = true; } }
    show('sel-text', !p.co); if ($('cam-also')) show('cam-also', !p.co);
    show('sel-rep', !p.co && (p.kind === 's' || p.kind === 'i'));
    var tl = $('sel-tel'); if (!tl) {} else if (p.co && p.tel) { tl.innerHTML = ''; var ta = document.createElement('a'); ta.href = 'tel:+1' + p.tel; ta.textContent = fmtPhone(p.tel); ta.addEventListener('click', function () { track('pr_contact', { how: 'call', tier: 'co', src: 'num' }); }); tl.appendChild(ta); tl.hidden = false; } else { tl.innerHTML = ''; tl.hidden = true; }
    $('sel-x').textContent = p.co ? 'Pick another company' : 'Pick another pro';
    ctLine(p); // owner 12-10: opening a pro's card already marks it red (eye badge) so you don't get lost between pros
    if (!CT[ctKey(p)]) { CT[ctKey(p)] = { h: 'seen', t: Date.now() }; try { localStorage.setItem('pr_ct', JSON.stringify(CT)); } catch (_) {} if (p.el) ctDecor(p.el, p); }
    var ab = p.co ? '' : shortAbout(p.about); $('sel-about').textContent = ab; $('sel-about').hidden = !ab;
    var ph = $('sel-ph'); ph.innerHTML = '';
    (p.work || []).forEach(function (u) { var im = document.createElement('img'); im.src = u; im.alt = 'Work photo'; im.loading = 'lazy'; im.addEventListener('click', function (e) { e.stopPropagation(); var on = im.classList.contains('zoom'); ph.querySelectorAll('img').forEach(function (x) { x.classList.remove('zoom'); }); if (!on) im.classList.add('zoom'); }); ph.appendChild(im); });
    ph.hidden = !(p.work && p.work.length);
    $('ring-sel').classList.toggle('rich', !!(p.photo || ab || (p.work && p.work.length)));
    var far = p.mi >= 15 && p.mi < 200; $('sel-far-mi').textContent = Math.round(p.mi) + ' mi'; show('sel-far', far); if (far) track('pr_far', { shown: Math.round(p.mi) });
    if (st.step !== 'ring') go('ring');
    if (dockSel(true)) { show('ring-sel', true); $('core').classList.remove('rqbig'); track('pr_pick', { tier: p.tier }); return; }
    show('ring-pick', false); show('ring-none', false); show('ring-sel', true);
    // owner 12-15: on phones the pro card opens full screen under the top buttons, with a Back button
    if (fullSel(true)) { if (!p.co && p.about && !/^Contact .{1,80} directly for /i.test(p.about)) { $('sel-about').textContent = String(p.about).trim(); $('sel-about').hidden = false; } track('pr_pick', { tier: p.tier, full: 1 }); return; }
    $('core').classList.add('rqbig'); // owner 12-05: the pro card fills the whole ring while it is open
    track('pr_pick', { tier: p.tier });
  }
  function shortAbout(a) {
    a = String(a || '').replace(/\s+/g, ' ').trim();
    if (!a || /^Contact .{1,80} directly for /i.test(a)) return '';
    if (a.length <= 90) return a;
    var cut = a.slice(0, 90); var sp = cut.lastIndexOf(' '); return (sp > 50 ? cut.slice(0, sp) : cut).replace(/[,.;:\-]+$/, '') + '…';
  }
  // owner 12-05: a click on the empty space outside closes the pro card and the ring turns again
  document.addEventListener('click', function (e) {
    if (st.step !== 'ring') return;
    var t = e.target; if (!t || !t.closest) return;
    if (t.closest('#ring-sel, #side-card, #full-card, .pro, button, a, input, select, textarea, label, [role=dialog], .modal, .sheet, header, footer, .top, .pills, .req, .proc, #prof')) return;
    if (st.sel) { unselect(); return; }
    // owner 12-05 20:23: no pro open -> a click on the empty page goes back to the catalog
    if (t.closest('#core')) return;
    var b = document.querySelector('#s-ring [data-back="issue"]'); if (b) b.click();
  });
  function unselect() {
    st.sel = null; setTimeout(saveNav, 0); stage.classList.remove('paused');
    ring.list.forEach(function (q) { if (q.el) q.el.classList.remove('on', 'dim'); });
    show('ring-sel', false); dockSel(false); fullSel(false); show('ring-pick', true); $('core').classList.remove('rqbig');
    if (isPhone) setTimeout(showNudge, 400);
    ringArc();
  }
  $('sel-x').addEventListener('click', unselect);
  // owner 12-10: customers can report a pro (bad number / no reply or no cam estimate / rude); more than 3 devices -> the pro is hidden
  var DEV = (function () { try { var v = localStorage.getItem('pr_dev'); if (!v) { v = 'd' + Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem('pr_dev', v); } return v; } catch (_) { return 'd' + SID; } })();
  var repDone = {}; try { repDone = JSON.parse(localStorage.getItem('pr_rep') || '{}') || {}; } catch (_) {}
  function repClose() { show('rep-sheet', false); }
  var repReason = '';
  function repUI(done) {
    document.querySelectorAll('#rep-sheet .rep-opt').forEach(function (x) { x.hidden = !!done; x.disabled = false; x.classList.remove('on'); });
    show('rep-blk-l', !done); show('rep-send', !done); $('rep-blk').checked = false; $('rep-send').disabled = true; repReason = '';
  }
  if ($('sel-rep')) $('sel-rep').addEventListener('click', function (e) {
    e.stopPropagation(); var p = st.sel; if (!p) return;
    var done = repDone[p.kind + ':' + p.id]; repUI(done);
    var m = $('rep-msg'); m.textContent = done ? 'You already reported this pro. Thank you.' : ''; m.hidden = !done;
    $('rep-x').textContent = done ? 'Close' : 'Cancel';
    show('rep-sheet', true); track('pr_report_open', {});
  });
  if ($('rep-x')) $('rep-x').addEventListener('click', function (e) { e.stopPropagation(); repClose(); });
  if ($('rep-sheet')) $('rep-sheet').addEventListener('click', function (e) { e.stopPropagation(); if (e.target === this) repClose(); });
  // owner 12-10 19:16: pick a reason (and/or block) -> then a clear "Send report" button
  document.querySelectorAll('#rep-sheet .rep-opt').forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.stopPropagation(); repReason = b.getAttribute('data-r');
      document.querySelectorAll('#rep-sheet .rep-opt').forEach(function (x) { x.classList.toggle('on', x === b); });
      $('rep-send').disabled = false;
    });
  });
  if ($('rep-blk')) $('rep-blk').addEventListener('change', function (e) { e.stopPropagation(); $('rep-send').disabled = !repReason && !this.checked; });
  if ($('rep-blk-l')) $('rep-blk-l').addEventListener('click', function (e) { e.stopPropagation(); });
  if ($('rep-send')) $('rep-send').addEventListener('click', async function (e) {
    e.stopPropagation(); var p = st.sel; if (!p) return; var blk = $('rep-blk').checked; if (!repReason && !blk) return;
    this.disabled = true; var m = $('rep-msg');
    if (repReason) {
      try { await rpc('prosring_report_pro', { p_id: String(p.id), p_kind: p.kind, p_reason: repReason, p_dev: DEV }, false); } catch (_) {}
      repDone[p.kind + ':' + p.id] = 1; try { localStorage.setItem('pr_rep', JSON.stringify(repDone)); } catch (_) {}
      track('pr_report', { reason: repReason, blocked: blk ? 1 : 0 });
    }
    if (blk) { // this phone only: never show this pro again
      var bl = load('texcontractor-blocked-providers', true) || []; if (bl.indexOf(String(p.id)) < 0) bl.push(String(p.id)); store('texcontractor-blocked-providers', bl);
      if (!repReason) track('pr_block', {});
    }
    repUI(true);
    m.textContent = blk ? "Thanks. This pro is blocked and won't show to you again." : "Thanks, we'll review it."; m.hidden = false; $('rep-x').textContent = 'Close';
    if (blk) { $('rep-x').onclick = function () { $('rep-x').onclick = null; repClose(); try { ring.all = ring.all.filter(function (q) { return q !== p; }); unselect(); showPage(true); } catch (_) {} }; }
  });
  if ($('sel-far-post')) $('sel-far-post').addEventListener('click', function (e) { e.stopPropagation(); track('pr_far_post', {}); unselect(); openReq(); });
  $('sel-text').addEventListener('click', function () { contact('text'); });
  $('sel-call').addEventListener('click', function () { contact('call'); });

  // ---------- 4. Text / Call ----------
  async function proPhone(p) {
    if (p.kind === 's') {
      var rows = await rpc('get_contractor_phone', { p_service_id: p.id }, true);
      return digits(rows && rows[0] && rows[0].phone);
    }
    return digits(await rpc('texcontractor_imported_phone', { p_id: p.id }, true));
  }
  function smsBody(p) {
    // owner 12-05 18:29: brand first, no TexContractor, short; the customer adds the details
    var svc = String(LABEL[p.service] || p.service); if (!/^[A-Z]{2}/.test(svc)) svc = svc.charAt(0).toLowerCase() + svc.slice(1);
    // owner 12-10: NO link (the link preview made pros think it was an ad); just say we found them on ProsRing
    // owner 12-16 20:13: new wording, with ProsRing.com
    var where = st.city ? ' My area is ' + st.city + '.' : '';
    return 'Hello, I am looking for ' + svc + ' service.' + where + ' Do you do free estimates? I found your service on ProsRing.com. Please let me know. Thank you.';
  }
  // owner 12-10: on this phone, remember which pros you already texted/called -> red ring + badge on their icon and a line on their card
  var CT = {}; try { CT = JSON.parse(localStorage.getItem('pr_ct') || '{}') || {}; } catch (_) {}
  function ctKey(p) { return p.kind + ':' + p.id; }
  function ctMark(p, how) {
    var prev = CT[ctKey(p)]; if (how === 'seen' && prev && prev.h !== 'seen') return; // a text/call mark stays
    CT[ctKey(p)] = { h: how, t: Date.now(), n: String(p.name || '').slice(0, 40), sv: String(LABEL[p.service] || p.service || '').slice(0, 40) }; try { localStorage.setItem('pr_ct', JSON.stringify(CT)); } catch (_) {}
    if (p.el) ctDecor(p.el, p); ctLine(p);
  }
  function ctDecor(b, p) {
    var c = CT[ctKey(p)]; if (!c || !b) return;
    b.classList.add('ct');
    var old = b.querySelector('.ct-bd'); if (old && old.getAttribute('data-h') !== c.h) { old.remove(); old = null; }
    if (!old) { var i = document.createElement('i'); i.className = 'ct-bd'; i.setAttribute('data-h', c.h); i.title = c.h === 'call' ? 'You called' : c.h === 'seen' ? 'You opened this pro' : 'You texted'; i.innerHTML = c.h === 'seen' ? '<svg viewBox="0 0 24 24"><path d="M12 5C6.5 5 2.7 9.4 1.5 12c1.2 2.6 5 7 10.5 7s9.3-4.4 10.5-7C21.3 9.4 17.5 5 12 5zm0 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8z"/></svg>' : c.h === 'call' ? '<svg viewBox="0 0 24 24"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.6a1 1 0 0 1-.25 1z"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M4 5h16v10H9l-4 3.5V15H4z"/></svg>'; (b.querySelector('.counter') || b).appendChild(i); }
  }
  function ctLine(p) {
    var el = $('sel-ct'); if (!el) return; var c = p && CT[ctKey(p)];
    if (!c) { el.hidden = true; el.textContent = ''; hireLine(p, null); return; }
    var d = new Date(c.t); var mo = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getMonth()];
    el.textContent = (c.h === 'call' ? '✓ You called this pro · ' : c.h === 'seen' ? '✓ You opened this pro · ' : '✓ You texted this pro · ') + mo + ' ' + d.getDate(); el.hidden = false;
    hireLine(p, c);
  }
  // owner 12-22: safety record — the customer saves which pro he hired (who + when, not the deal)
  function hireLine(p, c) {
    var ag = $('sel-agree'); // owner 12-23: free printable job agreement, shown after a text/call, pre-filled with this pro
    if (ag) { if (!p || !c || c.h === 'seen') ag.hidden = true; else { ag.hidden = false; ag.href = '/agreement?pro=' + encodeURIComponent(String(p.name || '').slice(0, 80)) + '&trade=' + encodeURIComponent(String(p.service || '').slice(0, 60)) + '&city=' + encodeURIComponent(String(p.city || st.city || '').slice(0, 40) + (p.state ? ', ' + p.state : '')); if (!ag.dataset.w) { ag.dataset.w = '1'; ag.addEventListener('click', function () { track('pr_agreement', { service: p.service }); }); } } }
    var b = $('sel-hire'); if (!b) return; if (!p || !c || c.h === 'seen') { b.hidden = true; return; }
    b.hidden = false;
    if (c.hire) { var d2 = new Date(c.hire), m2 = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d2.getMonth()]; b.textContent = '🛡️ Saved: you hired this pro · ' + m2 + ' ' + d2.getDate(); b.classList.add('done'); b.onclick = null; return; }
    b.textContent = '🛡️ I hired this pro — save it for my safety'; b.classList.remove('done');
    b.onclick = async function () { b.disabled = true; try { await rpc('prosring_hire_save', { p_kind: p.kind, p_id: p.id, p_name: String(p.name || '').slice(0, 80), p_service: String(p.service || ''), p_city: String(p.city || st.city || ''), p_state: String(p.state || st.state || ''), p_device: devId() }, !!(session && session.access_token)); var cc = CT[ctKey(p)]; if (cc) { cc.hire = Date.now(); try { localStorage.setItem('pr_ct', JSON.stringify(CT)); } catch (_) {} } track('pr_hire_saved', { tier: p.tier }); hireLine(p, cc); } catch (_) { b.textContent = 'Could not save. Try again.'; } b.disabled = false; };
  }
  function devId() { var k = 'pr_dev', v = ''; try { v = localStorage.getItem(k) || ''; } catch (_) {} if (v.length < 16) { v = (crypto.randomUUID ? crypto.randomUUID() : (Date.now().toString(36) + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2))).replace(/-/g, ''); try { localStorage.setItem(k, v); } catch (_) {} } return v; }
  async function contact(how) {
    var p = st.sel; if (!p) return;
    track('pr_contact_tap', { how: how, tier: p.tier });
    if (p.co) { // owner 12-09: a company's public office line, no sign-in needed
      var ce = '+1' + String(p.tel).replace(/^1(?=\d{10}$)/, '');
      track('pr_contact', { how: 'call', tier: 'co' }); ctMark(p, 'call'); showDone(p, ce, 'call'); if (isPhone) location.href = 'tel:' + ce; return;
    }
    // owner 12-07: ProsRing = phone only. A pro's number is shown only to someone with a verified phone (email/Google sessions must add a phone)
    var phone = '', free = false;
    if ((!(await token()) && !(await silentRemembered())) || !myPhone()) {
      // owner 12-19: the FIRST pro is free, no code. The server allows one free number per device; from the 2nd pro we ask for the phone code once (then it stays on).
      try { phone = digits(await rpc('prosring_free_phone', { p_kind: p.kind === 's' ? 's' : 'i', p_id: p.id, p_device: devId() }, false)); } catch (_) { phone = ''; }
      if (!phone) {
        st.afterAuth = function () { contact(how); };
        $('auth-why').textContent = 'Want more pros? Confirm your phone once and contact as many pros as you like. Free.';
        track('pr_free_gate', { how: how });
        openAuth(); return;
      }
      free = true;
    }
    if (!free) { try { phone = await proPhone(p); } catch (e) { $('done-title').textContent = 'This number is not available right now'; } }
    if (!phone) { showDone(p, '', how, 'Try another pro, or post a request and the closest pros will reach you.'); return; }
    track('pr_contact', { how: how, tier: p.tier, free: free ? 1 : 0 }); ctMark(p, how);
    var e = '+1' + phone.replace(/^1(?=\d{10}$)/, '');
    if (how === 'call') { showDone(p, e, how); if (isPhone) location.href = 'tel:' + e; }
    else { showDone(p, e, how); if (isPhone) location.href = 'sms:' + e + (/(iPhone|iPad|iPod)/.test(navigator.userAgent) ? '&' : '?') + 'body=' + encodeURIComponent(smsBody(p)); }
  }
  function showDone(p, phone, how, err) {
    go('done');
    if (!phone) { $('done-title').textContent = 'Could not get this number'; $('done-num').textContent = ''; $('done-text').textContent = err || ''; show('done-copy', false); return; }
    $('done-title').textContent = (how === 'call' ? 'Call ' : 'Text ') + p.name;
    var n = $('done-num'); n.textContent = fmtPhone(phone); n.href = how === 'call' ? 'tel:' + phone : 'sms:' + phone + (/(iPhone|iPad|iPod)/.test(navigator.userAgent) ? '&' : '?') + 'body=' + encodeURIComponent(smsBody(p)); // owner 12-05: the pro must see the customer came from ProsRing
    $('done-text').textContent = isPhone ? (how === 'call' ? 'Your phone is calling the pro.' : 'Your text app opened with a ready message.') : (how === 'call' ? 'Call this number from your phone.' : 'Text this number from your phone. Copy the ready message below.');
    show('done-copy', !isPhone && how === 'text');
    // owner 12-18: computer visitors — copy the number, or scan a QR to open the text (with the ready message) or the call on their phone
    show('done-cnum', !isPhone); $('done-cnum').textContent = 'Copy number';
    $('done-cnum').onclick = function () { var t = this; try { navigator.clipboard.writeText(fmtPhone(phone)).then(function () { t.textContent = 'Number copied ✓'; }); } catch (_) {} track('pr_contact_tap', { how: 'copy_num' }); };
    show('done-qr', false);
    if (!isPhone && window.TexQR) { try {
      var d10 = String(phone).replace(/\D/g, '').slice(-10), qtxt = how === 'call' ? 'tel:+1' + d10 : 'SMSTO:+1' + d10 + ':' + smsBody(p);
      var rows = TexQR(qtxt), n = rows.length, c = $('done-qr-c'), q = 3, s = 6; c.width = c.height = (n + q * 2) * s; var g = c.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#0F172A';
      rows.forEach(function (r, y) { r.forEach(function (on, x) { if (on) g.fillRect(Math.floor((x + q) * s), Math.floor((y + q) * s), Math.ceil(s), Math.ceil(s)); }); });
      $('done-qr-t').textContent = how === 'call' ? 'Scan with your phone camera to call this pro' : 'Scan with your phone camera to text this pro (message ready)';
      show('done-qr', true);
    } catch (_) {} }
    $('done-copy').onclick = function () { var t = this; try { navigator.clipboard.writeText(smsBody(p)).then(function () { t.textContent = 'Copied ✓'; }); } catch (_) {} };
  }
  // owner 12-18: a clear way out of the "Text this pro" screen — ✕ at the top corner of the circle, a click anywhere outside the circle, or Esc -> back to the pros
  function doneX() { var x = $('done-x'), c = $('core'); if (!x || !c) return; var on = st.step === 'done' && !$('s-done').hidden; x.hidden = !on; if (!on) return; var r = c.getBoundingClientRect(); var cx = r.left + r.width / 2, cy = r.top + r.height / 2; x.style.left = Math.round(Math.min(cx + r.width * 0.72, innerWidth - 28)) + 'px'; x.style.top = Math.round(Math.max(cy - r.height * 0.72, 90)) + 'px'; }
  if ($('done-x')) {
    $('done-x').addEventListener('click', function (e) { e.stopPropagation(); $('done-back').click(); });
    window.addEventListener('resize', doneX); window.addEventListener('scroll', doneX, { passive: true });
    setInterval(function () { if (st.step === 'done' || !$('done-x').hidden) doneX(); }, 500);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && st.step === 'done') $('done-back').click(); });
    document.addEventListener('click', function (e) { if (st.step !== 'done' || $('s-done').hidden) return; var t = e.target; if (t.closest && t.closest('#core,header,.topbar,#pr-topbar,footer,.side-card,.pro-side,.pro,.ring-join,a,button,input,.nb,.cam-toast,#full-card,#rq-wrap')) return; $('done-back').click(); });
  }
  $('done-back').addEventListener('click', function () { $('done-copy').textContent = 'Copy message'; $('done-cnum').textContent = 'Copy number'; unselect(); go('ring'); });

  // phone code step (inside the circle)
  var authPhone = '';
  function openAuth() {
    $('auth-phone').value = fmtPhone(myPhone() || load('prosring_phone') || '');
    $('auth-code').value = ''; show('auth-code-wrap', false); $('auth-msg').textContent = ''; $('auth-msg').className = 'msg';
    $('auth-go').textContent = 'Continue'; $('auth-phone').readOnly = false;
    go('auth'); setAuthMode(false);
  }
  var authEmailMode = false;
  function setAuthMode(email) {
    authEmailMode = email;
    show('auth-phone', !email); show('auth-email', email); show('auth-code-wrap', false);
    $('auth-title').textContent = email ? 'Sign in with email' : 'Add your phone';
    $('auth-go').textContent = email ? 'Email me a sign-in link' : 'Continue';
    $('auth-mode').textContent = email ? '📱 Phone' : '✉ Email';
    $('auth-msg').textContent = '';
    setTimeout(function () { (email ? $('auth-email') : $('auth-phone')).focus(); }, 50);
  }
  $('auth-mode').addEventListener('click', function () { setAuthMode(!authEmailMode); });
  $('auth-google').addEventListener('click', function () { if (!agreed('auth-agree', 'auth-agree-l', $('auth-msg'))) return; googleSignIn(); });
  $('auth-phone').addEventListener('input', function () { if (!$('auth-code-wrap').hidden) { show('auth-code-wrap', false); $('auth-go').textContent = 'Continue'; } });
  $('auth-go').addEventListener('click', async function () {
    var btn = this, msg = $('auth-msg'); msg.className = 'msg'; msg.textContent = ''; btn.disabled = true;
    try {
      if (authEmailMode) {
        if (!agreed('auth-agree', 'auth-agree-l', msg)) return;
        await sendEmailLink($('auth-email').value);
        msg.className = 'msg good'; msg.textContent = 'Check your email and tap the link to sign in.';
        return;
      }
      if ($('auth-code-wrap').hidden) {
        if (!agreed('auth-agree', 'auth-agree-l', msg)) return;
        if (await tryRemembered($('auth-phone').value)) { var nx = st.afterAuth; st.afterAuth = null; if (nx) nx(); else go(ring.list.length ? 'ring' : 'issue'); return; }
        authPhone = await sendCode($('auth-phone').value); store('prosring_phone', authPhone);
        show('auth-code-wrap', true); btn.textContent = 'Connect'; msg.className = 'msg good'; msg.textContent = 'Last step: enter the code we just texted to ' + fmtPhone(authPhone);
        setTimeout(function () { $('auth-code').focus(); }, 50);
      } else {
        await verifyCode(authPhone, $('auth-code').value);
        var next = st.afterAuth; st.afterAuth = null;
        if (next) next(); else go(ring.list.length ? 'ring' : 'issue');
      }
    } catch (e) { msg.textContent = e.message; }
    finally { btn.disabled = false; }
  });
  $('auth-code').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('auth-go').click(); });
  $('auth-phone').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('auth-go').click(); });
  $('auth-x').addEventListener('click', function () { st.afterAuth = null; if (st.authFromProfile) { st.authFromProfile = false; go(st.prevStep || 'issue'); return; } go('ring'); });

  // ---------- nudge ----------
  // owner 12-02: on phones the 'Not sure who to pick?' box comes quickly and stays at the bottom (I'll pick only makes it smaller)
  // owner 12-06 16:02: 'Not sure who to pick?' shows on EVERY visit (once per page load) for ~7 s, then hides itself; a click also hides it
  function showNudge() { if (st.mode === 'co') return; var ad0 = $('app-ad'); if (ad0 && !ad0.hidden) { clearTimeout(st.nudgeRetry); st.nudgeRetry = setTimeout(showNudge, 13000); return; } /* 12-17: never on top of the 'No app needed' card */ /* owner 12-10: companies get no requests */ if (st.step === 'ring' && !st.sel && $('req').hidden) { var n = $('nudge'); if (n.hidden) { if (st.nudgeShown) return; var gap = 90000 - (Date.now() - (st.camAt || 0)); if (gap > 0) { clearTimeout(st.nudgeTimer); st.nudgeTimer = setTimeout(showNudge, gap + 200); return; } st.nudgeShown = 1; st.nudgeAt = Date.now(); clearTimeout(st.nudgeHide); st.nudgeHide = setTimeout(hideNudge, 7000); show('nudge', true); track('pr_nudge'); n.classList.remove('flash'); setTimeout(function () { if (!n.hidden) { n.classList.remove('flash'); void n.offsetWidth; n.classList.add('flash'); } }, 2000); } } }
  function hideNudge() { clearTimeout(st.nudgeTimer); show('nudge', false); }
  $('nudge-x').addEventListener('click', function () { hideNudge(); track('pr_nudge_pick'); });
  $('nudge').querySelector('[data-open-req]').addEventListener('click', function () { setTimeout(hideNudge, 0); });

  // ---------- request circle ----------
  var SLOTS = 6;
  function renderSlots() {
    var html = '';
    for (var i = 0; i < SLOTS; i++) {
      var ph = st.photos[i];
      html += ph ? '<button type="button" class="slot has" data-i="' + i + '" aria-label="Remove photo ' + (i + 1) + '"><img alt="" src="' + ph.url + '"></button>'
        : '<button type="button" class="slot" data-i="' + i + '" aria-label="Add photo"><svg viewBox="0 0 24 24"><path d="M4 8h3l2-2h6l2 2h3v11H4z"/><circle cx="12" cy="13" r="3"/></svg></button>';
    }
    $('slots').innerHTML = html;
  }
  $('slots').addEventListener('click', function (e) {
    var b = e.target.closest('.slot'); if (!b) return;
    var i = +b.dataset.i;
    if (st.photos[i]) { URL.revokeObjectURL(st.photos[i].url); st.photos.splice(i, 1); renderSlots(); return; }
    $('photo-in').click();
  });
  $('photo-in').addEventListener('change', function () {
    Array.prototype.slice.call(this.files || []).forEach(function (f) { if (st.photos.length < SLOTS && /^image\//.test(f.type)) st.photos.push({ file: f, url: URL.createObjectURL(f) }); });
    this.value = ''; renderSlots();
  });
  function pickIn(sel, attr, val) { document.querySelectorAll(sel).forEach(function (b) { var on = b.dataset[attr] === String(val); b.classList.toggle('on', on); b.setAttribute('aria-checked', on ? 'true' : 'false'); }); }
  document.querySelectorAll('[data-cnt]').forEach(function (b) { b.addEventListener('click', function () { st.cnt = +b.dataset.cnt; pickIn('[data-cnt]', 'cnt', st.cnt); }); });
  document.querySelectorAll('[data-pref]').forEach(function (b) { b.addEventListener('click', function () { if ($('req-land').checked) return; st.pref = b.dataset.pref; pickIn('[data-pref]', 'pref', st.pref); }); });
  // owner 12-05 20:19: a landline is the customer's own choice -> call only; a landline gets no text code, so he signs in with email
  function landSync() {
    var on = $('req-land').checked;
    if (on) { st.pref = 'call'; pickIn('[data-pref]', 'pref', 'call'); }
    document.querySelectorAll('[data-pref]').forEach(function (b) { b.classList.toggle('off', on && b.dataset.pref !== 'call'); });
    show('req-email', on && !(session && session.access_token));
  }
  if ($('req-land')) $('req-land').addEventListener('change', landSync);
  $('req-cam').addEventListener('change', function () { var on = this.checked; $('req-cam-l').classList.toggle('on', on); show('cam-side', on); $('photo-lbl').textContent = on ? 'Photos (optional) — you will show it on camera' : 'Add 3–6 photos of the job, or a short video (required)'; });
  var REQ_DRAFT = 'prosring_req_draft';
  function openReq() {
    setTimeout(saveNav, 0);
    hideNudge(); closeProf(); setTimeout(function () { hintFor('req'); }, 50);
    var needWhere = st.step === 'rq' || !st.service || !st.zip || !st.city;
    show('req-where', needWhere);
    if (needWhere) { var rs = $('req-svc'); if (rs.options.length < 2) SERVICES.slice().sort(function (a, b) { return a[1].localeCompare(b[1]); }).forEach(function (x) { var o = document.createElement('option'); o.value = x[0]; o.textContent = x[1]; rs.appendChild(o); }); if (st.service) rs.value = st.service; $('req-zip').value = $('rq-zip').value || load('prosring_zip') || ''; }
    $('req-sub').textContent = needWhere ? 'Pros near you will see it.' : (LABEL[st.service] || st.service) + ' · ' + st.city + ', ' + st.state;
    $('req-phone').value = fmtPhone(myPhone() || load('prosring_phone') || '');
    // owner 12-13: customer's name so the pro knows who to ask for (saved to the account's full_name)
    if ($('req-name')) $('req-name').value = ((session && session.user && session.user.user_metadata) || {}).full_name || load('prosring_name') || '';
    show('req-fields', true); show('req-code', false); $('req-msg').textContent = ''; $('req-go').textContent = 'Post';
    renderSlots(); show('req', true); document.body.classList.add('reqopen'); $('core').classList.add('away'); show('orbit-wrap', false); landSync();
    track('pr_req_open');
  }
  function closeReq() { setTimeout(saveNav, 0); hintT.forEach(clearTimeout); hideHint(); show('req', false); try { show('cam-side', false); $('req-cam').checked = false; $('req-cam-l').classList.remove('on'); } catch (_) {} document.body.classList.remove('reqopen'); $('core').classList.remove('away'); show('orbit-wrap', st.step !== 'rq' && ring.list.length > 0); if (st.step === 'rq') show('rq-wrap', RQ.shown.length > 0); }
  document.querySelectorAll('[data-open-req]').forEach(function (b) { b.addEventListener('click', openReq); });
  $('req-x').addEventListener('click', closeReq);

  // owner 12-22: one short video (up to 2 min) with the request, shrunk on the phone (~480p) and stored on Cloudflare R2 via /api/req-video
  (function () { var q = document.getElementById('wb-q'); if (!q) return; function go(e) { e.preventDefault(); e.stopPropagation(); location.href = '/real-prices?utm_source=ring_quote'; } q.addEventListener('click', go); q.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(e); }); })();
  function isVid(p) { return /\.(mp4|webm|mov)$/i.test(String(p || '')); }
  (function () {
    var box = $('vid-box'); if (!box) return;
    fetch('/api/req-video', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : {}; }).then(function (d) { if (d && d.ok) { box.hidden = false; st.vidMax = d.max || 25 * 1048576; } }).catch(function () {});
    function stt(t) { $('vid-st').textContent = t || ''; }
    function clear() { if (st.video && st.video.url) URL.revokeObjectURL(st.video.url); st.video = null; st.vidBusy = false; show('vid-prev', false); show('vid-add', true); stt(''); }
    $('vid-add').addEventListener('click', function () { $('video-in').click(); });
    $('vid-x').addEventListener('click', clear);
    $('video-in').addEventListener('change', async function () {
      var f = this.files && this.files[0]; this.value = ''; if (!f) return;
      clear(); st.vidBusy = true; show('vid-add', false); stt('Getting your video ready… 0%');
      try {
        var out = await shrinkVideo(f, function (p) { stt('Getting your video ready… ' + Math.round(p * 100) + '%'); });
        if (out.size > (st.vidMax || 25 * 1048576)) throw new Error('The video is too big. Keep it under 2 minutes.');
        st.video = { blob: out, type: (out.type || 'video/webm').split(';')[0], url: URL.createObjectURL(out) };
        var v = $('vid-prev').querySelector('video'); v.src = st.video.url; show('vid-prev', true); stt('Video ready ✓'); track('pr_req_video', { mb: Math.round(out.size / 104857.6) / 10 });
      } catch (e) { clear(); stt(e && e.message ? e.message : 'This video could not be used.'); }
      st.vidBusy = false;
    });
  })();
  function shrinkVideo(file, onp) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file), v = document.createElement('video'); v.preload = 'auto'; v.playsInline = true; v.src = url;
      var bad = function (m) { try { URL.revokeObjectURL(url); } catch (_) {} reject(new Error(m)); };
      v.onerror = function () { bad('This video could not be read. Try another one.'); };
      v.onloadedmetadata = function () {
        var d = v.duration || 0;
        if (d > 125) return bad('The video is ' + Math.round(d) + ' seconds. Keep it under 2 minutes.');
        var raw = /^video\/(mp4|webm|quicktime)$/.test(file.type) ? file : null;
        var canRec = window.MediaRecorder && HTMLCanvasElement.prototype.captureStream;
        if (!canRec) { if (raw && raw.size <= (st.vidMax || 25 * 1048576)) { URL.revokeObjectURL(url); return resolve(raw); } return bad('This phone cannot shrink the video. Try a shorter one (under 30 seconds).'); }
        var s = Math.min(1, 854 / Math.max(v.videoWidth || 854, v.videoHeight || 480)), w = Math.round((v.videoWidth || 854) * s / 2) * 2, h = Math.round((v.videoHeight || 480) * s / 2) * 2;
        var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d');
        var vs = c.captureStream(24), tracks = vs.getVideoTracks(), ac = null;
        try { var AC = window.AudioContext || window.webkitAudioContext; ac = new AC(); var src = ac.createMediaElementSource(v), dst = ac.createMediaStreamDestination(); src.connect(dst); dst.stream.getAudioTracks().forEach(function (t) { tracks.push(t); }); } catch (_) { v.muted = true; }
        var ms = new MediaStream(tracks);
        var mt = ['video/mp4;codecs=avc1,mp4a', 'video/mp4', 'video/webm;codecs=vp8,opus', 'video/webm'].filter(function (t) { return MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t); })[0];
        var rec; try { rec = new MediaRecorder(ms, { mimeType: mt, videoBitsPerSecond: 900000, audioBitsPerSecond: 64000 }); } catch (_) { try { rec = new MediaRecorder(ms); } catch (e2) { return bad('This video could not be prepared.'); } }
        var parts = [], raf = 0, done = false;
        rec.ondataavailable = function (e) { if (e.data && e.data.size) parts.push(e.data); };
        rec.onstop = function () { cancelAnimationFrame(raf); try { ac && ac.close(); } catch (_) {} URL.revokeObjectURL(url); var b = new Blob(parts, { type: (rec.mimeType || mt || 'video/webm').split(';')[0] }); if (!b.size) return reject(new Error('This video could not be prepared.')); if (raw && raw.size < b.size) return resolve(raw); resolve(b); };
        function draw() { if (done) return; try { g.drawImage(v, 0, 0, w, h); } catch (_) {} if (d && onp) onp(Math.min(0.99, v.currentTime / d)); raf = requestAnimationFrame(draw); }
        v.onended = function () { done = true; setTimeout(function () { try { rec.stop(); } catch (_) {} }, 150); };
        rec.start(1000); v.currentTime = 0;
        var p = v.play(); if (p && p.catch) p.catch(function () { v.muted = true; v.play().catch(function () { bad('Tap the video button again to prepare it.'); }); });
        draw();
      };
    });
  }
  async function uploadVideo(vd) {
    var t = await token();
    var r = await fetch('/api/req-video', { method: 'POST', headers: { Authorization: 'Bearer ' + t, 'Content-Type': vd.type }, body: vd.blob });
    var d = {}; try { d = await r.json(); } catch (_) {}
    if (!r.ok || !d.path) throw new Error(d.error || 'The video could not be uploaded.');
    return d.path;
  }
  function shrink(file) {
    return new Promise(function (resolve, reject) {
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () {
        var s = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url); c.toBlob(function (b) { b ? resolve(b) : reject(new Error('A photo could not be read.')); }, 'image/jpeg', 0.85);
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('A photo could not be read. Try a JPG or PNG.')); };
      img.src = url;
    });
  }
  async function upload(blob) {
    var t = await token(), uid = session.user.id;
    var path = uid + '/' + (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2)) + '.jpg';
    var r = await fetch(SB + '/storage/v1/object/' + REQ_BUCKET + '/' + path, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + t, 'Content-Type': 'image/jpeg', 'x-upsert': 'false' }, body: blob });
    if (!r.ok) throw new Error('A photo could not be uploaded. Please try again.');
    return path;
  }
  var reqPhone = '';
  $('req-form').addEventListener('submit', async function (e) { hintT.forEach(clearTimeout); hideHint();
    e.preventDefault();
    var msg = $('req-msg'), btn = $('req-go'); msg.className = 'msg'; msg.textContent = '';
    var codeStep = !$('req-code').hidden;
    if (!codeStep) {
      reqPhone = e164($('req-phone').value);
      var land = $('req-land').checked;
      if (!reqPhone) { msg.textContent = land ? 'Enter your 10-digit phone number.' : 'Enter your 10-digit mobile number.'; $('req-phone').focus(); return; }
      if ($('note').value.trim().length < 3) { msg.textContent = 'Say in a few words what happened.'; $('note').focus(); return; }
      if (st.vidBusy) { msg.textContent = 'Wait a moment, the video is still getting ready.'; return; }
      if (!$('req-cam').checked && st.photos.length < 3 && !st.video) { msg.textContent = 'Add at least 3 photos or a short video of the job, or pick Estimate on the Cam.'; try { $('slots').scrollIntoView({ block: 'center' }); } catch (_) {} return; }
      if (askVal() === 'budget' && !digits(($('req-budget') || {}).value || '')) { msg.textContent = 'Enter your budget, or pick Send me prices.'; $('req-budget').focus(); return; }
      if (!$('req-where').hidden) {
        var svc0 = $('req-svc').value, z0 = digits($('req-zip').value).slice(0, 5);
        if (!svc0) { msg.textContent = 'Pick what you need.'; $('req-svc').focus(); return; }
        if (z0.length < 5) { msg.textContent = 'Enter your ZIP code.'; $('req-zip').focus(); return; }
        var v0 = null; try { v0 = await zipLookup(z0); } catch (_) {}
        if (!v0) { msg.textContent = 'We could not find this ZIP code.'; $('req-zip').focus(); return; }
        st.service = svc0; st.zip = z0; st.city = v0.city; st.state = v0.state; st.lat = v0.lat; st.lng = v0.lng; store('prosring_zip', z0);
      }
      if ($('req-name')) { var fn0 = $('req-name').value.trim().split(/\s+/)[0].replace(/[^A-Za-z\u00C0-\u024F'-]/g, ''); if (fn0.length < 2) { msg.className = 'msg'; msg.textContent = 'Enter your first name (one name), so the pro knows who to call.'; $('req-name').focus(); return; } $('req-name').value = fn0; } // owner 12-14: name required
      if (!agreed('req-agree', 'req-agree-l', msg)) return;
      if (land) {
        st.pref = 'call';
        if (!(await token())) {
          var em = $('req-email').value.trim();
          if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { show('req-email', true); msg.textContent = 'A landline cannot get a text code. Enter your email and we send you a sign-in link.'; $('req-email').focus(); return; }
          btn.disabled = true;
          try {
            store(REQ_DRAFT, { at: Date.now(), service: st.service, zip: st.zip, city: st.city, state: st.state, lat: st.lat, lng: st.lng, note: $('note').value, phone: $('req-phone').value, name: ($('req-name') || {}).value || '', cnt: st.cnt, fromRq: st.step === 'rq' });
            await sendEmailLink(em);
            msg.className = 'msg good'; msg.textContent = 'Check your email and tap the link. Your request will be ready to post.';
          } catch (err2) { msg.textContent = err2.message; }
          finally { btn.disabled = false; }
          return;
        }
        btn.disabled = true;
        try { await postRequest(); } catch (err3) { msg.textContent = err3.message; } finally { btn.disabled = false; }
        return;
      }
    }
    btn.disabled = true;
    try {
      if (!(await token())) await silentRemembered(reqPhone);
      var signedPhone = e164(myPhone());
      if (!(await token()) || (signedPhone && signedPhone !== reqPhone)) {
        if (!codeStep && await tryRemembered(reqPhone)) { await postRequest(); return; }
        if (!codeStep) {
          await sendCode(reqPhone); store('prosring_phone', reqPhone);
          show('req-fields', false); show('req-code', true); $('req-code-why').textContent = 'We texted a code to ' + fmtPhone(reqPhone) + ' — so pros know you are real.';
          btn.textContent = 'Confirm & post'; $('req-code-in').value = ''; setTimeout(function () { $('req-code-in').focus(); }, 50);
          return;
        }
        await verifyCode(reqPhone, $('req-code-in').value);
      }
      await postRequest();
    } catch (err) { msg.textContent = err.message; }
    finally { btn.disabled = false; }
  });
  function askVal() { var r = document.querySelector('#ask input[name=ask]:checked'); return r ? r.value : 'talk'; }
  (function () {
    var box = $('ask'); if (!box) return;
    function sync() { box.querySelectorAll('.ask-o').forEach(function (l) { l.classList.toggle('on', l.querySelector('input').checked); }); var v = askVal(); show('ask-bud', v === 'budget'); var hh = $('ask-hint'); hh.textContent = v === 'estimate' ? 'Pros text or call you with their price.' : v === 'talk' ? 'Pros contact you and you talk about the job.' : ''; hh.hidden = v === 'budget'; }
    box.addEventListener('change', sync);
    var b = $('req-budget');
    if (b) {
      b.addEventListener('input', function () { var d = digits(b.value).slice(0, 6); b.value = d ? Number(d).toLocaleString('en-US') : ''; });
    }
  })();
  async function postRequest() {
    var note = $('note').value.trim().replace(/\s+/g, ' ');
    var label = LABEL[st.service] || st.service;
    var title = (note.length >= 3 ? note.slice(0, 70) + (note.length > 70 ? '…' : '') : label);
    var ask = askVal(), bud = digits(($('req-budget') || {}).value || '');
    var askLine = ask === 'budget' && bud ? 'Customer budget: $' + Number(bud).toLocaleString('en-US') : ask === 'estimate' ? 'Customer wants your price estimate. Text or call with your price.' : 'Customer wants you to contact him and talk about the job.';
    var cam = !!($('req-cam') && $('req-cam').checked);
    if (cam) askLine = '📹 ESTIMATE ON THE CAM: the customer will show you the problem on a live video call from their phone. Text or call to set the time.\n' + askLine;
    if (ask === 'budget' && bud) title = 'Budget $' + Number(bud).toLocaleString('en-US') + ' · ' + title; else if (ask === 'estimate') title = 'Price wanted · ' + title;
    if (cam) title = '📹 Cam estimate · ' + title;
    title = title.slice(0, 90);
    var text = st.pref !== 'call', call = st.pref !== 'text';
    // processing screen starts right away; the work runs underneath
    closeReq(); startProc();
    var paths = [];
    for (var i = 0; i < st.photos.length; i++) paths.push(await upload(await shrink(st.photos[i].file)));
    if (st.video) { try { paths.push(await uploadVideo(st.video)); } catch (ev) { if (!paths.length) throw ev; } }
    var id = await rpc('texcontractor_request_create', { p_service: st.service, p_state: st.state, p_city: st.city, p_title: title, p_body: askLine + '\n\n' + note + '\n\nZIP: ' + st.zip + ' · via ProsRing', p_photo_paths: paths, p_contact_chat: false, p_contact_text: text, p_contact_call: call, p_phone: reqPhone }, true);
    var rid = String(Array.isArray(id) ? id[0] : id);
    try { var fnm = (($('req-name') || {}).value || '').trim(); if (fnm) await rpc('texcontractor_request_set_name', { p_request_id: rid, p_name: fnm }, true); } catch (_) {} // owner 12-15: one first name on the request; pro alerts say it instead of 'the customer'
    try { var nm = (($('req-name') || {}).value || '').trim().replace(/\s+/g, ' ').slice(0, 40); if (nm) { store('prosring_name', nm); var md0 = (session && session.user && session.user.user_metadata) || {}; if (md0.full_name !== nm) { var uu = await api('/auth/v1/user', { method: 'PUT', headers: authHeaders(await token()), body: JSON.stringify({ data: { full_name: nm } }) }); if (uu && uu.id) { session.user = uu; store(SESSION_KEY, session); } } } } catch (_) {}
    try { await rpc('texcontractor_request_set_boom', { p_request_id: rid, p_wanted_pros: st.cnt }, true); } catch (_) {}
    track('pr_request_posted', { service: st.service, state: st.state, count: st.cnt, pref: st.pref, photos: paths.length, ask: ask, budget: bud || '', cam: cam ? 1 : 0 });
    if ($('req-budget')) $('req-budget').value = '';
    st.photos.forEach(function (p) { URL.revokeObjectURL(p.url); }); st.photos = []; $('note').value = '';
    proc.ok = true;
  }

  // ---------- processing screen ----------
  var proc = { ok: false, timers: [] };
  function startProc() {
    proc.ok = false; proc.timers.forEach(clearTimeout); proc.timers = [];
    $('core').classList.add('away'); show('orbit-wrap', false); show('rq-wrap', false); show('proc', true); $('proc').classList.remove('done');
    var msgs = ['It’s going through…', 'Processing your request inside the system…', 'Matching the closest pros…', 'When a pro ' + (st.pref === 'call' ? 'calls' : st.pref === 'text' ? 'texts' : 'texts or calls') + ' you, please pick up your phone.', 'Done. Your request is in the system.', 'Thank you! Let us know when a pro reaches you, so the system stops sending you reminders.'];
    var el = $('proc-msg'), bar = $('proc-bar'); bar.style.width = '0';
    var k = 0;
    function step() {
      if (k === 4 && !proc.ok) { proc.timers.push(setTimeout(step, 600)); return; } // wait for the real post before "Done"
      if (k >= 4) $('proc').classList.add('done');
      var last = k === msgs.length - 1;
      el.className = 'proc-msg'; void el.offsetWidth; el.textContent = msgs[k]; el.className = 'proc-msg ' + (last ? 'stay' : 'in');
      bar.style.width = Math.round((k + 1) / msgs.length * 100) + '%';
      k++;
      if (!last) proc.timers.push(setTimeout(step, 1900));
      else proc.timers.push(setTimeout(endProc, 4200));
    }
    step();
  }
  function endProc() {
    show('proc', false); $('core').classList.remove('away'); clearRing(); stage.classList.remove('paused');
    if (st.reqFromRq) { st.reqFromRq = false; $('issue').value = ''; st.service = ''; enterRequests(false); return; }
    $('issue').value = ''; st.service = ''; go('issue');
  }
  // if the post fails, show it inside the processing circle
  var _post = postRequest;
  postRequest = async function () {
    try { await _post(); } catch (e) {
      proc.timers.forEach(clearTimeout); proc.timers = [];
      $('proc-msg').className = 'proc-msg stay'; $('proc-msg').textContent = e.message || 'Something went wrong. Please try again.';
      proc.timers.push(setTimeout(function () { show('proc', false); openReq(); $('req-msg').textContent = e.message || ''; }, 3500));
    }
  };

  // ---------- profile ----------
  function closeProf() { show('prof', false); $('prof-btn').setAttribute('aria-expanded', 'false'); }
  $('prof-btn').addEventListener('click', function (e) { e.stopPropagation(); var open = $('prof').hidden; show('prof', open); this.setAttribute('aria-expanded', String(open)); if (open) { renderProfile(); loadMyRequests(); loadMyRatings(); } });
  document.addEventListener('click', function (e) { if (!$('prof').hidden && !e.target.closest('#prof,#prof-btn')) closeProf(); });
  function renderProfile() {
    var u = session && session.user, md = (u && u.user_metadata) || {};
    show('prof-in', !!u); show('prof-out', !u);
    var lab = document.querySelector('.prof-label'); if (lab) lab.textContent = u ? '' : 'Sign in';
    var fo = $('foot-out'); if (fo) fo.hidden = !u;
    $('prof-btn').classList.toggle('in', !!u); $('prof-btn').setAttribute('aria-label', u ? 'My profile (signed in)' : 'My profile');
    var pic = (u && md.avatar_url) || load('prosring_photo');
    if (u) {
      $('prof-name').value = md.full_name || md.display_name || '';
      $('prof-phone').value = fmtPhone(u.phone || md.contact_phone || '');
      $('prof-phone').readOnly = !!u.phone; $('prof-phone').title = u.phone ? 'Signed in with this phone' : '';
      $('prof-email').value = md.contact_email || (u.email && !/@(phone|texcontractor)\./.test(u.email) ? u.email : '') || '';
      $('prof-hello').textContent = md.full_name ? 'Hi, ' + String(md.full_name).split(' ')[0] : 'My profile';
    } else $('prof-hello').textContent = 'My profile';
    $('prof-photo').innerHTML = pic ? '<img alt="My photo" src="' + esc(pic) + '">' : '<span>Add photo</span>';
    $('prof-pic').innerHTML = pic ? '<img alt="" src="' + esc(pic) + '">' : '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>';
  }
  // owner 12-10 19:54: signed-in customers rate the pros they texted/called (from their profile)
  async function loadMyRatings() {
    var box = $('my-rate-list'); if (!box) return;
    var list = Object.keys(CT).filter(function (k) { return CT[k] && CT[k].h !== 'seen' && CT[k].n; }).sort(function (a, b) { return CT[b].t - CT[a].t; }).slice(0, 8);
    show('my-rate', !!(session && list.length)); if (!session || !list.length) { box.innerHTML = ''; return; }
    var mine = {}; try { (await rpc('prosring_my_ratings', {}, true) || []).forEach(function (r) { mine[r.listing_id] = r; }); } catch (_) {}
    box.innerHTML = '';
    list.forEach(function (k) {
      var c = CT[k], kind = k.split(':')[0], id = k.slice(kind.length + 1), r = mine[id] || {};
      var row = document.createElement('div'); row.className = 'rate-row';
      row.innerHTML = '<p class="rate-n"></p><p class="rate-s"></p><div class="rate-stars"></div><div class="rate-rep"><span>Did they reply?</span><button type="button" data-v="1">Yes</button><button type="button" data-v="0">No</button></div><p class="rate-ok" hidden>Thanks!</p>';
      row.querySelector('.rate-n').textContent = c.n; row.querySelector('.rate-s').textContent = c.sv || '';
      var st = r.stars || 0, rep = (r.replied === true) ? 1 : (r.replied === false ? 0 : -1);
      var sw = row.querySelector('.rate-stars');
      function paint() { sw.querySelectorAll('button').forEach(function (b, i) { b.classList.toggle('on', i < st); }); row.querySelectorAll('.rate-rep button').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-v') === rep); }); }
      async function save() { if (!st) return; try { await rpc('prosring_rate_pro', { p_id: id, p_kind: kind, p_stars: st, p_replied: rep < 0 ? null : !!rep }, true); var ok = row.querySelector('.rate-ok'); ok.hidden = false; setTimeout(function () { ok.hidden = true; }, 1800); track('pr_rate', { stars: st }); } catch (_) {} }
      for (var i = 1; i <= 5; i++) (function (n) { var b = document.createElement('button'); b.type = 'button'; b.textContent = '★'; b.setAttribute('aria-label', n + ' stars'); b.addEventListener('click', function (e) { e.stopPropagation(); st = n; paint(); save(); }); sw.appendChild(b); })(i);
      row.querySelectorAll('.rate-rep button').forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); rep = +b.getAttribute('data-v'); paint(); save(); }); });
      paint(); box.appendChild(row);
    });
  }
  async function loadMyRequests() {
    var box = $('my-req-list');
    if (!session) { box.innerHTML = ''; return; }
    box.innerHTML = '<p class="hint">Loading…</p>';
    var rows = [];
    try { rows = await rpc('texcontractor_my_requests', {}, true) || []; } catch (e) { box.innerHTML = '<p class="hint">Could not load your requests.</p>'; return; }
    if (!rows.length) { box.innerHTML = '<p class="hint">No requests yet.</p>'; return; }
    box.innerHTML = rows.slice(0, 10).map(function (r) {
      var open = r.status === 'open';
      var when = new Date(r.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      return '<div class="rq' + (open ? '' : ' done') + '" data-id="' + esc(r.id) + '"><div class="rq-t"><b>' + esc(r.title) + '</b><small>' + esc(LABEL[r.service] || r.service) + ' · ' + esc(r.city) + ', ' + esc(r.state) + ' · ' + when + '</small></div>' +
        (open ? '<div class="rq-a"><button type="button" class="rq-got" data-close="got">✅ Got a pro</button><button type="button" class="rq-cancel" data-close="cancel">Cancel</button></div>' : '<span class="rq-s">Closed</span>') + '</div>';
    }).join('');
  }
  $('my-req-list').addEventListener('click', async function (e) {
    var sb = e.target.closest('[data-star]'); // owner 12-14: "Got a pro" -> stars (kept private) -> closed
    if (sb) { e.stopPropagation(); var rw = sb.closest('.rq'); rw.querySelectorAll('[data-star]').forEach(function (x) { x.disabled = true; });
      try { await rpc('texcontractor_request_got_pro', { p_request_id: rw.dataset.id, p_rating: +sb.dataset.star || null }, true); track('pr_req_got_pro'); } catch (err) { $('prof-msg').className = 'msg'; $('prof-msg').textContent = err.message; }
      loadMyRequests(); return; }
    var b = e.target.closest('[data-close]'); if (!b) return;
    var row = b.closest('.rq'), id = row.dataset.id, why = b.dataset.close;
    if (why === 'got') { e.stopPropagation(); var ra = row.querySelector('.rq-a'); ra.className = 'rq-stars'; ra.innerHTML = '<span>Great! How was ProsRing?</span><div>' + [5, 4, 3, 2, 1].map(function (n) { return '<button type="button" data-star="' + n + '" aria-label="' + n + ' star' + (n > 1 ? 's' : '') + '">★</button>'; }).join('') + '</div><small>Tap a star to close your request.</small>'; return; }
    if (!row.classList.contains('confirm')) { row.classList.add('confirm'); b.textContent = why === 'got' ? 'Tap again to close' : 'Tap again to cancel'; setTimeout(function () { if (row.isConnected) { row.classList.remove('confirm'); loadMyRequests(); } }, 4000); return; }
    b.disabled = true;
    try { await rpc('texcontractor_request_close', { p_request_id: id }, true); track(why === 'got' ? 'pr_req_got_pro' : 'pr_req_cancel'); } catch (err) { $('prof-msg').className = 'msg'; $('prof-msg').textContent = err.message; }
    loadMyRequests();
  });
  function closeProfX() { closeProf(); }
  $('prof-x').addEventListener('click', closeProfX);
  $('prof-signin').addEventListener('click', function () { closeProf(); st.prevStep = st.step; st.authFromProfile = true; st.afterAuth = function () { st.authFromProfile = false; go(st.prevStep || 'issue'); show('prof', true); renderProfile(); loadMyRequests(); }; $('auth-why').textContent = 'We text you a code. No password.'; $('core').classList.remove('away'); show('req', false); openAuth(); });
  // owner 12-04: Sign out lives only as a small link in the footer (signed-in members only), not in the profile panel
  if ($('foot-out')) $('foot-out').addEventListener('click', function (e) { e.preventDefault(); $('prof-out-btn').click(); });
  $('prof-out-btn').addEventListener('click', function () { /* owner 12-04: sign out on this device only; the device stays remembered for this phone (no new code next time) */ saveSession(null); store('prosring_photo', null); renderProfile(); $('my-req-list').innerHTML = ''; });
  $('prof-save').addEventListener('click', async function () {
    var m = $('prof-msg'), em = $('prof-email').value.trim(), nm = $('prof-name').value.trim().replace(/\s+/g, ' ').slice(0, 60), ph = $('prof-phone').value;
    m.className = 'msg'; m.textContent = '';
    if (em && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { m.textContent = 'Check the email address.'; return; }
    var data = { full_name: nm || null, contact_email: em || null };
    if (!session.user.phone) { if (ph && !e164(ph)) { m.textContent = 'Enter a 10-digit U.S. phone.'; return; } data.contact_phone = ph ? e164(ph) : null; }
    try {
      var u = await api('/auth/v1/user', { method: 'PUT', headers: authHeaders(await token()), body: JSON.stringify({ data: data }) });
      if (u && u.id) { session.user = u; store(SESSION_KEY, session); renderProfile(); }
      m.className = 'msg good'; m.textContent = 'Saved ✓';
    } catch (e) { m.textContent = e.message; }
  });
  $('prof-photo').addEventListener('click', function () { $('prof-photo-in').click(); });
  $('prof-photo-in').addEventListener('change', async function () {
    var f = this.files && this.files[0]; this.value = ''; if (!f) return;
    var m = $('prof-msg'); m.className = 'msg';
    if (!session) { m.textContent = 'Sign in first.'; return; }
    try {
      var blob = await new Promise(function (res, rej) { var img = new Image(), url = URL.createObjectURL(f); img.onload = function () { var c = document.createElement('canvas'), s = 320, k = Math.min(img.width, img.height); c.width = c.height = s; c.getContext('2d').drawImage(img, (img.width - k) / 2, (img.height - k) / 2, k, k, 0, 0, s, s); URL.revokeObjectURL(url); c.toBlob(function (b) { b ? res(b) : rej(new Error('Photo could not be read.')); }, 'image/jpeg', 0.85); }; img.onerror = function () { rej(new Error('Photo could not be read.')); }; img.src = url; });
      m.textContent = 'Uploading…';
      var t = await token(), path = session.user.id + '/account/' + (crypto.randomUUID ? crypto.randomUUID() : Date.now()) + '.jpg';
      var r = await fetch(SB + '/storage/v1/object/texcontractor-media/' + path, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + t, 'Content-Type': 'image/jpeg' }, body: blob });
      if (!r.ok) throw new Error('Your photo could not be uploaded. Please try again.');
      var u = await api('/auth/v1/user', { method: 'PUT', headers: authHeaders(t), body: JSON.stringify({ data: { avatar_url: SB + '/storage/v1/object/public/texcontractor-media/' + path } }) });
      if (u && u.id) { session.user = u; store(SESSION_KEY, session); }
      m.className = 'msg good'; m.textContent = 'Photo saved ✓'; renderProfile();
    } catch (e) { m.textContent = e.message; }
  });

  // ---------- start ----------
  var savedZip = load('prosring_zip'); if (savedZip) { $('zip').value = savedZip; }

  // ---------- requests (owner 12-05): same circle, open requests orbit outside, pros contact as the customer chose ----------
  var RQ = { list: [], shown: [], sel: null, zip: null };
  var RQ_BUCKET_URL = SB + '/storage/v1/object/public/' + REQ_BUCKET + '/';
  function rqPhoto(p) { return p ? RQ_BUCKET_URL + String(p).split('/').map(encodeURIComponent).join('/') : ''; }
  function rqZip(r) { var m = String(r.body || '').match(/ZIP:\s*(\d{5})/); return m ? m[1] : ''; }
  function rqBody(r) { return String(r.body || '').replace(/\n*\s*ZIP:\s*\d{5}.*$/s, '').replace(/\s*·\s*via ProsRing\s*$/i, '').trim(); }
  async function rqCount() {
    try { var n = await api('/rest/v1/rpc/texcontractor_requests_open_count', { method: 'POST', headers: authHeaders(), body: '{}' }); n = +(Array.isArray(n) ? n[0] : n) || 0; $('pb-req').classList.toggle('live', n > 0); return n; } catch (_) { return 0; }
  }
  async function rqLoad() {
    var t = ''; try { t = await token(); } catch (_) {}
    var rows = []; try { rows = await api('/rest/v1/rpc/texcontractor_requests_list', { method: 'POST', headers: authHeaders(t), body: JSON.stringify({ p_limit: 60, p_offset: 0 }) }) || []; } catch (_) { rows = []; }
    RQ.list = rows;
    // owner 12-24: requests the admin marked "done" show around the ring as small circles with a green check
    var dn = []; try { dn = await api('/rest/v1/rpc/texcontractor_requests_done', { method: 'POST', headers: authHeaders(t), body: JSON.stringify({ p_limit: 12 }) }) || []; } catch (_) { dn = []; }
    dn.forEach(function (q) { q.done = true; }); RQ.done = dn;
    return rows;
  }
  function rqAll() { return RQ.list.concat(RQ.done || []); }
  function rqCam(r) { return /^\s*📹\s*Cam estimate/i.test(r.title || '') || /ESTIMATE ON THE CAM/.test(r.body || ''); }
  function rqTitle(r) { return String(r.title || '').replace(/^\s*📹\s*Cam estimate\s*·\s*/i, ''); }
  function rqLabel(r) { return (LABEL[r.service] || r.service) + ' · ' + r.city + ', ' + r.state; }
  function rqPlace() {
    var wrap = $('rq-orbit'); wrap.innerHTML = '';
    var list = RQ.shown, dl = RQ.shownDone || [], n = list.length;
    var tr = $('trades'); if (tr) [].forEach.call(tr.children, function (x) { x.classList.remove('rq-hid'); });
    if (!n && !dl.length) { show('rq-wrap', false); return; }
    show('rq-wrap', true);
    var S = dims.S, sz = dims.mobile ? 50 : 66, r = dims.C / 2 + (dims.mobile ? 0 : dims.band) + 16 + sz / 2;
    if (r + sz / 2 > S / 2) r = S / 2 - sz / 2 - 2;
    list.forEach(function (q, i) {
      var a = -Math.PI / 2 + i * 2 * Math.PI / Math.max(n, 1) + (n === 1 ? Math.PI / 5 : 0);
      var b = document.createElement('button'); b.type = 'button'; b.className = 'pro rqb' + (q.done ? ' rqdone' : '');
      b.style.setProperty('--sz', sz + 'px'); b.style.left = (S / 2 + r * Math.cos(a)) + 'px'; b.style.top = (S / 2 + r * Math.sin(a)) + 'px';
      b.style.animationDelay = (0.1 + i * 0.06) + 's';
      var c = document.createElement('span'); c.className = 'counter';
      var im = document.createElement('img'); im.alt = ''; var ph0 = (Array.isArray(q.photo_paths) ? q.photo_paths : []).filter(function (x) { return !isVid(x); })[0]; var ph = ph0 ? rqPhoto(ph0) : '';
      im.src = ph || ('img/fig-' + (FIG[q.service] || 'handyman') + '.webp'); if (!ph) im.className = 'fig';
      c.appendChild(im);
      if (rqCam(q)) { var cb = document.createElement('i'); cb.className = 'rq-camb'; cb.textContent = '📹'; cb.title = 'Estimate on the Cam'; c.appendChild(cb); }
      if (q.done) { var db = document.createElement('i'); db.className = 'rq-doneb'; db.textContent = '✓'; db.title = 'Done'; c.appendChild(db); }
      var tip = document.createElement('em'); tip.className = 'rq-tip'; tip.textContent = (q.done ? '✅ Done · ' : '') + (rqCam(q) ? '📹 Cam · ' : '') + rqLabel(q) + (rqZip(q) ? ' ' + rqZip(q) : ''); c.appendChild(tip);
      b.appendChild(c); b.setAttribute('aria-label', 'Request: ' + rqLabel(q));
      b.addEventListener('click', function (e) { e.stopPropagation(); rqOpen(q); });
      wrap.appendChild(b); q.el = b;
    });
    // owner 12-24: done requests take the places of the figures inside the ring, side by side from the top
    var slots = tr ? [].filter.call(tr.children, function (x) { return x.offsetWidth > 0 && getComputedStyle(x).display !== 'none'; }) : []; // offsetWidth ignores the entrance scale animation
    if (dl.length && !slots.length) { RQ.tries = (RQ.tries || 0) + 1; if (RQ.tries < 12) setTimeout(function () { if (st.step === 'rq') rqPlace(); }, 350); return; } // figures not laid out yet
    RQ.tries = 0;
    var wr = wrap.getBoundingClientRect();
    var dn = Math.min(dl.length, slots.length); // owner 12-24: spread evenly around the ring (figure, done, figure, done...)
    dl.slice(0, dn).forEach(function (q, i) {
      var si = Math.floor(i * slots.length / dn), sl = slots[si];
      var sr = sl.getBoundingClientRect(), dsz = Math.round(Math.min(sl.offsetWidth, sl.offsetHeight) * (dims.mobile ? 0.8 : 0.72));
      var b = document.createElement('button'); b.type = 'button'; b.className = 'pro rqb rqdone';
      b.style.setProperty('--sz', dsz + 'px'); b.style.left = (sr.left + sr.width / 2 - wr.left) + 'px'; b.style.top = (sr.top + sr.height / 2 - wr.top) + 'px';
      b.style.animationDelay = (0.1 + i * 0.06) + 's';
      var c = document.createElement('span'); c.className = 'counter';
      var im = document.createElement('img'); im.alt = ''; var ph0 = (Array.isArray(q.photo_paths) ? q.photo_paths : []).filter(function (x) { return !isVid(x); })[0]; var ph = ph0 ? rqPhoto(ph0) : '';
      im.src = ph || ('img/fig-' + (FIG[q.service] || 'handyman') + '.webp'); if (!ph) im.className = 'fig';
      c.appendChild(im);
      var db = document.createElement('i'); db.className = 'rq-doneb'; db.textContent = '✓'; c.appendChild(db);
      var tip = document.createElement('em'); tip.className = 'rq-tip'; tip.textContent = '✅ Done · ' + rqLabel(q); c.appendChild(tip);
      b.appendChild(c); b.setAttribute('aria-label', 'Done request: ' + rqLabel(q));
      b.addEventListener('click', function (e) { e.stopPropagation(); rqOpen(q); });
      wrap.appendChild(b); q.el = b; sl.classList.add('rq-hid');
    });
  }
  function rqFilter() {
    var z = RQ.zip;
    if (!z) { RQ.shown = RQ.list.slice(); RQ.shownDone = (RQ.done || []).slice(); return; }
    var near = function (q) { var gk = (q.state + "|" + q.city).toLowerCase(), g = staticGeo[gk] || geoCache[gk]; if (!g || !g.length) return q.state === z.state; return Math.min.apply(null, g.map(function (p) { return miles(z.lat, z.lng, p[0], p[1]); })) <= 75; };
    RQ.shown = RQ.list.filter(near); RQ.shownDone = (RQ.done || []).filter(near);
  }
  function rqHome() {
    RQ.sel = null; if (FULL.el === $('rq-one')) fullClose(); show('rq-one', false); show('rq-home', true); stage.classList.remove('paused'); $('core').classList.remove('rqbig');
    rqAll().forEach(function (q) { if (q.el) q.el.classList.remove('on', 'dim'); });
    var n = RQ.shown.length, nd = (RQ.shownDone || []).length;
    $('rq-count').textContent = [n ? n + ' open' : '', nd ? nd + ' done ✅' : ''].filter(Boolean).join(' · '); show('rq-count', n + nd > 0);
    $('rq-hint').textContent = n ? 'Homeowners posted a job. Point at one to see where. Tap to read.' : nd ? 'Recently done ✅ Tap one to see the job. Post yours free, pros near you will see it.' : (RQ.zip ? 'No open requests near ' + RQ.zip.city + ' right now. Post yours free, pros near you will see it.' : 'Pros near you are waiting. Post your request free.');
  }
  // owner 12-16: anyone can read every request (photos + details). Signing up is needed only to contact the customer (rqContact).
  async function rqOpen(q) {
    if (!$('req').hidden) closeReq(); // owner 12-05: a click on a request while the post form is open shows that request
    RQ.sel = q; stage.classList.add('paused');
    rqAll().forEach(function (x) { if (x.el) { x.el.classList.toggle('on', x === q); x.el.classList.toggle('dim', x !== q); } });
    $('rq-chip').textContent = rqLabel(q) + (rqZip(q) ? ' ' + rqZip(q) : '');
    $('rq-title').textContent = rqTitle(q) || (LABEL[q.service] || q.service); show('rq-cam', rqCam(q));
    var body = rqBody(q).replace(/^📹 ESTIMATE ON THE CAM:[^\n]*\n?/, ''); $('rq-body').textContent = body && body !== q.title ? body : ''; $('rq-body').hidden = !$('rq-body').textContent;
    var ph = $('rq-ph'); ph.innerHTML = '';
    (Array.isArray(q.photo_paths) ? q.photo_paths : []).slice(0, 7).forEach(function (p) { if (isVid(p)) { var vv = document.createElement('video'); vv.src = '/rv/' + p; vv.controls = true; vv.playsInline = true; vv.preload = 'metadata'; vv.className = 'rq-vid'; vv.addEventListener('click', function (e) { e.stopPropagation(); }); ph.appendChild(vv); return; } var im = document.createElement('img'); im.src = rqPhoto(p); im.alt = 'Photo'; im.addEventListener('click', function (e) { e.stopPropagation(); var on = im.classList.contains('zoom'); ph.querySelectorAll('img').forEach(function (x) { x.classList.remove('zoom'); }); if (!on) im.classList.add('zoom'); }); ph.appendChild(im); });
    ph.hidden = !ph.children.length;
    var chatOnly = !q.contact_text && !q.contact_call;
    show('rq-text', !!q.contact_text || chatOnly); show('rq-call', !!q.contact_call);
    $('rq-text').querySelector('span:last-child').textContent = chatOnly ? 'I can help' : 'Text';
    $('rq-note').textContent = chatOnly ? 'Send the customer a short offer. They get your name and number.' : q.contact_text && q.contact_call ? 'The customer asked for a text or a call. Pros confirm their phone once.' : q.contact_call ? 'The customer asked for a call. Pros confirm their phone once.' : 'The customer asked for a text. Pros confirm their phone once.';
    show('rq-num', false); $('rq-note').classList.remove('warn'); $('rq-note').classList.toggle('rq-done-note', !!q.done);
    if (q.done) { show('rq-text', false); show('rq-call', false); $('rq-note').textContent = '✅ Done · ' + (q.close_reason || 'A pro contacted them'); }
    $('core').classList.add('rqbig'); show('rq-home', false); show('rq-one', true); fullOpen('rq-one', function () { rqHome(); });
  }
  async function rqContact(how) {
    var q = RQ.sel; if (!q) return; var note = $('rq-note');
    var t = ''; try { t = await token(); } catch (_) {}
    note.classList.add('warn');
    if (!t) {
      note.innerHTML = 'To contact this customer, join as a pro. It is free.<br><a class="rq-join" href="/join?from=request">Join as a pro, free ›</a><br><button type="button" class="link" id="rq-signin">Already listed? Sign in</button>';
      var si = $('rq-signin'); if (si) si.addEventListener('click', function (e) { e.stopPropagation(); track('pr_rq_signin', {}); openAuth(); });
      track('pr_rq_contact_locked', { service: q.service }); return;
    }
    if (!q.contact_text && !q.contact_call) {
      try { await rpc('texcontractor_request_offer', { p_request_id: q.id, p_message: 'Hi, I saw your request on ProsRing (' + (q.title || LABEL[q.service] || q.service) + '). I can help. Reply here or text me.' }, true); note.textContent = 'Sent. The customer gets your offer with your name and number.'; }
      catch (e) { var m = String(e.message || ''); note.innerHTML = /Only technicians|listing/i.test(m) ? 'Only pros listed for this service in this state can send an offer. <a href="/join?from=request">Add yourself free</a>.' : m.replace(/</g, '&lt;'); }
      return;
    }
    var row = null; try { row = await rpc('texcontractor_request_get', { p_request_id: q.id }, true); row = Array.isArray(row) ? row[0] : row; } catch (_) {}
    var ph = row && row.phone ? digits(row.phone) : '';
    if (!ph) { note.innerHTML = 'Only pros listed on ProsRing can contact customers. <a href="/join?from=request">Add yourself free</a> with this phone, then come back.'; return; }
    if (ph.length === 11 && ph[0] === '1') ph = ph.slice(1);
    var msg = 'Hi, I saw your request on ProsRing: ' + (q.title || LABEL[q.service] || q.service) + '. I can help. When is a good time?';
    note.classList.remove('warn');
    var link = how === 'call' ? 'tel:+1' + ph : 'sms:+1' + ph + (/(iPhone|iPad|iPod)/.test(navigator.userAgent) ? '&' : '?') + 'body=' + encodeURIComponent(msg);
    // owner 12-05: on a computer show the number big (and the ready message to copy); on a phone open the text / call app
    var n = $('rq-num'); n.innerHTML = ''; var a = document.createElement('a'); a.href = link; a.textContent = (how === 'call' ? '📞 ' : '📱 ') + fmtPhone(ph); n.appendChild(a);
    if (how === 'text') { var cp = document.createElement('button'); cp.type = 'button'; cp.className = 'link'; cp.textContent = 'Copy message'; cp.onclick = function (e) { e.stopPropagation(); try { navigator.clipboard.writeText(msg).then(function () { cp.textContent = 'Copied ✓'; }); } catch (_) {} }; n.appendChild(cp); }
    show('rq-num', true);
    note.textContent = isPhone ? (how === 'call' ? 'Your phone is calling the customer.' : 'Your text app opened with a ready message.') : (how === 'call' ? 'Call this number from your phone.' : 'Text this number from your phone. Copy the ready message.');
    if (isPhone) location.href = link;
  }
  $('rq-text').addEventListener('click', function (e) { e.stopPropagation(); rqContact('text'); });
  $('rq-call').addEventListener('click', function (e) { e.stopPropagation(); rqContact('call'); });
  $('rq-back').addEventListener('click', function (e) { e.stopPropagation(); rqHome(); });
  document.addEventListener('click', function (e) { if (st.step !== 'rq' || !RQ.sel) return; var t = e.target; if (!t || !t.closest || t.closest('#rq-one, #full-card, .rqb, button, a, input, select, textarea, header, footer, .tnav')) return; rqHome(); });
  async function rqNear() {
    var z = digits($('rq-zip').value).slice(0, 5); $('rq-zip').value = z; var area = $('rq-area');
    if (z.length < 5) { RQ.zip = null; area.textContent = ''; rqFilter(); rqPlace(); rqHome(); return; }
    var v = null; try { v = await zipLookup(z); } catch (_) {}
    if (!v) { area.className = 'area bad'; area.textContent = 'We could not find this ZIP code.'; return; }
    area.className = 'area'; area.textContent = '📍 ' + v.city + ', ' + v.state; store('prosring_zip', z);
    RQ.zip = v; var rsts = {}; RQ.list.forEach(function (q) { if (q.state) rsts[String(q.state).toLowerCase()] = 1; }); await Promise.race([Promise.all(Object.keys(rsts).map(loadStateGeo)), sleep(1500)]);
    await Promise.race([Promise.all(RQ.list.map(function (q) { return cityGeo(q.city, q.state); })), sleep(1200)]);
    rqFilter(); rqPlace(); rqHome();
  }
  $('rq-near').addEventListener('click', rqNear);
  $('rq-zip').addEventListener('keydown', function (e) { if (e.key === 'Enter') rqNear(); });
  $('rq-post').addEventListener('click', function (e) { e.stopPropagation(); st.reqFromRq = true; openReq(); });
  async function enterRequests(push) {
    try { clearRing(); } catch (_) {}
    show('orbit-wrap', false); document.body.classList.add('rq-mode');
    if (push) { try { history.pushState({ rq: 1 }, '', '/?requests'); } catch (_) {} }
    go('rq'); rqHome(); $('rq-hint').textContent = 'Loading requests…';
    var sz = load('prosring_zip'); if (sz && !$('rq-zip').value) $('rq-zip').value = sz;
    await rqLoad(); RQ.zip = null; rqFilter(); rqPlace(); rqHome(); rqCount();
    track('pr_view');
  }
  $('pb-req').addEventListener('click', function (e) { e.preventDefault(); enterRequests(true); });
  window.addEventListener('popstate', function () { if (/[?&]requests/.test(location.search)) enterRequests(false); else if (st.step === 'rq') { go('issue'); } });
  window.addEventListener('resize', function () { if (st.step === 'rq') setTimeout(rqPlace, 120); });

  layout(); renderProfile(); go('issue');
  // owner 12-16: the first page asks 'Need a pro?' or 'Are you a pro?'; a refresh keeps the visitor where he was
  function splitShow(on) {
    var sp = $('split'); if (!sp) return;
    document.body.classList.toggle('split-on', !!on); sp.hidden = !on;
    if (on && isPhone && sp.parentNode !== $('s-issue')) { try { var qh = document.querySelector('#s-issue .q'); $('s-issue').insertBefore(sp, qh); } catch (_) {} }
    if (on) { try { var nb = document.querySelector('.tnav') || document.querySelector('header.top'); document.documentElement.style.setProperty('--sptop', Math.round(nb.getBoundingClientRect().bottom + 14) + 'px'); } catch (_) {} }
    saveNav();
  }
  (function () {
    var q = null; try { q = new URLSearchParams(location.search); } catch (_) {}
    var deep = (location.hash && location.hash.indexOf('access_token=') >= 0) || (q && (q.has('service') || q.has('requests') || q.has('rq') || q.has('zip')));
    // owner 12-17 13:07: computer opens the site directly (no two cards); 'Are you a pro?' shows on the right instead. Phone keeps the two cards.
    if (!deep && isPhone && (!NAV0 || NAV0.step === 'split')) splitShow(true);
    $('sp-cust').addEventListener('click', function () { track('pr_split_cust'); splitShow(false); go('issue'); });
    $('sp-pro').addEventListener('click', function () { track('pr_split_pro'); });
    addEventListener('resize', function () { if (document.body.classList.contains('split-on')) splitShow(true); });
    var br = document.querySelector('a.brand'); if (br) br.addEventListener('click', function () { try { sessionStorage.removeItem('pr_nav'); } catch (_) {} }, true);
    // owner 12-16: 'Find a pro' on the Requests page must leave Requests and open the services (not restore Requests)
    document.querySelectorAll('a.rq-home').forEach(function (a) { a.addEventListener('click', function () { try { sessionStorage.setItem('pr_nav', JSON.stringify({ step: 'issue' })); } catch (_) {} }, true); });
  })();
  window.__prReady = 1;
  // owner 12-12: welcome voice removed (owner: "ما بدنا اياه")
  // owner 12-12: quick poll like Claude's (computer only, once per visitor, bottom side, after page 2 or 40s; one tap and it goes away)
  (function () {
    var K = 'pr_poll_done';
    try { if (/[?&]poll=1\b/.test(location.search)) localStorage.removeItem(K); if (localStorage.getItem(K)) return; } catch (_) { return; }
    if (isPhone || innerWidth <= 700) return;
    var css = '#prPoll{position:fixed;right:24px;bottom:96px;z-index:60;display:flex;align-items:center;gap:6px;background:#fff;border:1px solid #E2E8F0;border-radius:999px;box-shadow:0 8px 24px rgba(15,23,42,.16);padding:5px 6px 5px 14px;font:600 13px Inter,system-ui,sans-serif;color:#334155;white-space:nowrap;transform:translateY(16px);opacity:0;transition:opacity .4s,transform .4s}' +
      '#prPoll.on{transform:none;opacity:1}#prPoll button{border:0;background:#F1F5F9;border-radius:999px;padding:5px 11px;font:700 13px Inter,system-ui,sans-serif;color:#0F172A;cursor:pointer}#prPoll button:hover{background:#E0E7FF}' +
      '#prPoll .pp-x{background:none;color:#94A3B8;font-size:16px;padding:2px 6px}#prPoll .pp-x:hover{background:none;color:#0F172A}body.reqopen #prPoll{display:none}';
    var shown = false, t0 = Date.now();
    function done(v) { try { localStorage.setItem(K, v || 'x'); } catch (_) {} if (v) track('pr_poll', { vote: v }); var b = document.getElementById('prPoll'); if (b) { b.classList.remove('on'); setTimeout(function () { b.remove(); }, 450); } }
    function open() {
      if (shown) return; shown = true;
      var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
      var b = document.createElement('div'); b.id = 'prPoll'; b.setAttribute('role', 'group'); b.setAttribute('aria-label', 'Quick feedback');
      b.innerHTML = '<span>How is ProsRing doing?</span><button type="button" data-v="bad">👎 Bad</button><button type="button" data-v="fine">😐 Fine</button><button type="button" data-v="good">👍 Good</button><button type="button" class="pp-x" aria-label="Close">×</button>';
      b.addEventListener('click', function (e) { var x = e.target.closest('button'); if (!x) return; done(x.getAttribute('data-v') || ''); });
      document.body.appendChild(b); requestAnimationFrame(function () { requestAnimationFrame(function () { b.classList.add('on'); }); });
    }
    (function wait() { if (shown) return; var page2 = st.step && st.step !== 'issue'; if (page2 || Date.now() - t0 > 40000) { setTimeout(open, page2 ? 4000 : 0); return; } setTimeout(wait, 1500); })();
  })();
  rqCount(); if (/[?&]requests\b/.test(location.search)) setTimeout(function () { enterRequests(false); }, 0);
  // owner 12-12: LIVE strip with the newest real open request (service · city · time ago) -> registered pros see it and open Requests
  (function () {
    function ago(ts) { var m = Math.max(1, Math.round((Date.now() - new Date(ts).getTime()) / 60000)); return m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago'; }
    async function live() {
      var el = $('live-rq');
      if (!el) { el = document.createElement('a'); el.id = 'live-rq'; el.className = 'live-rq'; el.href = '/?requests'; el.hidden = true; var hd = innerWidth <= 700 ? document.getElementById('pub-bar') : document.querySelector('header.top'); if (!hd) return; hd.insertAdjacentElement('afterend', el);
        el.addEventListener('click', function (e) { e.preventDefault(); try { enterRequests(false); } catch (_) { location.href = '/?requests'; } }); }
      var rows = []; try { rows = await api('/rest/v1/rpc/texcontractor_requests_list', { method: 'POST', headers: authHeaders(), body: JSON.stringify({ p_limit: 5, p_offset: 0 }) }) || []; } catch (_) { rows = []; }
      rows = rows.filter(function (r) { return r && r.created_at && Date.now() - new Date(r.created_at).getTime() < 7 * 864e5; }).sort(function (x, y) { return new Date(y.created_at) - new Date(x.created_at); });
      if (!rows.length) { el.hidden = true; return; }
      var r = rows[0];
      var sv0 = String(LABEL[r.service] || r.service).split(' / ')[0]; // 12-17: phones get a short line (service · city) so it fits without '…'
      el.innerHTML = '<span class="lv-dot"></span><b>LIVE</b><span class="lv-t">' + (innerWidth <= 700 ? esc(sv0 + ' · ' + r.city) : 'New request: ' + esc((LABEL[r.service] || r.service) + ' · ' + r.city + ', ' + r.state) + ' · ' + ago(r.created_at)) + '</span><span class="lv-go">See it ›</span>';
      el.hidden = false;
    }
    live(); setInterval(function () { if (!document.hidden) live(); }, 60000);
  })();
  (function () { var done = false, evs = isPhone ? ['pointerdown', 'scroll', 'keydown', 'touchstart'] : ['pointermove', 'pointerdown', 'keydown', 'wheel'];
    function fire() { if (done) return; done = true; evs.forEach(function (e) { removeEventListener(e, fire, true); }); track('pr_view'); }
    evs.forEach(function (e) { addEventListener(e, fire, true); }); })();
  // deep links: ?service=<db name or label>&zip=76010
  try {
    var qp = new URLSearchParams(location.search), qs = qp.get('service'), qz = qp.get('zip');
    if (qz && /^\d{5}$/.test(qz)) $('zip').value = qz;
    if (qs) { var hit = SERVICES.filter(function (s) { return s[0].toLowerCase() === qs.toLowerCase() || s[1].toLowerCase() === qs.toLowerCase(); })[0]; if (hit) pickService(hit[0]); }
  } catch (_) {}
  if (session) token();
  // first visit only (desktop): people beside the ring, one at a time, slow fade in / out
  var HELLO = {
    home: [['hello-tech', 'l', 14800], ['hello-clean', 'r', 14800]],
    zip: [['hello-ac', 'l', 7400], ['hello-elec', 'r', 7400]],
    ring: [['hello-plumber', 'l', 0]]  // 0 = fade in slowly and stay (owner 12-02: every time the pros ring shows, until the visitor contacts a pro)
  };
  // ring figure per service (owner 12-02); anything else keeps hello-plumber
  var FIG = {
    'Plumbing Pipe Repair': 'plumber', 'Plumbing Drain Repair': 'plumber',
    'Central Air Conditioning Repair or Maintenance': 'ac', 'Heating System Repair or Maintenance': 'heating',
    'Electrical and Wiring Repair': 'elec', 'Roof Repair or Maintenance': 'roof', 'Garage Door Repair': 'garage',
    'Lawn Mower, Water Pump & Outdoor Equipment Repair': 'mower', 'Outdoor Landscaping and Design': 'landscape',
    'Tree Trimming and Removal': 'tree', 'House Cleaning': 'clean', 'Pest Control Services': 'pest',
    'Local Moving (under 50 miles)': 'movers', 'Furniture Moving and Heavy Lifting': 'movers', 'Dog Training': 'dog',
    'General Automotive Services: Towing, Key Programming, Window Tinting & Tire Services': 'tow',
    'Handyman': 'handyman', 'Furniture Assembly': 'handyman', 'General Labor and Helpers': 'handyman',
    'Appliance Repair or Maintenance': 'appliance', 'Interior Painting': 'painting',
    'Carpet Cleaning': 'carpet', 'Upholstery and Furniture Cleaning': 'carpet', 'Drywall Repair and Texturing': 'drywall',
    'Floor Installation or Replacement': 'flooring', 'Fence and Gate Installation': 'fence', 'Lock Installation and Repair': 'locksmith',
    'Pressure Washing': 'pressure', 'Swimming Pool Cleaning & Maintenance': 'pool', 'Junk Removal': 'junk',
    'Mobile Auto Mechanic': 'mechanic', 'TV Mounting': 'tv', 'Gutter Cleaning and Maintenance': 'gutter',
    'Concrete Installation': 'concrete', 'Dog Grooming': 'grooming',
    'Bathroom Remodel': 'bathroom', 'Home Foundation Repair': 'foundation', 'Deck or Porch Remodel or Addition': 'deck',
    'Window Repair': 'window', 'Door Installation': 'door', 'Lighting Installation': 'lighting', 'Metalwork': 'welding',
    'Mobile Auto Detailing': 'detailing', 'Window Tinting': 'tint', 'Computer Repair': 'computer',
    'Home Inspection Consulting': 'inspection', 'General Contracting': 'gc', 'Interior Design': 'interior',
    'Architectural Services': 'architect', 'Notarization': 'notary', 'Barber & Hair Styling Services': 'barber',
    'Babysitting & Childcare Services': 'babysit', 'Tutoring & Education Services': 'tutor', 'Personal Training': 'trainer',
    'In-Home Nursing Care': 'care', 'Wedding and Event Photography': 'photo', 'DJ Services': 'dj', 'Event Planning': 'event',
    'Wedding and Event Makeup': 'makeup', 'Wedding Officiant': 'officiant', 'Private Taxi & Transportation Services': 'rides',
    'Specialty Meal Preparation & Dietary Cooking': 'chef', 'Dog Training & Horse Riding Lessons': 'horse'
  };
  // owner 12-04: rotate the welcome figures; never repeat the ones shown on the last visit
  var FIGPOOL = ['ac','appliance','architect','babysit','barber','bathroom','care','carpet','chef','clean','computer','concrete','deck','detailing','dj','dog','door','drywall','elec','event','fence','flooring','foundation','garage','gc','grooming','gutter','handyman','heating','horse','inspection','interior','junk','landscape','lighting','locksmith','makeup','mechanic','movers','mower','notary','nurse','officiant','painting','pest','photo','plumber','pool','pressure','rides','roof','tint','tow','trainer','tree','tutor','tv','welding','window'], figUsed = {};
  try { (JSON.parse(localStorage.getItem('prosring_fig_last') || '[]')).forEach(function (f) { figUsed[f] = 1; }); } catch (_) {}
  var figNow = [];
  function pickFig() {
    var c = FIGPOOL.filter(function (f) { return !figUsed[f]; }); if (!c.length) { figUsed = {}; c = FIGPOOL.slice(); }
    var f = c[Math.floor(Math.random() * c.length)]; figUsed[f] = 1; figNow.push(f);
    try { localStorage.setItem('prosring_fig_last', JSON.stringify(figNow.slice(-4))); } catch (_) {}
    return f;
  }
  function hello(key) {
    if (window.innerWidth < 1100 || !HELLO[key]) return;
    var force = /[?&]hello=1/.test(location.search), k = 'prosring_hello_' + key, seen = false;
    try { seen = !!localStorage.getItem(k); } catch (_) {}
    // owner 12-04: show every visit (was first visit only)
    try { localStorage.setItem(k, '1'); } catch (_) {}
    var box = $('hello-pros'); if (!box) return;
    // owner 12-13: the cam photo fades out slowly when the visitor moves on (do not cut it)
    Array.prototype.slice.call(box.children).forEach(function (c) { if (c.classList.contains('cam-ad')) { c.classList.remove('on'); setTimeout(function () { c.remove(); }, 3400); } else c.remove(); }); box.hidden = false;
    var t = 800;
    HELLO[key].forEach(function (h) {
      var fig = h[0];
      if (key === 'ring' && FIG[st.service]) fig = 'fig-' + FIG[st.service];
      else if (key !== 'ring') fig = 'fig-' + pickFig();  // owner 12-04: a different person every visit (59 figures)
      if (h[1] === 'l') return; // owner 12-15: the left side is now the fixed 'why ProsRing was built' technician
      // owner 12-17: on the computer home page the right side is the 'Are you a pro?' card (fades in like the figures, then stays)
      if (key === 'home' && h[1] === 'r') {
        var pc = document.createElement('div'); pc.className = 'pro-side';
        pc.innerHTML = '<p class="sp-t">Are you a pro?</p><p class="sp-s">Get jobs near you by text.<br>No lead fees. Free.</p><a class="sp-btn sp-p" href="join?from=home_side">Join Free \u2192</a>';
        // owner 12-22: awareness video (Rossen Reports hidden-camera repair scams) — plays right here, no leaving the site
        pc.insertAdjacentHTML('beforeend', '<div class="sp-vid"><p class="sp-vt">Before you hire, watch this</p><button type="button" class="sp-vb" aria-label="Play video: how repair scams work"><img src="https://i.ytimg.com/vi/2NggXedyZ9w/hqdefault.jpg" alt="" loading="lazy"><i aria-hidden="true"></i></button><p class="sp-vc">How repair scams work. Stay aware.</p></div>');
        pc.querySelector('.sp-vb').addEventListener('click', function () { var b = this, f = document.createElement('iframe'); f.src = 'https://www.youtube-nocookie.com/embed/2NggXedyZ9w?autoplay=1&rel=0'; f.title = 'How repair scams work (Rossen Reports)'; f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.allowFullscreen = true; f.className = 'sp-vf'; b.replaceWith(f); track('pr_scam_video'); });
        pc.querySelector('a').addEventListener('click', function () { track('pr_split_pro'); });
        box.appendChild(pc); setTimeout(function () { pc.classList.add('on'); }, t);
        // owner 12-25: the card shows 10 s, then fades away for a clean screen (Join is in the panel below). Not while the video plays.
        setTimeout(function () { if (!pc.isConnected || pc.querySelector('.sp-vf')) return; pc.classList.remove('on'); pc.classList.add('sp-gone'); setTimeout(function () { if (pc.isConnected && !pc.querySelector('.sp-vf')) pc.remove(); }, 1200); }, t + 10000);
        return;
      }
      var im = document.createElement('img'); im.src = 'img/' + fig + '.webp'; im.alt = ''; im.className = 'h-' + h[1]; if (fig !== h[0]) im.className += ' fig'; box.appendChild(im);
      // owner 12-12 21:33: on the home page the first (left) figure is the Estimate on the Cam water-heater photo, square corners, slow fade in/out
      if (key === 'home' && h[1] === 'l') { im.src = 'img/cam/water-heater.jpg'; im.alt = 'Estimate on the Cam: a homeowner shows a leaking water heater to a pro on a video call'; im.className = 'h-l cam-ad'; im.addEventListener('click', function () { track('pr_cam_hello_click'); location.href = '/estimate-on-the-cam'; }); }
      var on = t, off = t + h[2];
      setTimeout(function () { im.classList.add('on'); }, on);
      var say = (h[1] === 'r' && key !== 'ring') ? nbSay(box, im, on) : null;
      // owner 12-13: the cam photo stays until the visitor moves to the next step; the right figure still comes and goes on its usual timing
      if (im.classList.contains('cam-ad')) { im.classList.add('stay'); t = off + 3000; return; }
      if (!h[2]) { im.classList.add('stay'); if (key === 'ring') ringJoin(box, im); return; }
      setTimeout(function () { im.classList.remove('on'); if (say) say.alone(); }, off);
      setTimeout(function () { im.remove(); }, off + 2800);
      t = off + 3000;
    });
  }
  // owner 12-16: a line beside the right figure (two lines, take turns); when the figure fades out the line stays in its place
  var NB = ['Find your neighbor pro', 'Give the job to your neighbor pro'];
  function nbSay(box, im, on) {
    var i = 0; try { i = (+localStorage.getItem('prosring_nb') || 0) % 2; localStorage.setItem('prosring_nb', String((i + 1) % 2)); } catch (_) { i = Math.floor(Math.random() * 2); }
    var s = document.createElement('div'); s.className = 'nb-say'; s.textContent = NB[i]; box.appendChild(s);
    var alone = false;
    function pos() {
      if (!s.isConnected || !im.isConnected) return;
      var w = im.getBoundingClientRect(), b = box.getBoundingClientRect(), fw = w.width, fh = w.height;
      // owner 12-17: when the figure is not on screen (window made smaller, box hidden) the line jumped to the top-left over the QR code; hide it instead
      if (!w.width || !w.height || !b.width || innerWidth < 1100) { s.style.visibility = 'hidden'; return; }
      s.style.visibility = '';
      if (im.naturalWidth && im.naturalHeight) { var k = Math.min(w.width / im.naturalWidth, w.height / im.naturalHeight); fw = im.naturalWidth * k; fh = im.naturalHeight * k; }
      var x = w.left - b.left + fw / 2; x = Math.max(140, Math.min(x, b.width - 140));
      var y = alone ? (w.bottom - b.top - fh * .55) : (w.bottom - b.top - fh - 14);
      s.style.left = x + 'px'; s.style.top = Math.max(10, y) + 'px';
      // never on top of the QR code
      var q = $('qr'), qr = q && !q.hidden ? q.getBoundingClientRect() : null, r = s.getBoundingClientRect();
      if (qr && qr.width && r.left < qr.right + 12 && r.right > qr.left && r.top < qr.bottom + 12 && r.bottom > qr.top) s.style.visibility = 'hidden';
    }
    if (im.complete) pos(); im.addEventListener('load', pos); addEventListener('resize', pos);
    setTimeout(function () { pos(); s.classList.add('on'); }, on + 1400);
    return { alone: function () { pos(); alone = true; s.classList.add('alone'); pos(); } };
  }
  // owner 12-03: the ring figure invites pros (desktop) — short, our own words
  function ringJoin(box, im) {
    var a = document.createElement('a'); a.className = 'ring-join'; a.target = '_blank'; a.rel = 'noopener';
    a.href = '/join?from=ring_fig';
    a.textContent = "There's a spot in the ring for you \u2192";
    a.addEventListener('click', function () { track('pr_join_fig', { service: st.service }); });
    box.appendChild(a);
    function pos() { if (!im.isConnected) return; var w = im.getBoundingClientRect(), b = box.getBoundingClientRect(); a.style.left = (w.left - b.left + w.width / 2) + 'px'; a.style.top = (w.top - b.top + w.height * .8) + 'px'; }
    if (im.complete) pos(); im.addEventListener('load', pos); addEventListener('resize', pos); setTimeout(pos, 300); setTimeout(function () { pos(); a.classList.add('on'); }, 2600);
  }
  hello('home');
  // owner 12-03: small 'Add to your phone' link in the footer (no pop-ups)
  (function () {
    var link = $('a2hs'), sheet = $('a2hs-sheet'), deferred = null; if (!link || !sheet) return;
    document.body.appendChild(sheet); // owner 12-05 21:13: the sheet sat inside the footer, so the 'Not sure who to pick?' box covered it
    var pill = $('a2hs-pill'); if (pill) pill.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); link.click(); });
    addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; });
    var ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    link.addEventListener('click', function (e) {
      e.preventDefault(); track('pr_a2hs_open', { ios: ios ? 1 : 0 });
      if (deferred) { deferred.prompt(); deferred.userChoice.then(function (c) { track('pr_a2hs_' + (c && c.outcome || 'x')); deferred = null; }); return; }
      try { hideNudge(); } catch (_) {} $('a2hs-ios').hidden = !ios; $('a2hs-and').hidden = ios; sheet.hidden = false;
    });
    sheet.addEventListener('click', function (e) { if (e.target === sheet || e.target.closest('.a2hs-x')) sheet.hidden = true; });
    if ('serviceWorker' in navigator) { try { navigator.serviceWorker.register('/sw.js').catch(function () {}); } catch (_) {} }
  })();
  // desktop only: QR to continue on the phone
  (function () {
    if (isPhone || window.innerWidth < 900 || !window.TexQR) return;
    
    try {
      var rows = TexQR('https://prosring.com/?utm_source=qr_desktop'), n = rows.length, c = $('qr-c'), g = c.getContext('2d'), q = 4, s = c.width / (n + q * 2);
      g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#0F172A';
      rows.forEach(function (r, y) { r.forEach(function (on, x) { if (on) g.fillRect(Math.floor((x + q) * s), Math.floor((y + q) * s), Math.ceil(s), Math.ceil(s)); }); });
      show('qr', true);
    } catch (_) {}
  })();
  (async function () {
    if (!(await captureLinkSession())) return;
    var r = load(RESUME_KEY, true); store(RESUME_KEY, null);
    var d = load(REQ_DRAFT, true); store(REQ_DRAFT, null);
    if (d && Date.now() - d.at < 3600e3) { // landline customer came back from the email link: his request form is ready
      st.service = d.service; st.zip = d.zip; st.city = d.city; st.state = d.state; st.lat = d.lat; st.lng = d.lng; st.cnt = d.cnt || st.cnt;
      if (d.fromRq) { try { enterRequests(false); } catch (_) {} }
      openReq();
      $('note').value = d.note || ''; $('req-phone').value = d.phone || ''; if ($('req-name') && d.name) $('req-name').value = d.name; $('req-land').checked = true; $('req-agree').checked = true; landSync();
      
      $('req-msg').className = 'msg good'; $('req-msg').textContent = 'You are signed in. Tap Post to send your request.';
      return;
    }
    if (r && r.service && Date.now() - r.at < 3600e3) {
      if (r.zip) $('zip').value = r.zip;
      pickService(r.service); await checkZip();
      if (!$('show-btn').disabled) startRing();
    }
  })();

  (async function () {
    if (location.hash && location.hash.indexOf('access_token=') >= 0) return;
    try { var q0 = new URLSearchParams(location.search); if (q0.has('service') || q0.has('rq') || q0.has('req')) return; } catch (_) {}
      var nv = NAV0;
      try {
        if (nv && nv.step === 'rq') { enterRequests(false); }
        else if (nv && nv.service && /^(zip|ring|auth|done)$/.test(nv.step)) {
          if (nv.zip) $('zip').value = nv.zip;
          pickService(nv.service);
          if (nv.step !== 'zip' && nv.zip) {
            await checkZip();
            if (!$('show-btn').disabled) {
              await startRing();
              if (nv.sel) { var sp = ring.list.filter(function (x) { return String(x.id) + '|' + x.kind === nv.sel; })[0]; if (sp) selectPro(sp); }
              if (nv.req) openReq();
            }
          }
        }
      } catch (_) {}
      })();
  // welcome message under the ring: once per visitor (?hello=1 replays)
  (function () {
    var w = document.getElementById('welcome'); if (!w) return;
    var force = false, seen = false;
    try { force = new URLSearchParams(location.search).get('hello') === '1'; seen = localStorage.getItem('prosring_welcome') === '1'; } catch (_) {}
    if (seen && !force) return;
    setTimeout(function () {
      var issue = document.getElementById('s-issue'); if (issue && issue.hidden) return;
      w.classList.add('show');
      try { localStorage.setItem('prosring_welcome', '1'); } catch (_) {}
      setTimeout(function () { w.classList.remove('show'); }, 11500);
    }, 900);
  })();
})();

/* (12-17) the old phone cam strip was removed for good: the owner turned it off on 12-10 */

/* owner 12-14: holiday tree hides itself after New Year */
try{if(Date.now()>=Date.parse('2027-01-02T06:00:00Z')){const x=document.querySelector('.xtree');if(x)x.remove();}}catch(e){}

/* owner 12-19: DAILY counter (home step + above the pros list): real count of today's site activity (prosring_daily_count RPC, resets at midnight CT) */
(function(){
  var els=document.querySelectorAll('.pr-daily');if(!els.length)return;
  var SB='https://rryehtaskbjnfbodymjj.supabase.co',K='sb_publishable_10LgFmHximAplWyQXKNopw_2peqDb7r',cur=0;
  function paint(){for(var i=0;i<els.length;i++){els[i].hidden=false;els[i].querySelector('.pr-daily-n').textContent=cur}}
  function show(v){if(v<=cur){cur=v;paint();return}(function s(){cur++;paint();if(cur<v)setTimeout(s,cur+30<v?12:400)})()}
  function get(){fetch(SB+'/rest/v1/rpc/prosring_daily_count',{method:'POST',headers:{apikey:K,Authorization:'Bearer '+K,'Content-Type':'application/json'},body:'{}'}).then(function(r){return r.ok?r.json():null}).then(function(v){if(typeof v==='number'&&v>0)show(v)}).catch(function(){})}
  get();setInterval(get,60000);
})();
