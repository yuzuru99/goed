# Worklog

## Part 1, step 1: tests first

- Task: write the engine tests from “Done when: part 1” before implementation.
- Changed: added `package.json`, `.gitignore`, and tests for the sandbox, question choice, diagnosis loop, Step 5 errors, and the five sample outcomes.
- Test before: `npm test` failed with `ERR_MODULE_NOT_FOUND` for `lib/diagnose.js`, `lib/questions.js`, `lib/sandbox.js`, and `lib/step5.js`; 0 passed, 5 test files failed.
- Test after: not run yet; implementation is the next step.

## Part 1, step 2: engine

- Task: build the sandbox, diagnosis loop, question choice, Step 5 client, prompts, server, and sample fixtures.
- Changed: added the six engine modules, `server.js`, recorded sample replies, and the dependency lockfile. The sandbox runs each item in QuickJS with a 200 ms limit and a 16 MB limit. The diagnosis loop retries at most four rounds and accepts one named slip.
- Test before: the first implementation run passed 9 of 21 tests. Failures included a bad QuickJS function type check, a question-filter variable error, and missing sample files.
- Test after: `npm test` passes 21 of 21 tests. The five sample outcomes are Mia `fits`, Leo `fits`, Ada `fits`, Noah `nearly`, and Sam `none`.

## Part 1, step 3: samples

- Task: create the five 1200-pixel sample photos and recorded Step 5 replies with parent-friendly steps, new items, right answers, and notices.
- Changed: added `public/samples/*.jpg` at 900 × 1200 and JPEG quality 80, and completed the five recorded replies. All ten of Ada's answers follow the same clock rule.
- Test before: sample JSON existed, but the public sample photos had not been created.
- Test after: all arithmetic and clock proposal answers were independently recalculated and matched; Leo's six past-tense answers were checked against a fixed correct list. Every working sample produces a new wrong guess and three practice items.

## Part 1, step 4: route smoke test

- Task: start the server without a key and call all three API routes for every sample.
- Changed: no code changes were needed after the smoke test.
- Test before: the server had not been started through its HTTP routes in this step.
- Test after: `/api/read`, `/api/diagnose`, and `/api/answer` all returned HTTP 200 for Mia, Leo, Ada, Noah, and Sam. Outcomes were `fits`, `fits`, `fits`, `nearly`, and `none`; Noah's misfits were exactly `19 + 27` and `39 + 37`. An own photo without a key returned HTTP 400 with the clear `NO_KEY` message.

## Part 1, step 5: final validation

- Task: verify a clean dependency install, run the full test suite, and audit the repository state.
- Changed: no production code changes; recorded the final validation here.
- Test before: the engine and route smoke tests were passing.
- Test after: `npm ci && npm test` passed 21 of 21 tests with 0 failures; `npm ci` reported 0 vulnerabilities. `git diff --check` was clean, the working tree was clean, and the four commit messages contain no co-author lines. `uji/` and `design/` remain ignored and untracked.

## Review fixes

### 1. Real Step 5 response envelope

- Test before: the new envelope test failed because `callStep5` returned `choices[0].message.content`'s envelope instead of the JSON object inside the message text.
- Changed: parse the chat-completions envelope, require text content, and parse that text as JSON; updated successful fakes to use the real envelope shape.
- Test after: `npm test` passed 22 of 22 tests.

### 2. Do not stop at the first nearly-right rule

- Test before: the new regression failed with `nearly` on round 1 even though round 2 contained a full rule.
- Changed: keep the best nearly-right candidate while later rounds run; return `nearly` only after four rounds or when Step 5 has no better candidate.
- Test after: `npm test` passed 23 of 23 tests; the new case now returns `fits` on round 2.

### 3. Richer feedback for Step 5

- Test before: the new feedback test failed because the second request had no `candidate` and its misfits had no `child` outputs.
- Changed: include the candidate rule, steps, and function plus each misfit's actual output and error in the next request and prompt.
- Test after: `npm test` passed 24 of 24 tests.

### 4. Equivalent rule wordings

- Test before: the new equivalent-wording test failed with no guess because two candidates were always required to disagree.
- Changed: when all candidates produce the same outputs on the proposed items, choose the guess and practice from their shared behaviour while retaining each wording.
- Test after: `npm test` passed 25 of 25 tests; equivalent rules now produce a guess and three practice items.

### 5. False answer-literal refusals

- Test before: the new arithmetic test was refused on a page with answers `2, 1, 10, 0, 5, 7` because `% 10`, `p[0]`, and `p[1]` were counted as remembered answers.
- Changed: ignore bracketed index expressions and numbers used directly after `%` when scanning for numeric answer literals; quoted answer lists are still refused.
- Test after: `npm test` passed 26 of 26 tests.

### 6. Shared page timeout

- Test before: the new 10-item, 3-rule, 4-round endless-loop test took 24,186 ms and failed the 1.5-second limit.
- Changed: give the whole diagnosis one one-second sandbox budget, share it with question checking, cap each QuickJS call by the remaining budget, and yield between items so other requests can run.
- Test after: `npm test` passed 27 of 27 tests; the endless page completed in about 1,001 ms.
- Interaction check: a later regression showed that wall-clock time waiting for Step 5 was spending the sandbox budget. Before the fix, a 1.1-second fake reply ended as `none`; after tracking remaining sandbox time instead of a wall-clock deadline, the same page returned `fits`. The full suite then passed 33 of 33 tests.

### 7. Longer Step 5 timeout

- Test before: the new timeout test failed because `DEFAULT_TIMEOUT_MS` did not exist and the default was 30 seconds.
- Changed: export a 150-second default timeout so a two-minute high-effort reply can finish.
- Test after: `npm test` passed 28 of 28 tests.

### 8. Useful uncertain readings

- Test before: Noah's misfits both said only “This reading is uncertain”, and the rule prompt dropped the photo.
- Changed: ask Step 5 for alternative readings as text, preserve those strings in `maybe`, pass the photo into rule feedback, and record Noah's useful alternatives in the sample.
- Test after: `npm test` passed 29 of 29 tests; Noah now offers “21 or 27” and “616 or 1016”.

### 9. Verify proposed answer keys

