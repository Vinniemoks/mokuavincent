/* Three small working copies of what the projects do: an order by weight, a trip for a group, a repair with roles.
   The logic comes first and touches nothing on the page, so the checks on /engineering/ can run the very same code. */
(function () {
  'use strict';

  const kes = n => 'KSh ' + Math.round(n).toLocaleString('en-KE'), kg = n => Math.round(n * 100) / 100 + ' kg';

  /* ================= An order by weight. Prices from elitebutchery.co.ke, 28 December 2026 ================= */
  const CUTS = { beef: { name: 'Beef', price: 850, min: .5, step: .5 }, ribs: { name: 'Goat ribs', price: 950, min: .5, step: .5 }, kuku: { name: 'Kuku kienyeji', price: 980, min: 1, step: .5 }, fish: { name: 'Fish fillet', price: 1750, min: .5, step: .5 } };
  function Cart(cuts) { // it remembers weights, never prices
    const own = {};
    return {
      weight: id => own[id] || 0, ids: () => Object.keys(own),
      step(id, way) { const next = Math.round(((own[id] || 0) + way * cuts[id].step) * 100) / 100; if (way > 0) own[id] = Math.max(next, cuts[id].min); else if (next < cuts[id].min) delete own[id]; else own[id] = next; },
      line: id => cuts[id].price * (own[id] || 0), total() { return Object.keys(own).reduce((sum, id) => sum + this.line(id), 0); }
    };
  }

  /* ================= A trip for a group. Prices from elitetours.co.ke, 28 December 2026 ================= */
  const TRIPS = [{ id: 'mara', name: 'Maasai Mara safari', price: 15000, per: 'person' }, { id: 'amboseli', name: 'Amboseli safari', price: 15000, per: 'person' }, { id: 'diani', name: 'Diani Beach', price: 4500, per: 'person' }, { id: 'airport', name: 'Airport transfer', price: 1500, per: 'trip' }];
  const charge = (item, people) => item.price * (item.per === 'person' ? people : 1);
  const estimate = (ids, people) => TRIPS.filter(t => ids.includes(t.id)).reduce((sum, t) => sum + charge(t, people), 0);

  /* ================= A repair, and who may change it. The people and the flat are made up ================= */
  const STAGES = ['Submitted', 'Acknowledged', 'Scheduled', 'In progress', 'Completed', 'Closed'];
  const ROLES = { tenant: { name: 'Tenant in D4', sees: 'Their own repair, and every step it takes.' }, manager: { name: 'Property manager', sees: 'Every repair on the properties they look after.' }, other: { name: 'Another tenant', sees: 'Only the repairs they reported themselves.' } };
  const MOVES = [{ from: 0, to: 1, who: 'manager', say: 'Acknowledge it' }, { from: 1, to: 2, who: 'manager', say: 'Assign a plumber for Tuesday' }, { from: 2, to: 3, who: 'manager', say: 'Start the work' }, { from: 3, to: 4, who: 'manager', say: 'Mark it completed' }, { from: 4, to: 5, who: 'tenant', say: 'Confirm the tap is fixed' }];
  function Repair() {
    const past = [{ stage: 0, who: 'tenant' }];
    return {
      past, get stage() { return past[past.length - 1].stage; },
      ask(who) { return who === 'other' ? 404 : 200; }, // not yours: it doesn't even say that the repair exists
      moves(who) { return MOVES.filter(m => m.from === this.stage && m.who === who); },
      move(who, to) { if (this.ask(who) === 404) return 404; const m = MOVES.find(v => v.from === this.stage && v.to === to); if (!m || m.who !== who) return 403; past.push({ stage: to, who }); return 200; }
    };
  }

  /* ================= The checks shown on /engineering/ ================= */
  const CHECKS = {
    cart: [
      ['Half a kilo of beef at KSh 850 costs KSh 425', () => { const c = Cart(CUTS); c.step('beef', 1); return c.total() === 425; }],
      ['Ten half-kilo steps make exactly 5 kg', () => { const c = Cart(CUTS); for (let i = 0; i < 10; i++) c.step('beef', 1); return c.weight('beef') === 5; }],
      ['Going below the smallest size removes the cut', () => { const c = Cart(CUTS); c.step('kuku', 1); c.step('kuku', -1); return c.total() === 0 && !c.ids().length; }],
      ['A new price changes the total at once', () => { const cuts = { a: { price: 100, min: .5, step: .5 } }, c = Cart(cuts); c.step('a', 1); cuts.a.price = 200; return c.total() === 100; }]
    ],
    trip: [
      ['Three people on the Maasai Mara safari come to KSh 45,000', () => estimate(['mara'], 3) === 45000],
      ['The airport transfer stays KSh 1,500 for one or for six', () => estimate(['airport'], 1) === 1500 && estimate(['airport'], 6) === 1500],
      ['One more traveller adds KSh 15,000 to a safari with a transfer', () => estimate(['mara', 'airport'], 3) - estimate(['mara', 'airport'], 2) === 15000]
    ],
    repair: [
      ['A tenant can’t mark a repair completed', () => { const r = Repair(); [1, 2, 3].forEach(n => r.move('manager', n)); return r.move('tenant', 4) === 403 && r.stage === 3; }],
      ['Another tenant is told “not found”', () => Repair().move('other', 1) === 404],
      ['A step can’t be skipped', () => { const r = Repair(); return r.move('manager', 4) === 403 && r.stage === 0; }],
      ['Every change records who made it', () => { const r = Repair(); r.move('manager', 1); return r.past.length === 2 && r.past[1].who === 'manager'; }]
    ]
  };

  /* ================= On the page ================= */
  function el(tag, o, ...kids) { const { data, ...rest } = o || {}, e = Object.assign(document.createElement(tag), rest); Object.assign(e.dataset, data); e.append(...kids.filter(k => k !== null && k !== undefined)); return e; }
  const label = (e, t) => { e.setAttribute('aria-label', t); return e; };
  const button = (text, f, o) => { const b = el('button', { type: 'button', ...o }, text); b.addEventListener('click', f); return b; };
  function stepper(name, less, more) { const out = el('output', {}); return { out, box: el('div', { className: 'stepper' }, label(button('−', less), `Less: ${name}`), out, label(button('+', more), `More: ${name}`)) }; }

  // Each example is independent. Changing views keeps the visitor's choices.
  document.querySelectorAll('.switches').forEach(group => {
    const buttons = [...group.querySelectorAll('button')];
    buttons.forEach(b => b.addEventListener('click', () => {
      buttons.forEach(item => {
        item.setAttribute('aria-pressed', item === b);
        document.getElementById(item.getAttribute('aria-controls')).hidden = item !== b;
      });
    }));
  });

  const school = document.querySelector('.school');
  if (school) {
    const level = school.querySelector('select'), result = school.querySelector('output');
    const update = () => {
      school.querySelector('p').textContent = ['Which subjects would your child like help with?', 'Which exam board is your child following?', 'Which subjects will the student take at A level?', 'Which entrance exam is the student preparing for?'][level.selectedIndex];
      result.textContent = '';
    };
    level.addEventListener('change', update);
    school.querySelector('button').addEventListener('click', () => {
      result.textContent = 'I’d like to book a free assessment for ' + level.value.toLowerCase() + ' tuition. Please let me know the next available time.';
    });
    update();
  }

  // Illustrative units, monthly rent and payment received. A vacant unit has no invoice.
  const buildings = [
    [['D4',25000,25000], ['D5',25000,15000], ['D6',0,0], ['D7',30000,30000]],
    [['B1',22000,20000], ['B2',30000,30000], ['B3',32000,28000], ['B4',24000,24000]]
  ];
  document.querySelectorAll('.ledger').forEach(box => {
    const select = box.querySelector('select'), units = box.querySelector('.units');
    function render() {
      const rows = buildings[select.selectedIndex];
      const paid = rows.reduce((v,row) => v + row[2], 0);
      const due = rows.reduce((v,row) => v + row[1], 0) - paid;
      const metric = (title,value) => el('div', {}, title, el('b', {}, value));
      box.querySelector('.balances').replaceChildren(metric('Occupied', rows.filter(r => r[1]).length + ' / ' + rows.length), metric('Collected',kes(paid)), metric('Outstanding',kes(due)));
      function choose(i) {
        const [unit,rent,received] = rows[i];
        [...units.children].forEach((b,k) => b.setAttribute('aria-pressed', k === i));
        box.querySelector('output').textContent = unit + (rent ? ' · Active lease · ' + kes(rent) + ' monthly · ' + kes(received) + ' paid · ' + kes(rent-received) + ' due' : ' · Available to let · No active lease');
      }
      units.replaceChildren(...rows.map(([unit,rent,received],i) => {
        const b = button(unit, () => choose(i));
        b.append(el('small',{}, !rent ? 'Vacant' : received < rent ? 'Partial' : 'Paid'));
        return b;
      }));
      choose(0);
    }
    select.addEventListener('change', render);
    render();
  });
  const search = document.querySelector('.search-sample');
  if (search) {
    const slider = search.querySelector('input');
    function filter() {
      const amount = +slider.value;
      search.querySelector('output').textContent = kes(amount);
      const matches = [['D2',18000,1],['D4',25000,2],['D9',35000,3]].filter(row => row[1] <= amount);
      search.querySelector('div').replaceChildren(...matches.map(([unit,rent,beds]) =>
        el('p',{},el('b',{},unit + ' · Kasarani'), ' · ' + beds + ' bed · ' + kes(rent), el('small',{}, 'Deposit ' + kes(rent)))));
      if (!matches.length) search.querySelector('div').textContent = 'No matches. Try a higher rent limit.';
    }
    slider.addEventListener('input', filter);
    filter();
  }

  const DRAW = {
    cart(box) {
      const cart = Cart(CUTS), total = el('output', { className: 'total' }), echo = document.querySelector('[data-echo=cart]'); cart.step('beef', 1);
      const rows = Object.keys(CUTS).map(id => {
        const c = CUTS[id], price = el('span', { className: 'amount' }), s = stepper(c.name, () => { cart.step(id, -1); draw(); }, () => { cart.step(id, 1); draw(); });
        return { id, s, price, row: el('li', {}, el('div', { className: 'what' }, el('b', {}, c.name), el('small', {}, `${kes(c.price)} per kg`)), s.box, price) };
      });
      function draw() { rows.forEach(r => { const w = cart.weight(r.id); r.s.out.textContent = w ? kg(w) : 'None'; r.s.box.firstChild.disabled = !w; r.price.textContent = w ? kes(cart.line(r.id)) : ''; r.row.classList.toggle('in', !!w); }); total.textContent = kes(cart.total()); if (echo) echo.replaceChildren(...(cart.ids().length ? [...cart.ids().map(id => el('span', {}, `${CUTS[id].name}, ${kg(cart.weight(id))}: ${kes(cart.line(id))}`)), el('b', {}, `Total: ${kes(cart.total())}`)] : ['Nothing yet. Add a cut to start the order.'])); }
      box.append(el('p', { className: 'demo-top' }, 'Your order'), el('ul', {}, ...rows.map(r => r.row)), el('p', { className: 'sum' }, el('span', {}, 'Total before delivery'), total)); draw();
    },
    trip(box) {
      let people = 2; const picked = new Set(box.closest('.decision') ? ['mara', 'airport'] : ['mara']), total = el('output', { className: 'total' });
      const s = stepper('travellers', () => { people = Math.max(1, people - 1); draw(); }, () => { people = Math.min(6, people + 1); draw(); });
      const rows = TRIPS.map(t => {
        const tick = el('input', { type: 'checkbox', checked: picked.has(t.id) }), price = el('span', { className: 'amount' }); tick.addEventListener('change', () => { if (tick.checked) picked.add(t.id); else picked.delete(t.id); draw(); });
        return { t, price, row: el('li', {}, el('label', { className: 'what' }, tick, el('span', {}, el('b', {}, t.name), el('small', {}, `${kes(t.price)} per ${t.per}`))), price) };
      });
      function draw() { s.out.textContent = people === 1 ? '1 traveller' : `${people} travellers`; s.box.firstChild.disabled = people < 2; s.box.lastChild.disabled = people > 5; rows.forEach(r => { const on = picked.has(r.t.id); r.price.textContent = on ? kes(charge(r.t, people)) : ''; r.row.classList.toggle('in', on); }); total.textContent = kes(estimate([...picked], people)); }
      box.append(el('div', { className: 'demo-top' }, el('span', {}, 'Your trip'), s.box), el('ul', {}, ...rows.map(r => r.row)), el('p', { className: 'sum' }, el('span', {}, 'Estimate'), total)); draw();
    },
    repair(box) {
      let repair = Repair(), who = 'tenant'; const engineers = box.closest('.decision'), body = el('div', { className: 'repair' });
      const tabs = Object.keys(ROLES).map(k => button(ROLES[k].name, () => { who = k; draw(); }, { data: { role: k } }));
      function act(m) { repair.move(who, m.to); draw(); const b = body.querySelector('.act button'); if (b) b.focus(); else tabs.find(t => t.dataset.role === who).focus(); }
      function draw() {
        tabs.forEach(t => t.setAttribute('aria-pressed', t.dataset.role === who)); const sees = el('p', { className: 'sees' }, ROLES[who].sees);
        if (repair.ask(who) === 404) { body.replaceChildren(sees, engineers ? el('p', { className: 'none' }, el('b', {}, '404'), ' Repair not found.') : el('p', { className: 'none' }, 'This repair is private to the tenant and their property team.')); return; }
        const moves = repair.moves(who), next = MOVES.find(m => m.from === repair.stage), done = repair.stage === 5;
        body.replaceChildren(sees, el('p', { className: 'job' }, el('b', {}, 'Leaking kitchen tap'), el('small', {}, 'Flat D4. Water is dripping into the cupboard.')),
          el('ol', { className: 'stages' }, ...STAGES.map((s, i) => { const li = el('li', { className: i < repair.stage ? 'was' : i === repair.stage ? 'is' : '' }, el('span', {}, s), repair.past[i] ? el('small', {}, `by ${ROLES[repair.past[i].who].name.toLowerCase().replace('d4', 'D4')}`) : null); if (i === repair.stage) li.setAttribute('aria-current', 'step'); return li; })),
          el('div', { className: 'act' }, ...moves.map(m => button(m.say, () => act(m), { className: 'btn' })), done ? button('Start again', () => { repair = Repair(); draw(); }, { className: 'btn btn-line' }) : moves.length ? null : el('p', { className: 'wait-for' }, `Waiting for the ${next.who === 'manager' ? 'property manager' : 'tenant'}.`)));
      }
      const group = label(el('div', { className: 'roles' }, ...tabs), 'Look at this repair as'); group.setAttribute('role', 'group'); body.setAttribute('aria-live', 'polite'); box.append(el('p', { className: 'demo-top' }, 'One repair, seen by'), group, body); draw();
    }
  };
  document.querySelectorAll('[data-demo]').forEach(box => { label(box, 'A working example with sample data').setAttribute('role', 'group'); DRAW[box.dataset.demo](box); });
  document.querySelectorAll('[data-checks]').forEach(ul => ul.append(...CHECKS[ul.dataset.checks].map(([say, run]) => { let ok = false; try { ok = run(); } catch (e) { console.warn('Check:', say, e.message); } return el('li', { className: ok ? 'pass' : 'fail' }, el('b', {}, ok ? 'Passed' : 'Failed'), ' ' + say); })));
})();
