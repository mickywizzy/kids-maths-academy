// Browser check of the Days of the week module. Needs a local server on :8765.  node tests/days.e2e.js [outdir]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots';
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const errors = [];
  async function page(date, vp = { width: 390, height: 844 }) {
    const ctx = await b.newContext({ viewport: vp, hasTouch: true });
    const p = await ctx.newPage();
    if (date) await p.clock.setFixedTime(new Date(date));
    p.on('pageerror', e => errors.push(e.message)); p.on('console', m => m.type() === 'error' && errors.push(m.text()));
    p.on('response', r => { if (r.url().includes('/audio/') && !r.ok()) errors.push('audio ' + r.status() + ' ' + r.url()); });
    return p;
  }
  const C = p => async s => { await p.waitForSelector(s, { state: 'visible' }); await p.click(s, { force: true }); };
  async function setup(p, name = 'Ama') { const c = C(p); await p.goto('http://localhost:8765/'); await c('#startBtn'); await p.fill('#pname', name); await c('#savePlayer'); await c('#tabDays'); await sleep(500); }

  // 1. Today card on a Tuesday and on a Saturday
  for (const [date, expect, tag] of [['2026-12-22T10:00:00', ['Monday', 'Tuesday', 'Wednesday'], 'tue'], ['2026-12-26T10:00:00', ['Friday', 'Saturday', 'Sunday'], 'sat']]) {
    const p = await page(date); await setup(p);
    const got = await p.$$eval('.ytt3 b', x => x.map(e => e.textContent));
    const note = await p.textContent('.today-note'), todayTile = await p.$eval('.cal .today b', e => e.textContent);
    console.log(`${tag}: ${got.join(' / ')} | note: "${note.trim()}" | calendar today: ${todayTile}`, got.join() === expect.join() ? 'OK' : 'WRONG');
    await p.screenshot({ path: `${OUT}/d-panel-${tag}.png`, fullPage: true });
    if (tag === 'tue') { await p.evaluate(() => document.querySelector('#daysPanel').scrollIntoView()); await p.evaluate(() => document.querySelector('#menu').scrollTop = 900); await sleep(200); await p.screenshot({ path: `${OUT}/d-panel-lower.png` }); }
    await p.context().close();
  }

  const p = await page('2026-12-22T10:00:00'); const c = C(p); await setup(p);
  // 2. Day card: listen, slow, spell (Wednesday)
  await p.click('#dLearn .tile:nth-child(2)', { force: true }); await sleep(1500);
  await p.screenshot({ path: `${OUT}/d-spell.png` });
  await sleep(9000); console.log('spelling: quiet d shown =', await p.$eval('#dcWord span:nth-child(3)', e => e.classList.contains('quiet')));
  await c('#dcSlow'); await sleep(2500); console.log('say-it prompt shown =', await p.$eval('#dcSay', e => !e.hidden));
  await c('#dcNext'); await sleep(300); console.log('next day:', await p.textContent('#dcWord'));
  await p.screenshot({ path: `${OUT}/d-card.png` }); await c('#dcClose');
  // 3. Explainer and chant
  await p.click('#dLearn .tile:nth-child(3)', { force: true }); await p.waitForSelector('#dweek.active'); await sleep(400);
  await p.screenshot({ path: `${OUT}/d-week.png`, fullPage: true }); await c('#dweek [data-go="menu"]');
  await p.click('#dLearn .tile:nth-child(4)', { force: true }); await p.waitForSelector('#dchant.active'); await c('#chantBtn'); await sleep(2600);
  console.log('chant highlighting a day:', await p.$eval('.wday.on', e => e.textContent).catch(() => 'none'));
  await p.screenshot({ path: `${OUT}/d-chant.png` }); await c('#dchant [data-go="menu"]'); await c('#tabDays');

  // helper to answer the current question correctly (tap tiles, sort, or pick the option)
  async function solve(shotName) {
    await sleep(700);
    const q = await p.evaluate(() => window.__app.q);
    if (shotName) await p.screenshot({ path: `${OUT}/${shotName}.png` });
    if (q.visual.type === 'arrange') {
      for (const want of q.visual.targets.slice(q.visual.given)) {
        const tiles = await p.$$('.pool .atile');
        for (const t of tiles) if ((await t.getAttribute('data-v')) === want) { await t.click({ force: true }); break; }
        await sleep(120);
      }
    } else if (q.visual.type === 'sort') {
      for (let k = 0; k < 7; k++) {
        const t = await p.$('.spool .atile'); const i = +(await t.getAttribute('data-i'));
        await t.click({ force: true }); await sleep(100); await p.click(`.bin.${i < 5 ? 'wd' : 'we'}`, { force: true }); await sleep(100);
      }
    } else await p.click(`#answers [data-value="${q.answer}"]`, { force: true });
    await p.waitForSelector('#nextBtn:not([hidden])', { timeout: 12000 }); await sleep(150);
    if (await p.$('#play.active')) await p.click('#nextBtn', { force: true });
  }
  // 4. Every Play game once
  const games = await p.$$eval('#dPlay .tile span', x => x.map(e => e.textContent));
  for (let g = 0; g < games.length; g++) {
    await p.click(`#dPlay .tile:nth-child(${g + 1})`, { force: true }); await p.waitForSelector('#play.active');
    for (let k = 0; k < 5; k++) await solve(k === 0 ? `d-game-${g}` : null);
    await p.waitForSelector('#done.active', { timeout: 10000 }); await c('#done [data-go="menu"]'); await c('#tabDays');
    console.log(`game "${games[g]}": finished`);
  }
  // 5. Drag and drop: build a word by dragging one tile
  await p.click('#dPlay .tile:nth-child(3)', { force: true }); await p.waitForSelector('#play.active'); await sleep(700);
  let q = await p.evaluate(() => window.__app.q);
  const want = q.visual.targets[q.visual.given], tile = (await p.$$('.pool .atile')).find(async t => true);
  const tiles = await p.$$('.pool .atile'); let tgt; for (const t of tiles) if ((await t.getAttribute('data-v')) === want) { tgt = t; break; }
  const tb = await tgt.boundingBox(), sb = await (await p.$('.slots')).boundingBox();
  await p.mouse.move(tb.x + tb.width / 2, tb.y + tb.height / 2); await p.mouse.down(); await p.mouse.move(tb.x + 40, tb.y - 40, { steps: 5 }); await p.mouse.move(sb.x + sb.width / 2, sb.y + sb.height / 2, { steps: 8 }); await p.mouse.up();
  await sleep(300); console.log('drag and drop placed a letter:', (await p.$$('.slot.full')).length === q.visual.given + 1);
  await c('#quitBtn'); await c('#tabDays');
  // 6. Levels 1-5 with every answer right: badges, unlocking, certificate
  console.log('level 2 locked at start:', await p.$eval('.lvbtn[data-level="2"]', e => e.classList.contains('locked')));
  for (let L = 1; L <= 5; L++) {
    await p.click(`.lvbtn[data-level="${L}"]`, { force: true }); await p.waitForSelector('#play.active');
    const total = await p.evaluate(() => window.__app.round.total);
    for (let k = 0; k < total; k++) await solve(L === 5 && k === 0 ? 'd-level5' : null);
    await p.waitForSelector('#done.active', { timeout: 10000 }); await sleep(400);
    console.log(`level ${L}: ${await p.textContent('#doneText')}`);
    if (L === 5) { await p.screenshot({ path: `${OUT}/d-level-done.png` }); await p.waitForSelector('#dcert.active', { timeout: 9000 }); await sleep(600); await p.screenshot({ path: `${OUT}/d-cert.png` }); console.log('certificate for:', await p.textContent('.cert .who')); await c('#dcert [data-go="menu"]'); }
    else await c('#done [data-go="menu"]');
    await c('#tabDays');
  }
  const prog = await p.evaluate(() => window.__app.data.players[0].daysProg); console.log('saved progress:', JSON.stringify(prog));
  await p.screenshot({ path: `${OUT}/d-panel-done.png` });
  // 7. Holiday setting changes the weekday message, and progress survives a reload
  await p.evaluate(() => { window.__app.data.settings.holiday = true; localStorage.setItem('reception-maths-v2', JSON.stringify(window.__app.data)); });
  await p.reload(); await c('#startBtn'); await c('#playerList .pcard'); await c('#tabDays'); await sleep(400);
  console.log('holiday note:', (await p.textContent('.today-note')).trim(), '| levels after reload:', await p.$eval('.levels .muted', e => e.textContent));
  // 8. Tablet layout
  const t = await page('2026-12-27T10:00:00', { width: 1024, height: 768 }); await setup(t); await t.screenshot({ path: `${OUT}/d-tablet.png` });
  console.log('errors:', errors.length ? errors : 'none');
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
