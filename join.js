/* ProsRing — pros add themselves (owner 12-05): phone code → short profile → photos. Saved into the same pro database. */
(function () {
  'use strict';
  var SB = 'https://rryehtaskbjnfbodymjj.supabase.co', KEY = 'sb_publishable_10LgFmHximAplWyQXKNopw_2peqDb7r', BUCKET = 'texcontractor-media';
  var SERVICES = window.PR_SERVICES || [];
  var $ = function (id) { return document.getElementById(id); };
  function store(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} }
  function load(k) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (_) { return null; } }
  function digits(s) { return String(s || '').replace(/\D/g, ''); }
  function e164(s) { var d = digits(s); if (d.length === 11 && d[0] === '1') d = d.slice(1); return d.length === 10 ? '+1' + d : ''; }
  function H(t) { return { apikey: KEY, Authorization: 'Bearer ' + (t || KEY), 'Content-Type': 'application/json' }; }
  async function api(path, opts) {
    var r = await fetch(SB + path, opts); var txt = await r.text(); var b = null; try { b = txt ? JSON.parse(txt) : null; } catch (_) { b = txt; }
    if (!r.ok) { var e = new Error((b && (b.msg || b.message || b.error_description || b.error)) || ('Error ' + r.status)); e.status = r.status; throw e; }
    return b;
  }
  // events use the existing ProsRing log names (view / code_sent / verified); detail tells it was the pro page
  var EVM = { pr_join_view: ['view', 'pro_join_page'], pr_join_code: ['code_sent', 'pro_join'], pr_join_verified: ['verified', 'pro_join'], pr_join_done: ['view', 'pro_joined'] };
  function track(ev, extra) { var m = EVM[ev]; if (!m) return; extra = extra || {}; try { fetch(SB + '/rest/v1/rpc/prosring_log', { method: 'POST', keepalive: true, headers: H(), body: JSON.stringify({ p_sid: sid, p_ev: m[0], p_service: extra.p_service || null, p_state: extra.p_state || null, p_city: extra.p_city || null, p_detail: m[1], p_device: /Mobi/i.test(navigator.userAgent) ? 'mobile' : 'desktop', p_src: 'join' }) }).catch(function () {}); } catch (_) {} }
  var sid = (load('prosring_sid') || ''); if (!sid) { sid = Math.random().toString(36).slice(2, 8); store('prosring_sid', sid); }

  // ---------- sign-in (same account as the ProsRing home page) ----------
  var SESSION_KEY = 'prosring_session', session = load(SESSION_KEY);
  function saveSession(s) {
    if (!s || !s.access_token) { session = null; store(SESSION_KEY, null); return; }
    session = { access_token: s.access_token, refresh_token: s.refresh_token, expires_at: s.expires_at || (Math.floor(Date.now() / 1000) + (s.expires_in || 3600)), user: s.user || (session && session.user) };
    store(SESSION_KEY, session);
    try { var ph = session.user && session.user.phone ? e164(session.user.phone) : ''; if (ph && session.refresh_token) store('prosring_remember', { phone: ph, rt: session.refresh_token }); } catch (_) {}
  }
  async function token() {
    if (!session) return '';
    if (session.expires_at && session.expires_at - 60 > Date.now() / 1000) return session.access_token;
    try { var s = await api('/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: H(), body: JSON.stringify({ refresh_token: session.refresh_token }) }); saveSession(s); return s.access_token; }
    catch (e) { if (e && (e.status === 400 || e.status === 401 || e.status === 403)) { saveSession(null); return ''; } return session ? session.access_token : ''; }
  }
  async function user() { var t = await token(); if (!t) return null; try { var u = await api('/auth/v1/user', { headers: H(t) }); if (u && u.id) { session.user = u; store(SESSION_KEY, session); } return u; } catch (_) { return session && session.user; } }
  var sent = 0;
  $('p-send').addEventListener('click', async function () {
    var p = e164($('p-phone').value), m = $('p-msg'); m.className = 'msg';
    if (!p) { m.className = 'msg err'; m.textContent = 'Enter your 10-digit U.S. mobile number.'; return; }
    if (Date.now() - sent < 8000) return; sent = Date.now();
    this.disabled = true; m.textContent = 'Sending your code…';
    try {
      // a phone that was confirmed on this device before signs in again without a new code
      var r = load('prosring_remember');
      if (r && r.phone === p && r.rt) { try { var s0 = await api('/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: H(), body: JSON.stringify({ refresh_token: r.rt }) }); if (s0 && s0.access_token) { saveSession(s0); await afterSignIn(); return; } } catch (_) {} }
      await api('/auth/v1/otp', { method: 'POST', headers: H(), body: JSON.stringify({ phone: p, create_user: true, channel: 'sms', data: { account_intent: 'pro', signup_source: 'prosring' } }) });
      track('pr_join_code'); $('p-code-row').hidden = false; m.textContent = 'We texted you a code. Type it here.'; $('p-code').focus();
    } catch (e) { m.className = 'msg err'; m.textContent = e.message; }
    finally { this.disabled = false; }
  });
  $('p-verify').addEventListener('click', async function () {
    var m = $('p-msg'), c = digits($('p-code').value); if (c.length < 4) { m.className = 'msg err'; m.textContent = 'Enter the code we texted you.'; return; }
    this.disabled = true; m.className = 'msg'; m.textContent = 'Checking…';
    try {
      var s = await api('/auth/v1/verify', { method: 'POST', headers: H(), body: JSON.stringify({ type: 'sms', phone: e164($('p-phone').value), token: c }) });
      if (!s || !s.access_token) throw new Error('That code did not work. Try again.');
      saveSession(s); track('pr_join_verified'); await afterSignIn();
    } catch (e) { m.className = 'msg err'; m.textContent = e.message; }
    finally { this.disabled = false; }
  });
  async function afterSignIn() {
    var t = await token(), u = await user();
    if (!t || !u) return;
    try { var md = u.user_metadata || {}; if (!md.prosring_at) await api('/auth/v1/user', { method: 'PUT', headers: H(t), body: JSON.stringify({ data: { prosring_at: new Date().toISOString(), account_intent: md.account_intent || 'pro' } }) }); } catch (_) {}
    // same member record the pro site uses
    try { await fetch(SB + '/rest/v1/texcontractor_members?on_conflict=user_id', { method: 'POST', headers: Object.assign(H(t), { Prefer: 'resolution=merge-duplicates,return=minimal' }), body: JSON.stringify({ user_id: u.id, email: u.email || '', display_name: null, avatar_url: null, provider: 'phone', last_sign_in_at: u.last_sign_in_at || null, updated_at: new Date().toISOString() }) }); } catch (_) {}
    try { await api('/rest/v1/rpc/texcontractor_claim_my_phone_listings', { method: 'POST', headers: H(t), body: '{}' }); } catch (_) {}
    $('step-phone').hidden = true; $('step-form').hidden = false;
    $('me-phone').textContent = fmt(u.phone || '');
    $('f-name').focus();
  }
  function fmt(p) { var d = digits(p); if (d.length === 11) d = d.slice(1); return d.length === 10 ? '(' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6) : p; }

  // ---------- form ----------
  var sel = $('f-service');
  SERVICES.slice().sort(function (a, b) { return a[1].localeCompare(b[1]); }).forEach(function (s) { var o = document.createElement('option'); o.value = s[0]; o.textContent = s[1]; sel.appendChild(o); });
  var place = null;
  $('f-zip').addEventListener('input', async function () {
    var z = digits(this.value).slice(0, 5), out = $('f-area'); place = null; out.textContent = '';
    if (z.length < 5) return;
    try { var r = await fetch('https://api.zippopotam.us/us/' + z); if (!r.ok) throw 0; var d = await r.json(); var p = d.places[0]; place = { city: p['place name'], state: p['state abbreviation'] }; out.textContent = '📍 ' + place.city + ', ' + place.state; }
    catch (_) { out.textContent = 'We could not find this ZIP code.'; }
  });
  $('f-about').addEventListener('input', function () { $('f-about-n').textContent = this.value.length + ' / 80'; });
  var photo = null, works = [];
  function readResized(file, max) {
    return new Promise(function (ok, bad) {
      var fr = new FileReader(); fr.onerror = function () { bad(new Error('Could not read the photo.')); };
      fr.onload = function () { var im = new Image(); im.onerror = function () { bad(new Error('This file is not a photo.')); };
        im.onload = function () { var k = Math.min(1, max / Math.max(im.width, im.height)); var c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); c.toBlob(function (b) { b ? ok(b) : bad(new Error('Could not read the photo.')); }, 'image/jpeg', 0.85); };
        im.src = fr.result; };
      fr.readAsDataURL(file);
    });
  }
  function thumb(box, blob, onRemove) { var u = URL.createObjectURL(blob); var w = document.createElement('span'); w.className = 'th'; w.innerHTML = '<img alt=""><button type="button" aria-label="Remove">×</button>'; w.querySelector('img').src = u; w.querySelector('button').onclick = function () { w.remove(); onRemove(); }; box.appendChild(w); }
  $('f-photo').addEventListener('change', async function () { var f = this.files[0]; this.value = ''; if (!f) return; try { photo = await readResized(f, 800); var b = $('ph-me'); b.innerHTML = ''; thumb(b, photo, function () { photo = null; }); } catch (e) { alert(e.message); } });
  $('f-work').addEventListener('change', async function () {
    var fs = [].slice.call(this.files); this.value = '';
    for (var i = 0; i < fs.length && works.length < 4; i++) { try { var b = await readResized(fs[i], 1400); works.push(b); (function (bb) { thumb($('ph-work'), bb, function () { works = works.filter(function (x) { return x !== bb; }); $('work-n').textContent = works.length + ' / 4'; }); })(b); } catch (e) { alert(e.message); } }
    $('work-n').textContent = works.length + ' / 4';
  });
  async function upload(t, path, blob) {
    var r = await fetch(SB + '/storage/v1/object/' + BUCKET + '/' + path.split('/').map(encodeURIComponent).join('/'), { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + t, 'Content-Type': 'image/jpeg', 'x-upsert': 'false' }, body: blob });
    if (!r.ok) { var b = await r.json().catch(function () { return {}; }); throw new Error(b.message || b.error || 'Photo upload failed.'); }
  }
  var LINK = /(?:https?:\/\/|www\.|[a-z0-9-]+\.(?:com|net|org|io|co|us|biz|info|me|app|site|link|ly)\b)/i, PHONE = /(?:\+?1[\s.()-]*)?(?:\(?[2-9]\d{2}\)?[\s.()-]*)[2-9]\d{2}[\s.()-]*\d{4}\b/;
  $('step-form').addEventListener('submit', async function (ev) {
    ev.preventDefault();
    var m = $('f-msg'), btn = $('f-go'); m.className = 'msg';
    var name = $('f-name').value.trim(), svc = sel.value, about = $('f-about').value.trim().slice(0, 80), yrs = digits($('f-years').value).slice(0, 2);
    var err = !name ? 'Enter your name or business name.' : (PHONE.test(name) || (name.match(/,/g) || []).length >= 2) ? 'Name only, please (no phone number or list of services).' : !svc ? 'Pick what you do.' : !place ? 'Enter your ZIP code.' : (LINK.test(name + ' ' + about)) ? 'Links are not allowed. Customers text or call you from ProsRing.' : PHONE.test(about) ? 'Your phone number is already on your profile. Please remove it from the text.' : !photo ? 'Add your photo. Customers want to see who is coming.' : works.length < 3 ? 'Add at least 3 photos of your work.' : !$('f-ok').checked ? 'Please tick the box to accept the terms.' : ($('f-sms') && !$('f-sms').checked) ? 'Please tick the box to get new jobs by text.' : '';
    if (err) { m.className = 'msg err'; m.textContent = err; return; }
    btn.disabled = true; btn.textContent = 'Saving…';
    var t = await token(), u = session && session.user;
    if (!t || !u) { btn.disabled = false; btn.textContent = 'Put me in the ring'; m.className = 'msg err'; m.textContent = 'Your sign-in expired. Reload the page and confirm your phone again.'; return; }
    var id = (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, function () { return (Math.random() * 16 | 0).toString(16); }));
    try {
      var pp = null, wp = [];
      if (photo) { pp = u.id + '/' + id + '/profile.jpg'; await upload(t, pp, photo); }
      for (var i = 0; i < works.length; i++) { var w = u.id + '/' + id + '/work-' + (i + 1) + '.jpg'; await upload(t, w, works[i]); wp.push(w); }
      var rec = { id: id, owner_id: u.id, owner_email: u.email || '', real_name: name, email: u.email || '', phone: fmt(u.phone || ''), display_name: name, years: yrs, city: place.city, state: place.state, service: svc,
        about: about || ('Contact ' + name + ' directly for ' + svc + ' in ' + place.city + ', ' + place.state + '. Send a text to get a quote.'),
        speaks_spanish: $('f-es').checked, accepts_cam: !!($('f-cam') && $('f-cam').checked), contact_methods: ['text', 'call'], terms_accepted_at: new Date().toISOString(), sms_alerts_consent_at: ($('f-sms') && $('f-sms').checked) ? new Date().toISOString() : null, profile_photo_path: pp, work_photo_paths: wp, status: 'approved' };
      await api('/rest/v1/texcontractor_submissions', { method: 'POST', headers: Object.assign(H(t), { Prefer: 'return=minimal' }), body: JSON.stringify(rec) });
      track('pr_join_done', { p_service: svc, p_state: place.state, p_city: place.city });
      $('step-form').hidden = true; $('step-done').hidden = false;
      $('done-see').href = '/?utm_source=join';
      $('done-line').textContent = name + ' · ' + (sel.options[sel.selectedIndex] || {}).textContent + ' · ' + place.city + ', ' + place.state;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) { m.className = 'msg err'; m.textContent = 'Could not save yet: ' + e.message; btn.disabled = false; btn.textContent = 'Put me in the ring'; }
  });
  (async function () { var t = await token(); if (t) { await afterSignIn(); } track('pr_join_view'); })();
})();