- Test before: the new answer-key test accepted `52 - 38 = 15`; it also covered a wrong decimal key and a wrong clock key.
- Changed: calculate right answers locally for integer and decimal `+`, `-`, and `x`, plus clock-time addition, and replace Step 5's key when parsing succeeds.
- Test after: `npm test` passed 30 of 30 tests; the three bad keys were corrected to `14`, `0.3`, and `2:10`.

### 10. Correct answers and two-rule elimination

- Test before: a correct child answer was sent to the generic retry message, and an answer matching the first of two rules left both rules in place.
- Changed: recognize the right answer as a positive “ask one more item” moment; when an answer matches a candidate, keep only matching candidates and report whether the first rule held.
- Test after: `npm test` passed 32 of 32 tests.

### 11. Ada has no slip

- Test before: the new Ada regression failed because the recorded reply still named `10:20 + 35` as a slip.
- Changed: removed that slip from `samples/ada.json` and removed the outdated claim from the worklog.
- Test after: pending full-suite run.
- Test after: `npm test` passed 32 of 32 tests; Ada has no slip and all ten answers match.

## Part 2, step 1: start screen and shared shell

- Changed: added the responsive Goed shell and start screen, upload/sample controls, locally served Andika and Schoolbell fonts, and the WOFF2 MIME type. Preserved 12-hour clock results while keeping times that start above 12 on a 24-hour clock.
- Reason: the root URL returned 404, so none of the designed screens could be reached; 24-hour times also needed to remain distinguishable from 12-hour times.
- Retest: the new root-page regression failed with 404 before implementation and now passes. `npm test` passed 34 of 34 tests, including `14:50 + 20 = 15:10` and `23:50 + 20 = 00:10`. Chromium screenshots at 390, 820 and 1280 pixels matched the start-screen composition with no horizontal overflow.

## Part 2, step 2: check the reading

- Changed: added the reading screen with the original page, editable question and answer fields, yellow uncertain answers, upload previews, and a fresh diagnosis on submit. Added plain-language progress with a working stop button, and marked Mia’s two uncertain readings to match the design.
- Reason: an adult must be able to correct every reading before a rule is trusted, and a slow Step 5 request must be interruptible.
- Retest: Chromium walked Mia from the start screen to the reading screen at 390, 820 and 1280 pixels, with no page errors or horizontal overflow and with both uncertain answers highlighted. A corrected answer restarted diagnosis; Stop checking returned to the start screen. `npm test` passed 34 of 34 tests.

## Part 2, step 3: the misfits

- Changed: added the nearly-right-rule screen with close-ups of Noah’s two misfits, alternative-reading buttons, free-text corrections, show/skip-rule actions, and a route back to the full reading. Preserved uncertainty information for unchanged readings so the alternatives survive a diagnosis restart.
- Reason: a nearly fitting rule is only useful after the adult has checked whether the apparent exceptions are reading mistakes rather than the child’s mistakes.
- Retest: Chromium reached the 7-of-9 screen for Noah at 390, 820 and 1280 pixels with both close-ups and all alternative buttons visible, no page errors, and no horizontal overflow. “Something else” accepted a corrected answer and restarted diagnosis; “Fix another reading” returned to the editable page. `npm test` passed 34 of 34 tests.

## Part 2, step 4: the rule and the guess

- Changed: added the rule explanation, worked example, answer flap, answer checking, two-rule elimination feedback, and practice navigation. The flap is a native keyboard-operated button, animates upwards around its top edge, and becomes instant under reduced motion. Updated Mia’s first proposal to the designed `83 - 57` guess and locked it with a sample regression.
- Reason: the adult needs to see both the evidence for the rule and a concrete prediction that the child can confirm or disprove.
- Retest: Chromium checked closed and open screens at 390, 820 and 1280 pixels with no horizontal overflow or page errors. Enter on the focused flap opened it, `34` produced “Mia wrote 34 too. The rule holds.”, Close restored the flap, and reduced motion reported a 0-second transition. Focused sample tests passed 5 of 5; the final full suite passed 34 of 34 tests.

## Part 2, step 5: practice

- Changed: added the three-question practice screen, count-up circles for close subtraction questions, a borrowing explanation, and print/restart actions. Added a print-only sheet containing just the three questions and blank answer lines. Updated Mia’s proposals to the designed practice set and locked the questions and answer keys with sample assertions.
- Reason: the child needs to discover the missing step without being told the answer, while the adult needs a clean page to print.
- Retest: Chromium walked Mia through the flap to practice at 390, 820 and 1280 pixels with no horizontal overflow or page errors. Count-up circles and all three designed questions were visible. The print button called `window.print`; print-media emulation exposed exactly three question lines and no rule answers, count-up help, or feedback. `npm test` passed 34 of 34 tests.

## Part 2, step 6: no single rule and other outcomes

- Changed: added Sam’s no-single-rule screen with the page photo, an explanation, two practical next steps, and recovery actions. Added clear all-correct and not-enough-readings outcomes with routes back to the start or editable reading.
- Reason: a failed rule search is useful guidance rather than a dead end, and correct or unreadable pages need different, encouraging next actions.
- Retest: Chromium walked Sam to the no-single-rule screen at 390, 820 and 1280 pixels with no horizontal overflow or page errors. Fix-what-it-read returned to the editable page. Mocked all-correct and unreadable outcomes also rendered without overflow and recovered to the reading screen. `npm test` passed 34 of 34 tests.

## Part 2, final verification

- Changed: added a regression that checks the start-screen JavaScript, CSS, and local font assets are served successfully, including the WOFF2 MIME type. Updated the README to remove the now-complete screens from the missing-work list.
- Reason: the root page can only work if all of its local dependencies are reachable; the previous 404 made that a required regression boundary.
- Retest: restarted `npm start` with `STEP_API_KEY` explicitly empty. `GET /` returned 200 with the start screen, and a real upload returned the expected 400 `NO_KEY` response. Chromium walked all five samples from start to finish at both 390 and 1280 pixels, including Noah’s misfits and Sam’s no-rule ending, with no browser errors or horizontal overflow. Every designed screen had also been checked at 820 pixels. The flap was operated by Enter and Space, reduced motion removed its transition, and print emulation exposed only three unanswered questions. `npm test` passed 35 of 35 tests; `git diff --check` was clean; no `design/`, `uji/`, or key files were tracked.
- Verification correction: the first replacement server failed with `EADDRINUSE` because the earlier npm wrapper left its Node child listening on port 3000. Stopped that leftover process, started a new `STEP_API_KEY=` server, confirmed `GET /` returned 200 and an upload returned 400 `NO_KEY`, then repeated all five complete sample walks at 390 and 1280 pixels successfully.

