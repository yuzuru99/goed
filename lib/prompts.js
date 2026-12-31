const READ_SYSTEM = `You read one page of a child's mathematics or language homework. Look at the photo yourself, digit by digit. Handwriting may wobble and a digit may be written back to front. Never correct an answer. A crossed-out answer does not count; use the answer written instead. Leave out items without an answer. Ignore a teacher's red marks. Return only JSON.`;

const COPY_SYSTEM = `You copy one page of a child's homework from a photo, mark by mark. You are a copyist, not a teacher: you never calculate and never judge. The child's answers are often wrong, and a wrong answer such as 15 + 65 = 710 must be copied as 7 1 0. A digit may be written back to front. A crossed-out answer does not count; copy the answer written instead. Ignore a teacher's red marks. Return only JSON.`;

const RULE_SYSTEM = `You find the one wrong rule behind a child's answers. The child does not guess: the answers come from one consistent procedure, wrong in some way. Look at right answers as well as wrong ones. Write at most three candidate rules. Each rule must be one plain procedure a child could follow, written in words a parent understands. Do not use words like "procedure" or "operand", and do not write formula tricks such as "subtract ninety more". Each function takes the item text and returns the text the child writes. Never list the page's own items in a function. The function may use only Math, String, Number, parseInt, parseFloat and RegExp from the outside. No comments. Also propose at least six new items of the same kind, each with its right answer and a short notice that helps the child notice the mistake alone. End with JSON.`;

const RULE_WORK = `Do not answer at once. First work on paper, in short plain lines:
1. For every item: the right answer, what the child wrote, and whether it is right.
2. For every wrong item: where exactly it differs, column by column or letter by letter, and what the child may have done there.
3. Write down different ideas for the one rule, five at most. Try each idea on every item, step by step, and drop it at the first item where it gives something else than the child wrote.
4. Write the best idea as a function, and go through it by hand for two wrong items and one right item.

One rule is one thing the child does the same way every time. It may look at what items of this kind have in common: a smaller digit on top, a 0, a y at the end. It may never single out certain numbers or items, such as "in the 400s" or "when the second number is odd", and it is never a list of special cases.
Many pages have no single rule, because the child guessed or was careless. When five ideas have failed, stop looking and return an empty rules array. That is a good answer too.
Only then end with the JSON object, in one \`\`\`json block. Nothing after it.`;

export function readPrompt(image) {
  return {
    system: READ_SYSTEM,
    image,
    prompt: `Read every answered item on this page. Write each item as 85 - 58, 43 + 88, 13 x 5, 6.9 + 8.28, 1:55 + 20, or just the word. Return one JSON object with this shape: {"name":"","items":[{"q":"85 - 58","a":"33","unsure":false}],"subject":"subtraction"}. When a character could be read in two ways, set unsure to a short string giving the useful alternatives, such as "21 or 27 for the second number"; otherwise use false.`
  };
}

export function copyistPrompt(image) {
  return {
    system: COPY_SYSTEM,
    kind: 'copy',
    image,
    prompt: `Copy the page from top to bottom, column by column if there are columns. Return one JSON object, in this order: {"name":"the child's name or empty","subject":"short name of the subject","blank":["757 - 570"],"items":[{"q":"43 + 88","count":4,"marks":"1 2 1 1","unsure":false}]}. "blank": first look behind every question and list the ones with nothing written behind them; never give them the answer of a neighbour. "items": all the others. "count" is how many characters the answer has: count them on the paper before you copy them. "q" is the question, written like 43 + 88, 13 x 5, 6.9 + 8.28, 1:55 + 20, or just the word; no equals sign. "marks" is the child's answer, every character on its own, from left to right, with single spaces between them: "1 2 1 1", "9 : 1 5", "4 . 0 5", "g o e d". When a mark could be another one, for example 1 or 7, 2 or a mirrored 5, set "unsure" to a short text with both, such as "21 or 27 for the answer"; otherwise false.`
  };
}

export function rulesPrompt({ items, misfits = [], candidate = null, round = 1, subject = '', image }) {
  const feedback = misfits.length
    ? `These items did not match the last candidate. The candidate and its actual outputs were:\n${JSON.stringify({ candidate, misfits })}\nIf a photo is available, look at the uncertain items once more. Use the candidate rule to say which alternative reading would fit. Rethink the rule and do not merely special-case the items.`
    : 'No candidate has been checked yet.';
  return {
    system: RULE_SYSTEM,
    kind: 'rules',
    image,
    prompt: `Subject: ${subject || 'unknown'}. Round ${round} of at most 2.\nPage readings:\n${JSON.stringify(items)}\n${feedback}\nEnd with one JSON object in a \`\`\`json block: {"allRight":false,"rules":[{"rule":"one short sentence","steps":["first step","second step"],"js":"s=>..."}],"proposals":[{"q":"43 + 88","right":"131","notice":"Check the tens and ones separately."}]}. If no single rule fits at least two thirds of the page, return an empty rules array. If every answer is right, return allRight true and empty arrays.\n${RULE_WORK}`
  };
}
