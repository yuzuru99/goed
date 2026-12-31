const READ_SYSTEM = `You read one page of a child's mathematics or language homework. Look at the photo yourself, digit by digit. Handwriting may wobble and a digit may be written back to front. Never correct an answer. A crossed-out answer does not count; use the answer written instead. Leave out items without an answer. Ignore a teacher's red marks. Return only JSON.`;

const RULE_SYSTEM = `You find the one wrong rule behind a child's answers. The child does not guess: the answers come from one consistent procedure, wrong in some way. Look at right answers as well as wrong ones. Write at most three candidate rules. Each rule must be one plain procedure a child could follow, written in words a parent understands. Do not use words like "procedure" or "operand", and do not write formula tricks such as "subtract ninety more". Each function takes the item text and returns the text the child writes. Never list the page's own items in a function. The function may use only Math, String, Number, parseInt, parseFloat and RegExp from the outside. No comments. Also propose at least six new items of the same kind, each with its right answer and a short notice that helps the child notice the mistake alone. Return only JSON.`;

export function readPrompt(image) {
  return {
    system: READ_SYSTEM,
    image,
    prompt: `Read every answered item on this page. Write each item as 85 - 58, 43 + 88, 13 x 5, 6.9 + 8.28, 1:55 + 20, or just the word. Return one JSON object with this shape: {"name":"","items":[{"q":"85 - 58","a":"33","unsure":false}],"subject":"subtraction"}. When a character could be read in two ways, set unsure to a short string giving the useful alternatives, such as "21 or 27 for the second number"; otherwise use false.`
  };
}

export function rulesPrompt({ items, misfits = [], candidate = null, round = 1, subject = '', image }) {
  const feedback = misfits.length
    ? `These items did not match the last candidate. The candidate and its actual outputs were:\n${JSON.stringify({ candidate, misfits })}\nIf a photo is available, look at the uncertain items once more. Use the candidate rule to say which alternative reading would fit. Rethink the rule and do not merely special-case the items.`
    : 'No candidate has been checked yet.';
  return {
    system: RULE_SYSTEM,
    image,
    prompt: `Subject: ${subject || 'unknown'}. Round ${round} of at most 4.\nPage readings:\n${JSON.stringify(items)}\n${feedback}\nReturn one JSON object: {"allRight":false,"rules":[{"rule":"one short sentence","steps":["first step","second step"],"js":"s=>..."}],"proposals":[{"q":"43 + 88","right":"131","notice":"Check the tens and ones separately."}]}. If no single rule fits at least two thirds of the page, return an empty rules array. If every answer is right, return allRight true and empty arrays.`
  };
}
