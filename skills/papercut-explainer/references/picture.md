# Picture

## Plan before drawing
Write shots.md: narration phrase | real or papercut | what changes on screen | source. The state changes on the spoken word.

- **One stage.** One object stands for the subject (a price board, a tower) and returns with a new state. The viewer never relearns the scene.
- **Real for facts**: the place, and the page that prints the number, with the phrase highlighted as it is said.
- **Papercut for the hypothetical**: people, seats, sums, choices. Label it as an example.
- **Pace**: the opening cuts every 2-3 s. Later shots hold 3-6 s but something moves with the voice. One long hold, on the key turn.
- **Named projects**: footage of a real building next to a price or a bad claim needs a label such as "Hình minh họa". Avoid protest footage and readable faces.

## The studio
`studio/src/video.tsx` is the only file most videos need. It starts as an animatic that shows each paragraph as a card, so any script renders at once. Replace it scene by scene.

- `at('p03', 'sắp sụp')` = the second those words are spoken. Third argument = which occurrence. Add or subtract for lead: `at(...) - 0.1`.
- `SCENES`: `{from, el, wipe?}`; `el` gets `s`, the time in seconds of the whole video.
- `CUTS`: full-screen real material over the scenes. `video` (`over: true` keeps the papercut layer on top, for a price tag over a tower), `card` (photo-style frame for low-resolution or square clips), `page`.
- `kit.tsx`: Tower, PriceTag, Board, Person, Chair, Hills, Source, and motion helpers ramp, pop, swing, shake.
- examples/ai-nhuong-bo-truoc/scenesA.tsx and scenesB.tsx show finished scenes. Their times are typed seconds from an early cut: take the drawing, not the timing.

Look: paper #F0E6CF, ink #22302F, green #3E6B45, yellow #F2B632, red #D2422A only for the number that matters. Phudu for big words, Be Vietnam Pro for labels. No emoji.

## Real material
- `footage.py search` lists only clips marked Creative Commons on YouTube. The mark is the uploader's claim, so say so. Look at a contact sheet and use stretches without logos, captions or phone numbers; crop if needed (`--crop`).
- `get` cuts, grades and writes the credit line into credits.md.
- `capture_page.py` shoots the article at high resolution around a phrase and stores where the phrase is. Use the exact sentence behind the narration. Show the outlet and date (`source`).
- Stock sites: read the licence of the clip itself. Skip "restricted" or "editorial" ones.

## Check
Look at every sheet qa.py makes, then full-size frames of each text-heavy shot: overlap, cut-off page text, low contrast, labels on faces, an empty frame longer than 1 s, a number that appears before it is spoken.