## Part 2 audit 1: every child’s language

- Changed: added shared child-name and singular-they helpers, an unnamed-child fallback of “your child”, and corrected possessive, object, and subject forms on every screen.
- Reason: sample-specific gender guesses produced “what his wrote”, “Let his find out”, and “Sit with his”, and a missing name could leave a gap.
- Retest: the new text regression failed before the helper module existed and now passes for missing, blank, Emma, and all five sample names; a source regression also rejects gendered pronouns. Chromium stand-ins for missing-name and Emma pages walked reading, misfits, rule, flap, practice, no-rule, all-correct, and unreadable screens with no gendered wording, undefined/null text, or name gaps. `npm test` passed 37 of 37 tests.

## Part 2 audit 2: honest rule claims and real mistakes

- Changed: moved answer checking and worked-example selection into a tested reasoning module. Nearly-right rules now report the checked count, and worked examples must be locally known mistakes; common past-tense answers prevent correct forms such as “smiled” from being chosen.
- Reason: Noah’s screen claimed all nine answers although only seven matched, and Leo’s first correct answer was shown as the mistaken example.
- Retest: the new reasoning regression failed before the module existed and now passes. It rejects an “all 9” claim for Noah, accepts a full claim only for fitting rules, and checks the first worked mistake for every sample. Chromium showed Leo’s `drop → droped` and Noah’s “7 of 9” summary. `npm test` passed 40 of 40 tests.

## Part 2 audit 3: stop during reading

- Changed: photo reading now owns an AbortController like diagnosis, and a shared request guard suppresses any result that arrives after cancellation. Each request only clears its own busy state.
- Reason: Stop previously aborted diagnosis but not photo reading, so a slow reading response could replace the start screen after the adult stopped.
- Retest: the new request regression failed before the guard existed and now proves a late result cannot call its update callback. Chromium used a 1.2-second slow photo-read stand-in, pressed Stop, waited past the response, and confirmed only the start screen remained; the same check passed for a slow diagnosis. `npm test` passed 42 of 42 tests.

## Part 2 audit 4: reading failure recovery

- Changed: error actions now depend on whether a reading exists: first-read failures can retry the same photo/sample or choose another photo, while check failures can edit the reading or retry the check. Empty readings open a manual-entry form with “Add a question”, and malformed/missing item lists are normalized safely.
- Reason: “Fix what it read” threw when no reading existed, the same photo could not be retried directly, and an empty Step 5 result gave no practical way to enter answers.
- Retest: the new recovery regression failed before the module existed and now passes. Chromium used a failing read stand-in, retried the identical photo successfully, typed four questions into an empty reading, and submitted them; a separate failing-check stand-in recovered through both edit and retry actions. `npm test` passed 45 of 45 tests.

## Part 2 audit 5: misfit context and overflow

- Changed: every misfit card now prints the full question and the child’s answer as text beneath the close-up. Handwriting, long answers, practice outputs, and guess equations now wrap or scale within their boxes; short clock equations stay on one line on a phone.
- Reason: the crop alone could be ambiguous or blank for an uploaded photo, and long Schoolbell answers such as “tryed” could escape their answer box or panel.
- Retest: the new misfit-context regression failed before the helper existed and now passes. Chromium checked Noah and an uploaded Emma page at 390 and 1280 pixels: both misfits showed the complete question and answer inside the card. Leo’s “tryed” and Ada’s “1:50 + 20 = 1:70” passed bounding-box and scroll-width checks at both widths. `npm test` passed 46 of 46 tests.

## Part 2 audit 6: concrete practice explanations

- Changed: replaced the generic “use the notice” paragraph with worked explanations for borrowing, carrying, clock rollover, and past-tense spelling. Sam’s no-rule advice now comes from the same tested module and names two real non-borrowing mistakes.
- Reason: the paragraph did not explain the actual mistake for Leo, Ada, or Noah, and a generic instruction was not concrete enough for a child.
- Retest: the new explanation regression failed before the module existed and now passes for Mia, Leo, Ada, Noah, and Sam. Chromium showed a ten-swap explanation, `carry → carried`, the 4:45-to-5:15 clock rollover, the 7 + 8 carry calculation, and Sam’s two named questions. `npm test` passed 48 of 48 tests.

## Part 2 audit 7: phone photo preparation

- Changed: uploaded photos are decoded with EXIF orientation, drawn upright to a canvas, resized to a 1600-pixel longest edge without upscaling, and re-encoded as 0.85-quality JPEG before the data URL is stored or sent.
- Reason: a 12-megapixel phone photo was sent at full resolution and could arrive sideways, making Step 5’s reading work harder and less reliable.
- Retest: the new photo regression failed before the module existed and now checks landscape and portrait 12MP dimensions plus orientation and JPEG settings. Chromium generated a 4000 × 3000 JPEG with EXIF orientation 6, uploaded it, and decoded the actual request payload: it was upright at 1200 × 1600 with the original top on the right. `npm test` passed 50 of 50 tests.

## Part 2 audit: final sweep

- Changed: no further production changes; reran every audit regression and browser stand-in after all seven fixes.
- Reason: the fixes share screen state, request cancellation, upload preparation, and text helpers, so the complete flows needed a final integration pass.
- Retest: all five samples completed at 390, 820, and 1280 pixels with no browser errors or horizontal overflow. Separate Chromium stand-ins passed for missing names, Emma, slow reads, slow diagnosis, failed reads, failed checks, empty item lists, uploaded misfits, long handwriting, clock equations, and an oriented 12MP photo. `npm test` passed 50 of 50 tests; `git diff --check` was clean; no `design/`, `uji/`, or key files were tracked.

## Part 2 second audit 1: every sentence

- Changed: corrected the remaining singular-they case errors: “their rule”, “let them”, “tell them”, and “not them”. Removed the now-unused pronoun helpers.
- Reason: the first language pass fixed gender assumptions but still used the subject form “they” where object or possessive forms were required.
- Retest: the new copy regression failed on the four bad constructions and now passes. Read the rendered text of every reading, misfits, rule, flap, practice, and no-rule screen for all five samples at 390 and 1280 pixels; no gendered or mis-cased pronouns, undefined text, or name gaps remained. `npm test` passed 51 of 51 tests.

