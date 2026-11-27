'use strict';

const icons = {
  mountain: '<path d="m2 19 6-10 4 6 4-11 6 15H2Z"/><path d="m13.8 10 2.2 1.5 1.6-1.4M6.6 11.5l1.5 1.1 1.2-1"/>',
  home: '<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9Z"/><path d="M9 21v-7h6v7"/>',
  map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Zm6-3v15m6-12v15"/>',
  game: '<path d="M6.2 7h11.6c1.6 0 2.8 1.1 3.1 2.7l1 5.3a2.6 2.6 0 0 1-4.4 2.3l-2.3-2.4H8.8l-2.3 2.4a2.6 2.6 0 0 1-4.4-2.3l1-5.3A3.2 3.2 0 0 1 6.2 7Z"/><path d="M7.5 9.8v4m-2-2h4m5.5-.5h.01m3 1.5h.01"/>',
  camera: '<path d="M4 7h3l2-3h6l2 3h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z"/><circle cx="12" cy="13" r="3.5"/>',
  siren: '<path d="M6 19v-6a6 6 0 1 1 12 0v6M4 19h16v2H4zM12 2v2M4.2 5.5l1.5 1.5m14.1-1.5L18.3 7M12 11v4"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/>',
  navigation: '<path d="m21 3-6.5 18-4-7.5L3 9.5 21 3Z"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  'arrow-up': '<path d="M6 18 18 6M8 6h10v10"/>',
  message: '<path d="M21 11a8 8 0 0 1-8 8H7l-4 3v-6a8 8 0 0 1 7-13h3a8 8 0 0 1 8 8Z"/><path d="M7.5 9h9m-9 4h5"/>',
  sprout: '<path d="M12 21v-8m0 3C5 16 3 11 3 6c5 0 9 3 9 8m0-.5C12 7 16 4 21 4c0 5-3 10-9 10"/>',
  trees: '<path d="m7 5-4 6h2l-3 4h10l-3-4h2L7 5Zm0 10v4m10-17-4 6h2l-4 6h3l-3 4h12l-3-4h3l-4-6h2l-4-6Zm0 16v4"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>',
  phone: '<path d="M22 17v3a2 2 0 0 1-2 2 19 19 0 0 1-9-3.3 19 19 0 0 1-5.7-5.7A19 19 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 1.7l.6 3a2 2 0 0 1-.5 2L7.8 10a15 15 0 0 0 6.2 6.2l1.3-1.3a2 2 0 0 1 2-.5l3 .6a2 2 0 0 1 1.7 2Z"/>',
  leaf: '<path d="M20 4C10 4 4 7 4 14a6 6 0 0 0 6 6c7 0 10-6 10-16ZM4 20l9-9"/>'
};

function fillIcons(root) {
  root.querySelectorAll('[data-icon]').forEach(element => {
    element.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + icons[element.dataset.icon] + '</svg>';
  });
}

const panel = document.querySelector('#panel');
const body = document.querySelector('#panel-body');
const mapLink = 'https://www.google.com/maps/';
let screenVersion = 0;
let stream;
let photoUrl;
const settings = readSettings();

function readSettings() {
  try {
    return JSON.parse(localStorage.getItem('safe-adventure-kit')) || {};
  } catch {
    return {};
  }
}

function saveSetting(key, value) {
  const updated = { ...settings, [key]: value };
  try {
    localStorage.setItem('safe-adventure-kit', JSON.stringify(updated));
    Object.assign(settings, updated);
    return true;
  } catch {
    body.querySelector('[role="status"]').textContent = 'This browser couldn’t save your changes. Try opening the app in a regular browser tab.';
    return false;
  }
}

function updateHome() {
  document.querySelector('#home-summary').textContent = settings.home || 'Save a place to find your way back to.';
  document.querySelector('#home-action').textContent = settings.home ? 'Edit home location' : 'Set home location';
}

