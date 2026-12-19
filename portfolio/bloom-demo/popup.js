// ============================================================
// BLOOM — Popup Script
// Full app logic: auth, flower selection, garden, activity
// ============================================================

// ── FLOWER DEFINITIONS ────────────────────────────────────────
const FLOWER_TYPES = [
  { id: 'rose',       name: 'Rose',          emoji: '🌹' },
  { id: 'tulip',      name: 'Tulip',         emoji: '🌷' },
  { id: 'daisy',      name: 'Daisy',         emoji: '🌼' },
  { id: 'sunflower',  name: 'Sunflower',     emoji: '🌻' },
  { id: 'orchid',     name: 'Orchid',        emoji: '🌸' },
  { id: 'cherry',     name: 'Cherry Blossom',emoji: '🌸' }
];

const PALETTE_COLORS = [
  '#e8445c', '#ff8fa3', '#ff6b35', '#f5c842',
  '#60c060', '#5b8cff', '#9b59b6', '#ff69b4',
  '#fff5e0', '#40c4aa'
];

// ── APP STATE ─────────────────────────────────────────────────
let state = {
  user: null,
  garden: [],
  today: { date: '', flowerChosen: null, activityScore: 0, sitesVisited: [], minutesActive: 0 },
  emailLog: [],
  settings: { emails: true, notifs: true }
};
let selectedFlowerType = 'rose';
let selectedColor = '#e8445c';
let currentScreen = 'auth';

// ── INIT ──────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  initParticles();
  await loadState();
  renderAuthLogo();

  if (state.user) {
    showLoggedIn();
  }
});

