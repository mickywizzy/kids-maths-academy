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
    else {   // each colour also has its own shape, so colour-blind children can still see the pattern
      const cs = shuffle(COLOURS).slice(0, 4), sh = shuffle(['circle', 'square', 'triangle', 'star']);
      tokens = cs.map((c, i) => ({ kind: 'shape', shape: sh[i], colour: c, rot: 0 }));
    }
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
      options: shuffle(opts).map(t => ({ ...t, label: t.obj || t.shape })), answer: answerTok.value, reveal: 'this' };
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


  /* ---------- Money: UK (pounds and pence) and Ghana (cedis and pesewas) ---------- */
  // Amounts are kept in the smaller unit (pence / pesewas). Only amounts the voice can say are used.
  const SAYABLE = new Set([...Array(21).keys(), 25, 30, 35, 40, 45, 50, 60, 70, 80, 90, 100]);
  const CUR = {
    uk: { coins: [1, 2, 5, 10, 20, 50, 100, 200], notes: [500, 1000, 2000], small: [1, 2, 5, 10], unitCoin: 1,
      fmt: v => (v < 100 ? v + 'p' : '£' + v / 100), sayAmt: v => (v === 1 ? ['one_penny'] : v < 100 ? [N(v), 'pence'] : v === 100 ? ['one_pound'] : [N(v / 100), 'pounds']) },
    gh: { coins: [5, 10, 20, 50, 100, 200], notes: [500, 1000, 2000, 5000], small: [100, 200, 500, 1000], unitCoin: 100,
      fmt: v => (v < 100 ? v + 'Gp' : 'GH₵' + v / 100), sayAmt: v => (v < 100 ? [N(v), 'pesewas'] : v === 100 ? ['one_cedi'] : [N(v / 100), 'cedis']) }
  };
  const itemClip = (cur, v) => `item_${cur}_${v}`;
  const ITEM_NAME = (cur, v) => CUR[cur].fmt(v) + (((cur === 'uk' && v >= 500) || (cur === 'gh' && v >= 500)) ? ' note' : ' coin');

  // Options in the amount's own unit (pence or whole pounds/cedis), shown in order
  function moneyOptions(cur, ans, step, lo, hi, count) {
    const C = CUR[cur];
    const set = new Set([ans]);
    for (const d of shuffle([-1, 1, -2, 2, -3, 3, 4, -4])) { if (set.size >= count) break; const v = ans + d * step; if (v >= lo && v <= hi && SAYABLE.has(v / (step >= 100 ? 100 : 1))) set.add(v); }
    for (let v = lo; set.size < count && v <= hi * 3; v += step) set.add(v);
    return [...set].sort((a, b) => a - b).map(v => ({ kind: 'amount', value: String(v), label: C.fmt(v), cur }));
  }
  function moneyQ(cur, s) {
    const C = CUR[cur];
    const kinds = s === 1 ? ['find', 'count'] : s === 2 ? ['find', 'total', 'total', 'more'] : ['total', 'change', 'change', 'more', 'notes'];
    const k = pick(kinds);
    if (k === 'find') {
      const pool = s === 1 ? C.coins.slice(0, cur === 'uk' ? 5 : 4).concat(C.coins[C.coins.length - 2]) : C.coins.concat(C.notes);
      const v = pick(pool), others = shuffle(pool.filter(x => x !== v)).slice(0, nOpts(s) - 1);
      return { prompt: `Can you find the ${ITEM_NAME(cur, v)}?`, say: ['find_the', itemClip(cur, v)], visual: { type: 'listen' },
        options: shuffle([v, ...others]).map(x => ({ kind: 'money', value: String(x), cur, v: x, label: ITEM_NAME(cur, x) })), answer: String(v), reveal: 'item' };
    }
    if (k === 'count') {         // count the single-unit coins: 1p coins, or 1 cedi coins
      const n = between(1, 5), u = C.unitCoin;
      return { prompt: 'How much money is here?', say: ['money_total'], visual: { type: 'money', cur, items: Array(n).fill(u) },
        options: moneyOptions(cur, n * u, u, u, 6 * u, 3), answer: String(n * u), reveal: 'amount' };
    }
    if (k === 'total' || k === 'notes') {
      let items, total;
      for (let tries = 0; tries < 200; tries++) {
        if (k === 'notes') items = cur === 'uk' ? [pick([500, 1000]), pick([100, 200, 500, 1000])] : [pick([500, 1000]), pick([100, 200, 500, 1000])];
        else if (s === 2) items = Array.from({ length: between(2, 3) }, () => pick(C.small));
        else items = Array.from({ length: between(2, 4) }, () => pick(cur === 'uk' ? [1, 2, 5, 10, 20, 50] : [5, 10, 20, 50]));
        total = items.reduce((a, b) => a + b, 0);
        const inUnits = total >= 100 && total % 100 === 0 ? total / 100 : total;
        if (k === 'notes' || (s === 2 && (cur === 'uk' ? total <= 20 : total <= 2000))) { if (SAYABLE.has(total >= 100 ? total / 100 : total)) break; }
        else if (total <= 100 && SAYABLE.has(inUnits) && (total < 100 || total === 100)) break;
      }
      items.sort((a, b) => b - a);
      const big = total >= 100 && total % 100 === 0 && (cur === 'gh' ? s === 2 || k === 'notes' : k === 'notes');
      const step = big ? 100 : (total % 5 === 0 && total > 20 ? 5 : 1);
      return { prompt: 'How much money is here?', say: ['money_total'], visual: { type: 'money', cur, items },
        options: moneyOptions(cur, total, step, step, big ? 4000 : 100, 4), answer: String(total), reveal: 'amount' };
    }
    if (k === 'change') {        // pay with 10p/20p (UK) or a GH₵10 note (Ghana)
      let price, paid;
      if (cur === 'uk') { paid = pick([10, 20]); price = between(paid === 10 ? 1 : 11, paid - 1); }
      else { paid = 1000; price = between(1, 9) * 100; }
      const ch = paid - price, step = cur === 'uk' ? 1 : 100;
      return { prompt: `This costs ${C.fmt(price)}. You pay with ${C.fmt(paid)}. How much change do you get?`,
        say: ['costs', ...C.sayAmt(price), 'you_pay', ...C.sayAmt(paid), 'change'],
        visual: { type: 'change', cur, price, paid, obj: pick(['ball', 'apple', 'orange', 'balloon', 'flower']) },
        options: moneyOptions(cur, ch, step, step, paid, 4), answer: String(ch), reveal: 'amount' };
    }
    // which is worth more / less
    const pool = s === 2 ? C.coins : C.coins.concat(C.notes);
    let a = pick(pool), b = pick(pool); while (b === a) b = pick(pool);
    const more = s === 2 || Math.random() < 0.5;
    return { prompt: more ? 'Which one is worth more?' : 'Which one is worth less?', say: [more ? 'worth_more' : 'worth_less'],
      visual: { type: 'compare', mode: 'money', cur, left: a, right: b }, options: [{ kind: 'group', value: 'L' }, { kind: 'group', value: 'R' }],
      answer: (more ? a > b : a < b) ? 'L' : 'R', reveal: 'this' };
  }
  T.money_uk = s => moneyQ('uk', s);
  T.money_gh = s => moneyQ('gh', s);


  /* ---------- Phonics (British voice clips: pl_ letter names, ps_ letter sounds, pw_ words, p_ prompts) ---------- */
  const ORDER = 's a t p i n m d g o c k e u r h b f l j v w x y z q'.split(' ');   // school teaching order
  const SOUND_OF = { c: 'k', ck: 'k', ll: 'l', ss: 's', ff: 'f', q: 'qu' };
  const LOOKALIKE = [['b', 'd', 'p', 'q'], ['m', 'n', 'u', 'h'], ['i', 'l', 'j', 't'], ['v', 'w', 'y', 'x'], ['c', 'o', 'e', 'a'], ['f', 't', 'k', 'l']];
  const DIGRAPHS = ['ch', 'sh', 'th', 'ng', 'qu', 'ai', 'ee', 'igh', 'oa', 'oo', 'ar', 'or', 'ur', 'ow', 'oi', 'ear', 'air', 'ure'];
  // Words split into their sounds: graphemes joined by "-", "=" overrides the sound (is = i-s=z)
  const BLEND = [
    ['a-t', 'i-n', 'i-t', 'i-s=z', 'o-n', 'u-p', 'a-n', 'a-m'],
    ['c-a-t', 'd-o-g', 's-u-n', 'p-i-g', 'h-a-t', 'b-u-s', 'b-e-d', 'c-u-p', 'p-e-n', 'h-e-n', 'b-o-x', 'f-o-x', 'b-a-g', 'v-a-n', 'w-e-b', 'm-u-g'],
    ['f-r-o-g', 'd-r-u-m', 'f-l-a-g', 'c-r-a-b', 't-e-n-t', 'h-a-n-d', 'sh-i-p', 'f-i-sh', 'd-u-ck', 's-o-ck', 'b-e-ll', 'n-e-s-t', 's-t-ar', 'm-oo-n', 'b-oo=oo2-k', 'g-oa-t']];
  const segs = w => w.split('-').map(p => { const [g, o] = p.split('='); return { g, s: o || SOUND_OF[g] || g }; });
  const wordOf = w => segs(w).map(x => x.g).join('');
  const STARTS = ['sun', 'pig', 'hat', 'bus', 'bed', 'cup', 'pen', 'hen', 'box', 'fox', 'bag', 'van', 'web', 'mug', 'dog', 'cat', 'tent', 'nest',
    'moon', 'goat', 'kite', 'lion', 'rabbit', 'apple', 'orange', 'egg', 'umbrella'];
  const letterOpt = g => ({ kind: 'letter', value: g, label: g });
  // distractors that each make a different sound, and not the answer's sound (c and k never appear together)
  function soundOpts(answer, pool, n) {
    const snd = x => SOUND_OF[x] || x, seen = new Set([snd(answer)]), out = [answer];
    for (const x of shuffle(pool)) { if (out.length >= n) break; if (!seen.has(snd(x))) { seen.add(snd(x)); out.push(x); } }
    return shuffle(out).map(letterOpt);
  }

  T.ph_letters = s => {
    const pool = s === 1 ? ORDER.slice(0, 12) : ORDER;
    if (Math.random() < (s === 1 ? 0.2 : 0.25)) {              // trace a letter
      const L = pick(pool);
      return { prompt: `Let's write the letter ${L}.`, say: ['p_watch_letter', 'pl_' + L], visual: { type: 'trace', n: L, font: 'letter' }, options: [], answer: null, reveal: 'none' };
    }
    const L = pick(pool);
    let others;
    if (s === 3) { const grp = LOOKALIKE.find(g => g.includes(L)); others = shuffle((grp || pool).filter(x => x !== L)); }
    else others = shuffle(pool.filter(x => x !== L));
    others = others.slice(0, nOpts(s) - 1);
    if (others.length < nOpts(s) - 1) others = others.concat(shuffle(pool.filter(x => x !== L && !others.includes(x))).slice(0, nOpts(s) - 1 - others.length));
    const opts = shuffle([L, ...others]).map(letterOpt);
    if (s >= 2 && Math.random() < 0.35)
      return { prompt: 'Find the small letter that matches the big letter.', say: ['p_match_big'], visual: { type: 'letter', text: L.toUpperCase() }, options: opts, answer: L, reveal: 'letter' };
    return { prompt: `Can you find the letter ${L}?`, say: [{ id: 'p_find_letter', gap: 0.25 }, 'pl_' + L], visual: { type: 'listen' }, options: opts, answer: L, reveal: 'letter' };
  };

  T.ph_sounds = s => {
    if (s === 3 && Math.random() < 0.7) {                       // two- and three-letter sounds
      const g = pick(DIGRAPHS);
      const opts = shuffle([g, ...shuffle(DIGRAPHS.filter(x => x !== g)).slice(0, 3)]).map(letterOpt);
      return { prompt: 'Which letters make this sound?', say: [{ id: 'p_which_letter', gap: 0.6 }, { id: 'ps_' + g, gap: 0.9 }, 'ps_' + g], visual: { type: 'listen' }, options: opts, answer: g, reveal: 'sound', sound: g };
    }
    if (s >= 2 && Math.random() < 0.5) {                        // first sound of a picture word
      const w = pick(STARTS), first = w[0];
      const opts = soundOpts(first, ORDER.slice(0, 20), nOpts(s));
      return { prompt: 'What sound does this start with?', say: [{ id: 'p_starts', gap: 0.5 }, 'pw_' + w], visual: { type: 'picture', word: w }, options: opts, answer: first, reveal: 'sound', sound: SOUND_OF[first] || first };
    }
    const pool = s === 1 ? ORDER.slice(0, 8) : ORDER.slice(0, 20);
    const L = pick(pool);
    const opts = soundOpts(L, pool, nOpts(s));
    return { prompt: 'Which letter makes this sound?', say: [{ id: 'p_which_letter', gap: 0.6 }, { id: 'ps_' + (SOUND_OF[L] || L), gap: 0.9 }, 'ps_' + (SOUND_OF[L] || L)], visual: { type: 'listen' }, options: opts, answer: L, reveal: 'sound', sound: SOUND_OF[L] || L };
  };

  T.ph_blend = s => {
    const list = BLEND[s - 1], w = pick(list), sg = segs(w), word = wordOf(w);
    const others = shuffle(list.filter(x => x !== w)).slice(0, 2).map(wordOf);
    if (s === 1)                                                // hear the sounds, tap the written word
      return { prompt: 'Listen to the sounds. Which word is it?', say: [{ id: 'p_listen_blend', gap: 0.6 }, ...sg.map(x => ({ id: 'ps_' + x.s, gap: 0.55 }))], visual: { type: 'listen' },
        options: shuffle([word, ...others]).map(x => ({ kind: 'word', value: x, label: x })), answer: word, reveal: 'word', word };
    return { prompt: 'Tap the sound buttons, then blend them. Which picture is it?', say: ['p_blend'], visual: { type: 'blend', segs: sg, word },
      options: shuffle([word, ...others]).map(x => ({ kind: 'pic', value: x, label: x })), answer: word, reveal: 'blend', word };
  };

  /* ---------- Writing numbers (tracing) ---------- */
  T.tracing = s => {
    const n = s === 1 ? between(1, 5) : s === 2 ? between(0, 9) : between(10, 20);
    return { prompt: `Let's write the number ${n}.`, say: ['watch_me', N(n)], visual: { type: 'trace', n }, options: [], answer: null, reveal: 'none' };
  };

  const TOPICS = [
    { id: 'counting', name: 'Counting', colour: '#ff5a5f' },
    { id: 'numbers', name: 'Numbers', colour: '#2fa8ff' },
    { id: 'addition', name: 'Adding', colour: '#3cc47c' },
    { id: 'subtraction', name: 'Taking away', colour: '#ff8a3d' },
    { id: 'bonds', name: 'Number bonds', colour: '#8b5cf6' },
    { id: 'shapes', name: 'Shapes', colour: '#1fb5c4' },
    { id: 'patterns', name: 'Patterns', colour: '#ff6fb5' },
    { id: 'compare', name: 'More or fewer', colour: '#f0a400' },
    { id: 'tracing', name: 'Write numbers', colour: '#e8434a' },
    { id: 'money_uk', name: 'UK money', colour: '#2b7bd6', money: true },
    { id: 'money_gh', name: 'Ghana money', colour: '#1e9e5a', money: true },
    { id: 'ph_letters', name: 'Letter recognition', colour: '#ff5a5f', area: 'phonics' },
    { id: 'ph_sounds', name: 'Phonics', colour: '#2fa8ff', area: 'phonics' },
    { id: 'ph_blend', name: 'Blending', colour: '#3cc47c', area: 'phonics' }
  ];
  const DAILY = ['counting', 'numbers', 'addition', 'subtraction', 'bonds', 'shapes', 'patterns', 'compare'];

  function make(topic, stage) {
    stage = Math.min(3, Math.max(1, stage | 0 || 1));
    const q = T[topic](stage);
    q.topic = topic; q.stage = stage;
    return q;
  }

  // The clip ids that reveal a wrong answer
  function revealSay(q) {
    if (Array.isArray(q.reveal)) return q.reveal;     // Days questions carry their own reveal clips
    if (q.reveal === 'num') return ['reveal', N(q.revealNum ?? Number(q.answer))];
    if (q.reveal === 'shape') return ['reveal_this', 'is_' + q.answer];
    if (q.reveal === 'same') return ['same'];
    if (q.reveal === 'count') return ['count_together'];
    if (q.reveal === 'amount') return ['reveal', ...CUR[q.topic === 'money_uk' ? 'uk' : 'gh'].sayAmt(Number(q.answer))];
    if (q.reveal === 'item') return ['reveal_this', itemClip(q.topic === 'money_uk' ? 'uk' : 'gh', Number(q.answer))];
    if (q.reveal === 'none') return [];
    if (q.reveal === 'letter') return ['reveal_this', 'pl_' + q.answer];
    if (q.reveal === 'sound') return ['reveal_this', 'ps_' + q.sound];
    if (q.reveal === 'word' || q.reveal === 'blend') return ['reveal_this', 'pw_' + q.word];
    return ['reveal_this'];
  }

  const api = { make, revealSay, TOPICS, DAILY, CUR, BLEND, segs, wordOf, STARTS, OBJECTS, COLOURS, WORD, shuffle, pick, rand };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Q = api;
})(typeof window !== 'undefined' ? window : globalThis);
