// ~*~ DHTML effects ~*~ (c) 1997

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = id => document.getElementById(id);
const rand = (min, max) => min + Math.random() * (max - min);
const pick = arr => arr[Math.floor(Math.random() * arr.length)];

const RICKROLL_URL = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';

// ══════════════════════════════════════════
//  Basics
// ══════════════════════════════════════════

// Wavy WordArt title
const wordart = $('wordart');
wordart.setAttribute('aria-label', wordart.textContent);
wordart.innerHTML = [...wordart.textContent]
  .map((ch, i) => ch === ' '
    ? '<span aria-hidden="true">&nbsp;</span>'
    : `<span aria-hidden="true" style="--i:${i}">${ch}</span>`)
  .join('');

// Visitor odometer (per browser)
(function odometer() {
  const hits = parseInt(localStorage.getItem('hits') || '4181', 10) + 1;
  localStorage.setItem('hits', hits);
  $('odometer').innerHTML = String(hits).padStart(6, '0')
    .split('').map(d => `<span>${d}</span>`).join('');
  $('hit-text').textContent = hits.toLocaleString('en-US');
})();

// Footer dates
$('year').textContent = new Date().getFullYear();
$('last-updated').textContent = new Date(document.lastModified)
  .toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

// Taskbar clock
function tick() {
  $('clock').textContent = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}
tick();
setInterval(tick, 10000);

// "Link to me" code points at wherever this page is hosted
// (on a local preview there is no public address yet, so show a placeholder)
const isLocal = ['localhost', '127.0.0.1', ''].includes(location.hostname);
const siteUrl = isLocal ? 'https://your-site-here.com/' : `${location.origin}${location.pathname}`;
$('linkme-code').value = `<a href="${siteUrl}">Piyush's Home Page</a>`;

// ══════════════════════════════════════════
//  Audio: jukebox + soundboard (Web Audio, only after a click)
// ══════════════════════════════════════════

let ctx = null;
function audio() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

