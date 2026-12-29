// Builds the pre-filled text message a customer sends to a technician.
// Language follows the site language (English or Spanish).
(function () {
  'use strict';
  function lang() {
    try { if (window.TexLanguage) return window.TexLanguage.lang(); } catch (_) {}
    try { return localStorage.getItem('texcontractor-language') === 'es' ? 'es' : 'en'; } catch (_) { return 'en'; }
  }
  function serviceName(service, es) {
    const s = String(service || '').trim();
    if (!s) return '';
    if (!es) return s;
    let t = s;
    try { if (window.TexLanguage) t = window.TexLanguage.service(s); } catch (_) {}
    return t === s ? s : t.charAt(0).toLowerCase() + t.slice(1);
  }
  function greetName(name, person) {
    const n = String(name || '').trim().replace(/\s+/g, ' ');
    if (!n) return '';
    // People: first name only. Businesses: full name.
    return person ? n.split(' ')[0] : n;
  }
  // owner 12-29: same short message as ProsRing (no link, no blanks)
  window.TexSmsMessage = function ({ service }) {
    const es = lang() === 'es';
    let svc = serviceName(service, es);
    svc = svc.split(' ').map(w => /^[A-Z]{2,}$/.test(w) ? w : w.toLowerCase()).join(' ');
    if (es) {
      return 'Hola, estoy buscando servicio de ' + (svc || 'un técnico') + '. ¿Hacen presupuestos gratis? Encontré su servicio en ProsRing.com. Por favor avíseme. Gracias.';
    }
    return 'Hello, I am looking for ' + (svc || 'a technician') + ' service. Do you do free estimates? I found your service on ProsRing.com. Please let me know. Thank you.';
  };
})();
