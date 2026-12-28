/* Car brands: data and question generator (pure, Node-testable).
   Pictures are original illustrations (js/carart.js) and a plain name badge: no real logos or photos,
   because logos are trademarks and kids' app stores refuse them without permission. */
(function (root) {
  const rand = n => Math.floor(Math.random() * n);
  const pick = a => a[rand(a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1);[a[i], a[j]] = [a[j], a[i]]; } return a; };

  const COUNTRIES = [
    { id: 'germany', name: 'Germany' }, { id: 'japan', name: 'Japan' }, { id: 'usa', name: 'United States' }, { id: 'uk', name: 'United Kingdom' },
    { id: 'italy', name: 'Italy' }, { id: 'france', name: 'France' }, { id: 'sweden', name: 'Sweden' }, { id: 'korea', name: 'South Korea' },
    { id: 'other', name: 'Other countries' }];
  const FLAG_NAMES = { germany: 'Germany', japan: 'Japan', usa: 'United States', uk: 'United Kingdom', italy: 'Italy', france: 'France', sweden: 'Sweden',
    korea: 'South Korea', china: 'China', czech: 'Czech Republic', spain: 'Spain', india: 'India', ghana: 'Ghana' };
  // id, name, flag (country), group (menu section), child-friendly pronunciation guide, car style: [body type, body colour, roof/accent colour]
  const B = (id, name, flag, say, style, group) => ({ id, name, flag, group: group || flag, say, style });
  const BRANDS = [
    B('bmw', 'BMW', 'germany', 'B - M - W', ['sedan', '#2a6fdb', '#1b4fa8']),
    B('mercedes', 'Mercedes-Benz', 'germany', 'mer-SAY-deez benz', ['luxury', '#c9ced6', '#8a929e']),
    B('audi', 'Audi', 'germany', 'OW-dee', ['sedan', '#5b6573', '#3a424d']),
    B('volkswagen', 'Volkswagen', 'germany', 'VOLKS-wah-gen', ['hatch', '#1f9dd9', '#1477a8']),
    B('porsche', 'Porsche', 'germany', 'POR-shuh', ['sports', '#e8e2d0', '#b9b29c']),
    B('toyota', 'Toyota', 'japan', 'toy-OH-tuh', ['suv', '#f4f6f8', '#c9d0d8']),
    B('honda', 'Honda', 'japan', 'HON-duh', ['hatch', '#d6283a', '#a81d2c']),
    B('nissan', 'Nissan', 'japan', 'NISS-un', ['suv', '#7b8794', '#55606c']),
    B('mazda', 'Mazda', 'japan', 'MAZ-duh', ['roadster', '#b3152c', '#7d0f1f']),
    B('mitsubishi', 'Mitsubishi', 'japan', 'mit-soo-BISH-ee', ['pickup', '#e0e3e7', '#9aa3ad']),
    B('suzuki', 'Suzuki', 'japan', 'soo-ZOO-kee', ['mini', '#ffd23f', '#e0ad00']),
    B('lexus', 'Lexus', 'japan', 'LEK-suss', ['luxury', '#2b2f36', '#11141a']),
    B('ford', 'Ford', 'usa', 'FORD', ['pickup', '#1f4fa0', '#173a75']),
    B('chevrolet', 'Chevrolet', 'usa', 'SHEV-ruh-lay', ['muscle', '#ffc928', '#2b2b3a']),
    B('tesla', 'Tesla', 'usa', 'TESS-luh', ['ev', '#ffffff', '#2b2f36']),
    B('jeep', 'Jeep', 'usa', 'JEEP', ['offroad', '#4f7a3a', '#2f4d22']),
    B('cadillac', 'Cadillac', 'usa', 'CAD-ih-lak', ['luxury', '#7a1630', '#4d0d1e']),
    B('dodge', 'Dodge', 'usa', 'DODJ', ['muscle', '#ff6a1a', '#2b2b3a']),
    B('bentley', 'Bentley', 'uk', 'BENT-lee', ['luxury', '#1f5a3d', '#123825']),
    B('rollsroyce', 'Rolls-Royce', 'uk', 'ROLLZ ROYCE', ['grand', '#1b1d22', '#c9ced6']),
    B('jaguar', 'Jaguar', 'uk', 'JAG-yoo-uh', ['sports', '#2f6b3a', '#1d4424']),
    B('landrover', 'Land Rover', 'uk', 'LAND ROH-vuh', ['offroad', '#b5a47a', '#7d6f4c']),
    B('astonmartin', 'Aston Martin', 'uk', 'ASS-tun MAR-tin', ['sports', '#9aa6b2', '#6b7682']),
    B('mini', 'MINI', 'uk', 'MIN-ee', ['mini', '#d6283a', '#ffffff']),
    B('ferrari', 'Ferrari', 'italy', 'fuh-RAH-ree', ['supercar', '#e3141c', '#a50d13']),
    B('lamborghini', 'Lamborghini', 'italy', 'lam-bor-GEE-nee', ['wedge', '#ffd000', '#2b2b3a']),
    B('maserati', 'Maserati', 'italy', 'maz-uh-RAH-tee', ['luxury', '#1d3d73', '#13284d']),
    B('fiat', 'Fiat', 'italy', 'FEE-at', ['bubble', '#bfe3e0', '#ffffff']),
    B('alfaromeo', 'Alfa Romeo', 'italy', 'AL-fuh roh-MAY-oh', ['sports', '#9c1b25', '#6b1219']),
    B('peugeot', 'Peugeot', 'france', 'PUR-zhoh', ['hatch', '#2b3f73', '#1c2a4d']),
    B('renault', 'Renault', 'france', 'REN-oh', ['hatch', '#ffcd00', '#d9ad00']),
    B('citroen', 'Citroën', 'france', 'SIT-roh-en', ['bubble', '#e8743b', '#ffffff']),
    B('bugatti', 'Bugatti', 'france', 'boo-GAT-ee', ['hyper', '#1f4fd8', '#0f2a73']),
    B('volvo', 'Volvo', 'sweden', 'VOL-voh', ['estate', '#3b5a7a', '#26394d']),
    B('polestar', 'Polestar', 'sweden', 'POLE-star', ['ev', '#d9dde2', '#2b2f36']),
    B('koenigsegg', 'Koenigsegg', 'sweden', 'KUR-nig-segg', ['hyper', '#ff8a1e', '#2b2b3a']),
    B('hyundai', 'Hyundai', 'korea', 'high-UN-day', ['suv', '#1d5fa8', '#13427a']),
    B('kia', 'Kia', 'korea', 'KEE-uh', ['suv', '#a9b2bc', '#6f7a86']),
    B('genesis', 'Genesis', 'korea', 'JEN-uh-sis', ['luxury', '#5a3d2b', '#3a271b']),
    B('skoda', 'Škoda', 'czech', 'SHKOH-duh', ['estate', '#2f8f4e', '#1f6235'], 'other'),
    B('seat', 'SEAT', 'spain', 'SAY-at', ['hatch', '#e8434a', '#b8323a'], 'other'),
    B('byd', 'BYD', 'china', 'B - Y - D', ['ev', '#3cc4b0', '#2b2f36'], 'other'),
    B('tata', 'Tata', 'india', 'TAH-tah', ['mini', '#2fa8ff', '#1f7fc4'], 'other'),
    B('kantanka', 'Kantanka', 'ghana', 'kan-TANG-kuh', ['suv', '#ce1126', '#8a0b19'], 'other')
  ];
  const byId = id => BRANDS.find(b => b.id === id);
  const clip = b => 'cb_' + b.id;
  const nameOpt = b => ({ kind: 'cword', value: b.id, label: b.name });
  // Distractors that look different (other body type) so a picture question is always fair
  function others(b, n, sameLookOK = false) {
    const out = [], seen = new Set([b.style[0]]);
    for (const x of shuffle(BRANDS)) {
      if (out.length >= n) break;
      if (x === b || (!sameLookOK && seen.has(x.style[0]))) continue;
      seen.add(x.style[0]); out.push(x);
    }
    return out;
  }

  const T = {
    guess() {
      const b = pick(BRANDS);
      return { prompt: 'Which car is this?', say: ['c_guess_car'], visual: { type: 'car', brand: b.id, badge: false },
        options: shuffle([b, ...others(b, 2)]).map(nameOpt), answer: b.id, reveal: ['reveal_this', clip(b)] };
    },
    badge() {
      const b = pick(BRANDS);
      return { prompt: 'Look at the badge. Which name matches it?', say: ['c_match'], visual: { type: 'car', brand: b.id, badge: true },
        options: shuffle([b, ...others(b, 3, true)]).map(nameOpt), answer: b.id, reveal: ['reveal_this', clip(b)] };
    },
    listen() {
      const b = pick(BRANDS);
      return { prompt: `Can you find the ${b.name} car?`, say: [{ id: 'c_find', gap: 0.2 }, { id: clip(b), gap: 0.15 }, 'c_car'], visual: { type: 'listen' },
        options: shuffle([b, ...others(b, 2)]).map(x => ({ kind: 'car', value: x.id, label: x.name })), answer: b.id, reveal: ['reveal_this', clip(b)] };
    },
    country() {
      const b = pick(BRANDS);
      const wrong = shuffle(Object.keys(FLAG_NAMES).filter(f => f !== b.flag)).slice(0, 2);
      return { prompt: `Where does ${b.name} come from?`, say: [{ id: clip(b), gap: 0.4 }, 'c_country_q'], visual: { type: 'car', brand: b.id, badge: true },
        options: shuffle([b.flag, ...wrong]).map(f => ({ kind: 'flag', value: f, label: FLAG_NAMES[f] })), answer: b.flag,
        reveal: ['reveal_this', clip(b), 'c_comes_from', 'cc_' + b.flag] };
    }
  };
  const GAMES = { guess: 'guess', badge: 'badge', listen: 'listen', country: 'country', mix: null };
  function plan(game) {
    if (game === 'mix') return shuffle(['guess', 'badge', 'listen', 'country', 'guess', 'listen', 'country', 'badge']).slice(0, 8).map(t => [t]);
    return Array.from({ length: 6 }, () => [game]);
  }
  function make(step) { const q = T[step[0]](); q.topic = 'cars'; q.stage = 1; q.kind = step[0]; q.brand = q.visual.brand || q.answer; return q; }

  const ACHIEVEMENTS = [
    { id: 'first', name: 'First drive', test: p => p.rounds >= 1 },
    { id: 'listener', name: 'Super listener', test: p => p.heard.length >= BRANDS.length },
    { id: 'explorer', name: 'World explorer', test: p => p.countries.length >= COUNTRIES.length },
    { id: 'spotter', name: 'Car spotter', test: p => p.correct >= 25 },
    { id: 'traveller', name: 'Flag expert', test: p => (p.best.country || 0) >= 3 },
    { id: 'champion', name: 'Car champion', test: p => p.known.length >= BRANDS.length }
  ];

  const api = { BRANDS, COUNTRIES, FLAG_NAMES, byId, clip, plan, make, T, ACHIEVEMENTS, GAMES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CARSQ = api;
})(typeof window !== 'undefined' ? window : globalThis);