function updateConnection() {
  document.querySelector('#connection').classList.toggle('offline', !navigator.onLine);
  document.querySelector('#connection-label').textContent = navigator.onLine ? 'Online' : 'Offline';
  body.querySelectorAll('[data-needs-internet]').forEach(link => {
    link.setAttribute('aria-disabled', String(!navigator.onLine));
  });
}

function stopCamera() {
  stream?.getTracks().forEach(track => track.stop());
  stream = undefined;
  if (photoUrl) URL.revokeObjectURL(photoUrl);
  photoUrl = undefined;
}

function setScreen(icon, title, content, urgent = false) {
  const wasOpen = panel.open;
  screenVersion++;
  stopCamera();
  body.innerHTML = `<span class="dialog-icon ${urgent ? 'emergency' : ''}" data-icon="${icon}"></span><h2 id="panel-title" tabindex="-1">${title}</h2>${content}<p class="status" role="status"></p>`;
  fillIcons(body);
  updateConnection();
  if (!wasOpen) panel.showModal();
  body.querySelector('h2').focus();
}

function say(message) {
  body.querySelector('[role="status"]').textContent = message;
}

function action(label, icon, className = '', attributes = '') {
  return `<button type="button" class="action ${className}" ${attributes}>${icon ? `<span data-icon="${icon}"></span>` : ''}${label}</button>`;
}

function locate() {
  const version = screenVersion;
  const locateButton = body.querySelector('#locate');
  if (!navigator.geolocation) {
    say('This browser doesn’t support location access.');
    return;
  }
  locateButton.disabled = true;
  say('Looking for your location…');
  navigator.geolocation.getCurrentPosition(({coords}) => {
    if (version !== screenVersion || !panel.open) return;
    locateButton.disabled = false;
    const coordinates = [coords.latitude.toFixed(5), coords.longitude.toFixed(5)].join(', ');
    const box = body.querySelector('#location-box');
    box.querySelector('p').textContent = coordinates + ' · about ' + Math.ceil(coords.accuracy) + ' m accuracy';
    box.hidden = false;
    const link = body.querySelector('#current-map');
    link.href = mapLink + 'search/?api=1&query=' + encodeURIComponent(coordinates);
    link.hidden = false;
    say('Location found.');
  }, error => {
    if (version !== screenVersion || !panel.open) return;
    locateButton.disabled = false;
    const message = error.code === 1
      ? 'Location access is blocked. Allow it in your browser settings and try again.'
      : 'Your location couldn’t be found. If you can do so safely, try from a spot with a clear view of the sky.';
    say(message);
  }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 });
}

const locationBox = `<div class="data-box" id="location-box" hidden><strong>Your approximate coordinates</strong><p></p><a class="text-button" id="current-map" data-needs-internet target="_blank" rel="noopener noreferrer" hidden>View on Google Maps <span data-icon="arrow-up"></span></a></div>`;

function showMaps() {
  setScreen('map', 'Maps &amp; Home', `
    <p class="lede">Look up your current location or open walking directions to your home base.</p>
    <div class="data-box"><strong>Home base</strong><p id="saved-home"></p>
      <button type="button" class="text-button" data-open="home-edit">${settings.home ? 'Edit home location' : 'Set home location'} <span data-icon="arrow"></span></button>
    </div>
    <div class="panel-actions">
      ${settings.home ? '<a id="directions" class="action" data-needs-internet target="_blank" rel="noopener noreferrer"><span data-icon="navigation"></span> Walking directions</a>' : ''}
      ${action('Find my location', 'compass', 'secondary', 'id="locate"')}
      <a class="action secondary" href="https://www.google.com/maps/" data-needs-internet target="_blank" rel="noopener noreferrer">Google Maps <span data-icon="arrow-up"></span></a>
    </div>${locationBox}
    <p class="lede">Google Maps links need internet access. Check the destination and follow signed paths.</p>`);
  body.querySelector('#saved-home').textContent = settings.home || 'No place saved yet.';
  if (settings.home) {
    body.querySelector('#directions').href = mapLink + 'dir/?api=1&travelmode=walking&destination=' + encodeURIComponent(settings.home);
  }
}