## Part 2 second audit 2: readable misfit photos

- Changed: replaced Noah’s estimated CSS crop with two exact cropped photos that include the complete question and answer. Uploaded photos now appear in a 250%-zoom, scrollable viewport so the adult can inspect the actual handwriting instead of a tiny whole page.
- Reason: the old 39 + 37 crop cut off the answer, and an uploaded page was reduced to an unreadable thumbnail.
- Retest: the new crop regression failed before the helper and assets existed and now passes. Chromium checked Noah and an uploaded page at 390 and 1280 pixels: both Noah crops contained the full question and answer, and uploaded photos rendered at least twice the viewport width with working scroll. `npm test` passed 53 of 53 tests.

## Part 2 second audit 3: phone flap text

- Changed: reduced the yellow flap’s phone font size and padding and set an explicit line height so the full label fits inside the 110 px flap.
- Reason: “Our guess is under here” overflowed vertically at 390 pixels.
- Retest: the new flap regression failed before the phone rule existed and now passes. Chromium measured the closed flap at 390 and 1280 pixels: the text stayed within the yellow box, with no horizontal or vertical scroll overflow. `npm test` passed 54 of 54 tests.

## Part 2 second audit 4: four blank manual-entry lines

- Changed: an empty or missing Step 5 item list now normalizes to four blank question/answer rows and keeps the manual-entry heading and enabled submit button.
- Reason: the typing screen started with no rows, forcing the adult to click “Add a question” four times before entering the minimum useful page.
- Retest: the updated recovery regression failed on the old empty array and now passes with four blank rows. Chromium empty-read stand-ins at 390 and 1280 pixels showed four lines and an enabled “Check these answers” button. `npm test` passed 54 of 54 tests.

## Part 2 second audit: final sweep

- Changed: no further production changes; reran all four second-audit regressions and browser checks together.
- Reason: copy, photo layout, flap sizing, and empty-read normalization share the same screens and needed a final integration pass.
- Retest: all five samples completed at 390, 820, and 1280 pixels. The full rendered-copy audit found no remaining gendered or mis-cased pronouns, undefined text, or name gaps. Noah and uploaded misfit photos passed at 390 and 1280, the flap label passed scroll and bounding-box checks at both widths, and empty readings showed four enabled entry lines at both widths. `npm test` passed 54 of 54 tests; `git diff --check` was clean; no `design/`, `uji/`, or key files were tracked.

## Part 3, step 2: misfit layout

- Task: keep every digit in Noah’s two cut-outs and make each uploaded-photo misfit read as one card at 390, 820, and 1280 pixels.
- Changed: recropped both Noah images to 300 × 330 with bottom margin, and wrapped each uploaded zoom view and its hint in one `.misfit-photo` grid item.
- Reason: the old 290-pixel crops cut off the answer baseline; at 1280 the hint became the second grid column and pushed the question below the photo.
- Test before: the new layout regressions failed on the missing wrapper and the 290-pixel crop height.
- Test after: focused layout tests passed 4 of 4. Chromium checked Noah and uploaded-photo misfits at 390, 820, and 1280 pixels: no horizontal overflow, both hints stayed inside their photo column, and the 1280 question sat beside rather than below the photo. Screenshots confirmed every digit in `310` and `1016` is whole.


## Part 3, step 3: judge-facing README

- Task: rewrite the README in English so a stranger can understand Goed, see it, run it, inspect the comparison, and see credits, licenses, and limits.
- Changed: added an app screenshot near the top, a non-broken video placeholder, the Step 5 boundary, a pending comparison table linked to `bench/results.md`, Windows/macOS/Linux instructions, benchmark commands, contributor credits, made-up-sample and MNIST disclosures, font license links and copies, and a limitations section. Removed “Still missing”.
- Reason: the previous README stopped at the missing comparison and did not explain the product, evidence, licenses, or operating boundaries.
- Test before: all five new README regressions failed against the old file.
- Test after: README regressions passed 5 of 5; the screenshot and both license files exist, and the comparison numbers remain explicitly pending the user’s live run.

## Part 3, step 4: blind textbook mistake list

- Task: add a fixed, model-free opponent for the public comparison across all thirteen homework subjects.
- Changed: added `bench/textbook.js` with 162 sourced mistake functions and `test/textbook.test.js` with two hand-worked examples per function, thirty-item no-throw and separation sets per subject, and QuickJS self-containment checks.
- Reason: the comparison needs a broad, reproducible baseline rather than a short list of guesses.
- Blindness: a first list was thrown away because it had been written with the answer key in view; this one was written blind.
- Result: `npm test` passed 251 of 251 tests; `git diff --check` was clean.

## Measured Step 5 wording and settings (31 December 2026)

The practice pages in `bench/practice/` helped choose this wording and are excluded from the final comparison. We asked Step 5 about 27 practice pages with a known answer key, outside this repository, using the app's prompt and alternatives.

| How the rules call was made | Next wrong answers predicted | Notes |
|---|---:|---|
| as now: JSON mode, effort high | 91 of 226 | `reasoning_tokens` is 0 in every reply: with `response_format: json_object` Step 5 writes the answer without thinking |
| no JSON mode, same prompt | – | it thinks for about 150 tokens and gives up |
| no JSON mode, told to work on paper first | 224 of 226 | 35 seconds in the middle, 90 at most, about 6,000 tokens. But two pages without a rule ran into the timeout, and for a third it invented a patchwork of special cases |
| the same, with limits (the text below), asked twice | every one of 12 pages with a rule was solved by at least one of the two replies | 11 pages without a rule: none of the 22 replies claimed one |

The two single replies that failed: one said that everything is right about a page with wrong answers, one gave up on a page with a rule. Photos: JSON mode reads as well as two other ways (90 of 95 answers) and takes 3 seconds. The reading call stays as it is.

### Baseline before the measured-engine change

- Task: inspect the current implementation and record the evidence before changing it.
- Changed: this worklog section only; production behavior is still the baseline.
- Reason: the two-question experiment is the evidence for every prompt, timeout, parsing, and cancellation decision below.
- Test before: `npm test` passed 251 of 251 tests, 0 failures. `git status --short` was empty.
- Test after: pending; no production change has been made in this step.

