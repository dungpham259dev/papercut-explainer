# Script: consult, then write in this voice

Read examples/ai-nhuong-bo-truoc/kich-ban.txt in full before advising or writing. It is the accepted voice. Copy how it speaks, not its housing topic or its chapter order.

## Consult first
Reply with these, in this order, and wait:
1. **The belief to break**: what most viewers think, and what the numbers may show instead (mark guesses as guesses).
2. **Two or three angles**, each as one question the video answers, with the ordinary person whose problem it is.
3. **Your pick and why**, plus the one risk (thin data, legal, dated).
4. **At most four questions** only the user can answer: what they really think, a true story they know, who watches, length, what to avoid.

If the user says "just write it", still send items 1-3 in a few lines, take your own pick, and go on to research.

If they bring a draft: list what works, what drags and which claims look wrong. Then rewrite. Keep their facts and opinion; the voice below replaces the wording.

## Research
facts.md holds one row per number or claim: claim | exact source sentence | URL | date | status (`reported`, `forecast`, `unverified`).
- Open the page; a search snippet is not a source.
- Two sources that count differently: pick one, name it on screen, never blend them.
- `forecast`: the narration says who and for when.
- `unverified`: leave it out, or attribute it aloud ("Theo lời môi giới...") and tell the user.
- Redo every calculation and write its assumptions in facts.md.

## Shape
1. **A real, small case with a price** (one flat, one shop, one salary). No greeting, no "in this video".
2. **The obvious conclusion**, treated fairly: "Mà nghĩ thế cũng có lý." Then the number behind it.
3. **The number that does not fit.** One short line states the clash: "Bán ít đi bảy phần mười, mà bảng giá gần như không nhúc nhích."
4. **Two or three questions**, the last one being the video's.
5. **Channel name**, one line.
6. **One made-up unit followed to the end** (a 4 billion flat), said to be hypothetical. The viewer sits in each party's seat in turn as "bạn".
7. **In each seat**: want -> obstacle -> the way out they pick. Each way out opens the next seat.
8. **The viewer's objection**, asked aloud and answered.
9. **Where experts disagree**, said plainly, including who profits from which view.
10. **Answer the opening question.** Then something to do with it: a sum, a short list of questions to ask yourself.
11. **Return to the opening case**, a line of disclaimer, one specific question for the comments.

## The voice
A calm friend who has done the sums. Never a lecturer, a news reader or a hype man.

| Trait | In the accepted script |
|---|---|
| Connected sentences, joined by mà, thì, nên, còn, rồi | "Năm nay chủ nhà chịu bớt tới hai tỷ, mà vẫn khó tìm người mua." |
| Short line only to land a turn | "Vậy là giá đã giảm rồi." once per section, after longer lines |
| Everyday verbs, few adjectives | "nhân viên ngồi nhìn nhau", "tính đi tính lại vẫn chưa đủ tiền trả lãi" |
| Numbers become daily life at once | "Phòng bán hàng vắng thêm một tháng là thêm một tỷ nữa." |
| One physical image, reused later | nín thở dưới nước -> ngoi lên -> mất thêm một nguồn hơi |
| Says who is speaking and why | "Nghe ý kiến này thì nên nhớ họ sống bằng nghề bán nhà." |
| Fair to both sides | "Đỡ thật. Nhưng..." |
| Dry humour from the facts | paying interest eight years before boarding the train |
| Ends a point and moves on | no moral, no summary of what was just said |

Write numbers as spoken words ("bảy mươi mốt phần trăm"). One paragraph = one thought = one voiced take, usually 1-4 sentences.

| Drifts out of the voice | Back in it |
|---|---|
| "Khoan, có khi nào mình tính sai không? Tính lại thử nhé." | "Tính cả tiền vận chuyển với tiền gia công thì khoảng chênh vẫn còn quá nửa." |
| "Đây là một lượng vàng. Còn đây cũng là một lượng vàng." | "Sáng nay ở Hà Nội, một người đi mua một lượng vàng cho đám cưới con phải trả..." |
| "Đó không phải là khủng hoảng, mà là cơ hội." | Say the second half only, with its number. |
| "Một cơn địa chấn đang rung chuyển thị trường." | The number that moved. |

## Before showing it
1. Run script_check.py.
2. Read it aloud, sentence by sentence. Rewrite any line a friend would not say across a table.
3. Check each paragraph follows from the one before because of `nhưng` or `cho nên`, not `và rồi`.
4. Check each number against facts.md.
5. Show the whole script, plus the unverified items and the one passage you are least sure of.
