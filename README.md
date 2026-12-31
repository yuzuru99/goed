# Goed

Goed finds the rule behind a child's mistakes. **Parents and teachers of children aged 6–11** photograph one page of short-answer homework. Goed works out what the child is really doing, predicts the next wrong answer so it can be tested, and gives questions that help the child notice it.

[Watch the walkthrough](https://youtu.be/8Dx64Hcx9lA)

**Result:** on 34 pages sealed before the run, Goed predicted 239 of 239 next wrong answers. A list of 363 known mistakes, without Step 5, predicted 151. [See the comparison](#comparison).

![The Goed misfits screen, showing two of Noah’s answers beside their close-up photos](docs/goed-app.png)

## The problem

A red pen shows which answers are wrong. It does not show why. A child who writes “goed” instead of “went” is often following a rule, not being careless, and the same rule will produce the next wrong answer too. More practice of the same kind often does not help until somebody finds that rule. Working it out from ten answers takes time and practice.

With Goed, the adult gets three things: the rule in plain words, a new question that shows whether the rule is true, and up to three questions on which the rule fails.

## Roles

| Role | What they do |
|---|---|
| **Parent or teacher** | Takes the photo, settles the answers that Goed marks as unsure, asks the child one new question, and types in what the child wrote. |
| **Child** | Answers that question and the practice questions on paper. The child does not need the app. |
| **Step 5** | Reads the handwriting, proposes the rules, and suggests new questions. |
| **Goed’s own code** | Tests every rule against every answer, decides whether it fits, and chooses the question to ask. |

## Examples

These three pages are in the walkthrough. The results come from that live run with Step 5 on 1 January 2027. The children are made up: each one answers by the rule that their page was made with.

| Page | The child wrote | What Goed found | The test |
|---|---|---|---|
| Nora, subtraction | `611 - 112 = 500`<br>`782 - 437 = 350` | She writes 0 in a column when the top digit is smaller. | `512 - 238`: Goed guessed **300**, and Nora wrote 300. The right answer is 274. |
| Finn, clock times | `10:30 + 50 = 10:80`<br>`2:40 + 45 = 2:85` | He adds the minutes and never starts a new hour. | `5:20 + 45`: Goed guessed **5:65**, and Finn wrote 5:65. The right answer is 6:05. |
| Ivy, subtraction | `58 - 15 = 34`<br>`47 - 39 = 21` | No single rule. Her answers are off by a different amount each time. | None. Goed says so, and suggests asking Ivy to say her steps out loud. |

Try it yourself: without a key, open the samples Mia, Leo, or Ada. With a key, upload `bench/photos/photo-21.jpg` and compare with its line in [bench/results.md](bench/results.md).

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

The photo tests changed the app: the reader quietly calculated right answers instead of copying wrong ones, so Goed now compares it with a mark-by-mark copyist and asks an adult to settle disagreements.

The page results and every failed page are in [bench/results.md](bench/results.md). The first set, run before the second reading was added, is archived in `bench/first-photos/` and predicted 74 of 100 next wrong answers.

## What each model does

| Model | In the app | In building it |
|---|---|---|
| **Step 5** | Reads each photo twice, once as a reader and once mark by mark. Then two independent questions look for the rule: each works on paper first and returns rules as small functions, new questions, and a hint for each. | The model that Step Code CLI ran on. |
| **Claude** | Not used. | Helped with the plan and this README, made the design pictures, the sample pages and the test pages, and reviewed the code. |

## What Step Code built

Step Code wrote the application, the engine, the tests, and the benchmark.

- **Step Code Desktop** built the engine, the sandbox, the server, and every screen from the photo to the practice page.
- **Step Code CLI** built the measured Step 5 settings, the second reading of each photo, the list of 363 mistakes, and the sealed comparison.

Each task had acceptance criteria, a test that failed first, the change, and a retest. All of them are in [docs/worklog.md](docs/worklog.md). Two examples:

- **A change and its reason.** The rules call used JSON mode. The saved replies showed 0 thinking tokens, and Goed predicted 91 of 226 next wrong answers on the practice pages. Step Code moved the JSON to the end, after work on paper: 224 of 226.
- **A test and a retest.** After a module moved, every Node test passed, but the app did not start in a browser. Step Code added a test that loads each file as a browser would, watched it fail, fixed the import, and ran everything again. There are 574 tests now.

## Setup: run it in two minutes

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
