/* Original car illustrations and national flags for the Car brands module.
   Cars are drawn from a few body styles in each brand's typical colours; they are not copies of real models,
   and no real logos are used: a plain name badge stands in for the logo. */
(function () {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // x0..x1 body length, ride = underside, belt = rear deck height, hood = bonnet height at the front,
  // cab = [rear pillar base, roof start, roof end, windscreen base], roof = roof height, wr = wheel radius, wx = wheel centres
  const P = {
    sedan: { x0: 14, x1: 188, ride: 84, belt: 54, hood: 58, cab: [52, 72, 120, 142], roof: 30, wr: 14, wx: [50, 154] },
    luxury: { x0: 10, x1: 192, ride: 84, belt: 52, hood: 56, cab: [52, 74, 124, 146], roof: 28, wr: 15, wx: [48, 158] },
    grand: { x0: 10, x1: 190, ride: 84, belt: 48, hood: 50, cab: [50, 70, 122, 140], roof: 24, wr: 16, wx: [48, 156], grille: 1 },
    hatch: { x0: 26, x1: 178, ride: 84, belt: 44, hood: 58, cab: [30, 44, 112, 134], roof: 28, wr: 14, wx: [56, 148] },
    mini: { x0: 40, x1: 166, ride: 84, belt: 48, hood: 58, cab: [44, 54, 116, 132], roof: 26, wr: 14, wx: [64, 142], roofColour: 1 },
    bubble: { x0: 40, x1: 164, ride: 84, belt: 52, hood: 60, cab: [46, 62, 112, 132], roof: 24, wr: 13, wx: [64, 140], round: 1, roofColour: 1 },
    sports: { x0: 12, x1: 190, ride: 84, belt: 56, hood: 62, cab: [56, 84, 118, 140], roof: 38, wr: 14, wx: [48, 158] },
    roadster: { x0: 22, x1: 182, ride: 84, belt: 58, hood: 62, cab: [76, 84, 104, 112], roof: 46, wr: 14, wx: [54, 152], open: 1 },
    muscle: { x0: 12, x1: 190, ride: 84, belt: 52, hood: 56, cab: [60, 78, 120, 142], roof: 32, wr: 15, wx: [50, 156], stripes: 1 },
    ev: { x0: 14, x1: 188, ride: 84, belt: 54, hood: 62, cab: [40, 70, 116, 146], roof: 30, wr: 14, wx: [50, 154], smooth: 1, roofColour: 1 },
    supercar: { x0: 8, x1: 194, ride: 86, belt: 58, hood: 68, cab: [70, 90, 116, 146], roof: 40, wr: 14, wx: [46, 162], low: 1 },
    wedge: { x0: 8, x1: 194, ride: 86, belt: 56, hood: 70, cab: [70, 92, 112, 150], roof: 42, wr: 14, wx: [46, 162], low: 1, sharp: 1, stripes: 1 },
    hyper: { x0: 8, x1: 194, ride: 86, belt: 56, hood: 68, cab: [66, 88, 116, 148], roof: 40, wr: 15, wx: [46, 162], low: 1, twoTone: 1 },
    suv: { x0: 18, x1: 186, ride: 80, belt: 40, hood: 50, cab: [26, 44, 122, 142], roof: 20, wr: 16, wx: [52, 152] },
    offroad: { x0: 22, x1: 182, ride: 78, belt: 36, hood: 48, cab: [26, 32, 134, 142], roof: 18, wr: 17, wx: [56, 150], boxy: 1, spare: 1 },
    estate: { x0: 14, x1: 188, ride: 84, belt: 48, hood: 58, cab: [20, 34, 124, 144], roof: 30, wr: 14, wx: [50, 154] },
    pickup: { x0: 10, x1: 190, ride: 80, belt: 52, hood: 50, cab: [92, 100, 136, 148], roof: 22, wr: 16, wx: [46, 156], bed: 1 }
  };
  function car(brand, opts = {}) {
    const [type, col, acc] = brand.style, p = P[type] || P.sedan;
    const { x0, x1, ride, belt, hood, roof, wr, wx } = p, [cr, crt, cft, cf] = p.cab;
    const curve = p.sharp ? (x, y) => `L${x},${y}` : (x, y, cx, cy) => `Q${cx},${cy} ${x},${y}`;
    let d = `M${x0},${ride - 6} ${curve(x0 + 8, belt, x0, belt)} L${cr},${belt}`;
    if (p.round) d += ` C${cr},${roof - 4} ${cf},${roof - 6} ${cf + 4},${hood}`;
    else if (p.open) d += ` L${cf},${belt - 2} L${cf + 6},${hood}`;
    else d += ` L${crt},${roof + 2} ${p.boxy ? '' : `Q${crt + 4},${roof} ${crt + 10},${roof}`} L${cft - 6},${roof} ${p.boxy ? `L${cft},${roof}` : `Q${cft},${roof} ${cft + 4},${roof + 3}`} L${cf},${hood}`;
    d += ` L${x1 - 12},${hood + (p.low ? 4 : 2)} ${curve(x1, hood + (p.low ? 12 : 14), x1, hood + 3)} L${x1},${ride - 6} ${curve(x1 - 6, ride, x1, ride)} L${x0 + 6},${ride} ${curve(x0, ride - 6, x0, ride)} Z`;
    const wb = Math.max(belt, hood) - 3;
    let win = '';
    if (!p.open) {
      if (p.round) win = `<path d="M${cr + 8},${wb} C${cr + 10},${roof + 6} ${cf - 10},${roof + 4} ${cf - 4},${wb} Z" fill="#bfe7ff" stroke="#2b2f36" stroke-opacity=".25"/>`;
      else win = `<path d="M${cr + 6},${belt - 2} L${crt + 6},${roof + 6} L${cft - 4},${roof + 6} L${cf - 7},${hood - 3} L${cr + 6},${hood - 3} Z" fill="#bfe7ff" stroke="#2b2f36" stroke-opacity=".25"/>
        <line x1="${(crt + cft) / 2 + 4}" y1="${roof + 5}" x2="${(crt + cft) / 2 + 2}" y2="${hood - 3}" stroke="${col}" stroke-width="4"/>`;
    } else win = `<path d="M${cf - 4},${hood - 2} L${cf + 2},${roof} " stroke="#bfe7ff" stroke-width="3"/><circle cx="${cr + 14}" cy="${belt - 4}" r="6" fill="#2b2f36"/>`;
    const roofPart = p.roofColour ? `<path d="M${crt + 4},${roof + 1} L${cft - 2},${roof + 1}" stroke="${acc}" stroke-width="6" stroke-linecap="round"/>` : '';
    const lower = p.twoTone ? `<path d="M${x0 + 4},${(belt + ride) / 2 + 6} L${x1 - 4},${(hood + ride) / 2 + 4} L${x1 - 4},${ride - 6} L${x0 + 4},${ride - 6} Z" fill="${acc}"/>`
      : `<path d="M${x0 + 2},${ride - 9} L${x1 - 2},${ride - 9}" stroke="${acc}" stroke-width="5"/>`;
    const stripes = p.stripes ? `<path d="M${x0 + 10},${(belt + ride) / 2} L${x1 - 14},${(hood + ride) / 2}" stroke="${acc}" stroke-width="5"/><path d="M${x0 + 10},${(belt + ride) / 2 + 8} L${x1 - 14},${(hood + ride) / 2 + 8}" stroke="${acc}" stroke-width="3"/>` : '';
    const bed = p.bed ? `<path d="M${x0 + 6},${belt + 2} L${cr - 4},${belt + 2}" stroke="${acc}" stroke-width="4"/>` : '';
    const grille = p.grille ? `<rect x="${x1 - 8}" y="${hood - 2}" width="8" height="22" rx="1.5" fill="#dfe3e8" stroke="#8a929e"/>` : (p.smooth ? '' : `<rect x="${x1 - 5}" y="${hood + 8}" width="5" height="9" rx="1" fill="#2b2f36" opacity=".55"/>`);
    const spare = p.spare ? `<circle cx="${x0 - 2}" cy="${belt + 16}" r="10" fill="#2b2f36"/><circle cx="${x0 - 2}" cy="${belt + 16}" r="5" fill="#8a929e"/>` : '';
    const wheel = x => `<circle cx="${x}" cy="${ride}" r="${wr}" fill="#23262d"/><circle cx="${x}" cy="${ride}" r="${wr * 0.58}" fill="#c9ced6"/><circle cx="${x}" cy="${ride}" r="${wr * 0.2}" fill="#8a929e"/>`;
    const arch = x => `<path d="M${x - wr - 4},${ride - 2} A${wr + 4},${wr + 4} 0 0 1 ${x + wr + 4},${ride - 2}" fill="#2b2f36" opacity=".9"/>`;
    const lights = `<ellipse cx="${x1 - 6}" cy="${hood + 6}" rx="5" ry="3.2" fill="#fff4b0" stroke="#e0b800"/><rect x="${x0}" y="${belt + 4}" width="5" height="8" rx="2" fill="#e8434a"/>`;
    let badge = '';
    if (opts.badge) {
      const w = 82, fs = Math.min(13, 128 / brand.name.length), bx = (wx[0] + wx[1]) / 2 - w / 2, by = (Math.max(belt, hood) + ride) / 2 - 9;
      badge = `<rect x="${bx}" y="${by}" width="${w}" height="18" rx="9" fill="#fff" stroke="#2b2f36" stroke-opacity=".3"/><text x="${bx + w / 2}" y="${by + 13}" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="${fs}" fill="#20345c">${esc(brand.name)}</text>`;
    }
    return `<svg class="carpic" viewBox="0 0 200 110" role="img" aria-label="${esc(opts.badge ? brand.name + ' car' : 'car')}">
      <ellipse cx="100" cy="${ride + wr - 1}" rx="92" ry="6" fill="#20345c" opacity=".12"/>${spare}
      ${arch(wx[0])}${arch(wx[1])}<path d="${d}" fill="${col}" stroke="#20345c" stroke-opacity=".35" stroke-width="1.5"/>${lower}${stripes}${bed}${roofPart}${win}${grille}${lights}
      <path d="M${cf - 26},${(hood + ride) / 2 - 2} h8" stroke="#2b2f36" stroke-opacity=".4" stroke-width="2" stroke-linecap="round"/>${badge}${wheel(wx[0])}${wheel(wx[1])}</svg>`;
  }

  const star = (cx, cy, r, f) => `<polygon points="${Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.4 : r; return `${(cx + rr * Math.cos(a)).toFixed(2)},${(cy + rr * Math.sin(a)).toFixed(2)}`; }).join(' ')}" fill="${f}"/>`;
  const H3 = (a, b, c) => `<rect width="60" height="13.4" fill="${a}"/><rect y="13.3" width="60" height="13.4" fill="${b}"/><rect y="26.6" width="60" height="13.4" fill="${c}"/>`;
  const V3 = (a, b, c) => `<rect width="20.1" height="40" fill="${a}"/><rect x="20" width="20.1" height="40" fill="${b}"/><rect x="40" width="20" height="40" fill="${c}"/>`;
  const FLAGS = {
    germany: H3('#000', '#dd0000', '#ffce00'),
    japan: '<rect width="60" height="40" fill="#fff"/><circle cx="30" cy="20" r="12" fill="#bc002d"/>',
    usa: Array.from({ length: 13 }, (_, i) => `<rect y="${(i * 40 / 13).toFixed(2)}" width="60" height="${(40 / 13 + 0.05).toFixed(2)}" fill="${i % 2 ? '#fff' : '#b22234'}"/>`).join('') +
      '<rect width="26" height="21.5" fill="#3c3b6e"/>' + Array.from({ length: 20 }, (_, i) => `<circle cx="${3 + (i % 5) * 5}" cy="${3 + Math.floor(i / 5) * 5}" r="1.1" fill="#fff"/>`).join(''),
    uk: '<rect width="60" height="40" fill="#012169"/><path d="M0,0 60,40M60,0 0,40" stroke="#fff" stroke-width="8"/><path d="M0,0 60,40M60,0 0,40" stroke="#c8102e" stroke-width="2.6"/><path d="M30,0v40M0,20h60" stroke="#fff" stroke-width="12"/><path d="M30,0v40M0,20h60" stroke="#c8102e" stroke-width="7"/>',
    italy: V3('#009246', '#fff', '#ce2b37'),
    france: V3('#0055a4', '#fff', '#ef4135'),
    sweden: '<rect width="60" height="40" fill="#006aa7"/><rect x="17" width="7.5" height="40" fill="#fecc00"/><rect y="16.25" width="60" height="7.5" fill="#fecc00"/>',
    korea: '<rect width="60" height="40" fill="#fff"/><circle cx="30" cy="20" r="9" fill="#003478"/><path d="M21,20 A9,9 0 0 1 39,20 A4.5,4.5 0 0 1 30,20 A4.5,4.5 0 0 0 21,20Z" fill="#cd2e3a"/>' +
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => `<g transform="translate(${30 + sx * 19} ${20 + sy * 12.5}) rotate(${sx * sy > 0 ? 34 : -34})">${[-3, 0, 3].map(o => `<rect x="-5" y="${o - 1}" width="10" height="2" fill="#000"/>`).join('')}</g>`).join(''),
    china: '<rect width="60" height="40" fill="#de2910"/>' + star(10, 10, 6, '#ffde00') + [[20, 4], [24, 8], [24, 13], [20, 17]].map(([x, y]) => star(x, y, 2, '#ffde00')).join(''),
    czech: '<rect width="60" height="20" fill="#fff"/><rect y="20" width="60" height="20" fill="#d7141a"/><polygon points="0,0 30,20 0,40" fill="#11457e"/>',
    spain: '<rect width="60" height="40" fill="#aa151b"/><rect y="10" width="60" height="20" fill="#f1bf00"/>',
    india: H3('#ff9933', '#fff', '#138808') + '<circle cx="30" cy="20" r="5" fill="none" stroke="#000080" stroke-width="1"/>' + Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<line x1="30" y1="20" x2="${(30 + 5 * Math.cos(a)).toFixed(2)}" y2="${(20 + 5 * Math.sin(a)).toFixed(2)}" stroke="#000080" stroke-width=".5"/>`; }).join(''),
    ghana: H3('#ce1126', '#fcd116', '#006b3f') + star(30, 20, 6, '#000')
  };
  const flag = id => `<svg class="flag" viewBox="0 0 60 40" aria-hidden="true"><g>${FLAGS[id] || ''}</g><rect width="60" height="40" fill="none" stroke="#20345c" stroke-opacity=".25"/></svg>`;
  window.CarArt = { car, flag, FLAGS };
})();
