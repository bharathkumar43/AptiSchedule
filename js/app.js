// Router. Loaded last.
(function () {
  const NAV = [
    ['today', '🏠 Today'], ['exams', '📋 Exams & Pattern'], ['syllabus', '📚 Syllabus'], ['schedule', '🗓️ Schedule'],
    ['practice', '✏️ Practice'], ['mock', '⏱️ Mock Tests'], ['progress', '📈 My Progress'], ['dontmiss', '⚠️ Don\'t Miss']
  ];
  let lastHash = location.hash;

  App.render = function () {
    if (window.Auth && Auth.blocked()) return; // the sign-in screen is showing
    const parts = location.hash.replace(/^#/, '').split('/').filter(Boolean);
    const id = App.views[parts[0]] ? parts[0] : 'today';
    const main = document.getElementById('main');
    const el = document.createElement('div');
    main.innerHTML = '';
    main.appendChild(el);
    document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('active', a.dataset.id === id));
    try { App.views[id].render(el, parts.slice(1)); }
    catch (e) { console.error(e); el.innerHTML = `<div class="card bad">Something went wrong: ${App.esc(e.message)}</div>`; }
    document.body.classList.toggle('in-test', location.hash.startsWith('#mock/run'));
    document.title = App.views[id].title + ' · AptiSchedule';
    lastHash = location.hash; // views may rewrite the hash (e.g. #mock/run)
  };

  window.addEventListener('hashchange', () => {
    if (App.guard && lastHash.startsWith('#mock/run') && !location.hash.startsWith('#mock/run')) {
      if (!App.guard()) { history.replaceState(null, '', lastHash); return; }
      App.guard = null;
    }
    const prevView = lastHash.split('/')[0], nextView = location.hash.split('/')[0];
    lastHash = location.hash;
    App.render();
    if (prevView !== nextView) window.scrollTo(0, 0);
  });
  window.addEventListener('beforeunload', e => { if (App.guard) { e.preventDefault(); e.returnValue = ''; } });

  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('nav').innerHTML = NAV.map(([id, label]) => `<a href="#${id}" data-id="${id}">${label}</a>`).join('');
    const boot = () => { QB.addCustom(Store.state.custom); App.render(); };
    if (window.Auth) Auth.start(boot); else boot();
  });
})();
