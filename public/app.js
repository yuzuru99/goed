import { childName, childPossessive, they } from './text.js';
import { chooseWorkedExample, localAnswer, ruleSummary } from './reasoning.js';
import { runRequest } from './request.js';
import { errorActions, normaliseReading } from './recovery.js';
import { misfitContext } from './misfits.js';

const main = document.querySelector('#main');
const live = document.querySelector('#live');
const printSheet = document.querySelector('#print-sheet');
const state = { reading: null, diagnosis: null, sample: null, image: null, busy: false, controller: null };
const samples = {
  mia: { name: 'Mia', subject: 'subtraction' },
  leo: { name: 'Leo', subject: 'past tense' },
  ada: { name: 'Ada', subject: 'clock times' },
  noah: { name: 'Noah', subject: 'addition' },
  sam: { name: 'Sam', subject: 'subtraction' }
};
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const say = (message) => { live.textContent = message; };
const focusMain = () => main.focus({ preventScroll: true });

function renderStart() {
  document.title = 'Goed — find the rule behind a mistake';
  main.innerHTML = `
    <section class="start-grid" aria-labelledby="start-title">
      <div class="start-copy">
        <h1 class="start-title" id="start-title">A child who writes “goed” is following a rule.</h1>
        <p class="lede">Photograph one page of homework. Goed works out the rule behind the wrong answers, then guesses the next one so you can see if it is right.</p>
        <div class="start-actions">
          <button class="button" data-action="take-photo" type="button">Take a photo of a page</button>
          <button class="button button-light" data-action="choose-picture" type="button">Choose a picture</button>
        </div>
        <input class="visually-hidden" id="photo-input" type="file" accept="image/*" capture="environment" aria-label="Choose a homework photo">
        <p class="sample-prompt">No page at hand? Try one of these.</p>
        <div class="sample-grid">
          ${['mia', 'leo', 'ada'].map((key) => `<button class="sample-card" type="button" data-sample="${key}"><img src="/samples/${key}.jpg" alt="${samples[key].name}’s ${samples[key].subject} page"><span>${samples[key].name}, ${samples[key].subject}</span></button>`).join('')}
        </div>
        <details class="more-samples"><summary>Try Noah or Sam</summary><div class="sample-grid">
          ${['noah', 'sam'].map((key) => `<button class="sample-card" type="button" data-sample="${key}"><img src="/samples/${key}.jpg" alt="${samples[key].name}’s ${samples[key].subject} page"><span>${samples[key].name}, ${samples[key].subject}</span></button>`).join('')}
        </div></details>
      </div>
      <div class="start-picture paper-frame" aria-label="Example of Goed guessing Leo’s next answer">
        <img src="/samples/leo.jpg" alt="Leo’s past-tense homework with ticks and crosses">
        <aside class="example-guess"><span>Next word: <strong>run</strong></span><span>Leo will write <b class="handwritten">runed</b></span></aside>
      </div>
    </section>`;
}

function renderLoading(message) {
  document.title = 'Checking the page — Goed';
  main.innerHTML = `<section class="loading-panel" aria-labelledby="loading-title"><div class="spinner" aria-hidden="true"></div><h1 id="loading-title">${escapeHtml(message)}</h1><p>This can take a little while. You can stop and return to the start.</p><button class="button button-light" data-action="cancel" type="button">Stop checking</button></section>`;
  say(message);
}

function renderError(message) {
  document.title = 'Something went wrong — Goed';
  const actions = errorActions({ hasReading: Boolean(state.reading), hasImage: Boolean(state.image), hasSample: Boolean(state.sample) });
  main.innerHTML = `<section class="panel error-panel" role="alert"><h1>We could not finish that check.</h1><p>${escapeHtml(message)}</p><input class="visually-hidden" id="photo-input" type="file" accept="image/*" capture="environment" aria-label="Choose a homework photo"><div class="button-row">${actions.map((item, index) => `<button class="button${index ? ' button-light' : ''}" data-action="${item.action}" type="button">${item.label}</button>`).join('')}</div></section>`;
}

async function api(path, body, signal) {
  const response = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message || 'Please try again.');
  return data;
}

function stopChecking() {
  state.controller?.abort();
  state.controller = null;
  state.busy = false;
  renderStart();
  say('Checking stopped.');
}

