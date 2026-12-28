/* Vincent Mokua: the header, the case study tabs, the enquiry forms and the Nairobi clock, on every page. What moves is in motion.js. */
(function () {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const bar = $('.bar'), first = $('main > section'), path = location.pathname, WA = '254724093238';
  const store = { // answers last as long as the tab does. A private window may refuse, and then they simply don't
    get(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { if (v) sessionStorage.setItem(k, JSON.stringify(v)); else sessionStorage.removeItem(k); } catch (e) { /* nothing to do */ } }
  };
  if (path === '/' && location.hash === '#stack') location.replace('/engineering/'); // where the Engineering Snapshot went

  /* ================= What an analytics service could count ================= */
  // Nothing leaves the browser: no service is connected yet. Never add names, contact details, budgets or message text here
  const track = (event, more) => { (window.dataLayer = window.dataLayer || []).push({ event, ...more }); };
  const page = path.match(/^\/(services|work)\/([\w-]+)\/$/);
  if (page) track(page[1] === 'work' ? 'view_case_study' : 'view_service', { slug: page[2] });
  document.addEventListener('click', e => {
    const a = e.target.closest('a'); if (!a) return;
    if (a.dataset.try) track('open_demo', { slug: a.dataset.try });
    else if (a.dataset.live) track('click_live_project', { slug: a.dataset.live });
    else if (a.hostname === 'cal.com') track('click_booking');
    else if (a.hostname === 'wa.me') track('click_whatsapp');
  });
  $$('[data-demo]').forEach(d => d.addEventListener('click', () => track('use_demo', { demo: d.dataset.demo }), { once: true }));

  /* ================= Header ================= */
  // It takes the tone of whatever is under it: clear over the first screen, dark or light elsewhere
  const parts = $$('main > section, .end');
  let foot = null; // the part at the bottom edge
  function tone() {
    const y = bar.offsetHeight + 1, under = parts.filter(s => s.getBoundingClientRect().top <= y).pop() || first;
    const clear = under === first && scrollY < 8, dark = under.classList.contains('dark');
    bar.classList.toggle('past', !clear && !dark); bar.classList.toggle('over', !clear && dark);
    // An iPhone paints the strip behind its address bar in the colour of the page itself, so that follows too
    const low = parts.filter(s => s.getBoundingClientRect().top < innerHeight - 2).pop() || first;
    if (low !== foot) { foot = low; document.documentElement.style.backgroundColor = low.classList.contains('dark') ? '' : getComputedStyle(low).backgroundColor; }
  }
  // The menu marks the page you are on or, on the first page, the part you are in
  const links = $$('.bar nav a'), named = links.map(a => a.getAttribute('href')[0] === '#' ? $(a.getAttribute('href')) : null);
  links.forEach(a => { const to = new URL(a.href); if (path !== '/' && (to.pathname === '/' ? path.startsWith('/' + to.hash.slice(1) + '/') : path.startsWith(to.pathname))) a.setAttribute('aria-current', path === to.pathname ? 'page' : 'true'); });
  function here() {
    const y = innerHeight * .4, i = named.findIndex(s => { if (!s) return false; const r = s.getBoundingClientRect(); return r.top <= y && r.bottom > y; });
    links.forEach((a, k) => { if (k === i) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
  }
  if (named.some(Boolean)) { addEventListener('scroll', here, { passive: true }); addEventListener('resize', here); here(); }
  // On small screens it opens under the header
  const menu = $('.menu'), show = on => { bar.classList.toggle('open', on); menu.setAttribute('aria-expanded', on); menu.textContent = on ? 'Close' : 'Menu'; };
  let from = 0;
  menu.addEventListener('click', () => { show(!bar.classList.contains('open')); from = scrollY; });
  links.forEach(a => a.addEventListener('click', () => show(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && bar.classList.contains('open')) { show(false); menu.focus(); } });
  document.addEventListener('pointerdown', e => { if (!bar.contains(e.target)) show(false); });
  bar.addEventListener('focusout', e => { if (e.relatedTarget && !bar.contains(e.relatedTarget)) show(false); });
  addEventListener('scroll', () => { if (Math.abs(scrollY - from) > 60) show(false); }, { passive: true });
  addEventListener('scroll', tone, { passive: true }); addEventListener('resize', tone); tone();

  /* ================= Case studies: one project at a time ================= */
  const work = $('#work');
  if (work) {
    const list = $('.cases', work), cases = $$('.case', work);
    const make = (tag, o) => Object.assign(document.createElement(tag), o);
    const index = make('div', { className: 'index' }); index.setAttribute('role', 'tablist'); index.setAttribute('aria-label', 'Projects');
    let on = -1;
    const tabs = cases.map((c, i) => {
      const k = c.dataset.key, b = make('button', { type: 'button', id: 'tab-' + k, textContent: c.dataset.name }); b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', c.id = 'case-' + k);
      c.setAttribute('role', 'tabpanel'); c.setAttribute('aria-labelledby', b.id); b.addEventListener('click', () => open(i)); index.append(b); return b;
    });
    const step = d => open((on + d + cases.length) % cases.length, d);
    function open(i, way = i - on) {
      if (i === on) return; const start = on < 0; on = i; const c = cases[i], look = getComputedStyle(c);
      cases.forEach((o, k) => o.classList.toggle('now', k === i)); tabs.forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
      c.style.setProperty('--from', way < 0 ? '-40px' : '40px'); c.style.setProperty('--turn', way < 0 ? -1 : 1);
      ['--tone', '--lamp'].forEach(k => work.style.setProperty(k, look.getPropertyValue(k)));
      if (!start) { const b = tabs[i]; index.scrollTo({ left: b.offsetLeft - (index.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' }); }
      work.dispatchEvent(new CustomEvent('project', { detail: i }));
    }
    index.addEventListener('keydown', e => {
      const to = { ArrowRight: on + 1, ArrowLeft: on - 1, Home: 0, End: cases.length - 1 }[e.key]; if (to === undefined) return;
      e.preventDefault(); const i = (to + cases.length) % cases.length; open(i, e.key === 'ArrowLeft' ? -1 : 1); tabs[i].focus({ preventScroll: true });
    });
    let x = 0, y = 0; // a swipe across the pictures
    list.addEventListener('touchstart', e => { x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true });
    list.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.6) step(dx < 0 ? 1 : -1); }, { passive: true });
    $('.stage-top', work).append(index); list.classList.add('tabbed'); open(0);
  }

  /* ================= Before and after ================= */
  const pics = $('.ba-pics');
  if (pics) { const line = $('input', pics), drag = () => pics.parentNode.style.setProperty('--x', line.value + '%'); line.addEventListener('input', drag); drag(); }

  /* ================= What both forms share ================= */
  const isMail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), firstName = v => v.trim().split(/\s+/)[0];
  const NAME = 'Add your name so I know who’s writing.', MAIL = 'Enter an email address I can reply to.';
  function mark(el, text) { // the message stands beside the answer it is about
    $('#' + el.getAttribute('aria-describedby').split(' ')[0]).textContent = text;
    if (text) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
  }
  // Sends the answers by Formspree. It counts as sent only when Formspree says so. When no answer comes in time, nobody knows: the service used before delivered a message two minutes after the page had given up. So: true, false or null for unsure
  async function post(form, data) {
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 45000), slow = setTimeout(() => { $('.note', form).textContent = 'Still sending. Please keep this page open.'; }, 6000);
    try {
      const r = await fetch(form.action, {
        method: 'POST', signal: stop.signal, headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data)
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.ok) throw new Error(j.error || (j.errors || []).map(e => e.message).join(', ') || r.status);
      return true;
    } catch (e) { console.warn('Form:', e.message); return e.name === 'AbortError' ? null : false; } finally { clearTimeout(timer); clearTimeout(slow); }
  }
  const inbox = form => form.dataset.mail;
  // The email's subject says who wrote and what for, so Gmail keeps every enquiry apart: "Custom software enquiry from Asha Njeri, Baraka Safaris"
  const titled = (what, ...who) => `${what} enquiry from ${who.map(v => (v || '').trim().replace(/\s+/g, ' ').slice(0, 60)).filter(Boolean).join(', ')}`;
  const wanted = list => { const s = list.length < 3 ? list.map(v => v.replace(/^(An?|I need) /, '').toLowerCase()).join(' and ') : ''; return s ? s[0].toUpperCase() + s.slice(1) : 'Project'; };
  function sorry(note, form, subject, text, unsure) { // nothing typed is lost: it can be tried again, or go another way with the words filled in
    const link = (t, href, blank) => { const a = Object.assign(document.createElement('a'), { textContent: t, href }); if (blank) { a.target = '_blank'; a.rel = 'noopener'; } return a; }, body = encodeURIComponent(text);
    note.replaceChildren(unsure ? 'I can’t tell whether your message arrived, because the mail service is slow to answer. To be sure, send it on ' : 'Your message hasn’t gone through. Your answers are still here. Try again or contact me on ', link('WhatsApp', `https://wa.me/${WA}?text=${body}`, true), ' or by ', link('email', `mailto:${inbox(form)}?subject=${encodeURIComponent(subject)}&body=${body}`), ', with your answers already filled in.');
  }

  /* ================= The project form ================= */
  // One question at a time, beside a brief that writes itself. Without this script the questions simply follow each other
  const form = $('#form');
  if (form) (function () {
    const KEY = 'brief', note = $('.note', form), brief = $('.brief'), asks = $$('.ask', form), boxes = $$('input[name=about]', form);
    const next = $('.next', form), back = $('.back', form), send = $('.send', form), onwards = ['Describe the task', 'Add your contact details'], promise = $('.promise', form), step = $('.count b', form);
    const f = { message: $('#f-msg'), budget: $('#f-budget'), other: $('#f-other'), timing: $('#f-when'), name: $('#f-name'), email: $('#f-email'), business: $('#f-firm'), website: $('#f-site') };
    const val = k => f[k].value.trim(), about = () => boxes.filter(i => i.checked).map(i => i.value), money = () => val('other') || val('budget');
    let at = 0, begun = false, busy = false;
    const reached = new Set();

    function fill() { // the brief beside the form
      const on = about();
      $$('.needs [data-for]', brief).forEach(li => li.classList.toggle('on', on.includes(li.dataset.for)));
      $('.from', brief).textContent = [val('name'), val('business')].filter(Boolean).join(', ') || 'You';
      $('.words', brief).textContent = val('message'); $('.money', brief).textContent = money() || 'Not specified'; $('.when', brief).textContent = val('timing') || 'Not specified';
      $$('.edit', brief).forEach(b => { b.hidden = at <= +b.dataset.to; });
      brief.classList.toggle('begun', at > 0 || !!val('message')); // on a phone it stays short until there is something in it
    }
    const keep = () => store.set(KEY, { about: about(), at, ...Object.fromEntries(Object.keys(f).map(k => [k, f[k].value])) });
    function changed(e) {
      if (!begun) { begun = true; track('start_project_enquiry'); }
      if (e.target.name === 'about') $('#e-about').textContent = ''; const k = Object.keys(f).find(n => f[n] === e.target); if (k && f[k].hasAttribute('aria-invalid') && !wrong(k)) mark(f[k], '');
      brief.classList.remove('sent'); fill(); keep();
    }
    form.addEventListener('input', changed); form.addEventListener('change', changed);

    const wrong = k => k === 'message' ? (val(k) ? '' : 'Describe the task in a line or two.') : k === 'name' ? (val(k) ? '' : NAME) : k === 'email' ? (isMail(val(k)) ? '' : MAIL) : '';
    function check(i) { // is this question answered? If not, say what is missing beside it
      if (i === 0) { const ok = about().length > 0; $('#e-about').textContent = ok ? '' : 'Choose a service or select “I need advice” to continue.'; if (!ok) { if (at) ask(0); boxes[0].focus(); } return ok; }
      let miss = null; (i === 1 ? ['message'] : ['name', 'email']).forEach(k => { const m = wrong(k); mark(f[k], m); if (m) miss = miss || f[k]; });
      if (miss) { if (at !== i) ask(i); miss.focus(); } return !miss;
    }
    const single = () => form.offsetTop >= brief.offsetTop + brief.offsetHeight - 4;
    function above(quick, el = asks[at]) { // brings the question under the header; the brief itself, when it is being sent
      const one = el === brief && single(), y = (el === brief && !one ? asks[at] : el).getBoundingClientRect().top - bar.offsetHeight - 20;
      if (one || y < 0 || y > innerHeight * .6) scrollBy({ top: y, behavior: quick ? 'instant' : 'auto' });
    }
    function ask(i, focus) {
      form.style.setProperty('--from', i < at ? '-40px' : '40px'); at = i;
      asks.forEach((a, k) => { a.classList.toggle('now', k === i); $$('.count i', form)[k].classList.toggle('on', k <= i); });
      back.hidden = !i; next.hidden = i === asks.length - 1; next.textContent = onwards[i] || ''; send.hidden = promise.hidden = !next.hidden; step.textContent = `Step ${i + 1} of ${asks.length}`; note.textContent = ''; fill();
      if (!focus) return;
      // On a phone the keyboard stays away until a field is tapped
      ((matchMedia('(pointer: fine)').matches && $('textarea, input:not([type=checkbox])', asks[i])) || $('legend', asks[i])).focus({ preventScroll: true }); above();
    }
    const move = i => { ask(i, true); keep(); };
    const onward = () => { if (!check(at)) return; if (!reached.has(at)) { reached.add(at); track('complete_enquiry_step', { step: at + 1 }); } move(at + 1); };
    asks.forEach((a, i) => { const s = document.createElement('span'); s.className = 'heard'; s.textContent = `Step ${i + 1} of ${asks.length}: `; $('legend', a).prepend(s); });
    next.addEventListener('click', onward); back.addEventListener('click', () => move(at - 1));
    $$('.edit', brief).forEach(b => b.addEventListener('click', () => move(+b.dataset.to)));
    form.classList.add('stepped');

    function again() { form.classList.remove('done'); form.style.minHeight = ''; brief.classList.remove('sent'); reached.clear(); begun = false; ask(0); }
    function need(v) { const box = boxes.find(i => i.value === v); if (!box) return false; if (form.classList.contains('done')) again(); ask(0); box.checked = true; $('#e-about').textContent = ''; fill(); keep(); return true; }
    // What was typed before a reload or on another page comes back, in this tab only
    const old = store.get(KEY);
    if (old) { boxes.forEach(b => { b.checked = (old.about || []).includes(b.value); }); Object.keys(f).forEach(k => { if (old[k]) f[k].value = old[k]; }); }
    ask(old && old.at > 0 && old.at < asks.length && about().length ? old.at : 0);
    // A service button ticks its service here; from another page the address carries it. It can be changed like any other answer
    $$('[data-need]').forEach(a => a.addEventListener('click', () => need(a.dataset.need)));
    const asked = new URLSearchParams(location.search).get('need'); if (asked) need(asked);

    const letter = () => [val('message'), '', `I need: ${about().join(', ')}`, money() && `Budget: ${money()}`, val('timing') && `Timing: ${val('timing')}`, val('website') && `Current website: ${val('website')}`, `From: ${[val('name'), val('business'), val('email')].filter(Boolean).join(', ')}`].filter((l, i) => l || i === 1).join('\n');
    form.addEventListener('submit', async e => {
      e.preventDefault(); if (busy) return; // one brief, sent once
      if (at < asks.length - 1) { onward(); return; } // Enter, in a question that is not the last
      if (![0, 1, 2].every(check)) return;
      busy = true; send.disabled = back.disabled = true; send.textContent = 'Sending'; note.textContent = ''; brief.classList.add('sending');
      if (matchMedia('(pointer: coarse)').matches) document.activeElement.blur(); above(false, brief); // the keyboard goes, the brief is seen leaving
      const raw = Object.fromEntries(new FormData(form)), data = { needs: about().join(', '), message: raw.message, budget: raw.budget_other || raw.budget || 'Not specified', timing: raw.timing || 'Not specified', name: raw.name, email: raw.email, business: raw.business || 'Not specified', website: raw.website || 'Not specified', _gotcha: raw._gotcha, subject: titled(wanted(about()), raw.name, raw.business) };
      const ok = await post(form, data);
      busy = false; send.disabled = back.disabled = false; send.textContent = 'Request a proposal'; brief.classList.remove('sending');
      if (!ok) { sorry(note, form, 'My project brief', letter(), ok === null); above(false, note); return; }
      track('submit_project_enquiry'); store.set(KEY, null); brief.classList.add('sent');
      const more = Object.assign(document.createElement('button'), { type: 'button', className: 'btn btn-line', textContent: 'Send another' });
      form.style.minHeight = form.offsetHeight + 'px'; note.replaceChildren(`Thank you, ${firstName(raw.name)}. I’ve received your project brief and will reply by email within 24 hours.`, more);
      form.reset(); form.classList.add('done'); $$('.edit', brief).forEach(b => { b.hidden = true; });
      more.addEventListener('click', () => { again(); $('legend', asks[0]).focus({ preventScroll: true }); above(); }); above(false, note);
    });
  })();

  /* ================= The recruiters' form ================= */
  const role = $('#role-form');
  if (role) {
    const f = { name: $('#r-name'), email: $('#r-email'), message: $('#r-msg') }, note = $('.note', role), send = $('.send', role);
    const wrong = { name: v => v ? '' : NAME, email: v => isMail(v) ? '' : MAIL, message: v => v ? '' : 'Tell me about the role in a line or two.' };
    Object.entries(f).forEach(([k, el]) => el.addEventListener('input', () => { if (el.hasAttribute('aria-invalid') && !wrong[k](el.value.trim())) mark(el, ''); }));
    const seen = () => { const y = note.getBoundingClientRect().top - bar.offsetHeight - 20; if (y < 0 || y > innerHeight * .6) scrollBy({ top: y }); }; // the form shrinks once it is sent, so the answer is brought back under the header
    role.addEventListener('submit', async e => {
      e.preventDefault(); if (send.disabled) return;
      const miss = Object.entries(f).filter(([k, el]) => { const m = wrong[k](el.value.trim()); mark(el, m); return m; }); if (miss.length) { miss[0][1].focus(); return; }
      if (matchMedia('(pointer: coarse)').matches) document.activeElement.blur(); // the keyboard goes
      send.disabled = true; send.textContent = 'Sending'; note.textContent = '';
      const data = Object.fromEntries(new FormData(role)); data.subject = titled('Role or contract', data.name, data.company); const ok = await post(role, data); send.disabled = false; send.textContent = 'Send enquiry';
      if (!ok) { sorry(note, role, 'A role or contract', `${data.message}\n\nFrom: ${[data.name, data.company, data.email].filter(Boolean).join(', ')}`, ok === null); seen(); return; }
      role.reset(); role.classList.add('done'); note.textContent = `Thank you, ${firstName(data.name)}. I’ve received your message and will reply by email.`; seen();
    });
  }

  /* ================= Contact ================= */
  const slots = $('#slots'), clock = $('#clock');
  // The availability line names a month, so it must not outlive it
  if (slots && Date.now() > Date.parse(slots.dataset.until + 'T23:59:59+03:00')) slots.textContent = 'Taking on new projects.';
  if (clock) {
    const away = -new Date().getTimezoneOffset() - 180; // minutes between here and Nairobi
    const hour = h => { const v = ((h * 60 + away) % 1440 + 1440) % 1440, H = Math.floor(v / 60), M = v % 60; return `${H % 12 || 12}${M ? ':' + String(M).padStart(2, '0') : ''} ${H < 12 ? 'am' : 'pm'}`; };
    const overlap = away ? ` I take calls from 8 am to 9 pm here, which is ${hour(8)} to ${hour(21)} where you are.` : '';
    const tick = () => {
      const now = new Date(), at = o => new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Nairobi', ...o }).format(now);
      const h = +at({ hour: '2-digit', hourCycle: 'h23' }), open = h >= 8 && h < 21; $$('.call .now').forEach(e => { e.hidden = !open; }); // “Call me now” only while it is daytime here
      clock.textContent = `It’s ${at({ hour: 'numeric', minute: '2-digit', hour12: true })} in Nairobi. ` + (open ? 'Good time to call.' : 'It’s late here, so a message works better.') + overlap;
    };
    tick(); setInterval(tick, 20000);
  }
})();