## Measured engine, step 1: prompt, settings, and reply parsing

- Task: use the measured paper-first rules prompt and HTTP settings without changing photo reading.
- Changed: `lib/prompts.js` appends the measured text verbatim and says “End with JSON”; `lib/step5.js` keeps reading in JSON mode, sends rules with no `response_format`, high effort and 18,000 tokens, allows 200 seconds, and parses the last fenced JSON block. Cut-off or missing JSON becomes an empty rules reply. The detailed reply also retains content and usage for the later benchmark.
- Reason: JSON mode produced no reasoning tokens; fenced output permits paper work, and a cut-off answer must not frighten the adult.
- Test before: all five new tests in `test/measured-step5.test.js` failed: old system text, JSON mode on rules, bare-JSON-only parsing, `BAD_JSON` for cut-off/missing JSON, and a 150-second limit.
- Test after: focused prompt/client tests passed 15 of 15; `npm test` passed 256 of 256.

## Measured engine, step 2: two questions and local confirmation

- Task: race two independent questions, accept only locally confirmed rules, keep the better nearly rule for one feedback round, and never trust a false all-correct claim.
- Changed: `lib/diagnose.js` now asks two questions per round for at most two rounds, cancels the loser as soon as one rule fits every item, tolerates one failed question, merges proposals, and chooses the best nearly rule by checked matches. `allRight` is ignored wherever arithmetic or known verb answers contradict it. Shared local answer calculation moved to `lib/answers.js`; `public/reasoning.js` uses it too. Existing loop tests now assert the measured two-round/four-question limit.
- Reason: the measured pair solved every practice page with a rule, while a single reply could falsely claim all-correct or give up.
- Test before: five of seven new race tests failed: no cancellation signal, one failure aborted the page, a wrong page was called right, nearly selection ran four rounds, and empty replies caused only one question. Older loop tests also failed against the new two-round contract.
- Test after: focused diagnosis, race, sample, reasoning, and question tests passed 28 of 28; `npm test` passed 263 of 263. All five recorded samples still produce `fits`, `fits`, `fits`, `nearly`, `none`.

## Measured engine, step 3: stopping and honest progress

- Task: make Stop cancel both upstream questions, including at Step 5, and explain the wait honestly on screen.
- Changed: `server.js` owns an AbortController for each API request and passes its signal to reading and rules calls; `public/progress.js` supplies plain-language diagnosis progress; `public/app.js` shows it. The copy names two independent questions, about half a minute for most pages, and two minutes or more for hard ones.
- Reason: browser cancellation alone did not abort the server's two upstream requests, and “a little while” understated the measured wait.
- Test before: the progress module did not exist, and the HTTP cancellation regression showed neither Step 5 signal aborted (its first run also timed out while the server kept the unanswered request).
- Test after: progress and HTTP cancellation tests passed 2 of 2; both upstream signals were aborted after Stop. `npm test` passed 265 of 265.

## Measured engine, step 4: specification

- Task: bring `docs/spec.md` in line with the implemented engine and the sealed comparison contract.
- Changed: documented paired questions, local confirmation, two-round feedback, fenced JSON, 200-second rules calls, honest progress, cancellation, sample replay, benchmark commands, hashes, scoring, and cost accounting.
- Reason: the specification still promised four rounds, bare JSON, and an unspecified comparison.
- Test before: both new specification regressions failed against the old text.
- Test after: specification tests passed 2 of 2; `npm test` passed 267 of 267.

## Measured engine, step 5: winner cancellation and timeout boundary

- Task: cancel the losing upstream request when the other reply wins, and keep the 200-second limit to one rules question without changing reading retries.
- Changed: `server.js` combines the HTTP Stop signal with each question's signal; `lib/step5.js` does not retry a rules timeout, while reading keeps its existing retry. The regression also checks that a cut-off reading remains an error.
- Reason: the engine cancelled its losing controller, but the server had not forwarded that signal to Step 5; retrying a rules timeout could also double the measured wait.
- Test before: the new HTTP winner test failed with the losing Step 5 signal still open and then timed out; the timeout tests showed two rules attempts and no reading-retry coverage.
- Test after: HTTP cancellation and client timeout tests passed 12 of 12; `npm test` passed 299 of 299 after the benchmark tests were added.

## Part 4, step 1: sealed inputs

- Task: record the final JSON hashes before the answer key exists.
- Changed: added `bench/SEALED.md`, `bench/sealed.js`, and hash verification tests. JPEG hashes are checked from each photo record.
- Reason: the comparison code must be finished and committed before it can see the final pages.
- Test before: the sealing test failed because `bench/sealed.js` did not exist.
- Test after: sealing tests passed 2 of 2.

## Part 4, step 2: scoring and textbook adapter

- Task: score exact next wrong answers with the app's own checks and thresholds, including textbook majority votes and photo reading.
- Changed: exported `checkRules` and `nearlyThreshold` from `lib/diagnose.js`; added `bench/textbook-adapter.js`, `bench/score.js`, and `bench/report.js`. The adapter runs committed textbook functions through the same sandbox and thresholds; equally fitting rules vote per new question. Reports include both sides, claims, photos, time, tokens, and price.
- Reason: copying the engine would let the comparison drift from the app, and averaging only Step 5 failures would hide textbook failures.
- Test before: scoring tests failed because the modules did not exist. The first scoring run then exposed a zero denominator for `none`, and the first report test exposed a textbook-only wrong page being omitted.
- Test after: focused scoring and report tests passed 8 of 8; all benchmark tests passed 21 of 21 before the final command tests.

## Part 4, step 3: durable replay and live commands

- Task: add offline replay, resumable live and try commands, immediate reply storage, four-request limiting, busy retries, and clear account errors.
- Changed: added `bench/replies.js`, `bench/run.js`, `lib/limit.js`, npm scripts, and synthetic command tests. Replies are atomic per question and fingerprinted with the exact prompt and settings; missing cancelled siblings replay as pending until the winner aborts them. `npm run bench` writes `bench/results.md` and needs no key.
- Reason: a cut-off live run must resume exactly, and offline scoring must never invent a reply or call the network.
- Test before: runner tests failed on missing modules, stale prompt hashes, an incomplete run without a top-level message, resume making four extra calls, and busy retries ignoring the test delay. The first replay test also exposed item normalization changing the prompt hash.
- Test after: runner, replay, and scoring tests passed 21 of 21; `npm test` passed 299 of 299. `npm run bench` printed “No saved replies yet” and wrote that sentence to `bench/results.md`.