function showHomeEdit() {
  setScreen('home', 'Set your home base', `
    <p class="lede">Pick an address or a familiar meeting place. This stays in this browser and is sent to Google Maps only if you open directions.</p>
    <form class="panel-form" id="home-form">
      <label for="home-value">Address or place name</label>
      <input id="home-value" name="home" maxlength="160" required placeholder="A street address or your local library">
      <div class="panel-actions"><button class="action" type="submit">Save place</button>
      ${settings.home ? action('Remove place', '', 'secondary', 'id="remove-home"') : ''}</div>
    </form>`);
  body.querySelector('#home-value').value = settings.home || '';
  body.querySelector('#home-form').addEventListener('submit', event => {
    event.preventDefault();
    const location = event.currentTarget.elements.home.value.trim();
    if (!location) return say('Enter an address or place name.');
    if (saveSetting('home', location)) {
      updateHome();
      showMaps();
      say('Home base saved.');
    }
  });
  body.querySelector('#remove-home')?.addEventListener('click', () => {
    if (saveSetting('home', '')) {
      updateHome();
      showMaps();
      say('Home base removed.');
    }
  });
}

function contactActions() {
  if (!settings.contact) return action('Add trusted contact', 'message', 'secondary', 'data-open="contact-edit"');
  return `<a id="call-contact" class="action secondary"><span data-icon="phone"></span>Call trusted contact</a><a id="text-contact" class="action secondary"><span data-icon="message"></span>Text trusted contact</a>`;
}

function fillContactLinks() {
  if (!settings.contact) return;
  const number = settings.contact.number;
  body.querySelector('#call-contact').href = 'tel:' + number;
  body.querySelector('#text-contact').href = 'sms:' + number;
}

function showContacts() {
  setScreen('message', 'Stay in Touch', `
    <p class="lede">Keep a trusted person’s number handy, even when the app is offline.</p>
    ${settings.contact ? '<div class="data-box"><strong id="saved-name"></strong><p id="saved-number"></p><button class="text-button" data-open="contact-edit" type="button">Edit contact <span data-icon="arrow"></span></button></div>' : ''}
    <div class="panel-actions">${contactActions()}</div>
    <p class="lede">Calls and texts open your device’s phone or messaging app and need a supported connection.</p>`);
  if (settings.contact) {
    body.querySelector('#saved-name').textContent = settings.contact.name;
    body.querySelector('#saved-number').textContent = settings.contact.number;
    fillContactLinks();
  }
}

function showContactEdit() {
  setScreen('message', 'Your trusted contact', `
    <p class="lede">This contact is stored in this browser.</p>
    <form class="panel-form" id="contact-form">
      <label for="contact-name">Name</label>
      <input id="contact-name" name="person" maxlength="60" required>
      <label for="contact-number">Phone number</label>
      <input id="contact-number" name="phone" maxlength="30" type="tel" placeholder="Include country code if needed" required>
      <div class="panel-actions"><button class="action" type="submit">Save contact</button>
      ${settings.contact ? action('Remove contact', '', 'secondary', 'id="remove-contact"') : ''}</div>
    </form>`);
  body.querySelector('#contact-name').value = settings.contact?.name || '';
  body.querySelector('#contact-number').value = settings.contact?.number || '';
  body.querySelector('#contact-form').addEventListener('submit', event => {
    event.preventDefault();
    const person = event.currentTarget.elements.person.value.trim();
    const number = event.currentTarget.elements.phone.value.trim().replace(/[ ().-]/g, '');
    if (!person || !/^\+?\d{3,15}$/.test(number)) return say('Enter a name and a valid phone number.');
    if (saveSetting('contact', { name: person, number })) showContacts();
  });
  body.querySelector('#remove-contact')?.addEventListener('click', () => {
    if (saveSetting('contact', null)) showContacts();
  });
}

