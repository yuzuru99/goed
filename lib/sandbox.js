import { getQuickJS, shouldInterruptAfterDeadline } from 'quickjs-emscripten';

const TIME_LIMIT_MS = 200;
const MEMORY_LIMIT_BYTES = 16 * 1024 * 1024;
let quickJsPromise;

function engine() {
  quickJsPromise ||= getQuickJS();
  return quickJsPromise;
}

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function answerLiterals(source, answers) {
  let count = 0;
  const numericSource = source
    .replace(/\[[^\]]*\]/g, '[]')
    .replace(/%\s*-?\d+(?:\.\d+)?/g, '%');
  for (const answer of new Set(answers.filter((value) => String(value).length > 0))) {
    const text = String(answer);
    const quoted = source.includes(JSON.stringify(text)) || source.includes(`'${text.replace(/['\\]/g, '\\$&')}'`);
    const numeric = /^-?\d+(?:\.\d+)?$/.test(text) && new RegExp(`(^|[^\\w.])${escapeRegExp(text)}(?=$|[^\\w.])`).test(numericSource);
    if (quoted || numeric) count += 1;
  }
  return count;
}

function errorText(vm, handle) {
  try {
    const value = vm.dump(handle);
    if (typeof value === 'string') return value;
    return String(value?.message || value?.name || value);
  } catch {
    return 'The function could not be run.';
  }
}

async function runOne(QuickJS, source, item, timeLimitMs) {
  const runtime = QuickJS.newRuntime();
  runtime.setMemoryLimit(MEMORY_LIMIT_BYTES);
  runtime.setMaxStackSize(1024 * 512);
  const vm = runtime.newContext();
  const handles = [];
  try {
    runtime.setInterruptHandler(shouldInterruptAfterDeadline(Date.now() + timeLimitMs));
    const fnResult = vm.evalCode(`(${source})`, 'rule.js');
    if (fnResult.error) {
      const message = errorText(vm, fnResult.error);
      fnResult.error.dispose();
      return { output: null, error: `The function is not valid: ${message}` };
    }
    const fn = fnResult.value;
    handles.push(fn);
    if (vm.typeof(fn) !== 'function') return { output: null, error: 'The rule is not a function.' };
    const arg = vm.newString(item);
    handles.push(arg);
    const call = vm.callFunction(fn, vm.undefined, arg);
    if (call.error) {
      const message = errorText(vm, call.error);
      call.error.dispose();
      return { output: null, error: /interrupt/i.test(message) ? 'The function reached its time limit.' : message };
    }
    handles.push(call.value);
    let output;
    try {
      output = String(vm.dump(call.value));
    } catch {
      output = null;
    }
    return { output, error: output === null ? 'The function did not return text.' : null };
  } catch (error) {
    return { output: null, error: /interrupt|time/i.test(error.message) ? 'The function reached its time limit.' : error.message };
  } finally {
    for (const handle of handles.reverse()) {
      try { handle.dispose(); } catch {}
    }
    try { vm.dispose(); } catch {}
    try { runtime.dispose(); } catch {}
  }
}

export async function runFunction(source, items, { pageAnswers = [], budget } = {}) {
  if (typeof source !== 'string' || !source.trim()) {
    return { ok: false, code: 'FUNCTION', error: 'Step 5 did not provide a function.', outputs: [], errors: [] };
  }
  if (answerLiterals(source, pageAnswers) >= 3) {
    return { ok: false, code: 'ANSWERS', error: 'This function remembers the page instead of explaining it.', outputs: [], errors: [] };
  }
  const QuickJS = await engine();
  const started = Date.now();
  const deadline = started + (budget?.remaining ?? 1000);
  const outputs = [];
  const errors = [];
  for (const item of items) {
    const remaining = deadline - Date.now();
    if (remaining <= 0) {
      outputs.push(null);
      errors.push('The page reached its one-second checking budget.');
      continue;
    }
    const result = await runOne(QuickJS, source, String(item), Math.min(TIME_LIMIT_MS, remaining));
    outputs.push(result.output);
    errors.push(result.error);
    await new Promise((resolve) => setImmediate(resolve));
  }
  if (budget) budget.remaining = Math.max(0, budget.remaining - (Date.now() - started));
  return { ok: true, outputs, errors };
}
