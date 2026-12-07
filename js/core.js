// Core helpers shared by every module. Loaded first.
window.App = {
  views: {},
  guard: null, // function returning true if navigation away is allowed (used by mock test)

  register(id, view) { this.views[id] = view; },

  esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  },

  // Light formatting for question text: keeps text safe, allows line breaks.
  fmt(s) { return App.esc(s).replace(/\n/g, '<br>'); },

  todayKey(d) {
    d = d || new Date();
    const z = n => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate());
  },
  parseDate(k) { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); },
  addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; },
  daysBetween(a, b) { return Math.round((App.parseDate(App.todayKey(b)) - App.parseDate(App.todayKey(a))) / 86400000); },
  fmtDate(d, opts) { return d.toLocaleDateString('en-IN', opts || { day: 'numeric', month: 'short', year: 'numeric' }); },
  pct(a, b) { return b ? Math.round(a * 100 / b) : 0; },
  mmss(sec) {
    sec = Math.max(0, Math.round(sec));
    const m = Math.floor(sec / 60), s = sec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  },
  round2(n) { return Math.round(n * 100) / 100; },

  toast(msg) {
    let t = document.getElementById('toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
    t.textContent = msg;
    t.className = 'show';
    clearTimeout(App._toastT);
    App._toastT = setTimeout(() => { t.className = ''; }, 2200);
  },

  go(hash) { location.hash = hash; },

  // Bind click handlers for elements with data-act inside root.
  bind(root, handlers) {
    root.addEventListener('click', e => {
      const el = e.target.closest('[data-act]');
      if (!el || !root.contains(el)) return;
      const fn = handlers[el.dataset.act];
      if (fn) { e.preventDefault(); fn(el, e); }
    });
  }
};