const NOTE_INDEX = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
function freq(name) {
  const m = /^([A-G][#b]?)(\d)$/.exec(name);
  const midi = (parseInt(m[2], 10) + 1) * 12 + NOTE_INDEX[m[1]];
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function tone(f, start, dur, type = 'square', vol = 0.05, dest = null) {
  const a = audio();
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = type;
  osc.frequency.value = f;
  gain.gain.setValueAtTime(vol, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(gain).connect(dest || a.destination);
  osc.start(start);
  osc.stop(start + dur + 0.02);
  return osc;
}

// Tracks: lead and bass are space-separated note names, "-" is a rest.
// bassLen = how many lead steps each bass note lasts.
const TRACKS = [
  {
    name: 'track01.mid', step: 0.17, leadWave: 'square', bassWave: 'triangle', bassLen: 8,
    lead: 'E5 G5 A5 G5 E5 D5 C5 D5 E5 E5 G5 A5 C6 A5 G5 - A4 C5 D5 E5 D5 C5 A4 G4 A4 C5 E5 D5 C5 - C5 -',
    bass: 'C3 A2 F2 G2',
  },
  {
    name: 'elevator_to_nowhere.mid', step: 0.26, leadWave: 'sine', bassWave: 'triangle', bassLen: 8,
    lead: 'E5 - G5 - B5 - A5 G5 E5 - D5 - E5 - - - C5 - E5 - G5 - F#5 E5 D5 - E5 - - - - -',
    bass: 'C3 A2 D3 G2',
  },
  {
    name: 'boss_fight_final_final2.mid', step: 0.1, leadWave: 'square', bassWave: 'sawtooth', bassLen: 8,
    lead: 'A4 C5 E5 A5 E5 C5 A4 C5 F4 A4 C5 F5 C5 A4 F4 A4 G4 B4 D5 G5 D5 B4 G4 B4 E4 G#4 B4 E5 G#5 E5 B4 G#4',
    bass: 'A2 F2 G2 E2',
  },
  {
    name: 'dialup_lullaby.mid', step: 0.22, leadWave: 'triangle', bassWave: 'sine', bassLen: 8,
    lead: 'C5 E5 G5 E5 C6 - G5 - A5 G5 E5 C5 D5 - - - C5 E5 G5 E5 D6 - B5 - C6 - G5 - C5 - - -',
    bass: 'C3 A2 F2 G2',
  },
  {
    name: 'cpu_waltz.mid', step: 0.19, leadWave: 'square', bassWave: 'triangle', bassLen: 1,
    lead: 'G5 - - B5 A5 G5 F#5 - - A5 G5 F#5 E5 - - G5 F#5 E5 D5 - - - - -',
    bass: 'G2 B3 D4 D3 A3 C4 C3 E4 G4 D3 F#3 A3 G2 B3 D4 D3 A3 C4 C3 E4 G4 D3 F#3 A3',
  },
  {
    name: 'screensaver_mode.mid', step: 0.14, leadWave: 'sawtooth', bassWave: 'square', bassLen: 4,
    lead: 'D5 - F5 D5 A5 - F5 - G5 F5 E5 - C5 - E5 - D5 - F5 D5 A5 - C6 - Bb5 A5 G5 - A5 - - -',
    bass: 'D3 D3 Bb2 Bb2 C3 C3 A2 A2',
  },
];

const midi = $('midi');
const select = $('midi-select');
TRACKS.forEach((t, i) => select.add(new Option(t.name, i)));

let trackIndex = 0;
let musicGain = null;
let loopTimer = null;

function scheduleLoop(track, t0) {
  const lead = track.lead.split(' ');
  const bass = track.bass.split(' ');
  lead.forEach((n, i) => {
    if (n !== '-') tone(freq(n), t0 + i * track.step, track.step * 0.9, track.leadWave, 0.06, musicGain);
  });
  bass.forEach((n, i) => {
    tone(freq(n), t0 + i * track.bassLen * track.step, track.bassLen * track.step * 0.95, track.bassWave, 0.1, musicGain);
  });
  const len = lead.length * track.step;
  loopTimer = setTimeout(() => scheduleLoop(track, t0 + len), (len - 0.25) * 1000);
}

function stopMusic() {
  clearTimeout(loopTimer);
  if (musicGain) {
    musicGain.disconnect();
    musicGain = null;
  }
  midi.classList.remove('playing');
}

function playTrack(i) {
  stopMusic();
  trackIndex = (i + TRACKS.length) % TRACKS.length;
  select.value = trackIndex;
  $('midi-name').textContent = TRACKS[trackIndex].name;
  const a = audio();
  musicGain = a.createGain();
  musicGain.connect(a.destination);
  scheduleLoop(TRACKS[trackIndex], a.currentTime + 0.05);
  midi.classList.add('playing');
}

$('midi-play').addEventListener('click', () => playTrack(trackIndex));
$('midi-stop').addEventListener('click', stopMusic);
$('midi-next').addEventListener('click', () => playTrack(trackIndex + 1));
$('midi-prev').addEventListener('click', () => playTrack(trackIndex - 1));
select.addEventListener('change', () => playTrack(parseInt(select.value, 10)));

// Soundboard effects
const SFX = {
  airhorn() {
    const a = audio();
    [0, 0.22, 0.44].forEach(off => {
      [466, 587, 698].forEach(f => tone(f, a.currentTime + off, off === 0.44 ? 0.7 : 0.18, 'sawtooth', 0.06));
    });
  },
  modem() {
    const a = audio();
    const t = a.currentTime;
    [[1270, 0, 0.3], [2100, 0.3, 0.3], [980, 0.6, 0.2], [1650, 0.8, 0.25]].forEach(([f, s, d]) => tone(f, t + s, d, 'sine', 0.05));
    const len = a.sampleRate * 1.2;
    const buf = a.createBuffer(1, len, a.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (i % 4000 < 2000 ? 0.15 : 0.05);
    const src = a.createBufferSource();
    src.buffer = buf;
    const g = a.createGain();
    g.gain.value = 0.4;
    src.connect(g).connect(a.destination);
    src.start(t + 1.05);
  },
  laser() {
    const a = audio();
    const osc = tone(1800, a.currentTime, 0.35, 'square', 0.06);
    osc.frequency.exponentialRampToValueAtTime(90, a.currentTime + 0.35);
  },
  coin() {
    const a = audio();
    tone(988, a.currentTime, 0.08, 'square', 0.06);
    tone(1319, a.currentTime + 0.08, 0.35, 'square', 0.06);
  },
  boing() {
    const a = audio();
    const osc = tone(120, a.currentTime, 0.6, 'sine', 0.2);
    osc.frequency.setValueCurveAtTime(new Float32Array([120, 420, 160, 330, 140, 260, 150]), a.currentTime, 0.6);
  },
  error() {
    const a = audio();
    tone(880, a.currentTime, 0.4, 'sine', 0.12);
    tone(660, a.currentTime + 0.12, 0.5, 'sine', 0.12);
  },
};

document.querySelectorAll('.sfx[data-sfx]').forEach(btn => {
  btn.addEventListener('click', () => SFX[btn.dataset.sfx]());
});

// ══════════════════════════════════════════
//  Floating windows (pop-up ads, etc.)
// ══════════════════════════════════════════

const popupLayer = $('popups');
let popupZ = 800;

function makeDraggable(win, handle) {
  let dx = 0, dy = 0, dragging = false;
  handle.addEventListener('pointerdown', e => {
    if (e.target.closest('.win-btns')) return;
    dragging = true;
    const r = win.getBoundingClientRect();
    dx = e.clientX - r.left;
    dy = e.clientY - r.top;
    win.style.zIndex = ++popupZ;
    handle.setPointerCapture(e.pointerId);
  });
  handle.addEventListener('pointermove', e => {
    if (!dragging) return;
    win.style.left = `${Math.max(0, e.clientX - dx)}px`;
    win.style.top  = `${Math.max(0, e.clientY - dy)}px`;
  });
  handle.addEventListener('pointerup', () => { dragging = false; });
}

function popup({ title, icon = 'star', img, html, cls = '', buttons = [], x, y }) {
  const win = document.createElement('div');
  win.className = `win floating ${cls}`;
  win.style.left = `${x}px`;
  win.style.top = `${y}px`;
  win.style.zIndex = ++popupZ;
  win.innerHTML = `
    <div class="win-title">
      <img src="assets/${icon}.svg" alt="">
      <span class="win-name"></span>
      <span class="win-btns"><b class="x">&times;</b></span>
    </div>
    <div class="win-body pop-body">${img ? `<img src="assets/${img}" alt="" width="56">` : ''}<div>${html}</div></div>
    <div class="pop-actions"></div>`;
  win.querySelector('.win-name').textContent = title;
  const close = () => win.remove();
  win.querySelector('.x').addEventListener('click', close);
  const actions = win.querySelector('.pop-actions');
  buttons.forEach(({ label, onClick }) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn';
    b.textContent = label;
    b.addEventListener('click', () => onClick(close, win));
    actions.appendChild(b);
  });
  win.addEventListener('pointerdown', () => { win.style.zIndex = ++popupZ; });
  makeDraggable(win, win.querySelector('.win-title'));
  popupLayer.appendChild(win);
  return win;
}

const center = (w = 300, h = 200) => ({
  x: Math.max(10, (window.innerWidth - w) / 2 + rand(-60, 60)),
  y: Math.max(20, (window.innerHeight - h) / 2 + rand(-60, 40)),
});

// Opening pop-ups (once per browser session)
function popupStorm() {
  const narrow = window.innerWidth < 800;
  popup({
    title: 'CONGRATULATIONS!!!', icon: 'coin', img: 'coin.svg', cls: 'pop-prize',
    html: '<b>YOU WON!</b><br>You are the 1,000,000th visitor to this page.',
    buttons: [{ label: 'CLAIM PRIZE', onClick: close => { close(); clickbait(); } }],
    x: narrow ? 10 : 80, y: 90,
  });
  setTimeout(() => popup({
    title: 'Welcome', icon: 'star', img: 'globe.svg',
    html: '<b>Piyush Joshi</b><br>ML Engineer at Datamonk.<br>Thanks for visiting my home page.',
    buttons: [{ label: 'OK', onClick: close => close() }],
    x: narrow ? 10 : 380, y: narrow ? 140 : 180,
  }), 500);
}

if (!location.search.includes('skip') && !sessionStorage.getItem('stormed')) {
  sessionStorage.setItem('stormed', '1');
  setTimeout(popupStorm, 600);
}

// ══════════════════════════════════════════
//  Clickbait: classic 90s gags
// ══════════════════════════════════════════

function rickroll() {
  window.open(RICKROLL_URL, '_blank', 'noopener');
  $('gotcha').hidden = false;
}
$('gotcha-x').addEventListener('click', () => { $('gotcha').hidden = true; });
$('gotcha-ok').addEventListener('click', () => { $('gotcha').hidden = true; });

// Fake download that crashes
function fakeDownload() {
  const { x, y } = center(300, 220);
  const win = popup({
    title: 'Downloading PRIZE.EXE', icon: 'floppy', img: 'wingfloppy.svg',
    html: 'Downloading <b>PRIZE.EXE</b>&hellip;<div class="dl-bar"><div class="dl-fill"></div></div><span class="dl-status">0%</span>',
    buttons: [{ label: 'Cancel', onClick: close => close() }],
    x, y,
  });
  const fill = win.querySelector('.dl-fill');
  const status = win.querySelector('.dl-status');
  let pct = 0;
  const timer = setInterval(() => {
    if (!win.isConnected) return clearInterval(timer);
    pct = Math.min(99, pct + Math.ceil(rand(4, 14)));
    fill.style.width = `${pct}%`;
    status.textContent = pct < 99 ? `${pct}% · ${Math.round(rand(1, 4))} KB/s` : '99% · stalled';
    if (pct >= 99) {
      clearInterval(timer);
      setTimeout(() => {
        if (!win.isConnected) return;
        win.remove();
        crashDialog();
      }, 1200);
    }
  }, 250);
}

function crashDialog() {
  const { x, y } = center(320, 200);
  if (ctx) SFX.error();
  popup({
    title: 'PRIZE.EXE', icon: 'gear',
    html: 'This program has performed an illegal operation and will be shut down.<div class="dl-details" hidden>PRIZE caused an invalid page fault in module KERNEL32.DLL at 0137:bff9db61.</div>',
    buttons: [
      { label: 'Close', onClick: close => close() },
      { label: 'Details >>', onClick: (_, win) => { win.querySelector('.dl-details').hidden = false; } },
    ],
    x, y,
  });
}

// Blue crash screen
function bsod() {
  $('bsod').hidden = false;
  const off = () => {
    $('bsod').hidden = true;
    document.removeEventListener('keydown', off);
  };
  $('bsod').onclick = off;
  setTimeout(() => document.addEventListener('keydown', off), 100);
}

function flipPage() {
  document.body.classList.add('flipped');
  setTimeout(() => document.body.classList.remove('flipped'), 2500);
}

function clickbait() {
  const r = Math.random();
  if (r < 0.3) rickroll();
  else if (r < 0.65) fakeDownload();
  else if (r < 0.85) bsod();
  else flipPage();
}

document.addEventListener('click', e => {
  const el = e.target.closest('.rickroll, .bait');
  if (!el) return;
  e.preventDefault();
  if (el.classList.contains('rickroll')) rickroll();
  else clickbait();
});

// ══════════════════════════════════════════
//  The occasional flying GIF
// ══════════════════════════════════════════

const spriteLayer = $('sprites');
const SPRITES = ['ufo.svg', 'cat.svg', 'dancer.svg', 'wingfloppy.svg', 'rocket.svg', 'coin.svg', 'pizza.svg', 'disky.svg'];

function spawnSprite(src = pick(SPRITES)) {
  if (spriteLayer.childElementCount > 0) return;
  const img = document.createElement('img');
  img.src = `assets/${src}`;
  img.className = 'sprite';
  img.alt = '';
  img.draggable = false;
  spriteLayer.appendChild(img);

  const W = window.innerWidth;
  const H = window.innerHeight;
  const ltr = Math.random() < 0.5;
  const y = rand(60, H - 200);
  const wave = rand(20, 60);
  const from = ltr ? -120 : W + 20;
  const to = ltr ? W + 20 : -120;
  const flip = ltr ? 1 : -1;
  const frames = [0, 0.25, 0.5, 0.75, 1].map((t, i) => ({
    transform: `translate(${from + (to - from) * t}px, ${y + (i % 2 ? -wave : wave)}px) scaleX(${flip})`,
  }));

  const anim = img.animate(frames, { duration: rand(6000, 9000), easing: 'linear' });
  anim.onfinish = () => img.remove();
  img.addEventListener('pointerdown', () => {
    if (ctx) SFX.coin();
    anim.cancel();
    img.remove();
  });
}

function spriteLoop() {
  if (document.visibilityState === 'visible') spawnSprite();
  setTimeout(spriteLoop, rand(45000, 90000));
}

if (!reduceMotion) setTimeout(spriteLoop, 25000);

// ══════════════════════════════════════════
//  Buttons you shouldn't press
// ══════════════════════════════════════════

$('big-red').addEventListener('click', () => {
  SFX.airhorn();
  if (reduceMotion) return;
  document.body.classList.remove('shake');
  void document.body.offsetWidth;
  document.body.classList.add('shake');
  setTimeout(() => document.body.classList.remove('shake'), 900);
});

function toggleParty() {
  const on = document.body.classList.toggle('party');
  if (on) playTrack(2);
  else stopMusic();
}

$('party-badge').addEventListener('click', toggleParty);
$('party-badge').addEventListener('keydown', e => { if (e.key === 'Enter') toggleParty(); });

// Konami code also starts party mode
const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
let konamiPos = 0;
document.addEventListener('keydown', e => {
  konamiPos = e.key === KONAMI[konamiPos] ? konamiPos + 1 : (e.key === KONAMI[0] ? 1 : 0);
  if (konamiPos === KONAMI.length) {
    konamiPos = 0;
    toggleParty();
  }
});

// ══════════════════════════════════════════
//  Start menu, shutdown, mail
// ══════════════════════════════════════════

const startBtn  = $('start-btn');
const startMenu = $('start-menu');

function setStart(open) {
  startMenu.hidden = !open;
  startBtn.classList.toggle('open', open);
}

startBtn.addEventListener('click', e => {
  e.stopPropagation();
  setStart(startMenu.hidden);
});
startMenu.addEventListener('click', e => e.stopPropagation());
startMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setStart(false)));
document.addEventListener('click', () => setStart(false));

$('menu-party').addEventListener('click', e => { e.preventDefault(); toggleParty(); });
$('menu-popups').addEventListener('click', e => { e.preventDefault(); popupStorm(); });

$('shutdown-link').addEventListener('click', e => {
  e.preventDefault();
  stopMusic();
  $('shutdown').hidden = false;
});
$('shutdown').addEventListener('click', () => { $('shutdown').hidden = true; });

function toast(text, ms = 5000) {
  $('toast-text').textContent = text;
  $('toast').hidden = false;
  setTimeout(() => { $('toast').hidden = true; }, ms);
}

setTimeout(() => toast('You have new mail: "Thanks for visiting!"'), 60000);

// ══════════════════════════════════════════
//  Disky the assistant
// ══════════════════════════════════════════

const TIPS = [
  "It looks like you're browsing a home page. Need help?",
  'You can leave a message in the guestbook.',
  'Try the jukebox. Six original tunes.',
  'The Start menu has secrets.',
  'There is a big red button. Do not press it.',
  "Don't click the ads. Seriously.",
  'Up, up, down, down, left, right, left, right, B, A.',
];
let tipIndex = 0;
const bubble = $('bubble');

function nextTip() {
  tipIndex = (tipIndex + 1) % TIPS.length;
  $('bubble-text').textContent = TIPS[tipIndex];
  bubble.classList.remove('hide');
}

$('disky').addEventListener('click', () => {
  nextTip();
  if (ctx) SFX.boing();
});
$('bubble-x').addEventListener('click', () => bubble.classList.add('hide'));
setTimeout(() => bubble.classList.add('hide'), 15000);

// ══════════════════════════════════════════
//  90s chat room
// ══════════════════════════════════════════

const CHAT_USERS = [
  ['xX_skater_Xx', '#cc0000'], ['cyberkid97', '#0000cc'], ['surfergrrl', '#cc0066'],
  ['dial_up_dave', '#cc6600'], ['netscape_ned', '#008800'], ['pogmaster', '#990099'],
  ['dragonslayer98', '#006666'], ['modem_mike', '#666600'],
];
const CHAT_LINES = [
  'a/s/l?', 'anyone here?', 'brb mom needs the phone line', 'lol', 'ROFL', 'g2g bye!!',
  'w00t!!!', 'n00b', ':-)', ';-)', 'BRB', '*waves*', 'cool site!!', 'sign my guestbook!!',
  'did u see titanic yet', 'my modem is sooo slow', 'is y2k gonna end the world',
  'how do u make text blink', 'this site has a lava lamp. respect', 'DO NOT click the prize thing',
  'i clicked the prize thing', 'anyone wanna trade pogs', 'my tamagotchi died again',
  'who wants to be my buddy', 'i just got a pager', 'whats ur email', 'my computer crashed lol',
];

const chatLog = $('chat-log');
function chatLine() {
  const [name, color] = pick(CHAT_USERS);
  const row = document.createElement('div');
  const b = document.createElement('b');
  b.style.setProperty('--c', color);
  b.textContent = `<${name}>`;
  row.append(b, ` ${pick(CHAT_LINES)}`);
  chatLog.appendChild(row);
  while (chatLog.childElementCount > 14) chatLog.firstChild.remove();
}
for (let i = 0; i < 8; i++) chatLine();
setInterval(chatLine, 5000);

// ══════════════════════════════════════════
//  Content helpers
// ══════════════════════════════════════════

// Webring "random"
$('ring-random').addEventListener('click', e => {
  e.preventDefault();
  const ids = ['datamonk', 'anavcloud', 'clavrit', 'text-to-sql', 'skills', 'contact'];
  $(pick(ids)).scrollIntoView({ behavior: 'smooth' });
});

// Skill tooltips
const skillUsage = {
  LangGraph:             ['Datamonk', 'AnavCloud', 'Text-to-SQL'],
  LangChain:             ['Datamonk', 'AnavCloud', 'Text-to-SQL'],
  LlamaIndex:            ['AnavCloud'],
  'Scikit-learn':        ['Datamonk'],
  OpenCV:                ['Clavrit'],
  NumPy:                 ['Datamonk'],
  Pandas:                ['Datamonk'],
  YOLO:                  ['Clavrit'],
  RAG:                   ['AnavCloud'],
  'Multi-Agent Systems': ['Datamonk'],
  'LLM Orchestration':   ['Datamonk', 'Text-to-SQL'],
  Python:                ['Datamonk', 'AnavCloud', 'Clavrit', 'Text-to-SQL'],
  FastAPI:               ['Datamonk'],
  Flask:                 ['AnavCloud'],
  Docker:                ['Datamonk'],
  'CI/CD':               ['Datamonk'],
  ChromaDB:              ['AnavCloud'],
  'Vector Databases':    ['AnavCloud'],
  Azure:                 ['AnavCloud'],
  SQL:                   ['Text-to-SQL'],
};

const tooltip = $('skill-tooltip');

document.querySelectorAll('.skill-tag').forEach(tag => {
  const usedIn = skillUsage[tag.textContent.trim()];
  if (!usedIn) return;

  tag.addEventListener('mousemove', e => {
    tooltip.textContent = 'Used in: ' + usedIn.join(', ');
    tooltip.classList.add('visible');
    const tt = tooltip.getBoundingClientRect();
    let left = e.clientX + 12;
    let top  = e.clientY + 16;
    if (left + tt.width > window.innerWidth - 8) left = window.innerWidth - tt.width - 8;
    if (top + tt.height > window.innerHeight - 8) top = e.clientY - tt.height - 8;
    tooltip.style.left = left + 'px';
    tooltip.style.top  = top + 'px';
  });

  tag.addEventListener('mouseleave', () => tooltip.classList.remove('visible'));
});

// Skills filter
const filterBtns = document.querySelectorAll('.filter-btn');
const skillCols  = document.querySelectorAll('.skill-col');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;
    skillCols.forEach(col => {
      col.classList.toggle('dim', filter !== 'all' && col.dataset.cat !== filter);
    });
  });
});

