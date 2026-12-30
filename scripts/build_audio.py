"""Download the source recordings, edit them and write public/audio + public/audio/CREDITS.md.

    pip install numpy imageio-ffmpeg
    python scripts/build_audio.py [cache_dir]

Every source is CC0 1.0. Each sound page is checked again at download time and the
build stops if the licence on it is no longer CC0.
"""

import pathlib
import re
import subprocess
import sys
import tempfile
import time
import urllib.request

import imageio_ffmpeg
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "audio"
CACHE = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else pathlib.Path(tempfile.gettempdir()) / "audio-src")
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
SR = 44100
AGENT = {"User-Agent": "Mozilla/5.0 (compatible; asset-fetcher/1.0)"}

# key: (freesound id, author, title)
FREESOUND = {
    "birds": (798842, "WhisperingEarth", "Morning Birds in a Quiet Urban Garden"),
    "stream": (446019, "BurghRecords", "Gentle Stream Natural Stream Sound"),
    "rain": (573335, "visionear", "Soft Rain Ambience"),
    "crickets": (522298, "Defelozedd94", "Crickets At Night - Clean sound"),
    "wind": (706661, "37735i6", "the rush in the trees"),
    "rooster": (435508, "BenjaminNelan", "Rooster Crow 1"),
    "cat": (448084, "Breviceps", "Cute Kitten Meow"),
    "cow": (275154, "Bird_man", "Moo"),
    "goat": (581240, "Kinoton", "Single Goat Bleating 2x"),
    "dog": (800278, "SecureSubset", "Small Dog Bark"),
    "duck": (418509, "Mikes-MultiMedia", "single quack from a duck"),
    "woodblock": (692828, "hollandm", "Woodblock-soft"),
    "blocks": (676457, "NearTheAtmoshphere", "Wooden Blocks"),
    "mouthpop": (258269, "jcallison", "Mouth pop"),
    "pop4": (789793, "quatricise", "Pop 4"),
    "bubble2": (96125, "BMacZero", "Bubbles_Single2"),
    "bubble3": (96126, "BMacZero", "Bubbles_Single3"),
    "xylo": (188045, "AntumDeluge", "Child's Xylophone 2"),
    "xyloswipe": (188040, "AntumDeluge", "Child's Xylophone 1"),
    "glockjingle": (456965, "FunWithSound", "Short Success Sound Glockenspiel"),
    "glocknote": (352493, "joseph.larralde", "gockenspiel_A"),
    "marimba": (185833, "LloydEvans09", "Marimba note struck"),
    "itemsparkle": (545238, "Mr._Fritz_", "Item Sparkle"),
    "winksparkle": (511485, "MLaudio", "cartoon_wink_magic_sparkle"),
    "starsparkle": (462095, "LilMati", "Sparkling Star 01"),
    "hello": (242614, "Reitanna", "funny hello!"),
    "giggle": (252218, "Reitanna", "cute giggle"),
    "giggle10": (343984, "Reitanna", "giggle10"),
    "squeak": (483922, "Breviceps", "Squeaky Toy #4"),
}

# key: (page slug, file name, author, title)
OPENGAMEART = {
    "kindy": ("kindy-song-loop", "Kindy_0.ogg", "LightSkin", "Kindy Song (loop)"),
    "clappy": ("happy-clappy-loop", "HappyClappyLoop.wav", "OwlishMedia", "Happy Clappy Loop"),
    "home": ("childrens-game-music-3-home", "children_soundtrack_3.wav", "heartade", "Children's Game Music 3 - Home"),
    "activity": ("childrens-game-music-4-activity", "children_soundtrack_4.wav", "heartade", "Children's Game Music 4 - Activity"),
    "ukulele": ("ukulele-forest-beginning-loop-and-end", "forest_loop.ogg", "StarNinjas", "Ukulele Forest (loop)"),
}


def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers=AGENT), timeout=180).read()


