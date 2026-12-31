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
  main.innerHTML = `<section class="panel error-panel" role="alert"><h1>We could not finish that check.</h1><p>${escapeHtml(message)}</p><div class="button-row"><button class="button" data-action="home" type="button">Start again</button><button class="button button-light" data-action="back-reading" type="button">Fix what it read</button></div></section>`;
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
  const reader = new FileReader();
  reader.addEventListener('load', async () => {
    state.image = reader.result;
    state.sample = null;
    await readPhoto();
  });
  reader.readAsDataURL(file);
});

async function readSample() {
  state.busy = true;
  renderLoading(`Reading ${samples[state.sample].name}’s page`);
  try {
    state.reading = await api('/api/read', { sample: state.sample });
    renderReading();
  } catch (error) {
    renderError(error.message);
  } finally {
    state.busy = false;
  }
}

async function readPhoto() {
  state.busy = true;
  renderLoading('Reading the handwriting');
  try {
    state.reading = await api('/api/read', { image: state.image });
    renderReading();
  } catch (error) {
    renderError(error.message);
  } finally {
    state.busy = false;
  }
}

function renderReading() {
  const { name, items } = state.reading;
  const image = state.sample ? `/samples/${state.sample}.jpg` : state.image;
  const uncertainCount = items.filter((item) => item.unsure).length;
  document.title = `Check ${name}’s reading — Goed`;
  main.innerHTML = `
    <section class="reading-layout" aria-labelledby="reading-title">
      <div class="reading-photo paper-frame"><img src="${escapeHtml(image)}" alt="${escapeHtml(name)}’s homework page"></div>
      <div>
        <h1 id="reading-title">Is this what ${escapeHtml(name)} wrote?</h1>
        <p class="lede">Goed read ${pronoun(name)} handwriting. ${uncertainCount ? `It is not sure about ${uncertainCount === 1 ? 'the answer' : `the ${uncertainCount} answers`} in yellow, so look at ${uncertainCount === 1 ? 'that' : 'those'} first.` : 'Check that every question and answer was read correctly.'} Change anything it got wrong, but leave ${escapeHtml(name)}’s mistakes in.</p>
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
          <div class="reading-actions"><button class="button" type="submit">Yes, find ${pronoun(name)} rule</button><button class="button button-light" type="button" data-action="home">Check another page</button></div>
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
  return ['Mia', 'Ada'].includes(name) ? 'her' : 'his';
}

async function startDiagnosis() {
  state.busy = true;
  state.controller = new AbortController();
  renderLoading(`Checking ${state.reading.name}’s answers and testing possible rules`);
  try {
    const body = state.sample ? { sample: state.sample, items: state.reading.items } : { items: state.reading.items, image: state.image, subject: state.reading.subject };
    state.diagnosis = await api('/api/diagnose', body, state.controller.signal);
    renderDiagnosis();
  } catch (error) {
    if (error.name !== 'AbortError') renderError(error.message);
  } finally {
    state.busy = false;
    state.controller = null;
  }
}

function renderDiagnosis() {
  if (state.diagnosis.outcome === 'nearly') return renderMisfits();
  if (state.diagnosis.outcome === 'fits') return renderRule();
  renderOutcome();
}

function renderMisfits() {
  const { name } = state.reading;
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
          const title = /second number/i.test(item.maybe || '') ? 'What is the second number?' : /answer/i.test(item.maybe || '') ? 'What is his answer?' : `What did ${escapeHtml(name)} write?`;
          return `<article class="panel misfit-card">
            <div class="misfit-crop" role="img" aria-label="Close-up of ${escapeHtml(item.q)}" style="${cropStyle(readingIndex)}"></div>
            <div class="misfit-question"><h2>${title}</h2><div class="choice-list">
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

function renderOutcome() {
  main.innerHTML = '<section class="panel"><h1>Result screen</h1><p>Next: explain this result and offer a way forward.</p></section>';
}

renderStart();
