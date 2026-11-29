/* Owner 11-29: listings whose name repeats on the page (e.g. "Long Beach Plumbing" x6, generic names from ads
   that had no business name) get a small "#577" tag = last 3 digits already shown on their Text button,
   and move to the end of the list, spread out so the same name never sits next to itself.
   Display only; nothing changes in the database. */
(function () {
  'use strict';
  var list = document.getElementById('providers');
  if (!list) return;
  var css = document.createElement('style');
  css.textContent = '.dup-tag{display:inline-block;margin-left:6px;padding:1px 7px;border-radius:999px;background:#eff6ff;border:1px solid #bfdbfe;color:#1d4ed8;font-size:.78em;font-weight:800;vertical-align:middle;white-space:nowrap}.provider-name:has(.dup-tag){white-space:normal!important;overflow:visible!important;text-overflow:clip!important}';
  document.head.appendChild(css);
  var busy = false, to = null;
  var norm = function (s) { return String(s || '').replace(/\s*#\d{3}\s*$/, '').trim().toLowerCase(); };
  function nameEl(c) { return c.querySelector('.provider-name'); }
  function baseName(c) { var n = nameEl(c); return n ? norm(n.getAttribute('data-base') || n.textContent) : ''; }
  function run() {
    to = null;
    var cards = [].slice.call(list.querySelectorAll(':scope > article.provider'));
    if (cards.length < 2) return;
    var count = {};
    cards.forEach(function (c) { var b = baseName(c); if (b) count[b] = (count[b] || 0) + 1; });
    var uniq = [], dups = {}, order = [];
    cards.forEach(function (c) {
      var b = baseName(c);
      if (!b || count[b] < 2) { uniq.push(c); return; }
      if (!dups[b]) { dups[b] = []; order.push(b); }
      dups[b].push(c);
      // tag with the last 3 digits once the Text button has them
      var n = nameEl(c), btn = c.querySelector('[data-pid]');
      var l3 = btn && btn.getAttribute('data-l3');
      if (n && l3 && !n.querySelector('.dup-tag')) {
        if (!n.getAttribute('data-base')) n.setAttribute('data-base', n.textContent.trim());
        var t = document.createElement('span'); t.className = 'dup-tag'; t.textContent = '#' + l3; n.appendChild(t);
      }
    });
    // round-robin the repeated names so the same name is never next to itself
    // pick the name with most left that is not one of the last 2 placed (2-column grid: side and above);
    // if a name is left alone at the end, slot it between the unique names further up
    var spread = [], left = order.map(function (b) { return { b: b, items: dups[b].slice() }; }), tail = [];
    for (;;) {
      left = left.filter(function (g) { return g.items.length; });
      if (!left.length) break;
      left.sort(function (x, y) { return y.items.length - x.items.length; });
      var recent = spread.slice(-2).map(baseName);
      var g = left.find(function (x) { return recent.indexOf(x.b) < 0; }) || left.find(function (x) { return recent[recent.length - 1] !== x.b; });
      if (!g) { tail.push(left[0].items.shift()); continue; }
      spread.push(g.items.shift());
    }
    var want = uniq.slice(), extra = [];
    // leftovers go in between the unique names near the end of that part (3 apart); if there is no room, at the very end
    tail.forEach(function (c, i) { var at = uniq.length - 3 * (i + 1); if (at > 0) want.splice(at, 0, c); else extra.push(c); });
    want = want.concat(spread, extra);
    var same = want.every(function (c, i) { return cards[i] === c; });
    if (!same) {
      busy = true;
      var frag = document.createDocumentFragment();
      want.forEach(function (c) { frag.appendChild(c); });
      list.appendChild(frag);
      setTimeout(function () { busy = false; }, 50);
    }
  }
  function schedule() { if (!busy) { clearTimeout(to); to = setTimeout(run, 400); } }
  new MutationObserver(schedule).observe(list, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-l3'] });
  schedule();
})();
