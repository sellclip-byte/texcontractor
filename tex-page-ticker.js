/* Owner 11-29: on the pros page, a rotating strip of the pros listed ON THIS PAGE (same service + area),
   in place of the top notice banner. Background = the state flag, faint. Pros available now get an "Available" tag.
   Reads the cards the page already rendered, so it always matches the list below. */
(function () {
  'use strict';
  var banner = document.getElementById('contractor-notice-banner');
  var list = document.getElementById('providers');
  if (!banner || !list) return;
  var es = function () { try { return localStorage.getItem('texcontractor-language') === 'es' || /^es/i.test(document.documentElement.lang || ''); } catch (_) { return false; } };

  var css = document.createElement('style');
  css.textContent =
    '#contractor-notice-banner,#contractor-notice-image-area{display:none!important}' +
    '.pgt{position:relative;margin:14px 0 4px;height:128px;border-radius:16px;overflow:hidden;border:2px solid #1d4ed8;background:#fff;box-shadow:0 6px 18px rgba(15,23,42,.08)}' +
    '.pgt-flag{position:absolute;inset:0;background-size:cover;background-position:center;opacity:0;transition:opacity .3s ease;filter:saturate(.9)}.pgt-flag.on{opacity:.16}' +
    '.pgt-top{position:absolute;right:14px;top:8px;font:800 12px system-ui,sans-serif;color:#1e3a8a;letter-spacing:.04em;text-transform:uppercase;z-index:2}' +
    '.pgt-item{position:absolute;inset:0;display:flex;align-items:center;gap:16px;padding:22px 18px 8px;justify-content:center;text-decoration:none;color:#0f172a;opacity:0;transition:opacity .7s ease;z-index:1}' +
    '.pgt-item.on{opacity:1}' +
    '.pgt-pic{position:relative;flex:none;width:84px;height:84px}' +
    '.pgt-pic .avatar{width:84px!important;height:84px!important;border-radius:50%!important;border:3px solid #1d4ed8;box-shadow:0 4px 12px rgba(15,23,42,.18);overflow:hidden;font-size:26px!important}' +
    '.pgt-pic .avatar img{width:100%!important;height:100%!important;object-fit:cover}' +
    '.pgt-av{position:absolute;left:50%;top:-11px;transform:translateX(-50%);background:#16a34a;color:#fff;font:800 10.5px system-ui,sans-serif;letter-spacing:.05em;padding:2px 8px;border-radius:999px;white-space:nowrap;z-index:3;animation:pgtSoft 2.4s ease-in-out infinite}' +
    '.pgt-item.av .avatar{border-color:#16a34a}' +
    '@keyframes pgtSoft{0%,100%{opacity:1}50%{opacity:.55}}@media (prefers-reduced-motion:reduce){.pgt-av{animation:none}}' +
    '.pgt-txt{min-width:0}.pgt-name{font:900 21px system-ui,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.pgt-sub{font:700 14px system-ui,sans-serif;color:#1d4ed8;margin-top:2px}.pgt-go{font:800 13px system-ui,sans-serif;color:#475569;margin-top:4px}' +
    '@media(max-width:640px){.pgt{height:122px}.pgt-top{font-size:10px}.pgt-item{justify-content:flex-start!important}.pgt-pic,.pgt-pic .avatar{width:72px!important;height:72px!important}.pgt-name{font-size:17px}.pgt-sub{font-size:13px}.pgt-item{gap:12px;padding:16px 12px 8px}}';
  document.head.appendChild(css);

  var box = document.createElement('div');
  box.className = 'pgt';
  box.hidden = true;
  box.setAttribute('aria-label', 'Pros on this page');
  banner.parentNode.insertBefore(box, banner);

  var timer = null, sig = '', selfIds = {};
  // pros who signed up themselves (not the bulk directory added by the admin account)
  fetch('https://rryehtaskbjnfbodymjj.supabase.co/rest/v1/texcontractor_public_services?select=id&is_published=eq.true&owner_id=not.in.(6d83440a-820a-4309-b666-cba8e24a8290,6e632781-16c6-4b59-8690-3d78d59d2850)&limit=1000', { headers: { apikey: 'sb_publishable_10LgFmHximAplWyQXKNopw_2peqDb7r' } })
    .then(function (r) { return r.ok ? r.json() : []; }).then(function (rows) { rows.forEach(function (r) { selfIds[r.id] = 1; }); sig = ''; build(); }).catch(function () {});
  function stateCode() {
    var q = new URLSearchParams(location.search);
    var s = (q.get('state') || '').trim();
    if (s.length === 2) return s.toLowerCase();
    var first = list.querySelector('article.provider .provider-rating');
    var m = first && /,\s*([A-Z]{2})\b/.exec(first.textContent || '');
    return m ? m[1].toLowerCase() : 'tx';
  }
  function build() {
    // every pro this page lists (also those further down / on later pages of the list)
    var all = [].slice.call(list.querySelectorAll('article.provider'));
    // pros who signed up themselves first (they want to see themselves here), then the page order; one entry per name
    var self = function (c) { var l = c.querySelector('.profile-button, a[href*="profile.html"]'); var m = l && /[?&]contractor=([0-9a-f-]{36})/.exec(l.getAttribute('href') || ''); return !!(m && selfIds[m[1]]); };
    var seen = {}, cards = all.filter(self).concat(all.filter(function (c) { return !self(c); })).filter(function (c) {
      var n = ((c.querySelector('.provider-name') || {}).textContent || '').trim().toLowerCase();
      if (!n || seen[n]) return false; seen[n] = 1; return true;
    }).slice(0, 40);
    var key = cards.map(function (c) { return (c.querySelector('.provider-name') || {}).textContent; }).join('|');
    if (key === sig) return;
    sig = key;
    clearInterval(timer);
    box.innerHTML = '';
    if (!cards.length) { box.hidden = true; return; }
    var st = stateCode();
    var flag = document.createElement('div');
    flag.className = 'pgt-flag';
    // owner 11-29: show the flag only once it has loaded (no pop-in)
    var fimg = new Image(); fimg.onload = function () { flag.style.backgroundImage = 'url("state-flags/' + st + '.svg")'; flag.classList.add('on'); }; fimg.src = 'state-flags/' + st + '.svg';
    box.appendChild(flag);
    var top = document.createElement('div');
    top.className = 'pgt-top';
    top.textContent = es() ? 'Profesionales en esta página' : 'Pros on this page';
    box.appendChild(top);
    var items = cards.map(function (c) {
      var a = document.createElement('a');
      a.className = 'pgt-item';
      var link = c.querySelector('.profile-button, a[href*="profile.html"]');
      a.href = link ? link.href : '#providers';
      var pic = document.createElement('div');
      pic.className = 'pgt-pic';
      var av = c.querySelector('.avatar');
      if (av) { var cl = av.cloneNode(true); cl.querySelectorAll('img').forEach(function (im) { im.loading = 'eager'; var on = function () { im.classList.add('on'); }; if (im.complete && im.naturalWidth) on(); else im.addEventListener('load', on, { once: true }); }); pic.appendChild(cl); }
      if (c.querySelector('.avail-now')) {
        a.classList.add('av');
        var tag = document.createElement('span');
        tag.className = 'pgt-av';
        tag.textContent = es() ? 'DISPONIBLE' : 'AVAILABLE';
        pic.appendChild(tag);
      }
      var t = document.createElement('div');
      t.className = 'pgt-txt';
      var n = document.createElement('div');
      n.className = 'pgt-name';
      n.textContent = ((c.querySelector('.provider-name') || {}).textContent || '').trim();
      var sub = document.createElement('div');
      sub.className = 'pgt-sub';
      var trade = ((c.querySelector('.provider-trade') || {}).textContent || '').trim();
      var place = (((c.querySelector('.provider-rating') || {}).textContent || '').split('·')[0] || '').trim();
      sub.textContent = [trade, place].filter(Boolean).join(' · ');
      var go = document.createElement('div');
      go.className = 'pgt-go';
      go.textContent = es() ? 'Ver perfil →' : 'View profile →';
      t.append(n, sub, go);
      a.append(pic, t);
      box.appendChild(a);
      return a;
    });
    box.hidden = false;
    var i = 0;
    items[0].classList.add('on');
    if (items.length > 1) timer = setInterval(function () {
      if (document.hidden) return;
      items[i].classList.remove('on');
      i = (i + 1) % items.length;
      items[i].classList.add('on');
    }, 3200);
  }
  var to;
  new MutationObserver(function () { clearTimeout(to); to = setTimeout(build, 700); }).observe(list, { childList: true, subtree: true });
  setTimeout(build, 1500);
})();