main.addEventListener('click', async (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.action === 'cancel') return stopChecking();
  if (state.busy) return;
  if (button.dataset.sample) {
    state.sample = button.dataset.sample;
    state.image = null;
    state.reading = null;
    state.diagnosis = null;
    await readSample();
  }
  if (button.dataset.misfit !== undefined && button.dataset.choice) {
    const item = state.diagnosis.misfits[Number(button.dataset.misfit)];
    const changes = /second number/i.test(item.maybe || '')
      ? { q: item.q.replace(/\d+$/, button.dataset.choice) }
      : { a: button.dataset.choice };
    updateReading(item.q, changes);
    await startDiagnosis();
    return;
  }
  if (button.dataset.action === 'something-else') {
    main.querySelector(`#correction-${button.dataset.misfit}`).hidden = false;
    main.querySelector(`#correction-question-${button.dataset.misfit}`).focus();
    return;
  }
  if (button.dataset.action === 'show-rule') return renderRule();
  if (button.dataset.action === 'back-reading') return renderReading();
  if (button.dataset.action === 'retry-read') return state.sample ? readSample() : readPhoto();
  if (button.dataset.action === 'retry-diagnosis') return startDiagnosis();
  if (button.dataset.action === 'add-reading') {
    const form = main.querySelector('#reading-form');
    state.reading.items = state.reading.items.map((item, index) => ({ ...item, q: form.elements[`question-${index}`].value.trim(), a: form.elements[`answer-${index}`].value.trim() }));
    state.reading.items.push({ q: '', a: '', unsure: false });
    renderReading();
    main.querySelector(`#question-${state.reading.items.length - 1}`).focus();
    return;
  }
  if (button.dataset.action === 'practice') return renderPractice();
  if (button.dataset.action === 'print') return window.print();
  if (button.dataset.action === 'home' || button.dataset.action === 'cancel') {
    stopChecking();
    focusMain();
  }
  if (button.dataset.action === 'take-photo' || button.dataset.action === 'choose-picture') {
    const input = main.querySelector('#photo-input');
    if (button.dataset.action === 'take-photo') input.setAttribute('capture', 'environment');
    else input.removeAttribute('capture');
    input.click();
  }
});

main.addEventListener('change', async (event) => {
  if (event.target.id !== 'photo-input' || !event.target.files[0]) return;
  const file = event.target.files[0];
  if (!file.type.startsWith('image/')) return renderError('Choose an image file.');
  state.reading = null;
  state.diagnosis = null;
  const reader = new FileReader();
  reader.addEventListener('load', async () => {
    state.image = reader.result;
    state.sample = null;
    await readPhoto();
  });
  reader.readAsDataURL(file);
});

async function readSample() {
  const controller = new AbortController();
  state.controller = controller;
  state.busy = true;
  renderLoading(`Reading ${samples[state.sample].name}’s page`);
  try {
    await runRequest((signal) => api('/api/read', { sample: state.sample }, signal), {
      signal: controller.signal,
      onResult: (reading) => { state.reading = normaliseReading(reading); renderReading(); }
    });
  } catch (error) {
    if (error.name !== 'AbortError') renderError(error.message);
  } finally {
    if (state.controller === controller) {
      state.busy = false;
      state.controller = null;
    }
  }
}

async function readPhoto() {
  const controller = new AbortController();
  state.controller = controller;
  state.busy = true;
  renderLoading('Reading the handwriting');
  try {
    await runRequest((signal) => api('/api/read', { image: state.image }, signal), {
      signal: controller.signal,
      onResult: (reading) => { state.reading = normaliseReading(reading); renderReading(); }
    });
  } catch (error) {
    if (error.name !== 'AbortError') renderError(error.message);
  } finally {
    if (state.controller === controller) {
      state.busy = false;
      state.controller = null;
    }
  }
}

