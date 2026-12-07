// Site-wide readability: light-gray text on light backgrounds becomes near-black, and
// light pill buttons/links get bold black text with a bright gold border.
// Brand colors (green, orange, gold) and anything on a dark background are left alone.
(function () {
  const rgb = (c) => (c.match(/[\d.]+/g) || []).map(Number);
  const lum = ([r, g, b]) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  const grayish = ([r, g, b]) => Math.max(r, g, b) - Math.min(r, g, b) < 40;
  function bgOf(el) {
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.backgroundImage && cs.backgroundImage !== 'none') return null; // photo or gradient behind the text: keep as designed
      const c = rgb(cs.backgroundColor);
      if (c.length >= 3 && (c[3] === undefined || c[3] > 0.5)) return c;
    }
    return [255, 255, 255];
  }
  function fix(el) {
    if (el.dataset.texReadable) return;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || !el.offsetParent && cs.position !== 'fixed') return; // hidden now; checked again when shown
    el.dataset.texReadable = '1';
    const bg = bgOf(el);
    if (!bg || lum(bg) < 0.8) return; // dark or photo background: keep as designed
    const fg = rgb(cs.color);
    const hasText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (hasText && grayish(fg) && lum(fg) > 0.12) el.style.setProperty('color', '#111', 'important');
    // Light pill buttons / chips.
    const radius = parseFloat(cs.borderTopLeftRadius) || 0;
    const bw = parseFloat(cs.borderTopWidth) || 0;
    const ownBg = rgb(cs.backgroundColor);
    const ownBgLight = ownBg.length < 3 || ownBg[3] === 0 || lum(ownBg) > 0.85;
    if (/^(A|BUTTON|SPAN|LI|LABEL)$/.test(el.tagName) && radius >= 12 && bw > 0 && ownBgLight && el.offsetHeight < 70 && el.textContent.trim().length < 80 && grayish(rgb(cs.borderTopColor))) {
      el.style.setProperty('border', '2px solid #d4a017', 'important');
      el.style.setProperty('box-shadow', 'inset 0 0 0 1px #f7d774, 0 1px 4px rgba(212,160,23,.35)', 'important');
      el.style.setProperty('color', '#000', 'important');
      el.style.setProperty('font-weight', '700', 'important');
      el.querySelectorAll('*').forEach((c) => { c.style.setProperty('color', '#000', 'important'); c.dataset.texReadable = '1'; });
    }
  }
  const SEL = 'body *:not(script):not(style):not(svg):not(svg *):not(img):not(video):not(input):not(select):not(textarea)';
  const run = (root) => { try { (root.querySelectorAll ? root : document).querySelectorAll(SEL).forEach(fix); } catch (e) {} };
  let t = 0;
  const schedule = () => { clearTimeout(t); t = setTimeout(() => run(document), 250); };
  const start = () => { run(document); try { new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'open', 'aria-expanded'] }); } catch (e) {} };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

// Where visitors come from (same keys as tex-auth.js), so a later sign-up knows its source
// even when the visitor first landed on a service, city or guide page.
(function () {
  try {
    const q = new URLSearchParams(location.search);
    let ref = '';
    try { ref = document.referrer && new URL(document.referrer).hostname !== location.hostname ? new URL(document.referrer).hostname : ''; } catch (_) {}
    const ua = navigator.userAgent || '';
    const inApp = /Instagram/i.test(ua) ? 'instagram-app' : /FBAN|FBAV|FB_IAB/i.test(ua) ? 'facebook-app' : /musical_ly|TikTok|BytedanceWebview/i.test(ua) ? 'tiktok-app' : '';
    const source = q.get('utm_source') || (q.get('gclid') ? 'google-ads' : q.get('fbclid') ? 'facebook' : '') || inApp || ref || 'direct';
    const touch = {
      source: source.slice(0, 60), medium: (q.get('utm_medium') || (q.get('gclid') ? 'cpc' : '')).slice(0, 40),
      campaign: (q.get('utm_campaign') || '').slice(0, 80), ref: ref.slice(0, 80), landing: location.pathname.slice(0, 120), at: new Date().toISOString()
    };
    if (!localStorage.getItem('texcontractor-first-touch')) localStorage.setItem('texcontractor-first-touch', JSON.stringify(touch));
    if (touch.source !== 'direct') localStorage.setItem('texcontractor-last-touch', JSON.stringify(touch));
  } catch (_) { /* tracking must never break the page */ }
})();

