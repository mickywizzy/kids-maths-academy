# Reception Maths Academy

Voice-guided maths games for children aged 3 to 7. *Little Steps Today, Big Achievements Tomorrow.*

## What's inside

- **Phonics section** (switch at the top of the menu): Letter recognition, Phonics (letter sounds) and Blending with sound buttons, in a British voice and a school-style reading font. Sentence reading and comprehension come in later versions.
- **Days of the week** (third menu tab): today card, weekly calendar, listen & say, spelling, missing letters, build the word, put in order, weekday or weekend, yesterday & tomorrow, a chant and a song, 5 levels with badges and a mastery certificate.
- **Car brands** (fourth menu tab): 44 brands by country with flags, learning cards with pronunciation guides and slow audio, guess the car, match the badge, listen & find, country challenge, achievements.
- **11 maths games:** Counting, Numbers, Adding, Taking away, Number bonds, Shapes, Patterns, More or fewer, Write numbers, UK money and Ghana money, plus a 10-question **Daily challenge** (core number skills).
- **Write numbers:** the owl shows how to write each number (start dot and arrow), then the child traces it with a finger. A real trace is needed; scribbles don't count. Level 1: 1 to 5, level 2: 0 to 9, level 3: 10 to 20.
- **Two separate money games:** *UK money* (pence and pounds) and *Ghana money* (pesewas and cedis). Find the coin or note, count money, which is worth more, totals, and giving change at level 3. Coins and notes are simplified play-money drawings with the real colours, shapes and relative sizes. Parents can hide either game.
- **Sticker book:** every 10 stars unlocks a new sticker (24 to collect).
- **Clear recorded voice:** every question, number and bit of praise is a pre-recorded neural-voice clip (`audio/`). It sounds the same on every phone, works offline, and reads each question aloud, so children who can't read yet can still play. If the clips can't load, the app falls back to the device's own voice.
- **Made for small hands:** big buttons, picture answers, tap-to-count objects (each tap says the number), and gentle second chances. After two misses, the owl shows the answer and counts it out together.
- **Adapts to each child:** each player picks an animal and an age (3–7). Each game has 3 levels and moves up or down on its own:
  - Level 1 (ages 3–4): numbers to 5, pictures, 3 choices.
  - Level 2 (age 5): numbers to 10, pictures plus number sentences, 4 choices.
  - Level 3 (ages 6–7): numbers to 20, written sums, counting in 2s/5s/10s, sides of shapes.
- **Song time** for breaks: 8 public-domain sing-alongs (Happy Birthday with the child's name, Jingle Bells, We Wish You a Merry Christmas, Twinkle Twinkle, Old MacDonald, Row Row Row Your Boat, Mary Had a Little Lamb, London Bridge). A built-in band plays (music box, bass, soft chords, shaker) while the words light up karaoke-style and the owl dances in a themed scene. It's on the menu any time, and the owl suggests a song break after every third game.
- **Grown-ups area** (behind a times-table question): a 14-day progress chart, minutes played, "practise next" and "doing well" lists for each child, settings (voice, auto-read, sound effects, which money games to show), a **play-time limit** (the owl suggests a song break halfway, then a rest screen only a grown-up can unlock), age changes, reset and delete.
- **Private:** no accounts, no adverts, no tracking. Progress stays on the device (`localStorage`).
- **Installable and offline:** it's a Progressive Web App (PWA), so it can be added to a home screen and works without internet.

## Put it on GitHub Pages

1. Create a repository (for example `kids-maths-academy`) and upload **everything in this folder** (keep the folder structure).
2. In the repository: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, choose `main` and `/ (root)`, then **Save**.
3. After a minute the app is live at `https://<your-username>.github.io/kids-maths-academy/`.

## Install on the children's phones and tablets

Open the GitHub Pages link once while online, then:

- **Android (Chrome):** menu ⋮ → **Install app** (or **Add to Home screen**).
- **iPhone / iPad (Safari):** Share → **Add to Home Screen**.

It then opens full screen like a normal app and works offline.

**Later, for the app stores:** paste the GitHub Pages link into [PWABuilder](https://www.pwabuilder.com) to generate an Android package for Google Play (and an iOS project), or wrap the folder with [Capacitor](https://capacitorjs.com). No code changes are needed.

## Versions

The app uses **MAJOR.MINOR.PATCH** version numbers (now **2.6.0**). MAJOR is a big rebuild, MINOR adds games or features, PATCH is fixes only. The version shows on the start screen and in the grown-ups area. Every release is listed in `CHANGELOG.md`.

To release a new version: `node tools/set_version.js 2.2.1`, then add a section to `CHANGELOG.md`.

## Making changes

| Task | How |
|---|---|
| Change or add spoken phrases | Edit `CLIPS` in `tools/build_voice.py`, then run it (see the top of that file). It rewrites `audio/*.mp3` and `js/clips.js`. Add `--british` to rebuild every Phonics and Days clip with the British voice settings. |
| After changing **any** file | Run `node tools/build_sw.js` so installed copies download the update. |
| Add or change a song | Edit `js/songs.js`: each note is `syllable/NOTE/beats` (see the comment at the top). Only use public-domain songs. Then run `node tests/songs.test.js`. |
| Check the questions | `node tests/questions.test.js` (generates 99,000 questions and checks each, plus every voice clip). |
| Full browser tests | Start `python3 -m http.server 8765` in this folder, then `node tests/e2e.js`, `node tests/songs.e2e.js` and `node tests/features.e2e.js` and `node tests/phonics.e2e.js` and `node tests/days.e2e.js` and `node tests/cars.e2e.js` (need Playwright); `node tests/days.test.js` and `node tests/cars.test.js` check the Days and Cars logic. |
| App icons | `node tools/make_icons.js` (needs Playwright). |

## Files

```
index.html            page structure
styles.css            look and layout
js/version.js         app version number (set with tools/set_version.js)
js/app.js             screens, game flow, progress, grown-ups area
js/questions.js       question generator for every game and level
js/songs.js           Song time: song notes and words, and the synthesised band
js/trace.js           Write numbers and letters: stroke paths for 0 to 9 and a to z
js/pictures.js        word pictures for Phonics and Days
js/days.js            Days of the week: day data, dates and questions
js/cars.js            Car brands: brands, countries and questions
js/carart.js          Car brands: car illustrations and national flags
js/voice.js           voice clip player, device-voice fallback, sound effects, confetti
js/art.js             all illustrations (owl, animals, objects, shapes) as SVG
js/clips.js           spoken text for each clip (generated)
audio/                510 voice clips (MP3, about 4.7 MB in total)
sw.js                 offline cache (generated)
manifest.webmanifest  install settings
icons/, fonts/        app icons; Fredoka and Andika fonts (SIL Open Font Licence, see fonts/OFL.txt and fonts/OFL-Andika.txt)
tools/, tests/        build scripts and tests (not needed by the app itself)
```

## Credits

- Voice: generated with the open-source [Kokoro-82M](https://github.com/hexgrad/kokoro) text-to-speech model (Apache 2.0): voice "Heart" for maths, British voice "Emma" for Phonics.
- Reading font: [Andika](https://software.sil.org/andika/) by SIL International, SIL Open Font Licence 1.1.
- Font: [Fredoka](https://fonts.google.com/specimen/Fredoka), SIL Open Font Licence 1.1.
- Illustrations: original artwork drawn in code for this app.
