/* ProsRing EN/ES switch. English is written in the page; Spanish is applied on top by translating
   text nodes, placeholders and labels (also the ones the app writes later). */
(function () {
  'use strict';
  var L = {
    // services (display labels)
    'AC repair': 'Reparación de aire acondicionado', 'Heating / furnace': 'Calefacción / calentador', 'Plumbing / leaks': 'Plomería / fugas',
    'Only 4★ & 5★ rated · Tap to call': 'Solo con 4★ y 5★ · Toca para llamar', 'Ask the pro if they give estimates': 'Pregúntale al profesional si da presupuestos', 'on the cam': 'por videollamada', '⚑ Report this pro': '⚑ Reportar a este profesional', 'Report this pro': 'Reportar a este profesional', 'What went wrong?': '¿Qué pasó?', 'Wrong or disconnected number': 'Número equivocado o desconectado', "Didn't reply / no estimate on the cam": 'No respondió / no da presupuesto por videollamada', 'Rude or unprofessional': 'Grosero o poco profesional', "Thanks, we'll review it.": 'Gracias, lo revisaremos.', 'You already reported this pro. Thank you.': 'Ya reportaste a este profesional. Gracias.', 'Cancel': 'Cancelar', 'Close': 'Cerrar', '✓ You texted this pro · ': '✓ Ya le escribiste · ', '✓ You called this pro · ': '✓ Ya le llamaste · ', '✓ You opened this pro · ': '✓ Ya lo viste · ', "Block this pro (don't show him to me again)": 'Bloquear a este profesional (no mostrármelo más)', 'Send report': 'Enviar reporte', 'Pros you contacted — how were they?': 'Profesionales que contactaste — ¿cómo te fue?', 'Did they reply?': '¿Te respondió?', 'Yes': 'Sí', 'Thanks!': '¡Gracias!', "Thanks. This pro is blocked and won't show to you again.": 'Gracias. Este profesional está bloqueado y no se te mostrará más.', '📹 Want a price fast? Ask the pro for an Estimate on the Cam: show the problem on a video call. Saves your time and his.': '📹 ¿Quieres un precio rápido? Pídele al profesional un Estimate on the Cam: muéstrale el problema en videollamada. Ahorra tu tiempo y el suyo.', 'How it works': 'Cómo funciona', 'Top Rated': 'Los mejores', 'Local Pros': 'profesionales locales', 'No calls or texts until you message a pro': 'Nadie te llama hasta que tú escribas', '👷 Independent': '👷 Independientes', '🏢 Companies': '🏢 Compañías', 'Top Rated Companies': 'Las compañías mejor calificadas', 'Talk to the pro directly. No middleman.': 'Trato directo, sin intermediarios.', 'Choose your pro. Text or call them directly.': 'Elige tu profesional. Escríbele o llámale directo.', 'Choose a company. Call them directly.': 'Elige una compañía. Llámales directo.', 'Top Rated Companies · Tap to call': 'Las mejor calificadas · Toca para llamar', 'Top Rated Local Pros': 'Los mejores profesionales locales', 'Heating': 'Calefacción', 'Plumbing': 'Plomería', 'Roofing': 'Techos', 'Find your pro in': 'Encuentra tu profesional en', '2 clicks': '2 clics', 'Clogged drain': 'Drenaje tapado', 'Electrical': 'Electricista', 'Handyman': 'Handyman / reparaciones', 'Roof repair': 'Reparación de techos',
    'Garage door': 'Puerta de garaje', 'Appliance repair': 'Reparación de electrodomésticos', 'Lawn mower repair': 'Reparación de podadoras',
    'Lawn & landscaping': 'Jardinería y césped', 'Tree trimming': 'Poda de árboles', 'House cleaning': 'Limpieza de casas', 'Carpet cleaning': 'Limpieza de alfombras',
    'Pest control': 'Control de plagas', 'Painting': 'Pintura', 'Drywall repair': 'Reparación de drywall', 'Flooring': 'Pisos', 'Fence & gate': 'Cercas y portones',
    'Concrete': 'Concreto', 'Foundation repair': 'Reparación de cimientos', 'Bathroom remodel': 'Remodelación de baño', 'Deck & porch': 'Terrazas y porches',
    'General contractor': 'Contratista general', 'Door installation': 'Instalación de puertas', 'Window repair': 'Reparación de ventanas', 'Locksmith': 'Cerrajero',
    'Gutters': 'Canaletas', 'Pressure washing': 'Lavado a presión', 'Pool service': 'Servicio de piscinas', 'Junk removal': 'Retiro de basura', 'Movers': 'Mudanzas',
    'Heavy lifting': 'Carga pesada', 'Furniture assembly': 'Armado de muebles', 'TV mounting': 'Instalación de TV', 'Lighting install': 'Instalación de luces',
    'Welding & metalwork': 'Soldadura y metal', 'Mobile mechanic': 'Mecánico a domicilio', 'Car detailing': 'Detallado de autos', 'Towing & tires': 'Grúa y llantas',
    'Window tinting': 'Polarizado de vidrios', 'Upholstery cleaning': 'Limpieza de tapicería', 'Computer repair': 'Reparación de computadoras',
    'Home inspection': 'Inspección de casas', 'Helpers & labor': 'Ayudantes', 'Interior design': 'Diseño de interiores', 'Architect': 'Arquitecto', 'Notary': 'Notario',
    'Barber & hair': 'Barbería y cabello', 'Dog grooming': 'Estética canina', 'Dog training': 'Entrenamiento de perros', 'Babysitting': 'Niñera', 'Tutoring': 'Tutorías',
    'Personal trainer': 'Entrenador personal', 'In-home care': 'Cuidado en casa', 'Photographer': 'Fotógrafo', 'DJ': 'DJ', 'Event planner': 'Organizador de eventos',
    'Makeup artist': 'Maquillista', 'Wedding officiant': 'Oficiante de bodas', 'Rides & transport': 'Transporte', 'Meal prep / chef': 'Chef / comidas',
    // example problems in the search box
    'AC not cooling': 'El aire no enfría', 'Leaky faucet': 'Llave que gotea', 'Garage door stuck': 'Puerta de garaje atorada', 'Lawn mower won\'t start': 'La podadora no arranca',
    'Roof leak after storm': 'Gotera después de la tormenta', 'Outlet not working': 'El enchufe no funciona', 'Fridge not cold': 'El refri no enfría',
    // page
    'Sign in': 'Entrar', 'My profile': 'Mi perfil', 'What do you need help with?': '¿Con qué necesitas ayuda?', 'Show all services': 'Ver todos los servicios',
    'Type it or pick from the list': 'Escríbelo o elige de la lista', '📹 Get a price without a visit: ask the pro for an': '📹 Precio sin visita: pídele al profesional un', 'Estimate on the Cam': 'Presupuesto por Cámara', '. Show the problem on a quick video call.': '. Enséñale el problema en una videollamada corta.', 'Free for everyone': 'Gratis para todos', 'Connect directly': 'Conéctate directo', 'Type or choose from 63 services': 'Escribe o elige entre 63 servicios', 'Direct & free for both': 'Directo y gratis para los dos', 'Join Free →': 'Únete gratis →', 'Be kind to local pros': 'Sé amable con los profesionales', 'Text or call them during': 'Escríbeles o llámales en', 'their working hours.': 'su horario de trabajo.', 'Welcome to': 'Bienvenido a', 'Local pros around you. Free for all.': 'Profesionales locales cerca de ti. Gratis para todos.', 'Free for everyone.': 'Gratis para todos.', 'Free for everyone:': 'Gratis para todos:', 'text or call local pros': 'escribe o llama a profesionales locales', 'Not a service company: you text or call local pros': 'No somos una compañía de servicios: tú le escribes o llamas a los profesionales locales', 'directly': 'directamente', 'Customers and local pros connect': 'Clientes y profesionales locales se conectan', 'Free for both.': 'Gratis para los dos.', 'Type your problem…': 'Escribe tu problema…', 'change': 'cambiar', '‹ Change': '‹ Cambiar', 'Work photo': 'Foto de trabajo',
    'Add your ZIP code': 'Escribe tu código postal', 'Show me the pros around': 'Muéstrame los profesionales cerca', 'We could not find this ZIP code.': 'No encontramos este código postal.',
    'No pros listed here yet': 'Todavía no hay profesionales aquí', 'Post your request — we send it to the closest pros.': 'Publica tu solicitud y la enviamos a los profesionales más cercanos.',
    'Post a request': 'Publicar solicitud', 'Finding pros…': 'Buscando profesionales…', 'Tap a pro to text or call': 'Toca un profesional para escribirle o llamarle',
    '‹ Closer': '‹ Más cerca', 'More pros ›': 'Más profesionales ›', 'Looking next door…': 'Buscando en estados vecinos…', 'No more pros nearby': 'No hay más profesionales cerca',
    'The closest pro': 'El profesional más cercano', 'Text': 'Mensaje', 'Call': 'Llamar', 'Pick another pro': 'Elegir otro profesional', 'Habla español': 'Habla español',
    'Add your phone': 'Agrega tu teléfono', 'Mobile number': 'Número de celular', 'Code we texted you': 'Código que te enviamos', 'Text me a code': 'Envíame un código',
    'or': 'o', '✉ Email': '✉ Correo', '📱 Phone': '📱 Teléfono', 'Back': 'Atrás', 'Connect': 'Conectar', 'Checking…': 'Verificando…',
    'Sign in with email': 'Entrar con correo', 'Email me a sign-in link': 'Envíame un enlace para entrar', 'Check your email and tap the link to sign in.': 'Revisa tu correo y toca el enlace para entrar.',
    'Check the email address.': 'Revisa el correo.', 'Enter a valid email address.': 'Escribe un correo válido.',
    'We text you a code. No password.': 'Te enviamos un código. Sin contraseña.', 'Enter your 10-digit mobile number.': 'Escribe tu celular de 10 dígitos.',
    'Enter a 10-digit U.S. mobile number.': 'Escribe un celular de EE. UU. de 10 dígitos.', 'Enter a 10-digit U.S. phone.': 'Escribe un teléfono de EE. UU. de 10 dígitos.',
    'Enter the code we texted you.': 'Escribe el código que te enviamos.', 'That code did not work. Try again.': 'Ese código no funcionó. Intenta de nuevo.',
    'Please check the box to agree.': 'Marca la casilla para aceptar.', 'Please confirm your phone first.': 'Primero confirma tu teléfono.',
    'Copy message': 'Copiar mensaje', 'Copied ✓': 'Copiado ✓', 'Copy number': 'Copiar número', 'Number copied ✓': 'Número copiado ✓', 'Scan with your phone camera to call this pro': 'Escanea con la cámara de tu teléfono para llamar a este profesional', 'Scan with your phone camera to text this pro (message ready)': 'Escanea con la cámara de tu teléfono para enviarle un mensaje (ya escrito)', 'See the other pros': 'Ver los otros profesionales',
    'Your phone is calling the pro.': 'Tu teléfono está llamando al profesional.', 'Your text app opened with a ready message.': 'Tu app de mensajes se abrió con un mensaje listo.',
    'Call this number from your phone.': 'Llama a este número desde tu teléfono.', 'Text this number from your phone. Copy the ready message below.': 'Escribe a este número desde tu teléfono. Copia el mensaje listo abajo.',
    'This number is not available right now': 'Este número no está disponible ahora', 'Could not get this number': 'No pudimos obtener este número',
    'Try another pro, or post a request and the closest pros will reach you.': 'Prueba con otro profesional o publica una solicitud y los más cercanos te contactarán.',
    'Post your request': 'Publica tu solicitud', 'How many pros can contact you?': '¿Cuántos profesionales te pueden contactar?', 'How many pros': 'Cuántos profesionales',
    'What happened?': '¿Qué pasó?', 'Great! How was ProsRing?': '¡Genial! ¿Qué tal ProsRing?', 'Tap a star to close your request.': 'Toca una estrella para cerrar tu solicitud.', 'Closed jobs': 'Trabajos cerrados', 'Enter your name so the pro knows who to call.': 'Escribe tu nombre para que el técnico sepa a quién llamar.', 'Your name (so the pro knows you)': 'Tu nombre (para el técnico)', 'Your first name (required)': 'Tu nombre (obligatorio)', 'Your first name': 'Tu nombre', 'Enter your first name (one name), so the pro knows who to call.': 'Escribe tu nombre (solo uno), para que el técnico sepa a quién llamar.', 'Your name': 'Tu nombre', 'What happened? (a few words)': '¿Qué pasó? (pocas palabras)', "Tell the pro what's wrong": 'Cuéntale al técnico qué pasa', "Tell the pro what's wrong (a few words)": 'Cuéntale al técnico qué pasa (pocas palabras)', 'Your phone': 'Tu teléfono', 'How pros reach you': 'Cómo te contactan',
    'Text or call': 'Mensaje o llamada', 'Enter the code': 'Escribe el código', 'Code': 'Código', 'Post': 'Publicar', 'Confirm & post': 'Confirmar y publicar',
    'Say in a few words what happened.': 'Di en pocas palabras qué pasó.', 'Uploading…': 'Subiendo…', 'Add photo': 'Agregar foto',
    'A photo could not be read. Try a JPG or PNG.': 'No se pudo leer una foto. Prueba JPG o PNG.', 'A photo could not be read.': 'No se pudo leer una foto.',
    'A photo could not be uploaded. Please try again.': 'No se pudo subir una foto. Intenta de nuevo.', 'Something went wrong. Please try again.': 'Algo salió mal. Intenta de nuevo.',
    'YOUR REQUEST': 'TU SOLICITUD', 'It’s going through…': 'Se está enviando…', 'Processing your request inside the system…': 'Procesando tu solicitud en el sistema…',
    'Done. Your request is in the system.': 'Listo. Tu solicitud está en el sistema.',
    'Thank you! Let us know when a pro reaches you, so the system stops sending you reminders.': '¡Gracias! Avísanos cuando un profesional te contacte, así el sistema deja de enviarte recordatorios.',
    'Not sure who to pick?': '¿No sabes a quién elegir?', 'Post your request and the closest pros text or call you.': 'Publica tu solicitud y los profesionales más cercanos te escriben o llaman.',
    'I\'ll pick': 'Yo elijo', 'Close': 'Cerrar', 'Hide': 'Ocultar',
    'You’re almost ready!': '¡Ya casi está!', 'Be ready for a message from your pros.': 'Prepárate para recibir un mensaje de tus profesionales.',
    'Almost ready! Expect a message from your pros.': '¡Ya casi! Espera un mensaje de tus profesionales.', 'Free. We text you a code once so pros know you’re real.': 'Gratis. Te enviamos un código una vez para que los profesionales sepan que eres real.', 'Find your pro in 2 clicks': 'Encuentra tu profesional en 2 clics', 'Thousands of pros across the US': 'Miles de profesionales en todo EE. UU.',
    // profile
    'Add your photo (optional)': 'Agrega tu foto (opcional)', 'Name': 'Nombre', 'Your name': 'Tu nombre', 'Phone': 'Teléfono', 'Email': 'Correo', 'Save': 'Guardar', 'Saved ✓': 'Guardado ✓',
    'Photo saved ✓': 'Foto guardada ✓', 'Photo could not be read.': 'No se pudo leer la foto.', 'Your photo could not be uploaded. Please try again.': 'No se pudo subir tu foto. Intenta de nuevo.',
    'My requests': 'Mis solicitudes', 'Loading…': 'Cargando…', 'No requests yet.': 'Todavía no hay solicitudes.', 'Could not load your requests.': 'No se pudieron cargar tus solicitudes.',
    '✅ Got a pro': '✅ Ya tengo profesional', 'Cancel': 'Cancelar', 'Closed': 'Cerrada', 'Tap again to close': 'Toca otra vez para cerrar', 'Tap again to cancel': 'Toca otra vez para cancelar',
    'Sign out': 'Salir', 'Sign in first.': 'Primero entra.', 'Signed in with this phone': 'Entraste con este teléfono', 'Signed up on TexContractor': 'Registrado en TexContractor',
    'Anyone visiting ProsRing can see your photos and note. Your phone number is shown only to listed pros.': 'Cualquier visitante de ProsRing puede ver tus fotos y tu nota. Tu teléfono solo lo ven los profesionales registrados.',
    'To contact this customer, join as a pro. It is free.': 'Para contactar a este cliente, regístrate como profesional. Es gratis.',
    'Only you can see this. Pros never see your profile.': 'Solo tú puedes ver esto. Los profesionales nunca ven tu perfil.',
    'Sign in with your phone, Google or email to keep your requests in one place.': 'Entra con tu teléfono, Google o correo para tener tus solicitudes en un solo lugar.',
    // qr + footer
    'Scan to open': 'Escanea para abrir', 'on your phone': 'en tu teléfono', 'Open ProsRing on your phone': 'Abre ProsRing en tu teléfono',
    'Are you a pro? Add yourself': '¿Eres profesional? Agrégate', 'About': 'Nosotros', 'Services': 'Servicios', 'Compare': 'Comparar', 'How it works': 'Cómo funciona', 'Help': 'Ayuda', 'Safety': 'Seguridad',
    'Terms': 'Términos', 'Privacy': 'Privacidad', 'Privacy Policy': 'Política de privacidad', 'Accessibility': 'Accesibilidad'
  };
  // texts built with names/numbers
  var R = [
    [/^The (\d+) closest pros$/, 'Los $1 profesionales más cercanos'],
    [/^Next closest: (.+)$/, 'Siguientes más cercanos: $1'],
    [/^Code sent to (.+)$/, 'Código enviado a $1'],
    [/^We texted a code to (.+) — so pros know you are real\.$/, 'Enviamos un código a $1, así los profesionales saben que eres real.'],
    [/^So (.+) knows you are real\. We text you a code\.$/, 'Así $1 sabe que eres real. Te enviamos un código.'],
    [/^Matching the (\d+) closest pros…$/, 'Buscando a los $1 profesionales más cercanos…'],
    [/^When a pro calls you, please pick up your phone\.$/, 'Cuando un profesional te llame, contesta tu teléfono.'],
    [/^When a pro texts you, please pick up your phone\.$/, 'Cuando un profesional te escriba, revisa tu teléfono.'],
    [/^When a pro texts or calls you, please pick up your phone\.$/, 'Cuando un profesional te escriba o llame, revisa tu teléfono.'],
    [/^Hi, (.+)$/, 'Hola, $1'], [/^Text (.+)$/, 'Escribir a $1'], [/^Call (.+)$/, 'Llamar a $1'],
    [/^about 1 mi$/, 'a 1 milla'], [/^(\d+) mi$/, 'a $1 millas']
  ];
  var KW = { // Spanish words people type → service
    'Central Air Conditioning Repair or Maintenance': 'aire acondicionado enfria minisplit clima', 'Heating System Repair or Maintenance': 'calefaccion calentador calor',
    'Plumbing Pipe Repair': 'plomero plomeria fuga tuberia agua boiler calentador llave inodoro', 'Plumbing Drain Repair': 'drenaje tapado destapar caño',
    'Electrical and Wiring Repair': 'electricista luz enchufe breaker cables', 'Roof Repair or Maintenance': 'techo techero gotera tejas',
    'House Cleaning': 'limpieza limpiar casa muchacha', 'Lawn Mower, Water Pump & Outdoor Equipment Repair': 'podadora cortacesped motor',
    'Outdoor Landscaping and Design': 'jardin jardinero pasto zacate yarda', 'Tree Trimming and Removal': 'arbol arboles poda cortar',
    'Interior Painting': 'pintor pintura pintar', 'Local Moving (under 50 miles)': 'mudanza mudar', 'Pest Control Services': 'plagas cucarachas fumigar',
    'Garage Door Repair': 'garaje cochera porton', 'Appliance Repair or Maintenance': 'refri refrigerador lavadora secadora estufa', 'Lock Installation and Repair': 'cerrajero llave chapa',
    'Fence and Gate Installation': 'cerca barda porton', 'Concrete Installation': 'concreto cemento', 'Junk Removal': 'basura escombro', 'Floor Installation or Replacement': 'piso pisos azulejo loseta'
  };
  window.PR_ES_KW = KW;

  var lang = 'en';
  try { var q = new URLSearchParams(location.search).get('lang'); lang = q === 'es' || q === 'en' ? q : (localStorage.getItem('prosring_lang') || ((navigator.language || '').slice(0, 2) === 'es' ? 'es' : 'en')); } catch (_) {}
  var orig = new WeakMap(), ATTRS = ['placeholder', 'aria-label', 'title'], busy = false;
  function tr(s) {
    var t = s.trim(); if (!t) return null;
    if (L[t]) return s.replace(t, L[t]);
    for (var i = 0; i < R.length; i++) if (R[i][0].test(t)) return s.replace(t, t.replace(R[i][0], R[i][1]));
    if (t.indexOf(' · ') > 0) { var parts = t.split(' · '), ch = false; parts = parts.map(function (p) { var x = L[p] || (R.some(function (r) { return r[0].test(p); }) ? tr(p) : null); if (x) { ch = true; return x; } return p; }); if (ch) return s.replace(t, parts.join(' · ')); }
    return null;
  }
  function doNode(n) {
    if (n.nodeType === 3) {
      var p = n.parentNode; if (!p || /^(SCRIPT|STYLE)$/.test(p.nodeName)) return;
      var o = orig.get(n); if (o === undefined || (n.nodeValue !== o.es)) { o = { en: n.nodeValue }; }
      if (lang === 'es') { var x = tr(o.en); if (x) { o.es = x; orig.set(n, o); if (n.nodeValue !== x) n.nodeValue = x; } }
      else if (o.es && n.nodeValue === o.es) { n.nodeValue = o.en; orig.delete(n); }
      return;
    }
    if (n.nodeType !== 1) return;
    ATTRS.forEach(function (a) {
      if (!n.hasAttribute(a)) return; var key = 'data-en-' + a, v = n.getAttribute(a);
      if (lang === 'es') { var en = n.getAttribute(key) && n.getAttribute(key + '-es') === v ? n.getAttribute(key) : v, x = tr(en); if (x) { n.setAttribute(key, en); n.setAttribute(key + '-es', x); if (v !== x) n.setAttribute(a, x); } }
      else if (n.hasAttribute(key) && n.getAttribute(key + '-es') === v) { n.setAttribute(a, n.getAttribute(key)); n.removeAttribute(key); n.removeAttribute(key + '-es'); }
    });
    for (var c = n.firstChild; c; c = c.nextSibling) doNode(c);
  }
  function run() { busy = true; doNode(document.body); busy = false; }
  var mo = new MutationObserver(function (list) {
    if (busy) return; busy = true;
    list.forEach(function (m) { if (m.type === 'characterData') doNode(m.target); else if (m.type === 'attributes') doNode(m.target); else m.addedNodes.forEach(doNode); });
    busy = false;
  });
  function setLang(l) {
    lang = l; try { localStorage.setItem('prosring_lang', l); } catch (_) {}
    document.documentElement.lang = l;
    document.querySelectorAll('.lang-sw button').forEach(function (b) { var on = b.dataset.lang === l; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    run();
    try { if (window.gtag) gtag('event', 'pr_lang', { lang: l }); } catch (_) {}
  }
  window.PR_LANG = function () { return lang; };
  window.PR_T = function (x) { return lang === 'es' && L[x] ? L[x] : x; };
  document.addEventListener('DOMContentLoaded', function () {
    var sw = document.querySelector('.lang-sw');
    if (sw) sw.addEventListener('click', function (e) { var b = e.target.closest('button[data-lang]'); if (b && b.dataset.lang !== lang) setLang(b.dataset.lang); });
    mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    setLang(lang);
  });
})();
