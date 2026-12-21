# Sound

The voice leads. Music is felt more than heard. Silence and a few hits mark the turns.

- **Level**: mix.py prints voice minus music. Aim for 18-22 dB while speaking; master -14 LUFS.
- **One track, three entries**: muffled in the opening, open on the channel name, last entry on the final turn. Set `title` and `reveal` in mix.json.
- **Drop the music** for the line that states the clash (`quiet`).
- **Effects: at most 7 in two minutes**, only on a price cut, the key number, the title, the reveal. None for text appearing or for cuts.
- **Choosing**: offer 2-3 tracks mixed under the real voice. Calm, curious, light rhythm; no epic drums or sad piano. Kevin MacLeod (incompetech.com) is CC BY 4.0 and needs a credit line; check any other licence.

mix.json:
```json
{"music": "music/track.mp3", "under": 20,
 "title": ["p07"], "reveal": ["p14"],
 "quiet": [[["p05"], ["p06"]]],
 "cues": [{"at": ["p03", "bảy mươi mốt"], "sound": "hit", "gain": -14}]}
```
`quiet` is a list of [from, to] pairs. A time is `["p03"]` (start of the paragraph) or `["p03", "phrase"]`. Built-in sounds: `hit`, `thud`, `riser` (ends at its time); or a file such as `sfx/stamp.wav`.

"Nhạc nhỏ" can mean the music should be lower or that it is too low. If the sentence does not settle it, state which one you took.
