# Builds /home-ready.html (EN) and /es/hogar-listo.html (ES) from scripts/data/home-ready.py (owner 11-29).
import re, json, html, urllib.parse, runpy
D=runpy.run_path('scripts/data/home-ready.py'); CATS=D['CATS']; QA=D['QA']
SITE='https://texcontractor.com'
EN_URL='home-ready.html'; ES_URL='es/hogar-listo.html'
g_en=open('guides/ac-repair-cost.html',encoding='utf-8').read()
import glob
g_es=open(sorted(glob.glob('es/guias/*.html'))[0],encoding='utf-8').read()
def grab(s,a,b): i=s.index(a); j=s.index(b,i)+len(b); return s[i:j]
head_tags=grab(g_en,'<!-- Google Ads tag','</script><meta charset')[:-len('<meta charset')]
H_en=grab(g_en,'<!--tc-brand-h-->','<!--/tc-brand-h-->'); F_en=grab(g_en,'<footer class="tc-foot"','<!--/tc-brand-f-->')
H_es=grab(g_es,'<!--tc-brand-h-->','<!--/tc-brand-h-->')
try: F_es=grab(g_es,'<footer class="tc-foot"','<!--/tc-brand-f-->')
except ValueError: F_es=F_en
H_en=re.sub(r'<a class="tc-nav-lang" href="[^"]*"',f'<a class="tc-nav-lang" href="/{ES_URL}"',H_en)
H_es=re.sub(r'<a class="tc-nav-lang" href="[^"]*"',f'<a class="tc-nav-lang" href="/{EN_URL}"',H_es)
style=grab(g_en,'<style>','</style>')
extra='<style>.toc{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 22px}.toc a{background:#eef4f7;border:1px solid #d6e0e6;border-radius:999px;padding:6px 12px;text-decoration:none;font-weight:700;font-size:.95rem}.qa{border:1px solid #d6e0e6;border-radius:12px;padding:14px 16px;margin:12px 0;background:#fff}.qa h3{margin:0 0 6px;font-size:1.08rem;line-height:1.35}.qa p{margin:0}.qa .pro{display:inline-block;margin-top:10px;font-weight:700;text-decoration:none}.cat{margin-top:34px;border-bottom:3px solid #1d4ed8;padding-bottom:6px}.alert{background:#fef2f2;border-left:5px solid #dc2626;padding:12px 16px;border-radius:8px;font-weight:600}.cta{display:block;margin:26px 0;padding:18px 20px;border-radius:14px;background:#1d4ed8;color:#fff!important;text-decoration:none;text-align:center;font-weight:800;font-size:1.15rem}.cta span{display:block;font-weight:600;font-size:.95rem;opacity:.9;margin-top:4px}</style>'
SRC=[('Ready.gov — Build a Kit','https://www.ready.gov/kit'),('CDC — Carbon Monoxide Poisoning','https://www.cdc.gov/carbon-monoxide/about/index.html'),('CDC — Heat and Your Health','https://www.cdc.gov/heat-health/about/index.html'),('American Red Cross — Winter Storm Safety','https://www.redcross.org/get-help/how-to-prepare-for-emergencies/types-of-emergencies/winter-storm.html'),('American Red Cross — Frozen Pipes','https://www.redcross.org/get-help/how-to-prepare-for-emergencies/types-of-emergencies/winter-storm/frozen-pipes.html'),('FoodSafety.gov — Food Safety During a Power Outage','https://www.foodsafety.gov/food-safety-charts/food-safety-during-power-outage')]
ESN={'Heating System Repair or Maintenance':'técnico de calefacción','Roof Repair or Maintenance':'techador','Plumbing Pipe Repair':'plomero','Electrical and Wiring Repair':'electricista','Central Air Conditioning Repair or Maintenance':'técnico de aire acondicionado','Plumbing Drain Repair':'plomero de drenaje','Tree Trimming and Removal':'servicio de árboles'}
ENN={'Heating System Repair or Maintenance':'heating technician','Roof Repair or Maintenance':'roofer','Plumbing Pipe Repair':'plumber','Electrical and Wiring Repair':'electrician','Central Air Conditioning Repair or Maintenance':'AC technician','Plumbing Drain Repair':'drain plumber','Tree Trimming and Removal':'tree service'}
def page(lang):
    es=lang=='es'; url=ES_URL if es else EN_URL
    T=dict(
      title='Hogar Listo: qué hacer en emergencias de la casa y cada temporada | TexContractor' if es else 'Home Ready: What to Do in Home Emergencies and Every Season | TexContractor',
      desc='42 respuestas cortas: fugas de gas, agua por el techo, tuberías congeladas, apagones, generadores, calor, tormentas, provisiones y a quién llamar.' if es else '42 short answers: gas smell, water through the ceiling, frozen pipes, power outages, generators, heat, storms, supplies and who to call.',
      h1='Hogar Listo: qué hacer cuando algo pasa en casa' if es else 'Home Ready: what to do when something happens at home',
      lead='Respuestas cortas y claras para emergencias de la casa, cada temporada y a quién llamar. Guárdala antes de necesitarla.' if es else 'Short, clear answers for home emergencies, every season and who to call. Save this page before you need it.',
      alert='¿Huele a gas, suena la alarma de monóxido de carbono, hay fuego o alguien está herido? Sal de la casa y llama al 911.' if es else 'Smell gas, CO alarm going off, fire or someone hurt? Get out of the house and call 911.',
      pro='Buscar' if es else 'Find a', cta='Publica lo que necesitas arreglar' if es else 'Post what needs fixing', ctas='Profesionales cerca de ti te escriben directo. Gratis.' if es else 'Local pros text you directly. Free.',
      src='Fuentes' if es else 'Sources', upd='Actualizado: noviembre de 2026. Información general, no reemplaza a los servicios de emergencia ni a un profesional.' if es else 'Updated: November 2026. General information; it does not replace emergency services or a licensed professional.')
    head=f'<!doctype html>\n<html lang="{lang}"><head>{head_tags}<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n<title>{html.escape(T["title"])}</title><meta name="description" content="{html.escape(T["desc"])}">\n<meta name="robots" content="index,follow"><link rel="canonical" href="{SITE}/{url}"><link rel="alternate" hreflang="en" href="{SITE}/{EN_URL}"><link rel="alternate" hreflang="es" href="{SITE}/{ES_URL}"><link rel="alternate" hreflang="x-default" href="{SITE}/{EN_URL}">\n'
    faq={"@context":"https://schema.org","@type":"FAQPage","inLanguage":lang,"mainEntity":[{"@type":"Question","name":(q[4] if es else q[2]),"acceptedAnswer":{"@type":"Answer","text":(q[5] if es else q[3])}} for q in QA]}
    head+='<script type="application/ld+json">'+json.dumps(faq,ensure_ascii=False).replace('<','\\u003c')+'</script>\n'+style+extra+'<link rel="icon" type="image/png" href="/texcontractor-icon-192.png"><link rel="stylesheet" href="/tc-brand.css?v=2"></head>\n'
    req='/requests.html?post=1&utm_source=home_ready'+('&lang=es' if es else '')
    b=f'<body class="tc-brand">{H_es if es else H_en}<main><h1>{html.escape(T["h1"])}</h1><p>{html.escape(T["lead"])}</p><p class="alert">{html.escape(T["alert"])}</p><nav class="toc">'
    b+=''.join(f'<a href="#{c[0]}">{html.escape(c[2] if es else c[1])}</a>' for c in CATS)+'</nav>'
    for i,c in enumerate(CATS):
        b+=f'<h2 class="cat" id="{c[0]}">{html.escape(c[2] if es else c[1])}</h2>'
        for q in [x for x in QA if x[1]==c[0]]:
            qq,aa=(q[4],q[5]) if es else (q[2],q[3])
            b+=f'<section class="qa" id="{q[0]}"><h3>{html.escape(qq)}</h3><p>{html.escape(aa)}</p>'
            if q[6]: b+=f'<a class="pro" href="/contractor.html?service={urllib.parse.quote_plus(q[6])}{"&amp;lang=es" if es else ""}">{('Buscar '+ESN.get(q[6],q[6])) if es else (('Find an ' if ENN.get(q[6],q[6])[0] in 'AEIOUaeiou' else 'Find a ')+ENN.get(q[6],q[6]))} →</a>'
            b+='</section>'
        if i in (0,3): b+=f'<a class="cta" href="{html.escape(req)}">{html.escape(T["cta"])} →<span>{html.escape(T["ctas"])}</span></a>'
    b+=f'<a class="cta" href="{html.escape(req)}">{html.escape(T["cta"])} →<span>{html.escape(T["ctas"])}</span></a>'
    b+=f'<h2>{T["src"]}</h2><ul class="src">'+''.join(f'<li><a href="{u}" rel="noopener" target="_blank">{html.escape(n)}</a></li>' for n,u in SRC)+f'</ul><p class="upd">{html.escape(T["upd"])}</p></main>{F_es if es else F_en}<script src="/tex-call.js?v=20261124wa" defer></script></body></html>\n'
    open(url,'w',encoding='utf-8').write(head+b); print(url,len(QA))
page('en'); page('es')
