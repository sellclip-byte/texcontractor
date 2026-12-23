/* Home background slideshow. Loads after the page is ready; never blocks anything. */
(function () {
  try {
    if (document.getElementById('bgkb')) return;
    var mob = window.matchMedia && matchMedia('(max-width: 700px)').matches;
    var names = ['living', 'ac', 'plumbing', 'electrical', 'lawn'];
    var box = document.createElement('div');
    box.id = 'bgkb'; box.setAttribute('aria-hidden', 'true');
    var loaded = 0;
    names.forEach(function (n, k) {
      var url = '/img/bg/' + n + (mob ? '-m' : '') + '.jpg?v=1';
      var el = document.createElement('i');
      box.appendChild(el);
      var im = new Image();
      im.onload = function () { el.style.backgroundImage = 'url(' + url + ')'; if (++loaded === 1) box.className = 'on'; };
      setTimeout(function () { im.src = url; }, k * 600);
    });
    document.body.insertBefore(box, document.body.firstChild);
  } catch (e) {}
})();
