// Sign-in (email/password, optionally Google) and cloud sync of progress, using Supabase.
// Active only when js/supabase-config.js has a config AND the page is served over http(s).
// Otherwise the app runs exactly as before, saving progress in this browser only.
//
// Data model: table public.progress, one row per user:
//   { user_id (= auth.uid()), state jsonb, updated_at bigint, email, saved_at }
// Row Level Security (supabase/schema.sql) lets each user read and write only their own row.
window.Auth = (function () {
  const cfg = window.APTI_SUPABASE;
  const onWeb = /^https?:$/.test(location.protocol);
  const enabled = !!(cfg && cfg.url && cfg.anonKey && onWeb);
  const SDK = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js';
  const TABLE = 'progress';
  const SAVE_DELAY = 4000; // batch saves
  const MAX_SIZE = 5000000;
  const APP_URL = () => location.origin + location.pathname;

  let sb = null, user = null, timer = null, pending = false, status = '', booted = false, bootFn = null, ready = false, recovering = false;

  const main = () => document.getElementById('main');
  const acct = () => document.getElementById('account');

  function loadScript(src) {
    return new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = src; s.onload = res; s.onerror = () => rej(new Error('Could not load ' + src));
      document.head.appendChild(s);
    });
  }

  // ---------- sync status shown in the header ----------
  function setStatus(s, detail) {
    status = s;
    const el = document.getElementById('sync-status');
    if (!el) return;
    const map = {
      saving: ['⏳ Saving…', ''],
      saved: ['☁️ Saved', 'ok'],
      offline: ['📴 Offline: will sync when back online', 'mid'],
      error: ['⚠️ Not synced', 'bad'],
      loading: ['⏳ Loading your progress…', '']
    };
    const [label, cls] = map[s] || ['', ''];
    el.textContent = label; el.className = 'sync ' + cls;
    el.title = detail || '';
  }

  const displayName = u => (u.user_metadata && (u.user_metadata.full_name || u.user_metadata.name)) || (u.email || '').split('@')[0] || 'Account';

  function renderAccount() {
    const el = acct(); if (!el) return;
    if (!enabled || !user) { el.innerHTML = ''; return; }
    el.innerHTML = `<span id="sync-status" class="sync"></span>
      <span class="who" title="${App.esc(user.email || '')}">👤 ${App.esc(displayName(user))}</span>
      <button class="small" id="signout">Sign out</button>`;
    el.querySelector('#signout').onclick = signOut;
    setStatus(status || 'saved');
  }

  // ---------- saving ----------
  function queue() {
    if (!user) return;
    pending = true;
    setStatus(navigator.onLine ? 'saving' : 'offline');
    clearTimeout(timer);
    timer = setTimeout(flush, SAVE_DELAY);
  }

  async function flush() {
    clearTimeout(timer);
    if (!user || !pending) return;
    pending = false;
    const s = Store.state, uid = user.id;
    if (JSON.stringify(s).length > MAX_SIZE) {
      setStatus('error', 'Your saved data is too large to sync.');
      App.toast('Your progress is too large to sync. Delete some of your own questions, or export a backup.');
      return;
    }
    try {
      const { error } = await sb.from(TABLE).upsert({
        user_id: uid, state: s, updated_at: s.updatedAt || Date.now(), email: user.email || '', saved_at: new Date().toISOString()
      });
      if (error) throw error;
      if (user && user.id === uid && !pending) setStatus('saved');
    } catch (e) {
      console.error(e);
      if (user && user.id === uid) { pending = true; setStatus(navigator.onLine ? 'error' : 'offline', e.message); }
    }
  }

  async function fetchRemote(uid) {
    const { data, error } = await sb.from(TABLE).select('state, updated_at').eq('user_id', uid).maybeSingle();
    if (error) throw error;
    return data && data.state ? data.state : null;
  }

  // Pull a newer copy saved from another device (e.g. phone → laptop).
  async function refresh() {
    if (!user || pending || App.guard) return;
    try {
      const remote = await fetchRemote(user.id);
      if (!remote || pending || App.guard) return;
      if ((remote.updatedAt || 0) > (Store.state.updatedAt || 0)) {
        Store.replace(remote);
        QB.clearCustom(); QB.addCustom(Store.state.custom);
        App.render();
        App.toast('Updated with progress from your other device.');
      }
    } catch (e) { /* offline: try again later */ }
  }

  // ---------- account switching ----------
  async function onUser(u) {
    if (!u) {
      if (user) {
        const clean = !pending;
        user = null; ready = false; pending = false; clearTimeout(timer);
        Store.signOutLocal(clean); // remove this account's copy from a shared computer once it is synced
        QB.clearCustom();
      }
      renderAccount();
      showLogin();
      return;
    }
    if (user && user.id === u.id) { user = u; renderAccount(); return; } // token refresh etc.
    user = u; ready = false;
    document.body.classList.remove('signed-out');
    renderAccount(); setStatus('loading');
    main().innerHTML = '<div class="card">⏳ Loading your progress…</div>';

    let remote = null, reached = true;
    try { remote = await fetchRemote(u.id); }
    catch (e) {
      reached = false;
      console.warn(e);
      App.toast('Could not reach the server. Using progress saved on this device.');
    }
    if (!user || user.id !== u.id) return; // signed out meanwhile
    const r = Store.useAccount(u.id, remote);

    // Progress made before signing in (guest mode in this browser): offer to move it into an empty account.
    const guest = Store.guestState();
    if (guest && !Store.isEmpty(guest) && Store.isEmpty(Store.state)) {
      const z = Store.size(guest);
      if (confirm(`This browser has progress saved before you signed in (${z.qs} questions practised, ${z.mocks} mocks, ${z.weak} weak topics).\n\nCopy it into your account?`)) {
        Store.replace(guest); Store.clearGuest(); Store.save();
      }
    } else if (r.newerHere) queue();

    QB.clearCustom(); QB.addCustom(Store.state.custom);
    setStatus(reached ? (pending ? 'saving' : 'saved') : 'offline');
    if (recovering) return showNewPassword(); // a password-reset link was opened
    ready = true;
    if (location.hash.startsWith('#access_token') || location.hash.startsWith('#error')) history.replaceState(null, '', location.pathname + '#today');
    if (!booted) { booted = true; bootFn(); } else App.render();
  }

  async function signOut() {
    if (App.guard && !confirm('A test is running. Sign out anyway? The test will be lost.')) return;
    App.guard = null;
    setStatus('saving');
    await flush();
    if (pending && !confirm('Your latest progress has not reached the server yet. It stays saved on this device. Sign out anyway?')) { setStatus('error'); return; }
    await sb.auth.signOut();
    location.hash = '#today';
  }

  // ---------- login screens ----------
  function errMsg(e) {
    const m = (e && e.message) || 'Something went wrong.';
    if (/Invalid login credentials/i.test(m)) return 'Wrong email or password.';
    if (/Email not confirmed/i.test(m)) return 'Please confirm your email first: open the link we sent you (check spam).';
    if (/already registered|already exists/i.test(m)) return 'An account with this email already exists. Sign in instead.';
    if (/Password should be at least/i.test(m)) return 'Use a password of at least 6 characters.';
    if (/rate limit|too many/i.test(m)) return 'Too many attempts or emails. Wait a few minutes and try again.';
    if (/provider is not enabled/i.test(m)) return 'Google sign-in is not turned on yet. Use email and password.';
    if (/Failed to fetch|NetworkError/i.test(m)) return 'No internet connection.';
    return m;
  }

  function showLogin(msg, ok) {
    document.body.classList.add('signed-out');
    document.title = 'Sign in · AptiSchedule';
    main().innerHTML = `
      <div class="login">
        <div class="card">
          <h1>Welcome to AptiSchedule</h1>
          <p class="muted">Free prep for <b>IBPS RRB, IBPS PO/Clerk, SBI PO/Clerk, SSC CGL and CHSL</b>: full syllabus and exam patterns, a 16-week plan, topic practice, real-timing mock tests, and a report of what you're good at and what to improve.</p>
          <p class="small">Sign in so your progress is saved to your account and available on any device.</p>
          ${cfg.google ? `<button class="google" data-a="google"><span class="g">G</span> Continue with Google</button><div class="or"><span>or use email</span></div>` : ''}
          <label class="block">Email <input type="email" id="li-email" autocomplete="email"></label>
          <label class="block">Password <input type="password" id="li-pass" autocomplete="current-password" placeholder="at least 6 characters"></label>
          <div class="row-wrap">
            <button class="primary" data-a="signin">Sign in</button>
            <button data-a="signup">Create account</button>
            <a href="#" data-a="reset" class="small">Forgot password?</a>
          </div>
          <p id="li-msg" class="small ${ok ? 'ok' : 'bad'}">${msg ? App.esc(msg) : ''}</p>
          <p class="muted small">Your progress is private: only you can see it.</p>
        </div>
      </div>`;
    const $ = s => main().querySelector(s);
    const say = (m, good) => { const p = $('#li-msg'); p.textContent = m; p.className = 'small ' + (good ? 'ok' : 'bad'); };
    const creds = () => [$('#li-email').value.trim(), $('#li-pass').value];
    const busy = on => main().querySelectorAll('button').forEach(b => { b.disabled = on; });
    const run = async fn => {
      busy(true); say('');
      try { await fn(); } catch (e) { console.warn(e); say(errMsg(e)); }
      finally { if ($('#li-msg')) busy(false); }
    };
    const check = r => { if (r.error) throw r.error; return r.data; };
    main().querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', e => {
      e.preventDefault();
      const a = b.dataset.a;
      if (a === 'google') run(async () => check(await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: APP_URL() } })));
      else if (a === 'signin') run(async () => { const [em, pw] = creds(); if (!em || !pw) throw new Error('Enter your email and password.'); check(await sb.auth.signInWithPassword({ email: em, password: pw })); });
      else if (a === 'signup') run(async () => {
        const [em, pw] = creds(); if (!em || !pw) throw new Error('Enter an email and a password to create your account.');
        const d = check(await sb.auth.signUp({ email: em, password: pw, options: { emailRedirectTo: APP_URL(), data: { full_name: em.split('@')[0] } } }));
        if (!d.session) {
          if (d.user && Array.isArray(d.user.identities) && !d.user.identities.length) throw new Error('An account with this email already exists. Sign in instead.');
          say('Account created. We sent a confirmation link to ' + em + '. Open it, then sign in here.', true);
        }
      });
      else if (a === 'reset') run(async () => {
        const [em] = creds(); if (!em) throw new Error('Type your email above first, then click "Forgot password?".');
        check(await sb.auth.resetPasswordForEmail(em, { redirectTo: APP_URL() }));
        say('Password reset email sent. Open the link in it (check spam).', true);
      });
    }));
    $('#li-pass').addEventListener('keydown', e => { if (e.key === 'Enter') $('[data-a=signin]').click(); });
  }

  // After clicking a password-reset link: choose a new password.
  function showNewPassword() {
    document.body.classList.add('signed-out');
    ready = false;
    main().innerHTML = `<div class="login"><div class="card">
      <h1>Set a new password</h1>
      <label class="block">New password <input type="password" id="np" autocomplete="new-password" placeholder="at least 6 characters"></label>
      <button class="primary" id="np-save">Save password</button>
      <p id="np-msg" class="small bad"></p></div></div>`;
    main().querySelector('#np-save').onclick = async () => {
      const { error } = await sb.auth.updateUser({ password: main().querySelector('#np').value });
      if (error) { main().querySelector('#np-msg').textContent = errMsg(error); return; }
      App.toast('Password changed.');
      recovering = false;
      const u = user; user = null; // reload the account normally
      history.replaceState(null, '', location.pathname + '#today');
      onUser(u);
    };
  }

  // ---------- start ----------
  async function start(boot) {
    bootFn = boot;
    if (!enabled) { boot(); return; }
    document.body.classList.add('signed-out');
    main().innerHTML = '<div class="card">⏳ Loading…</div>';
    try { if (!window.supabase) await loadScript(SDK); }
    catch (e) {
      main().innerHTML = '<div class="card bad">Could not load the sign-in service. Check your internet connection and reload the page.</div>';
      return;
    }
    sb = window.supabase.createClient(cfg.url, cfg.anonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
    Store.onSave(queue);
    // Supabase advises not to await its own calls inside this callback, so defer the work.
    sb.auth.onAuthStateChange((event, session) => {
      setTimeout(() => {
        if (event === 'PASSWORD_RECOVERY') { recovering = true; user = session && session.user; return showNewPassword(); }
        if (recovering && session) return;
        onUser(session ? session.user : null).catch(e => { console.error(e); showLogin(errMsg(e)); });
      }, 0);
    });
    // Errors returned in the URL by email links (e.g. an expired link)
    const h = new URLSearchParams(location.hash.slice(1));
    if (h.get('error_description')) { history.replaceState(null, '', location.pathname); setTimeout(() => { if (!user) showLogin(h.get('error_description').replace(/\+/g, ' ')); }, 300); }
    document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); else refresh(); });
    window.addEventListener('pagehide', () => flush());
    window.addEventListener('online', () => { if (pending) queue(); else refresh(); });
    window.addEventListener('offline', () => { if (pending) setStatus('offline'); });
  }

  return {
    enabled, start, flush,
    get user() { return user; },
    // True while sign-in is required but nobody is signed in: views must not render.
    blocked() { return enabled && !(user && ready); }
  };
})();
