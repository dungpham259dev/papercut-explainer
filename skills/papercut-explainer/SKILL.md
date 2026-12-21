---
name: papercut-explainer
description: Use when someone wants a Vietnamese long-form explainer video on economics, money, housing, business or a "why does this happen" question, in the Mướp Kinh Tế papercut style with real footage and article pages; or wants its script advised on, written or rewritten in that calm storytelling voice ("tư vấn kịch bản", "cook lại kịch bản", "viết kịch bản kinh tế", "dựng 2 phút đầu", "video giải thích vì sao"); or reviews one ("tăng tempo", "nhạc nhỏ lại", "tôn giọng lên", "tiết chế sfx", "cần hình ảnh thật").
---

# Papercut explainer

A sourced script in a fixed storytelling voice -> the user's own TTS voice -> papercut animation mixed with real footage and article pages -> a quiet music bed.

**Real images carry the facts. Papercut carries what is imagined** (the hypothetical flat, the crowd, the choice).

Talk to the user in their language. Files and code are English; narration and on-screen text are Vietnamese.

## Stages

| # | Do | Move on when |
|---|---|---|
| 1 | Consult on the script: references/script.md, "Consult first" | user picks an angle |
| 2 | Research into facts.md, then outline, then script.txt | `script_check.py` has 0 FAIL and the user accepts the script |
| 3 | Set up the user's voice (below), voice one paragraph, then the rest | user likes the sample |
| 4 | Pictures: references/picture.md | every shot in the plan has a source or a papercut scene |
| 5 | Music and mix: references/sound.md | voice 18-22 dB above the music |
| 6 | Render, look at every second (`qa.py`), fix, show | user watches |

Build the first two minutes, get the look accepted, then build the rest. "First two minutes" means the opening paragraphs of the accepted script, word for word.

Once accepted, the script is fixed. If research shows a line is wrong, show the old line, the new line and the source, and ask before voicing it.

## Voice: always the user's own

The skill ships with no voice. `project.json` has an empty `voice_id` and `voice.py` stops until it is filled in.

1. Ask which service they use (`elevenlabs`, `vibi`, or `files` for their own recordings) and for their voice ID. Never reuse a voice ID found in another project or in memory.
2. No ID at hand: `voice.py <project> voices` lists the voices in their ElevenLabs account. Vibi needs an ID from ElevenLabs' public shared library.
3. The user puts the key in `<project>/.env` themselves (`ELEVENLABS_API_KEY=` or `VIBI_API_KEY=`). Never print it or ask for it in chat.
4. A cloned voice needs its owner's permission.

Speech costs credits: voice `p01` alone first. Start at speed 1.16, stability 0.75; tune by ear with the user, since every voice has its own pace.

## Commands

Run from the skill folder. PY = `uv run -q --with numpy --with scipy --with librosa python3`

```bash
python3 scripts/new_project.py <project> "<channel name>"      # then: cd <project>/studio && npm install
python3 scripts/script_check.py <project>/script.txt
python3 scripts/voice.py <project> beats [--paragraphs 14]      # script.txt -> beats.json
python3 scripts/voice.py <project> tts [p01 p02]                # only voices new or changed paragraphs
uv run -q --with numpy --with mlx-whisper python3 scripts/voice.py <project> build   # faster-whisper off Apple silicon
python3 scripts/footage.py search "<query>"                     # lists Creative Commons clips only
python3 scripts/footage.py get <project> <id> <start> <seconds> <name>
uv run -q --with playwright python3 scripts/capture_page.py <project> <url> <name> "<phrase>" ["<phrase>"]
cd <project>/studio && npx tsc --noEmit -p . && npx remotion render src/index.tsx Video ../render/picture.mp4 --muted
PY scripts/mix.py <project>                                     # -> render/mix.wav
python3 scripts/qa.py <project> v1                              # joins, makes 1 fps sheets, prints loudness
```

Needs: ffmpeg, node, uv, Google Chrome. Remotion is free for individuals and small companies; larger ones need its licence.

## Report honestly

Say what was not checked. You cannot hear the audio, so give the measured levels and ask the user to listen. List every wording change, every unverified number, and any named company on screen. Never publish unless asked; hand over credits.md for the description.

## Common mistakes

| Mistake | Instead |
|---|---|
| Writing the draft before the user has picked an angle | Give 2-3 angles and your recommendation first |
| Blanks such as [A] triệu in a draft | Research first; drop a number that has no source |
| Stating a forecast as something that has happened | Say who forecasts it and for when |
| Timing scenes with typed seconds | `at('p03', 'sắp sụp')`, so a re-voiced line keeps its sync |
| Generic stock when a sentence has no picture | A papercut scene or the page that states it |
