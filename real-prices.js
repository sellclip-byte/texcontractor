(function () {
  'use strict';
  // Real local examples (owner's written quotes) + published market ranges (source shown under each one).
  var HG = 'Market range from HomeGuide cost guide (homeguide.com), 2026.';
  var JOBS = [
    { id: 'door', label: 'Install a door', them: 2900, themRows: [['Door + install, one price', 2900]],
      us: [['The door at a local store', 725], ['Local pro, 2–3 hours of work', 350]],
      svc: 'Door Installation', item: 'door',
      note: 'Real written quote a Texas homeowner got in 2026. The same door sells for $725 at the store.' },
    { id: 'glass', label: 'Replace a window glass', them: 450, themRows: [['Glass + install, one price (about)', 450]],
      us: [['Local pro: glass + install (about)', 180]],
      svc: 'Window Repair', item: 'window',
      note: 'Real local example from a Texas technician. Prices change by glass size and type.' },
    { id: 'fence', label: 'Wood privacy fence, 150 ft', range: true, them: 9000, themRows: [['$60 per foot × 150 ft', 9000]],
      us: [['$25 per foot × 150 ft', 3750]], svc: 'Fence and Gate Installation', item: 'lumber', note: HG + ' 6 ft wood privacy fence, $25–$60 per linear foot installed.' },
    { id: 'chain', label: 'Chain-link fence, 150 ft', range: true, them: 4500, themRows: [['$30 per foot × 150 ft', 4500]],
      us: [['$9 per foot × 150 ft', 1350]], svc: 'Fence and Gate Installation', item: 'tools', note: HG + ' Chain-link, $9–$30 per linear foot installed.' },
    { id: 'roof', label: 'Shingle roof, 2,000 sq ft', range: true, them: 12000, themRows: [['$6 per sq ft × 2,000', 12000]],
      us: [['$3 per sq ft × 2,000', 6000]], svc: 'Roof Repair or Maintenance', item: 'lumber', note: HG + ' Asphalt shingles, $3–$6 per square foot installed.' },
    { id: 'garage', label: 'Garage door (double), installed', range: true, them: 1800, themRows: [['Double door, installed (high end)', 1800]],
      us: [['Double door, installed (low end)', 800]], svc: 'Garage Door Repair', item: 'door', note: HG + ' Double garage door replacement, $800–$1,800 installed.' },
    { id: 'wh-gas', label: 'Gas water heater: install labor', range: true, them: 1000, themRows: [['Labor only (high end)', 1000]],
      us: [['Labor only (low end)', 400]], svc: 'Plumbing Pipe Repair', item: 'water heater', note: HG + ' 40–50 gal gas tank, labor $400–$1,000. The heater itself is extra.' },
    { id: 'wh-el', label: 'Electric water heater: install labor', range: true, them: 600, themRows: [['Labor only (high end)', 600]],
      us: [['Labor only (low end)', 200]], svc: 'Plumbing Pipe Repair', item: 'water heater', note: HG + ' 40–50 gal electric tank, labor $200–$600. The heater itself is extra.' },
    { id: 'toilet', label: 'Replace a toilet: labor', range: true, them: 450, themRows: [['Labor only (high end)', 450]],
      us: [['Labor only (low end)', 150]], svc: 'Plumbing Pipe Repair', item: 'toilet', note: HG + ' Replacing an existing toilet, labor $150–$450. The toilet itself is extra.' },
    { id: 'fan', label: 'Replace a ceiling fan: labor', range: true, them: 200, themRows: [['Labor only (high end)', 200]],
      us: [['Labor only (low end)', 50]], svc: 'Electrical and Wiring Repair', item: 'light', note: HG + ' Replacing an existing ceiling fan, labor $50–$200.' }
  ];
  var $ = function (id) { return document.getElementById(id); };
  var money = function (n) { return '$' + n.toLocaleString('en-US'); };
  var sel = $('job');
  var g1 = document.createElement('optgroup'), g2 = document.createElement('optgroup'); g1.label = 'Real local examples'; g2.label = 'Market prices (low vs high)'; sel.append(g1, g2);
  JOBS.forEach(function (j) { var o = document.createElement('option'); o.value = j.id; o.textContent = j.label; (j.range ? g2 : g1).appendChild(o); });
  function row(box, a, b) { var d = document.createElement('div'); d.className = 'r'; var s1 = document.createElement('span'); s1.textContent = a; var s2 = document.createElement('span'); s2.textContent = b; d.append(s1, s2); box.appendChild(d); }
  function show(id) {
    var j = JOBS.filter(function (x) { return x.id === id; })[0] || JOBS[0];
    var usTotal = j.us.reduce(function (s, r) { return s + r[1]; }, 0);
    document.querySelector('.them h2').textContent = j.range ? 'High end of the market' : 'Through a big company';
    document.querySelector('.us h2').textContent = j.range ? 'Low end of the market' : 'Buy the part + call a local pro';
    document.querySelector('.them .li').hidden = !!j.range; document.querySelector('.us .li').hidden = !!j.range;
    $('t-big').textContent = money(j.them); $('u-big').textContent = (j.range ? '' : '≈ ') + money(usTotal);
    var t = $('t-rows'), u = $('u-rows'); t.textContent = ''; u.textContent = '';
    j.themRows.forEach(function (r) { row(t, r[0], money(r[1])); });
    j.us.forEach(function (r) { row(u, r[0], (j.us.length > 1 && r === j.us[1] ? '≈ ' : '') + money(r[1])); });
    $('save').textContent = j.range ? 'Same job, up to ' + money(j.them - usTotal) + ' difference. Ask local pros directly and compare.' : 'You keep ≈ ' + money(j.them - usTotal) + ' in your pocket';
    $('note').textContent = j.note;
    var zip = ''; try { zip = JSON.parse(localStorage.getItem('prosring_zip') || '""') || ''; } catch (_) {}
    var pro = '/?service=' + encodeURIComponent(j.svc) + (zip ? '&zip=' + zip : '') + '&utm_source=real_prices';
    $('c-text').href = pro; $('c-call').href = pro; $('c-part').href = 'stores?q=' + j.item + '&utm_source=real_prices';
    try { history.replaceState(null, '', '?job=' + j.id); } catch (_) {}
  }
  sel.addEventListener('change', function () { show(sel.value); });
  var start = (new URLSearchParams(location.search).get('job')) || JOBS[0].id;
  sel.value = start; show(start);
})();
