// Browser check of the Car brands module. Needs a local server on :8765.  node tests/cars.e2e.js [outdir]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots';
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const errors = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true }); const p = await ctx.newPage();
  p.on('pageerror', e => errors.push(e.message)); p.on('console', m => m.type() === 'error' && errors.push(m.text()));
  p.on('response', r => { if (r.url().includes('/audio/') && !r.ok()) errors.push('audio ' + r.status() + ' ' + r.url()); });
  const c = async s => { await p.waitForSelector(s, { state: 'visible' }); await p.click(s, { force: true }); };
  await p.goto('http://localhost:8765/'); await c('#startBtn'); await p.fill('#pname', 'Ama'); await c('#savePlayer'); await c('#tabCars'); await sleep(600);
  await p.screenshot({ path: `${OUT}/c-panel.png` });
  console.log('country groups:', await p.$$eval('.ctry h3', x => x.map(e => e.textContent).join(', ')), '| brand cards:', (await p.$$('.cbtn')).length);
  await p.evaluate(() => document.querySelector('.ctry:nth-of-type(1)')?.scrollIntoView()); await p.evaluate(() => document.querySelector('#menu').scrollTop = 1200); await sleep(200); await p.screenshot({ path: `${OUT}/c-panel-lower.png` });
  // card: Porsche
  await p.click('.cbtn[aria-label="Porsche"]', { force: true }); await sleep(4500);
  console.log('card:', await p.textContent('#ccName'), '|', (await p.textContent('#ccFrom')).trim(), '| guide:', await p.textContent('#ccGuide'), '| say-it shown:', await p.$eval('#ccSayIt', e => !e.hidden));
  await p.screenshot({ path: `${OUT}/c-card.png` }); await c('#ccSlow'); await sleep(2500); await c('#ccNext'); await sleep(300); console.log('next card:', await p.textContent('#ccName')); await c('#ccClose');
  // listen & repeat auto-advances
  await p.click('#cPlay .tile:nth-child(1)', { force: true }); const first = await p.textContent('#ccName'); await sleep(12000);
  console.log('listen & repeat moved on from', first, 'to', await p.textContent('#ccName')); await c('#ccClose');
  // every game, all answers right
  const games = await p.$$eval('#cPlay .tile span', x => x.map(e => e.textContent));
  for (let g = 1; g < games.length; g++) {
    await p.click(`#cPlay .tile:nth-child(${g + 1})`, { force: true }); await p.waitForSelector('#play.active');
    const total = await p.evaluate(() => window.__app.round.total);
    for (let k = 0; k < total; k++) {
      await sleep(700); const q = await p.evaluate(() => window.__app.q);
      if (k === 0) await p.screenshot({ path: `${OUT}/c-game-${g}.png` });
      if (k === 1 && g === 4) { const w = q.options.find(o => o.value !== q.answer); await p.click(`#answers [data-value="${w.value}"]`, { force: true }); await sleep(1200); const w2 = q.options.filter(o => o.value !== q.answer)[1]; await p.click(`#answers [data-value="${w2.value}"]`, { force: true }); await sleep(2500); await p.screenshot({ path: `${OUT}/c-reveal.png` }); }
      else await p.click(`#answers [data-value="${q.answer}"]`, { force: true });
      await p.waitForSelector('#nextBtn:not([hidden])', { timeout: 12000 }); await sleep(150);
      if (await p.$('#play.active')) await p.click('#nextBtn', { force: true });
    }
    await p.waitForSelector('#done.active', { timeout: 10000 }); await sleep(300);
    console.log(`game "${games[g]}": ${await p.textContent('#doneText')}`);
    await c('#done [data-go="menu"]'); await c('#tabCars');
  }
  const cp = await p.evaluate(() => window.__app.data.players[0].carsProg);
  console.log('progress: known', cp.known.length, 'heard', cp.heard.length, 'correct', cp.correct, 'achievements', cp.ach.join(','));
  await p.screenshot({ path: `${OUT}/c-panel-after.png` });
  // tablet
  const t = await (await b.newContext({ viewport: { width: 1024, height: 768 } })).newPage(); await t.goto('http://localhost:8765/');
  await t.click('#startBtn', { force: true }); await t.fill('#pname', 'B'); await t.click('#savePlayer', { force: true }); await t.click('#tabCars', { force: true }); await sleep(500); await t.screenshot({ path: `${OUT}/c-tablet.png` });
  console.log('errors:', errors.length ? errors : 'none');
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
