/* Movement: the opening, what is uncovered as you scroll, the pages of the portfolio, and the steel mark at the end.
   Nothing here runs for people who ask for less movement, except one still picture of the mark. */
(function () {
  'use strict';

  const root = document.documentElement, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
  const moving = root.classList.contains('motion');
  window.moving = true;

  /* Every scene asks this how sharp it may be. A slow chip draws fewer pixels. But a phone or laptop that is saving power
     shows 30 pictures a second however little there is to draw, so when fewer pixels change nothing, the sharpness comes back.
     If a scene still crawls with the fewest pixels, its still picture takes over and the scenes further down do not start. */
  let allowed = 23; // milliseconds one picture may take
  window.Pace = (q = 1, low = .4) => {
    let prev = 0, usual = 16, slow = 0, quick = 0, brisk = 0, tries = 0, dire = 0, gaps = 0, from = q, was = 0;
    return {
      get q() { return q; },
      step(now) { // returns true when even the fewest pixels are far too many
        const d = now - prev; prev = now; gaps = d > 250 ? gaps + 1 : 0; if (d <= 0 || d > 3000 || (gaps && gaps < 4)) return false; // one long gap is only a pause
        usual += (d - usual) * .12; brisk = d < 20 ? brisk + 1 : 0; if (brisk > 40) allowed = 23;
        if (d > allowed) { slow += d > 150 ? 13 : d > 45 ? 3 : 1; quick = 0; } else { quick++; slow = Math.max(0, slow - .34); }
        if (slow > 12) {
          slow = 0; if (tries && usual > was * .9) tries++; else { tries = 1; from = q; } was = usual;
          if (tries > 2 && usual > 29 && usual < 38) { allowed = 44; tries = 0; q = from; return false; }
          if (q > low) { q *= .82; dire = 0; } else if (usual > 60 && ++dire > 3) return window.Pace.weak = true;
        } else if (quick > 500 && q < 1) { q = Math.min(1, q * 1.1); quick = tries = 0; }
        return false;
      }
    };
  };
  window.Pace.saving = () => allowed > 23;
  const give = e => { root.classList.remove('motion', 'opening'); console.warn('Movement is off:', e && e.message); };

  const rgb = h => [1, 3, 5].map(i => parseInt(h.trim().slice(i, i + 2), 16) / 255), colour = k => rgb(getComputedStyle(root).getPropertyValue(k));
  const hero = $('.hero'), work = $('#work'), next = hero.nextElementSibling, ride = $('#process'), mouse = { x: 0, y: 0 };
  if (moving) addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mouse.x = e.clientX / innerWidth - .5; mouse.y = e.clientY / innerHeight - .5; } }, { passive: true });

  /* ================= The first screen: the steel mark in front of a wave of plain pages, some of which turn into sites that stand out ================= */
  // k: how many pixels one unit of the scene is. x, y: where its middle is. dx, size: how far aside the mark stands, and how big it is. mx, my: where that puts it
  const place = {}, SIZE = .56;
  function measure() {
    const w = hero.clientWidth, h = hero.clientHeight, top = $('.bar').offsetHeight, text = $('.hero-text'), words = Math.min(text.offsetTop, $('.hero-side').offsetTop), tall = w < h, side = w > 1140 && h > 520; // beside the words, or above them
    const foot = side ? h * .8 : words, room = foot - top, k = side ? Math.min(w * .165, h * .27) : Math.max(24, tall ? Math.min(w * .31, room * .5) : Math.min(w * .165, room * .56));
    const x = w / 2, y = side ? h * .47 : top + room * .5, dx = side ? Math.min(2.05, (w / 2 - 1.05 * SIZE * k - w * .05) / k) : 0;
    hero.classList.toggle('tight', !side && room < 96); // no room for the mark: the words matter more
    Object.assign(place, { tall, side, w, top, k, x, y, dx, size: SIZE, foot: foot + 20, mx: x + dx * k, my: y + (.503 - .503 * SIZE) * k, words: side ? [text.offsetLeft + $('h1').scrollWidth + 30, words - 20] : [0, 0] });
  }
  const EYE = .46; // how high the camera stands
  function hall(early) { // early: the opening is still drawing the mark, and says when to switch the lights on
    const canvas = $('#hall'), scene = window.Steel && window.Steel(canvas, true), poster = () => { canvas.remove(); hero.classList.add('poster'); };
    if (!scene) { poster(); return null; }
    let lost = false; canvas.addEventListener('webglcontextlost', () => { lost = true; poster(); });
    const page = colour('--deep'), pool = colour('--pool'), fit = () => { measure(); scene.size(); scene.gather(place.k, [place.dx, place.size]); };
    const view = eye => ({ ...place, eye, reach: Math.max(46, place.k * .3), stars: place.tall ? 16 : 30 });
    const shot = o => scene.draw({ ...place, page, pool, alpha: 1, back: .3, tilt: 0, ...o });
    function still() { // one picture of it, a few seconds in
      if (lost || scene.bad) { if (scene.bad) poster(); return; } if (!scene.ready()) { requestAnimationFrame(still); return; }
      fit(); const eye = [0, EYE, 0]; for (let i = 0; i < 260; i++) scene.crowd.step(1 / 30, view(eye)); shot({ yaw: -.12, sweep: -.1, lean: .07, glow: 1, eye }); canvas.classList.add('on');
    }
    if (!moving) { still(); addEventListener('resize', still); return null; }

    let near = true, running = false, born = 0, last = 0, held = early, yaw = 0, ex = 0, ey = EYE, away = 0, burst = 0, over = null, seen = 0;
    const wake = () => { if (!running && !lost && !scene.bad) { running = true; last = 0; requestAnimationFrame(frame); } };
    const covered = () => { const y = next.getBoundingClientRect().top; near = y > 0; away = clamp(1 - y / hero.offsetHeight); if (near) wake(); };
    const spot = e => { const r = hero.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    hero.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { over = spot(e); seen = performance.now(); } }, { passive: true }); hero.addEventListener('pointerleave', () => { over = null; });
    hero.addEventListener('pointerdown', e => { if (scene.crowd && !e.target.closest('a, button')) scene.crowd.touch(...spot(e)); }, { passive: true }); // a tap sends colour through the crowd
    function frame(now) {
      if (!near || lost) { running = false; return; }
      if (scene.bad) { running = false; poster(); return; }
      requestAnimationFrame(frame); if (!scene.ready() || held) return; scene.pace(now);
      if (!born) { born = now; canvas.classList.add('on'); }
      const t = (now - born) / 1000, dt = last ? Math.min(.034, (now - last) / 1000) : .016, come = 1 - Math.pow(1 - clamp(t / 1.8), 4); last = now; // the lights come up and the camera draws back
      if (t > burst) { scene.crowd.burst(burst ? (Math.random() - .5) * 3 : 0, burst ? .6 : -.5, burst ? -2.8 : 0, burst ? 2.6 : 3.6); burst = burst ? t + 11 + Math.random() * 5 : 9; } // colour runs out from the mark, and again every so often
      const idle = clamp((t - .8) / 3), f = .05;
      yaw = lerp(yaw, (mouse.x * .55 + Math.sin(t * .34) * .1) * idle + away * .7, f); ex = lerp(ex, mouse.x * .8 + Math.sin(t * .23) * .08 * idle, f); ey = lerp(ey, EYE - mouse.y * .3 + away * .5, f);
      const eye = [ex, Math.max(ey, -.2), lerp(-1.1, 0, come) - away * 1.4];
      scene.crowd.step(dt, { ...view(eye), on: over && now - seen < 4000, px: over && over[0], py: over && over[1] });
      shot({ yaw, sweep: lerp(-2.7, .1 + yaw * 1.7 + Math.sin(t * .3) * .3 * idle, come), lean: lerp(.07, -.07, ease(clamp((Math.abs(yaw) - .1) / .25))), glow: lerp(.2, 1, ease(clamp(t / .8))), eye });
    }
    let timer; addEventListener('resize', () => { fit(); clearTimeout(timer); timer = setTimeout(fit, 250); });
    addEventListener('scroll', covered, { passive: true }); fit(); document.fonts.ready.then(fit); covered(); wake();
    return { ready: () => scene.ready(), get bad() { return scene.bad || lost; }, light() { held = false; }, hurry() { if (born) born = Math.min(born, performance.now() - 1600); } };
  }

  /* ================= The mark on its own, at the end of the page ================= */
  const sign = $('.sign'), plate = $('#steel');
  function light() {
    const mark = !window.Pace.weak && window.Steel && window.Steel(plate); if (!mark) return;
    let lost = false, near = false, running = false, yaw = -1.25, tilt = 0;
    plate.addEventListener('webglcontextlost', () => { lost = true; sign.classList.remove('lit'); });
    const show = () => { if (!sign.classList.contains('lit')) { sign.classList.add('lit'); mark.size(); } };
    if (!moving) {
      const draw = () => { if (lost || mark.bad) return; if (!mark.ready()) { requestAnimationFrame(draw); return; } show(); mark.size(); mark.draw({ yaw: -.2, tilt: .08, sweep: -.1, alpha: 1 }); };
      addEventListener('resize', draw); draw(); return;
    }
    addEventListener('resize', () => mark.size());
    function frame(now) {
      if (mark.bad) sign.classList.remove('lit'); if (!near || lost || mark.bad) { running = false; return; }
      requestAnimationFrame(frame); if (!mark.ready()) return; show(); mark.pace(now);
      // It comes in edge-on and turns to face you as it is scrolled up
      const r = sign.getBoundingClientRect(), into = ease(clamp((innerHeight - r.top) / (r.height * .95))), t = now / 1000;
      yaw = lerp(yaw, lerp(-1.3, 0, into) + (mouse.x * .75 + Math.sin(t * .42) * .13) * into, .055); tilt = lerp(tilt, .07 + mouse.y * .22, .055);
      mark.draw({ yaw, tilt, sweep: yaw * 1.7 + .12 + Math.sin(t * .3) * .5, alpha: clamp(into * 2.4) });
    }
    new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near && !running && !lost) { running = true; requestAnimationFrame(frame); } }).observe(sign);
  }
  // Both glass and steel further down wait until they are about a screen away
  const soon = (el, f, near = '110%') => new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); f(); } }, { rootMargin: `0px 0px ${near} 0px` }).observe(el);
  soon(sign, light);
  if (getComputedStyle($('.lab')).display !== 'none') soon($('.lab'), () => { const s = document.createElement('script'); s.src = 'assets/js/flask.js'; s.onerror = () => $('.about').classList.add('nolab'); document.head.append(s); });

  if (!moving) { hall(false); return; }

  try {
    const nth = (list, from = 0) => list.forEach((el, i) => el.style.setProperty('--i', i + from));

    /* ================= The opening ================= */
    // The words are there from the start. While the scene is being made ready, the logo is drawn where the steel one will stand
    try { sessionStorage.setItem('opened', 1); } catch (e) { /* private window */ } // once a visit, not on every page load
    const first = root.classList.contains('opening') && scrollY < 40, room = hall(first);
    if (first && room) {
      measure();
      const big = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), size = () => { const f = 1 + .0235 * SIZE, u = place.k * SIZE * f; big.style.cssText = `width:${1.79 * u}px;left:${place.x + place.dx * place.k * f - .895 * u}px;top:${place.my + (place.my - place.y + EYE * place.k) * (f - 1) - .5 * u}px`; };
      big.setAttribute('viewBox', '0 0 179 100'); big.setAttribute('class', 'vm opening-mark'); big.setAttribute('aria-hidden', 'true');
      big.append($('#vm path').cloneNode()); hero.prepend(big); size(); document.fonts.ready.then(() => { measure(); size(); }); addEventListener('resize', size);
      const path = $('path', big), len = path.getTotalLength(), runs = []; path.style.strokeDasharray = len;
      const play = (frames, o) => { const a = path.animate(frames, { fill: 'both', ...o }); runs.push(a); return a; };
      play({ strokeDashoffset: [len, 0] }, { duration: 480, easing: 'cubic-bezier(.6,0,.2,1)' });
      const full = play({ fillOpacity: [0, 1] }, { duration: 200, delay: 320, easing: 'ease-out' });
      const skip = () => { runs.forEach(a => a.finish()); room.hurry(); }, hurry = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
      hurry.forEach(k => addEventListener(k, skip, { passive: true })); // anyone in a hurry goes straight in
      const swap = () => {
        if (!room.bad && !room.ready()) { requestAnimationFrame(swap); return; }
        room.light(); hurry.forEach(k => removeEventListener(k, skip)); removeEventListener('resize', size);
        big.animate({ opacity: [1, 0] }, { duration: 400, delay: 120, fill: 'both', easing: 'ease-in' }).finished.then(() => big.remove(), () => big.remove());
      };
      full.finished.then(swap, swap);
    }
    root.classList.remove('opening');

    /* ================= Uncovering things as they arrive ================= */
    // Everything is on the page from the start, for whoever looks without scrolling: a search engine, a preview, a full-page picture.
    // Only while someone scrolls does what lies below the screen wait to be uncovered. A moment after they stop, nothing is hidden again
    const todo = new Set(), arrive = new Map(); let armed = false, rest;
    const eye = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting || e.boundingClientRect.top < 0) uncover(e.target); }), { rootMargin: '0px 0px -11% 0px', threshold: .01 });
    const uncover = el => { eye.unobserve(el); todo.delete(el); el.classList.remove('wait'); const f = arrive.get(el); arrive.delete(el); if (f) f(); };
    const watch = (el, f) => { if (f) arrive.set(el, f); todo.add(el); eye.observe(el); };
    const show = () => { armed = false; todo.forEach(el => el.classList.remove('wait')); };
    addEventListener('scroll', () => {
      clearTimeout(rest); rest = setTimeout(show, 1400); if (armed) return; armed = true;
      const below = [...todo].filter(el => el.getBoundingClientRect().top > innerHeight); below.forEach(el => el.classList.add('wait'));
    }, { passive: true });
    document.addEventListener('focusin', e => { const el = e.target.closest('.wait'); if (el) uncover(el); });

    // A heading is cut into the lines it has fallen into, and put back in one piece once they have risen
    function rows(h) {
      const words = h.textContent.trim().split(/\s+/), text = h.textContent; h.textContent = '';
      const spans = words.map((w, i) => { const s = document.createElement('span'); s.textContent = w; if (i) h.append(' '); h.append(s); return s; });
      const lines = []; let y = null; spans.forEach(s => { if (s.offsetTop !== y) { lines.push([]); y = s.offsetTop; } lines[lines.length - 1].push(s.textContent); });
      h.textContent = ''; lines.forEach((l, i) => { const m = document.createElement('span'), s = document.createElement('span'); m.className = 'rowmask'; s.style.setProperty('--i', i); s.textContent = l.join(' ') + (i < lines.length - 1 ? ' ' : ''); m.append(s); h.append(m); });
      h.classList.add('cut'); return () => setTimeout(() => { h.textContent = text; h.classList.remove('cut'); }, 1500 + lines.length * 110);
    }

    // "For growing ...": one kind of business after another, ending where it began
    function roll(el) {
      const word = el.textContent, list = ['schools', 'clinics', 'hotels', 'tour companies', 'law firms', 'property managers', word], real = document.createElement('span'), show = document.createElement('b');
      real.className = 'heard'; real.textContent = word; show.setAttribute('aria-hidden', 'true'); show.textContent = word; el.textContent = ''; el.append(real, show); let i = 0;
      const step = () => {
        const old = show.offsetWidth; show.textContent = list[i++]; const now = show.offsetWidth, o = { duration: 520, easing: 'cubic-bezier(.16,1,.3,1)' };
        show.animate({ transform: ['translateY(70%)', 'none'], opacity: [0, 1] }, o); el.animate({ width: [old + 'px', now + 'px'] }, o); if (i < list.length) setTimeout(step, 1150);
      };
      setTimeout(step, 1300);
    }

    document.fonts.ready.then(() => $$('h2').forEach(h => watch(h, rows(h))));
    const lines = $$('.ways li a, .contact .strip'); lines.forEach(el => { el.classList.add('line'); nth([...el.children]); });
    lines.forEach(el => watch(el));
    [['.fit'], ['.creed > p, .habits li, .creed > .btn'], ['.proof div'], ['.tile'], ['.terms'], ['.ba figcaption > *, .ba-pics'], ['.vals li'], ['.spec > *'], ['.person, .direct .act'], ['.direct .small'], ['.start .fit, #form, .brief']]
      .forEach(([s]) => { const l = $$(s); nth(l); l.forEach(el => { el.classList.add('rise'); watch(el); }); });
    // The films in My Services and My Values: fetched when they are near, moving only while in view. Whoever saves data keeps the still picture
    if (!(navigator.connection || {}).saveData) $$('.film').forEach(box => soon(box, () => {
      const v = document.createElement('video'), src = `assets/film/${box.dataset.film}.mp4`, show = e => e.target.classList.add('on');
      v.muted = v.loop = v.playsInline = v.disablePictureInPicture = true; v.setAttribute('aria-hidden', 'true'); v.src = src; v.addEventListener('timeupdate', show, { once: true }); box.append(v);
      const see = new IntersectionObserver(es => { if (es.pop().isIntersecting) v.play().catch(refused); else v.pause(); }, { threshold: .25 }); see.observe(box);
      function refused(e) { // Safari plays no video while a phone or Mac saves power, but it shows the same file as a moving picture
        if (e.name !== 'NotAllowedError') return; see.disconnect(); v.remove(); const i = new Image(); i.alt = ''; i.onload = show; i.onerror = () => i.remove(); i.src = src; box.append(i);
      }
    }, '35%'));
    // The pictures further down are fetched once the first screen is done, so none of them is ever an empty box
    const later = () => (window.requestIdleCallback || setTimeout)(() => $$('.film img, .ba img, .case.now img, .person img').forEach(i => { i.loading = 'eager'; }));
    if (!(navigator.connection || {}).saveData) { if (document.readyState === 'complete') later(); else addEventListener('load', later); }
    // Before and after: the line sways once, so it is clear that it moves
    const pics = $('.ba-pics'), line = $('input', pics); let held = false; ['pointerdown', 'keydown'].forEach(k => line.addEventListener(k, () => { held = true; }, { once: true }));
    new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); const t0 = performance.now(), f = now => { const t = clamp((now - t0 - 500) / 2600); if (held) return; line.value = 50 + 22 * Math.sin(t * Math.PI * 2); line.dispatchEvent(new Event('input')); if (t < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }, { threshold: .55 }).observe(pics);
    watch($('.roll'), () => roll($('.roll')));

    /* ================= The journey ================= */
    // On one screen, and it plays by itself; trip.js, fetched when it is near, does the rest. Without it, it is a list with pictures
    if (room && innerHeight >= 480) {
      ride.classList.add('ride'); $('.steps li').classList.add('now');
      const fail = () => ride.classList.remove('ride');
      soon(ride, () => { const s = document.createElement('script'); s.src = 'assets/js/trip.js'; s.onerror = fail; document.head.append(s); });
    }

    /* ================= My Portfolio: two more pages of each site are laid over the first while you look ================= */
    const cases = $$('.case'), fetched = new Set(); let turns = [], seen = false, shown = 0;
    function views(c) {
      const wide = innerWidth > 639, k = c.dataset.key; if (!wide && fetched.has(k) || fetched.has(k + 'w')) return; fetched.add(k); if (wide) fetched.add(k + 'w');
      $$('img', c).forEach(i => { i.loading = 'eager'; });
      const lay = (box, name, big) => { if ($('.v2', box)) return; [2, 3].forEach(n => { const i = new Image(); i.alt = ''; i.className = 'v' + n; if (big) { i.sizes = innerWidth > 960 ? '56vw' : '88vw'; i.srcset = `${name}${n}-s.webp 800w, ${name}${n}.webp 1600w`; } i.src = `${name}${n}.webp`; box.append(i); }); };
      lay($('.phone .reel', c), `assets/img/${k}-m`); if (wide) lay($('.screen', c), `assets/img/${k}-`, true);
    }
    function look() { // starts again from the first page each time a project is opened
      turns.forEach(clearTimeout); cases.forEach(c => c.classList.remove('two', 'three')); if (!seen) return; const c = cases[shown]; views(c);
      turns = [setTimeout(() => c.classList.add('two'), 3200), setTimeout(() => c.classList.add('three'), 6600), setTimeout(() => views(cases[(shown + 1) % cases.length]), 1500)];
    }
    work.addEventListener('project', e => { shown = e.detail; look(); });
    new IntersectionObserver(([e]) => { if (e.isIntersecting !== seen) { seen = e.isIntersecting; look(); } }, { threshold: .3 }).observe(work);
    const arrange = () => hero.classList.toggle('hold', hero.offsetHeight <= innerHeight + 1);
    hero.addEventListener('focusin', () => { if (hero.classList.contains('hold') && next.getBoundingClientRect().top < innerHeight * .75) scrollTo({ top: 0, behavior: 'instant' }); });

    /* ================= What follows the scroll ================= */
    let busy = false;
    function tick() { const h = hero.offsetHeight, n = next.getBoundingClientRect().top; if (n > -h) hero.style.setProperty('--cover', (clamp(1 - n / h) * .7).toFixed(3)); busy = false; }
    const wake = () => { if (!busy) { busy = true; requestAnimationFrame(tick); } };
    arrange(); wake(); addEventListener('scroll', wake, { passive: true }); addEventListener('resize', () => { arrange(); wake(); });
  } catch (e) { give(e); }
})();
