# Kids Maths Academy: notes for Claude

Voice-guided maths app for children aged 3 to 7 (shown in the app as "Reception Maths Academy"). Owner: mickywizzy, a parent in Ghana building it for their children.
Live at https://mickywizzy.github.io/kids-maths-academy/ (GitHub Pages, repository `mickywizzy/kids-maths-academy`, public, branch `main`, root folder).

## Current state
- Version **2.2.0** is live (verified 21 December 2026); **2.3.0** (Phonics steps 1 to 3) is built and waiting for the owner to upload. See `CHANGELOG.md`.
- Plain HTML, CSS and JavaScript with no build step and no frameworks. Classic `<script>` tags (not modules), so the scripts share globals.
- Installable PWA that works offline (`sw.js`, `manifest.webmanifest`). Progress is kept in `localStorage` under the key `reception-maths-v2`, so saved data must keep loading.

## Versioning (owner's request)
- MAJOR.MINOR.PATCH: MAJOR = rebuild or reset, MINOR = new games or features, PATCH = fixes only.
- Every change the owner asks for gets a version bump: run `node tools/set_version.js X.Y.Z` (updates `VERSION`, `js/version.js` and `sw.js`), add a `## X.Y.Z` section to `CHANGELOG.md`, commit, and tag `vX.Y.Z`.
- Name zips with the version, e.g. `kids-maths-academy-vX.Y.Z.zip`.

## How the owner deploys (important)
- The owner uploads files on github.com (Add file → Upload files). Cloud sessions have not been able to push: the GitHub link isn't active, and the GitHub connector can't create repos or push binary files.
- GitHub accepts **at most 100 files per upload**. Give an update as small zips: (1) changed app files, (2) new audio, split again if over 100. Build the lists with `git diff --name-only vOLD vNEW`.
- The owner likes to test locally first: give the full zip and `python3 -m http.server 8000`, never "double-click index.html" (the voice clips need a web server).
- After an upload, check the live site file-for-file against local copies with curl (mickywizzy.github.io is reachable from cloud sessions).

## Owner's preferences
- Keep the game name **"Taking away"**, not "Subtraction". It's the word young children know; the voice says "take away".
- Money games stay **separate**: "UK money" (pence/pounds) and "Ghana money" (pesewas/cedis). Coins and notes are simplified play-money drawings, never copies of real banknote designs.
- British English spelling in the app (maths, colour). Ghana context matters (cedis, local relevance).
- Songs must be public domain. They're instrumental karaoke: no singing voice can be generated.
- Plain, step-by-step instructions with screenshots-style guidance work best for GitHub tasks.

## Phonics plan (owner-approved, delivered in stages)
Six steps in this order, each a tile on the Phonics side of the menu:
1. Letter recognition (2.3.0)  2. Phonics, letter sounds (2.3.0)  3. Blending, sound buttons c + a + t = cat (2.3.0)
4. Word reading, 3- to 6-letter words (2.4.0)  5. Sentence reading, 2- and 3-word sentences up to "The cat sat on the mat." (2.5.0)
6. Reading comprehension: read, then answer "Where did the cat sit?" by tapping "On the mat." (2.5.0)
- Phonics uses the British voice `bf_emma` (`p_`, `ps_` sounds, `pl_` letter names, `pw_` words, `gb_` British copies of shared clips, switched on with `Voice.state.gb`).
- The 42 letter sounds use style "A" (held sounds stretched, stop sounds clipped with no "uh"), approved by the owner by ear. Sound symbols are in `SOUNDS` in `tools/build_voice.py`.
- School teaching order s a t p i n m d g o c k... Lowercase first. The Andika font is used for all reading text (single-storey a and g).
- Choices must never contain two letters with the same sound (c/k); the tests check this.
- A word with a picture needs a drawing in `js/pictures.js` (or a reused symbol) and a `pw_` clip.

## Voice
- 330 MP3 clips in `audio/`, made with the Kokoro-82M TTS model: voice `af_heart` (maths, speed 0.9) and `bf_emma` (Phonics) (`tools/build_voice.py`; model files come from the GitHub releases of thewh1teagle/kokoro-onnx). The script only creates missing clips unless given `--all`.
- `js/clips.js` (generated) maps clip id to text; it's also the device-voice fallback.
- Questions may only use numbers that have clips: 0 to 20, 25, 30, 35, 40, 45, 50, 60, 70, 80, 90, 100.
- Preload only a small core set of clips (decoding all of them would use too much phone memory); the rest load on demand from the offline cache.
- Claude can't hear audio. Ask the owner to listen on a phone after voice changes. (iPhone silent switch mutes the app.)

## Files
- `js/questions.js`: question generator per game and level (pure, Node-testable)
- `js/app.js`: screens, game flow, stickers, history, play-time limit, grown-ups area
- `js/art.js`: all SVG artwork (owl, animals, objects, shapes, coins, notes)
- `js/voice.js`: clip player (Web Audio), device-voice fallback, sound effects, confetti
- `js/songs.js`: songs (`syllable/NOTE/beats`) and the synthesised band
- `js/trace.js`: stroke paths for digits and lowercase letters (tracing)
- `js/pictures.js`: word pictures for Phonics
- `tools/`: `build_voice.py`, `build_sw.js` (run after changing any file), `set_version.js`, `make_icons.js`

## Tests (run before every release)
- `node tests/questions.test.js` and `node tests/songs.test.js`
- With `python3 -m http.server 8765` running: `node tests/e2e.js`, `node tests/songs.e2e.js`, `node tests/features.e2e.js`, `node tests/phonics.e2e.js` (Playwright; force clicks because of pulsing buttons)

## Ideas the owner may ask for later
- iOS / Android store apps via Capacitor (needs a Mac and the US$99/year Apple Developer account for iOS; US$25 one-time for Google Play). Native would let sound play with the silent switch on.
- British voice option (Kokoro `bf_emma`), local-language recordings (Twi, Ga, Ewe), more topics (time, measuring, odd/even, place value), counting songs, progress backup code.