function showSos() {
  setScreen('siren', 'SOS &amp; emergency help', `
    <div class="data-box safety-box"><strong>In immediate danger?</strong><p>Use your phone to call the emergency number for where you are now. Ask someone nearby for help if you can’t call.</p></div>
    <form class="panel-form" id="emergency-form">
      <label for="emergency-number">Local emergency number</label>
      <input id="emergency-number" name="number" inputmode="numeric" pattern="[0-9]{2,6}" maxlength="6" required aria-describedby="emergency-examples">
      <p id="emergency-examples" class="status">Examples: 112 in the EU, 911 in the US and Canada, 999 or 112 in the UK.</p>
      <div class="panel-actions"><button class="action danger" type="submit"><span data-icon="phone"></span>Open emergency dialer</button></div>
    </form>
    <div class="panel-actions">${action('Find my location', 'compass', 'secondary', 'id="locate"')}${contactActions()}</div>
    ${locationBox}
    <p class="lede">Share nearby landmarks or your coordinates with the operator. This screen opens your device’s dialer. Calling requires a phone with emergency service available.</p>`, true);
  fillContactLinks();
  body.querySelector('#emergency-form').addEventListener('submit', event => {
    event.preventDefault();
    const number = event.currentTarget.elements.number.value;
    if (/^\d{2,6}$/.test(number)) window.location.href = 'tel:' + number;
  });
}

function showCamera() {
  setScreen('camera', 'Trail Camera', `
    <p class="lede">Take a photo or open one from your device. Photos stay here unless you download or share them yourself.</p>
    <div class="panel-actions">
      ${action('Open camera', 'camera', '', 'id="start-camera"')}
      <label class="action secondary" for="photo-file" tabindex="0">Open a photo</label>
      <input id="photo-file" type="file" accept="image/*" hidden>
    </div>
    <video autoplay muted playsinline hidden></video>
    <img class="photo-preview" alt="Your trail photo" hidden>
    <div class="panel-actions" id="photo-actions" hidden>
       ${action('Take photo', 'camera', '', 'id="capture" hidden')}
       <a class="action" id="download-photo" download hidden>Download photo</a>
    </div>`);
  const video = body.querySelector('video');
  const photo = body.querySelector('img');
  const capture = body.querySelector('#capture');
  const download = body.querySelector('#download-photo');
  const actions = body.querySelector('#photo-actions');
  const start = body.querySelector('#start-camera');
  const fileInput = body.querySelector('#photo-file');
  const version = screenVersion;
  let cameraRequest = 0;

  function showPhoto(blob, name) {
    cameraRequest++;
    start.disabled = false;
    stopCamera();
    video.srcObject = null;
    video.hidden = true;
    capture.hidden = true;
    photoUrl = URL.createObjectURL(blob);
    photo.src = download.href = photoUrl;
    download.download = name;
    photo.hidden = download.hidden = actions.hidden = false;
  }

  start.addEventListener('click', async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      say('Live camera access needs a secure browser page. You can still open a photo from your device.');
      return;
    }
    const request = ++cameraRequest;
    start.disabled = true;
    say('Waiting for camera access…');
    try {
      const camera = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
      if (version !== screenVersion || request !== cameraRequest || !panel.open) {
        camera.getTracks().forEach(track => track.stop());
        return;
      }
      stopCamera();
      stream = camera;
      video.srcObject = stream;
      video.hidden = capture.hidden = actions.hidden = false;
      photo.hidden = download.hidden = true;
      say('Camera ready.');
    } catch {
      if (version !== screenVersion || request !== cameraRequest || !panel.open) return;
      start.disabled = false;
      say('Camera unavailable. Check camera permissions or open a photo from your device.');
    }
  });

  body.querySelector('[for="photo-file"]').addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    fileInput.click();
  });
  fileInput.addEventListener('change', () => {
    const file = fileInput.files[0];
    if (!file) return;
    fileInput.value = '';
    if (!file.type.startsWith('image/')) return say('Choose an image file.');
    showPhoto(file, file.name);
    say('');
  });

  capture.addEventListener('click', () => {
    if (!video.videoWidth) return say('The camera is still getting ready.');
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    const request = cameraRequest;
    canvas.toBlob(blob => {
      if (version !== screenVersion || request !== cameraRequest || !panel.open) return;
      if (!blob) return say('The photo couldn’t be saved. Try again.');
      showPhoto(blob, 'trail-photo.jpg');
      say('Photo captured.');
    }, 'image/jpeg', 0.9);
  });
}

