// Browser check of money games, tracing, stickers, play-time limit and the grown-ups chart.
// Needs a local server on :8765.  node tests/features.e2e.js [outdir]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots';
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errors = []; p.on('pageerror', e => errors.push(e.message)); p.on('console', m => m.type() === 'error' && errors.push(m.text()));
  const c = async s => { await p.waitForSelector(s, { state: 'visible' }); await p.click(s, { force: true }); };
  const tile = name => p.click(`#topicGrid .tile:has-text("${name}")`, { force: true });
  await p.goto('http://localhost:8765/'); await c('#startBtn'); await p.fill('#pname', 'Ama'); await c('#agePick button[data-v="5"]'); await c('#savePlayer');
  await sleep(400); await p.screenshot({ path: OUT + '/f-menu.png', fullPage: true });

  // Money games: answer every question correctly, screenshot each
  for (const [name, tag] of [['UK money', 'uk'], ['Ghana money', 'gh']]) {
    await tile(name); await p.waitForSelector('#play.active');
    for (let i = 0; i < 5; i++) {
      await sleep(700); await p.screenshot({ path: `${OUT}/f-${tag}-${i}.png` });
      const q = await p.evaluate(() => window.__app.q);
      await p.click(`#answers [data-value="${q.answer}"], #visual .gbtn[data-value="${q.answer}"]`, { force: true });
      await p.waitForSelector('#nextBtn:not([hidden])'); await sleep(200); await p.click('#nextBtn', { force: true });
    }
    await p.waitForSelector('#done.active'); await c('#done [data-go="menu"]');
  }
  // Level 3 money questions (change, notes) for an older child
  await p.evaluate(() => { const pl = window.__app.data.players[0]; pl.topics.money_uk.stage = 3; pl.topics.money_gh.stage = 3; });
  for (const [name, tag] of [['UK money', 'uk3'], ['Ghana money', 'gh3']]) {
    await tile(name); await p.waitForSelector('#play.active');
    for (let i = 0; i < 4; i++) {
      await sleep(600); await p.screenshot({ path: `${OUT}/f-${tag}-${i}.png` });
      const q = await p.evaluate(() => window.__app.q);
      await p.click(`#answers [data-value="${q.answer}"], #visual .gbtn[data-value="${q.answer}"]`, { force: true });
      await p.waitForSelector('#nextBtn:not([hidden])'); await p.click('#nextBtn', { force: true });
    }
    await c('#quitBtn');
  }

  // Tracing: draw along the real stroke paths with the mouse (like a finger)
  await tile('Write numbers'); await p.waitForSelector('#play.active'); await sleep(2500);
  await p.screenshot({ path: OUT + '/f-trace-demo.png' });
  for (let i = 0; i < 2; i++) {
    const before = await p.evaluate(() => window.__app.data.players[0].stars);
    const strokes = await p.evaluate(() => { const svg = document.querySelector('.trace'), m = svg.getScreenCTM();
      return TRACE.strokes(window.__app.q.visual.n).strokes.map(st => st.pts.map(([x, y]) => { const pt = svg.createSVGPoint(); pt.x = x; pt.y = y; const r = pt.matrixTransform(m); return [r.x, r.y]; })); });
    // first a scribble that must NOT count
    await p.mouse.move(60, 400); await p.mouse.down(); for (let k = 0; k < 30; k++) await p.mouse.move(60 + k * 9, 400 + (k % 2) * 200); await p.mouse.up();
    const scribbleOk = await p.evaluate(() => document.querySelector('.trace').classList.contains('correct'));
    await p.click('.tools .btn >> nth=0', { force: true });   // start again
    for (const st of strokes) { await p.mouse.move(...st[0]); await p.mouse.down(); for (const pt of st) await p.mouse.move(pt[0] + 2, pt[1] - 1, { steps: 1 }); await p.mouse.up(); }
    await sleep(300);
    const ok = await p.evaluate(() => document.querySelector('.trace').classList.contains('correct'));
    console.log(`trace ${await p.evaluate(() => window.__app.q.visual.n)}: scribble accepted=${scribbleOk}, proper trace accepted=${ok}`);
    await p.screenshot({ path: `${OUT}/f-trace-${i}.png` });
    await p.waitForSelector('#nextBtn:not([hidden])'); await p.click('#nextBtn', { force: true }); await sleep(1500);
  }
  await c('#quitBtn');

  // Stickers: Ama has some stars; force to just below 10 and earn one more
  const stars = await p.evaluate(() => window.__app.data.players[0].stars); console.log('stars so far', stars);
  await p.evaluate(() => { window.__app.data.players[0].stars = 29; });
  await tile('Counting'); await p.waitForSelector('#play.active'); await sleep(500);
  let q = await p.evaluate(() => window.__app.q); await p.click(`#answers [data-value="${q.answer}"]`, { force: true }); await sleep(600);
  console.log('sticker popup shown:', await p.evaluate(() => !document.getElementById('stickerPop').hidden));
  await p.screenshot({ path: OUT + '/f-sticker-pop.png' });
  await sleep(2700); await c('#quitBtn'); await c('#stickersBtn'); await sleep(400); await p.screenshot({ path: OUT + '/f-stickers.png', fullPage: true });
  console.log('stickers owned:', await p.$$eval('.stk:not(.locked)', x => x.length), '| next:', await p.textContent('#stickerNext'));
  await c('#stickers [data-go="menu"]');

  // Grown-ups: hide Ghana money, set a 10-minute limit, view chart
  await c('#menu [data-go="players"]'); await c('#parentBtn');
  const t = await p.textContent('#gateQ'); const [x, y] = t.match(/\d+/g).map(Number); await p.fill('#gateA', String(x * y)); await c('#gateOk');
  await p.waitForSelector('#parent.active'); await c('label:has(#setGH)'); await p.selectOption('#setLimit', '10'); await sleep(300);
  await p.screenshot({ path: OUT + '/f-parent.png', fullPage: true });
  await c('#parent [data-go="players"]'); await c('#playerList .pcard'); await sleep(300);
  console.log('Ghana tile hidden:', !(await p.$('#topicGrid .tile:has-text("Ghana money")')), '| UK tile shown:', !!(await p.$('#topicGrid .tile:has-text("UK money")')));
  // pretend 10 minutes have been used: the rest screen should appear
  await p.evaluate(() => { window.__app.data.session.used = 600; window.__app.data.session.last = Date.now(); });
  await p.waitForSelector('#rest.active', { timeout: 8000 }); await sleep(500); await p.screenshot({ path: OUT + '/f-rest.png' });
  console.log('rest screen shown after limit');
  await c('#restUnlock'); const t2 = await p.textContent('#gateQ'); const [x2, y2] = t2.match(/\d+/g).map(Number); await p.fill('#gateA', String(x2 * y2)); await c('#gateOk');
  await p.waitForSelector('#menu.active'); console.log('grown-up unlocked back to menu');
  console.log('errors:', errors.length ? errors : 'none');
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