function renderReading() {
  const { items } = state.reading;
  const name = childName(state.reading.name);
  const image = state.sample ? `/samples/${state.sample}.jpg` : state.image;
  const uncertainCount = items.filter((item) => item.unsure).length;
  const empty = items.length === 0;
  document.title = `${empty ? 'Type the answers' : `Check ${name}’s reading`} — Goed`;
  main.innerHTML = `
    <section class="reading-layout" aria-labelledby="reading-title">
      <div class="reading-photo paper-frame"><img src="${escapeHtml(image)}" alt="${escapeHtml(name)}’s homework page"></div>
      <div>
        <h1 id="reading-title">${empty ? 'Type the questions and answers' : `Is this what ${escapeHtml(name)} wrote?`}</h1>
        <p class="lede">${empty ? 'Goed could not read any answers. Type at least four questions and exactly what your child wrote. Use “Add a question” for each new line.' : `Goed read their handwriting. ${uncertainCount ? `It is not sure about ${uncertainCount === 1 ? 'the answer' : `the ${uncertainCount} answers`} in yellow, so look at ${uncertainCount === 1 ? 'that' : 'those'} first.` : 'Check that every question and answer was read correctly.'} Change anything it got wrong, but leave ${escapeHtml(name)}’s mistakes in.`}</p>
        <form id="reading-form" class="panel reading-panel" novalidate>
          <div class="reading-list">
            ${items.map((item, index) => `
              <div class="reading-row${item.unsure ? ' unsure' : ''}">
                <label class="visually-hidden" for="question-${index}">Question ${index + 1}</label>
                <input id="question-${index}" name="question-${index}" value="${escapeHtml(item.q)}" autocomplete="off" required>
                <span aria-hidden="true">=</span>
                <label class="visually-hidden" for="answer-${index}">${escapeHtml(name)}’s answer to ${escapeHtml(item.q)}</label>
                <input class="answer-input handwritten" id="answer-${index}" name="answer-${index}" value="${escapeHtml(item.a)}" autocomplete="off" required>
              </div>`).join('')}
          </div>
          <div class="reading-actions"><button class="button" type="submit"${empty ? ' disabled' : ''}>${empty ? 'Check these answers' : 'Yes, find their rule'}</button><button class="button button-light" type="button" data-action="add-reading">Add a question</button><button class="button button-light" type="button" data-action="home">Check another page</button></div>
        </form>
      </div>
    </section>`;
  main.querySelector('#reading-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    state.reading.items = state.reading.items.map((item, index) => {
      const q = form.elements[`question-${index}`].value.trim();
      const a = form.elements[`answer-${index}`].value.trim();
      return { ...item, q, a, unsure: q === item.q && a === item.a ? item.unsure : false };
    });
    startDiagnosis();
  });
  focusMain();
}

function pronoun(name) {
  return they.subject;
}

function possessive(name) {
  return they.possessive;
}

async function startDiagnosis() {
  const controller = new AbortController();
  state.controller = controller;
  state.busy = true;
  renderLoading(`Checking ${childPossessive(state.reading.name)} answers and testing possible rules`);
  try {
    const body = state.sample ? { sample: state.sample, items: state.reading.items } : { items: state.reading.items, image: state.image, subject: state.reading.subject };
    await runRequest((signal) => api('/api/diagnose', body, signal), {
      signal: controller.signal,
      onResult: (diagnosis) => { state.diagnosis = diagnosis; renderDiagnosis(); }
    });
  } catch (error) {
    if (error.name !== 'AbortError') renderError(error.message);
  } finally {
    if (state.controller === controller) {
      state.busy = false;
      state.controller = null;
    }
  }
}

function renderDiagnosis() {
  if (state.diagnosis.outcome === 'nearly') return renderMisfits();
  if (state.diagnosis.outcome === 'fits') return renderRule();
  renderOutcome();
}

