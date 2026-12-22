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
  const BACK = { newplayer: 'players', menu: 'players', play: 'menu', done: 'menu', parent: 'players', songs: 'menu', sing: 'songs', stickers: 'menu' };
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
    d.settings = Object.assign({ voice: true, sfx: true, auto: true, uk: true, gh: true, limit: 0 }, d.settings);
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
    $('tabMaths').setAttribute('aria-selected', String(tab === 'maths')); $('tabPhonics').setAttribute('aria-selected', String(tab === 'phonics'));
    $('dailyBtn').hidden = tab !== 'maths';
    $('menuBubble').textContent = tab === 'maths' ? 'Choose a game to play!' : 'Choose a phonics game!';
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
    Voice.state.gb = tab === 'phonics';
    Voice.say([tab === 'maths' ? 'choose_game' : 'p_choose']);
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
    for (let k = 0; k < 6; k++) { q = Q.make(t, stage); const key = JSON.stringify([q.prompt, q.visual, q.answer]); if (key !== lastKey) { lastKey = key; break; } }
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

  function correct(btn) {
    locked = true;
    const my = qToken, first = tries === 0;
    btn.classList.add('correct');
    targets().forEach(t => { if (t !== btn) t.disabled = true; });
    let gotSticker = false;
    if (first) { recordFirst(true); round.score++; round.streak++; gotSticker = addStar(); flyStar(btn); }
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
    Voice.say(words);
  }
  $('againBtn').addEventListener('click', () => { Voice.sfx('tap'); startRound(round.topic); });


  /* ---------- Song time ---------- */
  const band = SONGS.Player(() => Voice.context());
  let roundsDone = 0, songIdx = 0, built = null, raf = 0, noteIdx = -1, lineIdx = -1, pausedAt = 0, lastBeat = -1, flip = false;
  const THEME_PROPS = { party: ['balloon', 'up'], xmas: ['snow', 'fall'], night: ['star', 'twinkle'] };
  $('songsBtn').addEventListener('click', () => { Voice.sfx('tap'); show('songs'); });
  $('doneSongs').addEventListener('click', () => { Voice.sfx('tap'); show('songs'); });

  enter.songs = () => {
    const box = $('songList'); box.replaceChildren();
    ['Birthday', 'Christmas', 'Fun songs'].forEach(g => {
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
    const items = V.segs.map((sg, i) => ({ id: 'ps_' + sg.s, gap: 0.22, onStart: () => glowTile(i) }));
    items.push({ id: 'pw_' + V.word, onStart: () => { wrap && wrap.classList.add('all'); setTimeout(() => wrap && wrap.classList.remove('all'), 1200); } });
    return withIntro ? ['reveal_this', 'p_lets_blend', ...items] : items;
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
  [['setVoice', 'voice'], ['setAuto', 'auto'], ['setSfx', 'sfx'], ['setUK', 'uk'], ['setGH', 'gh']].forEach(([id, k]) => {
    $(id).addEventListener('change', e => { data.settings[k] = e.target.checked; applySettings(); save(); });
  });

  enter.parent = () => {
    $('setVoice').checked = data.settings.voice; $('setAuto').checked = data.settings.auto; $('setSfx').checked = data.settings.sfx;
    $('setUK').checked = data.settings.uk; $('setGH').checked = data.settings.gh; $('setLimit').value = String(data.settings.limit || 0);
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
