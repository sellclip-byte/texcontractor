/* Owner 12-02: the rotating "pros on this page" strip is removed (it took space and was distracting).
   Instead, pros who signed up themselves glow GREEN right on their card while they are available now
   (their own hours, Central time; no hours set = 8am-7pm). The old top notice banner stays hidden. */
(function () {
  'use strict';
  var list = document.getElementById('providers');
  var css = document.createElement('style');
  css.textContent =
    '#contractor-notice-banner,#contractor-notice-image-area{display:none!important}' +
    'article.provider.tc-live .avatar{overflow:visible;animation:tcLive 1.8s ease-in-out infinite!important}' +
    '@keyframes tcLive{0%,100%{box-shadow:0 0 0 3px #16a34a,0 0 4px 1px rgba(34,197,94,.25)}50%{box-shadow:0 0 0 5px #4ade80,0 0 22px 10px rgba(34,197,94,.9),0 0 46px 18px rgba(74,222,128,.55)}}' +
    '@media (prefers-reduced-motion:reduce){article.provider.tc-live .avatar{animation:none}}';
  document.head.appendChild(css);
  if (!list) return;

  var self = {};
  function hourCT() {
    try { return Number(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', hour: 'numeric', hourCycle: 'h23' }).format(new Date())) % 24; } catch (_) { return new Date().getHours(); }
  }
  function liveNow(r) {
    var f = r.avail_from, t = r.avail_to;
    if (f == null || t == null) { f = 8; t = 19; }
    f = Number(f); t = Number(t);
    if (f === 0 && t >= 24) return true; if (f === t) return false; // same from/to = never live (owner-hidden)
    var h = hourCT();
    return f < t ? (h >= f && h < t) : (h >= f || h < t);
  }
  function mark() {
    [].forEach.call(list.querySelectorAll('article.provider'), function (c) {
      var l = c.querySelector('a[href*="contractor="], .profile-button');
      var m = l && /[?&]contractor=([0-9a-f-]{36})/.exec(l.getAttribute('href') || '');
      var r = m && self[m[1]];
      c.classList.toggle('tc-live', !!(r && liveNow(r)));
    });
  }
  // pros who signed up themselves (not the bulk listings added by the team accounts)
  fetch('https://rryehtaskbjnfbodymjj.supabase.co/rest/v1/texcontractor_public_services?select=id,avail_from,avail_to&is_published=eq.true&owner_id=not.in.(6d83440a-820a-4309-b666-cba8e24a8290,6e632781-16c6-4b59-8690-3d78d59d2850)&limit=1000', { headers: { apikey: 'sb_publishable_10LgFmHximAplWyQXKNopw_2peqDb7r' } })
    .then(function (r) { return r.ok ? r.json() : []; })
    .then(function (rows) { rows.forEach(function (r) { self[r.id] = r; }); mark(); })
    .catch(function () {});
  new MutationObserver(function () { mark(); }).observe(list, { childList: true, subtree: false });
  setInterval(mark, 300000);
})();