function showGames() {
  setScreen('game', 'Adventure Games', `
    <p class="lede">Pick a trail game. All three work offline.</p>
    <div class="game-list">
      ${action('Forest Match', 'trees', 'secondary', 'data-open="memory"')}
      ${action('Trail Quiz', 'compass', 'secondary', 'data-open="quiz"')}
      ${action('Nature Hunt', 'leaf', 'secondary', 'data-open="hunt"')}
    </div>`);
}

const gameBack = action('All games', 'game', 'secondary', 'data-open="games"');

function showMemory() {
  const symbols = ['🌲', '🍄', '🦊', '🌻', '🌲', '🍄', '🦊', '🌻'];
  for (let index = symbols.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1));
    [symbols[index], symbols[swap]] = [symbols[swap], symbols[index]];
  }
  setScreen('trees', 'Forest Match', `
    <p class="lede">Turn over two cards to find a matching pair.</p>
    <div class="game-grid">${symbols.map((_, index) => `<button type="button" class="memory-card" aria-label="Card ${index + 1}, face down">✦</button>`).join('')}</div>
    <div class="panel-actions">${action('New game', '', '', 'data-open="memory"')}${gameBack}</div>`);
  const version = screenVersion;
  let first = null;
  let waiting = false;
  let matches = 0;
  body.querySelectorAll('.memory-card').forEach((card, index) => {
    const names = {'🌲': 'Pine tree', '🍄': 'Mushroom', '🦊': 'Fox', '🌻': 'Sunflower'};
    card.addEventListener('click', () => {
      if (waiting || card.disabled || first?.index === index) return;
      card.textContent = symbols[index];
      card.setAttribute('aria-label', names[symbols[index]]);
      if (!first) {
        first = { card, index };
        return;
      }
      const previous = first;
      first = null;
      if (symbols[previous.index] === symbols[index]) {
        for (const match of [previous.card, card]) {
          match.classList.add('matched');
          match.disabled = true;
        }
        matches++;
        const next = body.querySelector('.memory-card:not(:disabled)') || body.querySelector('[data-open="memory"]');
        next.focus();
        say(matches === 4 ? 'You found all four pairs!' : 'Match found! ' + matches + ' of 4 pairs.');
        return;
      }
      waiting = true;
      say('Try another pair.');
      setTimeout(() => {
        if (version !== screenVersion) return;
        for (const revealed of [previous, { card, index }]) {
          revealed.card.textContent = '✦';
          revealed.card.setAttribute('aria-label', 'Card ' + (revealed.index + 1) + ', face down');
        }
        waiting = false;
      }, 850);
    });
  });
}

const quiz = [
  {
    question: 'Before a hike, what should you share with someone you trust?',
    options: ['Your route and when you’ll be back', 'Only the weather forecast', 'A photo of your shoes'],
    answer: 0,
    fact: 'Share your route and expected return time so someone knows when to check in.'
  },
  {
    question: 'What should you do if you spot a wild animal on the trail?',
    options: ['Offer it a snack', 'Watch quietly from a distance', 'Follow it for a closer photo'],
    answer: 1,
    fact: 'Give wild animals space and watch from a safe distance.'
  },
  {
    question: 'What can help you stay on the trail?',
    options: ['Taking every shortcut', 'Following animal tracks', 'Looking for signs and trail markers'],
    answer: 2,
    fact: 'Follow posted trail signs and markers so you can stay on the route.'
  }
];

