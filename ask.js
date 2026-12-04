(function () {
  'use strict';
  var A = window.ASK || [], $ = function (id) { return document.getElementById(id); };
  var STOP = ' a an the my i im i\'m is are was it its and or of to in on at for with my me we our has have had do does dont don\'t not no can cant how what why when where which should need want help please there this that from be very just after before el la los las un una mi mis es esta tengo de del en y o que se no por para con como ';
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9/ ]+/g, ' '); }
  function stem(w) { return w.length > 4 ? w.replace(/(ing|ed|es|s)$/, '') : w; }
  var IDX = A.map(function (a) {
    var kw = norm(a.kw + ' ' + a.t).split(/\s+/).filter(Boolean);
    return { a: a, kw: kw, ks: kw.map(stem), title: norm(a.t).split(/\s+/).map(stem) };
  });
  function score(q) {
    var words = norm(q).split(/\s+/).filter(function (w) { return w && STOP.indexOf(' ' + w + ' ') < 0 && w.length > 1; });
    var qn = ' ' + norm(q) + ' ';
    return IDX.map(function (x) {
      var s = 0;
      words.forEach(function (w) {
        var st = stem(w);
        if (x.ks.indexOf(st) >= 0) s += 3; else if (st.length > 3 && x.ks.some(function (k) { return k.indexOf(st) === 0 || st.indexOf(k) === 0 && k.length > 3; })) s += 1;
        if (x.title.indexOf(st) >= 0) s += 2;
      });
      // two-word phrases in keywords ("water heater", "breaker keeps")
      var kwp = ' ' + x.kw.join(' ') + ' ';
      for (var i = 0; i < words.length - 1; i++) { if (kwp.indexOf(' ' + words[i] + ' ' + words[i + 1] + ' ') >= 0) s += 4; }
      if (x.a.urg === 'now' && /gas|smoke|spark|fire|flood|burst|co alarm|carbon/.test(qn)) s += 1;
      if (x.a.id === 'gas-smell' && /\b(gas|propane)\b/.test(qn) && /smell|leak|hiss|olor|huele|fuga/.test(qn)) s += 20;
      return { a: x.a, s: s };
    }).sort(function (p, q2) { return q2.s - p.s; });
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function sayHtml(s) { return esc(s).replace(/\{([^}]+)\}/g, '<i>[$1]</i>'); }
  function e(s) { return encodeURIComponent(s); }
  var URG = { now: '🚨 Act now', soon: '⏱️ Soon', plan: '🗓️ Can plan' };
  function track(ev, extra) { try { if (window.prTrack) window.prTrack(ev, extra); } catch (_) {} }
  function show(a, from) {
    var h = '<div class="acard"><div class="ahead"><img src="img/' + a.fig + '.webp" alt=""><div class="ht"><div class="cat">' + esc(a.cat) + '</div><h2>' + a.ic + ' ' + esc(a.t) + '</h2>' +
      '<div class="urg ' + a.urg + '"><b>' + URG[a.urg] + '</b><span>' + esc(a.urgT) + '</span></div></div></div><div class="abody">';
    h += '<div class="blk"><h3><span class="i">🔍</span>Check this first</h3><ol>' + a.chk.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol></div>';
    h += '<div class="blk"><h3><span class="i">🧱</span>Your options</h3><div class="opts">' + a.opt.map(function (o) {
      return '<div class="opt"><b>' + esc(o[0]) + '</b>' + (o[1] ? '<span class="life">Lasts: ' + esc(o[1]) + '</span>' : '') + '<p>' + esc(o[2]) + '</p></div>'; }).join('') + '</div></div>';
    h += '<div class="blk"><h3><span class="i">❓</span>Ask the pro</h3><ul>' + a.ask.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
    if (a.flags.length) h += '<div class="blk"><h3><span class="i">🚩</span>Red flags</h3><ul class="flags">' + a.flags.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
    h += '<div class="blk"><h3><span class="i">📱</span>What to tell the pro</h3><div class="say" id="say">' + sayHtml(a.say) + '</div><div class="saybtns"><button type="button" id="copy">Copy message</button><span style="font-size:13px;color:#64748B;align-self:center">Fill in the parts in [brackets].</span></div></div>';
    if (a.part) h += '<div class="blk"><h3><span class="i">🛒</span>Compare the part</h3><div class="stores4">' +
      '<a target="_blank" rel="nofollow noopener" href="https://www.homedepot.com/s/' + e(a.part) + '">Home Depot<small>see price</small></a>' +
      '<a target="_blank" rel="nofollow noopener" href="https://www.lowes.com/search?searchTerm=' + e(a.part) + '">Lowe\'s<small>see price</small></a>' +
      '<a target="_blank" rel="nofollow noopener" href="https://www.amazon.com/s?k=' + e(a.part) + '">Amazon<small>see price</small></a>' +
      '<a target="_blank" rel="nofollow noopener" href="https://www.ebay.com/sch/i.html?_nkw=' + e(a.part) + '">eBay<small>see price</small></a></div></div>';
    h += '<div class="go"><a class="p" href="/?service=' + e(a.svc) + '&utm_source=ask">Find a ' + esc(a.svc.toLowerCase()) + ' pro near you</a>' +
      (a.part ? '<a class="s" href="stores?utm_source=ask">Stores near you</a>' : '') + (a.guide ? '<a class="s" href="' + a.guide + '">See the price guide</a>' : '') + '</div>';
    var rel = A.filter(function (x) { return x.cat === a.cat && x.id !== a.id; }).slice(0, 6);
    h += '<div class="rel">Related: ' + rel.map(function (x) { return '<a href="ask?topic=' + x.id + '" data-id="' + x.id + '">' + x.ic + ' ' + esc(x.t) + '</a>'; }).join('') + '</div></div></div>';
    $('ans').innerHTML = h;
    $('copy').onclick = function () { var t = a.say.replace(/\{([^}]+)\}/g, '[$1]'); try { navigator.clipboard.writeText(t); this.textContent = 'Copied ✓'; } catch (_) {} track('ask_copy', { p_service: a.id }); };
    try { history.replaceState(null, '', 'ask?topic=' + a.id); } catch (_) {}
    document.title = a.t + ' | Ask ProsRing';
    track('ask_show', { p_service: a.id, src: from || '' });
    if (from !== 'load') $('ans').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function ask(q) {
    var r = score(q);
    if (!r.length || r[0].s < 2) {
      $('ans').innerHTML = '<div class="none"><b>We could not match that yet.</b> Try other words (for example "AC blowing warm air", "roof leak", "which wood for a fence"), or pick a topic below.</div>';
      track('ask_nomatch', { q: q.slice(0, 80) });
      $('topics').scrollIntoView({ behavior: 'smooth' }); return;
    }
    show(r[0].a, 'search');
    var also = r.slice(1, 4).filter(function (x) { return x.s >= Math.max(2, r[0].s * 0.6); });
    if (also.length) $('ans').insertAdjacentHTML('afterbegin', '<p class="rel" style="margin:0 0 8px">Also see: ' + also.map(function (x) { return '<a href="ask?topic=' + x.a.id + '" data-id="' + x.a.id + '">' + x.a.ic + ' ' + esc(x.a.t) + '</a>'; }).join('') + '</p>');
  }
  // topics by category
  var cats = [];
  A.forEach(function (a) { if (cats.indexOf(a.cat) < 0) cats.push(a.cat); });
  $('cats').innerHTML = cats.map(function (c) {
    return '<div class="cat"><h3>' + esc(c) + '</h3><div class="tgrid">' + A.filter(function (a) { return a.cat === c; }).map(function (a) {
      return '<a href="ask?topic=' + a.id + '" data-id="' + a.id + '"><span class="e">' + a.ic + '</span>' + esc(a.t) + '</a>'; }).join('') + '</div></div>';
  }).join('');
  document.addEventListener('click', function (ev) {
    var l = ev.target.closest && ev.target.closest('a[data-id]'); if (!l) return;
    var a = A.filter(function (x) { return x.id === l.getAttribute('data-id'); })[0]; if (!a) return;
    ev.preventDefault(); show(a, 'click');
  });
  ['AC blowing warm air', 'Leak under the sink', 'Which wood for a fence?', 'Cracks in my walls', 'Breaker keeps tripping', 'No hot water'].forEach(function (t) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = function () { $('q').value = t; ask(t); }; $('tries').appendChild(b);
  });
  $('askf').addEventListener('submit', function (ev) { ev.preventDefault(); var q = $('q').value.trim(); if (q) { ask(q); track('ask_query', { q: q.slice(0, 80) }); } });
  $('q').addEventListener('keydown', function (ev) { if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); $('askf').requestSubmit ? $('askf').requestSubmit() : $('askf').dispatchEvent(new Event('submit')); } });
  try { var t = new URLSearchParams(location.search).get('topic'), q0 = new URLSearchParams(location.search).get('q');
    var a0 = A.filter(function (x) { return x.id === t; })[0]; if (a0) show(a0, 'load'); else if (q0) { $('q').value = q0; ask(q0); } } catch (_) {}
})();
