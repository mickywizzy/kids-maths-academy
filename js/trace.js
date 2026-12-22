/* Writing numbers: school-style stroke paths for the digits 0-9 in a 100 x 140 box,
   written in the order children are taught (start dot, then follow the arrow). */
const TRACE = (() => {
  const D = {
    0: ['M50 15C30 15 18 40 18 70S30 125 50 125 82 100 82 70 70 15 50 15'],
    1: ['M32 36L52 15L52 125'],
    2: ['M22 44C22 10 80 8 78 44C76 70 40 95 22 125L82 125'],
    3: ['M24 30C35 8 78 10 76 40C74 62 50 68 44 68C55 68 82 74 80 100C78 132 32 134 22 112'],
    4: ['M60 15L18 92L86 92', 'M64 55L64 125'],
    5: ['M30 15L26 64C40 52 80 52 80 90C80 130 34 132 22 112', 'M30 15L76 15'],
    6: ['M72 22C55 8 22 20 22 78C22 118 40 128 52 128C70 128 80 112 80 96C80 76 66 66 52 66C36 66 22 78 24 96'],
    7: ['M20 15L80 15L40 125'],
    8: ['M70 30C66 14 30 12 28 34C26 56 74 66 76 98C78 128 22 128 24 98C26 66 74 56 72 34C70 18 58 14 50 14'],
    9: ['M76 40C76 20 60 14 50 14C34 14 24 26 24 42C24 58 36 68 50 68C64 68 76 58 76 40L76 125'],
    // lowercase letters: x-height 62, baseline 110, tall letters from 15, tails to 140
    a: ['M72 70C62 56 28 58 28 86C28 114 62 114 72 94', 'M72 62L72 110'],
    b: ['M30 15L30 110', 'M30 80C40 58 74 58 74 86C74 114 40 116 30 98'],
    c: ['M72 70C62 56 28 58 28 86C28 114 62 116 74 100'],
    d: ['M72 70C62 56 28 58 28 86C28 114 62 116 72 98', 'M72 15L72 110'],
    e: ['M28 86L74 86C74 62 50 56 38 64C26 72 26 104 40 110C52 116 66 112 72 102'],
    f: ['M68 22C60 12 42 14 42 34L42 110', 'M26 62L62 62'],
    g: ['M72 70C62 56 28 58 28 84C28 108 62 110 72 90', 'M72 62L72 120C72 140 40 142 30 128'],
    h: ['M30 15L30 110', 'M30 80C40 58 72 58 72 80L72 110'],
    i: ['M50 62L50 110', 'M50 38L50 41'],
    j: ['M56 62L56 122C56 140 34 140 28 130', 'M56 38L56 41'],
    k: ['M32 15L32 110', 'M70 60L32 92L72 110'],
    l: ['M48 15L48 104C48 112 54 112 60 110'],
    m: ['M24 62L24 110', 'M24 76C30 58 50 58 50 76L50 110', 'M50 76C56 58 76 58 76 76L76 110'],
    n: ['M30 62L30 110', 'M30 78C38 58 70 58 70 80L70 110'],
    o: ['M50 60C30 60 26 76 26 86C26 100 34 112 50 112C66 112 74 100 74 86C74 72 66 60 50 60'],
    p: ['M30 62L30 140', 'M30 76C40 56 74 58 74 86C74 114 40 114 30 96'],
    q: ['M72 70C62 56 28 58 28 86C28 114 62 114 72 96', 'M72 62L72 140'],
    r: ['M34 62L34 110', 'M34 82C40 62 56 58 70 64'],
    s: ['M70 68C62 58 34 58 32 72C30 86 70 84 70 98C70 114 38 116 28 104'],
    t: ['M46 30L46 102C46 112 56 114 66 108', 'M28 62L64 62'],
    u: ['M30 62L30 92C30 116 66 116 70 92', 'M70 62L70 110'],
    v: ['M26 62L50 110L74 62'],
    w: ['M18 62L32 110L50 72L68 110L82 62'],
    x: ['M28 62L72 110', 'M72 62L28 110'],
    y: ['M28 62L50 106', 'M72 62L44 128C40 138 32 140 26 136'],
    z: ['M28 62L72 62L28 110L72 110']
  };
  // Turn a path of M/L/C/S commands into points about 2.5 units apart
  function sample(d) {
    const tok = d.match(/[MLCS]|-?\d+(\.\d+)?/g); let i = 0, cmd = '', x = 0, y = 0, cx2 = 0, cy2 = 0; const pts = [];
    const num = () => parseFloat(tok[i++]);
    const push = (px, py) => { const last = pts[pts.length - 1]; if (!last || Math.hypot(px - last[0], py - last[1]) >= 2.5) pts.push([px, py]); };
    const cubic = (x1, y1, x2, y2, x3, y3) => { for (let t = 0.02; t <= 1.0001; t += 0.02) { const u = 1 - t; push(u * u * u * x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3, u * u * u * y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3); } cx2 = x2; cy2 = y2; x = x3; y = y3; };
    while (i < tok.length) {
      if (/[MLCS]/.test(tok[i])) cmd = tok[i++];
      if (cmd === 'M') { x = num(); y = num(); pts.push([x, y]); cx2 = x; cy2 = y; cmd = 'L'; }
      else if (cmd === 'L') { const nx = num(), ny = num(), len = Math.hypot(nx - x, ny - y), n = Math.max(1, Math.round(len / 2.5)); for (let k = 1; k <= n; k++) push(x + (nx - x) * k / n, y + (ny - y) * k / n); x = nx; y = ny; cx2 = x; cy2 = y; }
      else if (cmd === 'C') cubic(num(), num(), num(), num(), num(), num());
      else if (cmd === 'S') { const x1 = 2 * x - cx2, y1 = 2 * y - cy2; cubic(x1, y1, num(), num(), num(), num()); }
    }
    return pts;
  }
  // Strokes for a whole number (e.g. 13 = two digits side by side)
  function strokes(n) {
    const digits = String(n).split(''), out = [];
    digits.forEach((dg, k) => D[dg].forEach(d => out.push({ d, dx: k * 110, pts: sample(d).map(([px, py]) => [px + k * 110, py]) })));
    return { strokes: out, width: digits.length * 110 - 10 };
  }
  return { strokes, sample, D };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = TRACE;