## Final portability check

- Task: keep the app compatible with Node 20 and Windows without changing the measured rules behavior.
- Changed: added `lib/signals.js` to combine cancellation signals without `AbortSignal.any`; restored the reading call's original 150-second default while rules keep 200 seconds; changed the benchmark CLI entry check to `fileURLToPath` for native Windows paths.
- Reason: `AbortSignal.any` is absent from early Node 20 releases, URL pathnames are not Windows filesystem paths, and the reading call was supposed to stay as it was.
- Test before: the portability test failed because the signal helper and separate timeout constants did not exist.
- Test after: portability, HTTP cancellation, and client tests passed 22 of 22; final full-suite result is recorded below.

## Final benchmark photo-path check

- Task: make photo diagnosis use exactly the app's reading output and prove that a live photo run replays offline.
- Changed: `bench/score.js` passes the reading call's subject into diagnosis; `bench/run.js` uses that subject for live photo questions and returns the replay reader function directly instead of an async Promise.
- Reason: the app diagnoses with the subject Step 5 returned while reading, not the benchmark file's label, and scoring needs a callable reader rather than a Promise.
- Test before: the new live-to-replay photo regression failed with `photo1: read is not a function`; the audit also found the subject-label mismatch.
- Test after: the focused photo regression passed 1 of 1, including offline reuse with no extra requests; `npm test` passed 303 of 303.

## Textbook opponent second pass

- Task: take a second procedure-by-procedure pass through every subject and strengthen the fixed opponent without losing existing mistakes.
- Changed: expanded the catalog from 162 to 343 mistakes across 14 subjects, using `bench/textbook-second-pass.js` and `test/textbook-examples.js`; renamed the ten and time subjects and added `round to the nearest hundred`. Rebuilt every thirty-item separation set, added count-floor and checked-source regressions, and corrected unconfirmed publication labels to “common classroom observation”. This pass was made with the practice pages in `bench/practice/` in view, and before the final pages were there.
- Reason: the old list was thin outside subtraction, and a public comparison needs the opponent to cover carrying, borrowing, place value, zero, rollover, fraction and word meanings, and overgeneral spelling rules as well as the observed practice mistakes.
- Test before: the catalog had 162 mistakes; the initial full run passed 302 of 303 tests, with one unrelated pre-existing `bench-run.test.js` failure.
- Test after: `node --test test/textbook.test.js` passed 373 of 373 before the final source/count regressions; final `npm test` passed 488 of 488, including two hand-worked examples per function, no-throw and thirty-item separation checks for every subject, count floors, checked source labels, and QuickJS self-containment. `git diff --check` was clean.

## Browser and benchmark review fixes — 2026-12-31

1. **Task:** make the real browser dependency graph reachable without exposing `lib/`. **Change:** moved the shared answer keys to `public/answers.js`, kept `lib/answers.js` as a server-side re-export, and added a server crawl from `index.html` through scripts, stylesheets, imports, fonts, and images. **Reason:** the browser mistake was real: `public/reasoning.js` imported `../lib/answers.js`, so the browser requested `/lib/answers.js`, received 404, and ran none of the app code; Node-only tests could not catch it. **Test before:** the new crawl failed at `/lib/answers.js` with 404. **Test after:** the complete graph returned 200 with the expected MIME types, while `/lib/diagnose.js` remained 404.

2. **Task:** stop a single uncertain “all right” reply from ending the race. **Change:** locally confirmed all-right pages return `right` with zero Step 5 calls; otherwise both replies must agree on `allRight`, and any verified fitting rule beats that claim. The textbook side uses the same local shortcut, fit threshold, and nearly threshold. **Test before:** one `allRight` reply won immediately and the local all-right page still called Step 5. **Test after:** zero-call local success, two-call agreement, and fitting-rule precedence tests pass.

3. **Task:** parse useful rules replies without a fence. **Change:** use the last fenced block when present; otherwise use the last complete JSON object, respecting nested objects and quoted braces. **Test before:** unfenced JSON and a complete object before an incomplete tail both returned empty rules. **Test after:** both parse correctly and the last fenced block still takes precedence.

4. **Task:** use identical first checks and thresholds on both comparison sides. **Change:** both sides use `allAnswersRight`, `nearlyThreshold`, and the same three-misfit limit; a subject without a textbook list throws instead of scoring zero. **Test before:** the textbook side lacked the local shortcut and silently accepted an unknown subject. **Test after:** parity, unknown-subject rejection, and practice subject-coverage tests pass.

5. **Task:** keep photo denominators and reading matches honest. **Change:** `next.total` always counts the photo's expected next questions; readings match by question text first, then the same remaining position, with unmatched items misread. **Test before:** `none` and `right` photos had a zero next denominator, and reordered or missing readings shifted later comparisons. **Test after:** totals and reorder/omission/extra-item tests pass.

6. **Task:** do not erase a tied textbook prediction. **Change:** a tied vote keeps the first equally fitting rule's answer; a strict majority still wins. **Test before:** two tied answers produced `null`. **Test after:** tie-order and majority tests pass.

7. **Task:** isolate textbook function budgets and failures. **Change:** each textbook function gets its own 1000 ms budget; refusal or throwing stops the run with the page and rule reason. **Test before:** two slow functions shared one budget and thrown/refused functions were silently scored. **Test after:** both slow functions complete, and refusal, throw, and unknown-subject run failures name the cause.

8. **Task:** use the allowed live concurrency. **Change:** live pages run two at a time, allowing four question requests in flight. **Test before:** the peak was two requests. **Test after:** the concurrency regression reaches four and the limiter tests still pass.

9. **Task:** report cancellations and the textbook photo advantage. **Change:** cancelled questions are saved and counted below the token/price table with a billing caveat; the photo table states that the textbook cannot read a photo and received the perfect reading. **Test before:** no cancellation record or report sentence existed. **Test after:** cancellation count, report wording, and photo-note tests pass.

10. **Task:** add the requested report overview. **Change:** the report opens with perfect rule predictions, correct no-rule/all-right claims, and median/longest page time for both sides. **Test before:** the report began directly with exact-answer totals. **Test after:** the overview values and its position are regression-tested.

