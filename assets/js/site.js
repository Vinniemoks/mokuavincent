/* Vincent Mokua: scroll choreography, the name that reacts, the toolkit and the contact form. */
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

  /* ================= Toolkit ================= */
  const tiles = $$('.el');
  $$('.pick button').forEach(b => b.addEventListener('click', () => {
    $$('.pick button').forEach(x => x.setAttribute('aria-pressed', x === b));
    const f = b.dataset.f;
    tiles.forEach(t => { const on = t.dataset.f.split(' ').includes(f); t.classList.toggle('hit', f !== 'all' && on); t.classList.toggle('dim', f !== 'all' && !on); });
  }));

  /* ================= Contact ================= */
  const form = $('#form'), note = $('#form-note'), MAIL = 'mokua.vinny@gmail.com', WA = '254724093238';
  const field = { name: $('#f-name'), email: $('#f-email'), message: $('#f-msg') };
  const about = () => $$('input[name=about]:checked', form).map(i => i.value).join(', ');
  function letter() {
    const a = about();
    return `${field.message.value.trim()}\n\n${a ? `About: ${a}\n` : ''}From: ${field.name.value.trim()}, ${field.email.value.trim()}`;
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
      const data = Object.fromEntries(new FormData(form)); data.about = about() || 'Not said';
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

  const clock = $('#clock');
  function tickClock() {
    const now = new Date(), at = o => new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Nairobi', ...o }).format(now);
    const h = +at({ hour: '2-digit', hourCycle: 'h23' });
    clock.textContent = `It’s ${at({ hour: 'numeric', minute: '2-digit', hour12: true })} in Nairobi. ` + (h >= 8 && h < 21 ? 'Good time to call.' : 'It’s late here, so a message works better.');
  }
  tickClock(); setInterval(tickClock, 20000);

  /* ================= The name ================= */
  const name = $('.name'), nameText = name.dataset.name;
  name.innerHTML = `<span class="sr" style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)">${nameText}</span>` +
    nameText.split(' ').map(w => `<span class="ln" aria-hidden="true">${[...w].map(c => `<span class="l">${c}</span>`).join('')}</span>`).join('');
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
      name.style.fontSize = Math.min(room * .345, innerHeight * .17) + 'px';
      lines.forEach(ln => solve(L.filter(o => ln.contains(o.el)), room * .985));
    } else {
      const fs = Math.min(room * .136, innerHeight * .3); name.style.fontSize = fs + 'px';
      solve(L, room - fs * .2);
    }
    // Tell the portrait where the name stands. On a phone it stops at the foot of the first line
    const hr = $('.hero').getBoundingClientRect(), foot = (phone() ? lines[0] : name).getBoundingClientRect().bottom;
    $('.hero').style.setProperty('--nb', Math.round(hr.bottom - foot) + 'px');
    $('.hero').style.setProperty('--mh', Math.round(foot - $('.lede').getBoundingClientRect().bottom - 6) + 'px');
    L.forEach(o => { const r = o.el.getBoundingClientRect(); o.cx = r.left + r.width / 2; o.cy = r.top + r.height / 2 + scrollY; });
  }
  const me = $('.hero-me'), notes0 = [$('.lede'), $('.zinc')];
  const mouse = { x: -9999, y: -9999, on: false };
  addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = true; }, { passive: true });
  document.addEventListener('pointerleave', () => { mouse.on = false; mouse.x = mouse.y = -9999; });
  addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') { mouse.on = false; mouse.x = mouse.y = -9999; } }, { passive: true });

  function animateName(t, s) {
    const vh = innerHeight; if (s > vh * 1.1) return;
    const out = clamp(s / (vh * .85)), groups = phone() ? lines.map(ln => L.filter(o => ln.contains(o.el))) : [L];
    groups.forEach(g => {
      const near = g.map((o, i) => {
        let v = 0;
        if (mouse.on) { const dx = (mouse.x - o.cx) / (innerWidth * .11), dy = (mouse.y + s - o.cy) / (vh * .3); v = Math.exp(-(dx * dx + dy * dy)); }
        const wave = (t - .5) * 7 - i; // one ripple on arrival
        return Math.max(v, .8 * Math.exp(-(wave * wave) / 3.2));
      });
      const mean = near.reduce((a, b) => a + b, 0) / g.length;
      g.forEach((o, i) => {
        const open = ease(clamp((t - .1 - i * .045) / .8));
        const target = lerp(50, o.base + (near[i] - mean) * 95, open) - out * 60 * (1 - i / g.length * .6);
        setW(o, lerp(o.w, target, open < 1 ? 1 : .16));
      });
    });
    // Small text fades out just before it would run behind the menu
    notes0.forEach(el => { el.style.opacity = s > 0 ? clamp((el.offsetTop - s - bar.offsetHeight + 40) / 40).toFixed(2) : ''; });
    // The portrait lags a little, and slips under the menu instead of behind its words
    const cut = s * .86 - me.offsetTop + bar.offsetHeight;
    me.style.transform = out ? `translateY(${(s * .14).toFixed(1)}px)` : '';
    me.style.clipPath = cut > 0 ? `inset(${Math.min(cut, me.offsetHeight).toFixed(1)}px 0 0 0)` : '';
    name.style.transform = out ? `translateY(${(-out * vh * .06).toFixed(1)}px)` : '';
  }

  /* ================= Without motion, stop here ================= */
  const lab = still ? null : window.Lab && window.Lab();
  let lit = !!lab;
  if (lab) {
    root.classList.add('gl');
    // If the graphics chip drops the canvases, carry on with flat colour
    ['dye', 'grains'].forEach(id => document.getElementById(id).addEventListener('webglcontextlost', () => { lit = false; root.classList.remove('gl'); }));
  }
  if (still) { document.fonts.load('800 100px Anybody').then(fitName, fitName); addEventListener('resize', fitName); $('.zinc').remove(); return; }

  /* ================= Colour and grain choreography ================= */
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const C = { blue: rgb('#4794F4'), green: rgb('#4DBA8B'), violet: rgb('#B39AEE'), clear: rgb('#F1F4F6') };
  const INK = rgb('#14121A'), WHITE = [1, 1, 1], PLUM = rgb('#6A3FC9'), COBALT = rgb('#1F5FD6');
  // In the hero the liquid already shows the colour that comes next
  const STATES = [
    { c: 'blue', liquid: rgb('#8DF7C6'), text: 'Vanadium in acid. Blue, for now.', btn: 'Add zinc' },
    { c: 'green', liquid: PLUM, text: 'It turned green. Zinc hands over electrons.', btn: 'Add more zinc' },
    { c: 'violet', liquid: COBALT, text: 'Violet. That’s the last one.', btn: 'Start again' }
  ];
  const hero = { from: 0, to: 0, t0: -9, burst: 0 };

  const prints = $$('.dev').map(el => ({ el, full: $('.full', el), v: -1 }));
  let colours = [], shapes = [], m = {}, vh = innerHeight;
  const topOf = el => el.getBoundingClientRect().top + scrollY;
  const secs = { intro: $('.intro'), me: $('.me'), story: $('.story'), fly: $('.fly'), lanes: $('.lanes'), notes: $('.notes'), kit: $('.toolkit'), rec: $('.record'), con: $('.contact') };

  function measure() {
    vh = innerHeight;
    for (const k in secs) m[k] = { top: topOf(secs[k]), h: secs[k].offsetHeight };
    m.max = root.scrollHeight - vh;
    prints.forEach(p => { p.top = topOf(p.el); p.h = p.el.offsetHeight; p.v = -1; });
    const P = phone(), st = m.story, step = (st.h - vh) / 6, u = P ? innerWidth : vh;
    // y: scroll position at which the change is complete, l: how long it takes to get there
    colours = [
      { y: 0, l: 1, c: C.blue, a: WHITE, o: [.7, .4] },
      { y: m.intro.top + vh * .1, l: vh * .85, c: C.clear, a: COBALT, o: [.5, 1.05] },
      { y: st.top + vh * .05, l: vh * .8, c: C.blue, a: WHITE, o: [.8, .6] },
      { y: st.top + step * 2.15, l: step * .75, c: C.green, a: WHITE, o: [.75, .5] },
      { y: st.top + step * 4.15, l: step * .75, c: C.violet, a: WHITE, o: [.75, .5] },
      { y: m.fly.top - vh * .1, l: vh * .9, c: C.clear, a: PLUM, o: [.5, 1] },
      { y: m.kit.top - vh * .15, l: vh * .75, c: C.green, a: WHITE, o: [.1, 1] },
      { y: m.rec.top - vh * .2, l: vh * .7, c: C.violet, a: WHITE, o: [.9, 1] },
      { y: Math.min(m.con.top - vh * .2, m.max - 40), l: vh * .7, c: C.blue, a: WHITE, o: [.3, 1] }
    ];
    const R = P ? { x: .5, y: .255, s: .285 } : { x: .81, y: .53, s: Math.min(.335, innerWidth * .172 / vh) };
    // The flask stands beside the portrait, below the zinc note. On a phone it takes the corner under that note
    const zinc = $('.zinc'), zb = topOf(zinc) + zinc.offsetHeight, nt = topOf(name), fl = { al: 1 };
    if (P) {
      const r = Math.min(96, (nt - zb - 12) / 2), gut = parseFloat(getComputedStyle($('.hero')).paddingLeft);
      Object.assign(fl, { x: (gut + r * .8) / innerWidth, y: (zb + nt) / 2 / vh, s: Math.max(r, 1) / innerWidth, al: r > 38 ? 1 : 0 });
    } else {
      const foot = .737, place = top => { fl.s = (foot - top) / 2; fl.y = (foot + top) / 2; fl.x = (me.offsetLeft + me.offsetWidth * .5 + fl.s * vh * .54) / innerWidth; };
      place(.213); // shorter only where its neck would touch the note
      if (fl.x * innerWidth + fl.s * vh * .24 > zinc.offsetLeft + zinc.offsetWidth - 250) place(Math.max(.213, (zb + 16) / vh));
    }
    m.fx = fl.x; m.fy = fl.y;
    shapes = [
      { y: 0, l: 1, k: 'flask', x: fl.x, y0: fl.y, s: fl.s, al: fl.al, z: P ? 1.5 : 2.9 },
      { y: m.intro.top + vh * .15, l: vh * .85, k: 'halo', x: .5, y0: .52, s: P ? (innerWidth > 600 ? .56 : .9) : .44, al: .75, z: 2.7 },
      { y: m.me.top - vh * .25, l: vh * .6, k: 'halo', x: .5, y0: .52, s: P ? 1.5 : .8, al: 0, z: 2.7 },
      ...['coins', 'molecule', 'nib', 'book', 'scale', 'browser'].map((k, i) => ({ y: st.top + step * i + (i ? step * .12 : 0), l: i ? step * .62 : vh * .8, k, ...{ x: R.x, y0: R.y, s: R.s }, al: 1, z: P ? 2.1 : 2.8 })),
      { y: m.fly.top, l: vh * .8, k: 'dust', x: .5, y0: .5, s: P ? 1.1 : .5, al: .32, z: 2.6 },
      { y: m.lanes.top, l: vh * .5, k: 'dust', x: .5, y0: .5, s: P ? 1.1 : .5, al: 0, z: 2.6 },
      { y: m.kit.top, l: vh * .8, k: 'dust', x: .5, y0: .5, s: P ? 1.1 : .5, al: .13, z: 2.6 },
      { y: Math.min(m.con.top - vh * .05, m.max - 20), l: vh * .7, k: 'handset', x: .87, y0: .3, s: .16, al: P ? 0 : 1, z: 2.3, scroll: true }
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

  /* ---------- Zinc ---------- */
  const zBtn = $('#zinc'), zTxt = $('#zinc-state');
  zBtn.addEventListener('click', () => {
    hero.from = hero.to; hero.to = (hero.to + 1) % STATES.length; hero.t0 = performance.now() / 1000;
    const st = STATES[hero.to]; zBtn.textContent = st.btn; zTxt.textContent = st.text;
  });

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
  const scatter = tiles.map((el, i) => ({ el, x: (Math.sin(i * 12.9) * 43758.5 % 1) * 70, y: 40 + Math.abs(Math.sin(i * 7.7)) * 70, r: Math.sin(i * 3.3) * 50, d: (i * .37) % 1 }));
  const jobs = $$('.jobs h3'), level = $('#level'), theme = $('meta[name=theme-color]'), bar = $('.bar');
  const on = (k, pad = 1) => sm > m[k].top - vh * pad && sm < m[k].top + m[k].h + vh * .2;

  /* ================= Every frame ================= */
  let sm = scrollY, last = -1, yaw = 0, tilt = 0, hex = '';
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
    if (on('con')) call.style.fontStretch = lerp(50, phone() ? 118 : 138, ease(clamp((s - m.con.top + vh * .75) / (vh * .7)))).toFixed(1) + '%';
  }

  function frame(now) {
    const t = now / 1000, age = t - born;
    sm = Math.abs(scrollY - sm) < .3 ? scrollY : lerp(sm, scrollY, .15);
    if (sm !== last) dom(sm);
    animateName(age, sm);

    // Colour
    const zt = clamp((t - hero.t0) / 1.7);
    let [ca, cb, cp, ci] = between(colours, sm), A = ca.c, B = cb.c, acc = cb.a, org = cb.o;
    const hc = C[STATES[hero.to].c];
    if (ci === 0) { A = C[STATES[hero.from].c]; B = hc; cp = ease(zt); org = [m.fx, m.fy]; acc = STATES[hero.to].liquid.map((v, i) => lerp(STATES[hero.from].liquid[i], v, clamp(zt * 1.6 - .3))); }
    else if (ci === 1) { A = hc; acc = STATES[hero.to].liquid.map((v, i) => lerp(v, cb.a[i], cp)); }
    else acc = ca.a.map((v, i) => lerp(v, cb.a[i], cp));
    if (lit) lab.drawDye(A, B, cp, org, t);
    const near = cp > .5 ? B : A, h = near.join();
    if (h !== hex) { hex = h; const css = `rgb(${near.map(v => Math.round(v * 255)).join()})`; theme.content = css; document.body.style.backgroundColor = css; root.style.setProperty('--now', css); }

    // Grains
    if (lit) {
      const [sa, sb, sp] = between(shapes, sm), e = ease(sp), w = lab.w, vhh = innerHeight;
      const mx = mouse.on ? mouse.x / w - .5 : 0, my = mouse.on ? mouse.y / vhh - .5 : 0;
      yaw = lerp(yaw, Math.sin(t * .45) * .3 + mx * .7, .05); tilt = lerp(tilt, .1 + my * .35, .05);
      const pulse = zt < 1 && ci === 0 ? Math.sin(zt * Math.PI) * .34 : 0, arrive = Math.pow(1 - clamp(age / 1.5), 3) * 1.6;
      lab.drawGrains({ a: sa.k, b: sb.k, mix: sp, t, x: lerp(sa.x, sb.x, e) * w, y: lerp(sa.y0, sb.y0, e) * vhh - (sb.scroll ? sm - m.con.top : 0), scale: lerp(sa.px, sb.px, e), alpha: lerp(sa.al, sb.al, e), size: lerp(sa.z, sb.z, e), burst: pulse + arrive, yaw, tilt, mx: mouse.x, my: mouse.y, ink: INK, white: WHITE, accent: acc });
    }
    if (sm !== last) bar.classList.toggle('solid', (sm > m.intro.top + vh * .1 && sm < m.story.top - vh * .75) || (sm > m.fly.top - vh * .5 && sm < m.lanes.top) || sm > m.kit.top - 90);
    if (sm !== last) level.style.transform = `translateY(${lerp(24, 7, clamp(sm / m.max)).toFixed(2)}px)`;
    last = sm;
    requestAnimationFrame(frame);
  }

  let tm; const again = () => { if (lab) lab.size(); fitName(); measure(); last = -1; };
  let ww = innerWidth, hh = innerHeight;
  addEventListener('resize', () => { // ignore the small jumps a phone's address bar makes
    if (innerWidth === ww && Math.abs(innerHeight - hh) < 140) return; ww = innerWidth; hh = innerHeight; clearTimeout(tm); tm = setTimeout(again, 120);
  });
  addEventListener('load', () => { measure(); last = -1; });
  document.fonts.load('800 100px Anybody').catch(() => {}).then(() => { again(); requestAnimationFrame(frame); });
})();
