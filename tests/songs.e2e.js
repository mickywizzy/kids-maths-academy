// Browser check of Song time. Needs a local server on :8765.  node tests/songs.e2e.js [outdir]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots';
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errors = []; p.on('pageerror', e => errors.push(e.message)); p.on('console', m => m.type() === 'error' && errors.push(m.text()));
  const c = async s => { await p.waitForSelector(s, { state: 'visible' }); await p.click(s, { force: true }); };
  await p.goto('http://localhost:8765/'); await c('#startBtn'); await p.fill('#pname', 'Ama'); await c('#savePlayer');
  await sleep(400); await p.screenshot({ path: OUT + '/song-menu-banner.png' });
  await c('#songsBtn'); await sleep(500); await p.screenshot({ path: OUT + '/song-list.png', fullPage: true });
  const n = await p.$$eval('.scard', x => x.length);
  for (let i = 0; i < n; i++) {
    await c('#songsBtn').catch(() => {});
    if (!(await p.$('#songs.active'))) { await c('#sing [data-go="songs"]'); }
    await p.waitForSelector('#songs.active');
    await p.click(`.scard >> nth=${i}`, { force: true });
    await p.waitForSelector('#sing.active');
    await sleep(500);
    await c('#songPlay');                        // skip the spoken intro: start straight away
    await sleep(3200);
    const st = await p.evaluate(() => ({ title: document.querySelector('#singTitle').textContent, beat: window.__app.band.beat().toFixed(1), playing: window.__app.band.playing,
      on: document.querySelector('.lnow s.on')?.textContent, sung: document.querySelectorAll('.lnow s.sung').length, line: document.querySelector('#lineNow').textContent }));
    console.log(JSON.stringify(st));
    await p.screenshot({ path: `${OUT}/song-${i}.png` });
    if (i === 0) {   // pause / resume / restart
      await c('#songPlay'); const b1 = await p.evaluate(() => window.__app.band.playing); await sleep(600);
      await c('#songPlay'); await sleep(800); const b2 = await p.evaluate(() => window.__app.band.beat());
      console.log('paused:', !b1, 'resumed at beat', b2.toFixed(1));
    }
    await c('#sing [data-go="songs"]');
    if (await p.evaluate(() => window.__app.band.playing)) errors.push('music kept playing after leaving the song');
  }
  // play one short song to the end
  await p.click('.scard >> nth=2', { force: true }); await p.waitForSelector('#sing.active'); await c('#songPlay');
  await p.waitForSelector('#songEnd:not([hidden])', { timeout: 40000 }); await sleep(300); await p.screenshot({ path: OUT + '/song-end.png' });
  console.log('end screen shown');
  console.log('errors:', errors.length ? errors : 'none');
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