function renderMisfits() {
  const name = childName(state.reading.name);
  const misfits = state.diagnosis.misfits;
  const total = state.reading.items.length;
  document.title = `Review ${name}’s uncertain answers — Goed`;
  main.innerHTML = `
    <section aria-labelledby="misfits-title">
      <h1 id="misfits-title">One rule fits ${total - misfits.length} of ${escapeHtml(name)}’s ${total} answers.</h1>
      <p class="lede">The other ${misfits.length === 1 ? 'one may' : `${misfits.length} may`} be our mistake, not ${pronoun(name)}. Look at what ${pronoun(name)} wrote and tell us.</p>
      <div class="misfit-grid">
        ${misfits.map((item, index) => {
          const readingIndex = state.reading.items.findIndex((reading) => reading.q === item.q);
          const choices = String(item.maybe || '').match(/\d+/g) || [];
          const title = /second number/i.test(item.maybe || '') ? 'What is the second number?' : /answer/i.test(item.maybe || '') ? 'What is their answer?' : `What did ${escapeHtml(name)} write?`;
          return `<article class="panel misfit-card">
            <div class="misfit-crop" role="img" aria-label="Close-up of ${escapeHtml(item.q)}" style="${cropStyle(readingIndex)}"></div>
            <div class="misfit-question"><p class="misfit-reading" aria-label="${escapeHtml(misfitContext(item))}"><span>${escapeHtml(item.q)}</span> <span>=</span> <span class="handwritten">${escapeHtml(item.a)}</span></p><h2>${title}</h2><div class="choice-list">
              ${choices.map((choice) => `<button class="choice" type="button" data-misfit="${index}" data-choice="${escapeHtml(choice)}">${escapeHtml(choice)}</button>`).join('')}
              <button class="choice" type="button" data-action="something-else" data-misfit="${index}">Something else</button>
            </div><form class="correction-form" id="correction-${index}" hidden>
              <label for="correction-question-${index}">Question</label><input id="correction-question-${index}" value="${escapeHtml(item.q)}">
              <label for="correction-answer-${index}">${escapeHtml(name)}’s answer</label><input id="correction-answer-${index}" value="${escapeHtml(item.a)}">
              <button class="button" type="submit">Check these readings</button>
            </form></div>
          </article>`;
        }).join('')}
      </div>
      <div class="misfit-actions"><button class="button" type="button" data-action="show-rule">Show me the rule</button><button class="text-button" type="button" data-action="show-rule">You can also skip this.</button><button class="text-button" type="button" data-action="back-reading">Fix another reading</button></div>
    </section>`;
  main.querySelectorAll('.correction-form').forEach((form) => form.addEventListener('submit', (event) => {
    event.preventDefault();
    const index = Number(form.id.split('-')[1]);
    const item = state.diagnosis.misfits[index];
    updateReading(item.q, { q: form.elements[0].value.trim(), a: form.elements[1].value.trim() });
    startDiagnosis();
  }));
  focusMain();
}

function cropStyle(index) {
  if (state.sample !== 'noah' || index < 0) return `background-image:url('${state.sample ? `/samples/${state.sample}.jpg` : state.image}');background-size:cover;background-position:center`;
  const column = index % 3;
  const row = Math.floor(index / 3);
  const left = column === 0 ? 0 : column === 1 ? -200 : -400;
  const top = -20 - row * 180;
  return `background-image:url('/samples/noah.jpg');background-size:600px auto;background-position:${left}px ${top}px`;
}

function updateReading(oldQuestion, changes) {
  const index = state.reading.items.findIndex((item) => item.q === oldQuestion);
  if (index >= 0) state.reading.items[index] = { ...state.reading.items[index], ...changes, unsure: false };
}

function renderRule() {
  const name = childName(state.reading.name);
  const diagnosis = state.diagnosis;
  const guess = diagnosis.guess;
  const example = chooseWorkedExample(state.reading.items);
  document.title = `${name}’s rule — Goed`;
  main.innerHTML = `
    <section class="rule-layout" aria-labelledby="rule-title">
      <div>
        <h1 id="rule-title">${escapeHtml(diagnosis.rule)}</h1>
        <div class="panel worked-panel">
          <div class="worked-grid">
            <div class="worked-example handwritten" aria-label="${escapeHtml(example.q)} gives ${escapeHtml(example.a)}">${workedExample(example)}</div>
            <ol class="rule-steps">${diagnosis.steps.map((step) => `<li>${escapeHtml(step)}</li>`).join('')}</ol>
          </div>
        </div>
        <p class="rule-summary">${ruleSummary({ outcome: diagnosis.outcome, items: state.reading.items, misfits: diagnosis.misfits })}</p>
      </div>
      <section class="panel guess-panel" aria-labelledby="guess-title">
        <h2 id="guess-title">See if we are right</h2>
        <p>Ask ${escapeHtml(name)} to do this one on paper. Our guess is under the flap.</p>
        <div class="guess-equation${guess.q.length > 10 ? ' long-guess' : ''}"><span>${escapeHtml(guess.q)}</span><span>=</span><div class="answer-box" id="answer-box"><span class="answer-value handwritten" id="answer-value" aria-hidden="true">${escapeHtml(guess.child)}</span><div class="flap" id="guess-flap" aria-hidden="true">Our guess is under here</div></div></div>
        <label class="answer-label" for="child-answer">What did ${escapeHtml(name)} write?</label>
        <input class="child-answer handwritten" id="child-answer" autocomplete="off">
        <p class="answer-feedback" id="answer-feedback" role="status"></p>
        <div class="guess-actions"><button class="button" id="flap-button" type="button" aria-expanded="false" aria-controls="guess-flap">Lift the flap</button><button class="button button-light" id="practice-button" type="button" data-action="practice" hidden>Get practice for ${escapeHtml(name)}</button><button class="button button-light" id="close-flap" type="button" hidden>Close the flap</button></div>
      </section>
    </section>`;
  main.querySelector('#flap-button').addEventListener('click', () => openFlap());
  main.querySelector('#close-flap').addEventListener('click', () => closeFlap());
  focusMain();
}

