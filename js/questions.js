/* Question generator. Pure functions: no DOM. Stage 1 ≈ age 3-4, stage 2 ≈ age 5, stage 3 ≈ age 6-7. */
(function (root) {
  const rand = n => Math.floor(Math.random() * n);
  const between = (a, b) => a + rand(b - a + 1);
  const pick = a => a[rand(a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1);[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const N = n => 'n' + n;
  const WORD = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ');

  const OBJECTS = ['apple', 'orange', 'star', 'balloon', 'fish', 'chick', 'flower', 'ball'];
  const PLURAL = { apple: 'apples', orange: 'oranges', star: 'stars', balloon: 'balloons', fish: 'fish', chick: 'chicks', flower: 'flowers', ball: 'footballs' };
  const COLOURS = ['#ff5a5f', '#2fa8ff', '#ffc928', '#3cc47c', '#8b5cf6', '#ff8a3d', '#ff6fb5', '#1fb5c4'];
  const COLOUR_OBJ = { star: 1, balloon: 1, fish: 1, flower: 1 };   // objects that can change colour
  const objColour = o => COLOUR_OBJ[o] ? pick(COLOURS) : null;

  // Numeric options: the answer plus nearby distractors, shown in order like a number line
  function numOptions(ans, lo, hi, count) {
    const set = new Set([ans]);
    const near = shuffle([-1, 1, -2, 2, -3, 3, 4, -4, 5, -5]);
    for (const d of near) { if (set.size >= count) break; const v = ans + d; if (v >= lo && v <= hi) set.add(v); }
    for (let v = lo; set.size < count && v <= hi + 10; v++) set.add(v);
    return [...set].sort((a, b) => a - b).map(v => ({ kind: 'num', value: String(v), label: String(v) }));
  }
  const nOpts = stage => (stage === 1 ? 3 : 4);

  const T = {};

  T.counting = s => {
    const [lo, hi] = [[1, 5], [3, 10], [8, 20]][s - 1];
    const n = between(lo, hi), obj = pick(OBJECTS);
    return {
      prompt: `How many ${PLURAL[obj]} can you count?`, say: ['count_' + obj],
      visual: { type: 'objects', n, obj, colour: objColour(obj) },
      options: numOptions(n, Math.max(1, lo - 1), hi, nOpts(s)), answer: String(n), reveal: 'count'
    };
  };

  T.numbers = s => {
    const max = [5, 10, 20][s - 1];
    const kinds = s === 1 ? ['find'] : s === 2 ? ['find', 'next', 'next', 'before'] : ['find', 'next', 'before', 'more', 'less'];
    const k = pick(kinds);
    if (k === 'find') {
      const n = between(s === 1 ? 1 : 0, max);
      return { prompt: `Can you find the number ${WORD[n]}?`, say: ['find_number', N(n)], visual: { type: 'listen' },
        options: numOptions(n, 0, max, nOpts(s)).map(o => ({ ...o, colourful: true })), answer: String(n), reveal: 'num' };
    }
    if (k === 'next' || k === 'before') {
      const a = between(k === 'next' ? 0 : 1, max - 2);   // shows a, a+1 then asks
      const ans = k === 'next' ? a + 2 : a - 1;
      const items = k === 'next' ? [a, a + 1, '?'] : ['?', a + 1, a + 2];
      const answer = k === 'next' ? a + 2 : a;
      return { prompt: k === 'next' ? 'Which number comes next?' : 'Which number comes before?', say: [k === 'next' ? 'next_number' : 'before_number'],
        visual: { type: 'track', items }, options: numOptions(answer, 0, max, nOpts(s)), answer: String(answer), reveal: 'num', _ans: ans };
    }
    const n = k === 'more' ? between(0, max - 1) : between(1, max);
    const ans = k === 'more' ? n + 1 : n - 1;
    return { prompt: `What is one ${k} than ${n}?`, say: [k === 'more' ? 'one_more' : 'one_less', N(n)],
      visual: { type: 'bignum', n, tag: k === 'more' ? '1 more' : '1 less' }, options: numOptions(ans, 0, max, nOpts(s)), answer: String(ans), reveal: 'num' };
  };

  T.addition = s => {
    const max = [5, 10, 20][s - 1];
    let a, b;
    if (s < 3) { a = between(1, max - 1); b = between(1, max - a); }
    else { a = between(2, 15); b = between(2, Math.min(9, max - a)); if (b < 2) { a = 9; b = between(2, 9); } }
    const ans = a + b, obj = pick(OBJECTS);
    return {
      prompt: s < 3 ? `${a} add ${b}. How many altogether?` : `What is ${a} add ${b}?`,
      say: s < 3 ? [N(a), 'add', N(b), 'altogether'] : ['what_is', N(a), 'add', N(b)],
      visual: s < 3 ? { type: 'sum', a, b, obj, colour: objColour(obj), eq: s === 2 } : { type: 'equation', parts: [a, '+', b, '=', '?'] },
      options: numOptions(ans, 0, max, nOpts(s)), answer: String(ans), reveal: s < 3 ? 'count' : 'num'
    };
  };

  T.subtraction = s => {
    const max = [5, 10, 20][s - 1];
    const a = between(s === 3 ? 8 : 2, max);
    const b = s === 1 ? between(1, a - 1) : between(1, s === 3 ? Math.min(a, 10) : a);
    const ans = a - b, obj = pick(OBJECTS);
    return {
      prompt: s < 3 ? `${a} take away ${b}. How many are left?` : `What is ${a} take away ${b}?`,
      say: s < 3 ? [N(a), 'take_away', N(b), 'left'] : ['what_is', N(a), 'take_away', N(b)],
      visual: s < 3 ? { type: 'sub', a, b, obj, colour: objColour(obj), eq: s === 2 } : { type: 'equation', parts: [a, '−', b, '=', '?'] },
      options: numOptions(ans, 0, max, nOpts(s)), answer: String(ans), reveal: s < 3 ? 'count' : 'num'
    };
  };

  T.bonds = s => {
    if (s < 3) {
      const total = s === 1 ? 5 : 10, k = between(1, total - 1);
      return { prompt: `How many more to make ${total}?`, say: ['to_make', N(total)], visual: { type: 'frame', total, filled: k },
        options: numOptions(total - k, 0, total, nOpts(s)), answer: String(total - k), reveal: 'num' };
    }
    const total = Math.random() < 0.3 ? 20 : 10, k = between(total === 20 ? 10 : 1, total - 1), ans = total - k;
    const parts = Math.random() < 0.5 ? [k, '+', '?', '=', total] : ['?', '+', k, '=', total];
    return { prompt: `How many more to make ${total}?`, say: ['to_make', N(total)], visual: { type: 'equation', parts },
      options: numOptions(ans, 0, total, 4), answer: String(ans), reveal: 'num' };
  };

  const SIDES = { triangle: 3, square: 4, rectangle: 4, pentagon: 5, hexagon: 6 };
  T.shapes = s => {
    const pool = [['circle', 'square', 'triangle', 'rectangle'], ['circle', 'square', 'triangle', 'rectangle', 'oval', 'star', 'heart'],
      ['circle', 'square', 'triangle', 'rectangle', 'oval', 'star', 'heart', 'pentagon', 'hexagon']][s - 1];
    const rot = shape => (s === 1 || shape === 'circle' || shape === 'heart' ? 0 : s === 2 ? pick([0, 0, 10, -10]) : pick([0, 15, -15, 30, -30]));
    if (s === 3 && Math.random() < 0.4) {
      const shape = pick(Object.keys(SIDES));
      return { prompt: 'How many sides does this shape have?', say: ['sides'], visual: { type: 'shape', shape, colour: pick(COLOURS), rot: shape === 'square' ? 0 : rot(shape) },
        options: [3, 4, 5, 6].map(v => ({ kind: 'num', value: String(v), label: String(v) })), answer: String(SIDES[shape]), reveal: 'num' };
    }
    const shape = pick(pool);
    // avoid look-alike pairs for the youngest (square/rectangle, circle/oval) unless the target is one of them on stage 3
    let others = pool.filter(x => x !== shape);
    if (s < 3) others = others.filter(x => !((shape === 'circle' && x === 'oval') || (shape === 'oval' && x === 'circle')));
    const chosen = shuffle([shape, ...shuffle(others).slice(0, nOpts(s) - 1)]);
    const cols = shuffle(COLOURS);
    return { prompt: `Can you find the ${shape}?`, say: ['find_' + shape], visual: { type: 'listen' },
      options: chosen.map((x, i) => ({ kind: 'shape', value: x, shape: x, colour: cols[i], rot: rot(x), label: x })), answer: shape, reveal: 'shape' };
  };

  T.patterns = s => {
    if (s === 3 && Math.random() < 0.35) {
      const step = pick([2, 5, 10]), start = step === 2 ? pick([0, 2, 4, 6]) : step === 5 ? pick([0, 5, 10, 15, 20]) : pick([0, 10, 20, 30, 40, 50]);
      const seq = [0, 1, 2, 3].map(i => start + i * step), ans = start + 4 * step;
      const opts = shuffle([ans, ans + step, ans - 1, ans + 1].filter((v, i, a) => a.indexOf(v) === i)).slice(0, 4).sort((x, y) => x - y);
      return { prompt: 'What comes next in the pattern?', say: ['pattern_next'], visual: { type: 'track', items: [...seq, '?'] },
        options: opts.map(v => ({ kind: 'num', value: String(v), label: String(v) })), answer: String(ans), reveal: 'num' };
    }
    const unitsByStage = [['AB'], ['AB', 'AAB', 'ABB'], ['ABC', 'AABB', 'ABB', 'ABC']][s - 1];
    const unit = pick(unitsByStage);
    const useObjects = s > 1 && Math.random() < 0.6;
    let tokens;
    if (useObjects) tokens = shuffle(OBJECTS).slice(0, 4).map(o => ({ kind: 'item', obj: o, colour: COLOUR_OBJ[o] ? COLOURS[rand(8)] : null }));
    else { const cs = shuffle(COLOURS).slice(0, 4); tokens = cs.map(c => ({ kind: 'item', obj: 'counter', colour: c })); }
    tokens.forEach((t, i) => { t.value = 'p' + i; });
    const letters = { A: 0, B: 1, C: 2 };
    const full = [];
    const len = unit.length <= 2 ? 6 : unit.length === 3 ? 7 : 8;
    for (let i = 0; full.length < len; i++) full.push(unit[i % unit.length]);
    const nextLetter = unit[len % unit.length];
    const seq = full.map(L => tokens[letters[L]]);
    const answerTok = tokens[letters[nextLetter]];
    const used = [...new Set(unit.split(''))].map(L => tokens[letters[L]]);
    const opts = shuffle([...used, tokens[3]].slice(0, nOpts(s)));
    if (!opts.includes(answerTok)) opts[0] = answerTok;
    return { prompt: 'What comes next in the pattern?', say: ['pattern_next'], visual: { type: 'pattern', seq },
      options: shuffle(opts).map(t => ({ ...t, label: t.obj })), answer: answerTok.value, reveal: 'this' };
  };

  T.compare = s => {
    if (s === 3 && Math.random() < 0.6) {
      let a = between(0, 20), b = between(0, 20); while (b === a) b = between(0, 20);
      const big = Math.random() < 0.5;
      return { prompt: big ? 'Which number is bigger?' : 'Which number is smaller?', say: [big ? 'bigger' : 'smaller'],
        visual: { type: 'compare', mode: 'num', left: a, right: b }, options: [{ kind: 'group', value: 'L' }, { kind: 'group', value: 'R' }],
        answer: (big ? a > b : a < b) ? 'L' : 'R', reveal: 'num', revealNum: big ? Math.max(a, b) : Math.min(a, b) };
    }
    const max = [5, 10, 10][s - 1];
    const same = s > 1 && Math.random() < 0.2;
    let a = between(1, max), b;
    if (same) b = a; else { const minDiff = s === 1 ? 2 : 1; do { b = between(1, max); } while (Math.abs(a - b) < minDiff); }
    const fewer = s > 1 && !same && Math.random() < 0.4;
    const obj = pick(OBJECTS), colour = objColour(obj);
    const options = [{ kind: 'group', value: 'L' }, { kind: 'group', value: 'R' }];
    if (s > 1) options.push({ kind: 'same', value: 'same', label: 'Same' });
    const answer = same ? 'same' : (fewer ? (a < b ? 'L' : 'R') : (a > b ? 'L' : 'R'));
    const sayId = fewer ? 'fewer' : s > 1 ? 'more_same' : 'more';
    return { prompt: fewer ? 'Which group has fewer?' : s > 1 ? 'Which group has more? Or are they the same?' : 'Which group has more?', say: [sayId],
      visual: { type: 'compare', mode: 'objects', left: a, right: b, obj, colour }, options, answer, reveal: same ? 'same' : 'this' };
  };

  const TOPICS = [
    { id: 'counting', name: 'Counting', colour: '#ff5a5f' },
    { id: 'numbers', name: 'Numbers', colour: '#2fa8ff' },
    { id: 'addition', name: 'Adding', colour: '#3cc47c' },
    { id: 'subtraction', name: 'Taking away', colour: '#ff8a3d' },
    { id: 'bonds', name: 'Number bonds', colour: '#8b5cf6' },
    { id: 'shapes', name: 'Shapes', colour: '#1fb5c4' },
    { id: 'patterns', name: 'Patterns', colour: '#ff6fb5' },
    { id: 'compare', name: 'More or fewer', colour: '#f0a400' }
  ];

  function make(topic, stage) {
    stage = Math.min(3, Math.max(1, stage | 0 || 1));
    const q = T[topic](stage);
    q.topic = topic; q.stage = stage;
    return q;
  }

  // The clip ids that reveal a wrong answer
  function revealSay(q) {
    if (q.reveal === 'num') return ['reveal', N(q.revealNum ?? Number(q.answer))];
    if (q.reveal === 'shape') return ['reveal_this', 'is_' + q.answer];
    if (q.reveal === 'same') return ['same'];
    if (q.reveal === 'count') return ['count_together'];
    return ['reveal_this'];
  }

  const api = { make, revealSay, TOPICS, OBJECTS, COLOURS, WORD, shuffle, pick, rand };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Q = api;
})(typeof window !== 'undefined' ? window : globalThis);
