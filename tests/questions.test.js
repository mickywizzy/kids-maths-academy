// Run: node tests/questions.test.js  — generates thousands of questions and checks each one.
const fs = require('fs'), path = require('path');
const Q = require('../js/questions.js');
const TRACE = require('../js/trace.js');
const src = fs.readFileSync(path.join(__dirname, '../js/clips.js'), 'utf8');
const CLIPS = JSON.parse(src.slice(src.indexOf('{'), src.lastIndexOf('}') + 1));
const audioDir = path.join(__dirname, '../audio');
let fails = 0; const fail = (m, q) => { if (fails++ < 15) console.log('FAIL', m, JSON.stringify(q)); };
const need = new Set(['hello', 'new_player', 'choose_game', 'tap_to_count', 'count_together', 'round_done', 'you_got', 'stars_word', 'star_word',
  'streak3', 'streak5', ...[1,2,3,4,5,6,7,8].map(i => 'praise' + i), 'try1', 'try2', 'try3', 'intro_daily', ...Array.from({length: 21}, (_, i) => 'n' + i)]);
for (const t of Q.TOPICS) {
  need.add('intro_' + t.id);
  for (let s = 1; s <= 3; s++) for (let k = 0; k < 3000; k++) {
    const q = Q.make(t.id, s);
    [...q.say, ...Q.revealSay(q)].forEach(id => need.add(id));
    if (t.id === 'tracing') { if (!TRACE.strokes(q.visual.n).strokes.every(st => st.pts.length > 10)) fail('trace strokes', q); continue; }
    const vals = q.options.map(o => o.value);
    if (!vals.includes(q.answer)) fail(`${t.id}/${s}: answer not in options`, q);
    if (new Set(vals).size !== vals.length) fail(`${t.id}/${s}: duplicate options`, q);
    if (q.options.some(o => o.kind === 'num' && (Number(o.value) < 0 || !Number.isFinite(Number(o.value))))) fail(`${t.id}/${s}: bad number option`, q);
    if (!q.prompt || q.prompt.includes('undefined') || q.prompt.includes('NaN')) fail(`${t.id}/${s}: bad prompt`, q);
    [...q.say, ...Q.revealSay(q)].forEach(id => need.add(id));
    const V = q.visual;
    if (V.type === 'objects' && (V.n < 1 || V.n > 20)) fail('objects range', q);
    if (V.type === 'sub' && (V.b < 1 || V.b > V.a)) fail('sub range', q);
    if (q.reveal === 'count' && Number(q.answer) > 20) fail('count reveal > 20', q);
    if (s === 1 && q.options.length > 3 && q.options[0].kind !== 'group') fail('stage 1 should offer 3 choices', q);
    if (q.visual.type === 'money') { const sum = q.visual.items.reduce((a, b) => a + b, 0); if (String(sum) !== q.answer) fail('money total mismatch', q); }
    if (q.visual.type === 'change' && String(q.visual.paid - q.visual.price) !== q.answer) fail('change mismatch', q);
    if (t.id.startsWith('money') && q.options.some(o => o.kind === 'amount' && Number(o.value) <= 0)) fail('non-positive amount option', q);
  }
}
for (const id of need) {
  if (!CLIPS[id]) fail('missing clip text: ' + id);
  if (!fs.existsSync(path.join(audioDir, id + '.mp3'))) fail('missing audio file: ' + id);
}
console.log(fails ? `${fails} failures` : `OK: ${Q.TOPICS.length * 9000} questions checked, ${need.size} voice clips referenced and present`);
process.exit(fails ? 1 : 0);