function workedExample(item) {
  const arithmetic = item.q.match(/^(-?\d+)\s*([+\-x])\s*(-?\d+)$/);
  if (arithmetic) return `<span>${escapeHtml(arithmetic[1])}</span><span>${escapeHtml(arithmetic[2])} ${escapeHtml(arithmetic[3])}</span><span class="worked-line">${escapeHtml(item.a)}</span>`;
  return `<span>${escapeHtml(item.q)}</span><span class="worked-arrow">→</span><span>${escapeHtml(item.a)}</span>`;
}

async function openFlap() {
  const flap = main.querySelector('#guess-flap');
  const button = main.querySelector('#flap-button');
  flap.style.transform = 'rotateX(110deg)';
  flap.setAttribute('aria-hidden', 'true');
  main.querySelector('#answer-value').setAttribute('aria-hidden', 'false');
  button.setAttribute('aria-expanded', 'true');
  button.hidden = true;
  main.querySelector('#practice-button').hidden = false;
  main.querySelector('#close-flap').hidden = false;
  const answer = main.querySelector('#child-answer').value.trim();
  if (answer) {
    main.querySelector('#answer-feedback').textContent = 'Checking that answer…';
    try {
      const result = await api('/api/answer', { diagnosis: state.diagnosis, answer });
      state.diagnosis.rules = result.rules;
      if (!result.holds && result.rules.length === 1) {
        state.diagnosis.rule = result.rules[0].rule;
        state.diagnosis.steps = result.rules[0].steps || [];
      }
      main.querySelector('#answer-feedback').textContent = result.holds && result.rules.length === 1
        ? `${childName(state.reading.name)} wrote ${answer} too. The rule holds.`
        : result.message;
    } catch (error) {
      main.querySelector('#answer-feedback').textContent = error.message;
    }
  } else {
    main.querySelector('#answer-feedback').textContent = `Ask ${childName(state.reading.name)} first, then type what they wrote.`;
  }
  main.querySelector('#practice-button').focus();
}

function closeFlap() {
  main.querySelector('#guess-flap').style.transform = '';
  main.querySelector('#answer-value').setAttribute('aria-hidden', 'true');
  const button = main.querySelector('#flap-button');
  button.hidden = false;
  button.setAttribute('aria-expanded', 'false');
  main.querySelector('#practice-button').hidden = true;
  main.querySelector('#close-flap').hidden = true;
  button.focus();
}

function renderPractice() {
  const name = childName(state.reading.name);
  const practice = state.diagnosis.practice;
  const countUp = practice.length === 3 && practice.every((item) => countUpSteps(item).length);
  document.title = `Practice for ${name} — Goed`;
  printSheet.innerHTML = `<h1>Practice for ${escapeHtml(name)}</h1>${practice.map((item) => `<p class="print-question">${escapeHtml(item.q)} =</p>`).join('')}`;
  main.innerHTML = `
    <section aria-labelledby="practice-title">
      <h1 id="practice-title">Three questions ${pronoun(name)} rule cannot survive</h1>
      <p class="lede">${countUp ? `The two numbers are close together, so ${escapeHtml(name)} can check by counting up. Let ${pronoun(name)} find out that ${possessive(name)} answer is far too big. Do not tell ${pronoun(name)} first.` : `Let ${escapeHtml(name)} try these three questions. Each one exposes a different part of the rule. Do not give the answers first.`}</p>
      <div class="panel practice-panel">
        ${practice.map((item) => `<article class="practice-row">
          <div class="practice-question">${escapeHtml(item.q)}</div>
          <div class="practice-rule">Their rule gives <span class="handwritten">${escapeHtml(item.child)}</span></div>
          <div class="practice-check">${countUp ? countUpMarkup(item) : `<p>${escapeHtml(item.notice)}</p>`}</div>
        </article>`).join('')}
      </div>
      <div class="practice-footer"><p>${whyText(practice.find((item) => {
    const parts = item.q.match(/^(\d+)\s*-\s*(\d+)$/);
    return parts && Number(parts[1]) % 10 < Number(parts[2]) % 10;
  }) || practice[0])}</p><div class="button-row"><button class="button" type="button" data-action="print">Print a page for ${escapeHtml(name)}</button><button class="button button-light" type="button" data-action="home">Check another page</button></div></div>
    </section>`;
  focusMain();
}