11. **Task:** preserve sealed bytes on Windows. **Change:** added `.gitattributes` with `bench/** -text` and a Git attribute regression. **Test before:** `.gitattributes` was missing. **Test after:** Git reports `text: unset` for benchmark JSON and JPEG paths.

12. **Task:** handle a fitting rule with no next question. **Change:** `renderRule` shows “No new question yet” and asks for another example instead of reading `guess.q`; the normal flap remains when a guess exists. **Test before:** the rendered rule view threw on `guess.q`. **Test after:** empty and normal guess views pass.

13. **Task:** audit today's changes as a stranger. **Change:** removed worklog patch artifacts, updated README/spec promises, corrected two all-right test fixtures, made cancellation counts survive resume, made two cancelled replies fail immediately as incomplete, and made practice wording/actions match the actual question count. **Reason:** the old text still promised bare fenced-only JSON, one-reply certainty, three practice questions, and no cancellation accounting. **Test before:** documentation assertions failed, resume erased the cancellation count, and empty practice rendered “Three questions”. **Test after:** focused documentation, replay, resume, and practice-view tests pass; final full-suite result is recorded below.

Final validation: `npm test` passed 515 of 515 tests with no failures, skips, or cancellations. A real headless Chromium walk loaded the start screen, clicked Mia's saved sample, submitted the reading, and reached “Mia's rule” with the `83 - 57 = 34` guess; `/answers.js` returned 200, there were no page exceptions, and the rendered screenshot was inspected. `git diff --check` was clean. No live Step 5 request was made.

## Textbook opponent third pass: practice-rule coverage

- Task: make the fixed opponent explain every practice rule exactly and strengthen the neighbouring carrying, borrowing, zero, decimal, and order-of-operations mistakes without page-specific constants.
- Changed: added `bench/textbook-third-pass.js` with 30 general mistake functions and `test/textbook-third-pass-examples.js` with two hand-worked examples for each. Added exact page-and-`next` coverage for all 23 ruled practice pages, rebuilt the subtraction, addition, and multiplication thirty-item separation sets, and removed 10 filler functions that were correct throughout an ordinary set or a practice page. Extended left-to-right evaluation to subtraction.
- Reason: the opponent previously solved only 10 of the 23 ruled practice pages and missed standard errors such as forgetting a multiplication carry, skipping a zero while borrowing, and reversing a carry with its written digit.
- Test before: `npm test` passed 515 of 515 tests, but only 10 of 23 ruled practice pages were solved exactly; the new coverage regression failed first on `page-03`.
- Test after: `node --test test/textbook.test.js` passed 401 of 401 tests and `npm test` passed 538 of 538 tests with no failures, skips, or cancellations. Exact practice coverage is 23 of 23 pages. The catalog has 363 mistakes: subtraction 50, addition 33, multiplication 33, adding fractions 27, adding decimals 28, which decimal is larger 25, round to the nearest ten 25, round to the nearest hundred 25, work it out 26, the time after so many minutes 17, write the number in digits 19, plural of the word 18, past tense of the verb 21, and a or an before the word 16. `git diff --check` was clean.

## Textbook candidate ranking review fix — 2026-12-31

- Task: keep the strongest textbook candidates when functions are checked one at a time, and recheck the complete page-to-score path.
- Changed: `diagnoseTextbook` now finds the maximum qualifying match count before filtering, preserving catalog order for equal matches.
- Reason: the previous code initialized the maximum from the first qualifying function, so a 6-of-9 match could hide a later 9-of-9 match.
- Test before: the new regression failed with `nearly` instead of `fits`.
- Test after: the focused regression passed, and `npm test` passed 539 of 539 tests. A temporary direct function-by-function solver matched `scorePages` on all 35 practice pages: 226/226 next answers across 23 ruled pages, with identical outcomes and claims; the script was deleted.

## Job 1: two readings, without correcting the child — 2026-12-31

- Task: ask the unchanged reader and the measured copyist together, compare them locally, and let an adult settle disagreements.
- Changed: added the verbatim copyist prompt and `lib/read-page.js`; `/api/read` now starts both JSON-mode high-effort calls with one abort signal, normalises questions, joins copied marks, marks disagreements and one-sided/blank conflicts, and prefers the non-calculated value when exactly one reading is right. The reading screen shows the reason and both answer buttons beside the yellow answer; one tap adopts a value and clears the mark.
- Reason: the reader had replaced `710`, `610`, `1011`, and `1214` with `80`, `70`, `111`, and `134`, erasing the child’s rule before diagnosis.
- Test before: the new reader/comparator and route tests failed because the module did not exist; the source regression found no alternative-reading controls.
- Test after: focused tests passed 42 of 42. Chromium at 390 px showed both alternatives on the yellow row; one tap adopted `80`, removed the mark, and caused no horizontal overflow. `npm test` passed 551 of 551 tests.

## Job 2: archive the first photos and prepare the second set — 2026-12-31

- Task: remove the used photos from the final comparison, seal the second set, and score both raw and adult-settled dual readings.
- Changed: moved the ten JPEGs, `photos.json`, and every photo reply to `bench/first-photos/` with a README; recorded the supplied second-set hash; made photos optional for pages-only replay; saved reader and copyist replies separately in live mode through the app’s shared comparator; added marked/unmarked/false-mark reading counts and a separate corrected diagnosis when marked values change.
- Reason: the first photos caused the reading change and must not influence the final result; the second set arrives only after this code is committed.
- Test before: the new archive, pages-only, dual-save, and correction tests failed first (8 failures), including missing archive files and no fresh corrected diagnosis.
- Test after: focused tests passed 36 of 36, `npm run bench` scored the 34 pages and printed `Second set: pending.`, and `npm test` passed 555 of 555 tests.

## Job 3: honest report and judge-facing README — 2026-12-31

