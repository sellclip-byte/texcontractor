# Builds /sticker.html (EN) and /es/calcomania.html (ES): one printable QR sticker for every home service (owner 11-29).
import re, html, glob
SITE='https://texcontractor.com'; EN_URL='sticker.html'; ES_URL='es/calcomania.html'
g_en=open('guides/ac-repair-cost.html',encoding='utf-8').read(); g_es=open(sorted(glob.glob('es/guias/*.html'))[0],encoding='utf-8').read()
def grab(s,a,b): i=s.index(a); j=s.index(b,i)+len(b); return s[i:j]
head_tags=grab(g_en,'<!-- Google Ads tag','</script><meta charset')[:-len('<meta charset')]
H_en=grab(g_en,'<!--tc-brand-h-->','<!--/tc-brand-h-->'); F_en=grab(g_en,'<footer class="tc-foot"','<!--/tc-brand-f-->')
H_es=grab(g_es,'<!--tc-brand-h-->','<!--/tc-brand-h-->')
try: F_es=grab(g_es,'<footer class="tc-foot"','<!--/tc-brand-f-->')
except ValueError: F_es=F_en
H_en=re.sub(r'<a class="tc-nav-lang" href="[^"]*"',f'<a class="tc-nav-lang" href="/{ES_URL}"',H_en)
H_es=re.sub(r'<a class="tc-nav-lang" href="[^"]*"',f'<a class="tc-nav-lang" href="/{EN_URL}"',H_es)
style=grab(g_en,'<style>','</style>')
extra='<style>.stk-hero{display:grid;grid-template-columns:1fr 1fr;gap:18px;align-items:center;margin:18px 0}.stk-hero img{width:100%;height:auto;border-radius:14px;box-shadow:0 6px 18px rgba(15,23,42,.12);background:#fff}@media(max-width:640px){.stk-hero{grid-template-columns:1fr}}.dl{display:flex;flex-wrap:wrap;gap:10px;margin:18px 0}.dl a{flex:1 1 220px;text-align:center;padding:16px 18px;border-radius:14px;font-weight:800;text-decoration:none;font-size:1.08rem}.dl .p{background:#1d4ed8;color:#fff!important}.dl .s{background:#eff6ff;border:2px solid #bfdbfe;color:#1d4ed8!important}.steps{counter-reset:s;list-style:none;padding:0}.steps li{counter-increment:s;position:relative;padding:12px 14px 12px 56px;margin:10px 0;border:1px solid #d6e0e6;border-radius:12px;background:#fff}.steps li:before{content:counter(s);position:absolute;left:14px;top:12px;width:30px;height:30px;border-radius:50%;background:#1d4ed8;color:#fff;font-weight:900;display:flex;align-items:center;justify-content:center}.spots{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 4px}.spots span{background:#eef4f7;border:1px solid #d6e0e6;border-radius:999px;padding:6px 12px;font-weight:700;font-size:.95rem}.cta{display:block;margin:26px 0;padding:18px 20px;border-radius:14px;background:#1d4ed8;color:#fff!important;text-decoration:none;text-align:center;font-weight:800;font-size:1.15rem}.cta span{display:block;font-weight:600;font-size:.95rem;opacity:.9;margin-top:4px}</style>'
T={'en':dict(
 title='Free Home Fix-It Sticker: One Scan for Every Home Service | TexContractor',
 desc='Print our free QR sticker, put it somewhere in your home, and when something breaks just scan it to find a local pro for any home service.',
 h1='One sticker. Every home service.',
 lead='Print it, stick it somewhere in your home, and forget about it until something breaks. Then just scan it. AC, plumbing, electrical, roof, garage door, appliances, handyman and more, all in one code.',
 a1='TexContractor home sticker with QR code', a2='Printable sheet with 6 stickers',
 d1='Download the printable sheet (PDF)', d2='Download one sticker (image)',
 how='How to use it', steps=['<b>Print it.</b> Use sticker paper (Letter size) or regular paper and clear tape. Each sticker is 3 × 3 inches and the sheet has 6.','<b>Cut it out</b> along the dotted line.','<b>Stick it where you will see it when something goes wrong.</b> One is enough, but a few spots means one is close by.','<b>When something breaks, scan it</b> with your phone camera. Type the service you need and your ZIP code, and you see local pros near you with photos of their work. Text or call them directly, or post what needs fixing and pros text you back.'],
 spots_t='Good spots for it', spots=['Inside a kitchen cabinet door','Laundry room','Next to the thermostat','Garage','By the breaker panel','Under the sink','Back porch or patio','Rental or guest house'],
 why='Why a sticker?', why_p='When the AC stops or a pipe leaks, nobody wants to dig through old texts or ask around for a number. With the sticker on the wall, every home service is one scan away: no app to install, no account needed to look.',
 share='Give extra stickers to family, neighbors, tenants or anyone who takes care of a home.',
 cta='Post what needs fixing', ctas='Local pros text you directly. Free.'),
'es':dict(
 title='Calcomanía gratis para tu casa: un solo código para todos los servicios | TexContractor',
 desc='Imprime nuestra calcomanía gratis con código QR, pégala en tu casa y cuando algo se descomponga escanéala para encontrar un técnico local para cualquier servicio.',
 h1='Una calcomanía. Todos los servicios para tu casa.',
 lead='Imprímela, pégala en un lugar de tu casa y olvídate de ella hasta que algo se descomponga. Entonces solo escanéala. Aire acondicionado, plomería, electricidad, techo, puerta de garaje, electrodomésticos, handyman y más, todo en un solo código.',
 a1='Calcomanía de TexContractor con código QR', a2='Hoja para imprimir con 6 calcomanías',
 d1='Descargar la hoja para imprimir (PDF)', d2='Descargar una calcomanía (imagen)',
 how='Cómo usarla', steps=['<b>Imprímela.</b> Usa papel de calcomanía (tamaño carta) o papel normal con cinta transparente. Cada calcomanía mide 3 × 3 pulgadas y la hoja trae 6.','<b>Recórtala</b> por la línea punteada.','<b>Pégala donde la veas cuando algo falle.</b> Con una basta, pero en varios lugares la tienes más cerca.','<b>Cuando algo se descomponga, escanéala</b> con la cámara de tu teléfono. Escribe el servicio que necesitas y tu código postal, y verás técnicos cerca de ti con fotos de su trabajo. Escríbeles o llámales directo, o publica lo que necesitas arreglar y los técnicos te escriben.'],
 spots_t='Buenos lugares para pegarla', spots=['Dentro de una puerta de la cocina','Cuarto de lavado','Junto al termostato','Garaje','Junto a la caja de breakers','Debajo del fregadero','Patio o porche','Casa de renta o de huéspedes'],
 why='¿Por qué una calcomanía?', why_p='Cuando el aire deja de funcionar o una tubería gotea, nadie quiere buscar entre mensajes viejos o preguntar por un número. Con la calcomanía en la pared, todos los servicios están a un escaneo: sin instalar apps y sin crear cuenta para buscar.',
 share='Comparte calcomanías con tu familia, vecinos, inquilinos o cualquiera que cuide una casa.',
 cta='Publica lo que necesitas arreglar', ctas='Profesionales cerca de ti te escriben directo. Gratis.')}
