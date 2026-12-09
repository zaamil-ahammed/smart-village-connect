/* ============================================================
   SMART VILLAGE CONNECT - Authentication (Phase 2)

   Handles login, logout, roles, and session using browser storage.
   Roles: platform_admin, village_admin, resident
   ============================================================ */

const AUTH_KEY = 'svc_session';

// Demo accounts (Phase 2 prototype - real login uses Supabase in Phase 3)
const DEMO_USERS = [
  {
    email: 'admin@village.gov.in',
    password: 'admin123',
    role: 'platform_admin',
    name: 'Platform Administrator'
  },
  {
    email: 'village@greenvalley.in',
    password: 'village123',
    role: 'village_admin',
    name: 'Green Valley Village Admin',
    villageId: 'v1',
    villageName: 'Green Valley'
  },
  {
    email: 'resident@greenvalley.in',
    password: 'resident123',
    role: 'resident',
    name: 'Ravi Kumar',
    villageId: 'v1',
    villageName: 'Green Valley'
  },
  {
    email: 'provider@greenvalley.in',
    password: 'provider123',
    role: 'service_provider',
    name: 'Suresh Electrician',
    villageId: 'v1',
    villageName: 'Green Valley'
  }
];

const ROLE_LABELS = {
  platform_admin: 'Platform Admin',
  village_admin: 'Village Admin',
  resident: 'Resident',
  service_provider: 'Service Provider'
};

// ------------------------------------------------------------------
// SESSION HELPERS
// ------------------------------------------------------------------

function getSession() {
  const raw = localStorage.getItem(AUTH_KEY);
  return raw ? JSON.parse(raw) : null;
}

function setSession(user) {
  localStorage.setItem(AUTH_KEY, JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem(AUTH_KEY);
}

// ------------------------------------------------------------------
// LOGIN / LOGOUT
// ------------------------------------------------------------------

function login(email, password) {
  const user = DEMO_USERS.find(u => u.email === email && u.password === password);
  if (!user) return false;

  // Don't store the password in session
  const { password: _, ...sessionUser } = user;
  setSession(sessionUser);
  return true;
}

function logout() {
  clearSession();
  showToast('Signed out');
  redirectToLogin();
}

// ------------------------------------------------------------------
// ROLE CHECKS
// ------------------------------------------------------------------

function isLoggedIn() { return getSession() !== null; }
function getUser() { return getSession(); }
function getRole() { const s = getSession(); return s ? s.role : null; }

function isPlatformAdmin() { return getRole() === 'platform_admin'; }
function isVillageAdmin() { return getRole() === 'village_admin'; }
function isResident() { return getRole() === 'resident'; }
function isServiceProvider() { return getRole() === 'service_provider'; }

// ------------------------------------------------------------------
// PAGE ACCESS CONTROL
// ------------------------------------------------------------------

const PROTECTED_PAGES = ['home', 'directory', 'issues', 'blood', 'jobs', 'admin'];

const ROLE_PAGES = {
  admin: ['platform_admin', 'village_admin']
};

/**
 * Call this on every protected page load.
 * Returns true if access is granted, false if redirected to login.
 */
function requireAccess(allowedRoles = null) {
  const session = getSession();

  if (!session) {
    redirectToLogin();
    return false;
  }

  if (allowedRoles && !allowedRoles.includes(session.role)) {
    showToast('You do not have permission to view this page.');
    redirectToHome();
    return false;
  }

  return true;
}

function redirectToLogin() {
  window.location.href = 'login.html';
}

function redirectToHome() {
  window.location.href = 'home.html';
}

// ------------------------------------------------------------------
// UI HELPERS
// ------------------------------------------------------------------

function renderUserChip() {
  const chip = document.getElementById('user-chip');
  const authBtn = document.getElementById('auth-btn');
  const loginLink = document.getElementById('login-link');
  const logoutBtn = document.getElementById('logout-btn');
  const roleBadges = document.querySelectorAll('[data-role]');
  const session = getSession();

  if (!session) {
    if (chip) chip.style.display = 'none';
    if (authBtn) {
      authBtn.textContent = 'Sign In';
      authBtn.onclick = () => { window.location.href = 'login.html'; };
      authBtn.style.display = 'inline-flex';
    }
    if (loginLink) loginLink.style.display = 'inline-flex';
    if (logoutBtn) logoutBtn.style.display = 'none';

    roleBadges.forEach(el => {
      el.style.display = 'none';
    });
    return;
  }

  const roleLabel = ROLE_LABELS[session.role] || session.role;
  if (chip) {
    chip.textContent = `${session.name} · ${roleLabel}`;
    chip.style.display = 'inline-block';
  }
  if (authBtn) {
    authBtn.textContent = 'Sign Out';
    authBtn.onclick = logout;
    authBtn.style.display = 'inline-flex';
  }
  if (loginLink) loginLink.style.display = 'none';
  if (logoutBtn) logoutBtn.style.display = 'inline-flex';

  roleBadges.forEach(el => {
    const allowed = el.getAttribute('data-role').split(',').map(r => r.trim());
    el.style.display = allowed.includes(session.role) ? '' : 'none';
  });
}

function showToast(message) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}

// ------------------------------------------------------------------
// SIDEBAR MOBILE DRAWER
// ------------------------------------------------------------------

function initSidebarDrawer() {
  const menuBtn = document.getElementById('mobile-menu-btn');
  const sidebar = document.getElementById('app-sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  if (!menuBtn || !sidebar || !backdrop) return;

  const closeDrawer = () => {
    sidebar.classList.remove('open');
    backdrop.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
  };

  menuBtn.addEventListener('click', () => {
    const isOpen = sidebar.classList.toggle('open');
    backdrop.classList.toggle('open', isOpen);
    menuBtn.setAttribute('aria-expanded', String(isOpen));
  });

  backdrop.addEventListener('click', closeDrawer);
}

// ------------------------------------------------------------------
// LOGIN PAGE HANDLER
// ------------------------------------------------------------------

function handleLoginForm(event) {
  event.preventDefault();
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const errorEl = document.getElementById('login-error');

  if (!email || !password) {
    errorEl.textContent = 'Please enter email and password.';
    errorEl.style.display = 'block';
    return;
  }

  if (login(email, password)) {
    errorEl.style.display = 'none';
    showToast('Signed in successfully');
    redirectToHome();
  } else {
    errorEl.textContent = 'Invalid email or password.';
    errorEl.style.display = 'block';
  }
}

function fillDemoCredentials(email, password) {
  const emailEl = document.getElementById('login-email');
  const passEl = document.getElementById('login-password');
  const errorEl = document.getElementById('login-error');
  if (emailEl) emailEl.value = email;
  if (passEl) passEl.value = password;
  if (errorEl) errorEl.style.display = 'none';
}

// ------------------------------------------------------------------
// INIT (runs immediately since script loads at end of <body>)
// ------------------------------------------------------------------

renderUserChip();
initSidebarDrawer();

const loginForm = document.getElementById('login-form');
if (loginForm) {
  loginForm.addEventListener('submit', handleLoginForm);
}

if (window.location.pathname.includes('login.html') && isLoggedIn()) {
  redirectToHome();
}

window.requireAccess = requireAccess;
window.isLoggedIn = isLoggedIn;
window.getUser = getUser;
window.getRole = getRole;
window.isPlatformAdmin = isPlatformAdmin;
window.isVillageAdmin = isVillageAdmin;
window.isResident = isResident;
window.isServiceProvider = isServiceProvider;
window.renderUserChip = renderUserChip;
window.logout = logout;
window.fillDemoCredentials = fillDemoCredentials;
window.showToast = showToast;
