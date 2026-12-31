# Goed

Goed helps parents and teachers of children aged 6–11 understand the rule behind a mistake in short-answer homework. A child who writes “goed” instead of “went” may be following a rule, not being careless. Goed looks for that rule, predicts the child's next wrong answer, and suggests three questions that help the child notice the pattern.

## How it works

1. **Read the page.** Step 5 reads a homework photo and records each question and the child's exact answer.
2. **Find candidate rules.** Step 5 proposes up to three rules, each written as a small `s => text` function that predicts what the child would write.
3. **Check the rules.** Goed runs those functions in a QuickJS sandbox and compares their outputs with the page. Mismatches go back to Step 5 for up to four rounds; the model cannot simply declare itself correct.
4. **Make a testable guess.** Goed proposes a new question where a candidate rule gives a wrong answer. When two rules fit, it chooses a question on which their predictions differ.
5. **Practise.** Three questions expose the difference between the rule and the correct approach, with a prompt that helps the child notice it independently.

Goed reports whether a rule fits, nearly fits, does not fit, or whether the page is already correct or unreadable. Arithmetic and 12-hour clock answer keys are also checked locally.

## Run it

Requires Node.js 20 or newer.

```sh
npm install
npm start
```

Open <http://localhost:3000>. The saved sample pages work without an API key. To read your own photos, set `STEP_API_KEY` before starting the server:

```sh
# macOS / Linux
export STEP_API_KEY=your-key-here
npm start
```

```powershell
# Windows PowerShell
$env:STEP_API_KEY="your-key-here"
npm start
```

The key is used only by the server and is never sent to the browser. Photos are not stored. Use `PORT` to change the default port of 3000.

Run the tests with:

```sh
npm test
```

The tests use recorded or fake Step 5 responses and do not call the network.

## Still missing

- **Screens:** the complete responsive flow described in `docs/spec.md`, including reading corrections, progress, cancellation, and print-only practice.
- **Comparison without Step 5:** `npm run bench` and `bench/results.md`, comparing next-wrong-answer predictions against a fixed list of textbook mistakes.
- **Demo video:** a short walkthrough of a real or saved homework page, from photo to practice.
