"""Find and cut Creative Commons footage from YouTube.

footage.py search "<query>" [--count 15]
footage.py get <project> <video id> <start seconds> <seconds> <name> [--crop W:H:X:Y] [--square]
"""
import argparse
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path
from urllib.parse import quote_plus

YTDLP = ["uvx", "--from", "yt-dlp[default]", "yt-dlp", "--remote-components", "ejs:github", "--js-runtimes", "node", "--no-warnings"]
GRADE = "eq=contrast=1.08:saturation=0.86:gamma=0.94,colorbalance=rs=0.03:bs=-0.04"
CC_FILTER = "EgIwAQ%3D%3D"
FIELDS = "%(.{id,license,height,duration,upload_date,channel,title})j"


def details(target: str, *extra: str) -> list[dict]:
    done = subprocess.run([*YTDLP, "--ignore-errors", "--skip-download", "--print", FIELDS, *extra, "--", target], capture_output=True, text=True, check=False)
    rows = [json.loads(line) for line in done.stdout.splitlines() if line.startswith("{")]
    if not rows:
        sys.exit(done.stderr[-500:] or "nothing found")
    return rows


def is_free(row: dict) -> bool:
    return "creative commons" in (row.get("license") or "").lower()


def search(query: str, count: int) -> None:
    free = [r for r in details(f"https://www.youtube.com/results?search_query={quote_plus(query)}&sp={CC_FILTER}", "--playlist-items", f"1:{count}") if is_free(r)]
    for r in free:
        print(r["id"], f"{r.get('height')}p", f"{r.get('duration')}s", r.get("upload_date"), r.get("channel"), "|", r.get("title"))
    print(f"{len(free)} Creative Commons clips")


def get(root: Path, vid: str, start: float, seconds: float, name: str, crop: str | None, square: bool) -> None:
    if not re.fullmatch(r"[\w-]{11}", vid) or not re.fullmatch(r"[\w-]+", name):
        sys.exit("bad video id or name")
    row = details(f"https://www.youtube.com/watch?v={vid}")[0]
    if not is_free(row):
        sys.exit(f"{vid} is not marked Creative Commons")
    size = "1080:1080" if square else "1920:1080"
    chain = [f"crop={crop}"] if crop else ["crop='min(iw,ih)':'min(iw,ih)'"] if square else []
    chain += [f"scale={size}:force_original_aspect_ratio=increase:flags=lanczos", f"crop={size}", GRADE, "fps=30", "format=yuv420p"]
    with tempfile.TemporaryDirectory() as tmp:
        raw = Path(tmp) / "clip.mp4"
        subprocess.run([*YTDLP, "-q", "-f", "bv*[height<=1080][ext=mp4]/bv*[height<=1080]/b", "--remux-video", "mp4", "-o", str(raw), "--", f"https://www.youtube.com/watch?v={vid}"], check=True)
        out = root / "studio/public/shots" / f"{name}.mp4"
        out.parent.mkdir(parents=True, exist_ok=True)
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", str(start), "-t", str(seconds), "-i", str(raw), "-an", "-vf", ",".join(chain), "-c:v", "libx264", "-crf", "15", str(out)], check=True)
    line = f"- {row['channel']}, \"{row['title']}\", CC BY, https://www.youtube.com/watch?v={vid} (cropped, colour graded)\n"
    credits = root / "credits.md"
    text = credits.read_text(encoding="utf-8") if credits.exists() else ""
    if vid not in text:
        credits.write_text(text + line, encoding="utf-8")
    print(out)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="command", required=True)
    s = sub.add_parser("search")
    s.add_argument("query")
    s.add_argument("--count", type=int, default=15)
    g = sub.add_parser("get")
    g.add_argument("project", type=Path)
    g.add_argument("id")
    g.add_argument("start", type=float)
    g.add_argument("seconds", type=float)
    g.add_argument("name")
    g.add_argument("--crop")
    g.add_argument("--square", action="store_true")
    a = ap.parse_args()
    if a.command == "search":
        search(a.query, a.count)
    else:
        get(a.project.expanduser().resolve(), a.id, a.start, a.seconds, a.name, a.crop, a.square)


if __name__ == "__main__":
    main()
