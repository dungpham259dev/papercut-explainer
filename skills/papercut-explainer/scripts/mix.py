"""Mix voice, a quiet bed that opens up with the story, and a few effects. Usage: mix.py <project>  (settings: mix.json)"""
import subprocess
import sys
from pathlib import Path

import librosa
import numpy as np
from scipy.signal import butter, sosfiltfilt

from common import read_json, when

SR = 48000
MAX_CUES = 7
RNG = np.random.default_rng(3)


def db(v: float) -> float:
    return 10 ** (v / 20)


def load(path: Path, channels: int = 2) -> np.ndarray:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", str(channels), "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, channels).astype(np.float64)


def low(x: np.ndarray, hz: float, order: int = 2) -> np.ndarray:
    return sosfiltfilt(butter(order, hz, "low", fs=SR, output="sos"), x, axis=0)


def rises(mono: np.ndarray, beats: np.ndarray) -> list[float]:
    """Beats ordered by how much louder the music gets after them."""
    def level(a: float, b: float) -> float:
        return 20 * np.log10(np.sqrt((mono[int(a * SR):int(b * SR)] ** 2).mean()) + 1e-6)
    inside = [float(b) for b in beats if 10 < b < len(mono) / SR - 12]
    return sorted(inside, key=lambda b: level(b - 3, b) - level(b, b + 3))


def bed(path: Path, total: float, title: float | None, reveal: float | None) -> np.ndarray:
    m = load(path)
    mono = m.mean(1)
    small = librosa.resample(mono, orig_sr=SR, target_sr=22050)
    beats = librosa.frames_to_time(librosa.beat.beat_track(y=small, sr=22050)[1], sr=22050)
    first = float(beats[0]) if len(beats) else 0.0
    entry = (rises(mono, beats) or [first])[0]
    starts = [0.0, *(t for t in (title, reveal) if t)]
    out = np.zeros((int(total * SR), 2))
    for i, start in enumerate(starts):
        end = starts[i + 1] - 0.3 if i + 1 < len(starts) else total
        need, src = int((end - start) * SR), int((first if i == 0 else entry) * SR)
        part = np.take(m, np.arange(src, src + need), axis=0, mode="wrap")
        t = np.arange(need) / SR
        env = np.minimum(1, t / (0.4 if i == 0 else 0.02)) * np.minimum(1, (need / SR - t) / 0.6)
        out[int(start * SR):int(start * SR) + need] = part * env[:, None]
    return colour(out, total, title, reveal)


def colour(x: np.ndarray, total: float, title: float | None, reveal: float | None) -> np.ndarray:
    """Muffled opening, open after the title, closing in before the reveal."""
    points = [(0.0, 0.1)]
    if title:
        points += [(title - 0.2, 0.5), (title, 1.0), (title + 4, 0.75)]
    if reveal:
        points += [(max(reveal - 8, points[-1][0] + 0.1), 0.6), (reveal - 0.1, 0.05), (reveal, 1.0)]
    points += [(total, points[-1][1])]
    o = np.interp(np.arange(len(x)) / SR, *zip(*points))[:, None]
    dark, mid = low(x, 750), low(x, 2600)
    shaped = np.where(o < 0.5, dark + (mid - dark) * o * 2, mid + (x - mid) * (o * 2 - 1))
    return shaped - 0.35 * sosfiltfilt(butter(1, [900, 3200], "band", fs=SR, output="sos"), shaped, axis=0)


def sound(root: Path, name: str) -> np.ndarray:
    t = np.arange(int(1.4 * SR)) / SR
    if name == "hit":
        x = np.sin(2 * np.pi * (46 * t + 5 * (1 - np.exp(-t * 14)))) * np.exp(-t * 3.2)
    elif name == "thud":
        t = t[:int(0.22 * SR)]
        x = np.sin(2 * np.pi * np.cumsum(150 * (55 / 150) ** (t / 0.22)) / SR) * np.exp(-t * 22) * np.minimum(1, t / 0.004)
    elif name == "riser":
        noise = sosfiltfilt(butter(2, [500, 5000], "band", fs=SR, output="sos"), RNG.normal(0, 1, len(t)))
        x = noise / np.abs(noise).max() * np.linspace(0, 1, len(t)) ** 2.6
    else:
        x = load(root / name)
        return x / np.abs(x).max()
    return np.stack([x, x], 1)


def effects(root: Path, cues: list[dict], timing: dict, n: int) -> np.ndarray:
    out = np.zeros((n, 2))
    for c in cues:
        clip = sound(root, c["sound"]) * db(c["gain"])
        a = int(when(timing, c["at"]) * SR) - (len(clip) if c["sound"] == "riser" else 0)
        clip = clip[max(0, -a):]
        a = max(0, a)
        clip = clip[:n - a]
        out[a:a + len(clip)] += clip
    return out


def main(root: Path) -> None:
    conf, timing = read_json(root / "mix.json"), read_json(root / "audio/timing.json")
    if not conf["music"]:
        sys.exit("mix.json has no music")
    if len(conf["cues"]) > MAX_CUES * max(1, timing["total"] / 120):
        print(f"WARN {len(conf['cues'])} effects; keep to {MAX_CUES} per two minutes")
    total = timing["total"]
    n = int(total * SR)
    v = np.zeros(n)
    take = load(root / "audio/voice.wav", 1)[:n, 0]
    v[:len(take)] = take
    speaking = np.zeros(n)
    for b in timing["beats"]:
        speaking[int(b["start"] * SR):int(b["end"] * SR)] = 1
    speaking = low(speaking, 1.6, 1).clip(0, 1)
    title, reveal = (when(timing, conf[k]) if conf[k] else None for k in ("title", "reveal"))
    duck = np.zeros(n)
    for a, b in conf["quiet"]:
        duck[int(when(timing, a) * SR):int(when(timing, b) * SR)] = -10
    ride = low(duck, 1.2, 1) + 5 * (1 - speaking)
    music = bed(root / conf["music"], total, title, reveal)
    power = low((music ** 2).mean(1), 0.25, 1).clip(1e-7)
    music = music / np.sqrt(power).clip(np.sqrt(power.mean()) / 2.5)[:, None]
    talk = speaking > 0.9
    voice_rms = np.sqrt((v[np.abs(v) > 0.01] ** 2).mean())
    music = music * (10 ** (ride / 20))[:, None]
    normal = talk & (duck == 0)
    music = music * voice_rms * db(-conf["under"]) / np.sqrt((music[normal] ** 2).mean())
    mix = v[:, None] + music + effects(root, conf["cues"], timing, n) * (1 - 0.35 * speaking)[:, None]
    mix = mix / max(1.0, np.abs(mix).max())
    out = root / "render/mix.wav"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-af", "loudnorm=I=-14:TP=-1.0:LRA=11", "-ar", str(SR), str(out)], input=mix.astype(np.float32).tobytes(), check=True)
    print(f"{out}: voice minus music while speaking {20 * np.log10(voice_rms / np.sqrt((music[talk] ** 2).mean())):.1f} dB")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(Path(sys.argv[1]).expanduser().resolve())
