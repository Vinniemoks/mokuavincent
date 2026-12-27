/* Vincent Mokua: the header, the contact form and the Nairobi clock. What moves on the page is in motion.js. */
(function () {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const hero = $('.hero'), bar = $('.bar');

  /* ================= Header ================= */
  // It takes the tone of whatever is under it: clear over the hall, the pinned portfolio and the journey, dark or light elsewhere
  const parts = $$('main > section, .end');
  function tone() {
    const y = bar.offsetHeight + 1, under = parts.filter(s => s.getBoundingClientRect().top <= y).pop() || hero;
    const clear = under === hero || under.matches('.pin, .ride'), dark = under.classList.contains('dark');
    bar.classList.toggle('past', !clear && !dark); bar.classList.toggle('over', !clear && dark);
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

  const away = -new Date().getTimezoneOffset() - 180; // minutes between here and Nairobi
  const hour = h => { const v = ((h * 60 + away) % 1440 + 1440) % 1440, H = Math.floor(v / 60), M = v % 60; return `${H % 12 || 12}${M ? ':' + String(M).padStart(2, '0') : ''} ${H < 12 ? 'am' : 'pm'}`; };
  const overlap = away ? ` I take calls from 8 am to 9 pm here, which is ${hour(8)} to ${hour(21)} where you are.` : '';
  const clock = $('#clock');
  function tickClock() {
    const now = new Date(), at = o => new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Nairobi', ...o }).format(now);
    const h = +at({ hour: '2-digit', hourCycle: 'h23' });
    clock.textContent = `It’s ${at({ hour: 'numeric', minute: '2-digit', hour12: true })} in Nairobi. ` + (h >= 8 && h < 21 ? 'Good time to call.' : 'It’s late here, so a message works better.') + overlap;
  }
  tickClock(); setInterval(tickClock, 20000);
})();
