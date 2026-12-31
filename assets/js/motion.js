/* The opening, scroll effects, films and glass flask. */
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
  const hero = $('.hero'), mouse = { x: 0, y: 0 };
  if (moving) addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mouse.x = e.clientX / innerWidth - .5; mouse.y = e.clientY / innerHeight - .5; } }, { passive: true });

  /* ================= The first screen: a wall of steel pins that pushes itself into shapes ================= */
  // k: pixels between two pins. size: pins in half a shape. x, y: its middle. from, end: how far left and how far down pins are needed. calm: where the words are, and how dim the wall is there
  const place = {};
  function measure() {
    const w = hero.clientWidth, h = hero.clientHeight, top = $('.bar').offsetHeight, text = $('.hero-text'), words = Math.min(text.offsetTop, $('.hero-side').offsetTop);
    const lines = document.createRange(); lines.selectNodeContents($('.offer'));
    const right = text.offsetLeft + Math.max(lines.getBoundingClientRect().width, ...$$('h1 > span').map(s => s.offsetWidth)), side = w - right > 240; // beside the words where there is room, or else above them
    const room = side ? w - right : words - top, half = side ? Math.min((h - top) * .43, room * .38) : Math.min(w * .4, room * .47), size = side ? 28 : clamp(Math.round(half / 5.2), 17, 27);
    hero.classList.toggle('tight', !side && room < 96); // no room for the wall: the words matter more
    Object.assign(place, { side, k: half / size, size, half, x: side ? right + room * .50 : w / 2, y: side ? top + (h - top) * .49 : top + room * .5, bar: top / h, from: side ? w * .08 : 0, end: side ? h : words + 40, calm: side ? [right / w - .06, right / w + .11, .2, 1] : [(words - 46) / h, (words + 14) / h, .1, 0] });
  }
  function hall(early) { // early: the opening is still drawing the mark, and says when to switch the lights on
    const control = $('.wall-control');
    let paused = false, lastPose;
    const canvas = $('#hall'), scene = window.Wall && window.Wall(canvas), poster = () => { control.hidden = true; canvas.remove(); hero.classList.add('poster'); };
    if (!scene) { poster(); return null; }
    let lost = false; canvas.addEventListener('webglcontextlost', () => { lost = true; poster(); });
    // Switch lighting without resetting the springs, camera or current shape.
    const lighting = () => {
      const light = root.dataset.theme === 'light';
      return { light, page: colour(light ? '--steel' : '--deep') };
    };
    let studio = lighting();
    new MutationObserver(() => { studio = lighting(); if (!moving) still(); else if (paused && lastPose && !lost && !scene.bad) scene.draw({ ...lastPose, ...studio }); })
      .observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    const YAW = -.33, TILT = -.08, fit = () => { measure(); scene.fit({ ...place }); };
    function still() { // one picture of it: the VM
      if (lost || scene.bad) { if (scene.bad) poster(); return; } if (!scene.ready()) { requestAnimationFrame(still); return; }
      fit(); scene.show(0, 2); for (let i = 0; i < 60; i++) scene.step(1 / 40); scene.draw({ yaw: YAW, tilt: TILT, sweep: -.3, glow: 1, ...studio }); canvas.classList.add('on');
    }
    const settled = f => new ResizeObserver(f).observe($('.hero-text')); // the words take their final size when their font arrives
    if (!moving) {
      still(); addEventListener('resize', still); settled(still);
      return null;
    }

    let near = true, running = false, born = 0, last = 0, held = early, yaw = 0, tilt = 0, over = null, seen = 0;
    const wake = () => { if (!paused && !running && !lost && !scene.bad) { running = true; last = 0; requestAnimationFrame(frame); } };
    let pausedAt = 0;
    control.onclick = () => {
      paused = !paused;
      control.classList.toggle('paused', paused);
      control.title = paused ? 'Play animation' : 'Pause animation';
      control.setAttribute('aria-label', control.title);
      if (paused) pausedAt = performance.now();
      else { born += performance.now() - pausedAt; last = 0; fit(); wake(); }
    };
    const spot = e => { const r = hero.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    hero.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { over = spot(e); seen = performance.now(); } }, { passive: true }); hero.addEventListener('pointerleave', () => { over = null; });
    hero.addEventListener('pointerdown', e => { if (scene.pins && !e.target.closest('a, button')) scene.touch(...spot(e)); }, { passive: true }); // a tap sends a ring through the pins
    function frame(now) {
      if (paused || !near || lost) { running = false; return; }
      if (scene.bad) { running = false; poster(); return; }
      requestAnimationFrame(frame); if (!scene.ready() || held) return; scene.pace(now);
      if (!born) { born = now; control.hidden = false; canvas.classList.add('on'); }
      const t = (now - born) / 1000, dt = last ? Math.min(.034, (now - last) / 1000) : .016, aside = ease(clamp((t - .25) / 2)); last = now; // straight on at first, then the camera steps aside and the depth shows
      yaw = lerp(yaw, (YAW + Math.sin(t * .31) * .07 + mouse.x * .18) * aside, .06); tilt = lerp(tilt, (TILT + Math.sin(t * .23) * .035 - mouse.y * .1) * aside, .06);
      scene.step(dt, over && now - seen < 2500 ? over : null);
      lastPose = { yaw, tilt, sweep: Math.sin(t * .37) * 1.5, glow: lerp(.25, 1, ease(clamp(t / .7))) };
      scene.draw({ ...lastPose, ...studio });
    }
    let timer; addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(() => { if (!paused) { fit(); wake(); } }, 120); });
    new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near) wake(); }).observe(hero); fit(); settled(() => { if (!paused) { fit(); wake(); } }); wake();
    return { ready: () => scene.ready(), get bad() { return scene.bad || lost; }, light() { held = false; }, hurry() { if (born) born = Math.min(born, performance.now() - 1200); } };
  }

  const soon = (el, f, near = '110%') => new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); f(); } }, { rootMargin: `0px 0px ${near} 0px` }).observe(el);
  const fetchJs = (src, done, fail) => { const s = document.createElement('script'); s.src = src; if (done) s.onload = done; if (fail) s.onerror = fail; document.head.append(s); };
  const lab = $('.lab');
  if (lab && getComputedStyle(lab).display !== 'none') soon(lab, () => fetchJs('/assets/js/flask.js', null, () => $('.about').classList.add('nolab')));

  const ride = $('#process');
  if (moving && ride && innerHeight >= 480) {
    ride.classList.add('ride');
    $('.steps li', ride).classList.add('now');
    soon(ride, () => fetchJs('/assets/js/trip.js', null, () => ride.classList.remove('ride')));
  }

  if (!moving) { if (hero) hall(false); return; }

  try {
    const nth = (list, from = 0) => list.forEach((el, i) => el.style.setProperty('--i', i + from));

    /* ================= The opening ================= */
    // The words are there from the start. While the scene is being made ready, the logo is drawn where the steel one will stand
    try { sessionStorage.setItem('opened', 1); } catch (e) { /* private window */ } // once a visit, not on every page load
    const first = hero && root.classList.contains('opening') && scrollY < 40, room = hero && hall(first);
    if (first && room) {
      measure();
      const big = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), size = () => { const u = place.half * 1.09; big.style.cssText = `width:${1.967 * u}px;left:${place.x - .9835 * u}px;top:${place.y - .55 * u}px`; };
      big.setAttribute('viewBox', '0 0 179 100'); big.setAttribute('class', 'vm opening-mark'); big.setAttribute('aria-hidden', 'true');
      big.append($('#vm path').cloneNode()); hero.prepend(big); size(); new ResizeObserver(() => { measure(); size(); }).observe($('.hero-text')); addEventListener('resize', size);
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

    /* ================= Things settle as they arrive ================= */
    // Pictures, cards and lists come up a little and their lines are drawn. Nothing is ever faded or hidden, so the page reads the same however fast it is scrolled.
    // Headings, the form and the working examples don't move at all
    const eye = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting || e.boundingClientRect.top < 0) { eye.unobserve(e.target); e.target.classList.remove('wait'); } }), { rootMargin: '0px 0px -4% 0px' });
    const settle = (s, kind) => { const l = $$(s); nth(l); l.forEach(el => { el.classList.add(kind); if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('wait'); eye.observe(el); } }); };
    settle('.scope > div, .jobs li', 'line');
    ['.picks li', '.creed > p, .creed > .btn', '.tile', '.ba-pics', '.sample', '.beside > a', '.path li', '.shots figure'].forEach(s => settle(s, 'rise'));
    // The films: fetched when they are near, moving only while in view. Whoever saves data keeps the still picture
    if (!(navigator.connection || {}).saveData) $$('.film[data-film]').forEach(box => soon(box, () => {
      const v = document.createElement('video'), src = `/assets/film/${box.dataset.film}.mp4`, show = e => e.target.classList.add('on');
      v.muted = v.playsInline = v.disablePictureInPicture = true; // once through, ending on the still it began with. Pointing at it plays it again
      v.setAttribute('aria-hidden', 'true'); v.src = src; v.addEventListener('timeupdate', show, { once: true }); box.append(v);
      const see = new IntersectionObserver(es => { if (!es.pop().isIntersecting) v.pause(); else if (!v.ended) v.play().catch(refused); }, { threshold: .25 }); see.observe(box);
      (box.closest('.tile') || box).addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && v.ended) v.play().catch(refused); });
      function refused(e) { // Safari plays no video while a phone or Mac saves power, but it shows the same file as a moving picture
        if (e.name !== 'NotAllowedError') return; see.disconnect(); v.remove(); const i = new Image(); i.alt = $('img', box).alt; i.setAttribute('aria-hidden', 'true'); i.onload = show; i.onerror = () => i.remove(); i.src = src; box.append(i);
      }
    }, '35%'));
    // The pictures further down are fetched once the first screen is done, so none of them is ever an empty box
    const later = () => (window.requestIdleCallback || setTimeout)(() => $$('main img').forEach(i => { i.loading = 'eager'; }));
    if (!(navigator.connection || {}).saveData) { if (document.readyState === 'complete') later(); else addEventListener('load', later); }
    // Before and after: the line sways once, so it is clear that it moves
    const pics = $('.ba-pics'); if (pics) { const line = $('input', pics); let held = false; ['pointerdown', 'keydown'].forEach(k => line.addEventListener(k, () => { held = true; }, { once: true }));
    new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); const t0 = performance.now(), f = now => { const t = clamp((now - t0 - 500) / 2600); if (held) return; line.value = 50 + 22 * Math.sin(t * Math.PI * 2); line.dispatchEvent(new Event('input')); if (t < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }, { threshold: .55 }).observe(pics); }

  } catch (e) { give(e); }
})();
