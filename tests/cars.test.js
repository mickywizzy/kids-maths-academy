// Run: node tests/cars.test.js — checks the Car brands module's data, questions and voice clips.
const fs = require('fs'), path = require('path');
const C = require('../js/cars.js');
const src = fs.readFileSync(path.join(__dirname, '../js/clips.js'), 'utf8');
const CLIPS = JSON.parse(src.slice(src.indexOf('{'), src.lastIndexOf('}') + 1));
const art = fs.readFileSync(path.join(__dirname, '../js/carart.js'), 'utf8');
let fails = 0; const fail = (m, x) => { if (fails++ < 15) console.log('FAIL', m, x ? JSON.stringify(x) : ''); };
const need = new Set(['intro_cars', 'c_choose', 'c_comes_from', 'c_badge', 'c_all', 'd_say_it']);
const want = { germany: ['BMW', 'Mercedes-Benz', 'Audi', 'Volkswagen', 'Porsche'], japan: ['Toyota', 'Honda', 'Nissan', 'Mazda', 'Mitsubishi', 'Suzuki', 'Lexus'],
  usa: ['Ford', 'Chevrolet', 'Tesla', 'Jeep', 'Cadillac', 'Dodge'], uk: ['Bentley', 'Rolls-Royce', 'Jaguar', 'Land Rover', 'Aston Martin', 'MINI'],
  italy: ['Ferrari', 'Lamborghini', 'Maserati', 'Fiat', 'Alfa Romeo'], france: ['Peugeot', 'Renault', 'Citroën', 'Bugatti'], sweden: ['Volvo', 'Polestar', 'Koenigsegg'], korea: ['Hyundai', 'Kia', 'Genesis'] };
for (const [g, names] of Object.entries(want)) { const got = C.BRANDS.filter(b => b.group === g).map(b => b.name); if (got.join() !== names.join()) fail(`${g} brands`, got); }
if (C.BRANDS.filter(b => b.group === 'other').length < 3) fail('need other countries');
const ids = new Set();
for (const b of C.BRANDS) {
  if (ids.has(b.id)) fail('duplicate id ' + b.id); ids.add(b.id);
  if (!C.FLAG_NAMES[b.flag]) fail('no country name for ' + b.id);
  if (!new RegExp(`\\b${b.flag}:`).test(art)) fail('no flag drawing for ' + b.flag);
  if (!b.say) fail('no pronunciation guide ' + b.id);
  need.add('cb_' + b.id); need.add('cb_' + b.id + '_slow'); need.add('cc_' + b.flag);
  if (C.BRANDS.some(x => x !== b && x.style[0] === b.style[0] && x.style[1] === b.style[1])) fail('two brands drawn the same', b.id);
}
let n = 0;
for (const g of Object.keys(C.GAMES)) for (let r = 0; r < 400; r++) for (const step of C.plan(g)) {
  const q = C.make(step); n++;
  [...q.say, ...q.reveal].forEach(id => need.add(id.id || id));
  const vals = q.options.map(o => o.value);
  if (!vals.includes(q.answer)) fail('answer missing', q);
  if (new Set(vals).size !== vals.length) fail('duplicate options', q);
  if (!C.byId(q.brand)) fail('question without a brand', q);
  if ((q.kind === 'guess' || q.kind === 'listen')) { const st = q.options.map(o => C.byId(o.value).style[0]); if (new Set(st).size !== st.length) fail('two look-alike cars in one picture question', q); }
  if (q.kind === 'country' && q.answer !== C.byId(q.brand).flag) fail('wrong country', q);
}
for (const id of need) { if (!CLIPS[id]) fail('missing clip text ' + id); if (!fs.existsSync(path.join(__dirname, '../audio', id + '.mp3'))) fail('missing audio ' + id); }
console.log(fails ? `${fails} failures` : `OK: ${C.BRANDS.length} brands in ${C.COUNTRIES.length} groups, ${n} questions checked, ${need.size} voice clips present`);
process.exit(fails ? 1 : 0);
