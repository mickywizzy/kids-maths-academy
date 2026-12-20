// Run: node tests/songs.test.js — checks every song's timing, notes, chords and voice clips.
const fs = require('fs'), path = require('path');
const S = require('../js/songs.js');
let fails = 0; const fail = m => { fails++; console.log('FAIL', m); };
for (const song of S.LIST) {
  const b = S.build(song, 'Ama');
  const pick = song.pickup || 0;
  if (Math.abs((b.verseLen - pick) % song.bar) > 1e-9 && Math.abs(b.verseLen % song.bar) > 1e-9) fail(`${song.id}: verse length ${b.verseLen} does not fit bars of ${song.bar}`);
  if (b.notes.some(n => !(n.d > 0))) fail(`${song.id}: bad duration`);
  const lo = Math.min(...b.notes.map(n => n.midi)), hi = Math.max(...b.notes.map(n => n.midi));
  if (lo < 55 || hi > 91) fail(`${song.id}: melody range ${lo}-${hi} outside G3-G6`);
  const ch = song.chords.map(c => c[0]);
  if (ch.some((t, i) => i && t <= ch[i - 1]) || ch[ch.length - 1] >= b.verseLen) fail(`${song.id}: chords out of order or past the end`);
  if (song.id === 'birthday' && !b.lines[2].notes.some(n => n.syl.startsWith('Ama'))) fail('birthday name not inserted');
  for (const id of ['sing_' + song.id]) if (!fs.existsSync(path.join(__dirname, '../audio', id + '.mp3'))) fail('missing clip ' + id);
  // every bar line should fall on a note start or inside a held note (no note crosses into a bar it does not start)
  console.log(`${song.title.padEnd(32)} ${b.lines.length} lines, ${b.notes.length} notes, ${(b.total * 60 / song.bpm).toFixed(0)}s`);
}
for (const id of ['songs_menu', 'song_break', 'song_done']) if (!fs.existsSync(path.join(__dirname, '../audio', id + '.mp3'))) fail('missing clip ' + id);
console.log(fails ? fails + ' failures' : 'OK: all songs valid');
process.exit(fails ? 1 : 0);
