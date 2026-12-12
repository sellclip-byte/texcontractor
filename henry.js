/* ProsRing voice helper (Henry): recorded answers, no API */
(function(){
  var css = '#henry{position:fixed;z-index:60;width:56px;height:56px;border-radius:50%;padding:0;border:3px solid #fff;cursor:pointer;background:#ddd url(/henry/henry.jpg) center/cover;box-shadow:0 4px 14px rgba(0,0,0,.25);-webkit-tap-highlight-color:transparent;visibility:hidden}'
   + '#henry:active{transform:scale(.94)}'
   + '#henry::before,#henry::after{content:"";position:absolute;inset:-3px;border-radius:50%;pointer-events:none;opacity:0}'
   + '#henry .hm{position:absolute;right:-4px;bottom:-4px;width:20px;height:20px;border-radius:50%;background:#111;border:2px solid #fff;display:grid;place-items:center}'
   + '#henry .hm svg{width:10px;height:10px;fill:#fff}'
   + '#henry.speak::before,#henry.speak::after{border:3px solid #c9a26b;animation:hring 1.3s ease-out infinite;opacity:1}'
   + '#henry.speak::after{animation-delay:.65s}#henry.speak{animation:htalk .45s ease-in-out infinite alternate}'
   + '@keyframes hring{from{transform:scale(1);opacity:.9}to{transform:scale(1.7);opacity:0}}'
   + '@keyframes htalk{from{transform:scale(1)}to{transform:scale(1.06)}}'
   + '#henry.listen{border-color:#22c55e;box-shadow:0 0 0 6px rgba(34,197,94,.3),0 4px 14px rgba(0,0,0,.25)}#henry.listen .hm{background:#22c55e}'
   + '@media (min-width:900px){#henry{width:52px;height:52px}}@media (max-width:380px){#henry{width:46px;height:46px}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var btn = document.createElement('button'); btn.id = 'henry'; btn.type = 'button';
  btn.setAttribute('aria-label', 'Talk to the ProsRing assistant');
  btn.innerHTML = '<span class="hm"><svg viewBox="0 0 24 24"><path d="M12 15a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v7a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V22h2v-3.1A7 7 0 0 0 19 12h-2z"/></svg></span>';
  document.body.appendChild(btn);

  // where it sits: phone = right side, between "ProsRing" and the stars; desktop = next to the top logo
  function vis(el){ if (!el) return null; var r = el.getBoundingClientRect(); return (r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight) ? r : null; }
  function place(){
    var size = btn.offsetWidth || 56, top, left;
    var t = vis(document.querySelector('#s-issue .pg-title')), sub = vis(document.querySelector('#s-issue .pg-sub'));
    var core = document.getElementById('core'), cr = core && core.getBoundingClientRect();
    if (t && sub && cr && innerWidth < 900) {
      top = (t.top + sub.bottom) / 2 - size / 2;
      left = cr.right - size - (innerWidth < 380 ? 8 : 16);
    } else if (innerWidth < 900) {
      btn.style.visibility = 'hidden'; if (!audio.paused) { audio.pause(); setState(''); } stopListen(); return;
    } else {
      var b = vis(document.querySelector('header.top .brand'));
      if (!b) { btn.style.visibility = 'hidden'; return; }
      top = b.top + b.height / 2 - size / 2; left = b.right + 12;
    }
    btn.style.top = Math.round(top) + 'px'; btn.style.left = Math.round(left) + 'px'; btn.style.visibility = 'visible';
  }
  place(); addEventListener('resize', place); addEventListener('scroll', place, true); setInterval(place, 700);
  var audio = new Audio(); audio.preload = 'auto';
  var started = false, listening = false, rec = null;
  var IDS = ['hello','pro','customer','what','where','free','contact','company','price','outscope','misheard','dowork','license','urgent'];
  var warmed = false;
  function warm(){ if (warmed) return; warmed = true; IDS.forEach(function(id){ var a = new Audio(); a.preload = 'auto'; a.src = '/henry/a/' + id + '.mp3?v=3'; }); }

  function setState(s){ btn.classList.remove('speak','listen'); if (s) btn.classList.add(s); }

  function play(id, then){
    stopListen();
    audio.src = '/henry/a/' + id + '.mp3?v=3';
    audio.onended = function(){ setState(''); if (then) then(); };
    audio.onerror = function(){ setState(''); };
    setState('speak');
    var p = audio.play(); if (p && p.catch) p.catch(function(){ setState(''); });
  }

  // question -> answer id (order matters)
  var RULES = [
    ['outscope',/\b(owner|ceo|founder|boss|your name|how old|married|weather|joke)\b/],
    ['urgent',  /\b(today|tonight|right now|now|urgent|urgently|emergency|asap|hurry|right away|immediately)\b/],
    ['license', /\b(licen[sc]\w*|insured|insurance|certified|bonded)\b/],
    ['dowork',  /\b(what do you (guys )?do|do you (guys )?(do|fix|repair|install|come|send)|do the work|your own (techs?|technicians?|workers?))\b/],
    ['free',    /\b(free|fees?|subscription|do i (have to )?pay|charge me)\b/],
    ['price',   /\b(price|prices|pricing|cost|costs|how much|charge|expensive|cheap|estimate|quote|rate|rates)\b/],
    ['pro',     /\b(join|joining|sign ?up|register|i'?m a (pro|technician|tech|contractor|plumber|electrician|handyman|roofer|mechanic)|i am a (pro|technician|tech|contractor|plumber|electrician|handyman|roofer|mechanic)|get (more )?(customers|jobs|clients|leads|work)|my business|list (me|my))\b/],
    ['company', /\b(compan(y|ies)|stars?|rated|ratings?|reviews?|independent)\b/],
    ['contact', /\b(contact|call|text|reach|talk to|phone|message)\b/],
    ['where',   /\b(where|located|location|states?|texas|cities|city|area|areas|cover|near me|country|are you in|do you work in)\b/],
    ['what',    /\b(what is (this|it|prosring|pros ring)|what'?s (this|prosring)|who are you|about you|prosring|pros ring|what are you)\b/],
    ['customer',/\b(need|looking|find|homeowner|customer|hire|repair|fix|broken|leak\w*|plumb\w*|electric\w*|a ?c|air condition\w*|heat\w*|roof\w*|garage|appliance|pest|paint\w*|clean\w*|mechanic|mower|lawn|tree|handyman|technician|tech|pro|contractor|service)\b/]
  ];
  function answerFor(t){
    t = ' ' + t.toLowerCase().replace(/[^a-z0-9' ]/g,' ') + ' ';
    for (var i = 0; i < RULES.length; i++) if (RULES[i][1].test(t)) return RULES[i][0];
    return 'outscope';
  }

  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  function stopListen(){ if (rec && listening) { try { rec.abort(); } catch(e){} } listening = false; }
  function listen(){
    if (!SR) { play('customer'); return; }          // no mic support: explain how to find a pro
    rec = new SR(); rec.lang = 'en-US'; rec.interimResults = false; rec.maxAlternatives = 1;
    var got = false;
    rec.onresult = function(e){
      got = true; listening = false;
      var r = e.results[0][0], t = (r.transcript || '').trim();
      if (!t || (r.confidence && r.confidence < 0.35)) { play('misheard', listen); return; }
      play(answerFor(t));
    };
    rec.onerror = function(e){
      listening = false; setState('');
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed' || e.error === 'audio-capture') { got = true; play('customer'); }
    };
    rec.onend = function(){ if (listening && !got) { listening = false; setState(''); } };
    try { rec.start(); listening = true; setState('listen'); } catch(e) { play('customer'); }
  }

  btn.addEventListener('click', function(){
    warm();
    if (!audio.paused) { audio.pause(); setState(''); return; }   // tap while talking = stop
    if (listening) { stopListen(); setState(''); return; }        // tap while listening = cancel
    if (!started) { started = true; play('hello', listen); return; }
    listen();
  });
  window.__henryMatch = answerFor;
})();