// Always show the latest version of the page (owner 11-06): if the phone opened an old saved copy
// (from the browser cache or a restored old tab), check the server and reload once when the page changed.
(function () {
  try {
    var loadedAt = Date.now(), key = 'tc_fresh_' + location.pathname;
    function newer(cb) {
      fetch(location.href, { method: 'HEAD', cache: 'no-store' }).then(function (r) {
        var lm = r.headers.get('last-modified');
        if (lm && new Date(lm).getTime() > new Date(document.lastModified).getTime() + 1000) cb();
      }).catch(function () {});
    }
    function reloadOnce() {
      try { if (sessionStorage.getItem(key) === document.lastModified) return; sessionStorage.setItem(key, document.lastModified); } catch (_) {}
      location.reload();
    }
    var nav = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || null;
    if (nav && nav.transferSize === 0 && nav.decodedBodySize > 0) newer(reloadOnce);       // opened from cache
    window.addEventListener('pageshow', function (e) {                                     // old tab brought back
      if (e.persisted && Date.now() - loadedAt > 5 * 60 * 1000) newer(reloadOnce);
    });
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible' && Date.now() - loadedAt > 30 * 60 * 1000) newer(reloadOnce);
    });
  } catch (_) {}
})();

// Owner 11-06: visitors browsing without signing in see the NEW sign-up panel (phone + customer/technician)
// after 30 seconds or after scrolling about 1.5 screens. Once per visit; closing it hides it for the visit.
(function () {
  try {
    if (window.top !== window.self) return;
    if (/bot|crawl|spider|slurp|lighthouse|headless|facebookexternalhit|preview/i.test(navigator.userAgent || '')) return;
    if (navigator.webdriver) return; // 11-21: automated browsers (AI agents, test robots)
    try { if (/[?&]qa=1/.test(location.search)) sessionStorage.setItem('tex_qa', '1'); if (sessionStorage.getItem('tex_qa')) return; } catch (_) {} // Hassan's own checks
    var p = location.pathname;
    if (/(signup|auth|start|account|admin|my-photos|messages|chat|contractor-register|remove-number|privacy|terms|find)/i.test(p)) return;
    // Owner 11-10: a visitor who already picked a ZIP in the panel does not see it again.
    try { if ((JSON.parse(localStorage.getItem('texcontractor-location') || '{}') || {}).zip) return; } catch (_) {}
    if (/^\/(ad|join)\//.test(p)) return;
    if (sessionStorage.getItem('tex_panel_closed')) return;
    var a = JSON.parse(localStorage.getItem('texcontractor-auth-session') || 'null'); if (a && a.access_token) return;
    var shown = false, timer;
    // Owner 11-09 bug: the panel popped up over the 'Text this contractor' sign-up box while the visitor was
    // waiting for the SMS code, so the code box vanished. Never open while any sign-up box is open, while the
    // visitor is typing in a field, or after they have started a sign-up on this visit.
    function busy() {
      var q = document.querySelector('.tqs-back'); if (q && !q.hidden) return true;
      var ae = document.activeElement; if (ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) return true;
      try { if (sessionStorage.getItem('tex_signup_started')) return true; } catch (_) {}
      return false;
    }
    function open() {
      if (shown || document.querySelector('dialog[open]')) return;
      if (document.documentElement.classList.contains('mh')) return; // 11-21: new phone homepage has its own clean flow
      if (busy()) { clearTimeout(timer); timer = setTimeout(open, 20000); return; }
      shown = true; clearTimeout(timer); window.removeEventListener('scroll', onScroll);
      var es = (document.documentElement.lang || '').indexOf('es') === 0 || /\/es\//.test(p);
      var back = (p.replace(/^\//, '') || 'index.html') + location.search;
      // Owner 11-10: the panel asks only for the service + ZIP; the phone is asked later (Text / last step).
      var src = '/find.html?embed=1' + (es ? '&lang=es' : '');
      var st = document.createElement('style');
      st.textContent = '.tex-panel{position:fixed;inset:0;z-index:2147483000;background:rgba(15,23,42,.55);display:flex;align-items:center;justify-content:center;padding:10px}' +
        '.tex-panel-box{position:relative;width:min(460px,100%);height:min(760px,calc(100dvh - 70px));margin-top:44px;border-radius:22px;background:#fff;box-shadow:0 20px 60px rgba(0,0,0,.35)}' +
        '.tex-panel iframe{width:100%;height:100%;border:0;display:block;border-radius:22px}' +
        '.tex-panel-x{position:absolute;top:-46px;right:0;border:2px solid #fff!important;width:38px;height:38px;border-radius:50%;border:0;background:#0f172a;color:#fff;font-size:22px;line-height:38px;cursor:pointer;z-index:2}';
      document.head.appendChild(st);
      var w = document.createElement('div'); w.className = 'tex-panel'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', 'Find a pro near you');
      w.innerHTML = '<div class="tex-panel-box"><button class="tex-panel-x" type="button" aria-label="Close">×</button><iframe title="Find a pro near you" src="' + src + '"></iframe></div>';
      function close() { try { sessionStorage.setItem('tex_panel_closed', '1'); } catch (_) {} w.remove(); document.documentElement.style.overflow = ''; }
      w.querySelector('.tex-panel-x').onclick = close;
      w.addEventListener('click', function (e) { if (e.target === w) close(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
      document.body.appendChild(w); document.documentElement.style.overflow = 'hidden';
    }
    // Owner 11-10: visitors said the panel popped up before they could look at anything (fast scrolling on phones
    // opened it at once). Never open in the first 20 s, even when they scroll; after that, scrolling may open it.
    var t0 = Date.now(), MIN = 20000;
    function onScroll() { if (Date.now() - t0 >= MIN && window.scrollY > window.innerHeight * 1.5) open(); }
    timer = setTimeout(open, Math.max(MIN, window.TEX_PANEL_DELAY || 30000)); // homepage on phones: 20 s (owner 11-10)
    window.addEventListener('scroll', onScroll, { passive: true });
  } catch (_) {}
})();

// Owner 11-06: a signed-in member (pro or customer) who opens the site / home-screen icon sees a clear blinking
// red/green alert at the top when a message is waiting (support messages + customer chats). Also sets the app-icon badge.
(function () {
  try {
    if (window.top !== window.self) return;
    var SB = 'https://rryehtaskbjnfbodymjj.supabase.co', K = 'sb_publishable_10LgFmHximAplWyQXKNopw_2peqDb7r';
    function session() { try { return JSON.parse(localStorage.getItem('texcontractor-auth-session') || 'null'); } catch (_) { return null; } }
    async function tok() {
      try { if (window.TexAuth && TexAuth.getAccessToken) { var t = await TexAuth.getAccessToken(); if (t) return t; } } catch (_) {}
      var s = session(); if (!s || !s.access_token) return null;
      try { var p = JSON.parse(atob(s.access_token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); if (p.exp && p.exp * 1000 < Date.now()) return null; } catch (_) {}
      return s.access_token;
    }
    function uid() { var s = session(); return s && s.user && s.user.id; }
    async function count() {
      var t = await tok(), me = uid(); if (!t || !me) return null;
      var h = { apikey: K, Authorization: 'Bearer ' + t };
      var support = 0, chats = 0;
      try {
        var r = await fetch(SB + '/rest/v1/texcontractor_messages?select=id&read_at=is.null&sender_id=neq.' + me + '&limit=50', { headers: h });
        if (r.ok) support = (await r.json()).length;
      } catch (_) {}
      try {
        var r2 = await fetch(SB + '/rest/v1/rpc/texcontractor_chat_unread', { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, h), body: '{}' });
        if (r2.ok) chats = window.TexChatDock ? 0 : (Number(await r2.text()) || 0); // owner 11-21: chats show on the bottom Chat button
      } catch (_) {}
      return { support: support, chats: chats };
    }
    function css() {
      if (document.getElementById('tex-msg-alert-css')) return;
      var s = document.createElement('style'); s.id = 'tex-msg-alert-css';
      s.textContent = '@keyframes texMsgBlink{0%,100%{background:#d92d20}50%{background:#0b7a63}}' +
        '.tex-msg-alert{position:fixed;top:calc(28px + env(safe-area-inset-top,0px));right:10px;left:auto;z-index:2147482000;display:flex;align-items:center;gap:6px;max-width:min(45vw,260px);padding:8px 10px 8px 12px;border-radius:16px;color:#fff;font:800 .9rem/1.2 system-ui,-apple-system,sans-serif;text-decoration:none;box-shadow:0 10px 30px rgba(0,0,0,.3);animation:texMsgBlink 1.2s ease-in-out infinite}' +
        '.tex-msg-alert b{display:inline-flex;align-items:center;justify-content:center;min-width:26px;height:26px;padding:0 7px;border-radius:999px;background:#fff;color:#d92d20}' +
        '.tex-msg-alert span.x{margin-left:2px;opacity:.85;font-size:1.1rem}' +
        '@media(min-width:700px){.tex-msg-alert{top:96px;right:18px;max-width:340px;font-size:1rem;padding:11px 16px}}';
      document.head.appendChild(s);
    }
    async function check() {
      if (/\/(messages|chat)(\.html)?$/.test(location.pathname)) { try { navigator.clearAppBadge && navigator.clearAppBadge(); } catch (_) {} return; }
      var c = await count(); if (!c) return;
      var n = c.support + c.chats, old = document.getElementById('tex-msg-alert');
      try { if (n && navigator.setAppBadge) navigator.setAppBadge(n); else if (!n && navigator.clearAppBadge) navigator.clearAppBadge(); } catch (_) {}
      if (!n) { if (old) old.remove(); return; }
      try { if (sessionStorage.getItem('tex_msg_alert_closed') === String(n)) return; } catch (_) {}
      css();
      var es = (document.documentElement.lang || '').indexOf('es') === 0;
      var a = old || document.createElement('a');
      a.id = 'tex-msg-alert'; a.className = 'tex-msg-alert'; a.href = c.chats ? '/chat.html' : '/messages.html';
      a.innerHTML = '🔔 ' + (es ? (n === 1 ? 'Tienes un mensaje nuevo' : 'Tienes mensajes nuevos') : (n === 1 ? 'You have a new message' : 'You have new messages')) +
        ' <b>' + (n > 99 ? '99+' : n) + '</b><span class="x" role="button" aria-label="Close">×</span>';
      a.querySelector('.x').onclick = function (e) { e.preventDefault(); e.stopPropagation(); try { sessionStorage.setItem('tex_msg_alert_closed', String(n)); } catch (_) {} a.remove(); };
      if (!old) document.body.appendChild(a);
    }
    function start() { if (!session()) return; setTimeout(check, 1500); setInterval(check, 60000);
      document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') check(); }); }
    if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
  } catch (_) {}
})();

// Owner 11-09: hidden visit counter for the admin only (no phone, name or IP is stored).
// Counts page views and the steps toward signing up, and where the visitor came from.
(function () {
  try {
    var inFrame = window.top !== window.self; // the panel is an iframe on the same visit: count its steps, not a second page view (fix 11-10)
    if (/bot|crawl|spider|slurp|lighthouse|headless|facebookexternalhit|preview/i.test(navigator.userAgent || '')) return;
    if (navigator.webdriver) return; // 11-21: automated browsers (AI agents, test robots)
    try { if (/[?&]qa=1/.test(location.search)) sessionStorage.setItem('tex_qa', '1'); if (sessionStorage.getItem('tex_qa')) return; } catch (_) {} // Hassan's own checks
    if (/admin|visits/i.test(location.pathname)) return;
    // do not count the site owner's own visits
    try { var se = JSON.parse(localStorage.getItem('texcontractor-auth-session') || 'null'); if (se && se.user && (se.user.id === '6d83440a-820a-4309-b666-cba8e24a8290' || se.user.id === '62ac5967-72fb-4a0d-8735-322b40d8ebb2')) return; /* admin + owner's own phone account (11-12) */ } catch (_) {}
    var SB = 'https://rryehtaskbjnfbodymjj.supabase.co', K = 'sb_publishable_10LgFmHximAplWyQXKNopw_2peqDb7r';
    var ss = function (k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (_) { return null; } };
    var sid = ss('tex_vsid'); if (!sid) { sid = Math.random().toString(36).slice(2) + Date.now().toString(36); ss('tex_vsid', sid); }
    var q = new URLSearchParams(location.search);
    var src = q.get('src') || q.get('utm_source') || '';
    var med = q.get('utm_medium') || '';
    if (src && med && src.indexOf(med) < 0) src = src + '/' + med;
    var ref = ''; try { ref = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '') : ''; } catch (_) {}
    if (ref === 'texcontractor.com') ref = '';
    if (!src && ref) src = ref; // e.g. facebook.com, google.com, tiktok.com
    if (src && !ss('tex_vsrc')) ss('tex_vsrc', src.slice(0, 60)); // first touch for the whole visit
    var device = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent || '') ? 'mobile' : 'desktop';
    var send;
    // 'verified' counts NEW accounts only: a returning member who signs in again is not a new sign-up.
    // 12-06 fix: sign-up pages move to the next page right after the code is confirmed, which killed the
    // 1.5 s timer, so new sign-ups were never counted. Now a pending mark survives the page change and the
    // next page sends it (whichever sends first clears the mark, so it is counted once).
    var sendVerified = function () {
      var t = +(ss('tex_vpend') || 0); if (!t) return;
      try { sessionStorage.removeItem('tex_vpend'); } catch (_) {}
      if (Date.now() - t > 30 * 60 * 1000) return;
      try {
        var u = (JSON.parse(localStorage.getItem('texcontractor-auth-session') || 'null') || {}).user || {};
        if (u.created_at && Date.now() - new Date(u.created_at).getTime() > 10 * 60 * 1000) return;
      } catch (_) {}
      send('verified');
    };
    window.texVisit = function (ev) {
      if (ev === 'verified') { ss('tex_vpend', String(Date.now())); setTimeout(sendVerified, 1500); return; }
      send(ev);
    };
    send = function (ev) {
      try {
        fetch(SB + '/rest/v1/rpc/texcontractor_log_visit', { method: 'POST', keepalive: true,
          headers: { apikey: K, Authorization: 'Bearer ' + K, 'Content-Type': 'application/json' },
          body: JSON.stringify({ p_sid: sid, p_path: (location.pathname + (q.get('service') ? '?service=' + q.get('service') : '')).slice(0, 160),
            p_src: ss('tex_vsrc') || '', p_ev: ev || 'view', p_device: device, p_ref: ref }) }).catch(function () {});
      } catch (_) {}
    };
    if (ss('tex_vpend')) setTimeout(sendVerified, 800); // a sign-up confirmed on the previous page
    // 11-21: count a page view only for a real person: first scroll/tap/key, or 8 s with the page visible (bots load and leave).
    if (!inFrame) {
      var counted = false, vis = 0, timer;
      // 11-22: computers count only after a real mouse move/click/key/wheel. Crawlers rendered ~400 desktop 'views' a day by just staying 8 s (0 actions).
      var evs = device === 'mobile' ? ['pointerdown', 'scroll', 'keydown', 'touchstart'] : ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart'];
      var fire = function (e) { if (counted) return; if (e && e.isTrusted === false) return; counted = true; clearInterval(timer); evs.forEach(function (n) { window.removeEventListener(n, fire, true); }); window.texVisit('view'); };
      evs.forEach(function (n) { window.addEventListener(n, fire, { capture: true, passive: true }); });
      if (device === 'mobile') timer = setInterval(function () { if (document.visibilityState === 'visible' && ++vis >= 8) fire(); }, 1000);
    }
  } catch (_) {}
})();
// Owner 11-21: on-site chat button (bottom corner) + online status for signed-in members
(function(){try{if(window.top!==window.self)return;if(!localStorage.getItem('texcontractor-auth-session'))return;var sc=document.createElement('script');sc.src='/tex-chat-dock.js?v=20261122b';sc.defer=true;(document.head||document.documentElement).appendChild(sc)}catch(_){}})();
