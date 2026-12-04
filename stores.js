(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var isPhone = window.innerWidth < 640;
  var PAGE = window.innerWidth < 640 ? 15 : 30; // owner 12-03: fewer, bigger stores on phones (big fingers)
  // catalog: label, emoji, OSM shop types, keywords, ProsRing service for "install it"
  var CATS = [
    ['Doors', '🚪', ['doors', 'hardware', 'doityourself', 'building_materials', 'lumber', 'windows', 'glaziery'], 'door doors entry patio storm screen door frame', 'Door Installation'],
    ['Windows & glass', '🪟', ['windows', 'glaziery', 'doors', 'building_materials', 'hardware', 'doityourself'], 'window windows glass pane mirror screen blinds', 'Window Repair'],
    ['Pipes & plumbing parts', '🔧', ['plumbing', 'hardware', 'doityourself', 'trade', 'building_materials', 'bathroom_furnishing'], 'pipe pipes pvc copper fitting valve plumbing pex drain', 'Plumbing Pipe Repair'],
    ['Faucets, sinks & toilets', '🚽', ['bathroom_furnishing', 'plumbing', 'kitchen', 'hardware', 'doityourself', 'tiles'], 'faucet sink toilet shower bathtub vanity bathroom', 'Plumbing Pipe Repair'],
    ['Water heaters', '♨️', ['plumbing', 'trade', 'hardware', 'doityourself', 'appliance'], 'water heater tankless boiler hot water', 'Plumbing Pipe Repair'],
    ['Electrical & lighting', '💡', ['electrical', 'lighting', 'hardware', 'doityourself', 'trade'], 'wire wiring breaker outlet switch light lights lighting fixture fan electrical bulb', 'Electrical and Wiring Repair'],
    ['AC & heating parts', '❄️', ['trade', 'hvac', 'hardware', 'appliance'], 'ac a/c air conditioner filter thermostat hvac furnace heater duct', 'Central Air Conditioning Repair or Maintenance'],
    ['Paint & supplies', '🎨', ['paint', 'hardware', 'doityourself'], 'paint primer stain brush roller caulk', 'Interior Painting'],
    ['Flooring & tile', '🧱', ['flooring', 'tiles', 'carpet', 'building_materials'], 'floor flooring tile tiles carpet laminate vinyl hardwood grout', 'Floor Installation or Replacement'],
    ['Kitchen & cabinets', '🍳', ['kitchen', 'building_materials'], 'cabinet cabinets kitchen countertop counter', 'Handyman'],
    ['Appliances & parts', '🧺', ['appliance'], 'appliance washer dryer fridge refrigerator dishwasher oven stove microwave parts', 'Appliance Repair or Maintenance'],
    ['Lumber & building materials', '🪵', ['lumber', 'building_materials', 'trade', 'hardware'], 'lumber wood plywood drywall sheetrock concrete cement fence post roofing shingles', 'Handyman'],
    ['Tools & hardware', '🛠️', ['hardware', 'doityourself', 'trade'], 'tool tools screws nails hardware ladder', 'Handyman'],
    ['Locks & security', '🔐', ['locksmith', 'security', 'hardware'], 'lock locks key keys deadbolt camera security safe', 'Lock Installation and Repair'],
    ['Blinds & curtains', '🪟', ['curtain'], 'blinds curtains shades drapes', 'Handyman'],
    ['Fireplaces', '🔥', ['fireplace', 'doityourself'], 'fireplace stove chimney logs', 'Handyman', /home depot|lowe[\u2019']?s|menards/i]
  ];
  var SELLS = { hardware: 'tools, hardware, plumbing & electrical parts, paint', doityourself: 'home improvement supplies', trade: 'trade supplies (plumbing, electrical, HVAC, building)', glaziery: 'glass, mirrors, windows', doors: 'doors', windows: 'windows', bathroom_furnishing: 'bathroom fixtures, faucets, toilets', plumbing: 'plumbing supplies, pipes, fittings, water heaters', electrical: 'electrical supplies, wire, breakers', paint: 'paint & painting supplies', flooring: 'flooring', tiles: 'tile & stone', kitchen: 'kitchen & cabinets', appliance: 'appliances & parts', building_materials: 'building materials', lumber: 'lumber & building materials', fireplace: 'fireplaces', lighting: 'lighting & fixtures', security: 'locks & security', locksmith: 'locks & keys', curtain: 'blinds & curtains', carpet: 'carpet', hvac: 'AC & heating parts' };
  var COLORS = ['#1D4ED8', '#15803D', '#0F766E', '#1E3A8A', '#166534', '#0369A1', '#4338CA', '#047857', '#334155', '#7C2D12', '#9A3412', '#5B21B6'];

  var stores = null, cat = null, here = null, list = [], page = 0, spin = 0, raf = 0, D = 0;

  var NB = {AL:'FL GA MS TN',AZ:'CA NV UT NM CO',AR:'LA MS TN MO OK TX',CA:'OR NV AZ',CO:'WY NE KS OK NM AZ UT',CT:'NY MA RI',DE:'MD PA NJ',DC:'MD VA',FL:'AL GA',GA:'FL AL TN NC SC',ID:'WA OR NV UT WY MT',IL:'WI IA MO KY IN',IN:'IL MI OH KY',IA:'MN WI IL MO NE SD',KS:'NE MO OK CO',KY:'IL IN OH WV VA TN MO',LA:'TX AR MS',ME:'NH',MD:'VA WV PA DE DC',MA:'RI CT NY VT NH',MI:'WI IN OH',MN:'ND SD IA WI',MS:'LA AR TN AL',MO:'IA IL KY TN AR OK KS NE',MT:'ID WY SD ND',NE:'SD IA MO KS CO WY',NV:'CA OR ID UT AZ',NH:'ME MA VT',NJ:'NY PA DE',NM:'AZ UT CO OK TX',NY:'PA NJ CT MA VT',NC:'VA TN GA SC',ND:'MN SD MT',OH:'PA WV KY IN MI',OK:'KS MO AR TX NM CO',OR:'WA ID NV CA',PA:'NY NJ DE MD WV OH',RI:'CT MA',SC:'NC GA',SD:'ND MN IA NE WY MT',TN:'KY VA NC GA AL MS AR MO',TX:'NM OK AR LA',UT:'ID WY CO NM AZ NV',VT:'NY NH MA',VA:'MD DC WV KY TN NC',WA:'ID OR',WV:'OH PA MD VA KY',WI:'MN IA IL MI',WY:'MT SD NE CO UT ID'};
  var cache = {};
  function loadState(stc) {
    if (cache[stc]) return cache[stc];
    cache[stc] = fetch('stores-data/' + stc + '.json?v=5').then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; });
    return cache[stc];
  }
  function load(stc) {
    // own state + neighbor states (stores across the state line can be the closest)
    var list = [stc].concat((NB[stc] || '').split(' ').filter(Boolean));
    return Promise.all(list.map(loadState)).then(function (arrs) { stores = [].concat.apply([], arrs); return stores; });
  }
  function dist(a, b, c, d) { var R = 3958.8, t = Math.PI / 180, x = Math.sin((c - a) * t / 2), y = Math.sin((d - b) * t / 2); return 2 * R * Math.asin(Math.sqrt(x * x + Math.cos(a * t) * Math.cos(c * t) * y * y)); }
  // owner 12-02: show each store's own logo when it has one (official site icon), else colored initials
  var U = 'https://unavatar.io/', G = 'https://www.google.com/s2/favicons?sz=128&domain=';
  var CHAIN_LOGO = [[/home depot/i, U + 'x/HomeDepot'], [/lowe[\u2019']?s/i, U + 'lowes.com'], [/\bace\b/i, U + 'x/AceHardware'], [/true value/i, U + 'truevalue.com'], [/menards/i, G + 'menards.com'], [/floor ?(&|and) ?decor/i, G + 'flooranddecor.com'], [/sherwin/i, U + 'sherwin-williams.com'], [/harbor freight/i, U + 'harborfreight.com'], [/do it best/i, U + 'doitbest.com'], [/tile shop/i, U + 'tileshop.com'], [/ll flooring|lumber liquidators/i, U + 'llflooring.com'], [/northern tool/i, U + 'northerntool.com'], [/tractor supply/i, U + 'tractorsupply.com']];
  function logoSrcs(s) { for (var i = 0; i < CHAIN_LOGO.length; i++) if (CHAIN_LOGO[i][0].test(s[0])) return [CHAIN_LOGO[i][1] + (CHAIN_LOGO[i][1].indexOf(U) === 0 ? '?fallback=false' : '')]; return s[10] ? [U + s[10] + '?fallback=false', G + s[10]] : []; }
  var logoCache = {};
  function logoOn(lg, s) {
    if (s[8]) return; var c = logoSrcs(s), k = 0;
    function put(src) { var im = new Image(); im.alt = ''; im.src = src; lg.textContent = ''; lg.classList.add('logo'); lg.appendChild(im); }
    if (c.length && logoCache[c[0]]) return put(logoCache[c[0]]);
    (function next() { if (k >= c.length) return; var src = c[k++], im = new Image(); im.referrerPolicy = 'no-referrer';
      im.onload = function () { if (im.naturalWidth >= 32) { logoCache[c[0]] = src; put(src); } else next(); }; im.onerror = next; im.src = src; })();
  }
  // owner 12-02: all nearby branches stay (closest first); branches of the same name are spread evenly around the ring, not side by side
  function brandKey(s) { for (var i = 0; i < CHAIN_LOGO.length; i++) if (CHAIN_LOGO[i][0].test(s[0])) return 'c' + i; return s[0].toLowerCase().replace(/[^a-z0-9]/g, ''); }
  function spread(slice) {
    var n = slice.length, out = new Array(n), groups = {}, order = [];
    slice.forEach(function (x) { var k = brandKey(x.s); if (!groups[k]) { groups[k] = []; order.push(k); } groups[k].push(x); });
    var multi = order.filter(function (k) { return groups[k].length > 1; }).sort(function (a, b) { return groups[b].length - groups[a].length; });
    multi.forEach(function (k, gi) {
      var g = groups[k], step = n / g.length, off = Math.floor(gi * step / Math.max(1, multi.length));
      g.forEach(function (x, j) { var pos = Math.round(off + j * step) % n; while (out[pos]) pos = (pos + 1) % n; out[pos] = x; });
    });
    var singles = order.filter(function (k) { return groups[k].length === 1; }).map(function (k) { return groups[k][0]; });
    for (var i = 0, k = 0; i < n; i++) if (!out[i]) out[i] = singles[k++];
    return out;
  }
  function initials(n) { var w = n.replace(/[^A-Za-z0-9 &']/g, '').split(/\s+/).filter(function (x) { return x && !/^(the|of|and|&|inc|llc|co)$/i.test(x); }); return ((w[0] || '?')[0] + ((w[1] || '')[0] || '')).toUpperCase(); }
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
  function track(ev, extra) { return; /* preview: no logging yet */ try { fetch('https://rryehtaskbjnfbodymjj.supabase.co/rest/v1/rpc/prosring_log', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: window.PR_ANON || '', Authorization: 'Bearer ' + (window.PR_ANON || '') }, body: JSON.stringify(Object.assign({ p_ev: ev, p_src: 'stores' }, extra || {})) }).catch(function () {}); } catch (_) {} }

  // ---- catalog dropdown ----
  var q = $('q'), dd = $('dd');
  function match(text) {
    var t = text.toLowerCase().trim(); if (!t) return CATS.slice();
    // whole-word match ("fireplace" must not hit "ac"); exact keyword hits rank first
    var tw = t.split(/[^a-z0-9\/]+/).filter(Boolean);
    function score(c) { var ks = c[3].split(' '); if (ks.some(function (k) { return tw.indexOf(k) >= 0 || (k.length > 3 && (k + 's') === t); })) return 2;
      return (c[0].toLowerCase().indexOf(t) >= 0 || ks.some(function (k) { return k.indexOf(t) === 0; })) ? 1 : 0; }
    return CATS.map(function (c, i) { return [c, score(c), i]; }).filter(function (x) { return x[1]; }).sort(function (a, b) { return b[1] - a[1] || a[2] - b[2]; }).map(function (x) { return x[0]; });
  }
  function showDD() {
    var m = match(q.value); while (dd.firstChild) dd.firstChild.remove();
    m.forEach(function (c) { var b = document.createElement('button'); b.type = 'button'; b.textContent = c[1] + '  ' + c[0]; b.addEventListener('mousedown', function (e) { e.preventDefault(); pick(c); }); dd.appendChild(b); });
    dd.hidden = !m.length;
  }
  function pick(c) { cat = c; q.value = c[1] + ' ' + c[0]; dd.hidden = true; if (!/^\d{5}$/.test($('zip').value)) $('zip').focus(); else search(); }
  q.addEventListener('focus', function () { q.select(); showDD(); });
  q.addEventListener('input', function () { cat = null; showDD(); });
  q.addEventListener('blur', function () { setTimeout(function () { dd.hidden = true; }, 150); });
  q.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var m = match(q.value); if (m[0]) pick(m[0]); } });
  $('zip').addEventListener('keydown', function (e) { if (e.key === 'Enter') search(); });
  $('zip').addEventListener('input', function () { this.value = this.value.replace(/\D/g, ''); });
  $('go').addEventListener('click', search);
  try { var qq = new URLSearchParams(location.search).get('q'); if (qq) { var mm = match(qq); if (mm[0]) { cat = mm[0]; q.value = cat[1] + ' ' + cat[0]; } } } catch (_) {}
  try { var z = localStorage.getItem('prosring_zip'); if (z) $('zip').value = JSON.parse(z) || z; } catch (_) {}

  function sub(t) { $('sub').textContent = t; }
  function search() {
    if (!cat) { var m = match(q.value); if (m.length && q.value.trim()) cat = m[0]; }
    if (!cat) { q.focus(); showDD(); return sub('Pick what you need from the list.'); }
    var zip = $('zip').value.trim(); if (!/^\d{5}$/.test(zip)) { $('zip').focus(); return sub('Add your 5-digit ZIP code.'); }
    try { localStorage.setItem('prosring_zip', JSON.stringify(zip)); } catch (_) {}
    $('go').disabled = true; sub('Looking around you…');
    fetch('https://api.zippopotam.us/us/' + zip).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (zj) { var p0 = zj.places[0]; return load(p0['state abbreviation']).then(function () { return [null, zj]; }); }).then(function (res) {
      var p = res[1].places[0]; here = { lat: +p.latitude, lon: +p.longitude, city: p['place name'], st: p['state abbreviation'], zip: zip };
      var types = cat[2];
      list = stores.filter(function (s) { var i = types.indexOf(s[3]); return i >= 0 && (!cat[5] || i === 0 || cat[5].test(s[0])); }).map(function (s) { return { s: s, d: dist(here.lat, here.lon, s[1], s[2]) }; })
        .filter(function (x) { return x.d < 60; })
        .sort(function (a, b) { return (b.s[7] ? 1 : 0) - (a.s[7] ? 1 : 0) || (types.indexOf(a.s[3]) < 3 ? 0 : 1) - (types.indexOf(b.s[3]) < 3 ? 0 : 1) || a.d - b.d; });
      // keep closest first overall, with best-matching types slightly ahead inside 10-mile bands
      list.sort(function (a, b) { var ba = Math.floor(a.d / 10), bb = Math.floor(b.d / 10); return ba - bb || (b.s[7] ? 1 : 0) - (a.s[7] ? 1 : 0) || (types.indexOf(a.s[3]) - types.indexOf(b.s[3])) || a.d - b.d; });
      page = 0; $('go').disabled = false; hideCard();
      if (!list.length) { clearPins(); $('pager').hidden = true; return sub('No stores found near ' + here.city + ' yet. Try another item or another ZIP.'); }
      sub(list.length + ' store' + (list.length > 1 ? 's' : '') + ' near ' + here.city + ', ' + here.st + ' · tap one');
      draw(); track('st_search', { p_service: cat[0], p_city: here.city, p_state: here.st });
    }).catch(function () { $('go').disabled = false; sub('That ZIP code was not found. Try again.'); });
  }

  // ---- tilted ring ----
  function size() { D = isPhone ? window.innerWidth * 1.02 : Math.min(window.innerWidth * .6, 860, window.innerHeight * 1.05); document.querySelector('.disc-wrap').style.setProperty('--D', D + 'px'); }
  size(); addEventListener('resize', function () { isPhone = window.innerWidth < 640; size(); if (list.length) place(); });
  function clearPins() { var p = $('pins'); while (p.firstChild) p.firstChild.remove(); cancelAnimationFrame(raf); }
  var pins = [];
  function draw() {
    clearPins(); pins = [];
    var slice = spread(list.slice(page * PAGE, page * PAGE + PAGE));
    slice.forEach(function (x, i) {
      var s = x.s, b = document.createElement('button'); b.type = 'button'; b.className = 'pin in' + (s[7] ? ' partner' : ''); b.style.animationDelay = (i * 70) + 'ms';
      var lg = document.createElement('div'); lg.className = 'lg'; lg.textContent = initials(s[0]); lg.style.background = COLORS[hash(s[0]) % COLORS.length];
      var lb = document.createElement('b'); lb.textContent = s[0];
      var pole = document.createElement('div'); pole.className = 'pole';
      b.append(lg, lb, pole);
      if (s[7]) { var ck = document.createElement('i'); ck.className = 'ck'; ck.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 12l5 5L20 7"/></svg>'; b.appendChild(ck); }
      if (s[8]) { lg.textContent = ''; var im = document.createElement('img'); im.src = s[8]; im.alt = ''; lg.appendChild(im); } else logoOn(lg, s); b.addEventListener('click', function () { openCard(x, b); });
      b.setAttribute('aria-label', s[0] + ', ' + x.d.toFixed(1) + ' miles');
      $('pins').appendChild(b); pins.push({ el: b, lg: lg, lb: lb, pole: pole, i: i, n: slice.length });
    });
    $('pager').hidden = list.length <= PAGE; $('prev').disabled = page === 0; $('next').disabled = (page + 1) * PAGE >= list.length;
    $('next').textContent = 'Next ' + Math.min(PAGE, list.length - (page + 1) * PAGE) + ' stores ›';
    place(); loop();
  }
  function place() {
    var Rx = D * .445, Ry = Rx * Math.cos(58 * Math.PI / 180);
    pins.forEach(function (p) {
      var a = spin + p.i * 2 * Math.PI / p.n, x = Rx * Math.cos(a), y = Ry * Math.sin(a), dep = (Math.sin(a) + 1) / 2, sc = .6 + .5 * dep;
      var sz = (isPhone ? 42 : 46) * sc;
      p.el.style.left = x + 'px'; p.el.style.top = y + 'px'; p.el.style.zIndex = 10 + Math.round(dep * 100); p.el.style.opacity = (.55 + .45 * dep).toFixed(2);
      p.lg.style.width = p.lg.style.height = sz + 'px'; p.el.style.setProperty('--r', (sz / 2) + 'px'); p.lg.style.fontSize = (sz * .33) + 'px';
      if (isPhone) { // phone: unchanged (standing pins)
        p.lb.style.transform = ''; p.lb.style.maxWidth = '';
        p.pole.style.height = (8 * sc) + 'px';
        p.lb.style.display = p.el.classList.contains('sel') ? '' : 'none'; p.lb.style.fontSize = (9 + 3.5 * dep) + 'px';
      } else { // owner 12-02 desktop: inside the band, names point inward like spokes (flipped upright on the left)
        var th = Math.atan2(-y, -x), off = sz / 2 + 4, flip = Math.cos(th) < 0;
        p.lb.style.transformOrigin = '0 0';
        p.lb.style.transform = flip ? 'rotate(' + (th + Math.PI) + 'rad) translate(calc(-100% - ' + off + 'px),-50%)' : 'rotate(' + th + 'rad) translate(' + off + 'px,-50%)';
        p.lb.style.display = ''; p.lb.style.fontSize = (9 + 3 * dep) + 'px';
      }
    });
  }
  var paused = false, last = 0;
  function loop(t) { raf = requestAnimationFrame(loop); if (!t) return; var dt = last ? t - last : 16; last = t; if (paused) return; spin += dt * 0.00004; place(); }
  $('stage').addEventListener('pointerenter', function () { paused = true; });
  $('stage').addEventListener('pointerleave', function () { paused = !$('card').hidden; });
  $('next').addEventListener('click', function () { page++; draw(); });
  $('prev').addEventListener('click', function () { page = Math.max(0, page - 1); draw(); });

  // ---- store card ----
  var mode = 'ins';
  function proLink(how) {
    var svc = mode === 'del' ? 'Furniture Moving and Heavy Lifting' : cat[4];
    var u = '/?service=' + encodeURIComponent(svc) + '&zip=' + here.zip + '&utm_source=stores';
    var mode2 = how;
    return mode2 === 'req' ? u + '&go=request' : u;
  }
  function setMode(m) { mode = m; $('m-ins').classList.toggle('on', m === 'ins'); $('m-del').classList.toggle('on', m === 'del'); if (here && cat) { $('o-text').href = proLink('text'); $('o-call').href = proLink('call'); $('o-req').href = proLink('req'); } }
  $('m-ins').addEventListener('click', function () { setMode('ins'); });
  $('m-del').addEventListener('click', function () { setMode('del'); });
  function openCard(x, el) {
    var s = x.s; paused = true;
    pins.forEach(function (p) { p.el.classList.toggle('sel', p.el === el); }); place();
    $('c-name').textContent = s[0] + (s[7] ? '  ✓' : '');
    $('c-meta').textContent = x.d.toFixed(1) + ' mi' + (s[4] ? ' · ' + s[4] : '') + (s[5] ? ', ' + s[5] : '');
    $('c-sells').textContent = 'Sells: ' + (SELLS[s[3]] || 'home supplies') + '.';
    var ph = $('c-phone'); if (s[6]) { ph.href = 'tel:' + s[6].replace(/[^\d+]/g, ''); $('c-phone-t').textContent = s[6]; ph.hidden = false; } else ph.hidden = true;
    var call = $('c-call'); if (s[6]) { call.href = 'tel:' + s[6].replace(/[^\d+]/g, '');  call.hidden = false; } else call.hidden = true;
    $('c-dir').href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(s[0] + ' ' + (s[4] || '') + ' ' + (s[5] || '')) + (s[4] ? '' : '&query_place_id=');
    $('o-text').href = proLink('text'); $('o-call').href = proLink('call'); $('o-req').href = proLink('req');
    $('card').hidden = false; track('st_store', { p_detail: s[0] });
  }
  function hideCard() { $('card').hidden = true; paused = false; pins.forEach(function (p) { p.el.classList.remove('sel'); }); }
  $('card-x').addEventListener('click', hideCard);
  ['c-call', 'c-dir', 'o-text', 'o-call', 'o-req'].forEach(function (id) { $(id).addEventListener('click', function () { track('st_' + id); }); });
})();

/* owner 12-03 01:05: rotating real-looking winter items in the ring center — "special offers coming soon" (no prices, no brands) */
(function(){var W=[['generator','Generators'],['fireplace','Electric fireplaces'],['heater','Space heaters']];
 var a=document.getElementById('wd-a'),b=document.getElementById('wd-b'),n=document.getElementById('wd-name'),t=document.getElementById('wd-t');if(!a||!b||!n)return;
 var wrap=document.querySelector('.disc-wrap');var dv=wrap&&getComputedStyle(wrap).getPropertyValue('--D');if(dv)document.getElementById('wdeal').style.setProperty('--D',dv);
 W.forEach(function(w){var i=new Image();i.src='img/winter/'+w[0]+'.webp';});
 var k=0,cur=a,nxt=b;function show(){var w=W[k%W.length];t.classList.remove('on');nxt.src='img/winter/'+w[0]+'.webp';nxt.alt=w[1];
  setTimeout(function(){nxt.classList.add('on');cur.classList.remove('on');var x=cur;cur=nxt;nxt=x;n.textContent=w[1];t.classList.add('on');},450);k++;}
 show();setInterval(show,4200);})();
