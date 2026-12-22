"""Generates the app's voice clips with the Kokoro neural TTS model (run once at build time).
Usage: python build_voice.py <kokoro-v1.0.onnx> <voices-v1.0.bin> [--all]
Only missing clips are generated unless --all is given.
Writes audio/*.mp3 and js/clips.js (id -> text, also used for the device-voice fallback)."""
import sys, os, json, subprocess, tempfile
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

VOICE, SPEED, LANG = "af_heart", 0.9, "en-us"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

WORDS = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty".split()
CLIPS = {f"n{i}": w.capitalize() + "." for i, w in enumerate(WORDS)}
CLIPS["n4"] = "four."  # clearer onset than "Four." in recognition tests
CLIPS.update({"n25": "Twenty-five.", "n30": "Thirty.", "n35": "Thirty-five.", "n40": "Forty.", "n45": "Forty-five.",
              "n50": "Fifty.", "n60": "Sixty.", "n70": "Seventy.", "n80": "Eighty.", "n90": "Ninety.", "n100": "One hundred."})
OBJECTS = {"apple": "apples", "orange": "oranges", "star": "stars", "balloon": "balloons",
           "fish": "fish", "chick": "chicks", "flower": "flowers", "ball": "footballs"}
for k, pl in OBJECTS.items():
    CLIPS[f"count_{k}"] = f"How many {pl} can you count?"
SHAPES = ["circle", "square", "triangle", "rectangle", "oval", "star", "heart", "pentagon", "hexagon"]
for s in SHAPES:
    CLIPS[f"find_{s}"] = f"Can you find the {s}?"
    CLIPS[f"is_{s}"] = f"This is the {s}."
CLIPS.update({
    "hello": "Hello! Who is playing today?",
    "new_player": "Hello, new friend! Pick your animal.",
    "choose_game": "Choose a game to play!",
    "intro_counting": "Let's count!",
    "intro_numbers": "Let's play with numbers!",
    "intro_addition": "Let's add!",
    "intro_subtraction": "Let's take away!",
    "intro_bonds": "Let's make number bonds!",
    "intro_shapes": "Let's find shapes!",
    "intro_patterns": "Let's spot patterns!",
    "intro_compare": "Let's compare!",
    "intro_daily": "Daily challenge! Ten questions. Let's go!",
    "tap_to_count": "Tap each one to count.",
    "find_number": "Can you find the number",
    "next_number": "Which number comes next?",
    "before_number": "Which number comes before?",
    "one_more": "What is one more than",
    "one_less": "What is one less than",
    "what_is": "What is",
    "add": "add",
    "take_away": "take away",
    "altogether": "How many altogether?",
    "left": "How many are left?",
    "to_make": "How many more to make",
    "sides": "How many sides does this shape have?",
    "pattern_next": "What comes next in the pattern?",
    "more": "Which group has more?",
    "fewer": "Which group has fewer?",
    "more_same": "Which group has more? Or are they the same?",
    "bigger": "Which number is bigger?",
    "smaller": "Which number is smaller?",
    "praise1": "Brilliant!", "praise2": "Well done!", "praise3": "Fantastic!", "praise4": "Super star!",
    "praise5": "Amazing!", "praise6": "You got it!", "praise7": "Excellent!", "praise8": "Great job!",
    "streak3": "Three in a row! Amazing!",
    "streak5": "Five in a row! You are a maths star!",
    "try1": "Not quite. Try again!", "try2": "Oops! Have another go!", "try3": "Nearly! Try once more.",
    "reveal": "Good try! The answer is",
    "reveal_this": "Good try! Here is the answer.",
    "count_together": "Let's count together.",
    "same": "They are the same!",
    "round_done": "You finished! Well done!",
    "you_got": "You got",
    "stars_word": "stars!",
    "star_word": "star!",
    # Song time
    "songs_menu": "Song time! Pick a song to sing.",
    "song_break": "You have worked so hard! Time for a song break?",
    "song_done": "Lovely singing! Pick another song.",
})
SONGS = {"birthday": "Happy Birthday", "twinkle": "Twinkle, Twinkle, Little Star", "jingle": "Jingle Bells",
         "wewish": "We Wish You a Merry Christmas", "macdonald": "Old MacDonald", "rowboat": "Row, Row, Row Your Boat",
         "mary": "Mary Had a Little Lamb", "london": "London Bridge"}
for k, t in SONGS.items():
    CLIPS[f"sing_{k}"] = f"Let's sing {t}!"

