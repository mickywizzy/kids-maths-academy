// End-to-end run in headless Chromium. Needs a local server on :8765.  node tests/e2e.js [outdir]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots';
require('fs').mkdirSync(OUT, { recursive: true });
const URL = 'http://localhost:8765/';
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const errors = [], audio = { ok: 0, bad: 0 };
  async function newPage(vp) {
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, hasTouch: true });
    const p = await ctx.newPage();
    p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    p.on('pageerror', e => errors.push('pageerror: ' + e.message));
    p.on('response', r => { if (r.url().includes('/audio/')) r.ok() ? audio.ok++ : audio.bad++; });
    const click = p.click.bind(p); p.click = async (sel, o) => { await p.waitForSelector(sel, { state: 'visible', timeout: 8000 }); return click(sel, { force: true, ...o }); };
    return p;
  }
  const shot = (p, n) => p.screenshot({ path: `${OUT}/${n}.png` });

  async function makePlayer(p, name, avatarIdx, age) {
    await p.fill('#pname', name);
    await p.click(`#avatarPick button:nth-child(${avatarIdx})`);
    await p.click(`#agePick button[data-v="${age}"]`);
    await p.click('#savePlayer');
    await p.waitForSelector('#menu.active');
  }
  async function answerCurrent(p, wrongFirst) {
    const q = await p.evaluate(() => window.__app.q);
    if (wrongFirst) {
      const w = q.options.find(o => o.value !== q.answer);
      await p.click(`#answers [data-value="${w.value}"], #visual .gbtn[data-value="${w.value}"]`);
      await sleep(300);
    }
    const sel = `#answers [data-value="${q.answer}"], #visual .gbtn[data-value="${q.answer}"]`;
    if (await p.$eval(sel, b => !b.disabled && !b.classList.contains('wrong')).catch(() => false)) await p.click(sel);
    await p.waitForSelector('#nextBtn:not([hidden])', { timeout: 8000 });
    await sleep(150);
    if (await p.$('#play.active')) { const nb = await p.$('#nextBtn:not([hidden])'); if (nb) await nb.click({ force: true }).catch(() => {}); }
    await sleep(250);
  }
  async function playTopic(p, idx, tag, wrongFirst = true) {
    await p.click(`#topicGrid .tile:nth-child(${idx})`);
    await p.waitForSelector('#play.active'); await sleep(900);
    await shot(p, `${tag}-q1`);
    for (let i = 0; i < 5; i++) {
      if (!(await p.$('#play.active'))) break;
      await answerCurrent(p, wrongFirst && i === 0);
      if (i === 0) await shot(p, `${tag}-after`);
    }
    await p.waitForSelector('#done.active', { timeout: 8000 });
    await sleep(700);
  }

  // Phone portrait, age 4 (stage 1)
  const p = await newPage({ width: 390, height: 844 });
  await p.goto(URL); await sleep(600); await shot(p, '01-splash');
  await p.click('#startBtn'); await p.waitForSelector('#newplayer.active'); await sleep(400); await shot(p, '02-newplayer');
  await makePlayer(p, 'Ama', 3, 4); await sleep(500); await shot(p, '03-menu');
  const topics = await p.$$eval('#topicGrid .tile span:nth-child(2)', s => s.map(x => x.textContent));
  for (let i = 1; i <= topics.length; i++) {
    if (topics[i - 1] === 'Write numbers') continue;   // tracing has its own test (features.e2e.js)
    await playTopic(p, i, `s1-${i}-${topics[i - 1].replace(/\s/g, '')}`, i % 2 === 1);
    if (i === 1) await shot(p, '04-done');
    await p.click('#done [data-go="menu"]'); await p.waitForSelector('#menu.active');
  }
  // Second player, age 7 (stage 3) - capture one question of each topic several times
  await p.click('#menu [data-go="players"]'); await p.waitForSelector('#players.active'); await sleep(300); await shot(p, '05-players');
  await p.click('#playerList .pcard.add'); await makePlayer(p, 'Kwame', 5, 7);
  for (let i = 1; i <= topics.length; i++) {
    if (topics[i - 1] === 'Write numbers') continue;
    await p.click(`#topicGrid .tile:nth-child(${i})`); await p.waitForSelector('#play.active'); await sleep(700);
    await shot(p, `s3-${i}`);
    await p.click('#quitBtn'); await p.waitForSelector('#menu.active');
  }
  // Age 5 (stage 2): daily challenge full run
  await p.click('#menu [data-go="players"]'); await p.click('#playerList .pcard.add'); await makePlayer(p, 'Esi', 6, 5);
  await p.click('#dailyBtn'); await p.waitForSelector('#play.active'); await sleep(700);
  for (let i = 0; i < 10; i++) { await shot(p, `s2-daily-${i + 1}`); await answerCurrent(p, i === 3); }
  await p.waitForSelector('#done.active'); await sleep(600); await shot(p, '06-daily-done');
  // Grown-ups area
  await p.click('#done [data-go="menu"]'); await p.click('#menu [data-go="players"]'); await p.click('#parentBtn');
  const qtxt = await p.textContent('#gateQ'); const [a, b] = qtxt.match(/\d+/g).map(Number);
  await p.fill('#gateA', String(a * b)); await p.click('#gateOk'); await p.waitForSelector('#parent.active'); await sleep(400);
  await p.screenshot({ path: `${OUT}/07-parent.png`, fullPage: true });
  const stored = await p.evaluate(() => JSON.parse(localStorage.getItem('reception-maths-v2')));
  console.log('players:', stored.players.map(x => `${x.name} age${x.age} stars${x.stars} topics:${Object.keys(x.topics).length}`).join(' | '));

  // Landscape phone and tablet layouts
  for (const [vp, tag] of [[{ width: 844, height: 390 }, 'land'], [{ width: 1024, height: 768 }, 'tab']]) {
    const t = await newPage(vp);
    await t.goto(URL); await t.click('#startBtn'); await makePlayer(t, 'Yaw', 2, 5); await sleep(300); await shot(t, `${tag}-menu`);
    for (const i of [1, 3, 8]) { await t.click(`#topicGrid .tile:nth-child(${i})`); await sleep(800); await shot(t, `${tag}-q${i}`); await t.click('#quitBtn'); await sleep(200); }
  }
  console.log('audio responses ok:', audio.ok, 'failed:', audio.bad);
  console.log('console errors:', errors.length ? errors : 'none');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
