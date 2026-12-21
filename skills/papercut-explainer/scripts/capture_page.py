"""Capture an article around a phrase and store the phrase boxes for highlighting.

Usage: capture_page.py <project> <url> <name> "<phrase to centre>" ["<another phrase in view>" ...]
"""
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

from common import read_json, write_json

W, H, SCALE = 1100, 619, 3.4909
HIDE = "iframe,ins,[class*=banner],[class*=ads],[class*=popup],[class*=sticky],[class*=fixed]{display:none!important}"
FIND = """([needle, centre]) => {
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let t; (t = walk.nextNode());) {
    const i = t.data.indexOf(needle), p = t.parentElement;
    if (i < 0 || !p || p.getBoundingClientRect().width < 60 || ['SCRIPT', 'STYLE', 'TITLE'].includes(p.tagName)) continue;
    const r = document.createRange(); r.setStart(t, i); r.setEnd(t, i + needle.length);
    const b = r.getBoundingClientRect();
    if (centre) window.scrollBy(0, b.y + b.height / 2 - innerHeight / 2);
    return [...r.getClientRects()].map(q => [q.x, q.y, q.width, q.height]);
  }
  return null;
}"""


def main(root: Path, url: str, name: str, phrases: list[str]) -> None:
    out = root / "studio/public/pages" / f"{name}.png"
    out.parent.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome")
        page = browser.new_page(viewport={"width": W, "height": H}, device_scale_factor=SCALE)
        page.goto(url, wait_until="domcontentloaded", timeout=45000)
        page.wait_for_timeout(3500)
        page.add_style_tag(content=HIDE)
        page.wait_for_timeout(400)
        page.evaluate(FIND, [phrases[0], True])
        page.wait_for_timeout(500)
        boxes = {t: page.evaluate(FIND, [t, False]) for t in phrases}
        missing = [t for t, b in boxes.items() if not b or b[0][1] < 0 or b[-1][1] + b[-1][3] > H]
        if missing:
            sys.exit(f"not found in one text run, or out of view: {missing}")
        page.screenshot(path=str(out))
        browser.close()
    store = root / "studio/src/boxes.json"
    write_json(store, {**(read_json(store) if store.exists() else {}), name: boxes})
    print(out)


if __name__ == "__main__":
    if len(sys.argv) < 5:
        sys.exit(__doc__)
    main(Path(sys.argv[1]).expanduser().resolve(), sys.argv[2], sys.argv[3], sys.argv[4:])