function countUpSteps(item) {
  const match = item.q.match(/^(\d+)\s*-\s*(\d+)$/);
  if (!match) return [];
  const start = Number(match[2]);
  const end = Number(match[1]);
  if (end < start || end - start > 12) return [];
  return Array.from({ length: end - start }, (_, index) => start + index + 1);
}

function countUpMarkup(item) {
  const match = item.q.match(/^(\d+)\s*-\s*(\d+)$/);
  return `<span>Count up from ${escapeHtml(match[2])}:</span><div class="count-up">${countUpSteps(item).map((number) => `<span>${number}</span>`).join('')}</div><span>That is ${escapeHtml(localAnswer(item.q))}.</span>`;
}

function whyText(item) {
  const match = item?.q.match(/^(\d+)\s*-\s*(\d+)$/);
  if (match && Number(match[1]) % 10 < Number(match[2]) % 10) {
    const tens = Math.floor(Number(match[1]) / 10);
    const ones = Number(match[1]) % 10;
    const onesToTake = Number(match[2]) % 10;
    return `When ${childName(state.reading.name)} asks why, put out ${tens} tens and ${ones} ones. To take away ${onesToTake} ${onesToTake === 1 ? 'one' : 'ones'} ${childName(state.reading.name)} has to swap a ten first. That is the step missing from their rule.`;
  }
  return `When ${childName(state.reading.name)} asks why, use the notice beside the question and work through one step together.`;
}

function renderOutcome() {
  const name = childName(state.reading.name);
  const outcome = state.diagnosis.outcome;
  if (outcome === 'none') {
    const examples = state.reading.items.filter((item) => {
      const parts = item.q.match(/^(\d+)\s*-\s*(\d+)$/);
      return parts && item.a !== localAnswer(item.q) && Number(parts[1]) % 10 >= Number(parts[2]) % 10;
    }).slice(0, 2);
    const advice = examples.length === 2
      ? `Sit with ${pronoun(name)} for two of these and ask ${pronoun(name)} to say each step out loud: ${examples[0].q.replace('-', '−')} and ${examples[1].q.replace('-', '−')}. ${name} missed both, and neither needs a ten swapped.`
      : `Sit with ${name} for two of these and ask ${pronoun(name)} to say each step out loud. Work out together where the first step becomes uncertain.`;
    document.title = `No single rule for ${name} — Goed`;
    main.innerHTML = `
      <section class="outcome-layout" aria-labelledby="outcome-title">
        <div class="reading-photo paper-frame"><img src="${escapeHtml(state.sample ? `/samples/${state.sample}.jpg` : state.image)}" alt="${escapeHtml(name)}’s homework page"></div>
        <div><h1 id="outcome-title">There is no single rule behind ${escapeHtml(name)}’s page.</h1>
          <p class="lede">Goed tried several, and none of them gives all ${possessive(name)} answers. ${escapeHtml(name)}’s mistakes are off by a different amount each time, which looks more like guessing or rushing than a habit.</p>
          <section class="panel advice-panel" aria-labelledby="advice-title"><h2 id="advice-title">What to do instead</h2><p>${escapeHtml(advice)}</p></section>
          <div class="button-row"><button class="button" type="button" data-action="home">Check another page</button><button class="button button-light" type="button" data-action="back-reading">Fix what it read</button></div>
        </div>
      </section>`;
  } else if (outcome === 'right') {
    document.title = `Nothing to fix for ${name} — Goed`;
    main.innerHTML = `<section class="panel centered-outcome"><h1>Nothing to fix here.</h1><p class="lede">Every answer on ${escapeHtml(name)}’s page is right. There is no wrong rule to work on.</p><div class="button-row"><button class="button" type="button" data-action="home">Check another page</button><button class="button button-light" type="button" data-action="back-reading">Fix what it read</button></div></section>`;
  } else {
    document.title = `Could not read ${name}’s page — Goed`;
    main.innerHTML = `<section class="panel centered-outcome"><h1>We could not read enough answers.</h1><p class="lede">Try a photo taken from straight above, with the whole page visible and no shadows. You can also type the questions and answers yourself.</p><div class="button-row"><button class="button" type="button" data-action="back-reading">Type the answers</button><button class="button button-light" type="button" data-action="home">Try another photo</button></div></section>`;
  }
  focusMain();
}

renderStart();
