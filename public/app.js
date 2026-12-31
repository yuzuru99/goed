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
  if (!button || state.busy) return;
  if (button.dataset.sample) {
    state.sample = button.dataset.sample;
    state.image = null;
    await readSample();
  }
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
  main.innerHTML = '<section class="panel"><h1>Reading screen</h1><p>Next: make every reading editable.</p></section>';
}

renderStart();