// Copy email
$('copy-btn').addEventListener('click', () => {
  const btn = $('copy-btn');
  navigator.clipboard.writeText('piyush.limph@gmail.com').then(() => {
    btn.textContent = 'Copied';
    setTimeout(() => { btn.textContent = 'Copy'; }, 1500);
  });
});

// Guestbook (saved in this browser only)
const gbForm    = $('guestbook-form');
const gbEntries = $('gb-entries');

function loadGuestbook() {
  try {
    return JSON.parse(localStorage.getItem('guestbook') || '[]');
  } catch {
    return [];
  }
}

function renderGuestbook() {
  gbEntries.replaceChildren(...loadGuestbook().map(({ name, msg, date }) => {
    const div = document.createElement('div');
    div.className = 'gb-entry';
    const b = document.createElement('b');
    b.textContent = name;
    const small = document.createElement('small');
    small.textContent = ` · ${date}`;
    const body = document.createElement('div');
    body.textContent = msg;
    div.append(b, small, body);
    return div;
  }));
}

gbForm.addEventListener('submit', e => {
  e.preventDefault();
  const name = $('gb-name').value.trim();
  const msg  = $('gb-msg').value.trim();
  if (!name || !msg) return;
  const entries = loadGuestbook();
  entries.unshift({ name, msg, date: new Date().toLocaleDateString() });
  localStorage.setItem('guestbook', JSON.stringify(entries.slice(0, 20)));
  gbForm.reset();
  renderGuestbook();
});