- Task: fix page denominators and resumed timing, name real rules, make the report reproducible, and replace pending README claims with measured page results.
- Changed: the overview now uses all 25 ruled pages for both sides and nine claim pages; timing sums the longest finished reply per round plus reading; textbook milliseconds are omitted; wrong pages have one real-rule line; the report opens with the test, 363-mistake baseline, practice-page disclosure, and `357a29f` sealing history. Added a fresh-checkout, keyless, twice-run byte comparison and rewrote the README comparison, measurement history, and digit/font disclosure.
- Reason: the old overview mixed photos with pages and changed denominators per side, `photo-11` included a 1,202-second resumed gap, and local textbook timing made the committed report machine-dependent.
- Test before: the new report, timing, and determinism regressions failed on the old denominator, wall-clock span, and textbook milliseconds; README assertions found pending page results.
- Test after: `npm run bench` reports Step 5 25/25 perfect rule pages and 239/239 next answers, textbook 15/25 and 151/239, with 9/9 versus 7/9 correct claims. The fresh-checkout test reproduced the report twice without a key. `npm test` passed 560 of 560 tests.

## Job 4: loopback by default and one-line validation questions — 2026-12-31

- Task: avoid exposing the key-backed server to the network by accident and keep every validation question on one line at the requested widths.
- Changed: added `startServer` with a `127.0.0.1` default and explicit `HOST=0.0.0.0` opt-in, documented the credit warning, and added length-based equation type and answer-box sizes. The question never wraps; the flap label wraps inside its smaller box.
- Reason: the old default listened on every interface, and `511 - 463` wrapped at 1280 pixels and on a phone.
- Test before: the host/layout regression failed because `DEFAULT_HOST` and `startServer` did not exist; the old CSS allowed the question to wrap.
- Test after: the host regression confirms loopback by default and `0.0.0.0` only on request. Chromium checked `511 - 463`, `10:30 + 50`, `three hundred five`, and `1/2 + 1/3` at 1280, 1024, 768, 390, and 360 pixels: one text line each, inside the panel, no page overflow, smaller long-question type, and an unclipped flap. `npm test` passed 562 of 562 tests.

## Job 5: reviewer fixes before the new photos — 2026-12-31

- Task: preserve words, settle readings in two passes, share equation sizing with worked examples, and correct the benchmark wording and sealing history.
- Changed: arithmetic-only sign spacing now keeps words intact, normalises typographic dashes, and drops trailing `min`/`minutes`; photo scoring and marked settlement reserve every exact question before ordered leftovers, with marked-only fallback and phantom empty-question removal. Worked examples use the guess sizing helper and one-line question styling. README/report now say “363 known mistakes, from research and classroom experience” and “Average price per page”; `bench/SEALED.md` records `f4defd5` and the second-set push order.
- Reason: the old normaliser split words such as `fox`, and one missing line shifted every later reading.
- Test before: the new regressions failed on word splitting, shifted exact matches, marked fallback consuming unmarked items, phantom empty questions, worked-example wrapping, and the outdated wording/history.
- Test after: `npm test` passed 567 of 567 tests. Two `npm run bench` runs produced byte-identical `bench/results.md`. Chromium visual verification was unavailable because the installed browser failed with `cannot change profile for the next exec call: Operation not permitted`; rendered-markup and CSS regressions pass.

## Reading-screen reviewer fixes — 2026-12-31

- Task: let an adult remove a line found by only one reading, and keep alternative selection from opening the phone keyboard.
- Changed: capitalised the one-sided-reading note and added “This line is not on the page” beneath it. Removing the line preserves other edits and focuses the next question, or “Add a question” when no lines remain. Choosing an alternative now focuses the next open mark, or the main submit button when none remains.
- Reason: a line absent from the page could leave an empty question that received its neighbour’s answer, while focusing the answer field after a tap opened the keyboard over the page.
- Test before: the new regressions failed on the lower-case note and the missing next-mark helper/removal control.
- Test after: focused tests passed 16 of 16 and `npm test` passed 570 of 570. Headless Chrome checked both interactions at 1280 and 390 pixels: the remove control was visible, focus moved to the next mark and then the main button, removal focused the next question, and neither width had horizontal overflow or page exceptions. No live Step 5 call was made.

## Column examples and marked-reading corrections — 2026-12-31

- Task: restore column-wise whole-number sums, remove unmatched marked readings as corrections, and correct the judge-facing README.
- Changed: `workedExample` now stacks a whole-number sum, sign and second number, line, and answer at 64 px (58 px on a phone); clocks, decimals, fractions, number words, and words remain one line with the answer below the line. `settleMarkedReadings` removes and counts marked items left after both matching passes while preserving unmatched unmarked items. The README now describes two locally compared readings and Step 5’s proposal-only role, and includes the demo-video line.
- Reason: the previous change flattened every example, and a marked line absent from the page could survive settlement with its neighbour’s answer.
- Test after: the new regressions failed first on the old markup, CSS, settlement result, and README; focused tests then passed 33 of 33. `npm test` passed 573 of 573. Two `npm run bench` runs produced byte-identical `bench/results.md` (SHA-256 `1550bccc97994813838b1bd3bb54cc65c1a46d34e87e9ba0b4e848b9602cd676`). Headless Chrome inspected `611 - 112`, `10:30 + 50`, and `611 + 112` at 1280 and 390 pixels: the requested cases stayed on one line, addition stood in columns at the required sizes, and there was no horizontal overflow or page exception. No live Step 5 call was made.
- 2026-12-31: restored `+`, `-`, and `x` whole-number column examples through one shared check, with regressions for column and one-line cases; `npm test` passed 573 of 573 tests.

## Final sealed photo run — 2027-01-01

- Ran: `npm run bench:live` on 1 January 2027, right after the ten second-set photos were added: both readings of every photo, the diagnosis, and a second diagnosis where the adult's answers to the marked lines changed the page. Every reply was saved; the report comes from replaying them offline. The textbook side received the perfect reading.
- Numbers: 83 of 95 answers were read exactly; 13 were misread, 5 marked and 8 unmarked, with 7 right answers marked for nothing. From the photos, Step 5 predicted 80 of 100 next wrong answers with nobody looking and 90 of 100 after marked corrections; the textbook scored 100 of 100 both ways.
- Went wrong: `photo-28` had the same six lines misread by both readings because many digits were written back to front; none were marked, so no rule was found before or after the settlement pass. `photo-29` had six misread answers, five marked, and all 10 next answers were right after settlement. `photo-30` had one answer misread the same way by both readings, not marked, but the rule was found anyway.
- Cost: the ten photo rows in the report total $0.6671 by their displayed prices.
- Validation: `npm test` passed 574 of 574 tests; two offline `npm run bench` runs on the same sealed files produced byte-identical `bench/results.md`.