def source(key):
    """Path of the cached original, downloading (and licence-checking) it first if needed."""
    CACHE.mkdir(parents=True, exist_ok=True)
    if key in FREESOUND:
        sid = FREESOUND[key][0]
        path = CACHE / f"{sid}.mp3"
        if not path.exists():
            page = get(f"https://freesound.org/s/{sid}/").decode("utf-8", "replace")
            if "creativecommons.org/publicdomain/zero" not in page:
                raise SystemExit(f"{key}: freesound {sid} is no longer marked CC0")
            url = re.search(r'data-mp3="([^"]*/%d_[^"]*)-lq\.mp3"' % sid, page).group(1)
            path.write_bytes(get(url + "-hq.mp3"))
            time.sleep(0.5)
        return path
    slug, name, *_ = OPENGAMEART[key]
    path = CACHE / f"{key}{pathlib.Path(name).suffix}"
    if not path.exists():
        if "CC0" not in get(f"https://opengameart.org/content/{slug}").decode("utf-8", "replace"):
            raise SystemExit(f"{key}: {slug} is no longer marked CC0")
        path.write_bytes(get("https://opengameart.org/sites/default/files/" + name))
    return path


# ---------- editing helpers (arrays are float32, shape (samples, channels)) ----------

def load(key, channels=1, filters=None):
    cmd = [FFMPEG, "-v", "error", "-i", str(source(key))]
    if filters:
        cmd += ["-af", filters]
    cmd += ["-ac", str(channels), "-ar", str(SR), "-f", "f32le", "-"]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, channels).copy()


def sec(t):
    return int(round(t * SR))


def envelope(a, win=0.02):
    w = sec(win)
    m = np.abs(a).max(axis=1)
    n = len(m) // w
    return np.sqrt((m[: n * w].reshape(n, w) ** 2).mean(axis=1))


def trim(a, floor=0.06):
    env = envelope(a, 0.005)
    on = np.flatnonzero(env > env.max() * floor)
    return a[max(0, sec(on[0] * 0.005 - 0.005)) : sec(on[-1] * 0.005 + 0.06)]


def fade(a, fin=0.004, fout=0.05):
    a = a.copy()
    i, o = min(sec(fin), len(a)), min(sec(fout), len(a))
    a[:i] *= np.linspace(0, 1, i)[:, None]
    a[-o:] *= np.linspace(1, 0, o)[:, None]
    return a


def speed(a, factor):
    """Resample: factor > 1 is higher and shorter."""
    x = np.arange(0, len(a) - 1, factor)
    return np.stack([np.interp(x, np.arange(len(a)), a[:, c]) for c in range(a.shape[1])], axis=1).astype(np.float32)


def mix(*parts):
    """parts: (audio, start_seconds, gain)"""
    end = max(sec(t) + len(a) for a, t, _ in parts)
    out = np.zeros((end, parts[0][0].shape[1]), np.float32)
    for a, t, g in parts:
        out[sec(t) : sec(t) + len(a)] += a * g
    return out


def level(a, loud_db, peak_db=-3.0):
    """Match the loudest 50 ms to loud_db, never letting peaks exceed peak_db."""
    loud = envelope(a, 0.05).max() if len(a) >= sec(0.05) else np.sqrt((a**2).mean())
    gain = 10 ** (loud_db / 20) / max(loud, 1e-6)
    return a * min(gain, 10 ** (peak_db / 20) / max(np.abs(a).max(), 1e-6))


def level_bed(a, rms_db, peak_db):
    """For continuous sound: match average loudness and soft-limit sudden spikes."""
    a = a * (10 ** (rms_db / 20) / max(np.sqrt((a**2).mean()), 1e-6))
    ceiling = 10 ** (peak_db / 20)
    return np.tanh(a / ceiling) * ceiling


def seamless(a, overlap):
    """Fold the tail into the head (equal power) so the file loops without a seam."""
    n = sec(overlap)
    t = np.linspace(0, np.pi / 2, n)[:, None]
    out = a[:-n].copy()
    out[:n] = out[:n] * np.sin(t) + a[-n:] * np.cos(t)
    return out


def calmest(a, length):
    """The stretch with the fewest loudness spikes, so nothing startles."""
    if len(a) <= sec(length):
        return a
    env = envelope(a, 0.1)
    n = int(length / 0.1)
    scores = [(env[i : i + n].max() / (np.median(env[i : i + n]) + 1e-9), i) for i in range(0, len(env) - n, 5)]
    start = sec(min(scores)[1] * 0.1)
    return a[start : start + sec(length)]


