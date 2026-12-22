/* Song time: public-domain children's songs, played by a small synthesised band (music box melody,
   bass, soft chords, shaker) with karaoke-style words.
   Each note is written "syllable/NOTE/beats". A syllable ending in "-" joins the next one ("=" joins with a visible dash); "~" holds the
   previous word; {name} is the birthday child's name. Chords are [beat, chord] for one verse. */
const SONGS = (() => {
  const farm = (animal, sound) => [
    'Old/G4/1 Mac-/G4/1 Don-/G4/1 ald/D4/1 had/E4/1 a/E4/1 farm,/D4/2',
    'E=/B4/1 I=/B4/1 E=/A4/1 I=/A4/1 O!/G4/3',
    `And/D4/1 on/G4/1 his/G4/1 farm/G4/1 he/D4/1 had/E4/1 a/E4/1 ${animal},/D4/2`,
    'E=/B4/1 I=/B4/1 E=/A4/1 I=/A4/1 O!/G4/3',
    `With/D4/.5 a/D4/.5 ${sound}/G4/1 ${sound}/G4/1 here,/G4/1 and/D4/.5 a/D4/.5 ${sound}/G4/1 ${sound}/G4/1 there,/G4/2`,
    `Here/G4/.5 a/G4/.5 ${sound},/G4/1 there/G4/.5 a/G4/.5 ${sound},/G4/1 ev-/G4/.5 ery-/G4/.5 where/G4/.5 a/G4/.5 ${sound}/G4/1 ${sound}!/G4/1`,
    'Old/G4/1 Mac-/G4/1 Don-/G4/1 ald/D4/1 had/E4/1 a/E4/1 farm,/D4/2',
    'E=/B4/1 I=/B4/1 E=/A4/1 I=/A4/1 O!/G4/4'];
  const birthday = [
    'Hap-/G4/.75 py/G4/.25 birth-/A4/1 day/G4/1 to/C5/1 you,/B4/2',
    'Hap-/G4/.75 py/G4/.25 birth-/A4/1 day/G4/1 to/D5/1 you,/C5/2',
    'Hap-/G4/.75 py/G4/.25 birth-/G5/1 day/E5/1 dear/C5/1 {name},/B4/1 ~/A4/1',
    'Hap-/F5/.75 py/F5/.25 birth-/E5/1 day/C5/1 to/D5/1 you!/C5/3'];
  const twinkle = [
    'Twin-/C4/1 kle,/C4/1 twin-/G4/1 kle,/G4/1 lit-/A4/1 tle/A4/1 star,/G4/2',
    'How/F4/1 I/F4/1 won-/E4/1 der/E4/1 what/D4/1 you/D4/1 are!/C4/2',
    'Up/G4/1 a-/G4/1 bove/F4/1 the/F4/1 world/E4/1 so/E4/1 high,/D4/2',
    'Like/G4/1 a/G4/1 dia-/F4/1 mond/F4/1 in/E4/1 the/E4/1 sky./D4/2',
    'Twin-/C4/1 kle,/C4/1 twin-/G4/1 kle,/G4/1 lit-/A4/1 tle/A4/1 star,/G4/2',
    'How/F4/1 I/F4/1 won-/E4/1 der/E4/1 what/D4/1 you/D4/1 are!/C4/2'];
  const jingle = [
    'Jin-/E5/1 gle/E5/1 bells,/E5/2 jin-/E5/1 gle/E5/1 bells,/E5/2',
    'jin-/E5/1 gle/G5/1 all/C5/1.5 the/D5/.5 way!/E5/4',
    'Oh/F5/1 what/F5/1 fun/F5/1.5 it/F5/.5 is/F5/1 to/E5/1 ride/E5/1 in/E5/.5 a/E5/.5',
    'one-/E5/1 horse/D5/1 o-/D5/1 pen/E5/1 sleigh,/D5/2 hey!/G5/2',
    'Jin-/E5/1 gle/E5/1 bells,/E5/2 jin-/E5/1 gle/E5/1 bells,/E5/2',
    'jin-/E5/1 gle/G5/1 all/C5/1.5 the/D5/.5 way!/E5/4',
    'Oh/F5/1 what/F5/1 fun/F5/1.5 it/F5/.5 is/F5/1 to/E5/1 ride/E5/1 in/E5/.5 a/E5/.5',
    'one-/G5/1 horse/G5/1 o-/F5/1 pen/D5/1 sleigh!/C5/4'];
  const wewish = [
    'We/D4/1 wish/G4/1 you/G4/.5 a/A4/.5 mer-/G4/.5 ry/F#4/.5 Christ-/E4/1 mas,/E4/1',
    'we/E4/1 wish/A4/1 you/A4/.5 a/B4/.5 mer-/A4/.5 ry/G4/.5 Christ-/F#4/1 mas,/D4/1',
    'we/D4/1 wish/B4/1 you/B4/.5 a/C5/.5 mer-/B4/.5 ry/A4/.5 Christ-/G4/1 mas/E4/1',
    'and/D4/.5 a/D4/.5 hap-/E4/1 py/A4/1 new/F#4/1 year!/G4/3'];
  const rowboat = [
    'Row,/C4/1.5 row,/C4/1.5 row/C4/1 your/D4/.5 boat/E4/1.5',
    'gent-/E4/1 ly/D4/.5 down/E4/1 the/F4/.5 stream./G4/3',
    'Mer-/C5/.5 ri-/C5/.5 ly,/C5/.5 mer-/G4/.5 ri-/G4/.5 ly,/G4/.5 mer-/E4/.5 ri-/E4/.5 ly,/E4/.5 mer-/C4/.5 ri-/C4/.5 ly,/C4/.5',
    'life/G4/1 is/F4/.5 but/E4/1 a/D4/.5 dream./C4/3'];
  const mary = (a, b) => [
    `${a}/E4/1 ry/D4/1 had/C4/1 a/D4/1 lit-/E4/1 tle/E4/1 lamb,/E4/2`,
    'lit-/D4/1 tle/D4/1 lamb,/D4/2 lit-/E4/1 tle/G4/1 lamb./G4/2',
    `${a}/E4/1 ry/D4/1 had/C4/1 a/D4/1 lit-/E4/1 tle/E4/1 lamb,/E4/1 its/E4/1`,
    'fleece/D4/1 was/D4/1 white/E4/1 as/D4/1 snow./C4/4'];
  const mary2 = [
    'Ev-/E4/1 ery-/D4/1 where/C4/1 that/D4/1 Ma-/E4/1 ry/E4/1 went,/E4/2',
    'Ma-/D4/1 ry/D4/1 went,/D4/2 Ma-/E4/1 ry/G4/1 went,/G4/2',
    'ev-/E4/1 ery-/D4/1 where/C4/1 that/D4/1 Ma-/E4/1 ry/E4/1 went,/E4/1 the/E4/1',
    'lamb/D4/1 was/D4/1 sure/E4/1 to/D4/1 go./C4/4'];
  const london = (w1, w2, w3, w4) => [
    `${w1}/G4/1.5 ${w2}/A4/.5 ${w3}/G4/1 ${w4}/F4/1 fall-/E4/1 ing/F4/1 down,/G4/2`,
    'fall-/D4/1 ing/E4/1 down,/F4/2 fall-/E4/1 ing/F4/1 down,/G4/2',
    `${w1}/G4/1.5 ${w2}/A4/.5 ${w3}/G4/1 ${w4}/F4/1 fall-/E4/1 ing/F4/1 down,/G4/2`,
    'my/D4/2 fair/G4/2 la-/E4/1 dy!/C4/3'];
  const london2 = [
    'Build/G4/1.5 it/A4/.5 up/G4/1 with/F4/1 wood/E4/1 and/F4/1 clay,/G4/2',
    'wood/D4/1 and/E4/1 clay,/F4/2 wood/E4/1 and/F4/1 clay,/G4/2',
    'build/G4/1.5 it/A4/.5 up/G4/1 with/F4/1 wood/E4/1 and/F4/1 clay,/G4/2',
    'my/D4/2 fair/G4/2 la-/E4/1 dy!/C4/3'];

  // An original chant written for this app: the seven days in order, in four lines
  const days = [
    'Mon-/C4/1 day,/E4/1 Tues-/G4/1 day,/E4/1 Wednes-/F4/1 day/A4/1 too,/G4/2',
    'Thurs-/F4/1 day,/F4/1 Fri-/E4/1 day,/E4/1 school/D4/1 is/D4/1 through!/C4/2',
    'Sat-/G4/.5 ur-/G4/.5 day,/G4/1 Sun-/E4/1 day,/E4/1 play/F4/1 all/F4/1 day,/E4/2',
    'Sev-/D4/.5 en/D4/.5 days,/E4/1 then/F4/1 start/E4/.5 a-/D4/.5 gain,/C4/1 hoo-/G4/1 ray!/C5/2'];

  const LIST = [
    { id: 'birthday', title: 'Happy Birthday', group: 'Birthday', icon: 'cake', theme: 'party', bpm: 104, bar: 3, pickup: 1,
      verses: [birthday, birthday], chords: [[0, 'C'], [4, 'G'], [10, 'C'], [16, 'F'], [19, 'C'], [21, 'G'], [22, 'C']] },
    { id: 'jingle', title: 'Jingle Bells', group: 'Christmas', icon: 'tree', theme: 'xmas', bpm: 132, bar: 4,
      verses: [jingle], chords: [[0, 'C'], [16, 'F'], [20, 'C'], [24, 'D'], [28, 'G'], [32, 'C'], [48, 'F'], [52, 'C'], [56, 'G'], [60, 'C']] },
    { id: 'wewish', title: 'We Wish You a Merry Christmas', group: 'Christmas', icon: 'snow', theme: 'xmas', bpm: 126, bar: 3, pickup: 1, transpose: 12,
      verses: [wewish, wewish], chords: [[0, 'G'], [4, 'C'], [7, 'A'], [10, 'D'], [13, 'Em'], [16, 'C'], [19, 'D'], [22, 'G']] },
    { id: 'twinkle', title: 'Twinkle, Twinkle, Little Star', group: 'Fun songs', icon: 'star', theme: 'night', bpm: 100, bar: 4, transpose: 12,
      verses: [twinkle], chords: [[0, 'C'], [4, 'F'], [6, 'C'], [8, 'F'], [10, 'C'], [12, 'G'], [14, 'C'], [16, 'C'], [18, 'F'], [20, 'C'], [22, 'G'],
        [24, 'C'], [26, 'F'], [28, 'C'], [30, 'G'], [32, 'C'], [36, 'F'], [38, 'C'], [40, 'F'], [42, 'C'], [44, 'G'], [46, 'C']] },
    { id: 'macdonald', title: 'Old MacDonald', group: 'Fun songs', icon: 'cow', theme: 'farm', bpm: 132, bar: 4, transpose: 12,
      verses: [farm('cow', 'moo'), farm('duck', 'quack'), farm('sheep', 'baa')], props: ['cow', 'duck', 'sheep'],
      chords: [[0, 'G'], [4, 'C'], [6, 'G'], [8, 'D'], [12, 'G'], [16, 'G'], [20, 'C'], [22, 'G'], [24, 'D'], [28, 'G'], [48, 'G'], [52, 'C'], [54, 'G'], [56, 'D'], [60, 'G']] },
    { id: 'rowboat', title: 'Row, Row, Row Your Boat', group: 'Fun songs', icon: 'boat', theme: 'water', bpm: 100, bar: 3, pulse: 1.5, transpose: 12,
      verses: [rowboat, rowboat], chords: [[0, 'C'], [18, 'G'], [21, 'C']] },
    { id: 'mary', title: 'Mary Had a Little Lamb', group: 'Fun songs', icon: 'sheep', theme: 'meadow', bpm: 112, bar: 4, transpose: 12,
      verses: [mary('Ma-'), mary2], chords: [[0, 'C'], [8, 'G'], [12, 'C'], [24, 'G'], [28, 'C']] },
    { id: 'days', title: 'Days of the Week', group: 'Learning songs', icon: 'note', theme: 'meadow', bpm: 108, bar: 4, transpose: 12,
      verses: [days, days], chords: [[0, 'C'], [4, 'F'], [6, 'C'], [8, 'F'], [10, 'C'], [12, 'G'], [14, 'C'], [16, 'C'], [20, 'F'], [22, 'C'], [24, 'G'], [26, 'C'], [28, 'G'], [30, 'C']] },
    { id: 'london', title: 'London Bridge', group: 'Fun songs', icon: 'balloon', theme: 'party', bpm: 112, bar: 4, transpose: 12,
      verses: [london('Lon-', 'don', 'Bridge', 'is'), london2], chords: [[0, 'C'], [8, 'G'], [12, 'C'], [24, 'G'], [28, 'C']] }
  ];

  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function midi(n) { const m = /^([A-G])(#|b)?(\d)$/.exec(n); if (!m) throw new Error('bad note ' + n); return 12 * (+m[3] + 1) + SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); }
  const freq = m => 440 * Math.pow(2, (m - 69) / 12);
  function chordNotes(name) {
    const m = /^([A-G])(#|b)?(m)?/.exec(name), root = SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
    return { root, third: root + (m[3] ? 3 : 4), fifth: root + 7 };
  }

  /* Flatten a song into timed notes and lyric lines */
  function build(song, name) {
    const notes = [], lines = [];
    let t = 0, verseLen = 0;
    song.verses.forEach((verse, v) => {
      const start = t;
      verse.forEach(src => {
        const line = { verse: v, notes: [] };
        src.trim().split(/\s+/).forEach(tok => {
          const [syl, note, d] = tok.split('/');
          const n = { t, d: parseFloat(d), syl: syl.replace('{name}', name || 'friend'), line: lines.length, verse: v,
            midi: note === 'r' ? null : midi(note) + (song.transpose || 0) };
          notes.push(n); line.notes.push(n); t += n.d;
        });
        lines.push(line);
      });
      verseLen = t - start;
    });
    const chords = [];
    song.verses.forEach((_, v) => song.chords.forEach(([b, c]) => chords.push({ t: b + v * verseLen, c })));
    return { song, notes, lines, chords, total: t, verseLen };
  }

  /* The band: plays a built song on the shared AudioContext */
  function Player(getCtx) {
    let ctx, out, nodes = [], t0 = 0, spb = 0.5, cur = null, playing = false, endTimer = null, noise = null;
    function env(g, t, peak, decay) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + decay); }
    function osc(type, f, t, dur, peak, decay, dest = out) {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f;
      env(g, t, peak, decay); o.connect(g); g.connect(dest); o.start(t); o.stop(t + decay + 0.05); nodes.push(o);
    }
    function bell(m, t, beats) {               // music box / glockenspiel voice
      const f = freq(m), decay = Math.max(0.4, Math.min(1.5, beats * spb + 0.3));
      osc('sine', f, t, 0, 0.32, decay); osc('triangle', f, t, 0, 0.12, decay * 0.8); osc('sine', f * 2, t, 0, 0.07, decay * 0.4); osc('sine', f * 3.01, t, 0, 0.025, 0.2);
    }
    function shaker(t, accent) {
      if (!noise) { noise = ctx.createBuffer(1, ctx.sampleRate * 0.06, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length); }
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = noise; f.type = 'highpass'; f.frequency.value = 6500; g.gain.value = accent ? 0.09 : 0.05;
      s.connect(f); f.connect(g); g.connect(out); s.start(t); nodes.push(s);
    }
    function schedule(from) {
      const S = cur.song, bar = S.bar, pulse = S.pulse || 1, pick = S.pickup || 0;
      cur.notes.forEach(n => { if (n.t >= from - 0.001 && n.midi != null) bell(n.midi, t0 + n.t * spb, n.d); });
      // accompaniment: bass on each bar, soft chord on the other pulses
      for (let b = pick; b < cur.total - 0.001; b += pulse) {
        if (b < from - 0.001) continue;
        let ch = cur.chords[0]; for (const c of cur.chords) { if (c.t <= b + 0.001) ch = c; else break; }
        const { root, third, fifth } = chordNotes(ch.c), t = t0 + b * spb;
        const onBar = Math.abs(((b - pick) % bar)) < 0.001;
        if (onBar) { osc('triangle', freq(48 + root), t, 0, 0.3, Math.min(1.2, bar * spb)); osc('sine', freq(36 + root), t, 0, 0.18, Math.min(1.2, bar * spb)); }
        else [third, fifth, root + 12].forEach(k => osc('sine', freq(60 + k), t, 0, 0.045, 0.32));
        shaker(t, onBar);
      }
    }
    return {
      load(built) { this.stop(); cur = built; spb = 60 / built.song.bpm; },
      play(from = 0, onEnd) {
        ctx = getCtx(); if (!ctx || !cur) return;
        if (!out) { out = ctx.createGain(); out.gain.value = 0.55; out.connect(ctx.destination); }
        this.halt();
        t0 = ctx.currentTime + 0.12 - from * spb; playing = true;
        schedule(from);
        endTimer = setTimeout(() => { playing = false; onEnd && onEnd(); }, ((cur.total - from) * spb + 0.6) * 1000);
      },
      halt() { nodes.forEach(n => { try { n.stop(); } catch (e) {} }); nodes = []; clearTimeout(endTimer); playing = false; },
      pause() { const b = this.beat(); this.halt(); return b; },
      stop() { this.halt(); },
      beat() { return ctx && playing ? (ctx.currentTime - t0) / spb : -1; },
      get playing() { return playing; },
      get spb() { return spb; }
    };
  }

  return { LIST, build, Player, midi };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = SONGS;
