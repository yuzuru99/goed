# Goed

Goed helps **parents and teachers of children aged 6–11** understand the rule behind a mistake in short-answer homework. A child who writes “goed” instead of “went” may be following a rule, not being careless. Goed looks for that rule, predicts the child's next wrong answer when a new test question is available, and gives up to three practice questions that help the child notice the pattern.

![The Goed misfits screen, showing two of Noah’s answers beside their close-up photos](docs/goed-app.png)

**Demo video: coming later.**

## How it works

1. **Read the page.** Step 5 reads a homework photo and records each question and the child's exact answer, including mistakes.
2. **Find candidate rules.** Two independent Step 5 questions work through the page on paper and propose up to three rules each, written as small `s => text` functions that predict what the child would write.
3. **Check the rules.** Goed runs those functions in a QuickJS sandbox and compares their outputs with the page. The first rule confirmed on every item wins and cancels the other question. Otherwise the better nearly-right rule goes back for feedback, with two questions again, for at most two rounds. An “all right” claim needs both replies when local code cannot check every answer, and a verified fitting rule always beats that claim.
4. **Make a testable guess.** Goed chooses a new question where a candidate rule gives a wrong answer. When two rules fit, it chooses a question on which their predictions differ.
5. **Practise.** Up to three questions expose the difference between the rule and the correct approach, with a prompt that helps the child notice it independently.

Goed reports whether a rule fits, nearly fits, does not fit, or whether the page is already correct or unreadable. Arithmetic, decimal, clock, and known past-tense answer keys are also checked locally. When every answer is locally calculable and every answer is right, Goed returns `right` without asking Step 5.

**What only Step 5 can do:** read the handwriting in a photo, propose candidate rules, and propose new questions. Goed’s own code checks every rule, enforces sandbox limits, verifies known answer keys, and chooses the guess and practice items. The API key stays on the server and is never sent to the browser. Photos are not stored.

## Comparison

The benchmark gives Step 5 and a fixed list of published textbook mistakes the same page-only input, sandbox, and fit thresholds. It then checks how many new wrong answers each side predicts exactly. The textbook list cannot read a photo, so the photo comparison gives it the perfect reading and says so in the report.

| Measure | Result |
|---|---|
| Next wrong answers predicted | Pending the live run |
| Photo answers read exactly | Pending the live run |
| Every failed page and why | [bench/results.md](bench/results.md) |

Until the sealed final inputs and live replies are available, `npm run bench` says that there are no saved replies yet. The final report keeps bad pages in the open rather than averaging them away.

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

Open <http://localhost:3000>. Set `PORT` to use a port other than 3000.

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

The sample pages and their children are **made up**. No real child’s homework is included. Some handwritten digits in the generated pages come from **MNIST**, created by **Yann LeCun** and **Corinna Cortes**, licensed under **CC BY-SA 3.0**.

The app serves its fonts locally:

- **Andika** — SIL Open Font License 1.1. [License](docs/licenses/andika-OFL-1.1.txt).
- **Schoolbell** — Apache License 2.0. [License](docs/licenses/schoolbell-Apache-2.0.txt).

## What it cannot do yet

- It is for one short-answer page at a time, not worksheets with long working, essays, or many-part word problems.
- It handles English language items and the arithmetic, decimal, rounding, comparison, and clock formats shown in the samples; it is not a full curriculum.
- An unclear photo can still be misread. An adult must check and correct the reading before trusting a rule.
- It looks for one consistent rule. A page made from several unrelated mistakes may correctly return “no single rule”.
- It is a guided explanation, not a replacement for a teacher or tutor.
- Reading your own photos needs a network connection, a valid Step 5 key, and account credit.
