# Goed

Goed helps **parents and teachers of children aged 6–11** understand the rule behind a mistake in short-answer homework. A child who writes “goed” instead of “went” may be following a rule, not being careless. Goed looks for that rule, predicts the child's next wrong answer when a new test question is available, and gives up to three practice questions that help the child notice the pattern.

**Result:** on 34 pages sealed before the run, Goed predicted 239 of 239 next wrong answers. A list of 363 known mistakes, without Step 5, predicted 151. [See the comparison](#comparison).

[Watch the walkthrough](https://youtu.be/8Dx64Hcx9lA)

![The Goed misfits screen, showing two of Noah’s answers beside their close-up photos](docs/goed-app.png)

## How it works

1. **Read the page.** Two independent Step 5 readings record each question and the child's exact answer, including mistakes. Goed’s own code compares them and marks differences for an adult to settle.
2. **Find candidate rules.** Two independent Step 5 questions work through the page on paper and propose up to three rules each, written as small `s => text` functions that predict what the child would write.
3. **Check the rules.** Goed runs those functions in a QuickJS sandbox and compares their outputs with the page. The first rule confirmed on every item wins and cancels the other question. Otherwise the better nearly-right rule goes back for feedback, with two questions again, for at most two rounds. An “all right” claim needs both replies when local code cannot check every answer, and a verified fitting rule always beats that claim.
4. **Make a testable guess.** Goed chooses a new question where a candidate rule gives a wrong answer. When two rules fit, it chooses a question on which their predictions differ.
5. **Practise.** Up to three questions expose the difference between the rule and the correct approach, with a prompt that helps the child notice it independently.

Goed reports whether a rule fits, nearly fits, does not fit, or whether the page is already correct or unreadable. Arithmetic, decimal, clock, and known past-tense answer keys are also checked locally. When every answer is locally calculable and every answer is right, Goed returns `right` without asking Step 5.

**What only Step 5 can do:** read handwriting in a photo and propose candidate rules and new questions. Goed’s own code compares the two readings, marks differences for an adult, checks every rule, enforces sandbox limits, verifies known answer keys, and chooses the guess and practice items from Step 5’s proposals. The API key stays on the server and is never sent to the browser. Photos are not stored.

## Comparison

The sealed benchmark gives Step 5 and a fixed list of 363 known mistakes, from research and classroom experience, the same 34 page-only inputs, sandbox, and fit thresholds. It checks exact new wrong answers, false rule claims, reading errors, time, and price. The textbook list was written with the practice pages in view.

| Measure | Step 5 | Textbook |
|---|---:|---:|
| Next wrong answers, all rule pages | 239/239 | 151/239 |
| Common mistakes | 140/140 | 90/140 |
| Unusual mistakes | 99/99 | 61/99 |
| Pages without a rule or all right, called correctly | 9/9 | 7/9 |
| Median time per page | 32.98 s | Not reported |
| Average price per page | $0.0335 | $0 (local) |
| Photo answers read exactly | 83/95 | Cannot read photos |
| Misread photo answers marked for the adult | 5/13 | — |
| Next wrong answers from photos, nobody looking | 80/100 | Cannot read photos |
| Next wrong answers from photos, adult settled marked answers | 90/100 | Cannot read photos |

The textbook list cannot read a photo. When we typed the answers in for it without a single reading mistake, it predicted 100 of 100: all ten photos show mistakes that are on the list, so they test the reading, not the rules. The weak spot is digits written back to front, where both readings can make the same mistake and no disagreement is marked.

On the practice pages, JSON mode without thinking predicted 91 of 226 next wrong answers; working on paper first predicted 224 of 226. The photo tests also changed the app: the reader quietly calculated right answers instead of copying wrong ones, so Goed now compares it with a mark-by-mark copyist and asks an adult to settle disagreements.

The page results and every failed page are in [bench/results.md](bench/results.md). The first set, run before the second reading was added, is archived in `bench/first-photos/` and predicted 74 of 100 next wrong answers.

## Run it in two minutes

Requires **Node.js 20 or newer**. There is no build step.

### Without a key

The five saved sample pages work offline:

```sh
npm install
npm start
```

Open <http://localhost:3000> and choose a sample. Uploading your own photo without a key gives a clear message.

### With a key for your own photos

Set `STEP_API_KEY` in the same terminal before starting the server.

**Windows PowerShell**

```powershell
npm install
$env:STEP_API_KEY="your-key-here"
npm start
```

**macOS or Linux**

```sh
npm install
export STEP_API_KEY="your-key-here"
npm start
```

Open <http://localhost:3000>. Set `PORT` to use a port other than 3000. Goed listens only on `127.0.0.1` by default; for a phone in the same network set `HOST=0.0.0.0`, but **warning: anyone on that network can use the server and spend your Step 5 credit**.

### Tests and benchmark

```sh
npm test
npm run bench
```

`npm test` and `npm run bench` never call the network. `npm run bench` prints the saved-reply comparison and rewrites `bench/results.md`.

The live commands need `STEP_API_KEY` and credit in the Step 5 account:

```sh
npm run bench:try
npm run bench:live
```

`bench:try` asks about two pages and one photo. `bench:live` asks about all pages and photos two pages at a time, reuses anything the try run already saved, saves every reply immediately, and resumes after an interruption. The report counts cancelled questions and notes that the service may bill tokens written before cancellation.

## Who made what

- **Step 5** reads photos and finds candidate rules when the app runs.
- **Step Code** wrote the application, engine, tests, and benchmark code.
- **Claude** helped with the plan, made the design pictures, the sample pages and the test pages, and reviewed the code.

## Samples, digits, and fonts

The sample pages and their children are **made up**. No real child’s homework is included. Some digits in the test photos are real handwriting from **MNIST**, created by **Yann LeCun** and **Corinna Cortes** and licensed under **CC BY-SA 3.0**; other digits come from the fonts Schoolbell, Indie Flower, Patrick Hand, Reenie Beanie, Nanum Pen Script and Just Me Again Down Here, or were drawn as vector strokes with Google Stitch.

The app serves its fonts locally:

- **Andika** — SIL Open Font License 1.1. [License](docs/licenses/andika-OFL-1.1.txt).
- **Schoolbell** — Apache License 2.0. [License](docs/licenses/schoolbell-Apache-2.0.txt).

## What it cannot do yet

- It is for one short-answer page at a time, not worksheets with long working, essays, or many-part word problems.
- It handles English language items and the arithmetic, decimal, rounding, comparison, and clock formats shown in the samples; it is not a full curriculum.
- An unclear photo can still be misread; disagreements between the two readings are marked for an adult to settle.
- Digits written back to front can make both readings produce the same wrong answer, so no disagreement is marked for an adult.
- It looks for one consistent rule. A page made from several unrelated mistakes may correctly return “no single rule”.
- It is a guided explanation, not a replacement for a teacher or tutor.
- Reading your own photos needs a network connection, a valid Step 5 key, and account credit.
