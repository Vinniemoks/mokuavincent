/* Vincent Mokua: scroll choreography, the name that reacts and the contact form. */
(function () {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t * t * (3 - 2 * t);
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = () => innerWidth <= 820;
  if (still) root.classList.add('still');

  /* ================= Contact ================= */
  const form = $('#form'), note = $('#form-note'), MAIL = 'mokua.vinny@gmail.com', WA = '254724093238';
  const field = { name: $('#f-name'), email: $('#f-email'), message: $('#f-msg') };
  const about = () => $$('input[name=about]:checked', form).map(i => i.value).join(', ');
  function letter() {
    const a = about(), money = $('#f-budget').value.trim();
    return `${field.message.value.trim()}\n\n${a ? `I need: ${a}\n` : ''}${money ? `Rough budget: ${money}\n` : ''}From: ${field.name.value.trim()}, ${field.email.value.trim()}`;
  }
  function say(text, links) {
    note.textContent = text;
    (links || []).forEach(([t, h], i) => { note.append(i ? ' or ' : ' '); const a = document.createElement('a'); a.href = h; a.textContent = t; if (h.startsWith('https')) { a.target = '_blank'; a.rel = 'noopener'; } note.append(a); });
    if (links) note.append('. Your message is already filled in.');
  }
  const bad = {
    name: v => v ? '' : 'Add your name so I know who’s writing.',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Check your email address, so my reply reaches you.',
    message: v => v ? '' : 'Write a line or two about what you need.'
  };
  Object.entries(field).forEach(([k, el]) => el.addEventListener('input', () => { if (!bad[k](el.value.trim())) el.removeAttribute('aria-invalid'); }));
  form.addEventListener('submit', async e => {
    e.preventDefault();
    let first = null;
    Object.entries(field).forEach(([k, el]) => { const m = bad[k](el.value.trim()); if (m) { el.setAttribute('aria-invalid', 'true'); first = first || [el, m]; } else el.removeAttribute('aria-invalid'); });
    if (first) { say(first[1]); first[0].focus(); return; }
    const btn = $('button[type=submit]', form); btn.disabled = true; btn.textContent = 'Sending'; note.textContent = '';
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 15000);
    try {
      const data = Object.fromEntries(new FormData(form)); data.about = about() || 'Not said'; data.budget = data.budget.trim() || 'Not said';
      const r = await fetch(`https://formsubmit.co/ajax/${MAIL}`, {
        method: 'POST', signal: stop.signal,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data)
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || String(j.success) !== 'true') throw new Error(j.message || r.status);
      form.reset(); say('Sent. Your message is in my inbox and I’ll reply by email.');
    } catch (err) {
      console.warn('Form:', err.message);
      const s = encodeURIComponent('Message from your website'), b = encodeURIComponent(letter());
      say('That didn’t go through. Send it by', [['email', `mailto:${MAIL}?subject=${s}&body=${b}`], ['WhatsApp', `https://wa.me/${WA}?text=${b}`]]);
    } finally { clearTimeout(timer); btn.disabled = false; btn.textContent = 'Send message'; }
  });

  // The availability line names a month, so it must not outlive it
  const slots = $('#slots');
  if (Date.now() > Date.parse(slots.dataset.until + 'T23:59:59+03:00')) slots.textContent = 'Taking on new projects.';

  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '', away = -new Date().getTimezoneOffset() - 180; // minutes between here and Nairobi
  $('#book').href += '&body=' + encodeURIComponent(`Hi Vincent,\n\nThese times suit me${zone ? ` (${zone.replace(/_/g, ' ')} time)` : ''}:\n1. \n2. \n\nWhat I need: `);
  const hour = h => { const v = ((h * 60 + away) % 1440 + 1440) % 1440, H = Math.floor(v / 60), M = v % 60; return `${H % 12 || 12}${M ? ':' + String(M).padStart(2, '0') : ''} ${H < 12 ? 'am' : 'pm'}`; };
  const overlap = away ? ` I take calls from 8 am to 9 pm here, which is ${hour(8)} to ${hour(21)} where you are.` : '';
  const clock = $('#clock');
  function tickClock() {
    const now = new Date(), at = o => new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Nairobi', ...o }).format(now);
    const h = +at({ hour: '2-digit', hourCycle: 'h23' });
    clock.textContent = `It’s ${at({ hour: 'numeric', minute: '2-digit', hour12: true })} in Nairobi. ` + (h >= 8 && h < 21 ? 'Good time to call.' : 'It’s late here, so a message works better.') + overlap;
  }
  tickClock(); setInterval(tickClock, 20000);

  /* ================= The name ================= */
  const name = $('.name'), nameText = name.dataset.name;
  name.innerHTML = `<span class="sr" style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)">${nameText}</span>` +
    nameText.split(' ').map(w => `<span class="ln" aria-hidden="true">${[...w].map(c => `<span class="l">${c}</span>`).join('')}</span>`).join('<span class="sp" aria-hidden="true"> </span>');
  const lines = $$('.ln', name), letters = $$('.l', name);
  const L = letters.map(el => ({ el, w: 50, base: 100, cx: 0, cy: 0 }));
  function setW(o, w) { w = clamp(w, 50, 150); if (Math.abs(w - o.w) > .2) { o.w = w; o.el.style.fontStretch = w.toFixed(1) + '%'; } }
  function solve(els, target) { // find the stretch at which these letters fill the target width
    let lo = 50, hi = 150;
    for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; els.forEach(o => { o.el.style.fontStretch = m + '%'; }); const wd = els.reduce((s, o) => s + o.el.offsetWidth, 0); if (wd > target) hi = m; else lo = m; }
    els.forEach(o => { o.base = o.w = lo; });
  }
  function fitName() {
    const cs = getComputedStyle($('.hero')), room = $('.hero').clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    if (phone()) {
      name.style.fontSize = Math.min(room * .345, innerHeight * (innerHeight > 700 ? .17 : .14)) + 'px';
      lines.forEach(ln => solve(L.filter(o => ln.contains(o.el)), room * .985));
    } else {
      const fs = Math.min(room * .136, innerHeight * .3); name.style.fontSize = fs + 'px';
      solve(L, room - fs * .2);
    }
    L.forEach(o => { const r = o.el.getBoundingClientRect(); o.cx = r.left + r.width / 2; o.cy = r.top + r.height / 2 + scrollY; });
  }
  const mouse = { x: -9999, y: -9999, on: false };
  addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = true; }, { passive: true });
  document.addEventListener('pointerleave', () => { mouse.on = false; mouse.x = mouse.y = -9999; });
  addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') { mouse.on = false; mouse.x = mouse.y = -9999; } }, { passive: true });

  let ripple = .8;
  function animateName(t, s) {
    const vh = innerHeight; if (s > vh * 1.1) return;
    const out = clamp(s / (vh * .85)), groups = phone() ? lines.map(ln => L.filter(o => ln.contains(o.el))) : [L];
    groups.forEach(g => {
      const near = g.map((o, i) => {
        let v = 0;
        if (mouse.on) { const dx = (mouse.x - o.cx) / (innerWidth * .11), dy = (mouse.y + s - o.cy) / (vh * .3); v = Math.exp(-(dx * dx + dy * dy)); }
        const wave = (t - .5) * 7 - i; // one ripple on arrival
        return Math.max(v, ripple * Math.exp(-(wave * wave) / 3.2));
      });
      const mean = near.reduce((a, b) => a + b, 0) / g.length;
      g.forEach((o, i) => {
        const open = ease(clamp((t - .1 - i * .045) / .8));
        const target = lerp(50, o.base + (near[i] - mean) * 95, open) - out * 60 * (1 - i / g.length * .6);
        setW(o, lerp(o.w, target, open < 1 ? 1 : .16));
      });
    });
    name.style.transform = out ? `translateY(${(-out * vh * .06).toFixed(1)}px)` : '';
  }

  /* ================= Graphics ================= */
  const lab = window.Lab && window.Lab();
  let lit = !!lab;
  if (lab) {
    root.classList.add('gl');
    // If the graphics chip drops the canvases, carry on with flat colour
    ['dye', 'solid'].forEach(id => document.getElementById(id).addEventListener('webglcontextlost', () => { lit = false; root.classList.remove('gl'); }));
  }
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const C = { blue: rgb('#4794F4'), green: rgb('#4DBA8B'), violet: rgb('#B39AEE'), clear: rgb('#F1F4F6') };
  // What goes in the flask: HTML is water, then CSS, JavaScript and the server settle on top of it
  const LAYERS = { cols: ['#CFE6FF', '#1550D8', '#0E9A66', '#6A32D0'].map(rgb), codeC: ['#14121A', '#FFFFFF', '#FFFFFF', '#FFFFFF'].map(rgb), tint: [.16, 2.6, 2.6, 2.6] };
  function filled(n) { // n layers poured on top of the HTML, as heights inside the flask
    const lv = [lab.LV[0], lab.LV[1]]; for (let i = 1; i < 4; i++) lv.push(lv[i] + (lab.LV[i + 1] - lab.LV[i]) * clamp(n - i + 1)); return lv;
  }
  function flaskSpot() { // stand it between the header and the name
    const nt = topOf(name), fs = parseFloat(name.style.fontSize) || 100, lede = $('.open');
    if (phone()) { const a = topOf(lede) + lede.offsetHeight + 6, b = nt + fs * .1, px = Math.min((b - a) / 1.98, innerWidth * .33); return { x: innerWidth - Math.max(px * .86, innerWidth * .27), y: (a + b) / 2 + px * .03, px }; }
    const a = $('.bar').offsetHeight + 12, b = nt + fs * .2, px = Math.min((b - a) / 1.98, innerWidth * .2); return { x: innerWidth * .605, y: b - px * .96, px };
  }
  const topOf = el => el.getBoundingClientRect().top + scrollY;

  if (still) { // no movement: the name, and one still picture of the full flask
    $('.mix').remove(); if (lab) $('.hero').prepend($('#solid')); // in front of the hero's flat colour, behind its words
    const draw = () => {
      fitName(); if (!lit) return; lab.size(); let tries = 0;
      (function go() {
        lab.drawDye(C.blue, C.blue, 1, [.5, .5], 1);
        const ready = lab.has('flask'); // asking is what starts the build, so ask first
        if (!(lab.begin(performance.now()) && ready)) { if (tries++ < 300) requestAnimationFrame(go); return; }
        const f = flaskSpot(); lab.flask({ ...LAYERS, x: f.x, y: f.y, px: f.px, alpha: 1, t: 3, lv: filled(3), top: lab.LV[4], stir: 0, rip: 0, fizz: 0, pour: [0, 0, 0], up: [0, 0], yaw: .3, roll: 0, tilt: .15, code: 1 });
      })();
    };
    document.fonts.load('800 100px Anybody').then(draw, draw); addEventListener('resize', draw); return;
  }

  /* ================= Colour and object choreography ================= */
  const STATES = [
    { c: 'clear', text: 'HTML in. Just the structure.', btn: 'Add CSS' },
    { c: 'blue', text: 'CSS in. Now it has colour.', btn: 'Add JavaScript' },
    { c: 'green', text: 'JavaScript in. Now it moves.', btn: 'Add a server' },
    { c: 'violet', text: 'Full stack. Now it can answer you.', btn: 'Start again' }
  ];
  // t0: when the last pour began. n: how many layers were in the flask at that moment
  const hero = { from: 0, to: 0, t0: -9, n: 0, lag: .42 };
  const amount = t => { const p = clamp((t - hero.t0 - (hero.to ? hero.lag : 0)) / (hero.to ? 1.5 : 1.1)); return lerp(hero.n, hero.to, ease(p)); };

  const prints = $$('.dev').map(el => ({ el, full: $('.full', el), v: -1 }));
  let colours = [], shapes = [], m = {}, vh = innerHeight;
  const secs = { intro: $('.intro'), me: $('.me'), story: $('.story'), fly: $('.fly'), lanes: $('.lanes'), notes: $('.notes'), kit: $('.services'), rec: $('.record'), proc: $('.process'), con: $('.contact') };

  function measure() {
    vh = innerHeight;
    for (const k in secs) m[k] = { top: topOf(secs[k]), h: secs[k].offsetHeight };
    m.max = root.scrollHeight - vh;
    prints.forEach(p => { p.top = topOf(p.el); p.h = p.el.offsetHeight; p.v = -1; });
    const P = phone(), st = m.story, step = (st.h - vh) / 6, u = P ? innerWidth : vh;
    // y: scroll position at which the change is complete, l: how long it takes to get there
    colours = [
      { y: 0, l: 1, c: C.blue, o: [.7, .4] },
      { y: m.intro.top + vh * .1, l: vh * .85, c: C.clear, o: [.5, 1.05] },
      { y: m.kit.top - vh * .15, l: vh * .75, c: C.green, o: [.1, 1] },
      { y: m.me.top - vh * .1, l: vh * .75, c: C.clear, o: [.5, 1] },
      { y: st.top + vh * .05, l: vh * .8, c: C.blue, o: [.8, .6] },
      { y: st.top + step * 2.15, l: step * .75, c: C.green, o: [.75, .5] },
      { y: st.top + step * 4.15, l: step * .75, c: C.violet, o: [.75, .5] },
      { y: m.proc.top - vh * .2, l: vh * .7, c: C.clear, o: [.9, 1] },
      { y: Math.min(m.con.top - vh * .2, m.max - 40), l: vh * .7, c: C.blue, o: [.3, 1] }
    ];
    const R = P ? { x: .5, y: .255, s: .285 } : { x: .81, y: .53, s: Math.min(.335, innerWidth * .172 / vh) };
    const f = flaskSpot(); m.fx = f.x / innerWidth; m.fy = f.y / vh;
    shapes = [
      { y: 0, l: 1, k: 'flask', x: m.fx, y0: m.fy, s: f.px / u, al: 1 },
      { y: m.intro.top + vh * .15, l: vh * .85, k: 'halo', x: .5, y0: .52, s: P ? (innerWidth > 600 ? .56 : .9) : .44, al: 1 },
      { y: m.fly.top, l: vh * .8, k: 'dust', x: .5, y0: .5, s: P ? .9 : .5, al: .8 },
      { y: m.lanes.top, l: vh * .5, k: 'dust', x: .5, y0: .5, s: P ? .9 : .5, al: 0 },
      { y: m.kit.top - vh * .3, l: vh * .6, k: 'dust', x: .5, y0: .5, s: P ? .9 : .5, al: .55 },
      { y: m.me.top - vh * .3, l: vh * .5, k: 'dust', x: .5, y0: .5, s: P ? .9 : .5, al: 0 },
      ...['coins', 'molecule', 'nib', 'book', 'scale', 'browser'].map((k, i) => ({ y: st.top + step * i + (i ? step * .12 : 0), l: i ? step * .5 : vh * .8, k, x: R.x, y0: R.y, s: R.s * (k === 'browser' && !P ? .8 : .92), al: 1 })),
      { y: m.rec.top - vh * .1, l: vh * .75, k: 'dust', x: .5, y0: .5, s: P ? .9 : .5, al: .6 },
      { y: m.rec.top + vh * .4, l: vh * .45, k: 'dust', x: .5, y0: .5, s: P ? .9 : .5, al: 0 },
      { y: Math.min(m.con.top - vh * .05, m.max - 20), l: vh * .7, k: 'handset', x: .85, y0: .3, s: .15, al: P ? 0 : 1, scroll: true }
    ];
    shapes.forEach(k => { k.px = k.s * u; });
    const row = $('.lane-row'), closed = P ? 54 : 84, gap = P ? 6 : 8;
    m.open = (P ? row.clientHeight : row.clientWidth) - 3 * (closed + gap); m.closed = closed;
    row.style.setProperty('--open', m.open + 'px');
  }
  // Which two keys are we between, and how far along
  function between(list, s) {
    let i = 0; while (i + 1 < list.length && s > list[i + 1].y - list[i + 1].l) i++;
    return [list[Math.max(0, i - 1)], list[i], i ? clamp((s - (list[i].y - list[i].l)) / list[i].l) : 1, i];
  }

  /* ---------- The reaction: HTML, CSS, JavaScript, server ---------- */
  const mBtn = $('#mix'), mTxt = $('#mix-state'), heroEl = $('.hero');
  let nameT0 = performance.now() / 1000, touched = false;
  async function askServer() { // a real round trip to the machine this page came from
    const a = performance.now(), stop = new AbortController(), timer = setTimeout(() => stop.abort(), 1500);
    try { const r = await fetch(`assets/img/icon.svg?hello=${Date.now()}`, { method: 'HEAD', cache: 'no-store', signal: stop.signal }); if (r.ok) return Math.max(1, Math.round(performance.now() - a)); } catch (e) { /* offline: say nothing about speed */ } finally { clearTimeout(timer); }
    return 0;
  }
  function pour() {
    const t = performance.now() / 1000;
    hero.n = amount(t); hero.from = hero.to; hero.to = (hero.to + 1) % STATES.length; hero.t0 = t;
    const st = STATES[hero.to], now = hero.to; mBtn.textContent = st.btn;
    if (hero.to === 3) askServer().then(ms => { if (hero.to === now) mTxt.textContent = ms ? `Full stack. The server answered in ${ms} ms.` : st.text; });
    else mTxt.textContent = st.text;
    if (!hero.to) heroEl.classList.add('raw'); // without CSS, this is what HTML looks like
    else if (heroEl.classList.contains('raw')) setTimeout(() => { heroEl.classList.remove('raw'); ripple = .8; nameT0 = performance.now() / 1000; }, hero.lag * 1000);
    if (hero.to === 2) setTimeout(() => { ripple = phone() ? .3 : .45; nameT0 = performance.now() / 1000 - .9; }, hero.lag * 1000 + 250); // JavaScript sends a ripple through the name
  }
  mBtn.addEventListener('click', () => { touched = true; pour(); });

  /* ---------- Words that fill in ---------- */
  const words = [];
  $$('[data-words]').forEach(p => {
    const walk = n => { [...n.childNodes].forEach(c => { if (c.nodeType === 3) { const f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(w => { if (/\S/.test(w)) { const s = document.createElement('span'); s.className = 'w'; s.textContent = w; words.push(s); f.append(s); } else f.append(w); }); c.replaceWith(f); } else walk(c); }); };
    walk(p);
  });

  /* ---------- Portraits that fill with colour ---------- */
  function fill(p, s) {
    const v = ease(clamp((s + vh * .82 - p.top) / Math.min(vh * .8, p.h * 1.1)));
    if (v === p.v) return; p.v = v;
    if (v === 1) { p.full.style.clipPath = 'none'; return; }
    const pts = ['100% 100%', '0% 100%'], amp = 3.4 * Math.sin(v * Math.PI);
    for (let i = 0; i <= 20; i++) pts.push(`${i * 5}% ${(100 - v * 100 + amp * Math.sin(i * .62 + v * 11)).toFixed(2)}%`);
    p.full.style.clipPath = `polygon(${pts.join(',')})`;
  }

  /* ---------- Story rooms ---------- */
  const rooms = $$('.rooms li'); let room = -1;
  rooms.forEach((li, i) => $('button', li).addEventListener('click', () => {
    const step = (m.story.h - vh) / 6; scrollTo({ top: m.story.top + step * (i + .5), behavior: 'smooth' });
  }));

  /* ---------- Lanes ---------- */
  const lanes = $$('.lane').map(el => ({ el, imgs: $$('.shots img', el), phone: $('.phone', el), a: -1 }));
  lanes.forEach((ln, i) => $('.lane-tab', ln.el).addEventListener('click', () => {
    const span = m.lanes.h - vh; scrollTo({ top: m.lanes.top + span * ((i + .4) / 4), behavior: 'smooth' });
  }));

  const flyers = $$('.fly-stage img').map((el, i) => {
    const x = [-29, 25, 15, -30, 33, 7, -13, 32, 26, -23][i]; return { el, x, y: (i % 2 ? 1 : -1) * (27 + (i * 7) % 5), at: i / 10, r: (i % 2 ? 1 : -1) * (2 + i % 4) };
  });
  const cards = $$('.card'), call = $('.contact h2 .wide');
  const scatter = $$('.el').map((el, i) => ({ el, x: (Math.sin(i * 12.9) * 43758.5 % 1) * 70, y: 40 + Math.abs(Math.sin(i * 7.7)) * 70, r: Math.sin(i * 3.3) * 50, d: (i * .37) % 1 }));
  const jobs = $$('.jobs h3'), run = $('.run'), tube = $('.tube'), steps = $$('.steps h3'), level = $('#level'), theme = $('meta[name=theme-color]'), bar = $('.bar');
  const on = (k, pad = 1) => sm > m[k].top - vh * pad && sm < m[k].top + m[k].h + vh * .2;

  /* ================= Every frame ================= */
  let sm = scrollY, last = -1, yaw = 0, tilt = 0, hex = '', count = 0, stirred = performance.now(), px0 = 0, slosh = [0, 0], push = 0;
  const born = performance.now() / 1000;

  function dom(s) {
    if (on('intro')) {
      const p = clamp((s - m.intro.top + vh * .12) / (m.intro.h - vh * 1.05)) * (words.length + 6);
      words.forEach((w, i) => { w.style.opacity = lerp(.2, 1, clamp((p - i) / 5)).toFixed(3); });
    }
    if (on('me')) prints.forEach(p => fill(p, s));
    if (on('story')) {
      const r = clamp(Math.floor((s - m.story.top) / ((m.story.h - vh) / 6)), 0, 5);
      if (r !== room) { room = r; rooms.forEach((li, i) => { li.classList.toggle('on', i === r); $('button', li).setAttribute('aria-expanded', i === r); }); }
    }
    if (on('fly')) {
      const p = (s - m.fly.top + vh * .4) / (m.fly.h - vh * .6);
      flyers.forEach(f => {
        const q = p * 1.85 - f.at * .95;
        const vis = q > 0 && q < 1; f.el.style.visibility = vis ? 'visible' : 'hidden';
        if (vis) { f.el.style.opacity = clamp(q / .16).toFixed(3); f.el.style.zIndex = Math.round(q * 100); f.el.style.transform = `translate3d(${(f.x * (.5 + q * 1.1)).toFixed(2)}vw,${(f.y * (.74 + q * q * 1.15)).toFixed(2)}vh,0) scale(${(.2 + q * q * 1.15 + q * .1).toFixed(3)}) rotate(${(f.r * (1 - q * .5)).toFixed(2)}deg)`; }
      });
    }
    if (on('lanes')) {
      const p = clamp((s - m.lanes.top) / (m.lanes.h - vh)) * 4, P = phone();
      let sum = 0;
      lanes.forEach((ln, i) => { // hold each lane, then hand its space to the next one
        const inn = i ? ease(clamp((p - i + .16) / .32)) : 1, outt = i < 3 ? ease(clamp((p - i - .84) / .32)) : 0;
        ln.v = inn - outt; sum += ln.v;
      });
      lanes.forEach((ln, i) => {
        const v = ln.v / sum;
        if (Math.abs(v - ln.a) > .0005) { ln.a = v; ln.el.style[P ? 'height' : 'width'] = (m.closed + (m.open - m.closed) * v).toFixed(1) + 'px'; ln.el.classList.toggle('on', v > .06); }
        if (v > .01) {
          const q = clamp((p - i + .02) / .96) * 3;
          ln.imgs.forEach((im, k) => { if (k) im.style.clipPath = `inset(${(100 - ease(clamp((q - k + .22) / .44)) * 100).toFixed(2)}% 0 0 0)`; });
          if (!P) ln.phone.style.transform = `translateY(${((1 - ease(clamp((q - .15) / .8))) * 125).toFixed(2)}%)`;
        }
      });
    }
    if (on('notes')) {
      const p = clamp((s - m.notes.top) / (m.notes.h - vh)) * 2.9;
      cards.forEach((c, i) => {
        const go = i < 2 ? ease(clamp((p - i - .5) / .62)) : 0, rest = Math.min(clamp(i - p + .38, 0, 2), i), side = i % 2 ? 1 : -1;
        c.style.transform = go > 0 ? `translate(${(-go * 150).toFixed(1)}%,${(-go * 46).toFixed(1)}%) rotate(${(-go * 34).toFixed(1)}deg)` : `rotate(${(rest * 3 * side).toFixed(2)}deg) translate(${(rest * 14 * side).toFixed(1)}px,${(rest * 10).toFixed(1)}px)`;
        c.style.visibility = go >= 1 ? 'hidden' : 'visible';
      });
    }
    if (on('kit')) {
      const p = clamp((s - m.kit.top + vh * .72) / (vh * .7));
      scatter.forEach(t => { const q = 1 - ease(clamp(p * 1.6 - t.d * .6)); t.el.style.transform = q > .001 ? `translate(${(t.x * q).toFixed(1)}vw,${(t.y * q).toFixed(1)}vh) rotate(${(t.r * q).toFixed(1)}deg)` : ''; });
    }
    if (on('rec')) jobs.forEach(j => { const t = clamp((vh * .98 - j.getBoundingClientRect().top) / (vh * .5)); j.style.fontStretch = lerp(52, 92, ease(t)).toFixed(1) + '%'; });
    if (on('proc')) {
      const r = run.getBoundingClientRect(), p = clamp((vh * .85 - r.top) / (r.height + vh * .25));
      tube.style.setProperty('--p', p.toFixed(4));
      steps.forEach((h, i) => { h.style.fontStretch = lerp(56, 104, ease(clamp((p * 4 - i) / .9))).toFixed(1) + '%'; });
    }
    if (on('con')) call.style.fontStretch = lerp(50, phone() ? 118 : 138, ease(clamp((s - m.con.top + vh * .75) / (vh * .7)))).toFixed(1) + '%';
  }

  const POSE = { // yaw, tilt, roll
    coins: [-.32, .34, 0], molecule: [0, .18, 0], nib: [.12, .1, 0], book: [-.22, .1, 0], scale: [-.2, .07, 0], browser: [-.42, .2, 0], handset: [.3, .3, -.62]
  };
  const isDrop = k => k === 'halo' || k === 'dust', mode = k => (k === 'dust' ? 1 : 0);

  function scene(t, now, vx) {
    const [sa, sb, sp] = between(shapes, sm), e = ease(sp), w = innerWidth, h = innerHeight;
    if (!lab.begin(now)) return;
    const mx = mouse.on ? mouse.x / w - .5 : 0, my = mouse.on ? mouse.y / h - .5 : 0;
    yaw = lerp(yaw, mx, .06); tilt = lerp(tilt, my, .06);
    const x = lerp(sa.x, sb.x, e) * w, y = lerp(sa.y0, sb.y0, e) * h - (sb.scroll ? sm - m.con.top : 0), px = lerp(sa.px, sb.px, e);
    const drops = (k, k2, alpha, gather, tx, ty, X = x, Y = y, P = px) => alpha > .01 && lab.beads({ x: X, y: Y, px: P, mode: lerp(mode(k), mode(k2), e), alpha, t, gather, tx, ty, mx: mouse.x, my: mouse.y, drift: (sm - sb.y) * .35, tint: LAYERS.cols[1] });
    const thing = (k, size, melt, open = 1, alpha = 1) => { const q = POSE[k]; lab.solid(k, { x, y, px: size, alpha, t, melt, open, yaw: q[0] + yaw * .7 + Math.sin(t * .5) * .1 + (k === 'molecule' ? t * .35 : 0) + melt * 1.1, tilt: q[1] + tilt * .3 + Math.sin(t * .37) * .03, roll: q[2] + (k === 'handset' ? Math.sin(t * 38) * .035 * Math.max(0, Math.sin(t * 1.7) - .45) : 0) }); };

    if (sa.k === 'flask') {
      const n = amount(t), lv = filled(n), age = t - hero.t0, adding = hero.to > 0 && age < 6, gone = sb.k === 'flask' ? 0 : e;
      // The liquid leans against whatever moves the glass, then settles
      push = lerp(push, vx * 3.2, .3); slosh[1] += (-slosh[0] * 70 - slosh[1] * 3.4) * .0166 - push * .55; slosh[0] = clamp(slosh[0] + slosh[1] * .0166, -.22, .22);
      const f = age - .02, front = 3.3 - 15 * f * f, tail = 3.3 - 15 * Math.max(0, f - 1.35) ** 2, top = lv[4], flows = adding && f > 0 && tail > top;
      const FX = shapes[0].x * w, FY = shapes[0].y0 * h - sm * .92, FP = shapes[0].px, roll = -gone * 1.35, stir = adding ? .13 * clamp((age - .4) / .3) * Math.pow(1 - clamp((age - .6) / 3), 2) : 0;
      if (FY > -FP * 1.7) lab.flask({
        ...LAYERS, x: FX, y: FY, px: FP, alpha: ease(clamp((t - shown) / .7)), t, lv, top, stir,
        rip: adding ? clamp((age - .4) / .2) * Math.pow(1 - clamp((age - 1.4) / 2.2), 2) : Math.min(1, Math.abs(slosh[1]) * .5),
        fizz: ease(clamp(n - 1.1)) * (hero.to ? 1 : 1 - clamp(age)), pour: flows ? [Math.max(tail, top), Math.max(front, top - .05), .036] : [0, 0, 0], pourI: hero.to,
        up: [slosh[0], slosh[0] * .3], yaw: .32 + yaw * .5 + Math.sin(t * .4) * .05, roll, tilt: .15 + tilt * .12, code: 1
      });
      if (gone > 0) drops('halo', 'halo', gone, 1 - gone, FX - Math.sin(roll) * FP, FY - Math.cos(roll) * FP);
      else if (!lab.has('flask')) shown = t;
    } else if (isDrop(sa.k) && isDrop(sb.k)) drops(sa.k, sb.k, lerp(sa.al, sb.al, e), 0, 0, 0);
    else if (isDrop(sa.k)) {
      drops(sa.k, sa.k, sa.al, clamp(sp * 1.8), x, y); const q = clamp((sp - .42) / .58);
      thing(sb.k, sb.px * ease(clamp((sp - .12) / .4)), 1 - ease(q), ease(clamp(q * 1.6 - .6)), sb.al);
    } else if (isDrop(sb.k)) {
      thing(sa.k, px * (1 - ease(clamp((sp - .4) / .45))), ease(clamp(sp / .45)), 1, sa.al); drops(sb.k, sb.k, sb.al * clamp(sp * 3 - 1), 1 - clamp((sp - .35) / .65), x, y);
    } else if (sp < .5) thing(sa.k, px, ease(sp * 2)); else { const q = sp * 2 - 1; thing(sb.k, px, 1 - ease(q), ease(clamp(q * 1.7 - .7))); }
  }
  let shown = performance.now() / 1000;

  function frame(now) {
    const t = now / 1000, age = t - born;
    sm = Math.abs(scrollY - sm) < .3 ? scrollY : lerp(sm, scrollY, .15);
    if (sm !== last) dom(sm);
    animateName(t - nameT0, sm);
    if (!touched && !hero.to && age > .9 && (!lit || lab.has('flask') || age > 3)) pour(); // the first pour happens by itself

    // Colour
    const zt = clamp((t - hero.t0 - (hero.to ? hero.lag : 0)) / 1.7);
    let [ca, cb, cp, ci] = between(colours, sm), A = ca.c, B = cb.c, org = cb.o;
    const hc = C[STATES[hero.to].c];
    if (ci === 0) { A = C[STATES[hero.from].c]; B = hc; cp = ease(zt); org = [m.fx, m.fy]; }
    else if (ci === 1) A = hc;
    if (lit) lab.drawDye(A, B, cp, org, t);
    const near = cp > .5 ? B : A, h = near.join();
    if (h !== hex) { hex = h; const css = `rgb(${near.map(v => Math.round(v * 255)).join()})`; theme.content = css; document.body.style.backgroundColor = css; root.style.setProperty('--now', css); }

    // Objects. When nobody is moving anything, half the frames are enough
    if (sm !== last || mouse.x !== px0 || t - hero.t0 < 4) stirred = now;
    const vx = mouse.on && px0 > -999 ? clamp((mouse.x - px0) / innerWidth, -.05, .05) : 0; px0 = mouse.x;
    count++;
    if (lit) lab.pace(now);
    if (lit && (now - stirred < 2500 || count & 1)) scene(t, now, vx);
    if (sm !== last) bar.classList.toggle('solid', (sm > m.intro.top + vh * .1 && sm < m.lanes.top) || (sm > m.kit.top - 90 && sm < m.story.top - vh * .75) || sm > m.rec.top - vh + 10);
    if (sm !== last) level.style.transform = `translateY(${lerp(24, 7, clamp(sm / m.max)).toFixed(2)}px)`;
    last = sm;
    requestAnimationFrame(frame);
  }

  let tm; const again = () => { // measure the page as designed, even while the top is stripped back to plain HTML
    const raw = heroEl.classList.contains('raw'); heroEl.classList.remove('raw');
    if (lab) lab.size(); fitName(); measure(); last = -1; if (raw) heroEl.classList.add('raw');
  };
  let ww = innerWidth, hh = innerHeight;
  addEventListener('resize', () => { // ignore the small jumps a phone's address bar makes
    if (innerWidth === ww && Math.abs(innerHeight - hh) < 140) return; ww = innerWidth; hh = innerHeight; clearTimeout(tm); tm = setTimeout(again, 120);
  });
  $('.stack').addEventListener('toggle', again); // opening the list moves everything below it
  addEventListener('load', () => {
    again();
    if (lab) { const im = new Image(); im.onload = () => { if (lit) lab.shot(im); }; im.src = 'assets/img/royal-1-s.webp'; } // the laptop shows a real site
  });
  document.fonts.load('800 100px Anybody').catch(() => {}).then(() => { again(); requestAnimationFrame(frame); });
})();
