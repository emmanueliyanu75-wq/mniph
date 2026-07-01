/* ═══════════════════════════════════════
   MNI Admin Dashboard — Shared JS
   ═══════════════════════════════════════ */

// ── Auth guard: redirect to admin login if not authenticated ──
(function () {
  const path = window.location.pathname;
  if (path.includes('/admin/') && !path.endsWith('login.html')) {
    const user = Session.get();
    if (!user || user.role !== 'admin') {
      window.location.href = '/admin/login.html';
    }
  }
})();

function adminLogout() {
  Session.clear();
  window.location.href = '/admin/login.html';
}

// ── Highlight active sidebar link based on current path ──
document.addEventListener('DOMContentLoaded', () => {
  const path = window.location.pathname.split('/').pop().replace('.html', '');
  document.querySelectorAll('.sidebar-link').forEach(link => {
    if (link.dataset.page === path) link.classList.add('active');
  });

  // Show admin name if header element exists
  const admin = Session.get();
  const nameEl = document.getElementById('admin-name');
  if (nameEl && admin) nameEl.textContent = admin.name;
});

// ── CSV export helper ──────────────────────────────────────
function exportToCSV(filename, rows) {
  if (!rows.length) { showToast('No data to export.', 'error'); return; }
  const headers = Object.keys(rows[0]);
  const csvRows = [
    headers.join(','),
    ...rows.map(row => headers.map(h => {
      let val = row[h] ?? '';
      val = String(val).replace(/"/g, '""');
      if (val.includes(',') || val.includes('\\n') || val.includes('"')) val = `"${val}"`;
      return val;
    }).join(','))
  ];
  const csvContent = csvRows.join('\\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('CSV exported successfully.', 'success');
}

// ── Print-to-PDF helper (uses browser print dialog → Save as PDF) ──
function exportToPDF(elementId, title) {
  const content = document.getElementById(elementId);
  if (!content) { showToast('Nothing to export.', 'error'); return; }
  const win = window.open('', '_blank');
  win.document.write(`
    <html><head><title>${title}</title>
    <style>
      body { font-family: Arial, sans-serif; padding: 32px; color:#1C2B4A; }
      table { width:100%; border-collapse:collapse; font-size:13px; }
      th, td { border:1px solid #D6E0F5; padding:8px 12px; text-align:left; }
      th { background:#0D2660; color:#fff; }
      h2 { color:#0D2660; }
    </style>
    </head><body>
    <h2>${title}</h2>
    ${content.outerHTML}
    </body></html>
  `);
  win.document.close();
  setTimeout(() => win.print(), 400);
}