renderGuestbook();

// ══════════════════════════════════════════
//  "Lake" water reflection under the title (like the old Java applet)
// ══════════════════════════════════════════

(function lake() {
  const canvas = $('lake');
  const c = canvas.getContext('2d');
  const src = document.createElement('canvas');
  const s = src.getContext('2d');
  const text = 'PIYUSH JOSHI';
  let W = 0, H = 0, SH = 0, dpr = 1, running = false, t = 0;

  function build() {
    dpr = window.devicePixelRatio || 1;
    const size = parseFloat(getComputedStyle(wordart).fontSize);
    const font = `${size}px Impact, "Arial Black", sans-serif`;
    s.font = font;
    if ('letterSpacing' in s) s.letterSpacing = '3px';
    const textW = Math.ceil(s.measureText(text).width) + 12;
    SH = Math.ceil(size * 1.05);
    src.width = textW * dpr;
    src.height = SH * dpr;
    s.setTransform(dpr, 0, 0, dpr, 0, 0);
    s.font = font;
    if ('letterSpacing' in s) s.letterSpacing = '3px';
    s.textBaseline = 'bottom';
    ['#770000', '#aa0000', '#cc2200', '#ee4400', '#ff6600', '#ff8000', '#ff9900']
      .forEach((col, k) => { s.fillStyle = col; s.fillText(text, 7 - k, SH - (7 - k)); });
    s.fillStyle = '#ffe600';
    s.fillText(text, 0, SH - 7);
    s.lineWidth = 1.5;
    s.strokeStyle = '#000';
    s.strokeText(text, 0, SH - 7);

    W = textW;
    H = Math.round(SH * 0.55);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
  }

  function draw() {
    if (!running) return;
    t += 0.05;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, canvas.width, canvas.height);
    const rows = canvas.height;
    for (let y = 0; y < rows; y++) {
      const depth = y / rows;
      const sy = Math.floor((1 - depth) * (src.height - 1));
      const wobble = Math.sin(y * 0.22 / dpr + t * 3) * (1 + depth * 6) * dpr;
      c.drawImage(src, 0, sy, src.width, 1, wobble, y, src.width, 1);
    }
    // tint it like water and fade it out downwards
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = 'rgba(0, 40, 120, 0.45)';
    c.fillRect(0, 0, canvas.width, canvas.height);
    c.globalCompositeOperation = 'destination-in';
    const fade = c.createLinearGradient(0, 0, 0, canvas.height);
    fade.addColorStop(0, 'rgba(0,0,0,0.75)');
    fade.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = fade;
    c.fillRect(0, 0, canvas.width, canvas.height);
    c.globalCompositeOperation = 'source-over';
    requestAnimationFrame(draw);
  }

  function start() { if (!running) { running = true; requestAnimationFrame(draw); } }
  function stop() { running = false; }

  const ready = document.fonts ? document.fonts.ready : Promise.resolve();
  ready.then(() => {
    build();
    if (reduceMotion) { running = true; draw(); running = false; return; }
    new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop())).observe(canvas);
  });
  window.addEventListener('resize', () => { build(); });
})();

