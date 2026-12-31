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