def save(a, name, kbps):
    path = OUT / f"{name}.mp3"
    path.parent.mkdir(parents=True, exist_ok=True)
    cmd = [FFMPEG, "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", str(a.shape[1]), "-i", "-",
           "-map_metadata", "-1", "-c:a", "libmp3lame", "-b:a", f"{kbps}k", str(path)]
    subprocess.run(cmd, input=np.clip(a, -1, 1).astype(np.float32).tobytes(), check=True)


def sfx(a, name, loud_db=-17.0, folder="sfx"):
    save(level(fade(a), loud_db), f"{folder}/{name}", 96)


def clip(key, start=0.0, length=None, **kw):
    a = trim(load(key, **kw))
    a = a[sec(start) :]
    return a[: sec(length)] if length else a


def dominant_hz(a):
    spec = np.abs(np.fft.rfft(a[: sec(0.5), 0]))
    return np.fft.rfftfreq(len(a[: sec(0.5), 0]), 1 / SR)[spec.argmax()]


def melody(note, semitones, gap):
    parts = [(fade(speed(note, 2 ** (s / 12)), 0.002, 0.2), i * gap, 1.0) for i, s in enumerate(semitones)]
    return mix(*parts)


def build():
    # interaction
    sfx(clip("woodblock"), "tap-1", -21)
    sfx(clip("blocks"), "tap-2", -21)
    sfx(clip("mouthpop"), "pop-1", -19)
    sfx(clip("pop4"), "pop-2", -20)
    sfx(clip("bubble2"), "bubble-1", -20)
    sfx(clip("bubble3"), "bubble-2", -20)
    sfx(speed(clip("bubble3"), 1.45), "step-1", -28)
    sfx(speed(clip("bubble2"), 1.7), "step-2", -28)

    # feedback
    note = clip("glocknote", length=1.2)
    sparkle = level(clip("itemsparkle"), -20)
    sfx(fade(clip("xylo", length=1.25), 0.004, 0.25), "good-1")
    sfx(fade(clip("glockjingle", length=1.1), 0.004, 0.3), "good-2")
    sfx(melody(note, [0, 4, 7], 0.11), "good-3")
    mar = speed(clip("marimba", length=0.6), 2 ** (-3 / 12))
    sfx(mix((mar, 0, 1.0), (speed(mar, 2 ** (-2 / 12)), 0.2, 0.8)), "oops-1", -23)
    sfx(speed(mar, 2 ** (-4 / 12)), "oops-2", -24)
    tune = level(melody(note, [0, 4, 7, 12, 7, 12], 0.13), -17)
    sfx(fade(mix((tune, 0, 1.0), (sparkle, 0.75, 0.6)), 0.004, 0.4), "win-1", -16)
    swipe = level(clip("xyloswipe"), -19)
    sfx(mix((swipe, 0, 0.8), (level(melody(note, [7, 12, 16], 0.14), -18), 0.8, 1.0)), "win-2", -16)
    sfx(sparkle, "star-1", -20)
    sfx(clip("winksparkle"), "star-2", -20)
    sfx(fade(clip("starsparkle", length=1.6), 0.01, 0.6), "sticker", -20)

    # Kiko
    sfx(clip("hello"), "hello", -18, "kiko")
    sfx(clip("giggle"), "giggle-1", -20, "kiko")
    sfx(clip("giggle10"), "giggle-2", -20, "kiko")
    sfx(clip("squeak"), "squeak", -21, "kiko")

    # animals
    for name in ["rooster", "cat", "cow", "goat", "dog", "duck"]:
        a = load(name, filters="highpass=f=90,lowpass=f=9000")
        if name == "goat":
            a = a[: sec(1.4)]  # one bleat is enough
        sfx(fade(trim(a, 0.08), 0.02, 0.08), name, -19, "animals")

    # ambience: 30 s seamless beds
    for name, rms, filters in [
        ("birds", -30, "highpass=f=250,lowpass=f=10000"),
        ("wind", -32, "highpass=f=120,lowpass=f=6000"),
        ("stream", -31, "highpass=f=120,lowpass=f=8000"),
        ("rain", -31, "highpass=f=120,lowpass=f=7000"),
        ("crickets", -33, "highpass=f=300,lowpass=f=8000"),
    ]:
        a = load(name, filters=filters)
        a = calmest(a, 33) if len(a) > sec(33) else a
        a = seamless(a, 3 if len(a) > sec(20) else 2)
        save(level_bed(a, rms, -12), f"ambience/{name}", 80)

    # music
    kindy, clappy = load("kindy", 2), load("clappy", 2)
    kindy, clappy = level_bed(kindy, -20, -4), level_bed(clappy, -20, -4)
    medley = kindy
    for part in [kindy, clappy, clappy]:
        t = np.linspace(0, np.pi / 2, sec(0.08))[:, None]
        joint = medley[-len(t) :] * np.cos(t) + part[: len(t)] * np.sin(t)
        medley = np.concatenate([medley[: -len(t)], joint, part[len(t) :]])
    save(seamless(medley, 0.08), "music/cheerful", 112)
    save(level_bed(seamless(load("activity", 2), 1.5), -21, -4), "music/playful", 112)
    home = load("home", 2)
    save(level_bed(seamless(home[: sec(72)], 3), -23, -4), "music/calm", 112)
    uke = load("ukulele", 2)
    save(level_bed(np.concatenate([uke] * 4), -21, -4), "music/ukulele", 112)


