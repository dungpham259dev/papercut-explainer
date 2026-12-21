# papercut-explainer

An agent skill for making Vietnamese long-form explainer videos about economics and money: script advice in a fixed storytelling voice, your own TTS voice, papercut animation mixed with real footage and article pages, and a quiet music bed.

## Install

```bash
git clone https://github.com/dungpham259dev/papercut-explainer.git && cd papercut-explainer
mkdir -p ~/.claude/skills && ln -s "$PWD/skills/papercut-explainer" ~/.claude/skills/papercut-explainer
```

Needs ffmpeg, Node.js, [uv](https://docs.astral.sh/uv/) and Google Chrome. Tried on macOS with Apple silicon only.

## Use

Ask in plain words: "tư vấn kịch bản về giá vàng", "cook lại kịch bản này", "dựng 2 phút đầu".

## Your voice

No voice is included. In each video project:

1. Put your voice ID and service (`elevenlabs`, `vibi`, or `files` for your own recordings) in `project.json`.
2. Put `ELEVENLABS_API_KEY=...` or `VIBI_API_KEY=...` in `.env`. It is ignored by git.

## Develop

```bash
uv run --with pytest pytest -q
uvx ruff check .
```

## Third-party parts

Phudu and Be Vietnam Pro fonts: SIL Open Font License (texts beside the fonts). Remotion has its own licence; larger companies need a paid one.
