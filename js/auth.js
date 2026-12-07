// Sign-in (Google or email/password) and cloud sync of progress, using Firebase.
// Active only when js/firebase-config.js has a config AND the page is served over http(s).
// Otherwise the app runs exactly as before, saving progress in this browser only.
//
// Data model: Firestore document users/{uid} = { state: JSON string, updatedAt, email, name, savedAt }.
// Security rules (firestore.rules) let each user read and write only their own document.
window.Auth = (function () {
  const cfg = window.APTI_FIREBASE;
  const onWeb = /^https?:$/.test(location.protocol);
  const enabled = !!(cfg && cfg.apiKey && onWeb);
  const SDK_VER = '10.12.2';
  const SDK = ['app', 'auth', 'firestore'].map(n => `https://www.gstatic.com/firebasejs/${SDK_VER}/firebase-${n}-compat.js`);
  const SAVE_DELAY = 4000; // batch saves: keeps Firestore writes well inside the free daily quota
  const MAX_DOC = 950000; // Firestore documents are limited to 1 MiB

  let user = null, docRef = null, timer = null, pending = false, status = '', booted = false, bootFn = null, ready = false;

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

  function renderAccount() {
    const el = acct(); if (!el) return;
    if (!enabled) { el.innerHTML = ''; return; }
    if (!user) { el.innerHTML = ''; return; }
    const name = user.displayName || (user.email || '').split('@')[0] || 'Account';
    el.innerHTML = `<span id="sync-status" class="sync"></span>
      <span class="who" title="${App.esc(user.email || '')}">👤 ${App.esc(name)}</span>
      <button class="small" id="signout">Sign out</button>`;
    el.querySelector('#signout').onclick = signOut;
    setStatus(status || 'saved');
  }

  // ---------- saving ----------
  function queue() {
    if (!docRef) return;
    pending = true;
    setStatus(navigator.onLine ? 'saving' : 'offline');
    clearTimeout(timer);
    timer = setTimeout(flush, SAVE_DELAY);
  }

  function flush() {
    clearTimeout(timer);
    if (!docRef || !pending) return Promise.resolve();
    pending = false;
    const s = Store.state, json = JSON.stringify(s);
    if (json.length > MAX_DOC) {
      setStatus('error', 'Your saved data is too large to sync.');
      App.toast('Your progress is too large to sync. Delete some of your own questions, or export a backup.');
      return Promise.resolve();
    }
    const ref = docRef;
    return ref.set({
      state: json,
      updatedAt: s.updatedAt || Date.now(),
      email: user && user.email || '',
      name: user && user.displayName || '',
      savedAt: firebase.firestore.FieldValue.serverTimestamp()
    }).then(() => { if (ref === docRef && !pending) setStatus('saved'); })
      .catch(e => { console.error(e); if (ref === docRef) { pending = true; setStatus('error', e.message); } });
  }

  // Pull a newer copy saved from another device (e.g. phone → laptop).
  function refresh() {
    if (!docRef || pending || App.guard) return;
    docRef.get().then(snap => {
      if (!snap.exists || !snap.data().state || pending || App.guard) return;
      const remote = JSON.parse(snap.data().state);
      if ((remote.updatedAt || 0) > (Store.state.updatedAt || 0)) {
        Store.replace(remote);
        QB.clearCustom(); QB.addCustom(Store.state.custom);
        App.render();
        App.toast('Updated with progress from your other device.');
      }
    }).catch(() => {});
  }

  // ---------- account switching ----------
  async function onUser(u) {
    if (!u) {
      const clean = !pending;
      user = null; docRef = null; ready = false; pending = false; clearTimeout(timer);
      Store.signOutLocal(clean); // remove this account's copy from a shared computer once it is synced
      QB.clearCustom();
      renderAccount();
      showLogin();
      return;
    }
    user = u; ready = false;
    docRef = firebase.firestore().collection('users').doc(u.uid);
    document.body.classList.remove('signed-out');
    renderAccount(); setStatus('loading');
    main().innerHTML = '<div class="card">⏳ Loading your progress…</div>';

    let remote = null, reached = true;
    try {
      const snap = await docRef.get();
      if (snap.exists && snap.data().state) remote = JSON.parse(snap.data().state);
    } catch (e) {
      reached = false;
      console.warn(e);
      App.toast('Could not reach the cloud. Using progress saved on this device.');
    }
    const r = Store.useAccount(u.uid, remote);

    // Progress made before signing in (guest mode in this browser): offer to move it into an empty account.
    const guest = Store.guestState();
    if (guest && !Store.isEmpty(guest) && Store.isEmpty(Store.state)) {
      const z = Store.size(guest);
      if (confirm(`This browser has progress saved before you signed in (${z.qs} questions practised, ${z.mocks} mocks, ${z.weak} weak topics).\n\nCopy it into your account?`)) {
        Store.replace(guest); Store.clearGuest(); Store.save();
      }
    } else if (r.newerHere && reached) queue();

    QB.clearCustom(); QB.addCustom(Store.state.custom);
    setStatus(reached ? (pending ? 'saving' : 'saved') : 'offline');
    ready = true;
    if (!booted) { booted = true; bootFn(); } else App.render();
  }

  async function signOut() {
    if (App.guard && !confirm('A test is running. Sign out anyway? The test will be lost.')) return;
    App.guard = null;
    setStatus('saving');
    try { await flush(); } catch (e) { /* the local copy is kept */ }
    if (pending && !confirm('Your latest progress has not reached the cloud yet. It stays saved on this device. Sign out anyway?')) { setStatus('error'); return; }
    await firebase.auth().signOut();
    location.hash = '#today';
  }

  // ---------- login screen ----------
  const ERR = {
    'auth/invalid-email': 'That email address is not valid.',
    'auth/missing-password': 'Enter your password.',
    'auth/weak-password': 'Use a password of at least 6 characters.',
    'auth/email-already-in-use': 'An account with this email already exists. Sign in instead.',
    'auth/invalid-credential': 'Wrong email or password.',
    'auth/invalid-login-credentials': 'Wrong email or password.',
    'auth/wrong-password': 'Wrong email or password.',
    'auth/user-not-found': 'No account with this email. Create one first.',
    'auth/too-many-requests': 'Too many attempts. Wait a few minutes and try again.',
    'auth/network-request-failed': 'No internet connection.',
    'auth/popup-closed-by-user': 'The Google sign-in window was closed.',
    'auth/unauthorized-domain': 'This website is not yet allowed in Firebase (Authentication → Settings → Authorized domains).',
    'auth/operation-not-allowed': 'This sign-in method is not turned on in Firebase (Authentication → Sign-in method).'
  };
  const errMsg = e => ERR[e && e.code] || (e && e.message) || 'Something went wrong.';

  function showLogin(msg) {
    document.body.classList.add('signed-out');
    document.title = 'Sign in · AptiSchedule';
    main().innerHTML = `
      <div class="login">
        <div class="card">
          <h1>Welcome to AptiSchedule</h1>
          <p class="muted">Free prep for <b>IBPS RRB, IBPS PO/Clerk, SBI PO/Clerk, SSC CGL and CHSL</b>: full syllabus and exam patterns, a 16-week plan, topic practice, real-timing mock tests, and a report of what you're good at and what to improve.</p>
          <p class="small">Sign in so your progress is saved to your account and available on any device.</p>
          <button class="google" data-a="google"><span class="g">G</span> Continue with Google</button>
          <div class="or"><span>or use email</span></div>
          <label class="block">Email <input type="email" id="li-email" autocomplete="email"></label>
          <label class="block">Password <input type="password" id="li-pass" autocomplete="current-password" placeholder="at least 6 characters"></label>
          <div class="row-wrap">
            <button class="primary" data-a="signin">Sign in</button>
            <button data-a="signup">Create account</button>
            <a href="#" data-a="reset" class="small">Forgot password?</a>
          </div>
          <p id="li-msg" class="small ${msg ? 'bad' : ''}">${msg ? App.esc(msg) : ''}</p>
          <p class="muted small">Your progress is private: only you can see it.</p>
        </div>
      </div>`;
    const $ = s => main().querySelector(s);
    const say = (m, ok) => { const p = $('#li-msg'); p.textContent = m; p.className = 'small ' + (ok ? 'ok' : 'bad'); };
    const creds = () => [$('#li-email').value.trim(), $('#li-pass').value];
    const busy = on => main().querySelectorAll('button').forEach(b => { b.disabled = on; });
    const run = p => { busy(true); say(''); return p.catch(e => { console.warn(e); say(errMsg(e)); }).finally(() => busy(false)); };
    const auth = firebase.auth();
    main().querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', e => {
      e.preventDefault();
      const a = b.dataset.a;
      if (a === 'google') {
        const p = new firebase.auth.GoogleAuthProvider();
        run(auth.signInWithPopup(p).catch(err => {
          if (err.code === 'auth/popup-blocked' || err.code === 'auth/operation-not-supported-in-this-environment') return auth.signInWithRedirect(p);
          throw err;
        }));
      } else if (a === 'signin') {
        const [em, pw] = creds(); run(auth.signInWithEmailAndPassword(em, pw));
      } else if (a === 'signup') {
        const [em, pw] = creds();
        run(auth.createUserWithEmailAndPassword(em, pw).then(c => c.user.updateProfile({ displayName: em.split('@')[0] }).then(() => renderAccount())));
      } else if (a === 'reset') {
        const [em] = creds();
        if (!em) return say('Type your email above first, then click "Forgot password?".');
        run(auth.sendPasswordResetEmail(em).then(() => say('Password reset email sent. Check your inbox (and spam).', true)));
      }
    }));
    $('#li-pass').addEventListener('keydown', e => { if (e.key === 'Enter') $('[data-a=signin]').click(); });
  }

  // ---------- start ----------
  async function start(boot) {
    bootFn = boot;
    if (!enabled) { boot(); return; }
    document.body.classList.add('signed-out');
    main().innerHTML = '<div class="card">⏳ Loading…</div>';
    try { if (!window.firebase) for (const s of SDK) await loadScript(s); }
    catch (e) {
      main().innerHTML = '<div class="card bad">Could not load the sign-in service. Check your internet connection and reload the page.</div>';
      return;
    }
    firebase.initializeApp(cfg);
    try { firebase.firestore().enablePersistence({ synchronizeTabs: true }).catch(() => {}); } catch (e) { /* optional */ }
    Store.onSave(queue);
    firebase.auth().onAuthStateChanged(u => { onUser(u).catch(e => { console.error(e); showLogin(errMsg(e)); }); });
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
