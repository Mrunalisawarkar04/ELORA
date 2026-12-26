/**
 * entrance.js
 * Manages character selection (Prince or Princess), attire, atmosphere,
 * subtle golden mote backdrop, and launch into the play page.
 */

const STORAGE_KEY = 'eloria_royal_sim_profile';

const DEFAULT_NAMES = {
  prince: 'Prince Julian',
  princess: 'Princess Elara'
};

const ATTIRE_LABELS = {
  sapphire: 'Sapphire',
  crimson: 'Crimson',
  emerald: 'Emerald',
  ivory: 'Champagne'
};

const MOOD_LABELS = {
  twilight: 'Twilight',
  daylight: 'Daylight',
  moonlight: 'Moonlight'
};

const MODE_LABELS = {
  chronicle: 'Royal Chronicle',
  freeroam: 'Free Roam'
};

const state = {
  role: 'prince',
  name: DEFAULT_NAMES.prince,
  attire: 'sapphire',
  mood: 'twilight',
  mode: 'chronicle'
};

const roleCards = document.querySelectorAll('[data-role]');
const nameInput = document.getElementById('royal-name-input');
const attireBtns = document.querySelectorAll('[data-attire]');
const moodBtns = document.querySelectorAll('[data-mood]');
const modeBtns = document.querySelectorAll('[data-mode]');
const enterBtn = document.getElementById('enter-game-btn');

const guideModal = document.getElementById('guide-modal');
const openGuideBtns = document.querySelectorAll('.open-guide-trigger');
const closeGuideBtn = document.getElementById('close-guide-btn');

function selectRole(role) {
  const prevDefault = DEFAULT_NAMES[state.role];
  state.role = role === 'princess' ? 'princess' : 'prince';

  roleCards.forEach((card) => {
    const active = card.getAttribute('data-role') === state.role;
    card.classList.toggle('is-selected', active);
    card.setAttribute('aria-pressed', active ? 'true' : 'false');
  });

  if (nameInput) {
    const current = nameInput.value.trim();
    if (!current || current === prevDefault || current === DEFAULT_NAMES.prince || current === DEFAULT_NAMES.princess) {
      state.name = DEFAULT_NAMES[state.role];
      nameInput.value = state.name;
    }
  }

  // Suggest matching default attire when switching role if user hasn't customized away
  if (state.role === 'princess' && state.attire === 'sapphire') {
    selectAttire('crimson');
  } else if (state.role === 'prince' && state.attire === 'crimson') {
    selectAttire('sapphire');
  }

}

function selectAttire(attire) {
  if (!ATTIRE_LABELS[attire]) return;
  state.attire = attire;
  attireBtns.forEach((btn) => {
    btn.classList.toggle('is-selected', btn.getAttribute('data-attire') === attire);
  });
}

function selectMood(mood) {
  if (!MOOD_LABELS[mood]) return;
  state.mood = mood;
  moodBtns.forEach((btn) => {
    btn.classList.toggle('is-selected', btn.getAttribute('data-mood') === mood);
  });
}

function selectMode(mode) {
  if (!MODE_LABELS[mode]) return;
  state.mode = mode;
  modeBtns.forEach((btn) => {
    btn.classList.toggle('is-selected', btn.getAttribute('data-mode') === mode);
  });
}

roleCards.forEach((card) => {
  card.addEventListener('click', () => {
    selectRole(card.getAttribute('data-role'));
  });
});

nameInput?.addEventListener('input', () => {
  state.name = nameInput.value;
});

attireBtns.forEach((btn) => {
  btn.addEventListener('click', () => selectAttire(btn.getAttribute('data-attire')));
});

moodBtns.forEach((btn) => {
  btn.addEventListener('click', () => selectMood(btn.getAttribute('data-mood')));
});

modeBtns.forEach((btn) => {
  btn.addEventListener('click', () => selectMode(btn.getAttribute('data-mode')));
});

// Restore previous selection if returning from play page
try {
  const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || 'null');
  if (saved && (saved.role === 'prince' || saved.role === 'princess')) {
    selectRole(saved.role);
    if (saved.name && nameInput) {
      state.name = saved.name;
      nameInput.value = saved.name;
    }
    if (saved.attire) selectAttire(saved.attire);
    if (saved.mood) selectMood(saved.mood);
    if (saved.mode) selectMode(saved.mode);
  }
} catch {
  // Ignore storage issues
}

enterBtn?.addEventListener('click', () => {
  const cleanName = (state.name || DEFAULT_NAMES[state.role]).trim() || DEFAULT_NAMES[state.role];
  const payload = {
    role: state.role,
    name: cleanName,
    attire: state.attire,
    mood: state.mood,
    mode: state.mode
  };

  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage issues
  }

  const params = new URLSearchParams(payload);
  window.location.href = `./play.html?${params.toString()}`;
});

// Guide modal
openGuideBtns.forEach((button) => button.addEventListener('click', () => {
  if (guideModal) guideModal.hidden = false;
}));

closeGuideBtn?.addEventListener('click', () => {
  if (guideModal) guideModal.hidden = true;
});

guideModal?.addEventListener('click', (event) => {
  if (event.target === guideModal) {
    guideModal.hidden = true;
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && guideModal && !guideModal.hidden) {
    guideModal.hidden = true;
  }
});

// Subtle golden motes backdrop canvas
function initEntranceMotes() {
  const canvas = document.getElementById('entrance-motes');
  if (!canvas) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  const motes = Array.from({ length: 42 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.8 + Math.random() * 1.9,
    vx: (Math.random() - 0.5) * 0.00018,
    vy: -0.00012 - Math.random() * 0.00025,
    phase: Math.random() * Math.PI * 2
  }));

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
  }
  resize();
  window.addEventListener('resize', resize);

  let t = 0;
  function frame() {
    t += 0.016;
    ctx.clearRect(0, 0, width, height);
    for (const m of motes) {
      m.x = (m.x + m.vx + 1) % 1;
      m.y = (m.y + m.vy + 1) % 1;
      const alpha = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t * 1.4 + m.phase));
      ctx.fillStyle = `rgba(214, 186, 132, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(m.x * width, m.y * height, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

initEntranceMotes();