# Money games (UK and Ghana are separate games)
CLIPS.update({
    "intro_money_uk": "Let's learn about money! Pounds and pence.",
    "intro_money_gh": "Let's learn about Ghana money! Cedis and pesewas.",
    "find_the": "Can you find the",
    "money_total": "How much money is here?",
    "worth_more": "Which one is worth more?",
    "worth_less": "Which one is worth less?",
    "costs": "This costs",
    "you_pay": "You pay with",
    "change": "How much change do you get?",
    "pence": "pence", "pounds": "pounds", "pesewas": "pesewas", "cedis": "cedis",
    "one_penny": "one penny", "one_pound": "one pound", "one_cedi": "one cedi",
})
WORD = dict(zip([1, 2, 5, 10, 20, 50], ["one", "two", "five", "ten", "twenty", "fifty"]))
for v in [1, 2, 5, 10, 20, 50]:
    CLIPS[f"item_uk_{v}"] = ("one penny coin" if v == 1 else f"{WORD[v]} pence coin")
for v in [1, 2]:
    CLIPS[f"item_uk_{v*100}"] = f"{WORD[v]} pound coin"
for v in [5, 10, 20]:
    CLIPS[f"item_uk_{v*100}"] = f"{WORD[v]} pound note"
for v in [5, 10, 20, 50]:
    CLIPS[f"item_gh_{v}"] = f"{WORD[v]} pesewa coin"
for v in [1, 2]:
    CLIPS[f"item_gh_{v*100}"] = f"{WORD[v]} cedi coin"
for v in [5, 10, 20, 50]:
    CLIPS[f"item_gh_{v*100}"] = f"{WORD[v]} cedi note"
# Writing numbers, stickers, rest time
CLIPS.update({
    "intro_tracing": "Let's write numbers!",
    "watch_me": "Watch me write the number",
    "your_turn": "Your turn! Trace it with your finger.",
    "trace_again": "Let's try that one again.",
    "new_sticker": "Hooray! You got a new sticker!",
    "stickers": "Here is your sticker book!",
    "rest_time": "Great work today! Time for a rest. See you later!",
})

# ---------------- Phonics (British voice) ----------------
GB_VOICE, GB_LANG = "bf_emma", "en-gb"
# Letter sounds, made from exact sound symbols. Style "A" (approved by the owner): held sounds are
# stretched, sounds that can't be held are clipped with no added "uh".
SOUNDS = {"s": "sːː", "a": "ˈa", "t": "t", "p": "p", "i": "ˈɪ", "n": "nːː", "m": "mːː", "d": "d", "g": "ɡ", "o": "ˈɒ",
          "k": "k", "e": "ˈɛ", "u": "ˈʌ", "r": "ɹːː", "h": "h", "b": "b", "f": "fːː", "l": "lːː", "j": "dʒ", "v": "vːː",
          "w": "w", "x": "ks", "y": "j", "z": "zːː", "qu": "kw", "ch": "tʃ", "sh": "ʃːː", "th": "θːː", "ng": "ŋːː",
          "ai": "ˈeɪ", "ee": "ˈiː", "igh": "ˈaɪ", "oa": "ˈəʊ", "oo": "ˈuː", "oo2": "ˈʊ", "ar": "ˈɑː", "or": "ˈɔː",
          "ur": "ˈɜː", "ow": "ˈaʊ", "oi": "ˈɔɪ"}
LETTER_NAMES = {"a": "ˈeɪ", "b": "bˈiː", "c": "sˈiː", "d": "dˈiː", "e": "ˈiː", "f": "ˈɛf", "g": "dʒˈiː", "h": "ˈeɪtʃ",
                "i": "ˈaɪ", "j": "dʒˈeɪ", "k": "kˈeɪ", "l": "ˈɛl", "m": "ˈɛm", "n": "ˈɛn", "o": "ˈəʊ", "p": "pˈiː",
                "q": "kjˈuː", "r": "ˈɑː", "s": "ˈɛs", "t": "tˈiː", "u": "jˈuː", "v": "vˈiː", "w": "dˈʌbəljuː", "x": "ˈɛks",
                "y": "wˈaɪ", "z": "zˈɛd"}
GB_PHON = {f"ps_{k}": v for k, v in SOUNDS.items()}
GB_PHON.update({f"pl_{k}": v for k, v in LETTER_NAMES.items()})
PH_WORDS = ["at", "in", "it", "is", "on", "up", "an", "am",
            "cat", "dog", "sun", "pig", "hat", "bus", "bed", "cup", "pen", "hen", "box", "fox", "bag", "van", "web", "mug",
            "frog", "drum", "flag", "crab", "tent", "hand", "ship", "fish", "duck", "sock", "bell", "nest", "star", "moon", "book", "goat",
            "apple", "orange", "egg", "umbrella", "ball", "chick", "cake", "tree", "cow", "lion", "rabbit", "kite", "zip", "yam", "jam", "web"]
