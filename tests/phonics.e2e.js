// Browser check of the Phonics section. Needs a local server on :8765.  node tests/phonics.e2e.js [outdir]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots';
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [], clips = new Set(); p.on('pageerror', e => errors.push(e.message)); p.on('console', m => m.type() === 'error' && errors.push(m.text()));
  p.on('response', r => { const m = r.url().match(/audio\/(\w+)\.mp3/); if (m) (r.ok() ? clips.add(m[1]) : errors.push('audio ' + r.status() + ' ' + m[1])); });
  const c = async s => { await p.waitForSelector(s, { state: 'visible' }); await p.click(s, { force: true }); };
  await p.goto('http://localhost:8765/'); await c('#startBtn'); await p.fill('#pname', 'Ama'); await c('#agePick button[data-v="5"]'); await c('#savePlayer');
  await c('#tabPhonics'); await sleep(500); await p.screenshot({ path: OUT + '/p-menu.png' });
  console.log('phonics tiles:', await p.$$eval('#topicGrid .tile span:nth-child(2)', x => x.map(e => e.textContent).join(', ')), '| daily hidden:', await p.$eval('#dailyBtn', e => e.hidden));
  async function trace() {
    const strokes = await p.evaluate(() => { const svg = document.querySelector('.trace'), m = svg.getScreenCTM();
      return TRACE.strokes(window.__app.q.visual.n).strokes.map(st => st.pts.map(([x, y]) => { const pt = svg.createSVGPoint(); pt.x = x; pt.y = y; const r = pt.matrixTransform(m); return [r.x, r.y]; })); });
    for (const st of strokes) { await p.mouse.move(...st[0]); await p.mouse.down(); for (const pt of st) await p.mouse.move(pt[0] + 1, pt[1] + 1); await p.mouse.up(); }
  }
  for (let level = 1; level <= 3; level++) {
    await p.evaluate(l => { const pl = window.__app.data.players[0]; ['ph_letters', 'ph_sounds', 'ph_blend'].forEach(t => { pl.topics[t] = { stage: l, attempts: 0, correct: 0, recent: [], last: null }; }); }, level);
    for (const [i, name] of [[1, 'letters'], [2, 'sounds'], [3, 'blend']]) {
      await c(`#topicGrid .tile:nth-child(${i})`); await p.waitForSelector('#play.active');
      for (let k = 0; k < 5; k++) {
        await sleep(900);
        const q = await p.evaluate(() => window.__app.q);
        if (k < 2) await p.screenshot({ path: `${OUT}/p-${name}-L${level}-${k}.png` });
        if (q.visual.type === 'trace') { await sleep(3500); await trace(); }
        else {
          if (q.visual.type === 'blend' && k === 0) { await p.click('.tl >> nth=0', { force: true }); await sleep(400); await p.click('.blendgo', { force: true }); await sleep(1800); }
          if (k === 1 && level === 2) {   // wrong twice to see the reveal
            const wr = q.options.filter(o => o.value !== q.answer);
            for (const w of wr.slice(0, 2)) { await p.click(`#answers [data-value="${w.value}"]`, { force: true }); await sleep(1500); }
            await sleep(2500); await p.screenshot({ path: `${OUT}/p-${name}-reveal.png` });
          } else await p.click(`#answers [data-value="${q.answer}"]`, { force: true });
        }
        await p.waitForSelector('#nextBtn:not([hidden])', { timeout: 12000 }); await sleep(200);
        if (await p.$('#play.active')) await p.click('#nextBtn', { force: true });
      }
      await p.waitForSelector('#done.active', { timeout: 10000 }); await c('#done [data-go="menu"]');
      console.log(`level ${level} ${name}: round finished`);
    }
  }
  console.log('menu tab kept on phonics:', await p.$eval('#tabPhonics', e => e.getAttribute('aria-selected')));
  await c('#tabMaths'); console.log('maths tiles back:', await p.$$eval('#topicGrid .tile', x => x.length));
  const gb = [...clips].filter(x => x.startsWith('gb_')).length, ph = [...clips].filter(x => /^(p_|ps_|pl_|pw_)/.test(x)).length;
  console.log(`clips loaded: ${clips.size} (phonics ${ph}, British shared ${gb})`);
  console.log('errors:', errors.length ? errors : 'none');
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
