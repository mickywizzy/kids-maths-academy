/* Voice: plays the pre-recorded neural voice clips (audio/*.mp3) in sequence with Web Audio.
   Falls back to the device's own text-to-speech if the clips cannot be loaded. Also: sound effects + confetti. */
const Voice = (() => {
  let ctx = null, voiceGain = null, sfxGain = null, token = 0;
  let sources = [], timers = [], waiting = [], useClips = true, failures = 0;
  const buffers = new Map(), pending = new Map();
  const state = { voice: true, sfx: true, gb: false };   // gb: use the British versions of shared clips (phonics)

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { useClips = false; return null; }
      ctx = new AC();
      voiceGain = ctx.createGain(); voiceGain.gain.value = 1; voiceGain.connect(ctx.destination);
      sfxGain = ctx.createGain(); sfxGain.gain.value = 0.22; sfxGain.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  // Must be called from a tap: unlocks audio on iOS/Android
  function unlock() {
    const c = ensure(); if (!c) return;
    const s = c.createBufferSource(); s.buffer = c.createBuffer(1, 1, 22050); s.connect(c.destination); s.start(0);
    if ('speechSynthesis' in window) speechSynthesis.getVoices();
  }
  function decode(ab) { return new Promise((res, rej) => { const p = ctx.decodeAudioData(ab, res, rej); if (p && p.catch) p.catch(rej); }); }
  function load(id) {
    if (buffers.has(id)) return Promise.resolve(buffers.get(id));
    if (pending.has(id)) return pending.get(id);
    const p = fetch('audio/' + id + '.mp3').then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
      .then(decode).then(b => { buffers.set(id, b); pending.delete(id); return b; })
      .catch(e => { pending.delete(id); throw e; });
    pending.set(id, p); return p;
  }
  function preload(ids) {
    if (!ensure()) return;
    let chain = Promise.resolve();
    ids.forEach(id => { chain = chain.then(() => load(id).catch(() => {})); });
  }
  function stop() {
    token++;
    sources.forEach(s => { try { s.stop(); } catch (e) {} }); sources = [];
    timers.forEach(clearTimeout); timers = [];
    waiting.forEach(r => r(false)); waiting = [];
    if ('speechSynthesis' in window) speechSynthesis.cancel();
  }
  const timeout = ms => new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms));

  /* items: clip ids or {id, gap, onStart}. Resolves true when finished, false if interrupted. */
  async function say(list, opts = {}) {
    stop();
    const my = token;
    const items = list.filter(Boolean).map(x => (typeof x === 'string' ? { id: x } : { ...x })).map(it => { if (state.gb && typeof CLIPS !== 'undefined' && CLIPS['gb_' + it.id]) it.id = 'gb_' + it.id; return it; });
    if (!state.voice || !items.length) {          // voice off: still run the visual cues
      return new Promise(res => {
        waiting.push(res);
        items.forEach((it, i) => it.onStart && timers.push(setTimeout(() => my === token && it.onStart(), i * (it.gap ? 500 : 250))));
        timers.push(setTimeout(() => { if (my === token) { waiting = waiting.filter(r => r !== res); res(true); } }, items.length * 300 + 100));
      });
    }
    if (useClips && ensure()) {
      try {
        const bufs = await Promise.race([Promise.all(items.map(it => load(it.id))), timeout(6000)]);
        if (my !== token) return false;
        if (ctx.state !== 'running') await Promise.race([ctx.resume(), timeout(800)]).catch(() => {});
        let t = ctx.currentTime + 0.06;
        const rate = opts.rate || 1;
        items.forEach((it, i) => {
          const s = ctx.createBufferSource(); s.buffer = bufs[i]; s.playbackRate.value = rate; s.connect(voiceGain); s.start(t); sources.push(s);
          if (it.onStart) timers.push(setTimeout(() => my === token && it.onStart(), Math.max(0, (t - ctx.currentTime) * 1000)));
          t += bufs[i].duration / rate + (it.gap ?? (state.gb ? 0.3 : 0.14));   // longer natural pauses in Phonics and Days
        });
        failures = 0;
        return new Promise(res => {
          waiting.push(res);
          timers.push(setTimeout(() => { if (my === token) { waiting = waiting.filter(r => r !== res); res(true); } }, (t - ctx.currentTime) * 1000));
        });
      } catch (e) {
        if (my !== token) return false;
        if (++failures >= 2) useClips = false;
      }
    }
    return speakDevice(items, my);
  }

  // Device text-to-speech fallback: choose the clearest English voice available
  let bestVoice;
  function chooseVoice() {
    const vs = speechSynthesis.getVoices().filter(v => /^en[-_]/i.test(v.lang));
    if (!vs.length) return null;
    const score = v => (/natural|neural|enhanced|premium/i.test(v.name) ? 40 : 0) + (/en[-_]GB/i.test(v.lang) ? 12 : 0) +
      (/google uk english female|sonia|libby|serena|kate|martha|stephanie|samantha|karen|moira|female/i.test(v.name) ? 15 : 0) + (v.localService ? 3 : 0);
    return vs.sort((a, b) => score(b) - score(a))[0];
  }
  function speakDevice(items, my) {
    if (!('speechSynthesis' in window)) { items.forEach(it => it.onStart && it.onStart()); return Promise.resolve(true); }
    if (!bestVoice) bestVoice = chooseVoice();
    return new Promise(res => {
      waiting.push(res);
      let i = 0;
      const next = () => {
        if (my !== token) return;
        if (i >= items.length) { waiting = waiting.filter(r => r !== res); return res(true); }
        const it = items[i++];
        if (it.onStart) it.onStart();
        const u = new SpeechSynthesisUtterance((typeof CLIPS !== 'undefined' && CLIPS[it.id]) || '');
        if (bestVoice) u.voice = bestVoice;
        u.lang = bestVoice ? bestVoice.lang : 'en-GB'; u.rate = 0.82; u.pitch = 1.08;
        u.onend = u.onerror = () => timers.push(setTimeout(next, 120));
        speechSynthesis.speak(u);
      };
      next();
    });
  }
  if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = () => { bestVoice = chooseVoice(); };

  // Sound effects, synthesised (no files)
  function tone(freq, start, dur, type = 'sine', vol = 1, slideTo) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, start);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
    g.gain.setValueAtTime(0.0001, start); g.gain.exponentialRampToValueAtTime(vol, start + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    o.connect(g); g.connect(sfxGain); o.start(start); o.stop(start + dur + 0.05);
  }
  function sfx(name) {
    if (!state.sfx || !ensure()) return;
    const t = ctx.currentTime + 0.01;
    if (name === 'pop') tone(520, t, 0.12, 'sine', 0.9, 900);
    else if (name === 'tap') tone(700, t, 0.07, 'triangle', 0.5);
    else if (name === 'correct') { tone(784, t, 0.16, 'triangle'); tone(1047, t + 0.1, 0.18, 'triangle'); tone(1319, t + 0.2, 0.3, 'triangle'); }
    else if (name === 'wrong') tone(320, t, 0.28, 'sine', 0.7, 210);
    else if (name === 'fanfare') [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, t + i * 0.12, i === 5 ? 0.5 : 0.16, 'triangle'));
    else if (name === 'levelup') [659, 784, 988, 1319].forEach((f, i) => tone(f, t + i * 0.09, 0.2, 'sine'));
  }

  return { unlock, preload, say, stop, sfx, state, context: () => ensure(), get usingClips() { return useClips; } };
})();