GB_TEXT = {f"pw_{w}": w + "." for w in PH_WORDS}
GB_TEXT.update({
    "intro_ph_letters": "Let's learn our letters!",
    "intro_ph_sounds": "Let's learn letter sounds!",
    "intro_ph_blend": "Let's blend sounds to make words!",
    "p_find_letter": "Can you find the letter",
    "p_match_big": "Find the small letter that matches the big letter.",
    "p_which_letter": "Which letter makes this sound?",
    "p_starts": "What sound does this start with?",
    "p_listen_blend": "Listen to the sounds. Which word is it?",
    "p_blend": "Tap the sound buttons, then blend them. Which picture is it?",
    "p_watch_letter": "Watch me write the letter",
    "p_lets_blend": "Let's blend it together.",
    "p_choose": "Choose a phonics game!",
    "gb_choose_game": "Choose a game to play!",
})
# British versions of the shared words, so a phonics game uses one voice throughout
for cid in ["praise1", "praise2", "praise3", "praise4", "praise5", "praise6", "praise7", "praise8", "streak3", "streak5",
            "try1", "try2", "try3", "reveal", "reveal_this", "round_done", "you_got", "stars_word", "star_word",
            "your_turn", "new_sticker", "song_break"] + [f"n{i}" for i in range(11)]:
    GB_TEXT["gb_" + cid] = CLIPS[cid]
CLIPS.update(GB_TEXT)
CLIPS.update({k: "/" + v + "/" for k, v in GB_PHON.items()})   # text shown for the device-voice fallback
for k in SOUNDS:
    CLIPS[f"ps_{k}"] = {"oo2": "oo (book)"}.get(k, k)
for k in LETTER_NAMES:
    CLIPS[f"pl_{k}"] = k

def trim(a, sr, thr=0.012, pad=0.04):
    idx = np.where(np.abs(a) > thr)[0]
    if len(idx) == 0: return a
    s = max(0, idx[0] - int(pad * sr)); e = min(len(a), idx[-1] + int(pad * 1.5 * sr))
    a = a[s:e].copy(); f = int(0.01 * sr)
    a[:f] *= np.linspace(0, 1, f); a[-f:] *= np.linspace(1, 0, f)
    return a

def write_mp3(a, sr, path):
    with tempfile.NamedTemporaryFile(suffix=".wav") as t:
        sf.write(t.name, a, sr)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", t.name, "-ac", "1", "-ar", "24000",
                        "-codec:a", "libmp3lame", "-b:a", "48k", path], check=True)

def main(model, voices):
    k = Kokoro(model, voices)
    out = os.path.join(ROOT, "audio"); os.makedirs(out, exist_ok=True)
    redo = "--all" in sys.argv
    for cid, text in CLIPS.items():
        if not redo and os.path.exists(os.path.join(out, cid + ".mp3")):
            continue
        if cid in GB_PHON:     # letter sounds and names: exact sound symbols, peak-normalised like the approved samples
            a, sr = k.create(GB_PHON[cid], voice=GB_VOICE, speed=0.85, lang=GB_LANG, is_phonemes=True)
            a = trim(a, sr, thr=0.01)
            a = np.clip(a * (0.5 / max(1e-6, float(np.abs(a).max()))), -0.97, 0.97)
            write_mp3(a, sr, os.path.join(out, cid + ".mp3")); print(cid, round(len(a) / sr, 2)); continue
        if cid in GB_TEXT:
            a, sr = k.create(text, voice=GB_VOICE, speed=SPEED, lang=GB_LANG)
        else:
            a, sr = k.create(text, voice=VOICE, speed=SPEED, lang=LANG)
        a = trim(a, sr)
        rms = np.sqrt(np.mean(a[np.abs(a) > 0.02] ** 2)) if np.any(np.abs(a) > 0.02) else 0.1
        a = np.clip(a * (0.16 / rms), -0.97, 0.97)      # even loudness across clips
        write_mp3(a, sr, os.path.join(out, cid + ".mp3"))
        print(cid, round(len(a) / sr, 2))
    with open(os.path.join(ROOT, "js", "clips.js"), "w") as f:
        f.write("/* Generated by tools/build_voice.py - voice clip id -> spoken text */\n")
        f.write("const CLIPS = " + json.dumps(CLIPS, indent=0) + ";\n")

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
