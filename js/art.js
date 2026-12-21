/* Original SVG artwork for Reception Maths Academy.
   Objects and avatars are <symbol>s in one hidden sprite, reused with <use>. */
(function () {
  const r2 = n => Math.round(n * 100) / 100;
  const polar = (cx, cy, r, deg) => [r2(cx + r * Math.cos(deg * Math.PI / 180)), r2(cy + r * Math.sin(deg * Math.PI / 180))];
  const poly = pts => pts.map(p => p.join(',')).join(' ');
  const regular = (cx, cy, r, sides, start = -90) => poly(Array.from({ length: sides }, (_, i) => polar(cx, cy, r, start + i * 360 / sides)));
  const starPts = (cx, cy, ro, ri) => poly(Array.from({ length: 10 }, (_, i) => polar(cx, cy, i % 2 ? ri : ro, -90 + i * 36)));
  const eye = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#2b2b3a"/><circle cx="${x + r * .35}" cy="${y - r * .35}" r="${r * .36}" fill="#fff"/>`;
  const cheeks = (x1, x2, y, c = '#ff8fab') => `<ellipse cx="${x1}" cy="${y}" rx="6" ry="4" fill="${c}" opacity=".55"/><ellipse cx="${x2}" cy="${y}" rx="6" ry="4" fill="${c}" opacity=".55"/>`;

  // Football: centre pentagon, seams and edge patches computed from angles
  function football() {
    let s = '<circle cx="50" cy="50" r="40" fill="#fff" stroke="#2b2b3a" stroke-width="3"/>';
    s += `<polygon points="${regular(50, 50, 13, 5)}" fill="#2b2b3a"/>`;
    for (let k = 0; k < 5; k++) {
      const t = -90 + k * 72, c = t + 36;
      const [x1, y1] = polar(50, 50, 13, t), [x2, y2] = polar(50, 50, 24, t);
      const [a1, b1] = polar(50, 50, 30, t + 36), [a2, b2] = polar(50, 50, 30, t - 36);
      s += `<path d="M${x1} ${y1}L${x2} ${y2}M${x2} ${y2}L${a1} ${b1}M${x2} ${y2}L${a2} ${b2}" stroke="#2b2b3a" stroke-width="2.4" stroke-linecap="round"/>`;
      s += `<polygon points="${poly([polar(50, 50, 29, c), polar(50, 50, 35, c - 19), polar(50, 50, 39, c - 11), polar(50, 50, 39, c + 11), polar(50, 50, 35, c + 19)])}" fill="#2b2b3a" stroke="#2b2b3a" stroke-width="1.5" stroke-linejoin="round"/>`;
    }
    return s + '<ellipse cx="34" cy="30" rx="9" ry="5" fill="#fff" opacity=".7" transform="rotate(-35 34 30)"/>';
  }

  const OBJ = {
    apple: `<path d="M50 30C38 20 13 22 13 50c0 25 19 42 31 40 4-1 8-1 12 0 12 2 31-15 31-40 0-28-25-30-37-20z" fill="#ef3b3b"/>
      <path d="M50 30c12-10 37-8 37 20 0 25-19 42-31 40" fill="none" stroke="#c51f2e" stroke-width="5" opacity=".45"/>
      <ellipse cx="31" cy="46" rx="6" ry="11" fill="#fff" opacity=".55" transform="rotate(20 31 46)"/>
      <path d="M50 32c0-8 2-15 6-21" stroke="#7a4a1f" stroke-width="5" stroke-linecap="round" fill="none"/>
      <path d="M55 20c7-11 22-12 27-6-8 8-19 10-27 6z" fill="#3fae49"/>`,
    orange: `<circle cx="50" cy="56" r="36" fill="#ff9a1f"/>
      <path d="M78 40a36 36 0 0 1-50 46" fill="none" stroke="#e8770c" stroke-width="6" opacity=".5"/>
      <ellipse cx="36" cy="42" rx="7" ry="10" fill="#fff" opacity=".5" transform="rotate(30 36 42)"/>
      <g fill="#e8770c" opacity=".55"><circle cx="58" cy="50" r="1.6"/><circle cx="66" cy="62" r="1.6"/><circle cx="50" cy="70" r="1.6"/><circle cx="40" cy="60" r="1.6"/><circle cx="62" cy="78" r="1.6"/></g>
      <circle cx="50" cy="21" r="4" fill="#5c8a2c"/><path d="M52 20c6-10 20-10 24-4-7 7-17 8-24 4z" fill="#3fae49"/>`,
    star: `<polygon points="${starPts(50, 53, 41, 19)}" fill="var(--c,#ffc928)" stroke="var(--c,#ffc928)" stroke-width="7" stroke-linejoin="round"/>
      <polygon points="${starPts(50, 53, 41, 19)}" fill="none" stroke="#000" stroke-opacity=".1" stroke-width="2" stroke-linejoin="round"/>
      ${eye(42, 52, 3.6)}${eye(58, 52, 3.6)}<path d="M43 61q7 6 14 0" stroke="#2b2b3a" stroke-width="2.6" fill="none" stroke-linecap="round"/>${cheeks(36, 64, 60)}`,
    balloon: `<path d="M50 76c4 7-5 12 0 22" stroke="#8a94a6" stroke-width="2" fill="none"/>
      <ellipse cx="50" cy="40" rx="28" ry="33" fill="var(--c,#ff4f7b)"/>
      <ellipse cx="50" cy="40" rx="28" ry="33" fill="#000" opacity=".08" transform="translate(5 3) scale(.9)" style="transform-origin:50px 40px"/>
      <path d="M45 76h10l-5-6z" fill="var(--c,#ff4f7b)"/>
      <ellipse cx="39" cy="27" rx="6" ry="10" fill="#fff" opacity=".6" transform="rotate(25 39 27)"/>`,
    fish: `<path d="M70 52l22-17v34z" fill="var(--c,#2fa8ff)"/><path d="M70 52l22-17v34z" fill="#000" opacity=".15"/>
      <ellipse cx="45" cy="52" rx="31" ry="22" fill="var(--c,#2fa8ff)"/>
      <path d="M36 31q12-14 26 0z" fill="var(--c,#2fa8ff)"/><path d="M36 31q12-14 26 0z" fill="#000" opacity=".15"/>
      <path d="M52 32q-9 20 0 40" stroke="#fff" stroke-width="5" fill="none" opacity=".55"/>
      <circle cx="29" cy="47" r="7" fill="#fff"/>${eye(30, 47, 3.8)}
      <path d="M15 57q4 3 8 1" stroke="#2b2b3a" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
    chick: `<path d="M38 88v7M62 88v7M33 95h10M57 95h10" stroke="#ff8a1e" stroke-width="4" stroke-linecap="round"/>
      <path d="M46 22c-2-8 4-12 6-6 2-7 9-4 6 4" fill="#ffc21a"/>
      <circle cx="50" cy="57" r="33" fill="#ffd23f"/>
      <ellipse cx="74" cy="64" rx="9" ry="13" fill="#ffc21a" transform="rotate(-25 74 64)"/>
      <ellipse cx="38" cy="40" rx="7" ry="5" fill="#fff" opacity=".55"/>
      ${eye(40, 50, 4.4)}${eye(60, 50, 4.4)}<path d="M44 59h12l-6 9z" fill="#ff8a1e" stroke="#ff8a1e" stroke-width="2" stroke-linejoin="round"/>${cheeks(32, 68, 62)}`,
    flower: `<path d="M50 60v36" stroke="#3fae49" stroke-width="5" stroke-linecap="round"/><path d="M50 84c-4-10-14-12-20-8 4 8 12 10 20 8z" fill="#3fae49"/>
      ${Array.from({ length: 6 }, (_, i) => { const [x, y] = polar(50, 40, 19, i * 60 - 90); return `<circle cx="${x}" cy="${y}" r="14" fill="var(--c,#ff6fb5)"/>`; }).join('')}
      <circle cx="50" cy="40" r="13" fill="#ffd23f"/><circle cx="50" cy="40" r="13" fill="none" stroke="#f0a400" stroke-width="2"/>
      ${eye(45, 39, 2.6)}${eye(55, 39, 2.6)}<path d="M46 45q4 3 8 0" stroke="#2b2b3a" stroke-width="2" fill="none" stroke-linecap="round"/>`,
    ball: football(),
    counter: `<circle cx="50" cy="50" r="40" fill="var(--c,#ff5a5f)"/><circle cx="50" cy="50" r="40" fill="none" stroke="#000" stroke-opacity=".15" stroke-width="5"/><ellipse cx="36" cy="34" rx="10" ry="7" fill="#fff" opacity=".5" transform="rotate(-30 36 34)"/>`,
    cake: `<ellipse cx="50" cy="89" rx="42" ry="7" fill="#dfe7f2"/>
      <rect x="16" y="52" width="68" height="35" rx="7" fill="#f6c26b"/><rect x="16" y="70" width="68" height="5" fill="#ff8fc0" opacity=".7"/>
      <path d="M16 60v-6a8 8 0 0 1 8-8h52a8 8 0 0 1 8 8v6c-3 6-6 6-8 0-2 7-6 7-8 0-2 6-6 6-8 0-2 8-6 8-8 0-2 6-6 6-8 0-2 7-6 7-8 0-2 6-6 6-8 0-3 6-6 6-8 0z" fill="#ff8fc0"/>
      <g fill="#fff" opacity=".9"><circle cx="28" cy="53" r="2"/><circle cx="44" cy="51" r="2"/><circle cx="60" cy="53" r="2"/><circle cx="74" cy="51" r="2"/></g>
      ${[30, 47, 64].map((x, i) => `<rect x="${x}" y="28" width="7" height="19" rx="2" fill="${['#2fa8ff', '#ffc928', '#3cc47c'][i]}"/><path d="M${x} 33l7-3M${x} 40l7-3" stroke="#fff" stroke-width="2" opacity=".7"/><g class="flame" style="transform-origin:${x + 3.5}px 26px"><ellipse cx="${x + 3.5}" cy="21" rx="4.5" ry="7" fill="#ffb02e"/><ellipse cx="${x + 3.5}" cy="23" rx="2.2" ry="3.8" fill="#fff3a0"/></g>`).join('')}`,
    tree: `<rect x="44" y="80" width="12" height="14" rx="2" fill="#8b5a2b"/>
      <polygon points="50,14 80,50 20,50" fill="#2fa45a"/><polygon points="50,30 86,68 14,68" fill="#289650"/><polygon points="50,46 92,86 8,86" fill="#21884a"/>
      ${[[38, 46, '#ff5a5f'], [62, 58, '#ffc928'], [30, 76, '#2fa8ff'], [54, 74, '#ff6fb5'], [72, 80, '#ffc928'], [46, 62, '#2fa8ff'], [50, 36, '#ff6fb5']].map(([x, y, c], i) => `<circle class="bulb" style="animation-delay:${i * 0.3}s" cx="${x}" cy="${y}" r="4.2" fill="${c}"/>`).join('')}
      <polygon points="${starPts(50, 13, 11, 5)}" fill="#ffc928" stroke="#f0a400" stroke-width="1.5" stroke-linejoin="round"/>`,
    snow: `<g stroke="var(--c,#8fcaff)" stroke-width="6" stroke-linecap="round" fill="none">${[0, 60, 120].map(a => `<g transform="rotate(${a} 50 50)"><path d="M50 10v80M50 24l-10-10M50 24l10-10M50 76l-10 10M50 76l10 10"/></g>`).join('')}</g>`,
    sheep: `<g fill="#3b3b4f"><rect x="30" y="70" width="7" height="20" rx="3"/><rect x="62" y="70" width="7" height="20" rx="3"/></g>
      ${[[34, 50], [50, 44], [66, 50], [30, 64], [50, 68], [70, 64], [50, 56]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="15" fill="#fff" stroke="#e3e3ea" stroke-width="2"/>`).join('')}
      <ellipse cx="22" cy="48" rx="12" ry="14" fill="#3b3b4f"/><ellipse cx="12" cy="42" rx="6" ry="3.5" fill="#3b3b4f" transform="rotate(-30 12 42)"/>
      <circle cx="18" cy="46" r="3" fill="#fff"/><circle cx="17.5" cy="46.5" r="1.6" fill="#2b2b3a"/><ellipse cx="18" cy="56" rx="4" ry="2" fill="#ff8fab" opacity=".7"/>`,
    cow: `<ellipse cx="20" cy="40" rx="12" ry="7" fill="#f2f2f2" stroke="#ddd" stroke-width="2" transform="rotate(-20 20 40)"/><ellipse cx="80" cy="40" rx="12" ry="7" fill="#f2f2f2" stroke="#ddd" stroke-width="2" transform="rotate(20 80 40)"/>
      <path d="M32 26c-4-8-2-14 2-16M68 26c4-8 2-14-2-16" stroke="#e8c48a" stroke-width="6" stroke-linecap="round" fill="none"/>
      <ellipse cx="50" cy="50" rx="28" ry="32" fill="#fff" stroke="#e3e3ea" stroke-width="2"/><path d="M30 34c6-6 14-4 14 4s-10 10-16 6c-2-3-1-7 2-10zM64 22c8 0 12 8 8 14-4 4-10 0-10-6 0-4 0-8 2-8z" fill="#3b3b4f"/>
      ${eye(40, 46)}${eye(60, 46)}<ellipse cx="50" cy="70" rx="20" ry="13" fill="#ffb3c7"/><ellipse cx="43" cy="70" rx="3" ry="4" fill="#d9738f"/><ellipse cx="57" cy="70" rx="3" ry="4" fill="#d9738f"/>`,
    duck: `<path d="M40 88h10M60 88h10" stroke="#ff8a1e" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="52" cy="66" rx="34" ry="22" fill="#ffd23f"/><path d="M80 58q12-6 10 6-6 4-12 0z" fill="#ffd23f"/>
      <ellipse cx="56" cy="64" rx="16" ry="10" fill="#ffc21a" transform="rotate(-12 56 64)"/>
      <circle cx="30" cy="36" r="18" fill="#ffd23f"/>${eye(26, 32, 4)}<path d="M10 40q-6 2-4 6 8 3 14-2z" fill="#ff8a1e"/>${cheeks(34, 34, 42)}`,
    boat: `<path d="M16 64h68l-10 18H26z" fill="#ff5a5f"/><path d="M16 64h68l-3 6H19z" fill="#c8373c"/>
      <rect x="48" y="18" width="4" height="46" fill="#8b5a2b"/><path d="M52 20l26 38H52z" fill="#fff" stroke="#dbe5f0" stroke-width="2"/><path d="M48 26L28 58h20z" fill="#ffc928"/>
      <circle cx="34" cy="73" r="3" fill="#fff"/><circle cx="50" cy="73" r="3" fill="#fff"/><circle cx="66" cy="73" r="3" fill="#fff"/>`,
    note: `<path d="M36 74a12 9 0 1 1-6-10V22l44-8v50a12 9 0 1 1-6-10V30L36 36z" fill="var(--c,#8b5cf6)"/>`,
    trophy: `<path d="M30 20h40v18c0 14-9 24-20 24S30 52 30 38z" fill="#ffc928"/><path d="M30 26H18c0 14 6 20 14 20M70 26h12c0 14-6 20-14 20" fill="none" stroke="#f0a400" stroke-width="6" stroke-linecap="round"/>
      <path d="M44 60h12v12H44z" fill="#f0a400"/><rect x="32" y="72" width="36" height="10" rx="3" fill="#8b5a2b"/><rect x="28" y="80" width="44" height="8" rx="3" fill="#6d4421"/>
      <path d="M40 26v14c0 5 3 9 6 11" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55" fill="none"/>
      <polygon points="${starPts(50, 36, 8, 3.6)}" fill="#fff" opacity=".9"/>`
  };

  const AV = {
    lion: `${Array.from({ length: 12 }, (_, i) => { const [x, y] = polar(50, 52, 33, i * 30); return `<circle cx="${x}" cy="${y}" r="13" fill="#e8892b"/>`; }).join('')}
      <circle cx="50" cy="52" r="34" fill="#e8892b"/><circle cx="30" cy="30" r="8" fill="#ffc861"/><circle cx="70" cy="30" r="8" fill="#ffc861"/>
      <circle cx="50" cy="54" r="27" fill="#ffc861"/>${eye(40, 49)}${eye(60, 49)}
      <path d="M45 58h10l-5 6z" fill="#8b4a2b" stroke="#8b4a2b" stroke-width="3" stroke-linejoin="round"/><path d="M50 64v3m-7 2q7 5 14 0" stroke="#8b4a2b" stroke-width="2.4" fill="none" stroke-linecap="round"/>${cheeks(34, 66, 60)}`,
    elephant: `<ellipse cx="19" cy="50" rx="17" ry="23" fill="#9fb3c8"/><ellipse cx="81" cy="50" rx="17" ry="23" fill="#9fb3c8"/>
      <ellipse cx="21" cy="50" rx="10" ry="15" fill="#f7b6c8"/><ellipse cx="79" cy="50" rx="10" ry="15" fill="#f7b6c8"/>
      <circle cx="50" cy="48" r="30" fill="#b8c8d8"/><path d="M50 60c0 12 0 22 9 26" stroke="#b8c8d8" stroke-width="13" stroke-linecap="round" fill="none"/>
      ${eye(39, 44)}${eye(61, 44)}${cheeks(33, 67, 56)}`,
    panda: `<circle cx="24" cy="25" r="12" fill="#2b2b3a"/><circle cx="76" cy="25" r="12" fill="#2b2b3a"/><circle cx="50" cy="54" r="36" fill="#fff" stroke="#e3e3ea" stroke-width="2"/>
      <ellipse cx="36" cy="50" rx="9" ry="12" fill="#2b2b3a" transform="rotate(25 36 50)"/><ellipse cx="64" cy="50" rx="9" ry="12" fill="#2b2b3a" transform="rotate(-25 64 50)"/>
      <circle cx="37" cy="49" r="4" fill="#fff"/><circle cx="63" cy="49" r="4" fill="#fff"/><circle cx="38" cy="49" r="2.2" fill="#2b2b3a"/><circle cx="62" cy="49" r="2.2" fill="#2b2b3a"/>
      <ellipse cx="50" cy="63" rx="6" ry="4" fill="#2b2b3a"/><path d="M44 70q6 5 12 0" stroke="#2b2b3a" stroke-width="2.4" fill="none" stroke-linecap="round"/>${cheeks(30, 70, 64)}`,
    frog: `<circle cx="30" cy="31" r="16" fill="#63c35a"/><circle cx="70" cy="31" r="16" fill="#63c35a"/><ellipse cx="50" cy="60" rx="41" ry="30" fill="#63c35a"/>
      <circle cx="30" cy="31" r="10" fill="#fff"/><circle cx="70" cy="31" r="10" fill="#fff"/>${eye(31, 32, 5)}${eye(69, 32, 5)}
      <path d="M27 64q23 18 46 0" stroke="#2b6b2b" stroke-width="3.5" fill="none" stroke-linecap="round"/>${cheeks(22, 78, 62)}`,
    rabbit: `<ellipse cx="36" cy="24" rx="9" ry="22" fill="#f4f1ee" stroke="#e0d8d0" stroke-width="2"/><ellipse cx="64" cy="24" rx="9" ry="22" fill="#f4f1ee" stroke="#e0d8d0" stroke-width="2"/>
      <ellipse cx="36" cy="25" rx="4.5" ry="15" fill="#f7b6c8"/><ellipse cx="64" cy="25" rx="4.5" ry="15" fill="#f7b6c8"/>
      <circle cx="50" cy="62" r="30" fill="#f4f1ee" stroke="#e0d8d0" stroke-width="2"/>${eye(40, 57)}${eye(60, 57)}
      <ellipse cx="50" cy="67" rx="4" ry="3" fill="#ff7aa2"/><path d="M50 70v4m-6 0q6 4 12 0" stroke="#b07a7a" stroke-width="2" fill="none" stroke-linecap="round"/>
      <rect x="47" y="74" width="6" height="6" rx="1.5" fill="#fff" stroke="#e0d8d0"/>${cheeks(33, 67, 68)}`,
    cat: `<path d="M20 44L24 12l24 18zM80 44L76 12 52 30z" fill="#ffa64d"/><path d="M26 34l2-15 12 10zM74 34l-2-15-12 10z" fill="#ffc9a0"/>
      <circle cx="50" cy="56" r="33" fill="#ffa64d"/><path d="M42 26l2 8M50 24v9M58 26l-2 8" stroke="#e8771e" stroke-width="3.5" stroke-linecap="round"/>
      ${eye(39, 52)}${eye(61, 52)}<path d="M46 61h8l-4 4z" fill="#ff6f91" stroke="#ff6f91" stroke-width="2" stroke-linejoin="round"/>
      <path d="M50 65q-4 5-8 2M50 65q4 5 8 2M20 60l14 2M20 68l14-2M80 60l-14 2M80 68l-14-2" stroke="#7a4a2b" stroke-width="2" fill="none" stroke-linecap="round"/>`,
    bear: `<circle cx="25" cy="27" r="12" fill="#b07a4a"/><circle cx="75" cy="27" r="12" fill="#b07a4a"/><circle cx="25" cy="27" r="6" fill="#e0b48a"/><circle cx="75" cy="27" r="6" fill="#e0b48a"/>
      <circle cx="50" cy="55" r="34" fill="#b07a4a"/><ellipse cx="50" cy="66" rx="16" ry="12" fill="#e8c9a2"/>${eye(38, 50)}${eye(62, 50)}
      <ellipse cx="50" cy="61" rx="5.5" ry="4" fill="#3b2416"/><path d="M50 65v3m-6 1q6 4 12 0" stroke="#3b2416" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
    monkey: `<circle cx="16" cy="52" r="12" fill="#8a5a3a"/><circle cx="84" cy="52" r="12" fill="#8a5a3a"/><circle cx="16" cy="52" r="6.5" fill="#f0c9a0"/><circle cx="84" cy="52" r="6.5" fill="#f0c9a0"/>
      <circle cx="50" cy="50" r="34" fill="#8a5a3a"/><circle cx="40" cy="47" r="13" fill="#f0c9a0"/><circle cx="60" cy="47" r="13" fill="#f0c9a0"/><ellipse cx="50" cy="64" rx="21" ry="15" fill="#f0c9a0"/>
      ${eye(41, 47, 4.5)}${eye(59, 47, 4.5)}<circle cx="47" cy="60" r="1.6" fill="#5a3a24"/><circle cx="53" cy="60" r="1.6" fill="#5a3a24"/>
      <path d="M42 67q8 7 16 0" stroke="#5a3a24" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
  };

  const sym = (id, body, vb = '0 0 100 100') => `<symbol id="${id}" viewBox="${vb}">${body}</symbol>`;
  let sprite = '';
  for (const k in OBJ) sprite += sym('o-' + k, OBJ[k]);
  for (const k in AV) sprite += sym('a-' + k, AV[k]);

  // UI icons (24x24)
  const IC = {
    speaker: '<path d="M3 9.5h4l5.5-4.5v14L7 14.5H3z" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M16 8.5a5 5 0 0 1 0 7M18.8 5.8a9 9 0 0 1 0 12.4" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
    home: '<path d="M3.5 11 12 3.8l8.5 7.2V20a1 1 0 0 1-1 1H15v-6H9v6H4.5a1 1 0 0 1-1-1z" fill="currentColor"/>',
    back: '<path d="M15 4 7 12l8 8" stroke="currentColor" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    next: '<path d="M9 4l8 8-8 8" stroke="currentColor" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    play: '<path d="M7 4.5v15l12.5-7.5z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    again: '<path d="M19 12a7 7 0 1 1-2.1-5" stroke="currentColor" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="M18.5 2.5v5h-5" stroke="currentColor" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    star: `<polygon points="${starPts(12, 12.6, 10.5, 4.6)}" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>`,
    plus: '<path d="M12 4v16M4 12h16" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/>',
    check: '<path d="M4.5 12.5l5 5L19.5 7" stroke="currentColor" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    lock: '<rect x="4.5" y="10.5" width="15" height="10" rx="2.5" fill="currentColor"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" stroke="currentColor" stroke-width="2.4" fill="none"/>',
    music: '<path d="M9 18.5a3 3 0 1 1-2-2.8V5.5l12-2.5v11.5a3 3 0 1 1-2-2.8V7.6L9 9.2z" fill="currentColor"/>',
    pause: '<rect x="6" y="4.5" width="4.2" height="15" rx="1.5" fill="currentColor"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1.5" fill="currentColor"/>',
    ear: '<path d="M7 9a5 5 0 0 1 10 0c0 3-3 4-3 7a3 3 0 0 1-5.5 1.6" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M10 9.5a2 2 0 0 1 4 0c0 1.5-2 2-2 3.5" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/>'
  };
  for (const k in IC) sprite += sym('i-' + k, IC[k], '0 0 24 24');

  const holder = document.createElement('div');
  const grad = (id, a, b, c) => `<radialGradient id="${id}" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="${a}"/><stop offset=".6" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`;
  sprite += grad('g-copper', '#f3b98a', '#c97a3d', '#9a5524') + grad('g-silver', '#ffffff', '#cfd6de', '#9aa5b1') + grad('g-gold', '#fff1b0', '#e3b341', '#b8861b');
  holder.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${sprite}</defs></svg>`;
  document.body.prepend(holder.firstChild);

  const SHAPES = {
    circle: c => `<circle cx="50" cy="50" r="38" fill="${c}"/>`,
    square: c => `<rect x="16" y="16" width="68" height="68" rx="3" fill="${c}"/>`,
    triangle: c => `<polygon points="${regular(50, 58, 44, 3)}" fill="${c}"/>`,
    rectangle: c => `<rect x="7" y="25" width="86" height="50" rx="3" fill="${c}"/>`,
    oval: c => `<ellipse cx="50" cy="50" rx="44" ry="28" fill="${c}"/>`,
    star: c => `<polygon points="${starPts(50, 53, 44, 19)}" fill="${c}"/>`,
    heart: c => `<path d="M50 88C20 66 8 50 8 34 8 20 18 10 30 10c10 0 16 6 20 14 4-8 10-14 20-14 12 0 22 10 22 24 0 16-12 32-42 54z" fill="${c}"/>`,
    pentagon: c => `<polygon points="${regular(50, 53, 42, 5)}" fill="${c}"/>`,
    hexagon: c => `<polygon points="${regular(50, 50, 42, 6, 0)}" fill="${c}"/>`
  };


  /* Play money: simplified coins and notes with the real colours, shapes and relative sizes */
  const COINS = {
    uk: { 1: [20.3, 0, 'copper', '1p'], 2: [25.9, 0, 'copper', '2p'], 5: [18, 0, 'silver', '5p'], 10: [24.5, 0, 'silver', '10p'],
      20: [21.4, 7, 'silver', '20p'], 50: [27.3, 7, 'silver', '50p'], 100: [23.4, 12, 'gold/silver', '£1'], 200: [28.4, 0, 'gold/silver', '£2'] },
    gh: { 5: [18, 0, 'silver', '5', 'Gp'], 10: [21, 0, 'silver', '10', 'Gp'], 20: [23.5, 0, 'silver', '20', 'Gp'], 50: [25, 0, 'gold', '50', 'Gp'],
      100: [26, 0, 'silver/gold', '1', 'Cedi'], 200: [27.5, 0, 'gold/silver', '2', 'Cedis'] }
  };
  const NOTES = { uk: { 500: ['#2bb3a8', '£5'], 1000: ['#ef8a2e', '£10'], 2000: ['#8b5cc7', '£20'] },
    gh: { 500: ['#7a5cc4', 'GH₵5'], 1000: ['#d9473a', 'GH₵10'], 2000: ['#e08a2a', 'GH₵20'], 5000: ['#4f8a3a', 'GH₵50'] } };
  const INK = { copper: '#5a2e0f', silver: '#3f4a57', gold: '#6b4a00' };
  function coinInner(cur, v) {
    const [mm, sides, metal, label, sub] = COINS[cur][v];
    const r = 46 * mm / 28.4, [outer, inner] = metal.split('/');
    const edge = sides ? `<polygon points="${regular(50, 50, r, sides)}"` : `<circle cx="50" cy="50" r="${r}"`;
    let g = `${edge} fill="url(#g-${outer})" stroke="rgba(0,0,0,.28)" stroke-width="2" stroke-linejoin="round"/>`;
    if (inner) g += `<circle cx="50" cy="50" r="${r * 0.7}" fill="url(#g-${inner})" stroke="rgba(0,0,0,.18)" stroke-width="1.5"/>`;
    else g += `<circle cx="50" cy="50" r="${r * 0.82}" fill="none" stroke="rgba(0,0,0,.14)" stroke-width="1.5" stroke-dasharray="2 3"/>`;
    const ink = INK[inner || outer], fs = r * (label.length > 3 ? 0.55 : label.length > 2 ? 0.7 : 0.82);
    g += `<text x="50" y="${50 + fs * (sub ? 0.18 : 0.35)}" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="${fs}" fill="${ink}">${label}</text>`;
    if (sub) g += `<text x="50" y="${50 + r * 0.62}" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600" font-size="${r * 0.3}" fill="${ink}">${sub}</text>`;
    return { vb: '0 0 100 100', body: g };
  }
  function noteInner(cur, v) {
    const [c, label] = NOTES[cur][v], word = cur === 'uk' ? 'POUNDS' : 'CEDIS';
    const body = `<rect x="2" y="2" width="166" height="92" rx="10" fill="${c}"/><rect x="9" y="9" width="152" height="78" rx="6" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2"/>
      <path d="M12 70q20-12 40 0t40 0 40 0 36 0" stroke="#fff" stroke-opacity=".25" stroke-width="3" fill="none"/><path d="M12 80q20-12 40 0t40 0 40 0 36 0" stroke="#fff" stroke-opacity=".18" stroke-width="3" fill="none"/>
      <circle cx="44" cy="44" r="25" fill="#fff" fill-opacity=".35"/><polygon points="${starPts(44, 45, 14, 6)}" fill="#fff" fill-opacity=".8"/>
      <text x="117" y="56" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="${Math.min(38, 138 / label.length)}" fill="#fff">${label}</text>
      <text x="117" y="78" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600" font-size="11" fill="#fff" fill-opacity=".9" letter-spacing="1">${word}</text>`;
    return { vb: '0 0 170 96', body };
  }
  const moneyInner = (cur, v) => (NOTES[cur][v] ? noteInner(cur, v) : coinInner(cur, v));

  window.Art = {
    obj: (name, color, extra = '') => `<svg class="obj" viewBox="0 0 100 100" aria-hidden="true"${extra}><use href="#o-${name}"${color ? ` style="--c:${color}"` : ''}/></svg>`,
    avatar: name => `<svg class="avatar" viewBox="0 0 100 100" aria-hidden="true"><use href="#a-${name}"/></svg>`,
    icon: (name, cls = 'ic') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${name}"/></svg>`,
    shape: (name, color, rot = 0) => `<svg class="shape" viewBox="0 0 100 100" aria-hidden="true"><g transform="rotate(${rot} 50 50)" stroke="rgba(0,0,0,.16)" stroke-width="4" stroke-linejoin="round">${SHAPES[name](color)}</g></svg>`,
    owl: (cls = '') => `<svg class="owl ${cls}" viewBox="0 0 120 132" aria-hidden="true">
      <g class="owl-body">
        <ellipse cx="60" cy="127" rx="34" ry="4" fill="#20345c" opacity=".12"/>
        <g class="wing wl"><ellipse cx="22" cy="86" rx="12" ry="25" fill="#5546cc" transform="rotate(14 22 86)"/></g>
        <g class="wing wr"><ellipse cx="98" cy="86" rx="12" ry="25" fill="#5546cc" transform="rotate(-14 98 86)"/></g>
        <ellipse cx="60" cy="80" rx="41" ry="45" fill="#6c5ce7"/>
        <ellipse cx="60" cy="93" rx="25" ry="28" fill="#ece8ff"/>
        <path d="M46 88q4 4 8 0M58 88q4 4 8 0M52 98q4 4 8 0M64 98q4 4 8 0M46 108q4 4 8 0M58 108q4 4 8 0" stroke="#c9c0ff" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <circle cx="43" cy="62" r="16" fill="#fff"/><circle cx="77" cy="62" r="16" fill="#fff"/>
        <g class="pupils"><circle cx="45" cy="63" r="8" fill="#2b2b3a"/><circle cx="79" cy="63" r="8" fill="#2b2b3a"/><circle cx="48" cy="60" r="2.8" fill="#fff"/><circle cx="82" cy="60" r="2.8" fill="#fff"/></g>
        <g class="lids"><ellipse cx="43" cy="62" rx="17" ry="17" fill="#6c5ce7"/><ellipse cx="77" cy="62" rx="17" ry="17" fill="#6c5ce7"/></g>
        <path d="M53 74h14l-7 10z" fill="#ffb02e" stroke="#ffb02e" stroke-width="3" stroke-linejoin="round"/>
        <ellipse cx="30" cy="78" rx="6" ry="3.6" fill="#ff8fab" opacity=".7"/><ellipse cx="90" cy="78" rx="6" ry="3.6" fill="#ff8fab" opacity=".7"/>
        <path d="M46 123q-4 5-9 4M48 123v6M74 123q4 5 9 4M72 123v6" stroke="#ffb02e" stroke-width="4" stroke-linecap="round" fill="none"/>
        <g class="cap"><rect x="42" y="27" width="36" height="11" rx="2" fill="#1b2a4e"/><polygon points="60,10 100,22 60,34 20,22" fill="#20345c"/>
          <path d="M60 22 94 25v15" stroke="#ffc928" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="94" cy="42" r="4" fill="#ffc928"/></g>
      </g></svg>`,
    topicIcon(topic) {
      const nest = (cur, v, x, y, w, h) => { const m = moneyInner(cur, v); return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${m.vb}">${m.body}</svg>`; };
      const u = (o, x, y, s, c) => `<use href="#o-${o}" x="${x}" y="${y}" width="${s}" height="${s}"${c ? ` style="--c:${c}"` : ''}/>`;
      const T = {
        counting: u('apple', 2, 34, 34) + u('apple', 33, 34, 34) + u('apple', 64, 34, 34) + '<text x="50" y="26" text-anchor="middle" class="ti-t">1 2 3</text>',
        numbers: ['#ff5a5f', '#2fa8ff', '#3cc47c'].map((c, i) => `<rect x="${4 + i * 32}" y="${30 + (i % 2) * -10}" width="28" height="34" rx="7" fill="${c}"/><text x="${18 + i * 32}" y="${55 + (i % 2) * -10}" text-anchor="middle" class="ti-n">${i + 1}</text>`).join(''),
        addition: u('star', 2, 36, 30, '#ffc928') + u('star', 22, 54, 30, '#ffc928') + '<text x="56" y="74" text-anchor="middle" class="ti-op">+</text>' + u('star', 68, 44, 30, '#ff8a3d'),
        subtraction: u('balloon', 6, 30, 40, '#ff4f7b') + u('balloon', 34, 34, 40, '#2fa8ff') + `<g opacity=".55" transform="rotate(14 80 30)">${u('balloon', 60, 6, 38, '#3cc47c')}</g>`,
        bonds: `<rect x="4" y="30" width="92" height="40" rx="6" fill="#fff" stroke="#20345c" stroke-width="2.5"/>` + Array.from({ length: 10 }, (_, i) => { const x = 13 + (i % 5) * 18.5, y = 41 + Math.floor(i / 5) * 18; return `<line x1="${4 + (i % 5) * 18.4}" y1="30" x2="${4 + (i % 5) * 18.4}" y2="70" stroke="#20345c" stroke-width="1.5"/>` + (i < 7 ? `<circle cx="${x}" cy="${y}" r="6.5" fill="#ff5a5f"/>` : ''); }).join('') + '<line x1="4" y1="50" x2="96" y2="50" stroke="#20345c" stroke-width="1.5"/>',
        shapes: `<polygon points="${regular(30, 60, 26, 3)}" fill="#3cc47c"/><rect x="52" y="44" width="38" height="38" rx="3" fill="#2fa8ff"/><circle cx="60" cy="30" r="17" fill="#ff5a5f"/>`,
        patterns: ['#ff5a5f', '#2fa8ff', '#ff5a5f', '#2fa8ff'].map((c, i) => `<circle cx="${12 + i * 20}" cy="52" r="9" fill="${c}"/>`).join('') + '<text x="91" y="61" text-anchor="middle" class="ti-op" style="font-size:26px">?</text>',
        compare: [0, 1, 2, 3].map(i => `<circle cx="28" cy="${82 - i * 17}" r="8" fill="#8b5cf6"/>`).join('') + [0, 1].map(i => `<circle cx="72" cy="${82 - i * 17}" r="8" fill="#ff8a3d"/>`).join('') + '<text x="50" y="62" text-anchor="middle" class="ti-op" style="font-size:28px">&gt;</text>',
        daily: u('trophy', 10, 10, 80),
        money_uk: nest('uk', 1000, 2, 14, 74, 42) + nest('uk', 100, 30, 46, 50, 50) + nest('uk', 20, 2, 54, 40, 40),
        money_gh: nest('gh', 1000, 2, 14, 74, 42) + nest('gh', 100, 30, 46, 50, 50) + nest('gh', 50, 2, 54, 40, 40),
        tracing: '<path d="M30 30C40 10 76 12 74 38 72 56 52 58 48 58 60 58 80 64 78 86 76 112 36 114 28 96" fill="none" stroke="#c9d6ea" stroke-width="12" stroke-linecap="round"/><path d="M30 30C40 10 76 12 74 38 72 56 52 58 48 58" fill="none" stroke="#8b5cf6" stroke-width="12" stroke-linecap="round"/><circle cx="30" cy="30" r="7" fill="#3cc47c"/><circle cx="48" cy="58" r="9" fill="#ffc928" stroke="#fff" stroke-width="3"/>'
      };
      return `<svg class="ticon" viewBox="0 0 100 100" aria-hidden="true">${T[topic]}</svg>`;
    },
    money(cur, v) { const m = moneyInner(cur, v); return `<svg class="money ${NOTES[cur][v] ? 'note' : 'coin'}" viewBox="${m.vb}" aria-hidden="true">${m.body}</svg>`; },
    isNote: (cur, v) => !!NOTES[cur][v],
    COINS, NOTES,
    SHAPES: Object.keys(SHAPES), AVATARS: Object.keys(AV)
  };
})();
