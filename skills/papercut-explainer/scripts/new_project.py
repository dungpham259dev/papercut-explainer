"""Create a video project. Usage: new_project.py <project dir> "<channel name>" """
import shutil
import sys
from pathlib import Path

from common import write_json

SKILL = Path(__file__).resolve().parent.parent
FACTS = "| Claim | Source sentence | URL | Date | Status (reported, forecast, unverified) |\n|---|---|---|---|---|\n"


def main(root: Path, channel: str) -> None:
    if root.exists() and any(root.iterdir()):
        sys.exit(f"{root} is not empty")
    shutil.copytree(SKILL / "studio", root / "studio", ignore=shutil.ignore_patterns("node_modules"))
    for name in ("audio", "music", "sfx", "render", "studio/public/shots", "studio/public/pages"):
        (root / name).mkdir(parents=True, exist_ok=True)
    write_json(root / "project.json", {"channel": channel, "voice": {"provider": "elevenlabs", "voice_id": "", "model": "eleven_v4", "speed": 1.16, "stability": 0.75}})
    write_json(root / "mix.json", {"music": "", "under": 20, "title": [], "reveal": [], "quiet": [], "cues": []})
    (root / "facts.md").write_text(FACTS, encoding="utf-8")
    (root / "credits.md").write_text("# Credits (paste into the video description)\n", encoding="utf-8")
    (root / "script.txt").touch()
    (root / ".gitignore").write_text(".env\nnode_modules/\nrender/\n", encoding="utf-8")
    print(f"created {root}; next: voice_id in project.json, API key in {root / '.env'}, npm install in {root / 'studio'}")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(Path(sys.argv[1]).expanduser().resolve(), sys.argv[2])