// ══════════════════════════════════════════
//  Clock that follows the mouse (classic 1999 DHTML)
// ══════════════════════════════════════════

if (!reduceMotion && window.matchMedia('(pointer: fine)').matches) {
  const DAYS = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
  const MONTHS = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];

  const wrap = document.createElement('div');
  wrap.className = 'mouse-clock';
  wrap.hidden = true;
  wrap.setAttribute('aria-hidden', 'true');
  document.body.appendChild(wrap);

  const make = (cls, text = '') => {
    const el = document.createElement('span');
    el.className = `mc ${cls}`;
    el.textContent = text;
    wrap.appendChild(el);
    return { el, x: 0, y: 0 };
  };

  const now = new Date();
  const dateText = ` ${DAYS[now.getDay()]} ${now.getDate()} ${MONTHS[now.getMonth()]} ${now.getFullYear()} `;
  const dateRing = [...dateText].map(ch => make('mc-date', ch));
  const face = Array.from({ length: 12 }, (_, i) => make('mc-num', String(i + 1)));
  const hands = [
    ...Array.from({ length: 3 }, (_, k) => ({ ...make('mc-dot mc-h'), hand: 'h', k })),
    ...Array.from({ length: 4 }, (_, k) => ({ ...make('mc-dot mc-m'), hand: 'm', k })),
    ...Array.from({ length: 5 }, (_, k) => ({ ...make('mc-dot mc-s'), hand: 's', k })),
  ];

  let mx = -200, my = -200;
  let spin = 0;
  // Each group trails the mouse at its own speed, which gives the wobbly classic look
  const groups = [
    { items: hands, x: mx, y: my, ease: 0.35 },
    { items: face, x: mx, y: my, ease: 0.22 },
    { items: dateRing, x: mx, y: my, ease: 0.12 },
  ];

  document.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
    wrap.hidden = false;
  });
  document.addEventListener('mouseout', e => { if (!e.relatedTarget) wrap.hidden = true; });

  function frame() {
    if (!wrap.hidden) {
      const d = new Date();
      const sec = d.getSeconds() + d.getMilliseconds() / 1000;
      const min = d.getMinutes() + sec / 60;
      const hr = (d.getHours() % 12) + min / 60;
      const angle = { h: (hr / 12) * Math.PI * 2, m: (min / 60) * Math.PI * 2, s: (sec / 60) * Math.PI * 2 };
      spin -= 0.012;

      groups.forEach(g => {
        g.x += (mx - g.x) * g.ease;
        g.y += (my - g.y) * g.ease;
      });

      const [gh, gf, gd] = groups;
      hands.forEach(p => {
        const a = angle[p.hand] - Math.PI / 2;
        const r = 6 + p.k * 7;
        p.el.style.transform = `translate(${gh.x + Math.cos(a) * r - 2.5}px, ${gh.y + Math.sin(a) * r - 2.5}px)`;
      });
      face.forEach((p, i) => {
        const a = ((i + 1) / 12) * Math.PI * 2 - Math.PI / 2;
        p.el.style.transform = `translate(${gf.x + Math.cos(a) * 46 - 4}px, ${gf.y + Math.sin(a) * 46 - 5}px)`;
      });
      dateRing.forEach((p, i) => {
        const a = spin + (i / dateRing.length) * Math.PI * 2;
        p.el.style.transform = `translate(${gd.x + Math.cos(a) * 70 - 4}px, ${gd.y + Math.sin(a) * 70 - 6}px)`;
      });
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// ══════════════════════════════════════════
//  Screensaver after a minute of doing nothing
// ══════════════════════════════════════════

if (!reduceMotion) {
  const IDLE_MS = 60000;
  const saver = $('screensaver');
  const g = saver.getContext('2d');
  let lastActive = Date.now();
  let active = false;
  let stars = [];
  let logo = null;

  function resetStars() {
    saver.width = window.innerWidth;
    saver.height = window.innerHeight;
    stars = Array.from({ length: 350 }, () => ({
      x: rand(-1, 1), y: rand(-1, 1), z: rand(0.05, 1),
    }));
    logo = {
      x: rand(50, saver.width - 300), y: rand(80, saver.height - 80),
      vx: 2.2, vy: 1.8, color: pick(['#ffe600', '#ff00cc', '#00ffcc', '#ff6600', '#66ccff']),
    };
  }

  function drawSaver() {
    if (!active) return;
    const W = saver.width, H = saver.height, cx = W / 2, cy = H / 2;
    g.fillStyle = 'rgba(0, 0, 0, 0.35)';
    g.fillRect(0, 0, W, H);
    stars.forEach(st => {
      const px = cx + (st.x / st.z) * cx;
      const py = cy + (st.y / st.z) * cy;
      st.z -= 0.012;
      if (st.z <= 0.02 || px < 0 || px > W || py < 0 || py > H) {
        st.x = rand(-1, 1); st.y = rand(-1, 1); st.z = 1;
        return;
      }
      const size = (1 - st.z) * 3;
      g.fillStyle = `rgba(255, 255, 255, ${1 - st.z})`;
      g.fillRect(px, py, size, size);
    });

    // bouncing name, changes colour when it hits an edge
    g.font = '48px Impact, "Arial Black", sans-serif';
    const tw = g.measureText('PIYUSH JOSHI').width;
    logo.x += logo.vx;
    logo.y += logo.vy;
    const bounce = () => { logo.color = pick(['#ffe600', '#ff00cc', '#00ffcc', '#ff6600', '#66ccff', '#33ff33']); };
    if (logo.x < 0 || logo.x + tw > W) { logo.vx *= -1; bounce(); }
    if (logo.y < 48 || logo.y > H) { logo.vy *= -1; bounce(); }
    g.fillStyle = logo.color;
    g.fillText('PIYUSH JOSHI', logo.x, logo.y);
    requestAnimationFrame(drawSaver);
  }

  function startSaver() {
    if (active) return;
    active = true;
    resetStars();
    g.fillStyle = '#000';
    g.fillRect(0, 0, saver.width, saver.height);
    saver.hidden = false;
    requestAnimationFrame(drawSaver);
  }

  function wake() {
    lastActive = Date.now();
    if (active) {
      active = false;
      saver.hidden = true;
    }
  }

  ['mousedown', 'keydown', 'wheel', 'touchstart', 'scroll'].forEach(ev =>
    window.addEventListener(ev, wake, { passive: true }));

  // Browsers send "fake" mousemove events while the cursor sits still over
  // moving content (and this page moves a lot), so only count real movement.
  let lastX = null, lastY = null;
  window.addEventListener('mousemove', e => {
    const moved = lastX === null || Math.abs(e.clientX - lastX) + Math.abs(e.clientY - lastY) > 3;
    lastX = e.clientX;
    lastY = e.clientY;
    if (moved) wake();
  }, { passive: true });

  setInterval(() => {
    if (!active && document.visibilityState === 'visible' && Date.now() - lastActive > IDLE_MS) startSaver();
  }, 3000);
}
