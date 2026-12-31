# Goed: what we build and when it is done

Goed is for parents and teachers of children aged 6 to 11. They photograph one page of homework with short answers. Goed finds the one wrong rule behind the child's mistakes, proves it by guessing the child's next wrong answer when a new test is available, and gives up to three questions that make the child notice.

The name: a child who writes "goed" instead of "went" is not careless. The child is following a rule.

## How it works

1. **Read.** Step 5 looks at the photo and returns every item with exactly what the child wrote, mistakes included. The unchanged reader and a separate mark-by-mark copyist run at the same time in JSON mode with high effort. Local code normalises questions, joins copyist marks, accepts agreement, marks disagreements with both readings, and keeps one-sided lines and blank/answer conflicts. If exactly one answer is the locally calculated right answer, the other is suggested; otherwise the reader’s is. One failed reading is used alone; Stop aborts both.
2. **Find.** Two independent Step 5 questions run at the same time. Each works through the page on paper, then writes up to three candidate rules, each as a small function `s => text` that returns what this child would write.
3. **Check.** Our own code runs each function on the page in a sandbox. The first reply with a rule confirmed on every item wins and cancels the other question. Otherwise the better nearly-right rule goes back for feedback, with two questions again, for at most two rounds. An `allRight` claim needs both replies when local code cannot calculate every answer; a verified fitting rule beats that claim.
4. **Guess.** Step 5 proposes new items with their right answers. Our code runs the rule on them and picks one where the rule gives a wrong answer. When two rules are left, it picks an item on which they differ.
5. **Practise.** Up to three items on which the wrong rule and the right answer are far apart, with a way for the child to notice it alone. If none are available, the screen says so instead of promising practice.

## Outcomes for a page

| Outcome | When | What the adult sees |
|---|---|---|
| `fits` | one rule gives every answer | the rule and the guess |
| `nearly` | one rule gives at least two thirds of the answers and at most three do not fit | "One rule fits 7 of Noah's 9 answers", then the cut-out of each item that does not fit, with the readings that are possible |
| `none` | both questions found no rule and no nearly-right rule remains | "There is no single rule behind this page", and what to do instead |
| `right` | every answer is locally calculable and right, or both replies say `allRight` and local calculation knows no wrong answer | "Nothing to fix here" |
| `unreadable` | fewer than four answers could be read | what to do for a better photo, and a way to type the answers |

## Technical frame

- Node 20 or newer. One server file with the built-in `http` module, plain JavaScript modules, plain HTML and CSS in the browser. No build step. The server's only runtime dependency is `quickjs-emscripten`; font packages supply local static assets.
- The server listens on `127.0.0.1` by default. `HOST=0.0.0.0` deliberately exposes it to the local network for a phone; the README warns that anyone on that network can use the key-backed server.
- Must work on Windows and on Linux. `npm install`, `npm test`, `npm start`.
- Step 5 is called from the server only: `POST https://api.stepfun.ai/v1/chat/completions`, model `step-5`, key from the environment variable `STEP_API_KEY`. Photos go in as a base64 data URL with `detail: "high"` (the default `low` is too coarse for handwriting). Reading keeps `response_format: {"type":"json_object"}`, `reasoning_effort: "high"`, and its original 150-second limit for both the reader and copyist. Rules use the measured paper-first prompt, `reasoning_effort: "high"`, `max_tokens: 18000`, no `response_format`, and a 200-second limit. The JSON is taken from the last fenced block; without a fence, the last complete JSON object in the text is used. A cut-off reply or one without complete JSON counts as finding nothing.
- Two questions may fail independently. One usable reply is enough; if both fail, the existing clear key, credit, busy, timeout, or server messages reach the adult. Stop aborts both upstream calls.
- Where every right answer can be calculated, an all-right page returns `right` without asking Step 5. Otherwise a locally known wrong answer vetoes an `allRight` claim, and both replies must agree before that claim wins. The progress screen says that most pages take about half a minute and hard ones can take two minutes or more.
- The key never reaches the browser, a log or the repository. Photos are not stored.
- Functions written by the model run in QuickJS with a 200 ms limit per item, a shared one-second checking budget per diagnosis, and a memory limit of 16 MB. They see nothing of Node: no `process`, no `require`, no `fetch`. A function that contains three or more of the page's own answers as literals is refused, because it remembers the page and explains nothing. Browser answer keys live in `public/answers.js`; `lib/` is not exposed by the static server.

## Files

```
server.js            http server, static files, the three routes
lib/step5.js         one function that calls Step 5: timeout, one retry, clear errors
lib/sandbox.js       runs a function on a list of items, safely
lib/diagnose.js      the loop: find, check, send back what does not match, decide the outcome
lib/questions.js     picks the guess and the three practice items
lib/prompts.js       the texts for Step 5
public/              index.html, app.js, style.css, samples/
samples/*.json       recorded replies of Step 5 for the sample pages
test/*.test.js       node --test
```

## Routes

