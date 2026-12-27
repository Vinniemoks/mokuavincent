/* Movement: the opening, what is uncovered as you scroll, the work stage, and the steel mark at the end.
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

  /* ================= The hall: the steel mark on a polished floor, between the four live sites ================= */
  const stand = (x, y, z, turn, half) => ({ c: [x, y, z], x: [Math.cos(turn) * half, 0, -Math.sin(turn) * half], y: [0, half / 1.6, 0], lit: 0 });
  const WIDE = [stand(-2.1, .24, -1.1, .8, 1), stand(-1.62, .42, -4.2, .4, 1.15), stand(1.62, .42, -4.2, -.4, 1.15), stand(2.1, .24, -1.1, -.8, 1)];
  const TALL = [stand(-.98, .8, -2.2, .5, .86), stand(-.86, 1.75, -3.6, .35, .86), stand(.86, 1.75, -3.6, -.35, .86), stand(.98, .8, -2.2, -.5, .86)];
  const place = {}; // k: how many pixels one unit is (the mark is 1.79 wide and 1 high). x, y: where its middle is
  function measure() {
    const w = hero.clientWidth, h = hero.clientHeight, top = $('.bar').offsetHeight, foot = Math.min($('.hero-text').offsetTop, $('.hero-side').offsetTop), room = foot - top, tall = w < h;
    hero.classList.toggle('tight', room < 96); // no room for the mark: the words matter more
    Object.assign(place, { tall, x: w / 2, y: top + room * (tall ? .5 : .46), k: Math.max(24, tall ? Math.min(w * .43, room * .6) : Math.min(w * .275, room * .74)), ring: tall ? 1.02 : 1.3 });
  }
  function hall(early) { // early: the opening is still drawing the mark, and says when to switch the lights on
    const canvas = $('#hall'), scene = window.Steel && window.Steel(canvas, true), poster = () => { canvas.remove(); hero.classList.add('poster'); };
    if (!scene) { poster(); return null; }
    let lost = false; canvas.addEventListener('webglcontextlost', () => { lost = true; poster(); });
    ['royal', 'butchery', 'tours', 'nyumba'].forEach((key, i) => { const m = new Image(); m.src = `assets/img/${key}-1-s.webp`; m.decode().then(() => { if (!lost) { scene.picture(i, m); if (!moving) still(); } }).catch(() => {}); });
    const page = colour('--deep'), pool = colour('--pool');
    const shot = o => { const list = place.tall ? TALL : WIDE; scene.draw({ ...place, page, pool, alpha: 1, card: .84, screens: list.map((s, i) => ({ ...s, lit: o.lit(i) * (i === 3 ? .2 : i === 2 ? .27 : .33) })), ...o }); };
    function still() { if (lost || scene.bad) { if (scene.bad) poster(); return; } if (!scene.ready()) { requestAnimationFrame(still); return; } measure(); scene.size(); shot({ yaw: -.12, tilt: 0, sweep: -.1, lean: .07, glow: 1, eye: [0, 0, 0], lit: () => 1, dip: .25, roll: -.05, spin: .5, words: 1 }); canvas.classList.add('on'); }
    if (!moving) { still(); addEventListener('resize', still); document.fonts.ready.then(still); return null; }

    let near = true, running = false, born = 0, held = early, count = 0, busy = 0, yaw = 0, ex = 0, ey = 0, away = 0, px = 0;
    const wake = () => { if (!running && !lost && !scene.bad) { running = true; requestAnimationFrame(frame); } };
    const covered = () => { const y = next.getBoundingClientRect().top; near = y > 0; away = clamp(1 - y / innerHeight); busy = performance.now(); if (near) wake(); };
    function frame(now) {
      if (!near || lost) { running = false; return; }
      if (scene.bad) { running = false; poster(); return; }
      requestAnimationFrame(frame); if (!scene.ready() || held) return; scene.pace(now);
      if (!born) { born = now; canvas.classList.add('on'); }
      const t = (now - born) / 1000, come = 1 - Math.pow(1 - clamp(t / 1.6), 4); // the lights come up and the camera draws back
      if (px !== mouse.x) { px = mouse.x; busy = now; }
      if (t > 3 && now - busy > 2500 && !window.Pace.saving() && ++count & 1) return; // when nobody is moving anything, half the frames are enough
      const idle = clamp((t - .8) / 3), f = .05;
      yaw = lerp(yaw, (mouse.x * .62 + Math.sin(t * .34) * .1) * idle + away * .7, f); ex = lerp(ex, mouse.x * 1.1 + Math.sin(t * .23) * .08 * idle, f); ey = lerp(ey, .02 - mouse.y * .34 + away * .5, f);
      shot({ yaw, tilt: 0, sweep: lerp(-2.7, .1 + yaw * 1.7 + Math.sin(t * .3) * .3 * idle, come), lean: lerp(.07, -.07, ease(clamp((Math.abs(yaw) - .1) / .25))), glow: lerp(.25, 1, ease(clamp(t / .7))), eye: [ex, Math.max(ey, -.4), lerp(-1.1, 0, come) - away * 1.4], lit: () => ease(clamp(t / .7)), dip: .25 + Math.sin(t * .21) * .035, roll: -.05 + Math.sin(t * .17) * .03, spin: .32 + t / 13, words: ease(clamp((t - .35) / .9)) });
    }
    let timer; addEventListener('resize', () => { scene.size(); measure(); busy = performance.now(); clearTimeout(timer); timer = setTimeout(measure, 250); });
    addEventListener('scroll', covered, { passive: true }); measure(); scene.size(); document.fonts.ready.then(measure); covered(); wake();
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
  const soon = (el, f) => new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); f(); } }, { rootMargin: '0px 0px 110% 0px' }).observe(el);
  soon(sign, light);
  soon($('.lab'), () => { const s = document.createElement('script'); s.src = 'assets/js/flask.js'; s.onerror = () => $('.about').classList.add('nolab'); document.head.append(s); });

  if (!moving) { hall(false); return; }

  try {
    const stage = $('.stage'), cases = $$('.case');
    const nth = (list, from = 0) => list.forEach((el, i) => el.style.setProperty('--i', i + from));

    /* ================= The opening ================= */
    // The words are there from the start. While the hall is being made ready, the logo is drawn where the steel one will stand
    try { sessionStorage.setItem('opened', 1); } catch (e) { /* private window */ } // once a visit, not on every page load
    const first = root.classList.contains('opening') && scrollY < 40, room = hall(first);
    if (first && room) {
      measure();
      const big = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), size = () => { const u = place.k * 1.0235; big.style.cssText = `width:${1.79 * u}px;left:${place.x - .895 * u}px;top:${place.y - .5 * u}px`; };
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
    const eye = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
      uncover(e.target);
    }), { rootMargin: '0px 0px -11% 0px', threshold: .01 });
    const uncover = el => { eye.unobserve(el); el.classList.add('in'); const f = arrive.get(el); arrive.delete(el); if (f) f(); };
    document.addEventListener('focusin', e => { const el = e.target.closest('.rise, .line'); if (el && !el.classList.contains('in')) uncover(el); });
    const arrive = new Map(), watch = (el, f) => { if (f) arrive.set(el, f); eye.observe(el); };

    // A heading is cut into the lines it has fallen into, and put back in one piece once they have risen
    function rows(h) {
      const words = h.textContent.trim().split(/\s+/), text = h.textContent; h.textContent = '';
      const spans = words.map((w, i) => { const s = document.createElement('span'); s.textContent = w; if (i) h.append(' '); h.append(s); return s; });
      const lines = []; let y = null; spans.forEach(s => { if (s.offsetTop !== y) { lines.push([]); y = s.offsetTop; } lines[lines.length - 1].push(s.textContent); });
      h.textContent = ''; lines.forEach((l, i) => { const m = document.createElement('span'), s = document.createElement('span'); m.className = 'rowmask'; s.style.setProperty('--i', i); s.textContent = l.join(' ') + (i < lines.length - 1 ? ' ' : ''); m.append(s); h.append(m); });
      h.classList.add('set', 'cut'); return () => setTimeout(() => { h.textContent = text; h.classList.remove('cut'); }, 1500 + lines.length * 110);
    }

    // The promise in About arrives cracked in two, and heals
    function mend(h) {
      const text = h.textContent; rows(h); const lines = [...h.children].map(l => l.textContent); h.textContent = '';
      lines.forEach((l, i) => { const row = document.createElement('span'); row.className = 'crack'; row.style.setProperty('--i', i); for (const half of ['upper', 'lower']) { const s = document.createElement('span'); s.className = half; s.textContent = l; if (half === 'lower') s.setAttribute('aria-hidden', 'true'); row.append(s); } h.append(row); });
      return () => setTimeout(() => { h.textContent = text; h.classList.remove('cut'); }, 3400 + lines.length * 160);
    }

    // "Tailored to your ...": one business after another, ending where it began
    function roll(el) {
      const word = el.textContent, list = ['school', 'clinic', 'hotel', 'shop', 'farm', 'salon', 'law firm', word], real = document.createElement('span'), show = document.createElement('b');
      real.className = 'heard'; real.textContent = word; show.setAttribute('aria-hidden', 'true'); show.textContent = word; el.textContent = ''; el.append(real, show); let i = 0;
      const step = () => {
        const old = show.offsetWidth; show.textContent = list[i++]; const now = show.offsetWidth, o = { duration: 520, easing: 'cubic-bezier(.16,1,.3,1)' };
        show.animate({ transform: ['translateY(70%)', 'none'], opacity: [0, 1] }, o); el.animate({ width: [old + 'px', now + 'px'] }, o); if (i < list.length) setTimeout(step, 1150);
      };
      setTimeout(step, 1300);
    }

    document.fonts.ready.then(() => $$('h2').forEach(h => watch(h, h.matches('.mend') ? mend(h) : rows(h))));
    const lines = $$('.ways li a, .contact .strip'); lines.forEach(el => { el.classList.add('line'); nth([...el.children]); });
    lines.forEach(el => watch(el));
    [['.fit'], ['.services .more'], ['.creed p'], ['.values .background'], ['.person, .direct .act'], ['.direct .small'], ['.start .fit, #form']]
      .forEach(([s]) => { const l = $$(s); nth(l); l.forEach(el => { el.classList.add('rise'); watch(el); }); });

    ['.tile > div', '.floor li > div'].forEach(s => { const says = $$(s); nth(says); says.forEach(el => { el.classList.add('rise'); watch(el.parentNode, () => el.classList.add('in')); }); }); // the words come with their picture
    watch($('.roll'), () => roll($('.roll')));
    // The four services perform on their own small stages: gems.js, fetched when they are near
    if (room) soon($('.gems'), () => { const s = document.createElement('script'); s.src = 'assets/js/gems.js'; document.head.append(s); });
    if (room) soon($('#start'), () => { const s = document.createElement('script'); s.src = 'assets/js/brief.js'; document.head.append(s); }); // the parcel beside the form
    if (room) soon($('.floor'), () => { const s = document.createElement('script'); s.src = 'assets/js/values.js'; document.head.append(s); }); // and so do the three values

    /* ================= The journey ================= */
    // Pinned while the camera travels; trip.js, fetched when it is near, does the rest. Without it, it is a list with pictures
    if (room && innerHeight >= 480) {
      ride.classList.add('ride'); $('.steps li').classList.add('now');
      const fail = () => ride.classList.remove('ride');
      soon(ride, () => { const s = document.createElement('script'); s.src = 'assets/js/trip.js'; s.onerror = fail; document.head.append(s); });
    }

    /* ================= My Portfolio ================= */
    const roomy = matchMedia('(min-width: 1100px) and (min-height: 620px) and (min-aspect-ratio: 5/4)'), STEP = .95; // of a screen, for each project
    const index = document.createElement('nav'); index.className = 'index'; index.setAttribute('aria-label', 'Projects');
    const tabs = cases.map((c, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = $('h3', c).textContent; b.addEventListener('click', () => jump(i)); index.append(b); return b; });
    cases.forEach(c => { const l = [...$('.case-text', c).children]; nth(l); l.forEach(el => { el.classList.add('rise'); watch(el); }); });
    index.addEventListener('pointerover', () => cases.forEach((c, i) => views(i)), { once: true }); // someone about to jump ahead
    let pinned = false, at = 0, now = -1;
    const topOf = el => el.getBoundingClientRect().top + scrollY;
    const jump = (i, behavior = 'smooth') => scrollTo({ top: topOf(work) + (i + (i ? .03 : 0)) * STEP * innerHeight, behavior });
    // Two more views of each site, laid over the first one. They are fetched when the project is next in line
    const fetched = cases.map(() => 0), key = c => c.dataset.key;
    function views(i) {
      const c = cases[i], wide = innerWidth > 820; if (!c || fetched[i] > (wide ? 1 : 0)) return; c.classList.remove('far'); const had = fetched[i]; fetched[i] = wide ? 2 : 1;
      $$('img', c).forEach(m => { m.loading = 'eager'; });
      const lay = (box, name, big) => [2, 3].forEach(n => { const m = new Image(); m.alt = ''; m.className = 'v' + n; if (big) { m.sizes = '62vw'; m.srcset = `${name}${n}-s.webp 800w, ${name}${n}.webp 1600w`; } m.src = `${name}${n}.webp`; m.decode().then(() => box.append(m), () => {}); });
      if (!had) lay($('.phone .reel', c), `assets/img/${key(c)}-m`); if (wide) lay($('.screen', c), `assets/img/${key(c)}-`, true);
    }
    const near = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !pinned) views(cases.indexOf(e.target)); }), { rootMargin: '0px 0px 90% 0px' }); cases.forEach(c => near.observe(c));
    function arrange() {
      const was = pinned; pinned = roomy.matches; work.classList.toggle('pin', pinned);
      hero.classList.toggle('hold', hero.offsetHeight <= innerHeight + 1);
      if (pinned) { if (!was) { cases.forEach((c, i) => c.classList.toggle('far', i > 1 && !fetched[i])); $('.stage-top').append(index); now = -1; at = Math.max(0, -work.getBoundingClientRect().top / innerHeight / STEP); } }
      else { index.remove(); cases.forEach(c => { c.classList.remove('now', 'gone', 'under', 'far'); c.style.setProperty('--r', 1); c.style.setProperty('--out', 0); }); }
    }
    // Reaching a project's link with the keyboard brings that project forward
    work.addEventListener('focusin', e => { const i = cases.findIndex(c => c.contains(e.target)); if (pinned && i >= 0 && i !== now) jump(i, 'instant'); });
    hero.addEventListener('focusin', () => { if (hero.classList.contains('hold') && next.getBoundingClientRect().top < innerHeight * .75) scrollTo({ top: 0, behavior: 'instant' }); });

    /* ================= What follows the scroll ================= */
    const set = (el, k, v) => el.style.setProperty(k, v.toFixed(4));
    // Within its turn, a project opens, then its second and third views are wiped over the first; the phone keeps half a step behind
    const turn = (c, p) => { set(c, '--v2', ease(clamp((p - .1) / .2))); set(c, '--v3', ease(clamp((p - .4) / .2))); set(c, '--m2', ease(clamp((p - .17) / .2))); set(c, '--m3', ease(clamp((p - .47) / .2))); };
    let busy = false, last = 0;
    function tick(t) {
      const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; let rest = true;
      const h = innerHeight, w = work.getBoundingClientRect();
      const n = next.getBoundingClientRect().top; if (n > -h) hero.style.setProperty('--cover', (clamp(1 - n / h) * .7).toFixed(3));
      if (w.top < h * .97) views(0);
      if (pinned && w.top < h && w.bottom > 0) {
        const want = clamp(-w.top / h / STEP, 0, 3.75); at = lerp(at, want, 1 - Math.exp(-dt * 9)); if (Math.abs(at - want) > .0008) rest = false; else at = want;
        const r = cases.map((_, i) => i ? ease(clamp((at - i + .3) / .3)) : 1), front = r.reduce((a, v, i) => v > .5 ? i : a, 0);
        cases.forEach((c, i) => {
          set(c, '--r', r[i]); set(c, '--in', i ? r[i] : ease(clamp(1.1 - w.top / h))); set(c, '--out', r[i + 1] || 0); turn(c, at - i); c.classList.toggle('under', r[i] === 0 || r[i + 1] === 1);
          set(tabs[i], '--p', i < front ? 1 : i > front ? 0 : clamp((at - i + (i ? .15 : 0)) / (i ? .8 : .7)));
        });
        if (front !== now) { now = front; views(now); views(now + 1); cases.forEach((c, i) => { c.classList.toggle('now', i === now); c.classList.toggle('gone', i < now); tabs[i].classList.toggle('now', i <= now); if (i === now) tabs[i].setAttribute('aria-current', 'true'); else tabs[i].removeAttribute('aria-current'); }); }
      } else if (!pinned && w.top < h && w.bottom > 0) cases.forEach(c => { const b = c.getBoundingClientRect(); if (b.top < h && b.bottom > 0) { set(c, '--in', ease(clamp((h * 1.02 - b.top) / (h * .62)))); turn(c, clamp((h * .5 - b.top) / b.height) * .72); } });
      if (rest) busy = false; else requestAnimationFrame(tick);
    }
    const wake = () => { if (!busy) { busy = true; last = performance.now(); requestAnimationFrame(tick); } };
    arrange(); wake(); addEventListener('scroll', wake, { passive: true }); addEventListener('resize', () => { arrange(); wake(); });
  } catch (e) { give(e); }
})();
