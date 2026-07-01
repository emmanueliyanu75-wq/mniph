/* ═══════════════════════════════════════
   MNI Philanthropist Home — Shared JS
   ═══════════════════════════════════════ */

// ── Navbar scroll behaviour ──────────────────────────────
function initNavbar() {
  const nav = document.getElementById('navbar');
  if (!nav) return;
  const update = () => {
    if (window.scrollY > 60) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  };
  window.addEventListener('scroll', update, { passive: true });
  update();

  // Hamburger
  const btn = document.getElementById('hamburger');
  const menu = document.getElementById('mobile-menu');
  if (btn && menu) {
    btn.addEventListener('click', () => menu.classList.toggle('open'));
    // Close on link click
    menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menu.classList.remove('open')));
  }
}

// ── Toast notifications ──────────────────────────────────
let toastContainer;
function getToastContainer() {
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'toast-container';
    document.body.appendChild(toastContainer);
  }
  return toastContainer;
}
function showToast(message, type = 'info', duration = 4000) {
  const c = getToastContainer();
  const toast = document.createElement('div');
  const icons = { success: '✓', error: '✕', info: 'ℹ' };
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span style="font-size:1.1rem">${icons[type] || 'ℹ'}</span> ${message}`;
  c.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; toast.style.transition = 'opacity .3s'; setTimeout(() => toast.remove(), 350); }, duration);
}

// ── Simple form validator ────────────────────────────────
function validateForm(formEl) {
  let valid = true;
  formEl.querySelectorAll('[required]').forEach(field => {
    const err = field.closest('.form-group')?.querySelector('.form-error');
    const val = field.type === 'checkbox' ? field.checked : field.value.trim();
    if (!val) {
      field.classList.add('error');
      if (err) err.classList.add('show');
      valid = false;
    } else {
      field.classList.remove('error');
      if (err) err.classList.remove('show');
    }
  });
  // Email check
  formEl.querySelectorAll('input[type="email"]').forEach(field => {
    if (field.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value)) {
      field.classList.add('error');
      const err = field.closest('.form-group')?.querySelector('.form-error');
      if (err) { err.textContent = 'Enter a valid email address'; err.classList.add('show'); }
      valid = false;
    }
  });
  return valid;
}

// ── Loading state for buttons ────────────────────────────
function setLoading(btn, loading, text = '') {
  if (loading) {
    btn._origText = btn.innerHTML;
    btn.innerHTML = `<span class="spinner"></span> ${text || 'Please wait…'}`;
    btn.disabled = true;
  } else {
    btn.innerHTML = btn._origText || text;
    btn.disabled = false;
  }
}

// ── Local "database" using localStorage ─────────────────
// In production this would be replaced by Netlify Functions + Airtable/Supabase
const DB = {
  get(key, fallback = null) {
    try { const v = localStorage.getItem('mni_' + key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
  },
  set(key, val) {
    try { localStorage.setItem('mni_' + key, JSON.stringify(val)); return true; } catch { return false; }
  },
  push(key, item) {
    const arr = DB.get(key, []);
    arr.push(item);
    return DB.set(key, arr);
  },
  delete(key) { localStorage.removeItem('mni_' + key); }
};

// ── Session helpers ──────────────────────────────────────
const Session = {
  set(user) { sessionStorage.setItem('mni_user', JSON.stringify(user)); },
  get()     { try { return JSON.parse(sessionStorage.getItem('mni_user')); } catch { return null; } },
  clear()   { sessionStorage.removeItem('mni_user'); },
  require(role, redirect = '/applicant/login.html') {
    const u = Session.get();
    if (!u) { window.location.href = redirect; return null; }
    if (role && u.role !== role) { window.location.href = '/index.html'; return null; }
    return u;
  }
};

// ── Unique ID generator ──────────────────────────────────
function uid(prefix = 'MNI') {
  return prefix + '-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).substr(2,4).toUpperCase();
}

// ── Date helpers ─────────────────────────────────────────
function fmtDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' });
}
function fmtDateTime(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-NG', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

// ── SMS simulation (stubbed; replace with Termii/Twilio) ─
function sendSMS(phone, message) {
  console.log(`[SMS] To: ${phone} | Msg: ${message}`);
  // In production: POST to /.netlify/functions/send-sms
}

// ── Seed demo data if first visit ───────────────────────
function seedDemoData() {
  if (DB.get('seeded')) return;

  const programs = [
    { id: 'prog-1', name: 'Free JAMB Registration Sponsorship', shortName: 'JAMB Grant', icon: '📋', open: true },
    { id: 'prog-2', name: 'Scholarship Scheme', shortName: 'Scholarship', icon: '🎓', open: true },
    { id: 'prog-3', name: 'Educational Support', shortName: 'Edu Support', icon: '📚', open: true },
    { id: 'prog-4', name: 'Student Mentorship', shortName: 'Mentorship', icon: '🤝', open: true },
    { id: 'prog-5', name: 'Youth Empowerment', shortName: 'Youth Empower', icon: '💪', open: true },
    { id: 'prog-6', name: 'Skills Acquisition', shortName: 'Skills Acq.', icon: '🔧', open: true },
    { id: 'prog-7', name: 'Career Development', shortName: 'Career Dev.', icon: '🚀', open: true },
  ];
  DB.set('programs', programs);

  const admins = [{ id: 'admin-1', name: 'Admin MNI', email: 'admin@mniph.org', password: 'Admin@2025', role: 'admin' }];
  DB.set('admins', admins);

  const applicants = [
    { id: 'app-demo', name: 'Fatima Bello', email: 'fatima@demo.com', phone: '08031234567', password: 'Test@123', role: 'applicant', state: 'Kano', dob: '2005-03-14', gender: 'Female', school: 'GGC Kano', lga: 'Nassarawa', created: new Date().toISOString() },
  ];
  DB.set('applicants', applicants);

  const applications = [
    { id: 'APP-2025-001', applicantId: 'app-demo', programId: 'prog-1', status: 'Approved', jambRegNo: '12345678AB', school: 'GGC Kano', class: 'SS3', income: 'Below 30,000', parentOccupation: 'Farmer', declaration: true, submitted: new Date(Date.now()-86400000*3).toISOString(), updated: new Date().toISOString(), adminNote: 'Verified, documents complete.' },
  ];
  DB.set('applications', applications);

  const news = [
    { id: 'news-1', title: 'Applications Open for 2025/2026 Cycle', body: 'We are pleased to announce that applications for the 2025/2026 academic cycle are now open. Eligible students should apply before the deadline.', date: new Date().toISOString(), pinned: true },
    { id: 'news-2', title: 'JAMB Sponsorship Disbursement — March 2025', body: 'Funds for the JAMB Registration Sponsorship programme have been disbursed to 1,200 approved applicants. Check your email for details.', date: new Date(Date.now()-86400000*7).toISOString(), pinned: false },
  ];
  DB.set('news', news);

  DB.set('seeded', true);
}

// ── Highlight active nav link ────────────────────────────
function highlightActiveNav() {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .mobile-menu a').forEach(a => {
    const href = a.getAttribute('href').split('/').pop();
    if (href === path) a.classList.add('active');
  });
}

// ── Init on every page ───────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  seedDemoData();
  initNavbar();
  highlightActiveNav();
});
