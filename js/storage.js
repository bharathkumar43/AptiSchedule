// Everything the app remembers lives in one localStorage key (one per signed-in account).
// When cloud sync is on (js/auth.js), every save is also pushed to the user's account.
window.Store = (function () {
  const GUEST_KEY = window.APTI_STORE_KEY || 'aptischedule.v1';
  let KEY = GUEST_KEY;
  const listeners = [];
  // Spaced-repetition intervals (days) for the mistake notebook, by box number.
  const INTERVALS = [1, 3, 7, 14];

  function defaults() {
    return {
      version: 1,
      created: App.todayKey(),
      settings: {
        startDate: null,          // 'YYYY-MM-DD' — set on the Schedule tab
        hoursPerDay: 4.5,
        weeks: 16,
        weakAreas: ['quant', 'reasoning', 'english', 'ga']
      },
      topics: {},    // topicId -> { status: 0 not started | 1 learning | 2 done, weak: bool }
      stats: {},     // topicId -> { a: attempts, c: correct, t: seconds }
      daily: {},     // 'YYYY-MM-DD' -> { a, c }
      seen: {},      // static question id -> times seen
      mistakes: {},  // key -> { q, box, due, wrong, added }
      mocks: [],     // mock results (summaries)
      done: {},      // schedule checklist: 'YYYY-MM-DD|slotKey' -> true
      custom: [],    // user-added questions
      notes: ''      // free text: weak areas in the user's own words
    };
  }

  function merge(s) {
    const d = defaults();
    if (!s || typeof s !== 'object') return d;
    Object.keys(d).forEach(k => { if (s[k] === undefined) s[k] = d[k]; });
    s.settings = Object.assign(d.settings, s.settings || {});
    return s;
  }

  function read(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? merge(JSON.parse(raw)) : null;
    } catch (e) {
      console.warn('Could not read saved data, starting fresh', e);
      return null;
    }
  }
  function load() { return read(KEY) || defaults(); }

  let state = load();

  function writeLocal() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); }
    catch (e) { App.toast('Could not save progress: ' + e.message); }
  }

  function save() {
    state.updatedAt = Date.now();
    writeLocal();
    listeners.forEach(f => { try { f(state); } catch (e) { console.error(e); } });
  }

  // How much progress a saved state holds (to describe it to the user).
  function size(s) { return s ? { qs: Object.keys(s.stats).reduce((a, k) => a + s.stats[k].a, 0), mocks: s.mocks.length, weak: Object.keys(s.topics).filter(k => s.topics[k].weak).length } : { qs: 0, mocks: 0, weak: 0 }; }
  const isEmpty = s => { const z = size(s); return !s || (!z.qs && !z.mocks && !z.weak && !s.custom.length && !Object.keys(s.done).length && !s.notes); };

  function dueKey(days) { return App.todayKey(App.addDays(new Date(), days)); }

  function snapshot(q) {
    return { id: q.id, subject: q.subject, topic: q.topic, q: q.q, options: q.options.slice(), answer: q.answer, explanation: q.explanation || '', passage: q.passage || null };
  }

  return {
    get state() { return state; },
    save,
    onSave(f) { listeners.push(f); },
    size, isEmpty, merge,

    // Switch to a signed-in account. `remote` is the state stored in the cloud (or null).
    // Keeps whichever copy (this device or cloud) was saved most recently.
    useAccount(uid, remote) {
      KEY = 'aptischedule.u.' + uid;
      const local = read(KEY);
      remote = remote ? merge(remote) : null;
      if (remote && local) state = (local.updatedAt || 0) > (remote.updatedAt || 0) ? local : remote;
      else state = remote || local || defaults();
      writeLocal();
      return { newerHere: !!(local && (!remote || (local.updatedAt || 0) > (remote.updatedAt || 0))) };
    },
    // Replace state with a newer copy from the cloud (no re-upload).
    replace(s) { state = merge(s); writeLocal(); },
    // Progress saved in this browser before signing in (guest mode).
    guestState() { return KEY === GUEST_KEY ? null : read(GUEST_KEY); },
    clearGuest() { localStorage.removeItem(GUEST_KEY); },
    signOutLocal(removeCopy) {
      if (removeCopy && KEY !== GUEST_KEY) localStorage.removeItem(KEY);
      KEY = GUEST_KEY; state = load();
    },

    reset() { state = defaults(); save(); },

    exportJSON() { return JSON.stringify(state); },
    importJSON(txt) {
      const s = JSON.parse(txt);
      if (!s || s.version !== 1 || !s.settings) throw new Error('This file is not an AptiSchedule backup.');
      state = merge(s);
      save();
    },

    topic(id) { return state.topics[id] || { status: 0, weak: false }; },
    setTopic(id, patch) {
      state.topics[id] = Object.assign({ status: 0, weak: false }, state.topics[id], patch);
      save();
    },

    // Record one answered question (practice or mock).
    record(q, correct, secs, opts) {
      opts = opts || {};
      const st = state.stats[q.topic] || (state.stats[q.topic] = { a: 0, c: 0, t: 0 });
      st.a++; if (correct) st.c++; st.t += Math.round(secs || 0);
      const day = App.todayKey();
      const d = state.daily[day] || (state.daily[day] = { a: 0, c: 0 });
      d.a++; if (correct) d.c++;
      if (q.id && !q.generated) state.seen[q.id] = (state.seen[q.id] || 0) + 1;

      const key = q.id;
      const m = state.mistakes[key];
      if (!correct) {
        if (m) { m.box = 0; m.due = dueKey(INTERVALS[0]); m.wrong++; }
        else state.mistakes[key] = { q: snapshot(q), box: 0, due: dueKey(INTERVALS[0]), wrong: 1, added: day };
      } else if (m) {
        m.box++;
        if (m.box >= INTERVALS.length) delete state.mistakes[key]; // learned
        else m.due = dueKey(INTERVALS[m.box]);
      }
      if (!opts.deferSave) save();
    },

    dueMistakes() {
      const today = App.todayKey();
      return Object.keys(state.mistakes).map(k => state.mistakes[k]).filter(m => m.due <= today);
    },

    addMock(result) { state.mocks.push(result); save(); },

    toggleDone(key) {
      if (state.done[key]) delete state.done[key]; else state.done[key] = true;
      save();
      return !!state.done[key];
    }
  };
})();
