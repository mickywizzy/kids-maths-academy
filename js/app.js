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
  const BACK = { newplayer: 'players', menu: 'players', play: 'menu', done: 'menu', parent: 'players', songs: 'menu', sing: 'songs' };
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
    d.settings = Object.assign({ voice: true, sfx: true, auto: true }, d.settings);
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
  document.querySelectorAll('[data-owl]').forEach(o => { o.innerHTML = Art.owl(); });
  document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => { Voice.sfx('tap'); show(b.dataset.go); }));
  document.querySelector('.daily-ic').innerHTML = Art.topicIcon('daily');
  document.querySelector('.sb-ic').innerHTML = Art.icon('music');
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
    Voice.preload(['hello', 'new_player', 'choose_game', ...PRAISE, ...TRY, 'reveal', ...Object.keys(window.CLIPS || {})]);
    show(data.players.length ? 'players' : 'newplayer');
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
    Q.TOPICS.forEach(t => {
      const stage = rec(player, t.id).stage;
      const b = el('button', 'tile', Art.topicIcon(t.id) + `<span>${t.name}</span><span class="lvl" aria-label="Level ${stage} of 3">${[1, 2, 3].map(i => Art.icon('star', 'ic' + (i <= stage ? ' on' : ''))).join('')}</span>`);
      b.style.setProperty('--tc', t.colour); b.style.setProperty('--tc-d', shade(t.colour));
      b.onclick = () => { Voice.sfx('tap'); startRound(t.id); };
      grid.append(b);
    });
    Voice.say(['choose_game']);
  };
  $('dailyBtn').addEventListener('click', () => { Voice.sfx('tap'); startRound('daily'); });
  function shade(hex) { const n = parseInt(hex.slice(1), 16), f = v => Math.round(v * 0.78); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; }

  /* ---------- Playing ---------- */
  let player = null, round = null, q = null, tries = 0, locked = false, counted = 0, qToken = 0, autoTimer = null, layoutFn = null, lastKey = '', lastPraise = '';

  function startRound(topic) {
    const daily = topic === 'daily';
    const ids = Q.TOPICS.map(t => t.id);
    round = { topic, daily, total: daily ? 10 : 5, i: 0, score: 0, streak: 0, results: [],
      order: daily ? [...Q.shuffle(ids), ...Q.shuffle(ids)].slice(0, 10) : null };
    $('playStars').innerHTML = starHTML(player.stars);
    show('play');
    nextQuestion('intro_' + topic);
  }

  function nextQuestion(intro) {
    clearTimeout(autoTimer);
    if (round.i >= round.total) return finish();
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
      return;
    }
    const items = q.say.map(id => (id === 'take_away' && q.visual.type === 'sub') ? { id, onStart: markGone } : id);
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
      V.seq.forEach(t => p.append(el('span', null, Art.obj(t.obj, t.colour))));
      p.append(el('span', 'slot', '?'));
      v.append(p);
      const n = V.seq.length + 1;
      layoutFn = () => { const { w, h } = box(); const one = fit(n, 1, w, h, 96), two = fit(Math.ceil(n / 2), 2, w, h, 96);
        const s = Math.max(one, two); setOS(s); p.style.maxWidth = (s >= one ? n : Math.ceil(n / 2)) * s * 1.14 + 'px'; };
    } else if (V.type === 'compare') {
      const c = el('div', 'compare'); const groups = [];
      [['L', V.left], ['R', V.right]].forEach(([side, n]) => {
        const b = el('button', 'gbtn'); b.dataset.value = side;
        if (V.mode === 'num') { b.append(el('span', 'num', String(n))); b.setAttribute('aria-label', String(n)); }
        else { const g = el('div', 'grp'); for (let i = 0; i < n; i++) g.append(el('span', null, Art.obj(V.obj, V.colour))); b.append(g); groups.push(g); b.setAttribute('aria-label', n + ' ' + V.obj); }
        b.onclick = () => answer(b, side);
        c.append(b);
      });
      v.append(c);
      if (V.mode !== 'num') layoutFn = () => {
        const { w, h } = box(); const n = Math.max(V.left, V.right), w2 = (w - 14) / 2 - 28, h2 = h - 28;
        let best = 0, bc = 1; for (let k = 1; k <= 5; k++) { const s = fit(k, Math.ceil(n / k), w2, h2, 80); if (s > best) { best = s; bc = k; } }
        groups.forEach(g => cols(g, bc)); setOS(best);
      };
    }
  }

  function renderAnswers() {
    const a = $('answers'); a.replaceChildren();
    const opts = q.options.filter(o => o.kind !== 'group');
    a.hidden = !opts.length;
    a.style.setProperty('--n', opts.length);
    opts.forEach((o, i) => {
      const b = el('button', 'ans');
      if (o.kind === 'num') { b.textContent = o.label; b.classList.add('k' + (i % 4)); }
      else if (o.kind === 'shape') b.innerHTML = Art.shape(o.shape, o.colour, o.rot);
      else if (o.kind === 'item') b.innerHTML = Art.obj(o.obj, o.colour);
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
    if (first) { recordFirst(true); round.score++; round.streak++; player.stars++; save(); flyStar(btn); }
    else round.streak = 0;
    round.results[round.i] = first ? 'ok' : 'miss';
    renderDots();
    const [x, y] = centre(btn); Confetti.burst(x, y, first ? 46 : 24);
    Voice.sfx('correct'); owlMood('happy');
    let p = round.streak === 5 ? 'streak5' : round.streak === 3 ? 'streak3' : null;
    if (!p) { do { p = Q.pick(PRAISE); } while (p === lastPraise); lastPraise = p; }
    setTimeout(() => { if (my === qToken) nextBtn.hidden = false; }, 500);
    Voice.say([p]).then(ok => { if (ok && my === qToken) autoTimer = setTimeout(advance, 900); });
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
    const suggest = roundsDone % 3 === 0;            // every third round, the owl suggests a song break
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
    band.play(from, () => { cancelAnimationFrame(raf); raf = 0; pausedAt = 0; setPlayIcon(false); showLine(0); $('songEnd').hidden = false; Voice.say(['song_done']); });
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

  /* ---------- Grown-ups area (behind a simple sum) ---------- */
  // In-app yes/no dialog (system confirm() pop-ups are blocked in some hosts)
  function ask(text) {
    return new Promise(res => {
      $('askText').textContent = text; $('ask').hidden = false;
      const done = v => { $('ask').hidden = true; $('askYes').onclick = $('askNo').onclick = null; res(v); };
      $('askYes').onclick = () => done(true); $('askNo').onclick = () => done(false);
    });
  }
  let gateAns = 0;
  $('parentBtn').addEventListener('click', () => {
    const a = 6 + Q.rand(4), b = 3 + Q.rand(7); gateAns = a * b;
    $('gateQ').textContent = `${a} × ${b} = ?`; $('gateA').value = '';
    $('gate').hidden = false; setTimeout(() => $('gateA').focus(), 50);
  });
  $('gateCancel').addEventListener('click', () => { $('gate').hidden = true; });
  const tryGate = () => {
    if (parseInt($('gateA').value, 10) === gateAns) { $('gate').hidden = true; show('parent'); }
    else { $('gateA').value = ''; $('gateA').animate?.([{ transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'none' }], 300); }
  };
  $('gateOk').addEventListener('click', tryGate);
  $('gateA').addEventListener('keydown', e => { if (e.key === 'Enter') tryGate(); });

  [['setVoice', 'voice'], ['setAuto', 'auto'], ['setSfx', 'sfx']].forEach(([id, k]) => {
    $(id).addEventListener('change', e => { data.settings[k] = e.target.checked; applySettings(); save(); });
  });

  enter.parent = () => {
    $('setVoice').checked = data.settings.voice; $('setAuto').checked = data.settings.auto; $('setSfx').checked = data.settings.sfx;
    $('voiceNote').textContent = Voice.usingClips ? 'Voice: built-in recorded voice, works offline.' : 'Voice: using this device\'s own voice (recorded voice could not load).';
    const box = $('reports'); box.replaceChildren();
    if (!data.players.length) box.append(el('div', 'card', '<p class="muted">No players yet.</p>'));
    data.players.forEach(p => {
      const c = el('div', 'card');
      const head = el('div', 'report-head', Art.avatar(p.avatar)); const h = el('h3'); h.textContent = p.name; head.append(h, el('div', 'stars', starHTML(p.stars)));
      c.append(head);
      const last = p.last ? new Date(p.last).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : 'not yet';
      c.append(el('p', 'muted', `Age ${p.age} · last played: ${last}`));
      let rows = '';
      Q.TOPICS.forEach(t => {
        const r = p.topics[t.id];
        rows += `<tr><td>${t.name}</td><td>${r ? r.stage : AGE_STAGE[p.age]}</td><td>${r ? r.attempts : 0}</td><td>${r && r.attempts ? Math.round(r.correct / r.attempts * 100) + '%' : '—'}</td></tr>`;
      });
      c.append(el('table', null, `<tr><th>Skill</th><th>Level</th><th>Answered</th><th>Right first time</th></tr>${rows}`));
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
  window.__app = { get q() { return q; }, get round() { return round; }, data, band, get built() { return built; } };   // for testing
})();