def credits():
    lines = [
        "# Audio credits",
        "",
        "All recordings are **CC0 1.0** (public domain dedication): free to use in games, no attribution required.",
        "They are credited here anyway. https://creativecommons.org/publicdomain/zero/1.0/",
        "",
        "Licences were checked on each source page when the files were downloaded. Files are edited from the",
        "originals (trimmed, filtered, loudness-matched, looped, some pitch-shifted or layered) by `scripts/build_audio.py`.",
        "Freesound files come from its high-quality MP3 previews, which carry the same licence as the original.",
        "",
        "| Key | Title | Creator | Licence | Source |",
        "| --- | --- | --- | --- | --- |",
    ]
    for key, (sid, author, title) in FREESOUND.items():
        lines.append(f"| {key} | {title} | {author} | CC0 1.0 | https://freesound.org/people/{author}/sounds/{sid}/ |")
    for key, (slug, _, author, title) in OPENGAMEART.items():
        lines.append(f"| {key} | {title} | {author} | CC0 1.0 | https://opengameart.org/content/{slug} |")
    lines += [
        "",
        "## Which source is in which file",
        "",
        "| File | Made from |",
        "| --- | --- |",
        "| sfx/tap-1, tap-2 | woodblock, blocks |",
        "| sfx/pop-1, pop-2 | mouthpop, pop4 |",
        "| sfx/bubble-1, bubble-2, step-1, step-2 | bubble2, bubble3 |",
        "| sfx/good-1, good-2, good-3 | xylo, glockjingle, glocknote |",
        "| sfx/oops-1, oops-2 | marimba |",
        "| sfx/win-1, win-2 | glocknote, itemsparkle, xyloswipe |",
        "| sfx/star-1, star-2, sticker | itemsparkle, winksparkle, starsparkle |",
        "| kiko/* | hello, giggle, giggle10, squeak |",
        "| animals/* | rooster, cat, cow, goat, dog, duck |",
        "| ambience/* | birds, wind, stream, rain, crickets |",
        "| music/cheerful | kindy, clappy |",
        "| music/playful, calm, ukulele | activity, home, ukulele |",
        "",
    ]
    (OUT / "CREDITS.md").write_text("\n".join(lines), encoding="utf-8")


if __name__ == "__main__":
    build()
    credits()
    total = sum(f.stat().st_size for f in OUT.rglob("*.mp3"))
    print(f"glockenspiel note: {dominant_hz(clip('glocknote')):.0f} Hz")
    for f in sorted(OUT.rglob("*.mp3")):
        print(f"{str(f.relative_to(OUT)):28} {f.stat().st_size / 1024:7.0f} KB")
    print(f"total {total / 1024 / 1024:.1f} MB")