// ── PARTICLES ────────────────────────────────────────────────
function initParticles() {
  const canvas = document.getElementById('particles');
  const ctx = canvas.getContext('2d');
  canvas.width = 400;
  canvas.height = 600;

  const particles = Array.from({ length: 28 }, () => ({
    x: Math.random() * 400,
    y: Math.random() * 600,
    r: Math.random() * 2.5 + 0.8,
    speed: Math.random() * 0.4 + 0.15,
    drift: (Math.random() - 0.5) * 0.3,
    opacity: Math.random() * 0.35 + 0.05,
    color: Math.random() > 0.5 ? '#c8a84a' : '#5aaa6a',
    petal: Math.random() > 0.65
  }));

  function draw() {
    ctx.clearRect(0, 0, 400, 600);
    particles.forEach(p => {
      ctx.save();
      ctx.globalAlpha = p.opacity;
      if (p.petal) {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.r * 2.5, p.r * 1.2, p.drift * 10, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      p.y -= p.speed;
      p.x += p.drift;
      p.opacity += (Math.random() - 0.5) * 0.005;
      p.opacity = Math.max(0.03, Math.min(0.4, p.opacity));

      if (p.y < -10) { p.y = 610; p.x = Math.random() * 400; }
    });
    requestAnimationFrame(draw);
  }
  draw();
}

// ── AUTH LOGO SVG ─────────────────────────────────────────────
function renderAuthLogo() {
  const el = document.getElementById('auth-logo-flower');
  if (el) el.innerHTML = getLogoSVG();
}

function getLogoSVG() {
  return `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="lc" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#e8c878"/>
        <stop offset="100%" stop-color="#c8a84a"/>
      </radialGradient>
      <radialGradient id="lp" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#8eca9e"/>
        <stop offset="100%" stop-color="#5aaa6a"/>
      </radialGradient>
    </defs>
    <!-- Outer petals -->
    <ellipse cx="32" cy="14" rx="8" ry="14" fill="url(#lp)" opacity="0.9" transform="rotate(0 32 32)"/>
    <ellipse cx="32" cy="14" rx="8" ry="14" fill="url(#lp)" opacity="0.9" transform="rotate(72 32 32)"/>
    <ellipse cx="32" cy="14" rx="8" ry="14" fill="url(#lp)" opacity="0.9" transform="rotate(144 32 32)"/>
    <ellipse cx="32" cy="14" rx="8" ry="14" fill="url(#lp)" opacity="0.9" transform="rotate(216 32 32)"/>
    <ellipse cx="32" cy="14" rx="8" ry="14" fill="url(#lp)" opacity="0.9" transform="rotate(288 32 32)"/>
    <!-- Center -->
    <circle cx="32" cy="32" r="11" fill="url(#lc)"/>
    <circle cx="32" cy="32" r="6" fill="#c8a84a"/>
    <circle cx="32" cy="32" r="3" fill="#1a1200" opacity="0.5"/>
  </svg>`;
}

// ── FLOWER SVG GENERATOR ──────────────────────────────────────
function getFlowerSVG(type, color, fullSize = true) {
  const c = color || '#e8445c';
  const dk = shadeColor(c, -35);
  const lt = shadeColor(c, 30);
  const stem = '#2d6a1a';
  const leaf = '#3a8225';
  const h = fullSize ? 120 : 100;
  const w = fullSize ? 100 : 84;
  const vb = fullSize ? '0 0 100 120' : '0 0 84 100';

  const svgs = {
    rose: `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg">
      <!-- Outer petals -->
      <ellipse cx="50" cy="24" rx="13" ry="22" fill="${c}" opacity="0.82" transform="rotate(0 50 50)"/>
      <ellipse cx="50" cy="24" rx="13" ry="22" fill="${c}" opacity="0.82" transform="rotate(72 50 50)"/>
      <ellipse cx="50" cy="24" rx="13" ry="22" fill="${c}" opacity="0.82" transform="rotate(144 50 50)"/>
      <ellipse cx="50" cy="24" rx="13" ry="22" fill="${c}" opacity="0.82" transform="rotate(216 50 50)"/>
      <ellipse cx="50" cy="24" rx="13" ry="22" fill="${c}" opacity="0.82" transform="rotate(288 50 50)"/>
      <!-- Mid petals -->
      <ellipse cx="50" cy="32" rx="9.5" ry="16" fill="${lt}" opacity="0.88" transform="rotate(36 50 50)"/>
      <ellipse cx="50" cy="32" rx="9.5" ry="16" fill="${lt}" opacity="0.88" transform="rotate(108 50 50)"/>
      <ellipse cx="50" cy="32" rx="9.5" ry="16" fill="${lt}" opacity="0.88" transform="rotate(180 50 50)"/>
      <ellipse cx="50" cy="32" rx="9.5" ry="16" fill="${lt}" opacity="0.88" transform="rotate(252 50 50)"/>
      <ellipse cx="50" cy="32" rx="9.5" ry="16" fill="${lt}" opacity="0.88" transform="rotate(324 50 50)"/>
      <!-- Inner bud -->
      <ellipse cx="50" cy="40" rx="6" ry="10" fill="${c}" opacity="0.95" transform="rotate(0 50 50)"/>
      <ellipse cx="50" cy="40" rx="6" ry="10" fill="${c}" opacity="0.95" transform="rotate(120 50 50)"/>
      <ellipse cx="50" cy="40" rx="6" ry="10" fill="${c}" opacity="0.95" transform="rotate(240 50 50)"/>
      <!-- Center -->
      <circle cx="50" cy="50" r="9" fill="${dk}"/>
      <circle cx="50" cy="50" r="5.5" fill="${c}"/>
      <circle cx="50" cy="50" r="2.5" fill="${dk}" opacity="0.7"/>
      ${fullSize ? `<line x1="50" y1="72" x2="50" y2="118" stroke="${stem}" stroke-width="3" stroke-linecap="round"/>
      <path d="M50 95 Q38 86 36 75 Q44 72 50 82Z" fill="${leaf}" opacity="0.9"/>` : ''}
    </svg>`,

    tulip: `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg">
      <!-- Left petal -->
      <path d="M50,74 C30,68 22,52 25,36 C28,20 40,13 50,17" fill="${c}" stroke="${dk}" stroke-width="0.5"/>
      <!-- Right petal -->
      <path d="M50,74 C70,68 78,52 75,36 C72,20 60,13 50,17" fill="${c}" stroke="${dk}" stroke-width="0.5"/>
      <!-- Center front petal -->
      <path d="M50,74 C37,64 34,50 38,34 C42,18 50,12 62,34 C66,50 63,64 50,74Z" fill="${lt}"/>
      <!-- Petal highlights -->
      <path d="M50,65 C44,58 43,48 45,38 Q48,25 50,22 Q52,25 55,38 C57,48 56,58 50,65Z" fill="${c}" opacity="0.35"/>
      ${fullSize ? `<line x1="50" y1="74" x2="50" y2="118" stroke="${stem}" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M50 88 Q38 80 34 68 Q40 64 50 76Z" fill="${leaf}"/>
      <path d="M50 100 Q63 92 66 80 Q60 76 50 88Z" fill="${leaf}" opacity="0.85"/>` : ''}
    </svg>`,

    daisy: `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg">
      <!-- 8 petals -->
      <ellipse cx="50" cy="21" rx="8.5" ry="21" fill="${c}" opacity="0.9" transform="rotate(0 50 50)"/>
      <ellipse cx="50" cy="21" rx="8.5" ry="21" fill="${c}" opacity="0.9" transform="rotate(45 50 50)"/>
      <ellipse cx="50" cy="21" rx="8.5" ry="21" fill="${c}" opacity="0.9" transform="rotate(90 50 50)"/>
      <ellipse cx="50" cy="21" rx="8.5" ry="21" fill="${c}" opacity="0.9" transform="rotate(135 50 50)"/>
      <ellipse cx="50" cy="21" rx="8.5" ry="21" fill="${c}" opacity="0.9" transform="rotate(180 50 50)"/>
      <ellipse cx="50" cy="21" rx="8.5" ry="21" fill="${c}" opacity="0.9" transform="rotate(225 50 50)"/>
      <ellipse cx="50" cy="21" rx="8.5" ry="21" fill="${c}" opacity="0.9" transform="rotate(270 50 50)"/>
      <ellipse cx="50" cy="21" rx="8.5" ry="21" fill="${c}" opacity="0.9" transform="rotate(315 50 50)"/>
      <!-- Yellow center -->
      <circle cx="50" cy="50" r="15" fill="#f5c842"/>
      <circle cx="50" cy="50" r="11" fill="#e8a820"/>
      <!-- Center dots -->
      <circle cx="50" cy="44" r="1.5" fill="${dk}" opacity="0.5"/>
      <circle cx="44" cy="48" r="1.5" fill="${dk}" opacity="0.5"/>
      <circle cx="56" cy="48" r="1.5" fill="${dk}" opacity="0.5"/>
      <circle cx="47" cy="54" r="1.5" fill="${dk}" opacity="0.5"/>
      <circle cx="53" cy="54" r="1.5" fill="${dk}" opacity="0.5"/>
      ${fullSize ? `<line x1="50" y1="65" x2="50" y2="118" stroke="${stem}" stroke-width="3" stroke-linecap="round"/>
      <path d="M50 92 Q37 83 35 71 Q43 68 50 80Z" fill="${leaf}"/>` : ''}
    </svg>`,

    sunflower: `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg">
      <!-- 12 large petals in user's color -->
      <ellipse cx="50" cy="17" rx="8" ry="22" fill="${c}" opacity="0.92" transform="rotate(0 50 50)"/>
      <ellipse cx="50" cy="17" rx="8" ry="22" fill="${c}" opacity="0.92" transform="rotate(30 50 50)"/>
      <ellipse cx="50" cy="17" rx="8" ry="22" fill="${c}" opacity="0.92" transform="rotate(60 50 50)"/>
      <ellipse cx="50" cy="17" rx="8" ry="22" fill="${c}" opacity="0.92" transform="rotate(90 50 50)"/>
      <ellipse cx="50" cy="17" rx="8" ry="22" fill="${c}" opacity="0.92" transform="rotate(120 50 50)"/>
      <ellipse cx="50" cy="17" rx="8" ry="22" fill="${c}" opacity="0.92" transform="rotate(150 50 50)"/>
      <ellipse cx="50" cy="17" rx="8" ry="22" fill="${c}" opacity="0.92" transform="rotate(180 50 50)"/>
      <ellipse cx="50" cy="17" rx="8" ry="22" fill="${c}" opacity="0.92" transform="rotate(210 50 50)"/>
      <ellipse cx="50" cy="17" rx="8" ry="22" fill="${c}" opacity="0.92" transform="rotate(240 50 50)"/>
      <ellipse cx="50" cy="17" rx="8" ry="22" fill="${c}" opacity="0.92" transform="rotate(270 50 50)"/>
      <ellipse cx="50" cy="17" rx="8" ry="22" fill="${c}" opacity="0.92" transform="rotate(300 50 50)"/>
      <ellipse cx="50" cy="17" rx="8" ry="22" fill="${c}" opacity="0.92" transform="rotate(330 50 50)"/>
      <!-- Brown seed center -->
      <circle cx="50" cy="50" r="18" fill="#4a2800"/>
      <circle cx="50" cy="50" r="14.5" fill="#6b3d10"/>
      <!-- Seed spiral dots -->
      <circle cx="50" cy="44" r="1.8" fill="#3a1e00" opacity="0.8"/>
      <circle cx="55" cy="46" r="1.8" fill="#3a1e00" opacity="0.8"/>
      <circle cx="56" cy="52" r="1.8" fill="#3a1e00" opacity="0.8"/>
      <circle cx="52" cy="56" r="1.8" fill="#3a1e00" opacity="0.8"/>
      <circle cx="46" cy="56" r="1.8" fill="#3a1e00" opacity="0.8"/>
      <circle cx="44" cy="50" r="1.8" fill="#3a1e00" opacity="0.8"/>
      <circle cx="47" cy="44" r="1.8" fill="#3a1e00" opacity="0.8"/>
      <circle cx="50" cy="50" r="1.8" fill="#3a1e00" opacity="0.7"/>
      ${fullSize ? `<line x1="50" y1="68" x2="50" y2="118" stroke="${stem}" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M50 85 Q36 76 34 62 Q43 60 50 74Z" fill="${leaf}"/>
      <path d="M50 98 Q64 89 66 75 Q57 73 50 87Z" fill="${leaf}" opacity="0.85"/>` : ''}
    </svg>`,

    orchid: `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg">
      <!-- Back two petals -->
      <path d="M50,50 C40,38 30,30 26,22 C32,16 42,22 50,38Z" fill="${c}" opacity="0.75"/>
      <path d="M50,50 C60,38 70,30 74,22 C68,16 58,22 50,38Z" fill="${c}" opacity="0.75"/>
      <!-- Side petals (large) -->
      <path d="M50,50 C36,46 24,42 18,36 C20,26 32,28 50,44Z" fill="${c}" opacity="0.88"/>
      <path d="M50,50 C64,46 76,42 82,36 C80,26 68,28 50,44Z" fill="${c}" opacity="0.88"/>
      <!-- Lower lip petal -->
      <path d="M50,50 C40,56 36,66 40,74 C44,80 56,80 60,74 C64,66 60,56 50,50Z" fill="${lt}"/>
      <!-- Lip stripe detail -->
      <path d="M50,54 C47,58 46,64 47,70 C49,72 51,72 53,70 C54,64 53,58 50,54Z" fill="${dk}" opacity="0.35"/>
      <!-- Column (center) -->
      <circle cx="50" cy="48" r="7" fill="${dk}" opacity="0.85"/>
      <circle cx="50" cy="48" r="4" fill="${lt}"/>
      <circle cx="50" cy="47" r="2" fill="${c}"/>
      ${fullSize ? `<line x1="50" y1="76" x2="50" y2="118" stroke="${stem}" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M50 92 Q38 85 36 73 Q43 70 50 81Z" fill="${leaf}"/>` : ''}
    </svg>`,

    cherry: `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg">
      <!-- 5 rounded petals with notch -->
      <path d="M50,50 C50,50 34,34 32,24 C32,18 38,14 44,18 C46,20 48,22 50,26 C52,22 54,20 56,18 C62,14 68,18 68,24 C66,34 50,50 50,50Z" fill="${c}" transform="rotate(0 50 50)" opacity="0.88"/>
      <path d="M50,50 C50,50 34,34 32,24 C32,18 38,14 44,18 C46,20 48,22 50,26 C52,22 54,20 56,18 C62,14 68,18 68,24 C66,34 50,50 50,50Z" fill="${c}" transform="rotate(72 50 50)" opacity="0.88"/>
      <path d="M50,50 C50,50 34,34 32,24 C32,18 38,14 44,18 C46,20 48,22 50,26 C52,22 54,20 56,18 C62,14 68,18 68,24 C66,34 50,50 50,50Z" fill="${c}" transform="rotate(144 50 50)" opacity="0.88"/>
      <path d="M50,50 C50,50 34,34 32,24 C32,18 38,14 44,18 C46,20 48,22 50,26 C52,22 54,20 56,18 C62,14 68,18 68,24 C66,34 50,50 50,50Z" fill="${c}" transform="rotate(216 50 50)" opacity="0.88"/>
      <path d="M50,50 C50,50 34,34 32,24 C32,18 38,14 44,18 C46,20 48,22 50,26 C52,22 54,20 56,18 C62,14 68,18 68,24 C66,34 50,50 50,50Z" fill="${c}" transform="rotate(288 50 50)" opacity="0.88"/>
      <!-- Center stamens -->
      <circle cx="50" cy="50" r="8" fill="${lt}"/>
      <circle cx="50" cy="47" r="2" fill="#f5c842"/>
      <circle cx="46" cy="50" r="2" fill="#f5c842"/>
      <circle cx="54" cy="50" r="2" fill="#f5c842"/>
      <circle cx="48" cy="54" r="2" fill="#f5c842"/>
      <circle cx="52" cy="54" r="2" fill="#f5c842"/>
      <circle cx="50" cy="50" r="4.5" fill="${c}" opacity="0.5"/>
      ${fullSize ? `<line x1="50" y1="68" x2="50" y2="118" stroke="#5a2800" stroke-width="2" stroke-linecap="round"/>` : ''}
    </svg>`
  };

  return svgs[type] || svgs.rose;
}

// ── COLOR HELPERS ─────────────────────────────────────────────
function shadeColor(hex, amount) {
  hex = hex.replace('#', '');
  if (hex.length === 3) hex = hex.split('').map(c => c+c).join('');
  let r = Math.max(0, Math.min(255, parseInt(hex.slice(0,2),16) + amount));
  let g = Math.max(0, Math.min(255, parseInt(hex.slice(2,4),16) + amount));
  let b = Math.max(0, Math.min(255, parseInt(hex.slice(4,6),16) + amount));
  return '#' + [r,g,b].map(v => v.toString(16).padStart(2,'0')).join('');
}

// ── AUTH ──────────────────────────────────────────────────────
function switchAuthTab(tab) {
  document.getElementById('tab-login').classList.toggle('active', tab === 'login');
  document.getElementById('tab-register').classList.toggle('active', tab === 'register');
  document.getElementById('form-login').classList.toggle('hidden', tab !== 'login');
  document.getElementById('form-register').classList.toggle('hidden', tab !== 'register');
}

async function handleLogin() {
  const email    = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const errEl    = document.getElementById('login-error');

  errEl.textContent = '';

  if (!email || !password) {
    errEl.textContent = 'Please fill in all fields.';
    return;
  }

  const data = await getState();
  if (!data.user) {
    errEl.textContent = 'No account found. Please create one first.';
    return;
  }
  if (data.user.email !== email || data.user.passwordHash !== simpleHash(password)) {
    errEl.textContent = 'Incorrect email or password.';
    return;
  }

  state = data;
  showLoggedIn();
}

async function handleRegister() {
  const name     = document.getElementById('reg-name').value.trim();
  const email    = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;
  const errEl    = document.getElementById('reg-error');

  errEl.textContent = '';

  if (!name || !email || !password) {
    errEl.textContent = 'Please fill in all fields.';
    return;
  }
  if (!email.includes('@')) {
    errEl.textContent = 'Please enter a valid email address.';
    return;
  }
  if (password.length < 6) {
    errEl.textContent = 'Password must be at least 6 characters.';
    return;
  }

  const existing = await getState();
  if (existing.user) {
    errEl.textContent = 'An account already exists on this browser.';
    return;
  }

  const newState = {
    user: {
      name,
      email,
      passwordHash: simpleHash(password),
      createdAt: new Date().toISOString(),
      streak: 0,
      totalFlowers: 0,
      daysActive: 0
    },
    garden: [],
    today: getBlankToday(),
    emailLog: [{
      subject: '🌱 Welcome to Bloom!',
      body: `Welcome, ${name}! Your digital garden awaits. Choose a flower each day, stay active online, and watch your garden grow. Happy gardening!`,
      date: todayStr()
    }],
    settings: { emails: true, notifs: true }
  };

  await saveState(newState);
  state = newState;
  showLoggedIn();
}

function handleLogout() {
  state = { user: null, garden: [], today: getBlankToday(), emailLog: [], settings: {} };
  document.getElementById('bottom-nav').classList.remove('visible');
  showScreen('auth');
}

// ── SHOW LOGGED IN ────────────────────────────────────────────
function showLoggedIn() {
  document.getElementById('bottom-nav').classList.add('visible');
  navTo('home');
}

// ── NAVIGATION ────────────────────────────────────────────────
function navTo(screen) {
  ['home','choose','garden','profile'].forEach(s => {
    document.getElementById(`nav-${s}`).classList.toggle('active', s === screen);
  });

  if (screen === 'home')    renderHome();
  if (screen === 'choose')  renderChoose();
  if (screen === 'garden')  renderGarden();
  if (screen === 'profile') renderProfile();

  showScreen(screen);
}

function showScreen(name) {
  document.querySelectorAll('.screen').forEach(el => el.classList.remove('active'));
  document.getElementById(`screen-${name}`).classList.add('active');
  currentScreen = name;
}

// ── HOME RENDER ───────────────────────────────────────────────
async function renderHome() {
  await refreshState();

  const { user, garden, today } = state;
  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  document.getElementById('home-greeting').textContent = `${greeting}, ${user?.name || 'Gardener'} 🌿`;
  document.getElementById('home-date').textContent = now.toLocaleDateString('en-GB', { weekday:'long', day:'numeric', month:'long' });
  document.getElementById('home-streak').textContent = user?.streak || 0;

  // Activity
  const score = today.activityScore || 0;
  document.getElementById('activity-score-val').textContent = Math.round(score);
  document.getElementById('activity-bar').style.width = `${Math.min(100, score)}%`;

  const sites = (today.sitesVisited || []).length;
  const mins = today.minutesActive || 0;
  document.getElementById('activity-detail').textContent =
    `${sites} site${sites !== 1 ? 's' : ''} visited · ${mins} active minute${mins !== 1 ? 's' : ''}`;

  // Stats
  document.getElementById('stat-garden').textContent = garden?.length || 0;
  document.getElementById('stat-streak').textContent = user?.streak || 0;
  document.getElementById('stat-sites').textContent = sites;

  // Today's flower section
  const section = document.getElementById('today-flower-section');
  if (today.flowerChosen) {
    const f = today.flowerChosen;
    const survived = score >= 50;
    section.innerHTML = `
      <div class="flower-display-large">
        ${getFlowerSVG(f.type, f.color, true)}
      </div>
      <div class="flower-name-badge">${f.name}</div>
      <div class="flower-status-text">
        ${survived ? '✨ Goal reached! Flower will survive today.' : score >= 25 ? '🌱 Growing… keep browsing!' : '💧 Needs more activity to survive'}
      </div>`;
  } else {
    section.innerHTML = `
      <div class="no-flower-prompt">
        <div class="no-flower-icon">🌱</div>
        <div class="no-flower-text">No flower planted today</div>
        <button class="btn-choose-now" onclick="navTo('choose')">Choose Today's Flower →</button>
      </div>`;
  }
}

// ── CHOOSE RENDER ─────────────────────────────────────────────
async function renderChoose() {
  await refreshState();

  const already = !!state.today.flowerChosen;
  document.getElementById('already-planted-notice').classList.toggle('hidden', !already);
  document.getElementById('btn-plant').disabled = already;

  // Restore chosen flower if exists
  if (state.today.flowerChosen) {
    selectedFlowerType = state.today.flowerChosen.type;
    selectedColor = state.today.flowerChosen.color;
  }

  // Color swatches
  const paletteEl = document.getElementById('color-palettes');
  paletteEl.innerHTML = PALETTE_COLORS.map(c =>
    `<div class="color-swatch ${c === selectedColor ? 'selected' : ''}"
          style="background:${c}"
          onclick="selectColor('${c}')"></div>`
  ).join('');

  document.getElementById('custom-color-input').value = selectedColor;
  document.getElementById('custom-color-input').addEventListener('input', (e) => selectColor(e.target.value));

  // Flower grid
  const grid = document.getElementById('flower-grid');
  grid.innerHTML = FLOWER_TYPES.map(f =>
    `<div class="flower-card ${f.id === selectedFlowerType ? 'selected' : ''}" onclick="selectFlowerType('${f.id}')">
      <div class="flower-card-svg">${getFlowerSVG(f.id, selectedColor, false)}</div>
      <div class="flower-card-name">${f.name}</div>
    </div>`
  ).join('');

  updatePreview();
}

function selectFlowerType(type) {
  selectedFlowerType = type;
  document.querySelectorAll('.flower-card').forEach(el => el.classList.remove('selected'));
  document.querySelectorAll('.flower-card').forEach(el => {
    if (el.querySelector('.flower-card-name').textContent ===
        FLOWER_TYPES.find(f => f.id === type).name) {
      el.classList.add('selected');
    }
  });
  refreshFlowerCards();
  updatePreview();
}

function selectColor(color) {
  selectedColor = color;
  document.querySelectorAll('.color-swatch').forEach(el => {
    el.classList.toggle('selected', el.style.background === color ||
      getComputedStyle(el).backgroundColor === hexToRgb(color));
  });
  document.getElementById('custom-color-input').value = color;
  refreshFlowerCards();
  updatePreview();
}

function hexToRgb(hex) {
  const r = parseInt(hex.slice(1,3),16);
  const g = parseInt(hex.slice(3,5),16);
  const b = parseInt(hex.slice(5,7),16);
  return `rgb(${r}, ${g}, ${b})`;
}

function refreshFlowerCards() {
  document.querySelectorAll('.flower-card').forEach((el, i) => {
    el.querySelector('.flower-card-svg').innerHTML = getFlowerSVG(FLOWER_TYPES[i].id, selectedColor, false);
  });
}

function updatePreview() {
  document.getElementById('preview-flower').innerHTML = getFlowerSVG(selectedFlowerType, selectedColor, true);
}

async function plantFlower() {
  if (state.today.flowerChosen) return;

  const flowerDef = FLOWER_TYPES.find(f => f.id === selectedFlowerType);
  state.today.flowerChosen = {
    type: selectedFlowerType,
    color: selectedColor,
    name: flowerDef.name,
    emoji: flowerDef.emoji,
    plantedAt: new Date().toISOString()
  };

  await saveState(state);
  showToast(`🌱 ${flowerDef.name} planted! Keep browsing to keep it alive.`);
  renderChoose();
}

// ── GARDEN RENDER ─────────────────────────────────────────────
async function renderGarden() {
  await refreshState();

  const { garden } = state;
  const countEl = document.getElementById('garden-count');
  countEl.textContent = `${garden?.length || 0} flower${garden?.length !== 1 ? 's' : ''}`;

  const grid = document.getElementById('garden-grid');
  const emptyEl = document.getElementById('garden-empty');

  if (!garden || garden.length === 0) {
    grid.innerHTML = '';
    emptyEl.classList.remove('hidden');
    return;
  }

  emptyEl.classList.add('hidden');
  grid.innerHTML = [...garden].reverse().map((flower, i) =>
    `<div class="garden-flower-card" style="animation-delay:${i * 0.06}s">
      <div class="garden-flower-svg">${getFlowerSVG(flower.type, flower.color, false)}</div>
      <div class="garden-flower-name">${flower.name}</div>
      <div class="garden-flower-date">${formatDate(flower.plantedAt)}</div>
    </div>`
  ).join('');
}

// ── PROFILE RENDER ────────────────────────────────────────────
async function renderProfile() {
  await refreshState();
  const { user, garden, emailLog, settings } = state;

  document.getElementById('profile-avatar').textContent = getAvatarEmoji(garden?.length || 0);
  document.getElementById('profile-name').textContent = user?.name || 'Gardener';
  document.getElementById('profile-email').textContent = user?.email || '';

  document.getElementById('p-stat-flowers').textContent = garden?.length || 0;
  document.getElementById('p-stat-streak').textContent = user?.streak || 0;
  document.getElementById('p-stat-days').textContent = user?.daysActive || daysSince(user?.createdAt);

  // Email log
  const logEl = document.getElementById('email-log');
  if (!emailLog || emailLog.length === 0) {
    logEl.innerHTML = '<div class="no-emails">No email updates yet — survive your first flower to receive one!</div>';
  } else {
    logEl.innerHTML = emailLog.slice(0, 5).map(e =>
      `<div class="email-item">
        <div class="email-item-subject">${e.subject}</div>
        <div class="email-item-body">${e.body}</div>
        <div class="email-item-date">${formatDate(e.date)}</div>
      </div>`
    ).join('');
  }

  // Settings
  if (settings) {
    document.getElementById('toggle-emails').checked = settings.emails !== false;
    document.getElementById('toggle-notifs').checked = settings.notifs !== false;
  }
}

async function saveSettings() {
  state.settings = {
    emails: document.getElementById('toggle-emails').checked,
    notifs: document.getElementById('toggle-notifs').checked
  };
  await saveState(state);
}

function getAvatarEmoji(flowerCount) {
  if (flowerCount >= 20) return '🌺';
  if (flowerCount >= 10) return '🌸';
  if (flowerCount >= 5)  return '🌼';
  if (flowerCount >= 1)  return '🌷';
  return '🌱';
}

// ── SURVIVED OVERLAY ──────────────────────────────────────────
function showSurvivedOverlay(flower) {
  const overlay = document.getElementById('survived-overlay');
  const flowerEl = document.getElementById('survived-flower-display');
  flowerEl.innerHTML = getFlowerSVG(flower.type, flower.color, true);
  document.getElementById('survived-desc').textContent =
    `Your ${flower.name} survived the day and has bloomed into your garden forever. 🎉`;
  overlay.classList.add('show');
}

function closeSurvivedOverlay() {
  document.getElementById('survived-overlay').classList.remove('show');
  navTo('garden');
}

// ── TOAST ─────────────────────────────────────────────────────
let toastTimer;
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}

// ── STATE MANAGEMENT ──────────────────────────────────────────
async function refreshState() {
  const fresh = await getState();
  if (fresh) {
    state.garden    = fresh.garden || [];
    state.today     = fresh.today  || getBlankToday();
    state.emailLog  = fresh.emailLog || [];
    if (fresh.user) state.user = fresh.user;
  }
}

async function getState() {
  try {
    const result = await chrome.runtime.sendMessage({ type: 'GET_STATE' });
    return result;
  } catch {
    const local = await chrome.storage.local.get('bloomData');
    return local.bloomData;
  }
}

async function saveState(data) {
  try {
    await chrome.runtime.sendMessage({ type: 'SAVE_STATE', data });
  } catch {
    await chrome.storage.local.set({ bloomData: data });
  }
}

// ── HELPERS ──────────────────────────────────────────────────
function getBlankToday() {
  return { date: todayStr(), flowerChosen: null, activityScore: 0, sitesVisited: [], minutesActive: 0 };
}

function todayStr() {
  return new Date().toISOString().split('T')[0];
}

function simpleHash(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return hash.toString(36);
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' });
}

function daysSince(dateStr) {
  if (!dateStr) return 0;
  const diff = Date.now() - new Date(dateStr).getTime();
  return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
}

// ── KEYBOARD SHORTCUTS ────────────────────────────────────────
document.addEventListener('keydown', e => {
  if (currentScreen === 'auth') {
    if (e.key === 'Enter') {
      const loginActive = !document.getElementById('form-login').classList.contains('hidden');
      if (loginActive) handleLogin();
      else handleRegister();
    }
  }
});
