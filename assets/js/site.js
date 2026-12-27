/* Vincent Mokua: the header, the contact form and the Nairobi clock. What moves on the page is in motion.js. */
(function () {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const hero = $('.hero'), bar = $('.bar');

  /* ================= Header ================= */
  // It takes the tone of whatever is under it: clear over the first screen and the journey, dark or light elsewhere
  const parts = $$('main > section, .end');
  let foot = null; // the part at the bottom edge
  function tone() {
    const y = bar.offsetHeight + 1, under = parts.filter(s => s.getBoundingClientRect().top <= y).pop() || hero;
    const clear = under === hero || under.matches('.ride'), dark = under.classList.contains('dark');
    bar.classList.toggle('past', !clear && !dark); bar.classList.toggle('over', !clear && dark);
    // An iPhone paints the strip behind its address bar in the colour of the page itself, so that follows too
    const low = parts.filter(s => s.getBoundingClientRect().top < innerHeight - 2).pop() || hero;
    if (low !== foot) { foot = low; document.documentElement.style.backgroundColor = low.classList.contains('dark') ? '' : getComputedStyle(low).backgroundColor; }
  }
  // The menu marks the part of the page you are in
  const links = $$('.bar nav a'), named = links.map(a => $(a.getAttribute('href')));
  function here() {
    const y = innerHeight * .4, i = named.findIndex(s => { const r = s.getBoundingClientRect(); return r.top <= y && r.bottom > y; });
    links.forEach((a, k) => { if (k === i) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
  }
  addEventListener('scroll', here, { passive: true }); addEventListener('resize', here); here();
  // On small screens it opens under the header
  const menu = $('.menu'), show = on => { bar.classList.toggle('open', on); menu.setAttribute('aria-expanded', on); menu.textContent = on ? 'Close' : 'Menu'; };
  menu.addEventListener('click', () => show(!bar.classList.contains('open')));
  links.forEach(a => a.addEventListener('click', () => show(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && bar.classList.contains('open')) { show(false); menu.focus(); } });
  document.addEventListener('pointerdown', e => { if (!bar.contains(e.target)) show(false); });
  bar.addEventListener('focusout', e => { if (e.relatedTarget && !bar.contains(e.relatedTarget)) show(false); });
  let from = 0; menu.addEventListener('click', () => { from = scrollY; });
  addEventListener('scroll', () => { if (Math.abs(scrollY - from) > 60) show(false); }, { passive: true });
  addEventListener('scroll', tone, { passive: true }); addEventListener('resize', tone); tone();

  /* ================= My Portfolio: one project at a time ================= */
  const work = $('#work'), list = $('.cases', work), cases = $$('.case', work);
  if (cases.length > 1) {
    const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#${k}"/></svg>`, make = (tag, o) => Object.assign(document.createElement(tag), o);
    const index = make('div', { className: 'index' }), pager = make('div', { className: 'pager' }), count = make('span', {}); index.setAttribute('role', 'tablist'); index.setAttribute('aria-label', 'Projects');
    let on = -1;
    const tabs = cases.map((c, i) => {
      const k = c.dataset.key, b = make('button', { type: 'button', id: 'tab-' + k, textContent: $('h3', c).textContent }); b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', c.id = 'case-' + k);
      c.setAttribute('role', 'tabpanel'); c.setAttribute('aria-labelledby', b.id); b.addEventListener('click', () => open(i)); index.append(b); return b;
    });
    const step = d => open((on + d + cases.length) % cases.length, d);
    [['Previous project', 'i-prev', -1], ['Next project', 'i-next', 1]].forEach(([t, k, d]) => { const b = make('button', { type: 'button', innerHTML: icon(k) }); b.setAttribute('aria-label', t); b.addEventListener('click', () => step(d)); pager.append(b); });
    pager.firstChild.after(count);
    function open(i, way = i - on) {
      if (i === on) return; const first = on < 0; on = i; const c = cases[i], look = getComputedStyle(c);
      cases.forEach((o, k) => o.classList.toggle('now', k === i)); tabs.forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
      c.style.setProperty('--from', way < 0 ? '-40px' : '40px'); c.style.setProperty('--turn', way < 0 ? -1 : 1); count.textContent = `${i + 1} of ${cases.length}`;
      ['--tone', '--lamp'].forEach(k => work.style.setProperty(k, look.getPropertyValue(k)));
      if (!first) { const b = tabs[i]; index.scrollTo({ left: b.offsetLeft - (index.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' }); }
      work.dispatchEvent(new CustomEvent('project', { detail: i }));
    }
    index.addEventListener('keydown', e => {
      const to = { ArrowRight: on + 1, ArrowLeft: on - 1, Home: 0, End: cases.length - 1 }[e.key]; if (to === undefined) return;
      e.preventDefault(); const i = (to + cases.length) % cases.length; open(i, e.key === 'ArrowLeft' ? -1 : 1); tabs[i].focus({ preventScroll: true });
    });
    let x = 0, y = 0; // a swipe across the pictures
    list.addEventListener('touchstart', e => { x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true });
    list.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.6) step(dx < 0 ? 1 : -1); }, { passive: true });
    $('.stage-top', work).append(index, pager); list.classList.add('tabbed'); open(0);
  }

  /* ================= Before and after ================= */
  const pics = $('.ba-pics'), line = $('input', pics), drag = () => pics.parentNode.style.setProperty('--x', line.value + '%');
  line.addEventListener('input', drag); drag();

  /* ================= The story behind the button ================= */
  const story = $('#story'), read = $('#read-story'); read.setAttribute('role', 'button'); read.setAttribute('aria-controls', 'story'); read.setAttribute('aria-expanded', 'false');
  const unfold = on => { story.open = on; read.setAttribute('aria-expanded', on); read.textContent = on ? 'Close my story' : 'Read my story and credentials'; };
  const toggle = e => { e.preventDefault(); unfold(!story.open); if (story.open) story.scrollIntoView({ block: innerWidth > 820 ? 'nearest' : 'start' }); };
  read.addEventListener('click', toggle); read.addEventListener('keydown', e => { if (e.key === ' ') toggle(e); });
  if (location.hash === '#story') unfold(true);

  /* ================= Start your project ================= */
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
  // One question at a time. Without this script they simply follow each other. Every step tells the brief beside it what to show
  const asks = $$('.ask', form), next = $('.next', form), back = $('.back', form), send = $('.send', form), tell = type => fill(type);
  let at = 0;
  // The brief beside the form: what is ticked, who it is from, and the message
  function fill(type) {
    const on = $$('input[name=about]:checked', form).map(i => i.value), who = field.name.value.trim();
    if (type === 'sent') { brief.classList.replace('sending', 'sent'); return; } // it keeps what it says
    $$('.needs [data-for]', brief).forEach(li => li.classList.toggle('on', on.includes(li.dataset.for)));
    $('.who', brief).textContent = who || 'You'; $('.words', brief).textContent = field.message.value.trim();
    brief.classList.toggle('sending', type === 'sending'); brief.classList.remove('sent');
  }
  form.addEventListener('input', () => fill()); form.addEventListener('change', () => fill());
  const brief = $('.brief'), single = () => form.offsetTop >= brief.offsetTop + brief.offsetHeight - 4, above = (quick, el = asks[at]) => { // brings the question under the header; the brief itself, when it is being sent
    const one = el === brief && single(), y = (el === brief && !one ? asks[at] : el).getBoundingClientRect().top - bar.offsetHeight - 20;
    if (one || y < 0 || y > innerHeight * .6) scrollBy({ top: y, behavior: quick ? 'instant' : 'auto' });
  };
  function ask(i, focus) {
    form.style.setProperty('--from', i < at ? '-40px' : '40px'); at = i;
    asks.forEach((a, k) => { a.classList.toggle('now', k === i); $$('.count i', form)[k].classList.toggle('on', k <= i); });
    back.hidden = !i; next.hidden = i === asks.length - 1; send.hidden = !next.hidden; note.textContent = ''; tell('step');
    // On a phone the keyboard stays away until a field is tapped
    if (focus) ((matchMedia('(pointer: fine)').matches && $('textarea, input:not([type=checkbox])', asks[i])) || $('legend', asks[i])).focus({ preventScroll: true });
    if (focus) above();
  }
  asks.forEach((a, i) => { const s = document.createElement('span'); s.className = 'heard'; s.textContent = `Question ${i + 1} of ${asks.length}: `; $('legend', a).prepend(s); });
  function check(keys) { // the first thing missing, or nothing
    let first = null;
    keys.forEach(k => { const el = field[k], m = bad[k](el.value.trim()); if (m) { el.setAttribute('aria-invalid', 'true'); first = first || [el, m]; } else el.removeAttribute('aria-invalid'); });
    if (first) { const i = asks.findIndex(a => a.contains(first[0])); if (i !== at) ask(i); say(first[1]); first[0].focus(); }
    return !first;
  }
  const onward = () => { if (at !== 1 || check(['message'])) ask(at + 1, true); };
  next.addEventListener('click', onward); back.addEventListener('click', () => ask(at - 1, true));
  form.classList.add('stepped'); ask(0);
  // "I need this" under a service ticks it here
  $$('[data-need]').forEach(a => a.addEventListener('click', () => { const box = $$('input[name=about]', form).find(i => i.value === a.dataset.need); if (form.classList.contains('done')) again(); ask(0); box.checked = true; tell('step'); }));
  function again() { form.classList.remove('done'); form.style.minHeight = ''; ask(0); tell('again'); }

  Object.entries(field).forEach(([k, el]) => el.addEventListener('input', () => { if (!bad[k](el.value.trim())) el.removeAttribute('aria-invalid'); }));
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (at < asks.length - 1) { onward(); return; } // Enter, in a question that is not the last
    if (!check(['message', 'name', 'email'])) return;
    send.disabled = back.disabled = true; send.textContent = 'Sending'; note.textContent = ''; tell('sending');
    if (matchMedia('(pointer: coarse)').matches) document.activeElement.blur(); above(false, brief); // the keyboard goes, the brief is seen leaving
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 15000);
    try {
      const data = Object.fromEntries(new FormData(form)); data.about = about() || 'Not said'; data.budget = data.budget.trim() || 'Not said';
      const r = await fetch(`https://formsubmit.co/ajax/${MAIL}`, {
        method: 'POST', signal: stop.signal,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data)
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || String(j.success) !== 'true') throw new Error(j.message || r.status);
      const who = field.name.value.trim().split(/\s+/)[0]; tell('sent'); form.style.minHeight = form.offsetHeight + 'px'; form.reset(); form.classList.add('done');
      say(`Thank you, ${who}. Your message is in my inbox and I’ll reply by email.`);
      const more = document.createElement('button'); more.type = 'button'; more.className = 'btn btn-line'; more.textContent = 'Send another'; more.addEventListener('click', () => { again(); $('legend', asks[0]).focus({ preventScroll: true }); above(); }); note.append(more); above(false, note);
    } catch (err) {
      console.warn('Form:', err.message); tell('failed');
      const s = encodeURIComponent('Message from your website'), b = encodeURIComponent(letter());
      say('That didn’t go through. Send it by', [['email', `mailto:${MAIL}?subject=${s}&body=${b}`], ['WhatsApp', `https://wa.me/${WA}?text=${b}`]]);
    } finally { clearTimeout(timer); send.disabled = back.disabled = false; send.textContent = 'Send message'; }
  });

  /* ================= Contact ================= */
  // The availability line names a month, so it must not outlive it
  const slots = $('#slots');
  if (Date.now() > Date.parse(slots.dataset.until + 'T23:59:59+03:00')) slots.textContent = 'Taking on new projects.';

  const away = -new Date().getTimezoneOffset() - 180; // minutes between here and Nairobi
  const hour = h => { const v = ((h * 60 + away) % 1440 + 1440) % 1440, H = Math.floor(v / 60), M = v % 60; return `${H % 12 || 12}${M ? ':' + String(M).padStart(2, '0') : ''} ${H < 12 ? 'am' : 'pm'}`; };
  const overlap = away ? ` I take calls from 8 am to 9 pm here, which is ${hour(8)} to ${hour(21)} where you are.` : '';
  const clock = $('#clock');
  function tickClock() {
    const now = new Date(), at = o => new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Nairobi', ...o }).format(now);
    const h = +at({ hour: '2-digit', hourCycle: 'h23' });
    const open = h >= 8 && h < 21; $$('.call .now').forEach(e => { e.hidden = !open; }); // “Call me now” only while it is daytime here
    clock.textContent = `It’s ${at({ hour: 'numeric', minute: '2-digit', hour12: true })} in Nairobi. ` + (open ? 'Good time to call.' : 'It’s late here, so a message works better.') + overlap;
  }
  tickClock(); setInterval(tickClock, 20000);
})();