/* Confetti on a full-screen canvas */
const Confetti = (() => {
  let cv, cx, parts = [], running = false;
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const COLS = ['#ff5a5f', '#2fa8ff', '#ffc928', '#3cc47c', '#8b5cf6', '#ff8a3d', '#ff6fb5'];
  function fit() { cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio; }
  function burst(x, y, n = 40, spread = 1) {
    if (reduce()) return;
    if (!cv) { cv = document.getElementById('confetti'); cx = cv.getContext('2d'); addEventListener('resize', fit); fit(); }
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = (4 + Math.random() * 7) * spread;
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6, r: Math.random() * 6.28, vr: (Math.random() - .5) * .4,
        w: 7 + Math.random() * 7, h: 4 + Math.random() * 5, c: COLS[i % COLS.length], life: 70 + Math.random() * 40, star: Math.random() < 0.25 });
    }
    if (!running) { running = true; requestAnimationFrame(step); }
  }
  function step() {
    const d = devicePixelRatio;
    cx.clearRect(0, 0, cv.width, cv.height);
    parts = parts.filter(p => p.life > 0 && p.y < innerHeight + 40);
    for (const p of parts) {
      p.vy += 0.32; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life--;
      cx.save(); cx.translate(p.x * d, p.y * d); cx.rotate(p.r); cx.globalAlpha = Math.min(1, p.life / 25); cx.fillStyle = p.c;
      if (p.star) { cx.beginPath(); for (let k = 0; k < 10; k++) { const rr = (k % 2 ? 3 : 7) * d, an = k * Math.PI / 5; cx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } cx.fill(); }
      else cx.fillRect(-p.w * d / 2, -p.h * d / 2, p.w * d, p.h * d);
      cx.restore();
    }
    if (parts.length) requestAnimationFrame(step); else { running = false; cx.clearRect(0, 0, cv.width, cv.height); }
  }
  return { burst };
})();
