/* Word pictures for the Phonics games (original drawings, 100 x 100).
   Words that already have artwork reuse it (o- = objects, a- = animal faces). */
(function () {
  const eye = (x, y, r = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#2b2b3a"/><circle cx="${x + r * .35}" cy="${y - r * .35}" r="${r * .36}" fill="#fff"/>`;
  const W = {
    dog: `<ellipse cx="22" cy="46" rx="11" ry="24" fill="#8b5a2b" transform="rotate(18 22 46)"/><ellipse cx="78" cy="46" rx="11" ry="24" fill="#8b5a2b" transform="rotate(-18 78 46)"/>
      <circle cx="50" cy="50" r="30" fill="#d9a066"/><ellipse cx="50" cy="66" rx="17" ry="13" fill="#f3d3a8"/>${eye(39, 45)}${eye(61, 45)}
      <ellipse cx="50" cy="59" rx="6.5" ry="5" fill="#2b2b3a"/><path d="M50 64v5m-7 0q7 6 14 0" stroke="#2b2b3a" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M46 72q4 10 8 0z" fill="#ff7a8a"/>`,
    sun: `<g stroke="#ffb02e" stroke-width="6" stroke-linecap="round">${Array.from({ length: 12 }, (_, i) => { const a = i * 30 * Math.PI / 180; return `<line x1="${50 + 33 * Math.cos(a)}" y1="${50 + 33 * Math.sin(a)}" x2="${50 + 45 * Math.cos(a)}" y2="${50 + 45 * Math.sin(a)}"/>`; }).join('')}</g>
      <circle cx="50" cy="50" r="27" fill="#ffd23f"/>${eye(41, 46, 3.6)}${eye(59, 46, 3.6)}<path d="M41 57q9 8 18 0" stroke="#2b2b3a" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
    pig: `<path d="M24 30L20 10 40 22zM76 30L80 10 60 22z" fill="#f78fb3"/><circle cx="50" cy="52" r="32" fill="#ffb6cf"/>
      ${eye(38, 44)}${eye(62, 44)}<ellipse cx="50" cy="62" rx="14" ry="10" fill="#f78fb3"/><ellipse cx="45" cy="62" rx="2.8" ry="4" fill="#c2507a"/><ellipse cx="55" cy="62" rx="2.8" ry="4" fill="#c2507a"/>`,
    hat: `<ellipse cx="50" cy="72" rx="44" ry="12" fill="#e8434a"/><path d="M26 70V40c0-14 48-14 48 0v30z" fill="#ff5a5f"/><rect x="26" y="56" width="48" height="10" fill="#2b2b3a"/><ellipse cx="50" cy="70" rx="24" ry="5" fill="#c8373c" opacity=".5"/>`,
    bus: `<rect x="8" y="22" width="84" height="54" rx="10" fill="#ffc928"/><rect x="8" y="58" width="84" height="6" fill="#f0a400"/>
      ${[16, 36, 56].map(x => `<rect x="${x}" y="30" width="16" height="18" rx="3" fill="#bfe7ff"/>`).join('')}<rect x="76" y="30" width="10" height="34" rx="2" fill="#bfe7ff"/>
      <circle cx="28" cy="78" r="9" fill="#2b2b3a"/><circle cx="72" cy="78" r="9" fill="#2b2b3a"/><circle cx="28" cy="78" r="3.5" fill="#ccc"/><circle cx="72" cy="78" r="3.5" fill="#ccc"/>`,
    bed: `<rect x="10" y="28" width="12" height="56" rx="3" fill="#8b5a2b"/><rect x="14" y="54" width="76" height="16" rx="4" fill="#fff" stroke="#dfe6f0" stroke-width="2"/>
      <rect x="40" y="48" width="52" height="22" rx="6" fill="#2fa8ff"/><ellipse cx="32" cy="50" rx="12" ry="7" fill="#fff" stroke="#dfe6f0" stroke-width="2"/><rect x="84" y="62" width="8" height="22" rx="2" fill="#8b5a2b"/>`,
    cup: `<ellipse cx="50" cy="82" rx="38" ry="8" fill="#dfe7f2"/><path d="M22 34h50l-6 38c-1 6-6 8-12 8H40c-6 0-11-2-12-8z" fill="#ff6fb5"/>
      <path d="M71 42c14-2 16 18 0 20" stroke="#ff6fb5" stroke-width="6" fill="none"/><ellipse cx="47" cy="34" rx="25" ry="5" fill="#ffd6e8"/><circle cx="40" cy="56" r="5" fill="#fff" opacity=".7"/>`,
    pen: `<g transform="rotate(35 50 50)"><rect x="42" y="8" width="16" height="64" rx="4" fill="#2fa8ff"/><path d="M42 72h16l-8 18z" fill="#f3d3a8"/><path d="M48 84h4l-2 6z" fill="#2b2b3a"/><rect x="42" y="8" width="16" height="12" rx="4" fill="#1e7fd0"/><rect x="56" y="14" width="4" height="26" rx="2" fill="#1e7fd0"/></g>`,
    hen: `<path d="M40 86v8M58 86v8M34 94h12M52 94h12" stroke="#ff8a1e" stroke-width="4" stroke-linecap="round"/>
      <path d="M78 40c12-6 16 10 8 16 10 2 6 18-4 14" fill="#8b5a2b"/><ellipse cx="54" cy="62" rx="30" ry="24" fill="#c97a3d"/><circle cx="32" cy="38" r="15" fill="#c97a3d"/>
      <path d="M24 24q4-8 8-2 4-8 8 0 2 6-4 6h-10z" fill="#e8434a"/><path d="M18 40l-10 4 10 4z" fill="#ffb02e"/><path d="M22 48q-2 8 4 8 2-4 0-8z" fill="#e8434a"/>${eye(30, 36, 3.5)}<ellipse cx="58" cy="60" rx="14" ry="10" fill="#a8622c"/>`,
    box: `<path d="M18 40h64v44H18z" fill="#d9a066"/><path d="M18 40l-8-14h40l8 14zM82 40l8-14H50l-8 14z" fill="#e8b47a"/><path d="M50 40v44" stroke="#b07a4a" stroke-width="3"/><rect x="40" y="56" width="20" height="6" fill="#f6e3c4"/>`,
    fox: `<path d="M18 46L14 10 42 30zM82 46L86 10 58 30z" fill="#ff8a1e"/><path d="M20 22l4 16 10-6z M80 22l-4 16-10-6z" fill="#2b2b3a"/>
      <path d="M50 88C30 88 14 70 16 46c6-10 22-18 34-18s28 8 34 18c2 24-14 42-34 42z" fill="#ff8a1e"/><path d="M50 88c-12 0-24-10-26-24 8 4 18 4 26 10 8-6 18-6 26-10-2 14-14 24-26 24z" fill="#fff"/>
      ${eye(38, 52)}${eye(62, 52)}<ellipse cx="50" cy="72" rx="5" ry="4" fill="#2b2b3a"/>`,
    bag: `<path d="M34 34c0-20 32-20 32 0" stroke="#8b5a2b" stroke-width="6" fill="none"/><rect x="16" y="34" width="68" height="52" rx="10" fill="#8b5cf6"/><rect x="16" y="46" width="68" height="8" fill="#6d3fe0"/><rect x="44" y="50" width="12" height="10" rx="2" fill="#ffc928"/>`,
    van: `<path d="M8 30h56v46H8zM64 42h18l10 16v18H64z" fill="#3cc47c"/><rect x="68" y="46" width="12" height="12" rx="2" fill="#bfe7ff"/><rect x="8" y="62" width="84" height="5" fill="#27a061"/>
      <circle cx="26" cy="78" r="9" fill="#2b2b3a"/><circle cx="74" cy="78" r="9" fill="#2b2b3a"/><circle cx="26" cy="78" r="3.5" fill="#ccc"/><circle cx="74" cy="78" r="3.5" fill="#ccc"/>`,
    web: `<g stroke="#8a94a6" stroke-width="2" fill="none">${Array.from({ length: 8 }, (_, i) => { const a = i * 45 * Math.PI / 180; return `<line x1="50" y1="50" x2="${50 + 44 * Math.cos(a)}" y2="${50 + 44 * Math.sin(a)}"/>`; }).join('')}
      ${[12, 22, 32, 42].map(r => `<polygon points="${Array.from({ length: 8 }, (_, i) => { const a = i * 45 * Math.PI / 180; return `${50 + r * Math.cos(a)},${50 + r * Math.sin(a)}`; }).join(' ')}"/>`).join('')}</g>
      <line x1="66" y1="8" x2="66" y2="30" stroke="#2b2b3a" stroke-width="1.5"/><circle cx="66" cy="34" r="6" fill="#2b2b3a"/>`,
    mug: `<rect x="22" y="22" width="44" height="62" rx="8" fill="#2fa8ff"/><path d="M66 36c18 0 18 30 0 30" stroke="#2fa8ff" stroke-width="8" fill="none"/><rect x="22" y="22" width="44" height="10" rx="5" fill="#1e7fd0"/><circle cx="44" cy="54" r="9" fill="#fff" opacity=".85"/><path d="M40 54q4 4 8 0" stroke="#e8434a" stroke-width="2" fill="none"/>`,
    drum: `<path d="M18 36v38c0 10 64 10 64 0V36z" fill="#e8434a"/><path d="M18 40l16 34 16-34 16 34 16-34" stroke="#ffc928" stroke-width="3" fill="none"/>
      <ellipse cx="50" cy="36" rx="32" ry="10" fill="#f6e3c4" stroke="#d9a066" stroke-width="3"/><path d="M30 8l22 26M74 6L56 32" stroke="#8b5a2b" stroke-width="5" stroke-linecap="round"/>`,
    flag: `<rect x="14" y="10" width="6" height="84" rx="3" fill="#8b5a2b"/><rect x="20" y="14" width="66" height="16" fill="#ce1126"/><rect x="20" y="30" width="66" height="16" fill="#fcd116"/><rect x="20" y="46" width="66" height="16" fill="#006b3f"/>
      <polygon points="53,31 55.4,36.8 61.6,37.2 56.8,41.2 58.3,47.2 53,43.9 47.7,47.2 49.2,41.2 44.4,37.2 50.6,36.8" fill="#000"/>`,
    crab: `<g stroke="#c8373c" stroke-width="5" stroke-linecap="round">${[-1, 1].map(sx => [0, 1, 2].map(i => `<line x1="${50 + sx * 20}" y1="${62 + i * 6}" x2="${50 + sx * 40}" y2="${70 + i * 9}"/>`).join('')).join('')}</g>
      <path d="M24 46l-10-18c-4-8 10-12 14-4M76 46l10-18c4-8-10-12-14-4" stroke="#e8434a" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="16" cy="24" r="8" fill="#e8434a"/><circle cx="84" cy="24" r="8" fill="#e8434a"/>
      <ellipse cx="50" cy="62" rx="28" ry="18" fill="#ff5a5f"/><path d="M42 44v-8M58 44v-8" stroke="#e8434a" stroke-width="3"/>${eye(42, 36, 4.5)}${eye(58, 36, 4.5)}<path d="M42 66q8 6 16 0" stroke="#2b2b3a" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
    tent: `<path d="M50 14L8 84h84z" fill="#ff8a1e"/><path d="M50 14L30 84h40z" fill="#e8771e"/><path d="M50 40L38 84h24z" fill="#5a3a24"/><path d="M50 14v-6" stroke="#8b5a2b" stroke-width="3"/><path d="M50 8l12 4-12 4z" fill="#e8434a"/>`,
    hand: `<g fill="#f3c08f" stroke="#d9985c" stroke-width="2">${[[26, 30, -14], [38, 18, -5], [52, 14, 0], [66, 20, 6]].map(([x, y, r]) => `<rect x="${x}" y="${y}" width="12" height="40" rx="6" transform="rotate(${r} ${x + 6} ${y + 40})"/>`).join('')}
      <rect x="16" y="52" width="12" height="30" rx="6" transform="rotate(-38 22 82)"/><path d="M24 54h56v18c0 14-10 22-28 22s-28-8-28-22z"/></g>`,
    ship: `<path d="M8 60h84l-12 22H20z" fill="#2b4c8c"/><rect x="28" y="40" width="40" height="20" fill="#fff" stroke="#dbe5f0" stroke-width="2"/><rect x="40" y="24" width="12" height="16" fill="#e8434a"/>
      ${[34, 46, 58].map(x => `<circle cx="${x}" cy="50" r="3.5" fill="#bfe7ff"/>`).join('')}<path d="M4 88q8-6 16 0t16 0 16 0 16 0 16 0 16 0" stroke="#2fa8ff" stroke-width="4" fill="none"/>`,
    sock: `<path d="M34 10h30v48l18 14c8 6 4 22-10 20H46c-8 0-12-6-12-14z" fill="#ff6fb5"/><rect x="34" y="10" width="30" height="10" fill="#fff"/><rect x="34" y="34" width="30" height="7" fill="#8b5cf6"/><rect x="34" y="48" width="30" height="7" fill="#8b5cf6"/><path d="M70 80c4-4 10-2 12 4" stroke="#fff" stroke-width="3" fill="none"/>`,
    bell: `<path d="M50 14c-18 0-26 16-26 34v18l-8 10h68l-8-10V48c0-18-8-34-26-34z" fill="#ffc928"/><circle cx="50" cy="84" r="8" fill="#f0a400"/><circle cx="50" cy="12" r="5" fill="#f0a400"/><path d="M36 30c-4 6-5 14-5 22" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6" fill="none"/>`,
    nest: `<ellipse cx="34" cy="52" rx="10" ry="13" fill="#bfe7ff"/><ellipse cx="50" cy="48" rx="10" ry="13" fill="#9fd3ff"/><ellipse cx="66" cy="52" rx="10" ry="13" fill="#bfe7ff"/>
      <path d="M10 56c4 24 76 24 80 0z" fill="#8b5a2b"/><path d="M12 60q20 8 38 0t38 0M16 70q18 8 34 0t34 0" stroke="#5a3a24" stroke-width="2.5" fill="none"/>`,
    moon: `<path d="M64 12A38 38 0 1 0 88 72 30 30 0 1 1 64 12z" fill="#ffd84d"/>${eye(42, 50, 3.4)}<path d="M36 62q8 6 16 0" stroke="#2b2b3a" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
    book: `<path d="M50 26C38 18 20 18 8 22v56c12-4 30-4 42 4z" fill="#2fa8ff"/><path d="M50 26c12-8 30-8 42-4v56c-12-4-30-4-42 4z" fill="#ff8a3d"/>
      <path d="M14 34c10-2 22-2 30 2M14 44c10-2 22-2 30 2M14 54c10-2 22-2 30 2M56 36c8-4 20-4 30-2M56 46c8-4 20-4 30-2M56 56c8-4 20-4 30-2" stroke="#fff" stroke-width="2.5" opacity=".8" fill="none"/>`,
    goat: `<path d="M34 24c-6-14-18-12-20-4M66 24c6-14 18-12 20-4" stroke="#b5a48a" stroke-width="6" fill="none" stroke-linecap="round"/>
      <ellipse cx="18" cy="44" rx="12" ry="6" fill="#e6e1d8" transform="rotate(20 18 44)"/><ellipse cx="82" cy="44" rx="12" ry="6" fill="#e6e1d8" transform="rotate(-20 82 44)"/>
      <path d="M50 22c-16 0-22 14-20 30 2 18 10 30 20 30s18-12 20-30c2-16-4-30-20-30z" fill="#f4f1ea" stroke="#ddd5c6" stroke-width="2"/>${eye(41, 46)}${eye(59, 46)}
      <ellipse cx="50" cy="70" rx="9" ry="6" fill="#ffc7d4"/><path d="M44 82q6 14 12 0z" fill="#ddd5c6"/>`,
    egg: `<ellipse cx="50" cy="52" rx="28" ry="36" fill="#fff5dc" stroke="#e8d9b0" stroke-width="3"/><ellipse cx="40" cy="36" rx="7" ry="11" fill="#fff" transform="rotate(20 40 36)"/>`,
    umbrella: `<path d="M50 14C26 14 8 32 8 52c6-6 14-6 20 0 6-6 16-6 22 0 6-6 16-6 22 0 6-6 14-6 20 0 0-20-18-38-42-38z" fill="#8b5cf6"/>
      <path d="M50 14c-10 8-14 22-14 38M50 14c10 8 14 22 14 38" stroke="#6d3fe0" stroke-width="2" fill="none"/><path d="M50 52v32c0 8-12 8-12 0" stroke="#2b2b3a" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    school: `<rect x="10" y="40" width="80" height="48" fill="#ff8a8a"/><polygon points="6,42 50,16 94,42" fill="#c8373c"/><rect x="40" y="58" width="20" height="30" rx="2" fill="#8b5a2b"/>
      ${[16, 66].map(x => `<rect x="${x}" y="50" width="16" height="14" rx="2" fill="#bfe7ff"/><rect x="${x}" y="70" width="16" height="12" rx="2" fill="#bfe7ff"/>`).join('')}
      <circle cx="50" cy="32" r="7" fill="#fff"/><path d="M50 28v4l3 2" stroke="#2b2b3a" stroke-width="1.6" fill="none"/><rect x="48" y="4" width="2" height="14" fill="#2b2b3a"/><path d="M50 4h12l-3 4 3 4H50z" fill="#3cc47c"/>`,
    house: `<rect x="18" y="46" width="64" height="44" fill="#ffd27a"/><polygon points="10,50 50,14 90,50" fill="#ff8a3d"/><rect x="62" y="20" width="10" height="18" fill="#c8373c"/>
      <rect x="42" y="62" width="16" height="28" rx="2" fill="#8b5a2b"/><circle cx="54" cy="77" r="1.6" fill="#ffd27a"/><rect x="24" y="56" width="12" height="12" rx="2" fill="#bfe7ff"/><rect x="64" y="56" width="12" height="12" rx="2" fill="#bfe7ff"/>
      <path d="M2 92h96" stroke="#6fcf6a" stroke-width="6" stroke-linecap="round"/>`,
    family: `${[[26, 30, '#8b5cf6', 1], [74, 30, '#2fa8ff', 1], [50, 52, '#ff6fb5', .7]].map(([x, y, c, k]) => `<circle cx="${x}" cy="${y}" r="${11 * k}" fill="#c98a5a"/><path d="M${x - 14 * k} ${y + 52 * k}c0-${26 * k} ${28 * k}-${26 * k} ${28 * k} 0z" fill="${c}"/><circle cx="${x - 3.5 * k}" cy="${y - 1}" r="1.6" fill="#2b2b3a"/><circle cx="${x + 3.5 * k}" cy="${y - 1}" r="1.6" fill="#2b2b3a"/><path d="M${x - 4 * k} ${y + 4 * k}q${4 * k} ${3 * k} ${8 * k} 0" stroke="#2b2b3a" stroke-width="1.4" fill="none"/>`).join('')}
      <path d="M38 64l8 2M62 64l-8 2" stroke="#c98a5a" stroke-width="4" stroke-linecap="round"/><path d="M50 8c-4-6-12-2-8 4l8 7 8-7c4-6-4-10-8-4z" fill="#ff5a5f"/>`,
    holiday: `<g stroke="#ffb02e" stroke-width="5" stroke-linecap="round">${Array.from({ length: 10 }, (_, i) => { const a = i * 36 * Math.PI / 180; return `<line x1="${50 + 30 * Math.cos(a)}" y1="${46 + 30 * Math.sin(a)}" x2="${50 + 40 * Math.cos(a)}" y2="${46 + 40 * Math.sin(a)}"/>`; }).join('')}</g>
      <circle cx="50" cy="46" r="24" fill="#ffd23f"/><rect x="34" y="38" width="13" height="9" rx="3" fill="#2b2b3a"/><rect x="53" y="38" width="13" height="9" rx="3" fill="#2b2b3a"/><path d="M47 42h6" stroke="#2b2b3a" stroke-width="2"/>
      <path d="M40 54q10 8 20 0" stroke="#2b2b3a" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M6 92q22-12 44 0t44 0" fill="#f6dfa0"/>`,
    kite: `<path d="M50 6L80 40 50 74 20 40z" fill="#e8434a"/><path d="M50 6v68M20 40h60" stroke="#fff" stroke-width="2.5"/><path d="M50 6L80 40 50 40z" fill="#ffc928"/><path d="M50 40L20 40 50 74z" fill="#ffc928"/>
      <path d="M50 74q-6 8 0 14t0 10" stroke="#2b2b3a" stroke-width="2" fill="none"/><path d="M44 84l12-4-2 8zM42 94l12-4-2 8z" fill="#2fa8ff"/>`
  };
  const REUSE = { cat: 'a-cat', frog: 'a-frog', lion: 'a-lion', rabbit: 'a-rabbit', fish: 'o-fish', duck: 'o-duck', star: 'o-star', boat: 'o-boat',
    apple: 'o-apple', orange: 'o-orange', ball: 'o-ball', chick: 'o-chick', cake: 'o-cake', tree: 'o-tree', cow: 'o-cow' };
  const defs = document.querySelector('svg defs');
  defs.insertAdjacentHTML('beforeend', Object.entries(W).map(([k, b]) => `<symbol id="w-${k}" viewBox="0 0 100 100">${b}</symbol>`).join(''));
  const COL = { star: '#ffc928', fish: '#2fa8ff' };
  Art.pic = word => `<svg class="obj pic" viewBox="0 0 100 100" aria-hidden="true"><use href="#${W[word] ? 'w-' + word : REUSE[word]}"${COL[word] ? ` style="--c:${COL[word]}"` : ''}/></svg>`;
  Art.hasPic = word => !!(W[word] || REUSE[word]);
  Art.PICS = [...Object.keys(W), ...Object.keys(REUSE)];
})();
