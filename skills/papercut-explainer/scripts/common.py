"""Shared project loading and word lookup."""
import json
import re
import sys
import unicodedata
from pathlib import Path


def norm(text: str) -> list[str]:
    return re.findall(r"\w+", unicodedata.normalize("NFC", text).lower())


def read_json(path: Path) -> dict | list:
    if not path.exists():
        sys.exit(f"missing {path}")
    return json.loads(path.read_text(encoding="utf-8"))


def write_json(path: Path, data: object) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


def when(timing: dict, ref: list) -> float:
    """Seconds at which a paragraph, or a phrase inside it, is spoken."""
    beat = next((b for b in timing["beats"] if b["id"] == ref[0]), None)
    if beat is None:
        sys.exit(f"no paragraph {ref[0]}")
    if len(ref) == 1:
        return beat["start"]
    want, words = norm(ref[1]), [norm(w["w"])[0] for w in beat["words"]]
    for i in range(len(words) - len(want) + 1):
        if words[i:i + len(want)] == want:
            return beat["words"][i]["t"]
    sys.exit(f"'{ref[1]}' is not in {ref[0]}")
