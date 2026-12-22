// Run: node tests/days.test.js — checks the Days of the week module's logic, dates and voice clips.
const fs = require('fs'), path = require('path');
const D = require('../js/days.js');
const src = fs.readFileSync(path.join(__dirname, '../js/clips.js'), 'utf8');
const CLIPS = JSON.parse(src.slice(src.indexOf('{'), src.lastIndexOf('}') + 1));
let fails = 0; const fail = (m, x) => { if (fails++ < 15) console.log('FAIL', m, x ? JSON.stringify(x) : ''); };
const need = new Set(['intro_days', 'd_choose', 'd_lets_spell', 'd_say_it', 'd_tip_wed', 'd_tip_thu', 'd_today_is', 'd_yesterday_was', 'd_tomorrow_will',
  'd_today_weekend', 'd_today_holiday', 'd_today_school', 'd_ex_week', 'd_ex_weekdays', 'd_ex_weekend', 'd_ex_holiday', 'd_chant_end', 'd_wheel',
  'd_badge', 'd_unlocked', 'd_try_level', 'd_certificate', 'd_weekday', 'd_weekend', 'sing_days']);
D.DAYS.forEach((d, i) => { need.add(D.clip(i)); need.add(D.clip(i) + '_slow'); d.toLowerCase().split('').forEach(c => need.add('pl_' + c)); });

// Dates: 21 to 27 December 2026 is Monday to Sunday
for (let k = 0; k < 7; k++) { const dt = new Date(2026, 11, 21 + k, 12); if (D.todayIndex(dt) !== k) fail(`todayIndex ${dt.toDateString()} = ${D.todayIndex(dt)}, expected ${k}`); }
if (D.todayIndex(new Date(2027, 0, 1, 9)) !== 4) fail('1 January 2027 should be a Friday');
if (D.next(6) !== 0 || D.prev(0) !== 6) fail('week should wrap: after Sunday comes Monday');
if (D.DAYS.filter((d, i) => D.isWeekday(i)).join() !== 'Monday,Tuesday,Wednesday,Thursday,Friday') fail('weekdays wrong');

// Every level and game, many times
const specs = [...[1, 2, 3, 4, 5].map(level => ({ level })), ...Object.keys(D.GAMES).map(game => ({ game }))];
let n = 0;
for (const spec of specs) for (let r = 0; r < 300; r++) for (const step of D.plan(spec)) {
  for (let today = 0; today < 7; today++) {
    const q = D.make(step, today); n++;
    [...q.say, ...q.reveal].forEach(id => need.add(id.id || id));
    if (!q.prompt || /undefined|NaN/.test(q.prompt)) fail('bad prompt', q);
    if (q.options.length) {
      const vals = q.options.map(o => o.value);
      if (!vals.includes(q.answer)) fail('answer missing from options', q);
      if (new Set(vals).size !== vals.length) fail('duplicate options', q);
    }
    const V = q.visual;
    if (q.kind === 'next' && q.answer !== D.DAYS[D.next(V.items[0])]) fail('next day wrong', q);
    if (q.kind === 'before' && q.answer !== D.DAYS[D.prev(V.items[1])]) fail('day before wrong', q);
    if (q.kind === 'ytt' && q.answer !== D.DAYS[V.ask === 'yesterday' ? D.prev(V.day) : D.next(V.day)]) fail('yesterday/tomorrow wrong', q);
    if (q.kind === 'ytt' && q.say[0] === 'd_today_is' && V.day !== today) fail('"today is" must use the real day', q);
    if (q.kind === 'missing' && V.blanks.map(i => D.DAYS[V.day][i]).join('') !== q.answer) fail('missing letters wrong', q);
    if (V.type === 'arrange') {
      if (V.pool.length !== V.targets.length - V.given) fail('pool size', q);
      if ([...V.pool].sort().join() !== V.targets.slice(V.given).sort().join()) fail('pool must hold exactly the missing pieces', q);
      if (V.mode === 'days' && V.targets.length === 3) { const s = D.DAYS.indexOf(V.targets[0]); if (V.targets[1] !== D.DAYS[D.next(s)] || V.targets[2] !== D.DAYS[D.next(D.next(s))]) fail('3-day order not consecutive', q); }
      if (V.mode === 'days' && V.targets.length === 7 && V.targets.join() !== D.DAYS.join()) fail('week must start with Monday', q);
    }
    if (q.kind === 'week' && q.answer === 'school' && !D.isWeekday(D.DAYS.indexOf(q.prompt.split(' ')[1]))) fail('school day answer wrong', q);
  }
}
const gbOK = id => CLIPS[id] || CLIPS['gb_' + id];
for (const id of need) { if (!gbOK(id)) fail('missing clip text: ' + id); if (!fs.existsSync(path.join(__dirname, '../audio', id + '.mp3')) && !fs.existsSync(path.join(__dirname, '../audio', 'gb_' + id + '.mp3'))) fail('missing audio: ' + id); }
console.log(fails ? `${fails} failures` : `OK: ${n} Days questions checked, dates correct, ${need.size} voice clips present`);
process.exit(fails ? 1 : 0);
