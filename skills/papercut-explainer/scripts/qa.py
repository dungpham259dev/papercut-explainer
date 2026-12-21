"""Join picture and mix, make one-frame-per-second sheets, print loudness. Usage: qa.py <project> <version>"""
import re
import subprocess
import sys
from pathlib import Path

from common import read_json


def main(root: Path, version: str) -> None:
    render = root / "render"
    out = render / f"video_{version}.mp4"
    if out.exists():
        sys.exit(f"{out} exists; use the next version name")
    subprocess.run(["ffmpeg", "-v", "error", "-i", str(render / "picture.mp4"), "-i", str(render / "mix.wav"), "-map", "0:v", "-map", "1:a",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-shortest", "-movflags", "+faststart", str(out)], check=True)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", "0.4", "-i", str(out), "-vf", "fps=1,scale=480:270,tile=6x6:padding=4", "-q:v", "3", str(render / f"sheet_{version}_%d.jpg")], check=True)
    log = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(out), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True, check=False).stderr
    tail = log[log.rfind("Summary"):]
    levels = re.findall(r"(?:I|Peak):\s+(-?[\d.]+)", tail)
    seconds = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(out)], capture_output=True, text=True, check=True).stdout)
    print(f"{out}\n{seconds:.1f} s (timing {read_json(root / 'audio/timing.json')['total']} s), {levels[0]} LUFS, peak {levels[-1]} dB")
    print("look at:", *sorted(str(p) for p in render.glob(f"sheet_{version}_*.jpg")), sep="\n  ")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(Path(sys.argv[1]).expanduser().resolve(), sys.argv[2])