def page(lang):
    es=lang=='es'; t=T[lang]; url=ES_URL if es else EN_URL
    head=f'<!doctype html>\n<html lang="{lang}"><head>{head_tags}<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n<title>{html.escape(t["title"])}</title><meta name="description" content="{html.escape(t["desc"])}">\n<meta name="robots" content="index,follow"><link rel="canonical" href="{SITE}/{url}"><link rel="alternate" hreflang="en" href="{SITE}/{EN_URL}"><link rel="alternate" hreflang="es" href="{SITE}/{ES_URL}"><link rel="alternate" hreflang="x-default" href="{SITE}/{EN_URL}">\n<meta property="og:title" content="{html.escape(t["h1"])}"><meta property="og:description" content="{html.escape(t["desc"])}"><meta property="og:image" content="{SITE}/images/sticker/texcontractor-sticker.png"><meta property="og:url" content="{SITE}/{url}">\n'+style+extra+'<link rel="icon" type="image/png" href="/texcontractor-icon-192.png"><link rel="stylesheet" href="/tc-brand.css?v=2"></head>\n'
    req='/requests.html?post=1&utm_source=sticker_page'+('&lang=es' if es else '')
    b=f'<body class="tc-brand">{H_es if es else H_en}<main><h1>{html.escape(t["h1"])}</h1><p>{html.escape(t["lead"])}</p>'
    b+=f'<div class="stk-hero"><img src="/images/sticker/texcontractor-sticker.png" alt="{html.escape(t["a1"])}" width="900" height="900"><img src="/images/sticker/texcontractor-sticker-sheet.png" alt="{html.escape(t["a2"])}" width="1275" height="1650" loading="lazy"></div>'
    b+=f'<div class="dl"><a class="p" href="/images/sticker/texcontractor-sticker-sheet.pdf" download>⬇ {html.escape(t["d1"])}</a><a class="s" href="/images/sticker/texcontractor-sticker.png" download>⬇ {html.escape(t["d2"])}</a></div>'
    b+=f'<h2>{html.escape(t["how"])}</h2><ol class="steps">'+''.join(f'<li>{s}</li>' for s in t['steps'])+'</ol>'
    b+=f'<h2>{html.escape(t["spots_t"])}</h2><div class="spots">'+''.join(f'<span>{html.escape(s)}</span>' for s in t['spots'])+'</div>'
    b+=f'<h2>{html.escape(t["why"])}</h2><p>{html.escape(t["why_p"])}</p><p>{html.escape(t["share"])}</p>'
    b+=f'<a class="cta" href="{html.escape(req)}">{html.escape(t["cta"])} →<span>{html.escape(t["ctas"])}</span></a></main>{F_es if es else F_en}<script src="/tex-call.js?v=20261124wa" defer></script></body></html>\n'
    open(url,'w',encoding='utf-8').write(head+b); print('wrote',url)
page('en'); page('es')
