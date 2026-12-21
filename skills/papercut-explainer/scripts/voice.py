"""Voice a script paragraph by paragraph with the user's own voice.

voice.py <project> voices                      list the voices of the user's ElevenLabs account
voice.py <project> beats [--paragraphs N]      split script.txt into beats.json
voice.py <project> tts [p01 ...]               speak new or changed paragraphs into audio/
voice.py <project> build                       join, level and time every word (needs numpy and a Whisper package)
"""
import argparse
import difflib
import hashlib
import json
import os
import subprocess
import sys
import tempfile
import time
from pathlib import Path

from common import norm, read_json, write_json

SR = 48000
LEAD, GAP, QUESTION_GAP, LAST_GAP = 0.5, 0.3, 0.75, 1.2
SILENCE = 0.012
APIS = {"elevenlabs": ("https://api.elevenlabs.io/v1", "ELEVENLABS_API_KEY"), "vibi": ("https://api.vibi.pro/v1", "VIBI_API_KEY")}
CHAIN = ("highpass=f=75,equalizer=f=250:t=q:w=1:g=-1.5,equalizer=f=3400:t=q:w=1.1:g=2.5,"
         "acompressor=threshold=-24dB:ratio=3:attack=6:release=140:makeup=2.5,loudnorm=I=-16:TP=-2:LRA=9")


def api_key(root: Path, name: str) -> str:
    env = root / ".env"
    lines = env.read_text(encoding="utf-8").splitlines() if env.exists() else []
    stored = {k.strip(): v.strip().strip("'\"") for k, _, v in (line.partition("=") for line in lines)}
    key = os.environ.get(name) or stored.get(name, "")
    if not key:
        sys.exit(f"{name} is not set; the user adds it to {env}")
    return key


def curl(root: Path, provider: str, path: str, *args: str) -> bytes:
    base, name = APIS[provider]
    secret = f'header = "xi-api-key: {api_key(root, name)}"\n'
    done = subprocess.run(["curl", "-sS", "-m", "180", "-K", "-", *args, base + path], input=secret.encode(), capture_output=True, check=False)
    if done.returncode:
        sys.exit(f"{provider}: {done.stderr.decode()[:300]}")
    return done.stdout


def as_json(raw: bytes) -> dict:
    try:
        return json.loads(raw)
    except ValueError:
        sys.exit(f"unexpected reply: {raw[:300]!r}")


def list_voices(root: Path) -> None:
    reply = as_json(curl(root, "elevenlabs", "/voices"))
    if "voices" not in reply:
        sys.exit(f"elevenlabs: {str(reply)[:300]}")
    for v in reply["voices"]:
        print(v["voice_id"], v["name"], v.get("category", ""), json.dumps(v.get("labels") or {}, ensure_ascii=False))


def speak(root: Path, voice: dict, text: str, out: Path) -> None:
    body = {"text": text, "model_id": voice["model"], "language_code": "vi",
            "voice_settings": {"stability": voice["stability"], "similarity_boost": 0.8, "speed": voice["speed"]}}
    provider = voice["provider"]
    if provider == "vibi":
        body["provider"] = "elevenlabs"
    post = ("-X", "POST", "-H", "Content-Type: application/json", "--data-binary", json.dumps(body, ensure_ascii=False))
    raw = curl(root, provider, f"/text-to-speech/{voice['voice_id']}", *post)
    if provider == "vibi":
        raw = wait_for_vibi(root, as_json(raw))
    if raw[:1] == b"{" or len(raw) < 1000:
        sys.exit(f"{provider} refused {out.stem}: {raw[:400].decode(errors='replace')}")
    if out.exists():
        old = out.parent / "old"
        old.mkdir(exist_ok=True)
        out.rename(old / f"{out.stem}_{int(time.time())}.mp3")
    out.write_bytes(raw)


def wait_for_vibi(root: Path, task: dict) -> bytes:
    if "id" not in task:
        sys.exit(f"vibi: {str(task)[:300]}")
    for _ in range(150):
        time.sleep(2)
        state = as_json(curl(root, "vibi", f"/history/{task['id']}"))
        if state.get("status") == "failed":
            sys.exit(f"vibi: {state.get('detail_error') or state.get('error')}")
        url = (state.get("result") or {}).get("audio_url")
        if state.get("status") == "completed" and url:
            return subprocess.run(["curl", "-sSL", "-m", "120", url], capture_output=True, check=True).stdout
    sys.exit("vibi: the task did not finish in 5 minutes")


def split(root: Path, limit: int | None) -> None:
    paras = [p.strip() for p in (root / "script.txt").read_text(encoding="utf-8").split("\n") if p.strip()][:limit]
    if not paras:
        sys.exit("script.txt is empty")
    gaps = [LAST_GAP if i == len(paras) - 1 else QUESTION_GAP if p.endswith("?") else GAP for i, p in enumerate(paras)]
    write_json(root / "beats.json", [{"id": f"p{i + 1:02d}", "text": p, "gap": g} for i, (p, g) in enumerate(zip(paras, gaps))])
    print(f"{len(paras)} paragraphs -> beats.json")


