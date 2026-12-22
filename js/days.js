/* Days of the week: data and question generator (pure, Node-testable).
   Day index 0 = Monday ... 6 = Sunday (UK weeks start on Monday). */
(function (root) {
  const rand = n => Math.floor(Math.random() * n);
  const pick = a => a[rand(a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1);[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const clip = i => 'dw_' + DAYS[i].toLowerCase();
  const next = i => (i + 1) % 7, prev = i => (i + 6) % 7;
  const isWeekday = i => i < 5;
  // Today from the device's own clock (JavaScript's getDay: 0 = Sunday)
  const todayIndex = (date = new Date()) => (date.getDay() + 6) % 7;
  const dayOpt = i => ({ kind: 'dword', value: DAYS[i], label: DAYS[i] });
  const ALPHA = 'abcdefghijklmnoprstuvwy';

  // Distinct-looking distractors for beginners (different first letters), any days later on
  function dayOptions(ans, count, easy, exclude = []) {
    const out = [ans];
    for (const i of shuffle([0, 1, 2, 3, 4, 5, 6])) {
      if (out.length >= count) break;
      if (out.includes(i) || exclude.includes(i)) continue;
      if (easy && out.some(o => DAYS[o][0] === DAYS[i][0])) continue;
      out.push(i);
    }
    return shuffle(out).map(dayOpt);
  }

  const MISSING_TRICKY = [[2, [2, 3]], [3, [1, 2]], [1, [1, 2]], [5, [3, 4]], [2, [4, 5]], [4, [2, 3]]];   // Wed "dn", Thu "hu", Tue "ue", Sat "ur", Wed "es", Fri "id"
  function missingOptions(ans, word) {
    const set = new Set([ans]);
    if (ans.length === 2 && ans[0] !== ans[1]) set.add(ans[1] + ans[0]);       // swapped letters, a common slip
    while (set.size < 3) {
      const c = ans.length === 1 ? pick(ALPHA.split('')) : pick(ALPHA.split('')) + pick(ALPHA.split(''));
      if (c !== ans) set.add(c);
    }
    return shuffle([...set]).map(x => ({ kind: 'letters', value: x, label: x }));
  }

  const T = {
    find(arg) {
      const d = rand(7);
      return { prompt: `Can you find ${DAYS[d]}?`, say: ['d_find', clip(d)], visual: { type: 'listen' }, options: dayOptions(d, arg >= 2 ? 4 : 3, arg < 2), answer: DAYS[d], reveal: ['reveal_this', clip(d)] };
    },
    first() {
      const d = rand(7), L = DAYS[d][0];
      const letters = shuffle([L, ...shuffle(['M', 'T', 'W', 'F', 'S'].filter(x => x !== L)).slice(0, 2)]);
      return { prompt: `Which letter does ${DAYS[d]} start with?`, say: [clip(d), 'd_first_letter'], visual: { type: 'listen' },
        options: letters.map(x => ({ kind: 'letters', value: x, label: x })), answer: L, reveal: ['reveal_this', clip(d)] };
    },
    missing(arg) {
      let d, blanks;
      if (arg >= 3) [d, blanks] = pick(MISSING_TRICKY);
      else {
        d = rand(7); const w = DAYS[d];
        const start = 1 + rand(w.length - (arg === 2 ? 2 : 1) - 1);
        blanks = arg === 2 ? [start, start + 1] : [start];
      }
      const w = DAYS[d], ans = blanks.map(i => w[i]).join('');
      return { prompt: blanks.length > 1 ? 'Which letters are missing?' : 'Which letter is missing?', say: [blanks.length > 1 ? 'd_missing2' : 'd_missing1', clip(d)],
        visual: { type: 'missing', day: d, blanks }, options: missingOptions(ans, w), answer: ans, reveal: ['reveal_this', clip(d)] };
    },
    build(arg) {
      const d = arg <= 1 ? pick([0, 4, 6]) : rand(7), letters = DAYS[d].split('');
      const given = arg >= 3 ? 0 : 1;
      return { prompt: `Can you spell ${DAYS[d]}?`, say: ['d_build', clip(d)], visual: { type: 'arrange', mode: 'letters', day: d, targets: letters, given, pool: shuffle(letters.slice(given)) },
        options: [], answer: null, reveal: [] };
    },
    order(arg) {
      if (arg === 7) return { prompt: 'Put the days in order. Start with Monday.', say: ['d_order'], visual: { type: 'arrange', mode: 'days', targets: DAYS.slice(), given: 0, pool: shuffle(DAYS) }, options: [], answer: null, reveal: [] };
      const s = arg === 4 ? pick([4, 5, 6]) : rand(5);          // arg 4: across the weekend, e.g. Saturday, Sunday, Monday
      const t = [s, next(s), next(next(s))].map(i => DAYS[i]);
      let pool = shuffle(t); while (pool.join() === t.join()) pool = shuffle(t);
      return { prompt: 'Put these days in order.', say: ['d_order3'], visual: { type: 'arrange', mode: 'days', targets: t, given: 0, pool }, options: [], answer: null, reveal: [] };
    },
    next(arg) {
      const d = arg === 'sun' ? 6 : rand(7), a = next(d);
      return { prompt: `Which day comes after ${DAYS[d]}?`, say: ['d_next', clip(d)], visual: { type: 'dayseq', items: [d, '?'] }, options: dayOptions(a, 3, false, [d]), answer: DAYS[a], reveal: ['reveal_this', clip(a)] };
    },
    before() {
      const d = rand(7), a = prev(d);
      return { prompt: `Which day comes before ${DAYS[d]}?`, say: ['d_before', clip(d)], visual: { type: 'dayseq', items: ['?', d] }, options: dayOptions(a, 3, false, [d]), answer: DAYS[a], reveal: ['reveal_this', clip(a)] };
    },
    sort() {
      return { prompt: 'Is it a weekday or the weekend? Put each day in the right place.', say: ['d_sort'], visual: { type: 'sort', pool: shuffle([0, 1, 2, 3, 4, 5, 6]) }, options: [], answer: null, reveal: [] };
    },
    week() {
      const k = pick(['is', 'is', 'is', 'weekend', 'weekdays', 'week', 'beforeWeekend', 'lastSchool', 'firstWeekend', 'afterSunday']);
      const nums = (ans, list) => list.map(n => ({ kind: 'num', value: String(n), label: String(n) }));
      if (k === 'is') {
        const d = rand(7), ans = isWeekday(d) ? 'school' : 'weekend';
        return { prompt: `Is ${DAYS[d]} a school day or a weekend day?`, say: ['d_is', clip(d), 'd_school_or_weekend'], visual: { type: 'dayseq', items: [d] },
          options: [{ kind: 'dtype', value: 'school', label: 'School day' }, { kind: 'dtype', value: 'weekend', label: 'Weekend' }], answer: ans, reveal: [ans === 'school' ? 'd_school_day' : 'd_weekend_day'] };
      }
      if (k === 'weekend') return { prompt: 'How many days are in a weekend?', say: ['d_how_many_weekend'], visual: { type: 'week' }, options: nums(2, [1, 2, 3]), answer: '2', reveal: ['reveal', 'n2'] };
      if (k === 'weekdays') return { prompt: 'How many weekdays are there?', say: ['d_how_many_weekdays'], visual: { type: 'week' }, options: nums(5, [4, 5, 6, 7]), answer: '5', reveal: ['reveal', 'n5'] };
      if (k === 'week') return { prompt: 'How many days are in a week?', say: ['d_how_many_week'], visual: { type: 'week' }, options: nums(7, [5, 6, 7, 8]), answer: '7', reveal: ['reveal', 'n7'] };
      if (k === 'beforeWeekend') return { prompt: 'Which day comes just before the weekend?', say: ['d_before_weekend'], visual: { type: 'week' }, options: shuffle([3, 4, 5]).map(dayOpt), answer: 'Friday', reveal: ['reveal_this', clip(4)] };
      if (k === 'lastSchool') return { prompt: 'What is the last normal school day of the week?', say: ['d_last_school'], visual: { type: 'week' }, options: shuffle([4, 5, 0]).map(dayOpt), answer: 'Friday', reveal: ['reveal_this', clip(4)] };
      if (k === 'firstWeekend') return { prompt: 'What is the first day of the weekend?', say: ['d_first_weekend'], visual: { type: 'week' }, options: shuffle([4, 5, 6]).map(dayOpt), answer: 'Saturday', reveal: ['reveal_this', clip(5)] };
      return T.next('sun');
    },
    ytt(arg, today) {
      const real = today != null && Math.random() < 0.3;
      const d = real ? today : rand(7), ask = real ? 'tomorrow' : pick(['yesterday', 'tomorrow']), a = ask === 'yesterday' ? prev(d) : next(d);
      return { prompt: real ? `Today is ${DAYS[d]}. What day will it be tomorrow?` : `If today is ${DAYS[d]}, what day ${ask === 'yesterday' ? 'was yesterday' : 'will it be tomorrow'}?`,
        say: [real ? 'd_today_is' : 'd_if_today', clip(d), ask === 'yesterday' ? 'd_q_yesterday' : 'd_q_tomorrow'], visual: { type: 'ytt', day: d, ask },
        options: dayOptions(a, 3, false, [d]), answer: DAYS[a], reveal: ['reveal_this', clip(a)] };
    }
  };

  // What each level and each game is made of
  const LEVELS = [
    { n: 1, short: 'Spot', name: 'Recognition', badge: 'Day spotter', plan: [['find', 1], ['first'], ['find', 1], ['first'], ['find', 2], ['find', 2]] },
    { n: 2, short: 'Spell', name: 'Spelling', badge: 'Super speller', plan: [['missing', 1], ['build', 1], ['missing', 2], ['build', 2], ['missing', 3], ['build', 3]] },
    { n: 3, short: 'Order', name: 'Sequencing', badge: 'Week builder', plan: [['order', 3], ['next'], ['before'], ['order', 4], ['order', 7], ['next', 'sun']] },
    { n: 4, short: 'Know', name: 'Understanding', badge: 'Weekend wizard', plan: [['sort'], ['week'], ['week'], ['ytt'], ['week'], ['ytt']] },
    { n: 5, short: 'Master', name: 'Mastery', badge: 'Days champion', plan: null }
  ];
  const GAMES = {
    find: [['find', 1], ['find', 1], ['find', 2], ['find', 2], ['first']],
    missing: [['missing', 1], ['missing', 1], ['missing', 2], ['missing', 2], ['missing', 3]],
    build: [['build', 1], ['build', 2], ['build', 2], ['build', 3], ['build', 3]],
    order: [['order', 3], ['order', 3], ['order', 7], ['order', 4], ['order', 7]],
    week: [['sort'], ['week'], ['week'], ['week'], ['week']],
    ytt: [['ytt'], ['ytt'], ['next'], ['ytt'], ['before']]
  };
  function plan(spec) {
    if (spec.level) {
      const L = LEVELS[spec.level - 1];
      if (L.plan) return L.plan;
      const mix = [['find', 2], ['first'], ['missing', 2], ['missing', 3], ['build', 3], ['order', 7], ['next'], ['before'], ['week'], ['week'], ['ytt'], ['sort']];
      return shuffle(mix).slice(0, 8);
    }
    return GAMES[spec.game];
  }
  function make(step, today) {
    const q = T[step[0]](step[1], today);
    q.topic = 'days'; q.stage = 1; q.kind = step[0];
    return q;
  }

  const api = { DAYS, SHORT, clip, next, prev, isWeekday, todayIndex, LEVELS, GAMES, plan, make, T };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.DAYSQ = api;
})(typeof window !== 'undefined' ? window : globalThis);
