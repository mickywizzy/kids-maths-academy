// Renders the app icons from the owl mascot. Run: node tools/make_icons.js (needs Playwright + Chromium)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const root = path.join(__dirname, '..');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file://' + path.join(root, 'index.html'));
  const owl = await p.evaluate(() => Art.owl());
  const svg = (pad, round) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9dcff"/><stop offset="1" stop-color="#e6f6ff"/></linearGradient></defs>
    <rect width="512" height="512" rx="${round}" fill="url(#g)"/><path d="M0 400C120 350 260 360 512 410V512H0z" fill="#8fdc84"/>
    <g transform="translate(${pad} ${pad * 0.9}) scale(${(512 - pad * 2) / 132})">${owl.replace(/<g class="lids">[\s\S]*?<\/g>/, '').replace(/<svg[^>]*>/, '').replace('</svg>', '')}</g></svg>`;
  fs.writeFileSync(path.join(root, 'icons/icon.svg'), svg(70, 112).replace(/class="[^"]*"/g, ''));
  const shots = [['icon-512.png', 512, 70, 112], ['icon-192.png', 192, 70, 112], ['apple-touch-icon.png', 180, 60, 0], ['maskable-512.png', 512, 120, 0]];
  for (const [f, size, pad, round] of shots) {
    await p.setViewportSize({ width: size, height: size });
    await p.setContent(`<style>html,body{margin:0;background:transparent}svg{display:block;width:${size}px;height:${size}px}.lids{display:none}</style>${svg(pad, round)}`);
    await p.screenshot({ path: path.join(root, 'icons', f), omitBackground: true });
  }
  await b.close(); console.log('icons done');
})();
