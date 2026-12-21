"""Mechanical checks on a narration script. Usage: script_check.py <script.txt>"""
import re
import sys
from pathlib import Path

HYPE = ("địa chấn", "chấn động", "bùng nổ", "không thể tin", "bí mật động trời", "cú sốc", "hãy cùng tìm hiểu", "trong video này", "tóm lại")
WPM = 260


def findings(text: str) -> list[tuple[str, str]]:
    paras = [p.strip() for p in text.split("\n") if p.strip()]
    if not paras:
        return [("FAIL", "the script is empty")]
    out: list[tuple[str, str]] = []
    for n, p in enumerate(paras, 1):
        def add(level: str, msg: str, n: int = n) -> None:
            out.append((level, f"p{n:02d} {msg}"))

        digits = re.findall(r"\S*\d\S*", p)
        if digits:
            add("FAIL", f"digits; write numbers as spoken: {digits[:4]}")
        if re.search(r"\[[^\]]*\]", p):
            add("FAIL", "a blank or note in brackets")
        if re.search(r"[—–]", p):
            add("WARN", "dash; use a comma or a new sentence")
        if re.search(r"không (chỉ|phải)[^.?!]{3,60}, mà (còn |là )", p, re.IGNORECASE):
            add("WARN", "'không phải X, mà là Y'; say Y")
        for word in HYPE:
            if word in p.lower():
                add("WARN", f"stock phrase '{word}'")
        sentences = [s for s in re.split(r"(?<=[.?!])\s+", p) if s]
        for s in sentences:
            if len(s.split()) > 42:
                add("WARN", f"{len(s.split())}-word sentence: {s[:50]}...")
        run = longest_short_run(sentences)
        if run >= 5:
            add("WARN", f"{run} very short sentences in a row; join some")
        if len(p.split()) > 110:
            add("WARN", f"{len(p.split())} words; split the paragraph")
    return out


def longest_short_run(sentences: list[str]) -> int:
    best = run = 0
    for s in sentences:
        run = run + 1 if len(s.split()) <= 6 else 0
        best = max(best, run)
    return best


def main(path: Path) -> int:
    text = path.read_text(encoding="utf-8")
    found = findings(text)
    for level, msg in found:
        print(level, msg)
    fails = sum(level == "FAIL" for level, _ in found)
    words = len(text.split())
    print(f"{words} words, about {words / WPM:.1f} min; {fails} FAIL, {len(found) - fails} WARN")
    return 1 if fails else 0


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    sys.exit(main(Path(sys.argv[1])))
