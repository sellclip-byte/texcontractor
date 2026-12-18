/* owner 12-17 21:40: the same top buttons (Requests, Parts, Real price, Diagnose, Ask, AP News) on every page, not only the home page */
(function () {
  if (document.querySelector('.tnav') || document.getElementById('pr-topbar')) return;
  var here = location.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/';
  var P = [
    ['/?requests', 'pb-req', 'Requests', 'Requests', ''],
    ['/stores', 'pb-parts', 'Parts &amp; Supplies', 'Parts', '/stores'],
    ['/real-prices', 'pb-price', 'See the real price', 'Price', '/real-prices'],
    ['/diagnose', 'pb-dx', 'Diagnose it yourself', 'Diagnose', '/diagnose'],
    ['/ask', 'pb-ask', 'Ask ProsRing', 'Ask', '/ask']
  ];
  var css = '#pr-topbar{display:flex;justify-content:center;align-items:center;gap:10px;flex-wrap:wrap;padding:12px 10px 6px;background:transparent;position:relative;z-index:20}' +
    '#pr-topbar .pr-home{display:flex;align-items:center;gap:6px;text-decoration:none;font:900 19px Inter,system-ui,sans-serif;color:#0F172A;margin-right:6px}#pr-topbar .pr-home b{color:#1D4ED8}' +
    '#pr-topbar a.tp{display:flex;align-items:center;height:38px;padding:0 15px;border-radius:999px;border:2px solid #fff;box-shadow:0 0 0 2px #0F172A,0 6px 16px rgba(15,23,42,.18);font:800 13.5px Inter,system-ui,sans-serif;color:#fff;text-decoration:none;white-space:nowrap;text-shadow:0 1px 3px rgba(0,0,0,.45);background-size:cover;background-position:center}' +
    '#pr-topbar a.tp:hover{filter:brightness(1.08)}#pr-topbar a.tp[aria-current]{box-shadow:0 0 0 3px #F59E0B,0 6px 16px rgba(15,23,42,.18)}' +
    '#pr-topbar .pb-req{background-image:linear-gradient(90deg,rgba(30,58,138,.92),rgba(30,64,175,.75)),url(/img/stores-aisle.jpg)}' +
    '#pr-topbar .pb-parts{background-image:linear-gradient(90deg,rgba(30,58,138,.9),rgba(22,101,52,.6)),url(/img/stores-aisle.jpg)}' +
    '#pr-topbar .pb-price{background-image:linear-gradient(90deg,rgba(185,28,28,.88),rgba(21,128,61,.62)),url(/img/stores-aisle.jpg)}' +
    '#pr-topbar .pb-dx{background-image:linear-gradient(90deg,rgba(21,128,61,.92),rgba(29,78,216,.85)),url(/img/stores-aisle.jpg)}' +
    '#pr-topbar a.tp.pb-ask{background-color:#DC2626;background-image:repeating-linear-gradient(135deg,#fff 0 3px,transparent 3px 7px),repeating-linear-gradient(135deg,#fff 0 3px,transparent 3px 7px);background-position:left center,right center;background-size:12px 100%,12px 100%;background-repeat:no-repeat;padding:0 22px}' +
    '#pr-topbar a.tp.pb-ap{background:#0F172A;gap:8px;padding:0 14px 0 6px}#pr-topbar .pb-ap img{width:26px;height:26px;border-radius:50%;background:#fff}#pr-topbar .pb-ap span{display:flex;flex-direction:column;line-height:1.05}#pr-topbar .pb-ap small{font-size:9px;font-weight:800;letter-spacing:.08em;color:#FCD34D}#pr-topbar .pb-ap b{font-size:14px;font-weight:900;color:#fff}' +
    '#pr-topbar .sh{display:none}' +
    '@media (max-width:900px){#pr-topbar a.tp.pb-ap{display:none}}' +
    '@media (max-width:640px){#pr-topbar{gap:5px;padding:10px 6px 4px}#pr-topbar .pr-home{width:100%;justify-content:center;margin:0 0 4px}#pr-topbar a.tp{flex:1 1 0;min-width:0;justify-content:center;height:34px;padding:0 4px!important;font-size:12px}#pr-topbar .lg{display:none}#pr-topbar .sh{display:inline}}' +
    '@media print{#pr-topbar{display:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var bar = document.createElement('nav'); bar.id = 'pr-topbar'; bar.setAttribute('aria-label', 'ProsRing pages');
  var h = '';
  P.forEach(function (p) {
    h += '<a class="tp ' + p[1] + '" href="' + p[0] + '"' + (p[4] && here === p[4] ? ' aria-current="page"' : '') + '><span class="lg">' + p[2] + '</span><span class="sh">' + p[3] + '</span></a>';
  });
  h += '<a class="tp pb-ap" href="/news" aria-label="ProsRing as seen on AP News"><img src="/img/logos/ap.png" alt="" width="26" height="26"><span><small>AS SEEN ON</small><b>AP News</b></span></a>';
  bar.innerHTML = h;
  document.body.insertBefore(bar, document.body.firstChild);
})();