- `POST /api/read` with `{image}` or `{sample}` gives `{name, items: [{q, a, unsure, alternatives}], subject, readings: {reader, copyist}}`; uploaded photos use two readings, saved samples are unchanged
- `POST /api/diagnose` with `{items, sample?}` gives `{outcome, rule, steps, js, misfits: [{q, a, maybe}], guess: {q, child, right}, practice: [{q, child, right, notice}], rounds}`; `rounds` is at most 2
- `POST /api/answer` with `{diagnosis, answer}` gives `{holds, message}`; when two rules were left, it drops the one that the answer rules out

Every error comes back as `{error: {code, message}}` with a message an adult can act on.

## Without a key

The five sample pages work without a key, from their recorded replies of Step 5. Uploading an own photo without a key gives a clear message, never a crash. The checking code runs live in both cases.

## Done when: part 1, the engine

1. `npm test` passes on a fresh clone. The tests never call the network.
2. For all five sample pages the outcome is as expected: Mia `fits`, Leo `fits`, Ada `fits`, Noah `nearly` with exactly the two items 19 + 27 and 39 + 37 as misfits, Sam `none`.
3. An endless loop in a function ends within a second and counts as "does not match". `process`, `require` and `fetch` are undefined inside the sandbox.
4. A function that lists the page's answers is refused.
5. With fake Step 5 questions that answer wrongly in round 1 and correctly in round 2, the loop ends with `fits` and `rounds: 2`. With one that never gets there, it stops after two rounds and four questions. The first confirmed fitting reply cancels the other question.
6. A reading reply that is not JSON, a timeout, and the statuses 401, 402 and 429 each give their own clear message. A rules reply without usable JSON counts as no rule. One failed question is harmless if the other answers.
7. When a suitable new item exists, the guess is an item on which the rule gives a wrong answer and which is not on the page. If no new question tests the rule, the rule screen says so and asks for another example instead of failing. Practice items are different from the guess.
8. When two rules fit the page, the guess separates them, and the child's answer drops the wrong one.

## Done when: part 2, the screens

1. The screens follow `design/`: start, check the reading, the misfits, the rule and the guess, practice, no single rule. They work at 390, 820 and 1280 pixels wide without sideways scrolling.
2. The flap opens with the button and with the keyboard, and it respects reduced motion.
3. An adult can correct every reading. A correction starts the check again.
4. While Step 5 works, the page says what it is doing in plain words, and it can be stopped.
5. "Print a page" prints only the three questions, without answers.
6. Validation questions stay on one line at 360, 390, 768, 1024, and 1280 pixels, with smaller type for longer questions.

## Done when: part 3, the comparison

`npm run bench` replays `bench/replies/` without a key or network, prints the comparison tables, and writes `bench/results.md`. With no saved replies it says so. `npm run bench:live` asks Step 5 and resumes interrupted runs; `npm run bench:try` asks about two pages and one photo. Live pages run two pages at a time, at most four requests run at once, and busy responses are waited out. Replies are saved as they arrive. Made-up replies exist only in `test/`.

The final page inputs are `bench/pages.json` and `bench/next.json`; the final photo inputs are `bench/photos.json` and `bench/photos/*.jpg`. `bench/SEALED.md` records their SHA-256 sums so the comparison code is fixed before the final answer key arrives. The first ten photos and replies are archived in `bench/first-photos/` and are not part of the final result. When `photos.json` is absent, `npm run bench` scores pages only and says the second photo set is missing. `.gitattributes` keeps every file under `bench/` byte for byte on Windows. Both sides see only the page: Step 5 runs the app's actual engine; the model-free side runs committed `bench/textbook.js` through the same check and thresholds. Each textbook function gets its own 1000 ms budget; a missing subject list (`No textbook list for subject …`), refused function, or thrown function stops the run with a clear sentence. Equally fitting textbook rules vote on each new question, and a tie keeps the first rule's answer.

Live photo mode asks the unchanged reader and copyist together through `lib/read-page.js`, exactly as `/api/read` does, and saves both raw replies. Replay compares those saved replies locally. Photo scores separate exact readings, marked and unmarked misreads, and right answers marked unsure. End-to-end photo prediction is reported without correction and after an adult settles only marked readings from the key; a changed reading gets its own saved diagnosis questions. The textbook cannot read a photo and is given the perfect reading.

The score counts exact next wrong answers, including every expected photo next question even when the outcome predicts nothing. Photo readings match by question text first, then remaining positions; unmatched items are misread. The report separates common and unusual mistakes, audits no-rule/all-right claims, and reports photo reading errors, marked-answer correction, and both end-to-end photo scores. The overview counts only the 25 ruled pages for both sides and the nine no-rule/all-right pages; photos have their own section. Every wrong page has one line naming the child’s real rule rather than a list of missed answers; each photo with a problem appears once and is explained in plain words without a photo-key rule label. Step 5 time is the longest finished reply per round, summed across rounds, plus the longer reading; gaps between resumed runs are excluded. Machine-dependent textbook milliseconds are omitted. Per-page and total tokens and price use $1.00 per million input and $2.70 per million output tokens, thinking included. Cancelled questions are counted below that table, with a note that the service may bill tokens written before cancellation. A fresh-checkout regression runs `npm run bench` twice without a key and requires byte-identical output equal to the committed `bench/results.md`.