def tts(root: Path, only: list[str]) -> None:
    voice = read_json(root / "project.json")["voice"]
    if voice["provider"] == "files":
        sys.exit("provider is 'files': the user records audio/p01.mp3, p02.mp3 ... themselves")
    if voice["provider"] not in APIS:
        sys.exit(f"unknown provider {voice['provider']}")
    if not voice["voice_id"]:
        sys.exit("project.json has no voice_id: ask the user for their own, or run 'voices'")
    marks_file = root / "audio" / "takes.json"
    marks = read_json(marks_file) if marks_file.exists() else {}
    beats = read_json(root / "beats.json")
    unknown = set(only) - {b["id"] for b in beats}
    if unknown:
        sys.exit(f"not in beats.json: {sorted(unknown)}")
    for b in beats:
        mark = hashlib.sha256(json.dumps([b["text"], voice], sort_keys=True).encode()).hexdigest()[:16]
        out = root / "audio" / f"{b['id']}.mp3"
        if only and b["id"] not in only or out.exists() and marks.get(b["id"]) == mark:
            continue
        speak(root, voice, b["text"], out)
        marks = {**marks, b["id"]: mark}
        write_json(marks_file, marks)
        print("voiced", b["id"])


def load(path: Path):
    import numpy as np
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32)
    loud = np.where(np.abs(x) > SILENCE)[0]
    if not len(loud):
        sys.exit(f"{path} is silent")
    first = max(0, loud[0] - int(0.03 * SR))
    return x[first:loud[-1] + int(0.10 * SR)], first / SR


def heard_words(path: Path) -> list[tuple[str, float]]:
    try:
        import mlx_whisper
        reply = mlx_whisper.transcribe(str(path), path_or_hf_repo="mlx-community/whisper-large-v3-turbo", language="vi", word_timestamps=True, condition_on_previous_text=False)
        found = [(w["word"], w["start"]) for s in reply["segments"] for w in s["words"]]
    except ImportError:
        found = faster_words(path)
    return [(t, start) for word, start in found for t in norm(word)]


def faster_words(path: Path) -> list[tuple[str, float]]:
    try:
        from faster_whisper import WhisperModel
    except ImportError:
        sys.exit("install mlx-whisper (Apple silicon) or faster-whisper")
    segments, _ = WhisperModel("large-v3-turbo").transcribe(str(path), language="vi", word_timestamps=True)
    return [(w.word, w.start) for s in segments for w in s.words]


def align(text: str, heard: list[tuple[str, float]], length: float) -> list[dict]:
    """Times for the script's own words; Whisper writes numbers as digits, so gaps are interpolated."""
    script = norm(text)
    known = {0: heard[0][1] if heard else 0.0, len(script): length}
    for m in difflib.SequenceMatcher(None, script, [w for w, _ in heard], autojunk=False).get_matching_blocks():
        known = {**known, **{m.a + k: heard[m.b + k][1] for k in range(m.size)}}
    keys = sorted(known)
    out = []
    for i, word in enumerate(script):
        lo = max(k for k in keys if k <= i)
        hi = min(k for k in keys if k > i)
        out.append({"w": word, "t": known[lo] + (known[hi] - known[lo]) * (i - lo) / (hi - lo)})
    return out


def build(root: Path) -> None:
    import numpy as np
    parts, beats, now = [np.zeros(int(LEAD * SR), np.float32)], [], LEAD
    for b in read_json(root / "beats.json"):
        path = root / "audio" / f"{b['id']}.mp3"
        if not path.exists():
            sys.exit(f"missing {path}")
        x, cut = load(path)
        length = len(x) / SR
        words = [{"w": w["w"], "t": round(now + max(0.0, w["t"]), 2)} for w in align(b["text"], [(w, t - cut) for w, t in heard_words(path)], length)]
        beats.append({"id": b["id"], "text": b["text"], "start": round(now, 3), "end": round(now + length, 3), "words": words})
        parts += [x, np.zeros(int(b["gap"] * SR), np.float32)]
        now += length + b["gap"]
    with tempfile.NamedTemporaryFile(suffix=".f32") as raw:
        raw.write(np.concatenate(parts).tobytes())
        raw.flush()
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", raw.name, "-af", CHAIN, "-ar", str(SR), str(root / "audio/voice.wav")], check=True)
    timing = {"total": round(now, 3), "beats": beats}
    write_json(root / "audio/timing.json", timing)
    write_json(root / "studio/src/timing.json", timing)
    spoken = sum(b["end"] - b["start"] for b in beats)
    print(f"{now:.1f} s, {sum(len(b['words']) for b in beats) / spoken * 60:.0f} words a minute while speaking")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("project", type=Path)
    ap.add_argument("command", choices=("voices", "beats", "tts", "build"))
    ap.add_argument("ids", nargs="*")
    ap.add_argument("--paragraphs", type=int)
    a = ap.parse_args()
    root = a.project.expanduser().resolve()
    {"voices": lambda: list_voices(root), "beats": lambda: split(root, a.paragraphs), "tts": lambda: tts(root, a.ids), "build": lambda: build(root)}[a.command]()


if __name__ == "__main__":
    main()
