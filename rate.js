/* ProsRing site rating (owner 12-03): small stars badge in the footer -> "Was ProsRing helpful?" 1-5 stars, no comments.
   Only signed-in members with a phone can rate; one rating per member (a new one replaces the old).
   The number shown is the REAL count (rating.json, refreshed from the database); hidden until there are 10. */
(function () {
  'use strict';
  var SB = 'https://rryehtaskbjnfbodymjj.supabase.co', KEY = 'sb_publishable_10LgFmHximAplWyQXKNopw_2peqDb7r';
  function ld(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (_) { return null; } }
  function sv(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} }
  var css = '.pr-rate{display:inline-flex;align-items:center;gap:7px;background:#fff;border:1px solid #e2e8f0;border-radius:999px;padding:5px 12px;font:700 12px Inter,system-ui,sans-serif;color:#0f172a;cursor:pointer;box-shadow:0 2px 8px rgba(15,23,42,.06)}' +
    '.pr-rate .s{color:#f5b301;letter-spacing:1px;font-size:13px}.pr-rate small{color:#64748b;font-weight:600}' +
    '.pr-rbg{position:fixed;inset:0;background:rgba(15,23,42,.35);z-index:3000;display:flex;align-items:flex-end;justify-content:center;padding:14px}' +
    '.pr-rcard{position:relative;background:#fff;border-radius:18px;padding:18px 16px 16px;width:min(380px,100%);text-align:center;box-shadow:0 18px 40px rgba(15,23,42,.3);font-family:Inter,system-ui,sans-serif;color:#0f172a;margin-bottom:8px}' +
    '.pr-rcard h4{margin:0 0 4px;font-size:18px}.pr-rcard p{margin:0 0 10px;font-size:13px;color:#64748b}' +
    '.pr-rx{position:absolute;top:8px;right:10px;width:30px;height:30px;border:0;border-radius:50%;background:#f1f5f9;font-weight:900;cursor:pointer}' +
    '.pr-stars{display:flex;justify-content:center;gap:6px}.pr-stars button{border:0;background:none;font-size:40px;line-height:1;color:#cbd5e1;cursor:pointer;padding:0 2px}.pr-stars button.on{color:#f5b301}' +
    '.pr-msg{margin-top:10px;font-size:13px;font-weight:700;min-height:1.2em}.pr-ok{color:#15803d}.pr-lock{margin-top:12px;font-size:13px;color:#475569;background:#f1f5f9;border-radius:12px;padding:10px}' +
    '.pr-lock button{margin-top:6px;border:0;background:#1d4ed8;color:#fff;font:800 14px Inter,system-ui,sans-serif;border-radius:999px;padding:9px 16px;cursor:pointer}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function session() { return ld('prosring_session'); }
  function member() { var s = session(); return !!(s && s.access_token && s.user && (s.user.phone || (s.user.user_metadata && s.user.user_metadata.contact_phone))); }
  async function tok() {
    var s = session(); if (!s) return '';
    if (s.expires_at && s.expires_at - 60 > Date.now() / 1000) return s.access_token;
    try {
      var r = await fetch(SB + '/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: s.refresh_token }) });
      if (!r.ok) return ''; var n = await r.json(); s.access_token = n.access_token; s.refresh_token = n.refresh_token; s.expires_at = n.expires_at || Math.floor(Date.now() / 1000) + (n.expires_in || 3600); if (n.user) s.user = n.user; sv('prosring_session', s); return s.access_token;
    } catch (_) { return ''; }
  }
  async function save(n) {
    var t = await tok(); if (!t) return false;
    var sid = ''; try { sid = sessionStorage.getItem('pr_sid') || ''; } catch (_) {}
    var r = await fetch(SB + '/rest/v1/rpc/prosring_log', { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_sid: sid || ('r' + Date.now()), p_ev: 'rate', p_service: null, p_state: null, p_city: null, p_detail: String(n), p_device: /Mobi|Android/i.test(navigator.userAgent) ? 'mobile' : 'desktop', p_src: location.pathname.slice(0, 60) }) });
    return r.ok;
  }
  function open() {
    var mine = ld('prosring_my_rating') || 0;
    var bg = document.createElement('div'); bg.className = 'pr-rbg';
    bg.innerHTML = '<div class="pr-rcard" role="dialog" aria-label="Rate ProsRing"><button class="pr-rx" type="button" aria-label="Close">✕</button><h4>Was ProsRing helpful?</h4><p>Tap the stars. One tap, no comments.</p><div class="pr-stars">' +
      [1, 2, 3, 4, 5].map(function (i) { return '<button type="button" data-n="' + i + '" aria-label="' + i + ' star' + (i > 1 ? 's' : '') + '"' + (i <= mine ? ' class="on"' : '') + '>★</button>'; }).join('') + '</div><div class="pr-msg"></div></div>';
    document.body.appendChild(bg);
    var close = function () { bg.remove(); };
    bg.addEventListener('click', function (e) { if (e.target === bg || e.target.closest('.pr-rx')) close(); });
    document.addEventListener('keydown', function k(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', k); } });
    var msg = bg.querySelector('.pr-msg'), bs = bg.querySelectorAll('.pr-stars button');
    function paint(n) { bs.forEach(function (b) { b.classList.toggle('on', +b.dataset.n <= n); }); }
    bs.forEach(function (b) {
      b.addEventListener('mouseenter', function () { paint(+b.dataset.n); });
      b.addEventListener('mouseleave', function () { paint(ld('prosring_my_rating') || 0); });
      b.addEventListener('click', async function () {
        var n = +b.dataset.n; paint(n);
        if (!member()) {
          msg.innerHTML = '<div class="pr-lock">🔒 Only people who signed up with their phone can rate.<br><button type="button">Sign up with your phone</button></div>';
          msg.querySelector('button').onclick = function () { close(); var pb = document.getElementById('prof-btn'); if (pb) { pb.click(); setTimeout(function () { var si = document.getElementById('prof-signin'); if (si) si.click(); }, 200); } else location.href = '/?signin=1'; };
          return;
        }
        msg.className = 'pr-msg'; msg.textContent = 'Saving…';
        var ok = false; try { ok = await save(n); } catch (_) {}
        if (ok) { sv('prosring_my_rating', n); msg.className = 'pr-msg pr-ok'; msg.textContent = '✓ Thanks! Your rating was saved.'; setTimeout(close, 1600); }
        else { msg.className = 'pr-msg'; msg.textContent = 'Could not save right now. Please try again.'; }
      });
    });
  }
  async function init() {
    var foot = document.querySelector('footer.foot'); if (!foot) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'pr-rate'; b.setAttribute('aria-label', 'Rate ProsRing');
    b.innerHTML = '<span class="s">★★★★★</span><span>Rate ProsRing</span>';
    foot.appendChild(b); b.addEventListener('click', function (e) { e.preventDefault(); open(); });
    try { var r = await fetch('rating.json?t=' + Math.floor(Date.now() / 3600000)); if (r.ok) { var d = await r.json(); if (d && d.count >= 10) b.innerHTML = '<span class="s">★★★★★</span><span>' + Number(d.avg).toFixed(1) + ' <small>· ' + Number(d.count).toLocaleString('en-US') + ' ratings</small></span>'; } } catch (_) {}
  }
  if (document.readyState !== 'loading') init(); else document.addEventListener('DOMContentLoaded', init);
})();
