/* Reception Maths Academy: screens, game flow, progress and the grown-ups area. */
(() => {
  const $ = id => document.getElementById(id);
  const nextBtn = document.getElementById('nextBtn');
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const N = n => 'n' + n;
  const KEY = 'reception-maths-v2';
  const AGE_STAGE = { 3: 1, 4: 1, 5: 2, 6: 3, 7: 3 };
  const PRAISE = ['praise1', 'praise2', 'praise3', 'praise4', 'praise5', 'praise6', 'praise7', 'praise8'];
  const TRY = ['try1', 'try2', 'try3'];
  const BACK = { newplayer: 'players', menu: 'players', play: 'menu', done: 'menu', parent: 'players', songs: 'menu', sing: 'songs', stickers: 'menu', dweek: 'menu', dchant: 'menu', dcert: 'menu' };
  const NS = 'http://www.w3.org/2000/svg';
  const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Saved data ---------- */
  function freshData() { return { version: 2, settings: { voice: true, sfx: true, auto: true }, players: [], last: null }; }
  function newPlayer(name, avatar, age) {
    return { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name, avatar, age, stars: 0, topics: {}, created: Date.now(), last: null };
  }
  function load() {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    if (!d || !Array.isArray(d.players)) d = freshData();
    d.settings = Object.assign({ voice: true, sfx: true, auto: true, uk: true, gh: true, limit: 0, holiday: false }, d.settings);
    d.session = Object.assign({ used: 0, last: 0, hinted: false }, d.session);
    if (!d.migrated) {                              // bring over progress from the first version of the app
      d.migrated = true;
      try {
        const old = JSON.parse(localStorage.getItem('reception-maths-v1') || 'null');
        const L = old && old.Learner;
        const map = { 'Counting': 'counting', 'Number recognition': 'numbers', 'Addition': 'addition', 'Subtraction': 'subtraction', 'Number bonds': 'bonds', 'Shapes': 'shapes', 'Patterns': 'patterns', 'Comparisons': 'compare' };
        if (L && Object.values(L).some(r => r && r.attempts)) {
          const p = newPlayer('Learner', 'lion', 5);
          for (const k in map) if (L[k]) { p.topics[map[k]] = { stage: 2, attempts: L[k].attempts | 0, correct: L[k].correct | 0, recent: [], last: null }; p.stars += L[k].correct | 0; }
          d.players.push(p);
        }
      } catch (e) {}
    }
    return d;
  }
  let data = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} };
  const applySettings = () => { Voice.state.voice = data.settings.voice; Voice.state.sfx = data.settings.sfx; };
  applySettings(); save();

  function rec(p, t) {
    return p.topics[t] || (p.topics[t] = { stage: AGE_STAGE[p.age] || 1, attempts: 0, correct: 0, recent: [], last: null });
  }

  /* ---------- Static decoration ---------- */
  document.querySelectorAll('[data-icon]').forEach(b => b.insertAdjacentHTML('afterbegin', Art.icon(b.dataset.icon)));
  document.querySelectorAll('[data-owl]').forEach(o => { o.innerHTML = Art.owl(o.dataset.owl === 'sleep' ? 'sleep' : ''); });
  document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => { Voice.sfx('tap'); show(b.dataset.go); }));
  document.querySelector('.daily-ic').innerHTML = Art.topicIcon('daily');
  $('verSplash').textContent = 'Version ' + APP_VERSION;
  $('verParent').textContent = 'Reception Maths Academy · version ' + APP_VERSION;
  document.querySelector('#songsBtn .sb-ic').innerHTML = Art.icon('music');
  document.querySelector('#stickersBtn .sb-ic').innerHTML = Art.obj('star', '#fff');
  document.querySelector('#done .trophy').innerHTML = Art.obj('trophy');

  /* ---------- Screens ---------- */
  let current = 'splash';
  const enter = {};
  function show(id, push = true) {
    Voice.stop(); clearTimeout(autoTimer); layoutFn = null; stopSong();
    document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === id));
    current = id;
    if (push && id !== 'splash') history.pushState({ id }, '');
    if (enter[id]) enter[id]();
  }
  addEventListener('popstate', () => { const b = BACK[current]; if (b) show(b, false); });

  function toast(msg) {
    const t = $('toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2200);
  }
  function owlMood(mood) {
    document.querySelectorAll('.screen.active .owl').forEach(o => {
      o.classList.remove('happy', 'think'); void o.getBoundingClientRect(); o.classList.add(mood);
      clearTimeout(o._m); o._m = setTimeout(() => o.classList.remove(mood), 1200);
    });
  }
  const starHTML = n => Art.icon('star') + '<span>' + n + '</span>';

  /* Splash: first tap unlocks audio */
  $('startBtn').addEventListener('click', () => {
    Voice.unlock(); Voice.sfx('pop');
    // preload a small core set; everything else loads on demand from the offline store (decoding all clips would use too much memory)
    Voice.preload(['hello', 'new_player', 'choose_game', ...PRAISE, ...TRY, 'reveal', 'reveal_this', ...Array.from({ length: 11 }, (_, i) => 'n' + i)]);
    show(timeUp() ? 'rest' : data.players.length ? 'players' : 'newplayer');
  });

  /* Who is playing */
  enter.players = () => {
    const list = $('playerList'); list.replaceChildren();
    data.players.forEach(p => {
      const b = el('button', 'pcard', Art.avatar(p.avatar));
      const name = el('span'); name.textContent = p.name; b.append(name);
      b.append(el('small', null, starHTML(p.stars)));
      b.setAttribute('aria-label', p.name + ', ' + p.stars + ' stars');
      b.onclick = () => { Voice.sfx('tap'); player = p; data.last = p.id; save(); show('menu'); };
      list.append(b);
    });
    const add = el('button', 'pcard add', Art.icon('plus') + '<span>New player</span>');
    add.onclick = () => { Voice.sfx('tap'); show('newplayer'); };
    list.append(add);
    Voice.say(['hello']);
  };

  /* New player */
  let pickAvatar = 'lion', pickAge = 5;
  enter.newplayer = () => {
    $('pname').value = '';
    const used = data.players.map(p => p.avatar);
    pickAvatar = Art.AVATARS.find(a => !used.includes(a)) || 'lion'; pickAge = 5;
    const av = $('avatarPick'); av.replaceChildren();
    Art.AVATARS.forEach(a => {
      const b = el('button', null, Art.avatar(a)); b.setAttribute('role', 'radio'); b.setAttribute('aria-label', a); b.dataset.v = a;
      b.onclick = () => { pickAvatar = a; Voice.sfx('pop'); mark(av, a); };
      av.append(b);
    });
    const ag = $('agePick'); ag.replaceChildren();
    [3, 4, 5, 6, 7].forEach(n => {
      const b = el('button', null, String(n)); b.setAttribute('role', 'radio'); b.setAttribute('aria-label', 'Age ' + n); b.dataset.v = n;
      b.onclick = () => { pickAge = n; Voice.say([N(n)]); mark(ag, n); };
      ag.append(b);
    });
    mark(av, pickAvatar); mark(ag, pickAge);
    Voice.say(['new_player']);
  };
  function mark(group, v) { [...group.children].forEach(b => b.setAttribute('aria-checked', String(b.dataset.v == v))); }
  $('savePlayer').addEventListener('click', () => {
    const name = $('pname').value.trim().slice(0, 14) || pickAvatar[0].toUpperCase() + pickAvatar.slice(1);
    const p = newPlayer(name, pickAvatar, pickAge);
    data.players.push(p); player = p; data.last = p.id; save();
    Voice.sfx('correct'); show('menu');
  });

  /* Choose a game */
  enter.menu = () => {
    if (!player) return show('players');
    const who = $('menuWho'); who.innerHTML = Art.avatar(player.avatar); const s = el('span'); s.textContent = player.name; who.append(s);
    $('menuStars').innerHTML = starHTML(player.stars);
    const grid = $('topicGrid'); grid.replaceChildren();
    const tab = menuTab;
    ['Maths', 'Phonics', 'Days', 'Cars'].forEach(n => $('tab' + n).setAttribute('aria-selected', String(tab === n.toLowerCase())));
    $('dailyBtn').hidden = tab !== 'maths';
    $('menuBubble').textContent = { maths: 'Choose a game to play!', phonics: 'Choose a phonics game!', days: "Let's learn the days of the week!", cars: "Let's learn about cars from around the world!" }[tab];
    grid.hidden = tab === 'days' || tab === 'cars'; $('daysPanel').hidden = tab !== 'days'; $('carsPanel').hidden = tab !== 'cars';
    if (tab === 'days') renderDaysPanel();
    if (tab === 'cars') renderCarsPanel();
    $('stickerCount').textContent = stickersOwned(player) + ' of ' + STICKERS.length;
    Q.TOPICS.forEach(t => {
      if ((t.area || 'maths') !== tab) return;
      if ((t.id === 'money_uk' && !data.settings.uk) || (t.id === 'money_gh' && !data.settings.gh)) return;
      const stage = rec(player, t.id).stage;
      const b = el('button', 'tile', (t.area === 'phonics' ? phIcon(t.id) : Art.topicIcon(t.id)) + `<span>${t.name}</span><span class="lvl" aria-label="Level ${stage} of 3">${[1, 2, 3].map(i => Art.icon('star', 'ic' + (i <= stage ? ' on' : ''))).join('')}</span>`);
      b.style.setProperty('--tc', t.colour); b.style.setProperty('--tc-d', shade(t.colour));
      b.onclick = () => { Voice.sfx('tap'); startRound(t.id); };
      grid.append(b);
    });
    Voice.state.gb = tab !== 'maths';
    Voice.say([{ maths: 'choose_game', phonics: 'p_choose', days: 'd_choose', cars: 'c_choose' }[tab]]);
  };
  let menuTab = 'maths';
  document.querySelectorAll('.tabs button').forEach(b => b.addEventListener('click', () => { if (menuTab === b.dataset.tab) return; menuTab = b.dataset.tab; Voice.sfx('tap'); enter.menu(); }));
  function phIcon(id) {
    const tile = (x, ch, c) => `<rect x="${x}" y="30" width="28" height="36" rx="7" fill="${c}"/><text x="${x + 14}" y="58" text-anchor="middle" class="ti-rd">${ch}</text>`;
    const T = {
      ph_letters: tile(4, 'a', '#ff5a5f') + tile(36, 'b', '#2fa8ff') + tile(68, 'c', '#3cc47c'),
      ph_sounds: `<circle cx="34" cy="50" r="26" fill="#6c5ce7"/><path d="M22 44h7l9-7v26l-9-7h-7z" fill="#fff"/><path d="M42 42a10 10 0 0 1 0 16" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>` + tile(64, 's', '#2fa8ff'),
      ph_blend: tile(4, 'c', '#3cc47c') + tile(36, 'a', '#3cc47c') + tile(68, 't', '#3cc47c') + [18, 50, 82].map(x => `<circle cx="${x}" cy="76" r="4" fill="#ff6fb5"/>`).join('') + '<path d="M14 88h70l-6-5m6 5-6 5" stroke="#6c5ce7" stroke-width="3.5" fill="none" stroke-linecap="round"/>'
    };
    return `<svg class="ticon" viewBox="0 0 100 100" aria-hidden="true">${T[id]}</svg>`;
  }
  $('dailyBtn').addEventListener('click', () => { Voice.sfx('tap'); startRound('daily'); });
  function shade(hex) { const n = parseInt(hex.slice(1), 16), f = v => Math.round(v * 0.78); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; }

  /* ---------- Playing ---------- */
  let player = null, round = null, q = null, tries = 0, locked = false, counted = 0, qToken = 0, autoTimer = null, layoutFn = null, lastKey = '', lastPraise = '';

  function startRound(topic) {
    if (typeof topic === 'object') return topic.cars ? startCars(topic) : startDays(topic);
    const daily = topic === 'daily';
    const ids = Q.DAILY;
    round = { topic, daily, total: daily ? 10 : 5, i: 0, score: 0, streak: 0, results: [],
      order: daily ? [...Q.shuffle(ids), ...Q.shuffle(ids)].slice(0, 10) : null };
    $('playStars').innerHTML = starHTML(player.stars);
    show('play');
    Voice.state.gb = (Q.TOPICS.find(t => t.id === topic) || {}).area === 'phonics';
    nextQuestion('intro_' + topic);
  }

  function nextQuestion(intro) {
    clearTimeout(autoTimer);
    if (round.i >= round.total) return finish();
    if (timeUp()) return show('rest');
    const t = round.daily ? round.order[round.i] : round.topic;
    const stage = rec(player, t).stage;
    for (let k = 0; k < 6; k++) { q = round.cars ? CARSQ.make(round.steps[round.i]) : round.days ? DAYSQ.make(round.steps[round.i], DAYSQ.todayIndex()) : Q.make(t, stage); const key = JSON.stringify([q.prompt, q.visual, q.answer]); if (key !== lastKey) { lastKey = key; break; } }
    tries = 0; locked = false; counted = 0; qToken++;
    $('prompt').textContent = q.prompt;
    nextBtn.hidden = true;
    renderDots(); renderVisual(); renderAnswers();
    requestAnimationFrame(() => layoutFn && layoutFn());
    speakQuestion(intro);
    if (q.visual.type === 'sub') { const my = qToken; setTimeout(() => my === qToken && markGone(), intro ? 6000 : 4000); }
  }

  function renderDots() {
    const d = $('dots'); d.replaceChildren();
    for (let i = 0; i < round.total; i++) d.append(el('i', round.results[i] || (i === round.i ? 'now' : '')));
    d.setAttribute('aria-label', `Question ${Math.min(round.i + 1, round.total)} of ${round.total}`);
  }

  // Speak the question; subtraction pictures animate in step with the words
  function speakQuestion(intro, manual = false) {
    const my = qToken;
    if (!data.settings.auto && !manual) {            // auto-read off: wait for the speaker button
      if (q.visual.type === 'sub') setTimeout(() => my === qToken && markGone(), 700);
      if (q.visual.type === 'trace') setTimeout(() => traceDemo(my), 500);
      return;
    }
    const items = q.say.map(id => (id === 'take_away' && q.visual.type === 'sub') ? { id, onStart: markGone }
      : ((id === 'watch_me' || id === 'p_watch_letter') && q.visual.type === 'trace') ? { id, onStart: () => traceDemo(my) } : id);
    if (intro) items.unshift({ id: intro, gap: 0.35 });
    if (!manual && q.topic === 'counting' && round.i === 0 && q.stage < 3) items.push('tap_to_count');
    $('speakBtn').classList.add('talking');
    Voice.say(items).then(() => { if (my === qToken) $('speakBtn').classList.remove('talking'); });
  }
  function replay() { if (q) speakQuestion(null, true); }
  $('speakBtn').addEventListener('click', replay);
  $('owlBtn').addEventListener('click', () => { owlMood('happy'); replay(); });
  $('quitBtn').addEventListener('click', () => { Voice.sfx('tap'); show('menu'); });
  nextBtn.addEventListener('click', () => { Voice.sfx('tap'); advance(); });

  /* ----- Visuals ----- */
  const box = () => { const v = $('visual'); return { w: v.clientWidth - 28, h: v.clientHeight - 28 }; };
  const fit = (cols, rows, w, h, max = 130) => Math.max(20, Math.min(max, w / (cols + (cols - 1) * 0.16), h / (rows + (rows - 1) * 0.16)));
  const setOS = s => $('visual').style.setProperty('--os', Math.floor(s) + 'px');

  function countable(obj, colour) {
    const b = el('button', 'cnt', Art.obj(obj, colour)); b.setAttribute('aria-label', obj);
    b.onclick = () => tapCount(b);
    return b;
  }
  function badge(b, n) { b.querySelector('.badge')?.remove(); b.append(el('span', 'badge', String(n))); b.dataset.n = n; b.classList.remove('hl'); void b.offsetWidth; b.classList.add('hl'); }
  function tapCount(b) {
    if (b.classList.contains('gone')) return;
    if (b.dataset.n) { badge(b, b.dataset.n); Voice.say([N(b.dataset.n)]); return; }
    counted++; badge(b, counted); Voice.sfx('pop'); Voice.say([N(Math.min(counted, 20))]);
  }
  function grp(n, obj, colour) { const g = el('div', 'grp'); for (let i = 0; i < n; i++) g.append(countable(obj, colour)); return g; }
  const cols = (g, c) => { g.style.gridTemplateColumns = `repeat(${c}, var(--os))`; };
  function eqRow(parts) {
    const e = el('div', 'eq');
    parts.forEach(p => e.append(p === '?' ? el('b', 'q', '?') : typeof p === 'number' ? el('b', null, String(p)) : el('i', null, p)));
    return e;
  }
  function markGone() {
    if (!q || q.visual.type !== 'sub' || q._gone) return;
    q._gone = true;
    const items = [...$('visual').querySelectorAll('.cnt')];
    items.slice(items.length - q.visual.b).forEach((b, i) => setTimeout(() => { b.classList.add('gone'); b.querySelector('.badge')?.remove(); delete b.dataset.n; }, i * 120));
  }

  function renderVisual() {
    const v = $('visual'), V = q.visual; v.replaceChildren(nextBtn); layoutFn = null;
    if (V.type === 'objects') {
      const g = grp(V.n, V.obj, V.colour); v.append(g);
      layoutFn = () => { const { w, h } = box(); const opts = V.n <= 5 ? [V.n] : V.n <= 10 ? [5, V.n] : [5, 10];
        let best = 0, bc = 5; opts.forEach(c => { const s = fit(c, Math.ceil(V.n / c), w, h); if (s > best) { best = s; bc = c; } }); cols(g, bc); setOS(best); };
    } else if (V.type === 'sum' || V.type === 'sub') {
      const row = el('div', 'sumrow');
      const ga = grp(V.type === 'sum' ? V.a : V.a, V.obj, V.colour); row.append(ga);
      let gb = null;
      if (V.type === 'sum') { row.append(el('span', 'op', '+')); gb = grp(V.b, V.obj, V.colour); row.append(gb); }
      v.append(row);
      const eq = V.eq ? eqRow(V.type === 'sum' ? [V.a, '+', V.b, '=', '?'] : [V.a, '−', V.b, '=', '?']) : null;
      if (eq) v.append(eq);
      layoutFn = () => {
        const { w, h } = box(); const eh = eq ? 0.9 : 0;
        if (!gb) {
          let best = 0, bc = 5; (V.a <= 5 ? [V.a] : [5, V.a]).forEach(c => { const s = fit(c, Math.ceil(V.a / c) + eh, w, h); if (s > best) { best = s; bc = c; } });
          cols(ga, bc); setOS(best); if (eq) eq.style.setProperty('--es', Math.min(52, best * 0.75) + 'px'); return;
        }
        const cand = [];
        const ch = n => [...new Set([Math.min(n, 5), Math.max(1, Math.ceil(n / 2)), Math.min(n, 3)])];
        ch(V.a).forEach(ca => ch(V.b).forEach(cb => cand.push({ stack: false, ca, cb, s: fit(ca + cb + 0.8, Math.max(Math.ceil(V.a / ca), Math.ceil(V.b / cb)) + eh, w, h) })));
        const c5a = Math.min(V.a, 5), c5b = Math.min(V.b, 5);
        cand.push({ stack: true, ca: c5a, cb: c5b, s: fit(Math.max(c5a, c5b), Math.ceil(V.a / 5) + Math.ceil(V.b / 5) + 0.8 + eh, w, h) });
        const b = cand.sort((x, y) => y.s - x.s)[0];
        row.classList.toggle('stack', b.stack); cols(ga, b.ca); cols(gb, b.cb); setOS(b.s);
        if (eq) eq.style.setProperty('--es', Math.min(52, b.s * 0.75) + 'px');
      };
    } else if (V.type === 'frame') {
      const f = el('div', 'frame');
      for (let i = 0; i < V.total; i++) { const c = el('div', 'cell'); if (i < V.filled) c.append(countable('counter', '#ff5a5f')); f.append(c); }
      v.append(f);
      layoutFn = () => { const { w, h } = box(); setOS(fit(5, V.total / 5, w - 10, h - 10, 100)); };
    } else if (V.type === 'track' || V.type === 'equation') {
      const e = eqRow(V.type === 'track' ? V.items.map(x => (x === '?' ? '?' : Number(x))) : V.parts); v.append(e);
      const n = (V.items || V.parts).length;
      layoutFn = () => { const { w, h } = box(); e.style.setProperty('--es', Math.floor(Math.min(84, h * 0.45, (w - (n - 1) * 10) / (n * (V.type === 'track' ? 1.35 : 1.15)))) + 'px'); };
    } else if (V.type === 'bignum') {
      v.append(el('div', 'bignum', String(V.n)), el('div', 'tag', V.tag));
    } else if (V.type === 'listen') {
      const b = el('button', 'listen', Art.icon('speaker')); b.setAttribute('aria-label', 'Listen again'); b.onclick = replay; v.append(b);
    } else if (V.type === 'shape') {
      v.append(el('div', 'vshape', Art.shape(V.shape, V.colour, V.rot)));
    } else if (V.type === 'pattern') {
      const p = el('div', 'pattern');
      V.seq.forEach(t => p.append(el('span', null, t.shape ? Art.shape(t.shape, t.colour, 0) : Art.obj(t.obj, t.colour))));
      p.append(el('span', 'slot', '?'));
      v.append(p);
      const n = V.seq.length + 1;
      layoutFn = () => { const { w, h } = box(); const one = fit(n, 1, w, h, 96), two = fit(Math.ceil(n / 2), 2, w, h, 96);
        const s = Math.max(one, two); setOS(s); p.style.maxWidth = (s >= one ? n : Math.ceil(n / 2)) * s * 1.14 + 'px'; };
    } else if (V.type === 'money') {
      const r = el('div', 'mrow');
      V.items.forEach(m => { const b = el('button', 'mon', Art.money(V.cur, m)); b.setAttribute('aria-label', Q.CUR[V.cur].fmt(m)); b.onclick = () => { Voice.sfx('pop'); Voice.say(Q.CUR[V.cur].sayAmt(m)); }; r.append(b); });
      v.append(r);
      const units = V.items.reduce((a, m) => a + (Art.isNote(V.cur, m) ? 1.9 : 1.1), 0);
      layoutFn = () => { const { w, h } = box(); setOS(Math.max(fit(units, 1, w, h, 120), fit(Math.ceil(units / 2), 2, w, h, 120))); };
    } else if (V.type === 'change') {
      const C = Q.CUR[V.cur];
      v.insertAdjacentHTML('beforeend', `<div class="shop"><div class="shop-item">${Art.obj(V.obj, V.obj === 'balloon' ? '#ff4f7b' : V.obj === 'flower' ? '#ff6fb5' : null)}<span class="price">${C.fmt(V.price)}</span></div>
        <div class="shop-pay"><small>You pay</small>${Art.money(V.cur, V.paid)}</div></div>`);
    } else if (V.type === 'trace') {
      renderTrace(v, V);
    } else if (V.type === 'car') {
      const b = CARSQ.byId(V.brand), btn = el('button', 'vcar', CarArt.car(b, { badge: V.badge }));
      btn.setAttribute('aria-label', V.badge ? 'Hear the name' : 'Car picture'); btn.onclick = () => { if (V.badge) Voice.say([CARSQ.clip(b)]); };
      v.append(btn);
    } else if (['missing', 'dayseq', 'ytt', 'week', 'arrange', 'sort'].includes(V.type)) {
      renderDaysVisual(v, V);
    } else if (V.type === 'letter') {
      v.append(el('div', 'bigletter', V.text));
    } else if (V.type === 'picture') {
      const b = el('button', 'vpic', Art.pic(V.word)); b.setAttribute('aria-label', 'Hear the word again'); b.onclick = () => Voice.say(['pw_' + V.word]); v.append(b);
    } else if (V.type === 'blend') {
      const wrap = el('div', 'blend'), tiles = el('div', 'tiles');
      V.segs.forEach((sg, i) => {
        const t = el('button', 'tl' + (sg.g.length > 1 ? ' dg' : '')); t.setAttribute('aria-label', 'Sound ' + sg.g);
        t.append(el('span', null, sg.g), el('i'));
        t.onclick = () => { glowTile(i); Voice.say(['ps_' + sg.s]); };
        tiles.append(t);
      });
      const go = el('button', 'blendgo', Art.icon('next') + 'Blend'); go.onclick = () => blendIt(false);
      wrap.append(tiles, go); v.append(wrap);
    } else if (V.type === 'compare') {
      const c = el('div', 'compare'); const groups = [];
      [['L', V.left], ['R', V.right]].forEach(([side, n]) => {
        const b = el('button', 'gbtn'); b.dataset.value = side;
        if (V.mode === 'num') { b.append(el('span', 'num', String(n))); b.setAttribute('aria-label', String(n)); }
        else if (V.mode === 'money') { b.innerHTML = Art.money(V.cur, n); b.setAttribute('aria-label', Q.CUR[V.cur].fmt(n)); }
        else { const g = el('div', 'grp'); for (let i = 0; i < n; i++) g.append(el('span', null, Art.obj(V.obj, V.colour))); b.append(g); groups.push(g); b.setAttribute('aria-label', n + ' ' + V.obj); }
        b.onclick = () => answer(b, side);
        c.append(b);
      });
      v.append(c);
      if (V.mode === 'objects') layoutFn = () => {
        const { w, h } = box(); const n = Math.max(V.left, V.right), w2 = (w - 14) / 2 - 28, h2 = h - 28;
        let best = 0, bc = 1; for (let k = 1; k <= 5; k++) { const s = fit(k, Math.ceil(n / k), w2, h2, 80); if (s > best) { best = s; bc = k; } }
        groups.forEach(g => cols(g, bc)); setOS(best);
      };
    }
  }

  function renderAnswers() {
    const a = $('answers'); a.replaceChildren();
    if (q.visual.type === 'trace') {
      a.hidden = false; a.style.setProperty('--n', 1);
      const t = el('div', 'tools');
      const clear = el('button', 'btn', Art.icon('again') + 'Start again'); clear.onclick = () => { Voice.sfx('tap'); clearTrace(true); };
      const watch = el('button', 'btn', Art.icon('play') + 'Watch again'); watch.onclick = () => { Voice.sfx('tap'); replay(); };
      t.append(clear, watch); a.append(t); return;
    }
    const opts = q.options.filter(o => o.kind !== 'group');
    a.hidden = !opts.length;
    a.style.setProperty('--n', opts.length);
    opts.forEach((o, i) => {
      const b = el('button', 'ans');
      if (o.kind === 'num') { b.textContent = o.label; b.classList.add('k' + (i % 4)); }
      else if (o.kind === 'shape') b.innerHTML = Art.shape(o.shape, o.colour, o.rot);
      else if (o.kind === 'item') b.innerHTML = Art.obj(o.obj, o.colour);
      else if (o.kind === 'money') b.innerHTML = Art.money(o.cur, o.v);
      else if (o.kind === 'letter' || o.kind === 'word') { b.textContent = o.label; b.classList.add(o.kind); }
      else if (o.kind === 'pic') b.innerHTML = Art.pic(o.value);
      else if (o.kind === 'cword') { b.textContent = o.label; b.classList.add('cword'); }
      else if (o.kind === 'car') b.innerHTML = CarArt.car(CARSQ.byId(o.value), { badge: false });
      else if (o.kind === 'flag') { b.innerHTML = CarArt.flag(o.value) + `<span>${o.label}</span>`; b.classList.add('flagopt'); }
      else if (o.kind === 'dword' || o.kind === 'letters') { b.textContent = o.label; b.classList.add(o.kind); }
      else if (o.kind === 'dtype') { b.innerHTML = Art.pic(o.value === 'school' ? 'school' : 'house') + `<span>${o.label}</span>`; b.classList.add('dtype'); }
      else if (o.kind === 'amount') { b.textContent = o.label; b.classList.add('amt', 'k' + (i % 4)); }
      else if (o.kind === 'same') { b.classList.add('same'); b.innerHTML = '= Same'; }
      b.setAttribute('aria-label', o.label || o.value);
      b.dataset.value = o.value;
      b.onclick = () => answer(b, o.value);
      a.append(b);
    });
  }
  addEventListener('resize', () => { if (current === 'play' && layoutFn) layoutFn(); });

  /* ----- Answering ----- */
  const targets = () => [...document.querySelectorAll('#answers .ans, #visual .gbtn')];
  function answer(btn, value) {
    if (locked || btn.classList.contains('wrong')) return;
    markGone();
    if (value === q.answer) correct(btn); else wrong(btn);
  }
  function recordFirst(ok) {
    const r = rec(player, q.topic);
    r.attempts++; if (ok) r.correct++; r.last = Date.now(); player.last = Date.now();
    const h = today(player); h.q++; if (ok) h.c++;
    r.recent.push(ok ? 1 : 0); if (r.recent.length > 10) r.recent.shift();
    const sum = k => r.recent.slice(-k).reduce((s, x) => s + x, 0);
    if (r.recent.length >= 8 && sum(8) >= 7 && r.stage < 3) { r.stage++; r.recent = []; setTimeout(() => { toast('Level up! ⭐ Level ' + r.stage); Voice.sfx('levelup'); }, 900); }
    else if (r.recent.length >= 6 && sum(6) <= 2 && r.stage > 1) { r.stage--; r.recent = []; }
    save();
  }
  function centre(e) { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }

  function correct(btn, recorded = false) {
    locked = true;
    const my = qToken, first = tries === 0;
    btn.classList.add('correct');
    targets().forEach(t => { if (t !== btn) t.disabled = true; });
    fillMissing();
    let gotSticker = false;
    if (first) { if (!recorded) recordFirst(true); round.score++; round.streak++; gotSticker = addStar(); flyStar(btn); }
    if (first && q.topic === 'cars') { const cp = carsProg(player); cp.correct++; if (!cp.known.includes(q.brand)) cp.known.push(q.brand); save(); }
    else round.streak = 0;
    round.results[round.i] = first ? 'ok' : 'miss';
    renderDots();
    const [x, y] = centre(btn); Confetti.burst(x, y, first ? 46 : 24);
    Voice.sfx('correct'); owlMood('happy');
    let p = round.streak === 5 ? 'streak5' : round.streak === 3 ? 'streak3' : null;
    if (!p) { do { p = Q.pick(PRAISE); } while (p === lastPraise); lastPraise = p; }
    setTimeout(() => { if (my === qToken) nextBtn.hidden = false; }, 500);
    if (gotSticker) { stickerPop(); p = [p, 'new_sticker']; }
    Voice.say([].concat(p)).then(ok => { if (ok && my === qToken) autoTimer = setTimeout(advance, gotSticker ? 1600 : 900); });
  }

  function wrong(btn) {
    tries++;
    if (tries === 1) recordFirst(false);
    round.streak = 0;
    btn.classList.add('wrong'); btn.setAttribute('aria-disabled', 'true');
    Voice.sfx('wrong'); owlMood('think');
    const left = targets().filter(t => !t.classList.contains('wrong')).length;
    if (tries < 2 && left > 1) { Voice.say([Q.pick(TRY)]); return; }
    reveal();
  }

  function reveal() {
    locked = true;
    const my = qToken;
    round.results[round.i] = 'miss'; renderDots();
    const right = targets().find(t => t.dataset.value === q.answer);
    targets().forEach(t => { t.disabled = true; });
    if (right) right.classList.add('reveal');
    fillMissing();
    let items = Q.revealSay(q);
    if (q.reveal === 'blend') items = blendItems(true);
    if (q.reveal === 'count') {
      const objs = [...$('visual').querySelectorAll('.cnt:not(.gone)')];
      objs.forEach(b => { b.querySelector('.badge')?.remove(); delete b.dataset.n; });
      items = ['count_together', ...objs.map((b, i) => ({ id: N(i + 1), gap: 0.32, onStart: () => badge(b, i + 1) }))];
    }
    setTimeout(() => { if (my === qToken) nextBtn.hidden = false; }, 800);
    Voice.say(items).then(ok => { if (ok && my === qToken) autoTimer = setTimeout(advance, 2200); });
  }

  function advance() {
    clearTimeout(autoTimer);
    if (!round) return;
    round.i++; nextQuestion();
  }

  function flyStar(from) {
    const target = $('playStars');
    const done = () => { target.innerHTML = starHTML(player.stars); target.classList.remove('bump'); void target.offsetWidth; target.classList.add('bump'); };
    if (reduceMotion() || !target.animate) return done();
    const s = el('div', null, Art.icon('star')); const [x, y] = centre(from); const [tx, ty] = centre(target.querySelector('.ic'));
    Object.assign(s.style, { position: 'fixed', left: x - 22 + 'px', top: y - 22 + 'px', width: '44px', height: '44px', color: '#ffc928', zIndex: 35, pointerEvents: 'none' });
    s.firstChild.style.cssText = 'width:44px;height:44px;filter:drop-shadow(0 2px 0 #e0a800)';
    document.body.append(s);
    s.animate([{ transform: 'translate(0,0) scale(1)' }, { transform: `translate(${(tx - x) / 2}px,${(ty - y) / 2 - 60}px) scale(1.6)` }, { transform: `translate(${tx - x}px,${ty - y}px) scale(.6)` }],
      { duration: 800, easing: 'ease-in-out' }).onfinish = () => { s.remove(); done(); };
  }

  function finish() {
    const { score, total } = round;
    const pctD = score / total;
    roundsDone++;
    let suggest = roundsDone % 3 === 0;              // every third round, the owl suggests a song break
    if (data.settings.limit && !data.session.hinted && data.session.used >= data.settings.limit * 30) { suggest = true; data.session.hinted = true; save(); }
    const pct = score / total, stars = pct >= 0.9 ? 3 : pct >= 0.6 ? 2 : 1;
    show('done');
    $('bigStars').innerHTML = [1, 2, 3].map(i => Art.icon('star', 'ic' + (i <= stars ? ' on' : ''))).join('');
    $('doneTitle').textContent = ['Good practising!', 'Well done!', 'Superstar!'][stars - 1];
    $('doneText').textContent = `${player.name} got ${score} out of ${total} first time.`;
    Voice.sfx('fanfare');
    [0, 350, 700].forEach(d => setTimeout(() => Confetti.burst(innerWidth * (0.25 + Math.random() * 0.5), innerHeight * 0.35, 60, 1.2), d));
    $('doneSongs').classList.toggle('suggest', suggest);
    const words = ['round_done', 'you_got', N(score), score === 1 ? 'star_word' : 'stars_word'];
    if (suggest) words.push('song_break');
    document.querySelector('#done .trophy').innerHTML = Art.obj('trophy');
    if (round.days && round.days.level) words.push(...daysLevelDone(round.days.level, pctD >= 0.9 ? 3 : pctD >= 0.6 ? 2 : 1));
    if (round.cars) words.push(...carsRoundDone(round.cars.game, pctD >= 0.9 ? 3 : pctD >= 0.6 ? 2 : 1));
    Voice.say(words);
  }
  $('againBtn').addEventListener('click', () => { Voice.sfx('tap'); startRound(round.cars || round.days || round.topic); });


  /* ---------- Song time ---------- */
  const band = SONGS.Player(() => Voice.context());
  let roundsDone = 0, songIdx = 0, built = null, raf = 0, noteIdx = -1, lineIdx = -1, pausedAt = 0, lastBeat = -1, flip = false;
  const THEME_PROPS = { party: ['balloon', 'up'], xmas: ['snow', 'fall'], night: ['star', 'twinkle'] };
  $('songsBtn').addEventListener('click', () => { Voice.sfx('tap'); show('songs'); });
  $('doneSongs').addEventListener('click', () => { Voice.sfx('tap'); show('songs'); });

  enter.songs = () => {
    const box = $('songList'); box.replaceChildren();
    ['Birthday', 'Christmas', 'Fun songs', 'Learning songs'].forEach(g => {
      const sec = el('div', 'song-group', `<h3>${g}</h3>`), grid = el('div', 'song-grid');
      SONGS.LIST.forEach((s, i) => {
        if (s.group !== g) return;
        const b = el('button', 'scard ' + s.theme, Art.obj(s.icon, s.icon === 'balloon' ? '#ff4f7b' : s.icon === 'snow' ? '#6bb8ff' : null) + `<span>${s.title}</span>`);
        b.onclick = () => { Voice.sfx('tap'); songIdx = i; show('sing'); };
        grid.append(b);
      });
      sec.append(grid); box.append(sec);
    });
    Voice.say(['songs_menu']);
  };

  function stopSong() { band.stop(); cancelAnimationFrame(raf); raf = 0; }
  const curSong = () => SONGS.LIST[songIdx];
  const mainProp = (s, verse = 0) => (s.props ? s.props[verse] : s.id === 'wewish' ? 'tree' : s.icon);
  function setPlayIcon(playing) { const b = $('songPlay'); b.innerHTML = Art.icon(playing ? 'pause' : 'play'); b.setAttribute('aria-label', playing ? 'Pause' : 'Play'); }

  enter.sing = () => {
    const s = curSong();
    $('singTitle').textContent = s.title;
    $('stage').className = 'stage ' + s.theme;
    $('songEnd').hidden = true;
    $('nameBox').hidden = s.id !== 'birthday';
    if (s.id === 'birthday' && !$('bdayName').value) $('bdayName').value = player ? player.name : '';
    $('propMain').innerHTML = Art.obj(mainProp(s), s.icon === 'balloon' ? '#ff4f7b' : null);
    const [item, mode] = THEME_PROPS[s.theme] || ['note', 'up'];
    const props = $('props'); props.className = 'props ' + mode; props.replaceChildren();
    const cols = Q.COLOURS;
    for (let i = 0; i < 9; i++) {
      const sp = el('span', null, Art.obj(item, item === 'snow' ? '#ffffff' : item === 'star' ? '#ffd84d' : cols[i % cols.length]));
      const size = 26 + Math.random() * 30;
      Object.assign(sp.style, { left: (i * 11 + Math.random() * 6) + '%', width: size + 'px', animationDuration: (mode === 'twinkle' ? 1.5 + Math.random() * 2 : 7 + Math.random() * 6) + 's', animationDelay: -(Math.random() * 10) + 's' });
      if (mode === 'twinkle') sp.style.top = (5 + Math.random() * 45) + '%';
      props.append(sp);
    }
    built = SONGS.build(s, songName()); band.load(built); pausedAt = 0; noteIdx = -1; lineIdx = -1;
    showLine(0); setPlayIcon(false);
    Voice.say(['sing_' + s.id]).then(() => { if (current === 'sing' && curSong() === s && !band.playing && !pausedAt) startSong(0); });
  };
  const songName = () => ($('bdayName').value.trim() || (player ? player.name : 'friend')).slice(0, 14);

  function startSong(from) {
    Voice.stop();
    if (!from) { built = SONGS.build(curSong(), songName()); band.load(built); noteIdx = -1; lineIdx = -1; }
    $('songEnd').hidden = true;
    band.play(from, () => { cancelAnimationFrame(raf); raf = 0; pausedAt = 0; setPlayIcon(false); showLine(0); if (timeUp()) return show('rest'); $('songEnd').hidden = false; Voice.say(['song_done']); });
    setPlayIcon(true);
    cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
  }
  function showLine(i) {
    lineIdx = i;
    const lines = built.lines, L = lines[i];
    const now = $('lineNow'); now.replaceChildren();
    L.notes.forEach(n => {
      const sEl = el('s'); sEl.textContent = n.syl === '~' ? '' : n.syl.replace(/-$/, '').replace(/=$/, '-'); n.el = sEl; now.append(sEl);
      if (!/[-=~]$/.test(n.syl)) now.append(' ');      // a space after each whole word
    });
    const nx = lines[i + 1];
    $('lineNext').textContent = nx ? nx.notes.map(n => (n.syl === '~' ? '' : n.syl.endsWith('-') ? n.syl.slice(0, -1) : n.syl.endsWith('=') ? n.syl.slice(0, -1) + '-' : n.syl + ' ')).join('') : '';
  }
  function tick() {
    raf = requestAnimationFrame(tick);
    const b = band.beat(); if (b < 0) return;
    const notes = built.notes;
    while (noteIdx + 1 < notes.length && notes[noteIdx + 1].t <= b + 0.03) {
      noteIdx++;
      const n = notes[noteIdx];
      if (n.line !== lineIdx) {
        showLine(n.line);
        if (curSong().props && n.verse !== built.lines[Math.max(0, n.line - 1)].verse) $('propMain').innerHTML = Art.obj(mainProp(curSong(), n.verse));
      }
      built.lines[lineIdx].notes.forEach(m => { if (m.el) { m.el.classList.toggle('sung', m.t < n.t); m.el.classList.remove('on'); } });
      const target = n.syl === '~' ? notes[noteIdx - 1] : n;
      if (target.el) target.el.classList.add('on');
    }
    const whole = Math.floor(b);
    if (whole !== lastBeat && whole >= 0) {
      lastBeat = whole; flip = !flip;
      const d = document.querySelector('.dancer'); d.classList.remove('beat', 'beat2'); void d.offsetWidth; d.classList.add(flip ? 'beat' : 'beat2');
      const s = curSong();
      if ((whole - (s.pickup || 0)) % s.bar === 0) { const p = $('propMain'); p.classList.remove('bop'); void p.offsetWidth; p.classList.add('bop'); }
    }
  }
  $('songPlay').addEventListener('click', () => {
    Voice.unlock();
    if (band.playing) { pausedAt = Math.max(0, band.pause() - 0.5); cancelAnimationFrame(raf); raf = 0; setPlayIcon(false); }
    else startSong(pausedAt);
  });
  $('songRestart').addEventListener('click', () => { pausedAt = 0; startSong(0); });
  $('songAgain').addEventListener('click', () => { pausedAt = 0; startSong(0); });
  $('songNext').addEventListener('click', () => { Voice.sfx('tap'); songIdx = (songIdx + 1) % SONGS.LIST.length; show('sing'); });
  $('bdayName').addEventListener('change', () => { if (!band.playing) { pausedAt = 0; built = SONGS.build(curSong(), songName()); band.load(built); showLine(0); } });


  /* ---------- Daily history (for the grown-ups chart) ---------- */
  const pad = n => String(n).padStart(2, '0');
  const dayKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  function today(p) {
    p.history = p.history || {};
    const k = dayKey(new Date());
    if (!p.history[k]) {
      p.history[k] = { q: 0, c: 0, m: 0 };
      const keys = Object.keys(p.history).sort(); while (keys.length > 60) delete p.history[keys.shift()];
    }
    return p.history[k];
  }
  function progressChart(p) {
    const wrap = el('div');
    const days = []; for (let i = 13; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); days.push(d); }
    const rows = days.map(d => (p.history && p.history[dayKey(d)]) || { q: 0, c: 0, m: 0 });
    const max = Math.max(5, ...rows.map(r => r.q));
    const week = rows.slice(7).reduce((a, r) => ({ q: a.q + r.q, c: a.c + r.c, m: a.m + r.m }), { q: 0, c: 0, m: 0 });
    wrap.append(el('h4', null, 'Last 14 days'));
    wrap.append(el('p', 'muted', `This week: ${Math.round(week.m / 60)} minutes played · ${week.q} questions · ${week.q ? Math.round(week.c / week.q * 100) : 0}% right first time`));
    wrap.append(el('div', 'chart', rows.map((r, i) => `<div title="${days[i].toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}: ${r.q} questions"><i style="height:${(r.q - r.c) / max * 100}%"></i><i class="ok" style="height:${r.c / max * 100}%"></i></div>`).join('')));
    wrap.append(el('div', 'chart-labels', days.map((d, i) => `<span>${i % 2 === 0 || i === 13 ? d.toLocaleDateString('en-GB', { weekday: 'narrow' }) : ''}</span>`).join('')));
    wrap.append(el('div', 'legend', '<span><b style="background:var(--green)"></b>Right first time</span><span><b style="background:#ffc58f"></b>Needed another try</span>'));
    return wrap;
  }
  function skillsBox(p) {
    const name = id => Q.TOPICS.find(t => t.id === id).name;
    const stats = Object.entries(p.topics).filter(([id, r]) => r.attempts >= 5 && Q.TOPICS.some(t => t.id === id)).map(([id, r]) => [id, r.correct / r.attempts]);
    const weak = stats.filter(x => x[1] < 0.7).sort((a, b) => a[1] - b[1]).map(x => name(x[0]));
    const strong = stats.filter(x => x[1] >= 0.9).sort((a, b) => b[1] - a[1]).map(x => name(x[0]));
    return el('div', 'skills', `<div><h4>Practise next</h4>${weak.length ? weak.join(', ') : 'Nothing yet. Keep playing!'}</div><div><h4>Doing well</h4>${strong.length ? strong.join(', ') : 'Not enough answers yet.'}</div>`);
  }

  /* ---------- Play-time limit ---------- */
  const GAP = 30 * 60 * 1000;                     // a 30-minute break restarts the timer
  function timeUp() {
    const lim = data.settings.limit; if (!lim) return false;
    if (Date.now() - data.session.last > GAP) return false;
    return data.session.used >= lim * 60;
  }
  let ticks = 0;
  setInterval(() => {
    if (document.visibilityState !== 'visible' || !['play', 'sing', 'songs', 'done', 'menu', 'stickers'].includes(current)) return;
    const now = Date.now(), S = data.session;
    if (now - S.last > GAP) { S.used = 0; S.hinted = false; }
    S.used += 5; S.last = now;
    if (player) today(player).m += 5;
    if (++ticks % 6 === 0) save();
    if (timeUp() && ['menu', 'songs', 'done', 'stickers'].includes(current)) { save(); show('rest'); }
  }, 5000);
  enter.rest = () => { Voice.say(['rest_time']); };
  $('restUnlock').addEventListener('click', () => openGate(() => { data.session.used = 0; data.session.hinted = false; save(); show(player ? 'menu' : 'players'); }));

  /* ---------- Sticker book ---------- */
  const STAR_PER_STICKER = 10;
  const STICKERS = [['a', 'lion'], ['o', 'apple'], ['a', 'panda'], ['o', 'star', '#ffc928'], ['o', 'cake'], ['a', 'elephant'], ['o', 'balloon', '#ff4f7b'], ['o', 'chick'],
    ['a', 'frog'], ['o', 'fish', '#2fa8ff'], ['o', 'tree'], ['a', 'rabbit'], ['o', 'flower', '#ff6fb5'], ['o', 'boat'], ['a', 'cat'], ['o', 'cow'], ['o', 'duck'],
    ['a', 'bear'], ['o', 'sheep'], ['o', 'ball'], ['a', 'monkey'], ['o', 'orange'], ['o', 'note', '#8b5cf6'], ['o', 'trophy']];
  const stickerArt = ([k, n, c]) => (k === 'a' ? Art.avatar(n) : Art.obj(n, c));
  const stickersOwned = p => Math.min(STICKERS.length, Math.floor((p ? p.stars : 0) / STAR_PER_STICKER));
  function addStar() {                            // returns true when this star unlocks a new sticker
    const before = stickersOwned(player); player.stars++; save();
    return stickersOwned(player) > before;
  }
  function stickerPop() {
    const n = stickersOwned(player) - 1;
    $('stickerPopArt').innerHTML = stickerArt(STICKERS[n]);
    const pop = $('stickerPop'); pop.hidden = false; Voice.sfx('levelup');
    Confetti.burst(innerWidth / 2, innerHeight / 2, 70, 1.3);
    clearTimeout(pop._t); pop._t = setTimeout(() => { pop.hidden = true; }, 2600);
  }
  $('stickersBtn').addEventListener('click', () => { Voice.sfx('tap'); show('stickers'); });
  $('menuStars').addEventListener('click', () => { Voice.sfx('tap'); show('stickers'); });
  enter.stickers = () => {
    if (!player) return show('players');
    const own = stickersOwned(player), grid = $('stickerGrid'); grid.replaceChildren();
    STICKERS.forEach((st, i) => {
      const b = el('button', 'stk' + (i < own ? '' : ' locked'), stickerArt(st));
      b.setAttribute('aria-label', i < own ? st[1] + ' sticker' : 'Locked sticker');
      b.onclick = () => { if (i >= own) return; Voice.sfx('pop'); b.classList.remove('bounce'); void b.offsetWidth; b.classList.add('bounce'); };
      grid.append(b);
    });
    const into = player.stars % STAR_PER_STICKER;
    $('stickerNext').textContent = own >= STICKERS.length ? 'You have every sticker! Amazing!' : `${STAR_PER_STICKER - into} more ${STAR_PER_STICKER - into === 1 ? 'star' : 'stars'} for your next sticker!`;
    $('stickerMeter').style.width = (own >= STICKERS.length ? 100 : into / STAR_PER_STICKER * 100) + '%';
    Voice.say(['stickers']);
  };


  /* ---------- Blending: sound buttons ---------- */
  function glowTile(i) {
    const t = $('visual').querySelectorAll('.tl')[i]; if (!t) return;
    t.classList.remove('on'); void t.offsetWidth; t.classList.add('on'); setTimeout(() => t.classList.remove('on'), 650);
  }
  function blendItems(withIntro) {
    const V = q.visual, wrap = $('visual').querySelector('.blend');
    const items = V.segs.map((sg, i) => ({ id: 'ps_' + sg.s, gap: i === V.segs.length - 1 ? 0.8 : 0.5, onStart: () => glowTile(i) }));
    items.push({ id: 'pw_' + V.word, onStart: () => { wrap && wrap.classList.add('all'); setTimeout(() => wrap && wrap.classList.remove('all'), 1200); } });
    return withIntro ? [{ id: 'reveal_this', gap: 0.4 }, { id: 'p_lets_blend', gap: 0.5 }, ...items] : items;
  }
  function blendIt() { if (q && q.visual.type === 'blend') Voice.say(blendItems(false)); }

  /* ---------- Writing numbers (tracing) ---------- */
  let tr = null;
  function renderTrace(v, V) {
    const T = TRACE.strokes(V.n);
    const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', `-14 -6 ${T.width + 28} 152`); svg.setAttribute('class', 'trace');
    svg.setAttribute('aria-label', 'Trace ' + V.n);
    let h = '';
    if (/[a-z]/.test(String(V.n))) h += `<line class="tr-line" x1="-10" y1="110" x2="${T.width + 10}" y2="110"/><line class="tr-line dash" x1="-10" y1="62" x2="${T.width + 10}" y2="62"/>`;
    T.strokes.forEach(st => { h += `<path class="tr-guide" transform="translate(${st.dx} 0)" d="${st.d}"/>`; });
    T.strokes.forEach(st => { h += `<path class="tr-dash" transform="translate(${st.dx} 0)" d="${st.d}"/>`; });
    T.strokes.forEach((st, i) => {
      const [x, y] = st.pts[0], [x2, y2] = st.pts[Math.min(5, st.pts.length - 1)], a = Math.atan2(y2 - y, x2 - x) * 180 / Math.PI;
      h += `<polygon class="tr-arrow" points="0,-5 9,0 0,5" transform="translate(${x} ${y}) rotate(${a}) translate(11 0)"/>`;
      h += `<g class="tr-start"><circle cx="${x}" cy="${y}" r="7.5"/><text x="${x}" y="${y + 3.2}" text-anchor="middle">${T.strokes.length > 1 ? i + 1 : ''}</text></g>`;
    });
    h += '<g class="tr-ink"></g><path class="tr-demo" d=""/><circle class="tr-pen" r="7" cx="-99" cy="-99"/>';
    svg.innerHTML = h;
    v.append(svg);
    tr = { svg, T, hits: T.strokes.map(st => st.pts.map(() => false)), drawn: 0, near: 0, line: null, last: null, ready: false, anim: 0 };
    const pt = e => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
    svg.addEventListener('pointerdown', e => {
      if (locked) return;
      if (!tr.ready) { stopDemo(); tr.ready = true; }
      svg.setPointerCapture(e.pointerId);
      tr.line = document.createElementNS(NS, 'polyline'); svg.querySelector('.tr-ink').append(tr.line); tr.last = null;
      const p = pt(e); addInk(p.x, p.y);
    });
    svg.addEventListener('pointermove', e => { if (!tr.line) return; const p = pt(e); addInk(p.x, p.y); });
    const up = () => { if (!tr.line) return; tr.line = null; checkTrace(); };
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  }
  function addInk(x, y) {
    const steps = tr.last ? Math.max(1, Math.ceil(Math.hypot(x - tr.last[0], y - tr.last[1]) / 3)) : 1;
    for (let k = 1; k <= steps; k++) {
      const px = tr.last ? tr.last[0] + (x - tr.last[0]) * k / steps : x, py = tr.last ? tr.last[1] + (y - tr.last[1]) * k / steps : y;
      let near = false;
      tr.T.strokes.forEach((st, si) => st.pts.forEach(([sx, sy], pi) => { const d = Math.hypot(px - sx, py - sy); if (d < 12) tr.hits[si][pi] = true; if (d < 20) near = true; }));
      tr.drawn++; if (near) tr.near++;
    }
    tr.last = [x, y];
    tr.line.setAttribute('points', (tr.line.getAttribute('points') || '') + ` ${x.toFixed(1)},${y.toFixed(1)}`);
  }
  function checkTrace() {
    const cov = tr.hits.map(h => h.filter(Boolean).length / h.length);
    const all = tr.hits.flat(), total = all.filter(Boolean).length / all.length;
    if (cov.every(c => c >= 0.8) && total >= 0.86 && tr.near / tr.drawn >= 0.6) correct(tr.svg);
  }
  function clearTrace(byChild) {
    if (!tr || locked) return;
    tr.svg.querySelector('.tr-ink').replaceChildren(); tr.hits = tr.hits.map(h => h.map(() => false)); tr.drawn = 0; tr.near = 0;
    if (byChild) {
      tries++; if (tries === 1) recordFirst(false);
      if (tries >= 2) nextBtn.hidden = false;      // let them move on if it is hard
    }
  }
  function stopDemo() { if (!tr) return; cancelAnimationFrame(tr.anim); tr.svg.querySelector('.tr-demo').setAttribute('d', ''); tr.svg.querySelector('.tr-pen').setAttribute('cx', -99); }
  function traceDemo(my) {
    if (!tr || my !== qToken) return;
    stopDemo(); tr.ready = false;
    const all = tr.T.strokes.map(st => st.pts), demo = tr.svg.querySelector('.tr-demo'), pen = tr.svg.querySelector('.tr-pen');
    let si = 0, pi = 0, pts = '', lastT = 0;
    const step = t => {
      if (my !== qToken || tr.ready) return;
      if (t - lastT > 14) {
        lastT = t;
        for (let k = 0; k < 2 && si < all.length; k++) {
          const [x, y] = all[si][pi]; pts += (pi === 0 ? ' M' : ' L') + `${x.toFixed(1)} ${y.toFixed(1)}`; pen.setAttribute('cx', x); pen.setAttribute('cy', y);
          if (++pi >= all[si].length) { si++; pi = 0; }
        }
        demo.setAttribute('d', pts.trim());
      }
      if (si < all.length) tr.anim = requestAnimationFrame(step);
      else setTimeout(() => { if (my !== qToken || tr.ready) return; stopDemo(); tr.ready = true; Voice.say(['your_turn']); }, 500);
    };
    tr.anim = requestAnimationFrame(step);
  }


  /* ================= Days of the week ================= */
  const D = () => DAYSQ;
  const dcls = i => (i < 5 ? 'wd' : 'we');
  function daysProg(p) { return p.daysProg || (p.daysProg = { unlocked: 1, stars: {}, badges: [], cert: null }); }
  function badgeSVG(n, earned) {
    const C = ['#ff5a5f', '#2fa8ff', '#3cc47c', '#ff8a3d', '#8b5cf6'][n - 1];
    return `<svg class="badge" viewBox="0 0 100 100" aria-hidden="true"><path d="M30 60L18 96l16-8 10 12 8-34zM70 60l12 36-16-8-10 12-8-34z" fill="${earned ? C : '#d6dde8'}" opacity=".8"/>
      <circle cx="50" cy="44" r="34" fill="${earned ? '#ffc928' : '#e6ebf2'}" stroke="${earned ? '#e0a800' : '#cfd8e6'}" stroke-width="5"/><circle cx="50" cy="44" r="24" fill="${earned ? C : '#d6dde8'}"/>
      <text x="50" y="54" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="28" fill="#fff">${n}</text></svg>`;
  }
  function todayStatus(i) {
    if (i >= 5) return ['house', 'd_today_weekend', "It's the weekend! No school today."];
    if (data.settings.holiday) return ['holiday', 'd_today_holiday', "It's the school holidays, so there's no school today."];
    return ['school', 'd_today_school', 'Today is usually a school day.'];
  }
  function renderDaysPanel() {
    const P = $('daysPanel'), t = D().todayIndex(), DS = D().DAYS, pg = daysProg(player);
    const y = D().prev(t), tm = D().next(t), [ic, , note] = todayStatus(t);
    const levelsDone = Object.keys(pg.stars).length;
    P.innerHTML = `
      <div class="card today-card">
        <div class="ytt3"><button data-d="${y}">Yesterday was<b>${DS[y]}</b></button><button class="now" data-d="${t}">Today is<b>${DS[t]}</b></button><button data-d="${tm}">Tomorrow will be<b>${DS[tm]}</b></button></div>
        <p class="today-note">${Art.pic(ic)}<span>${note}</span></p>
        <button class="btn sm" id="dToday">${Art.icon('speaker')}Listen</button>
      </div>
      <div class="card"><h3>This week</h3><div class="cal">${DS.map((d, i) => `<button class="${dcls(i)}${i === t ? ' today' : ''}" data-d="${i}" aria-label="${d}${i === t ? ', today' : ''}"><b>${D().SHORT[i]}</b>${Art.pic(i >= 5 ? 'house' : data.settings.holiday ? 'holiday' : 'bag')}</button>`).join('')}</div>
        <div class="cal-key"><span><i style="background:var(--wd-line)"></i>Weekdays${data.settings.holiday ? ' (holidays now)' : ' (school in term time)'}</span><span><i style="background:var(--we-line)"></i>Weekend</span></div></div>
      <div class="card levels"><h3>Levels</h3><div class="meter"><i style="width:${levelsDone / 5 * 100}%"></i></div><p class="muted">${levelsDone} of 5 levels complete</p>
        <div class="lvl-path">${D().LEVELS.map(L => { const st = pg.stars[L.n] || 0, open = L.n <= pg.unlocked; return `<button class="lvbtn${open ? '' : ' locked'}${open && !st ? ' next' : ''}" data-level="${L.n}" ${open ? '' : 'aria-disabled="true"'} aria-label="Level ${L.n}, ${L.name}${open ? '' : ', locked'}">${badgeSVG(L.n, !!st)}<b>${L.short}</b><span class="st">${[1, 2, 3].map(k => Art.icon('star', 'ic' + (k <= st ? ' on' : ''))).join('')}</span></button>`; }).join('')}</div>
        ${pg.cert ? `<button class="btn btn-green certbtn" id="dCert">${Art.icon('star')}My certificate</button>` : ''}</div>
      <h3 class="sect">Learn</h3><div class="topic-grid" id="dLearn"></div>
      <h3 class="sect">Play</h3><div class="topic-grid" id="dPlay"></div>`;
    const tile = (label, icon, colour, fn) => { const b = el('button', 'tile dtile', icon + `<span>${label}</span>`); b.style.setProperty('--tc', colour); b.style.setProperty('--tc-d', shade(colour)); b.onclick = () => { Voice.sfx('tap'); fn(); }; return b; };
    const wordIcon = (w, c) => `<svg class="ticon" viewBox="0 0 100 100" aria-hidden="true"><rect x="4" y="28" width="92" height="44" rx="12" fill="${c}"/><text x="50" y="60" text-anchor="middle" style="font:700 26px Andika,sans-serif" fill="#fff">${w}</text></svg>`;
    const picIcon = (...w) => `<svg class="ticon" viewBox="0 0 100 100" aria-hidden="true">${w.map((p, i) => `<svg x="${w.length > 1 ? i * 44 : 10}" y="${w.length > 1 ? 18 + i * 10 : 10}" width="${w.length > 1 ? 56 : 80}" height="${w.length > 1 ? 56 : 80}" viewBox="0 0 100 100"><use href="#w-${p}"/></svg>`).join('')}</svg>`;
    $('dLearn').append(
      tile('Listen & say', wordIcon('Mon', '#2fa8ff'), '#2fa8ff', () => openDayCard(t, false)),
      tile('Learn to spell', wordIcon('W-e-d', '#8b5cf6'), '#8b5cf6', () => openDayCard(2, true)),
      tile('Weekdays & weekend', picIcon('school', 'house'), '#ff8a3d', () => show('dweek')),
      tile('Days chant & song', Art.topicIcon ? `<svg class="ticon" viewBox="0 0 100 100"><use href="#o-note" style="--c:#ff6fb5"/></svg>` : '', '#ff6fb5', () => show('dchant')));
    [['Listen & find', 'find', wordIcon('Fri?', '#2fa8ff'), '#2fa8ff'], ['Missing letters', 'missing', wordIcon('Th_rs', '#3cc47c'), '#3cc47c'], ['Build the word', 'build', wordIcon('S u n', '#f0a400'), '#f0a400'],
      ['Put in order', 'order', wordIcon('1 2 3', '#ff5a5f'), '#ff5a5f'], ['Weekday or weekend?', 'week', picIcon('bag', 'family'), '#ff8a3d'], ['Yesterday & tomorrow', 'ytt', wordIcon('← →', '#8b5cf6'), '#8b5cf6']]
      .forEach(([n, g, ic, c]) => $('dPlay').append(tile(n, ic, c, () => startDays({ game: g }))));
    P.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { Voice.sfx('tap'); openDayCard(+b.dataset.d, false); });
    P.querySelectorAll('.lvbtn').forEach(b => b.onclick = () => {
      const n = +b.dataset.level;
      if (n > pg.unlocked) { b.classList.remove('no'); void b.offsetWidth; Voice.sfx('wrong'); toast('Finish level ' + (n - 1) + ' first!'); return; }
      Voice.sfx('tap'); startDays({ level: n });
    });
    $('dToday').onclick = () => sayToday();
    if ($('dCert')) $('dCert').onclick = () => show('dcert');
  }
  function sayToday() {
    const t = D().todayIndex();
    Voice.say(['d_yesterday_was', D().clip(D().prev(t)), { id: 'd_today_is', gap: 0.1 }, D().clip(t), 'd_tomorrow_will', D().clip(D().next(t)), todayStatus(t)[1]]);
  }

  function startDays(spec) {
    const steps = D().plan(spec);
    round = { topic: 'days', days: spec, steps, total: steps.length, i: 0, score: 0, streak: 0, results: [] };
    $('playStars').innerHTML = starHTML(player.stars);
    menuTab = 'days';
    show('play');
    Voice.state.gb = true;
    nextQuestion('intro_days');
  }
  function daysLevelDone(n, stars) {               // returns extra voice clips for the end of a level
    const pg = daysProg(player), L = D().LEVELS[n - 1], had = pg.stars[n] || 0, out = [];
    if (stars < 2) { $('doneText').textContent += ' ' + "Let's practise this level again!"; out.push('d_try_level'); save(); return out; }
    pg.stars[n] = Math.max(had, stars);
    document.querySelector('#done .trophy').innerHTML = badgeSVG(n, true);
    if (!pg.badges.includes(L.badge)) { pg.badges.push(L.badge); out.push('d_badge'); $('doneText').textContent += ` New badge: ${L.badge}!`; }
    if (n < 5 && pg.unlocked <= n) { pg.unlocked = n + 1; out.push('d_unlocked'); }
    if (n === 5 && !pg.cert) { pg.cert = Date.now(); out.push('d_certificate'); setTimeout(() => { if (current === 'done') show('dcert'); }, 5200); }
    save(); return out;
  }

  /* ----- Days question visuals ----- */
  function dayCard(i, extra = '') { return `<div class="dcard ${dcls(i)} ${extra}">${D().DAYS[i]}</div>`; }
  function fillMissing() {
    if (!q || q.visual.type !== 'missing') return;
    const w = D().DAYS[q.visual.day];
    $('visual').querySelectorAll('.gap').forEach(g => { g.textContent = w[+g.dataset.i]; g.classList.add('filled'); });
  }
  function renderDaysVisual(v, V) {
    if (V.type === 'missing') {
      const w = D().DAYS[V.day];
      v.insertAdjacentHTML('beforeend', `<button class="mword" aria-label="Hear the word">${w.split('').map((c, i) => V.blanks.includes(i) ? `<span class="gap" data-i="${i}">?</span>` : `<span>${c}</span>`).join('')}</button>`);
      v.querySelector('.mword').onclick = () => Voice.say([D().clip(V.day)]);
    } else if (V.type === 'dayseq') {
      v.insertAdjacentHTML('beforeend', `<div class="dayseq">${V.items.map((x, k) => (k ? '<span class="arrow">→</span>' : '') + (x === '?' ? '<div class="dcard q">?</div>' : dayCard(x))).join('')}</div>`);
      v.querySelectorAll('.dcard:not(.q)').forEach(c => { c.onclick = () => Voice.say([D().clip(D().DAYS.indexOf(c.textContent))]); });
    } else if (V.type === 'ytt') {
      const d = V.day, cells = [['Yesterday', D().prev(d), V.ask === 'yesterday'], ['Today', d, false], ['Tomorrow', D().next(d), V.ask === 'tomorrow']];
      v.insertAdjacentHTML('beforeend', `<div class="ytt-vis">${cells.map(([lab, i, ask], k) => `<div class="${k === 1 ? 'mid' : ''}"><small>${lab}</small>${ask ? '<div class="dcard q">?</div>' : k === 1 ? dayCard(i) : '<div class="dcard" style="background:#f3f6fb;color:#9aa8bf">…</div>'}</div>`).join('')}</div>`);
    } else if (V.type === 'week') {
      v.insertAdjacentHTML('beforeend', `<div class="weekstrip">${D().DAYS.map((d, i) => `<span class="${dcls(i)}">${D().SHORT[i]}</span>`).join('')}</div>`);
    } else if (V.type === 'arrange') renderArrange(v, V);
    else if (V.type === 'sort') renderSort(v, V);
  }

  /* ----- Arrange: build a word from letters, or put days in order (tap, or drag and drop) ----- */
  function renderArrange(v, V) {
    const box = el('div', 'arr ' + (V.mode === 'days' ? 'days' : 'letters')), slots = el('div', 'slots'), pool = el('div', 'pool');
    const st = { filled: V.given, misses: 0 };
    V.targets.forEach((t, i) => { const s = el('div', 'slot' + (i < V.given ? ' full' : '')); if (i < V.given) s.textContent = t; slots.append(s); });
    const mark = () => [...slots.children].forEach((s, i) => s.classList.toggle('nextup', i === st.filled));
    const speak = val => Voice.say([V.mode === 'days' ? D().clip(D().DAYS.indexOf(val)) : 'pl_' + val.toLowerCase()]);
    function place(tile) {
      if (locked || !tile.isConnected) return;
      const want = V.targets[st.filled];
      if (tile.dataset.v === want) {
        const s = slots.children[st.filled]; s.textContent = want; s.classList.add('full'); tile.remove();
        st.filled++; st.misses = 0; pool.querySelectorAll('.hint').forEach(h => h.classList.remove('hint')); mark();
        Voice.sfx('pop');
        if (st.filled >= V.targets.length) {
          if (tries === 0) recordFirst(true);
          if (V.mode === 'letters') Voice.say(V.targets.map((c, k) => ({ id: 'pl_' + c.toLowerCase(), gap: k === V.targets.length - 1 ? 0.5 : 0.15 })).concat(D().clip(V.day)));
          setTimeout(() => correctArrange(box), V.mode === 'letters' ? 400 : 0);
        } else speak(want);
      } else {
        tile.classList.remove('no'); void tile.offsetWidth; tile.classList.add('no'); Voice.sfx('wrong');
        tries++; if (tries === 1) recordFirst(false);
        if (++st.misses >= 2) { const h = [...pool.children].find(x => x.dataset.v === want); if (h) h.classList.add('hint'); }
        Voice.say([Q.pick(TRY)]);
      }
    }
    V.pool.forEach(val => {
      const t = el('button', 'atile'); t.textContent = val; t.dataset.v = val; t.setAttribute('aria-label', val);
      let sx = 0, sy = 0, drag = false, moved = false;
      t.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; drag = true; moved = false; t.setPointerCapture(e.pointerId); });
      t.addEventListener('pointermove', e => {
        if (!drag) return;
        if (!moved && Math.hypot(e.clientX - sx, e.clientY - sy) > 10) { moved = true; t.classList.add('dragging'); }
        if (moved) { t.style.left = e.clientX - t.offsetWidth / 2 + 'px'; t.style.top = e.clientY - t.offsetHeight / 2 + 'px'; }
      });
      const end = e => {
        if (!drag) return; drag = false;
        if (moved) {
          t.classList.remove('dragging'); t.style.left = t.style.top = '';
          const r = slots.getBoundingClientRect();
          if (e.clientX >= r.left - 20 && e.clientX <= r.right + 20 && e.clientY >= r.top - 30 && e.clientY <= r.bottom + 30) place(t);
        } else { place(t); }
      };
      t.addEventListener('pointerup', end); t.addEventListener('pointercancel', () => { drag = false; t.classList.remove('dragging'); t.style.left = t.style.top = ''; });
      pool.append(t);
    });
    box.append(slots, pool); v.append(box); mark();
  }
  // Arranging and sorting record their own result as they go, so the shared success path must not record again
  function correctArrange(box) { correct(box, true); }

  /* ----- Sort: weekday or weekend baskets ----- */
  function renderSort(v, V) {
    const wrap = el('div', 'sortb');
    wrap.innerHTML = `<div class="bins"><button class="bin wd" data-b="wd">${Art.pic('school')}<h4>Weekdays</h4><div class="in"></div></button><button class="bin we" data-b="we">${Art.pic('house')}<h4>Weekend</h4><div class="in"></div></button></div><div class="spool"></div>`;
    const spool = wrap.querySelector('.spool'); let sel = null, placed = 0;
    const drop = (tile, bin) => {
      if (locked || !tile) return;
      const i = +tile.dataset.i, right = (i < 5 ? 'wd' : 'we') === bin.dataset.b;
      if (right) {
        bin.querySelector('.in').append(el('span', null, D().SHORT[i])); tile.remove(); placed++; sel = null; Voice.sfx('pop');
        wrap.querySelectorAll('.bin').forEach(b => b.classList.remove('armed'));
        if (placed === 7) { if (tries === 0) recordFirst(true); setTimeout(() => correctArrange(wrap), 200); }
      } else {
        tile.classList.remove('no'); void tile.offsetWidth; tile.classList.add('no'); Voice.sfx('wrong');
        tries++; if (tries === 1) recordFirst(false);
        Voice.say([D().clip(i), i < 5 ? 'd_school_day' : 'd_weekend_day']);
      }
    };
    V.pool.forEach(i => {
      const t = el('button', 'atile'); t.textContent = D().DAYS[i]; t.dataset.i = i; t.setAttribute('aria-label', D().DAYS[i]);
      let sx = 0, sy = 0, drag = false, moved = false;
      t.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; drag = true; moved = false; t.setPointerCapture(e.pointerId); });
      t.addEventListener('pointermove', e => { if (!drag) return; if (!moved && Math.hypot(e.clientX - sx, e.clientY - sy) > 10) { moved = true; t.classList.add('dragging'); } if (moved) { t.style.left = e.clientX - t.offsetWidth / 2 + 'px'; t.style.top = e.clientY - t.offsetHeight / 2 + 'px'; } });
      t.addEventListener('pointerup', e => {
        if (!drag) return; drag = false;
        if (moved) { t.classList.remove('dragging'); t.style.left = t.style.top = ''; const b = [...wrap.querySelectorAll('.bin')].find(b => { const r = b.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; }); if (b) drop(t, b); }
        else { spool.querySelectorAll('.sel').forEach(x => x.classList.remove('sel')); sel = t; t.classList.add('sel'); wrap.querySelectorAll('.bin').forEach(b => b.classList.add('armed')); Voice.say([D().clip(i)]); }
      });
      spool.append(t);
    });
    wrap.querySelectorAll('.bin').forEach(b => b.addEventListener('click', () => { if (sel) drop(sel, b); else Voice.say([b.dataset.b === 'wd' ? 'd_weekday' : 'd_weekend']); }));
    v.append(wrap);
  }

  /* ----- Day card: listen (normal / slow), say it, spell it ----- */
  let dcDay = 0;
  function openDayCard(i, spell) {
    dcDay = i; drawDayCard(); $('dayCard').hidden = false;
    if (spell) spellDay(); else hearDay(false);
  }
  function drawDayCard() {
    const w = D().DAYS[dcDay], word = $('dcWord');
    word.className = 'dc-word rd ' + dcls(dcDay);
    word.innerHTML = w.split('').map(c => `<span>${c}</span>`).join('');
    $('dcTip').textContent = dcDay === 2 ? 'Tricky! The first d is quiet: we say "Wenz-day".' : dcDay === 3 ? 'Tricky! t and h make one sound: th.' : dcDay === 1 ? 'Tuesday: u and e say "oo".' : '';
    $('dcSay').hidden = true;
    $('dcPos').textContent = `${dcDay + 1} of 7`;
  }
  function hearDay(slow) {
    $('dcSay').hidden = true;
    Voice.state.gb = true;
    Voice.say([D().clip(dcDay) + (slow ? '_slow' : ''), { id: 'd_say_it', onStart: () => { $('dcSay').hidden = false; } }]);
  }
  function spellDay() {
    const w = D().DAYS[dcDay], spans = [...$('dcWord').children];
    const items = [{ id: 'd_lets_spell', gap: 0.1 }, { id: D().clip(dcDay), gap: 0.4 }];
    w.split('').forEach((c, k) => items.push({ id: 'pl_' + c.toLowerCase(), gap: 0.3, onStart: () => { spans.forEach(s => s.classList.remove('on')); spans[k].classList.add('on'); } }));
    items.push({ id: D().clip(dcDay), gap: 0.4, onStart: () => spans.forEach(s => s.classList.remove('on')) });
    if (dcDay === 2) items.push({ id: 'd_tip_wed', onStart: () => spans[2].classList.add('quiet') });
    if (dcDay === 3) items.push({ id: 'd_tip_thu', onStart: () => { spans[0].classList.add('on'); spans[1].classList.add('on'); } });
    Voice.state.gb = true;
    Voice.say(items);
  }
  $('dcHear').onclick = () => hearDay(false);
  $('dcSlow').onclick = () => hearDay(true);
  $('dcSpell').onclick = () => spellDay();
  $('dcPrev').onclick = () => { dcDay = D().prev(dcDay); drawDayCard(); hearDay(false); };
  $('dcNext').onclick = () => { dcDay = D().next(dcDay); drawDayCard(); hearDay(false); };
  $('dcClose').onclick = () => { $('dayCard').hidden = true; Voice.stop(); };

  /* ----- Weekdays & weekend explainer ----- */
  enter.dweek = () => {
    Voice.state.gb = true;
    const chip = i => `<button class="chip ${dcls(i)}" data-d="${i}">${D().DAYS[i]}</button>`;
    $('dwAll').innerHTML = [0, 1, 2, 3, 4, 5, 6].map(chip).join('');
    $('dwWd').innerHTML = [0, 1, 2, 3, 4].map(chip).join('');
    $('dwWe').innerHTML = [5, 6].map(chip).join('');
    $('dwPicsWd').innerHTML = Art.pic('school') + Art.pic('bag');
    $('dwPicsWe').innerHTML = Art.pic('house') + Art.pic('family') + Art.pic('ball');
    $('dwPicsHol').innerHTML = Art.pic('holiday');
    document.querySelectorAll('#dweek [data-d]').forEach(b => b.onclick = () => Voice.say([D().clip(+b.dataset.d)]));
    Voice.say(['d_ex_week']);
  };
  document.querySelectorAll('[data-say]').forEach(b => b.addEventListener('click', () => { Voice.state.gb = true; Voice.say([b.dataset.say]); }));
  $('dwPlay').addEventListener('click', () => { Voice.sfx('tap'); startDays({ game: 'week' }); });

  /* ----- Chant on the week wheel ----- */
  enter.dchant = () => {
    Voice.state.gb = true;
    const W = $('wheel'); W.querySelectorAll('.wday').forEach(x => x.remove());
    D().DAYS.forEach((d, i) => {
      const a = (-90 + i * 360 / 7) * Math.PI / 180, b = el('button', 'wday ' + dcls(i), d);
      b.style.left = 50 + 38 * Math.cos(a) + '%'; b.style.top = 50 + 38 * Math.sin(a) + '%';
      b.onclick = () => Voice.say([D().clip(i)]);
      W.append(b);
    });
  };
  $('chantBtn').addEventListener('click', () => {
    const W = [...$('wheel').querySelectorAll('.wday')], on = i => { W.forEach(x => x.classList.remove('on')); if (W[i]) W[i].classList.add('on'); };
    const items = [];
    for (let r = 0; r < 2; r++) D().DAYS.forEach((d, i) => items.push({ id: D().clip(i), gap: 0.3, onStart: () => on(i) }));
    items.push({ id: 'd_chant_end', onStart: () => on(-1) });
    Voice.state.gb = true; Voice.say(items).then(() => on(-1));
  });
  $('chantSong').addEventListener('click', () => { songIdx = SONGS.LIST.findIndex(s => s.id === 'days'); show('sing'); });

  /* ----- Certificate ----- */
  enter.dcert = () => {
    const pg = daysProg(player);
    if (!pg.cert) return show('menu');
    $('certCard').innerHTML = `<div class="trophy-s">${Art.obj('trophy')}</div><p>Certificate of Mastery</p><h2>Days of the Week</h2><p>This is to say that</p><div class="who"></div>
      <p>can recognise, say, spell and order the seven days of the week, and knows about weekdays, the weekend, yesterday, today and tomorrow.</p>
      <div class="badges-row">${[1, 2, 3, 4, 5].map(n => badgeSVG(n, true)).join('')}</div><p>${new Date(pg.cert).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>`;
    $('certCard').querySelector('.who').textContent = player.name;
    Voice.state.gb = true; Voice.say(['d_certificate']);
    [0, 400, 800].forEach(d => setTimeout(() => Confetti.burst(innerWidth * (0.2 + Math.random() * 0.6), innerHeight * 0.3, 60, 1.2), d));
  };
  $('certPrint').addEventListener('click', () => { try { window.print(); } catch (e) {} });


  /* ================= Car brands ================= */
  function carsProg(p) { return p.carsProg || (p.carsProg = { heard: [], countries: [], known: [], correct: 0, rounds: 0, best: {}, ach: [] }); }
  function achSVG(i, on) {
    const C = ['#3cc47c', '#2fa8ff', '#ff8a3d', '#8b5cf6', '#ff5a5f', '#ffc928'][i];
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" fill="${on ? C : '#e6ebf2'}" stroke="${on ? '#fff' : '#cfd8e6'}" stroke-width="6"/>
      <path d="M22 58l6-14c2-4 5-6 9-6h26c4 0 7 2 9 6l6 14v10H22z" fill="#fff"/><circle cx="34" cy="68" r="7" fill="#2b2f36"/><circle cx="66" cy="68" r="7" fill="#2b2f36"/>
      <polygon points="50,14 54,24 65,24 56,30 60,40 50,34 40,40 44,30 35,24 46,24" fill="${on ? '#fff' : '#cfd8e6'}"/></svg>`;
  }
  function checkCarAch() {             // returns true if a new achievement was earned
    const cp = carsProg(player); let got = false;
    CARSQ.ACHIEVEMENTS.forEach(a => { if (!cp.ach.includes(a.id) && a.test(cp)) { cp.ach.push(a.id); got = true; toast('New achievement: ' + a.name + '!'); } });
    if (got) { save(); Voice.sfx('levelup'); }
    return got;
  }
  function renderCarsPanel() {
    const P = $('carsPanel'), cp = carsProg(player), N = CARSQ.BRANDS.length;
    P.innerHTML = `<div class="card cprog"><h3>Cars you know: ${cp.known.length} of ${N}</h3><div class="meter"><i style="width:${cp.known.length / N * 100}%"></i></div>
        <div class="ach">${CARSQ.ACHIEVEMENTS.map((a, i) => `<div class="${cp.ach.includes(a.id) ? '' : 'off'}" title="${a.name}">${achSVG(i, cp.ach.includes(a.id))}<span>${a.name}</span></div>`).join('')}</div></div>
      <h3 class="sect">Play</h3><div class="topic-grid" id="cPlay"></div>
      <h3 class="sect">Learn by country</h3><div id="cLearn"></div>`;
    const tile = (label, icon, colour, fn) => { const b = el('button', 'tile dtile', icon + `<span>${label}</span>`); b.style.setProperty('--tc', colour); b.style.setProperty('--tc-d', shade(colour)); b.onclick = () => { Voice.sfx('tap'); fn(); }; return b; };
    const carIcon = (id, badge) => `<div class="ticon" style="display:grid;place-items:center">${CarArt.car(CARSQ.byId(id), { badge })}</div>`;
    const by = id => CARSQ.byId(id);
    $('cPlay').append(
      tile('Listen & repeat', carIcon('mini', false), '#2fa8ff', () => openCarCard(0, true)),
      tile('Guess the car', carIcon('ferrari', false), '#ff5a5f', () => startCars({ cars: true, game: 'guess' })),
      tile('Match the badge', carIcon('volvo', true), '#8b5cf6', () => startCars({ cars: true, game: 'badge' })),
      tile('Listen & find', carIcon('jeep', false), '#3cc47c', () => startCars({ cars: true, game: 'listen' })),
      tile('Country challenge', `<div class="ticon" style="display:grid;place-items:center;gap:4px;grid-template-columns:1fr 1fr">${['uk', 'japan', 'ghana', 'italy'].map(f => CarArt.flag(f)).join('')}</div>`, '#ff8a3d', () => startCars({ cars: true, game: 'country' })),
      tile('Mixed challenge', carIcon('lamborghini', false), '#f0a400', () => startCars({ cars: true, game: 'mix' })));
    const L = $('cLearn');
    CARSQ.COUNTRIES.forEach(c => {
      const list = CARSQ.BRANDS.filter(b => b.group === c.id);
      const head = el('div', 'ctry', (c.id === 'other' ? '' : CarArt.flag(c.id)) + `<h3>${c.name}</h3>`);
      const g = el('div', 'cgrid');
      list.forEach(b => {
        const bt = el('button', 'cbtn', CarArt.car(b, { badge: false }) + `<span>${esc(b.name)}</span>` + (cp.known.includes(b.id) ? Art.icon('star', 'known') : ''));
        bt.setAttribute('aria-label', b.name);
        bt.onclick = () => { Voice.sfx('tap'); const cpp = carsProg(player); if (!cpp.countries.includes(c.id)) { cpp.countries.push(c.id); save(); } openCarCard(CARSQ.BRANDS.indexOf(b), false); };
        g.append(bt);
      });
      L.append(head, g);
    });
  }
  const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  function startCars(spec) {
    const steps = CARSQ.plan(spec.game);
    round = { topic: 'cars', cars: spec, steps, total: steps.length, i: 0, score: 0, streak: 0, results: [] };
    $('playStars').innerHTML = starHTML(player.stars);
    menuTab = 'cars'; show('play'); Voice.state.gb = true;
    nextQuestion('intro_cars');
  }
  function carsRoundDone(game, stars) {
    const cp = carsProg(player); cp.rounds++; cp.best[game] = Math.max(cp.best[game] || 0, stars); save();
    return checkCarAch() ? ['c_badge'] : [];
  }
  /* Car card: picture, name, country and flag, pronunciation guide, normal and slow audio */
  let ccIdx = 0, ccAuto = false;
  function openCarCard(i, auto) { ccIdx = i; ccAuto = auto; drawCarCard(); $('carCard').hidden = false; hearCar(false); }
  function drawCarCard() {
    const b = CARSQ.BRANDS[ccIdx];
    $('ccPic').innerHTML = CarArt.car(b, { badge: true });
    $('ccName').textContent = b.name;
    $('ccFrom').innerHTML = CarArt.flag(b.flag) + `<span>comes from ${CARSQ.FLAG_NAMES[b.flag].replace(/^United/, 'the United').replace(/^Czech/, 'the Czech')}</span>`;
    $('ccGuide').textContent = b.say;
    $('ccSayIt').hidden = true; $('ccPos').textContent = `${ccIdx + 1} of ${CARSQ.BRANDS.length}`;
    const cp = carsProg(player); if (!cp.heard.includes(b.id)) { cp.heard.push(b.id); save(); }
  }
  function hearCar(slow) {
    const b = CARSQ.BRANDS[ccIdx], c = CARSQ.clip(b);
    Voice.state.gb = true; $('ccSayIt').hidden = true;
    const items = slow ? [{ id: c + '_slow', gap: 0.5 }] : [{ id: c, gap: 0.5 }, { id: 'c_comes_from', gap: 0.15 }, { id: 'cc_' + b.flag, gap: 0.7 }, { id: c, gap: 0.5 }];
    items.push({ id: 'd_say_it', onStart: () => { $('ccSayIt').hidden = false; } });
    Voice.say(items).then(ok => { if (ok && ccAuto && !$('carCard').hidden) setTimeout(() => { if (ccAuto && !$('carCard').hidden) { ccIdx = (ccIdx + 1) % CARSQ.BRANDS.length; drawCarCard(); hearCar(false); } }, 2500); });
    checkCarAch();
  }
  $('ccHear').onclick = () => { ccAuto = false; hearCar(false); };
  $('ccSlow').onclick = () => { ccAuto = false; hearCar(true); };
  $('ccPrev').onclick = () => { ccAuto = false; ccIdx = (ccIdx + CARSQ.BRANDS.length - 1) % CARSQ.BRANDS.length; drawCarCard(); hearCar(false); };
  $('ccNext').onclick = () => { ccAuto = false; ccIdx = (ccIdx + 1) % CARSQ.BRANDS.length; drawCarCard(); hearCar(false); };
  $('ccClose').onclick = () => { ccAuto = false; $('carCard').hidden = true; Voice.stop(); if (current === 'menu' && menuTab === 'cars') renderCarsPanel(); };

  /* ---------- Grown-ups area (behind a simple sum) ---------- */
  // In-app yes/no dialog (system confirm() pop-ups are blocked in some hosts)
  function ask(text) {
    return new Promise(res => {
      $('askText').textContent = text; $('ask').hidden = false;
      const done = v => { $('ask').hidden = true; $('askYes').onclick = $('askNo').onclick = null; res(v); };
      $('askYes').onclick = () => done(true); $('askNo').onclick = () => done(false);
    });
  }
  let gateAns = 0, gateThen = null;
  function openGate(then) {
    const a = 6 + Q.rand(4), b = 3 + Q.rand(7); gateAns = a * b; gateThen = then;
    $('gateQ').textContent = `${a} × ${b} = ?`; $('gateA').value = '';
    $('gate').hidden = false; setTimeout(() => $('gateA').focus(), 50);
  }
  $('parentBtn').addEventListener('click', () => openGate(() => show('parent')));
  $('gateCancel').addEventListener('click', () => { $('gate').hidden = true; });
  const tryGate = () => {
    if (parseInt($('gateA').value, 10) === gateAns) { $('gate').hidden = true; gateThen && gateThen(); }
    else { $('gateA').value = ''; $('gateA').animate?.([{ transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'none' }], 300); }
  };
  $('gateOk').addEventListener('click', tryGate);
  $('gateA').addEventListener('keydown', e => { if (e.key === 'Enter') tryGate(); });

  $('setLimit').addEventListener('change', e => { data.settings.limit = +e.target.value; data.session.used = 0; data.session.hinted = false; save(); });
  [['setVoice', 'voice'], ['setAuto', 'auto'], ['setSfx', 'sfx'], ['setUK', 'uk'], ['setGH', 'gh'], ['setHoliday', 'holiday']].forEach(([id, k]) => {
    $(id).addEventListener('change', e => { data.settings[k] = e.target.checked; applySettings(); save(); });
  });

  enter.parent = () => {
    $('setVoice').checked = data.settings.voice; $('setAuto').checked = data.settings.auto; $('setSfx').checked = data.settings.sfx;
    $('setUK').checked = data.settings.uk; $('setGH').checked = data.settings.gh; $('setLimit').value = String(data.settings.limit || 0); $('setHoliday').checked = !!data.settings.holiday;
    $('voiceNote').textContent = Voice.usingClips ? 'Voice: built-in recorded voice, works offline.' : 'Voice: using this device\'s own voice (recorded voice could not load).';
    const box = $('reports'); box.replaceChildren();
    if (!data.players.length) box.append(el('div', 'card', '<p class="muted">No players yet.</p>'));
    data.players.forEach(p => {
      const c = el('div', 'card');
      const head = el('div', 'report-head', Art.avatar(p.avatar)); const h = el('h3'); h.textContent = p.name; head.append(h, el('div', 'stars', starHTML(p.stars)));
      c.append(head);
      const last = p.last ? new Date(p.last).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : 'not yet';
      c.append(el('p', 'muted', `Age ${p.age} · last played: ${last} · stickers: ${stickersOwned(p)} of ${STICKERS.length}`));
      c.append(progressChart(p));
      let rows = '';
      Q.TOPICS.forEach(t => {
        const r = p.topics[t.id];
        rows += `<tr><td>${t.name}</td><td>${r ? r.stage : AGE_STAGE[p.age]}</td><td>${r ? r.attempts : 0}</td><td>${r && r.attempts ? Math.round(r.correct / r.attempts * 100) + '%' : '—'}</td></tr>`;
      });
      c.append(el('table', null, `<tr><th>Skill</th><th>Level</th><th>Answered</th><th>Right first time</th></tr>${rows}`));
      c.append(skillsBox(p));
      const dpg = daysProg(p), done = Object.keys(dpg.stars).length;
      const cpg = carsProg(p);
      c.append(el('p', 'muted', `Car brands: ${cpg.known.length} of ${CARSQ.BRANDS.length} known · achievements: ${cpg.ach.length ? cpg.ach.map(a => CARSQ.ACHIEVEMENTS.find(x => x.id === a).name).join(', ') : 'none yet'}`));
      c.append(el('p', 'muted', `Days of the week: ${done} of 5 levels complete${dpg.badges.length ? ' · badges: ' + dpg.badges.join(', ') : ''}${dpg.cert ? ' · certificate earned ' + new Date(dpg.cert).toLocaleDateString('en-GB') : ''}`));
      const act = el('div', 'actions');
      const sel = el('select', null, [3, 4, 5, 6, 7].map(n => `<option value="${n}"${n === p.age ? ' selected' : ''}>Age ${n}</option>`).join(''));
      sel.setAttribute('aria-label', 'Age');
      sel.onchange = async () => {
        if (await ask(`Change ${p.name}'s age to ${sel.value}? Levels will restart for that age.`)) { p.age = +sel.value; for (const k in p.topics) { p.topics[k].stage = AGE_STAGE[p.age]; p.topics[k].recent = []; } save(); enter.parent(); }
        else sel.value = p.age;
      };
      const reset = el('button', 'btn', 'Reset progress'); reset.onclick = async () => { if (await ask(`Reset all progress and stars for ${p.name}?`)) { p.topics = {}; p.stars = 0; save(); enter.parent(); } };
      const del = el('button', 'btn btn-danger', 'Delete player'); del.onclick = async () => { if (await ask(`Delete ${p.name}? This cannot be undone.`)) { data.players = data.players.filter(x => x !== p); if (player === p) player = null; save(); enter.parent(); } };
      act.append(sel, reset, del); c.append(act);
      box.append(c);
    });
  };

  /* ---------- Install + offline ---------- */
  let installEvt = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; $('installBtn').hidden = false; });
  $('installBtn').addEventListener('click', async () => { if (!installEvt) return; installEvt.prompt(); await installEvt.userChoice; installEvt = null; $('installBtn').hidden = true; });
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));

  if (data.last) player = data.players.find(p => p.id === data.last) || null;
  window.__app = { version: APP_VERSION, get q() { return q; }, get round() { return round; }, get data() { return data; }, band, get built() { return built; } };   // for testing
})();