function showQuiz(index = 0, score = 0) {
  if (index === quiz.length) {
    setScreen('compass', 'Trail Quiz complete!', `<p class="lede">You got ${score} out of ${quiz.length} right.</p>
      <div class="panel-actions">${action('Play again', '', '', 'data-open="quiz"')}${gameBack}</div>`);
    return;
  }
  const { question, options, answer, fact } = quiz[index];
  setScreen('compass', 'Trail Quiz', `
    <p class="lede">${index + 1} of ${quiz.length} · ${question}</p>
    <div class="game-list">${options.map((option, choice) => action(option, '', 'secondary', `data-choice="${choice}"`)).join('')}</div>
    <div class="panel-actions">${action('Continue', 'arrow', '', 'id="next-question" hidden')}${gameBack}</div>`);
  const buttons = [...body.querySelectorAll('[data-choice]')];
  const next = body.querySelector('#next-question');
  let correct = false;
  buttons.forEach((button, choice) => {
    button.addEventListener('click', () => {
      correct = choice === answer;
      buttons.forEach(option => { option.disabled = true; });
      say((correct ? 'That’s right! ' : '') + fact);
      next.hidden = false;
      next.focus();
    });
  });
  next.addEventListener('click', () => showQuiz(index + 1, score + Number(correct)));
}

function showHunt() {
  const items = ['A leaf bigger than your hand', 'A bird you can hear', 'Something yellow', 'A rock with a pattern', 'A tree with rough bark'];
  setScreen('leaf', 'Nature Hunt', `
    <p class="lede">See what you can spot from a safe place or a marked path. Leave everything where you found it.</p>
    <div class="check-list">${items.map(item => `<label><input type="checkbox"> ${item}</label>`).join('')}</div>
    <div class="panel-actions">${gameBack}</div>`);
  const checklist = body.querySelector('.check-list');
  checklist.addEventListener('change', () => {
    const found = checklist.querySelectorAll(':checked').length;
    say(found === items.length ? 'You spotted everything!' : found + ' of ' + items.length + ' spotted.');
  });
  say('0 of ' + items.length + ' spotted.');
}

function showOffline() {
  setScreen('compass', 'Using the kit offline', `
    <p class="lede">Open the app while connected first. Once the app is stored for offline use, your saved home, trusted contact, and games are available without Wi-Fi.</p>
    <div class="data-box"><strong>What needs a connection?</strong><p>Google Maps links need internet. Calls and texts use your phone’s service. This app can’t provide free mobile data or change how waterproof your device is.</p></div>
    <p class="lede">Your device may be able to find your location without internet. Check your phone’s location settings before your trip.</p>`);
  if (location.protocol === 'file:') say('You opened the downloaded copy. Keep this file to open it again offline.');
  if (navigator.serviceWorker?.controller) say('This browser has saved the kit for offline use.');
}

const screens = {
  maps: showMaps,
  'home-edit': showHomeEdit,
  contacts: showContacts,
  'contact-edit': showContactEdit,
  sos: showSos,
  camera: showCamera,
  games: showGames,
  memory: showMemory,
  quiz: () => showQuiz(),
  hunt: showHunt,
  offline: showOffline
};

document.addEventListener('click', event => {
  const button = event.target.closest('[data-open]');
  if (button) screens[button.dataset.open]?.();
  if (event.target.closest('#locate')) locate();
  if (!navigator.onLine && event.target.closest('[data-needs-internet]')) {
    event.preventDefault();
    say('Connect to the internet to open Google Maps.');
  }
});
panel.addEventListener('close', () => {
  if (panel.open) return;
  screenVersion++;
  stopCamera();
});
window.addEventListener('pagehide', stopCamera);
window.addEventListener('online', updateConnection);
window.addEventListener('offline', updateConnection);
fillIcons(document);
updateHome();
updateConnection();

if (navigator.serviceWorker && /^https?:$/.test(location.protocol)) {
  navigator.serviceWorker.register('sw.js').catch(error => console.warn('Offline setup:', error.message));
}
