// Question registry: static questions (data/q_*.js), passages, generators (js/generators.js),
// and the logic that draws questions for practice and mocks.
window.QB = (function () {
  const bank = [];          // static questions
  const byId = {};
  const passages = {};      // id -> { id, title, text }
  const gen = {};           // topicId -> () => question
  const perTopic = {};      // topicId -> count used for ids

  // ---------- utilities used by generators and views ----------
  const U = {
    rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); },
    pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; },
    shuffle(arr) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
      return a;
    },
    gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a; },
    lcm(a, b) { return a / U.gcd(a, b) * b; },
    num(n) {
      if (typeof n !== 'number') return String(n);
      if (Number.isInteger(n)) return String(n);
      return String(Math.round(n * 100) / 100);
    },
    // Build shuffled options: correct value + distractors, all distinct, `n` total.
    options(correct, distractors, n, fmt) {
      n = n || 5;
      fmt = fmt || U.num;
      const c = fmt(correct);
      const out = [c];
      const add = v => { const s = fmt(v); if (out.indexOf(s) < 0 && out.length < n) out.push(s); };
      distractors.forEach(add);
      let k = 1;
      while (out.length < n && k < 200) {
        if (typeof correct === 'number') { add(correct + k); add(correct - k); }
        k++;
      }
      const shuffled = U.shuffle(out);
      return { options: shuffled, answer: shuffled.indexOf(c) };
    }
  };

  // Options with these words have a fixed logical order and must not be shuffled.
  const FIXED = /^(only|both|either|neither|none|all of|all are|all the|cannot|can't|no error|data|x\s*[<>=≥≤]|i and|ii and|statement)/i;
  function shuffleable(options) { return !options.some(o => FIXED.test(String(o).trim())); }

  // rows: [topic, question, options[], answerIndex, explanation, level, passageId]
  function add(subject, rows) {
    rows.forEach(r => {
      const [topic, q, options, answer, explanation, level, passage] = r;
      perTopic[topic] = (perTopic[topic] || 0) + 1;
      const id = topic + '#' + perTopic[topic];
      const obj = { id, subject, topic, q, options, answer, explanation: explanation || '', level: level || 2, passage: passage || null };
      bank.push(obj);
      byId[id] = obj;
    });
  }

  function addPassage(id, title, text) { passages[id] = { id, title, text }; }

  function addCustom(list) {
    // User-entered questions (from Store.state.custom)
    list.forEach((c, i) => {
      const id = 'custom#' + (c.uid || i);
      if (byId[id]) return;
      const obj = { id, subject: c.subject, topic: c.topic, q: c.q, options: c.options, answer: c.answer, explanation: c.explanation || '', level: 2, passage: null, custom: true };
      bank.push(obj); byId[id] = obj;
    });
  }

  // Remove every user-entered question (used when a different account signs in).
  function clearCustom() {
    for (let i = bank.length - 1; i >= 0; i--) if (bank[i].custom) { delete byId[bank[i].id]; bank.splice(i, 1); }
  }

  function registerGen(topic, fn) { gen[topic] = fn; }

  function generate(topic) {
    const q = gen[topic]();
    q.topic = topic;
    q.subject = Syllabus.topic(topic).subject;
    q.generated = true;
    q.id = 'gen:' + topic + ':' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    q.level = q.level || 2;
    return q;
  }

  // Return a display copy of a static question, with options shuffled when safe.
  function present(q) {
    const copy = Object.assign({}, q);
    if (shuffleable(q.options)) {
      const idx = U.shuffle(q.options.map((_, i) => i));
      copy.options = idx.map(i => q.options[i]);
      copy.answer = idx.indexOf(q.answer);
    } else copy.options = q.options.slice();
    return copy;
  }

  function staticFor(topic) { return bank.filter(q => q.topic === topic); }
  function hasGen(topic) { return !!gen[topic]; }
  function countFor(topic) { return staticFor(topic).length; }

  // Draw `n` questions for one topic. Prefers unseen static questions, mixes in generated ones.
  function drawTopic(topic, n, exclude) {
    exclude = exclude || new Set();
    const seen = Store.state.seen;
    const pool = U.shuffle(staticFor(topic).filter(q => !exclude.has(q.id)))
      .sort((a, b) => (seen[a.id] || 0) - (seen[b.id] || 0));
    const out = [];
    const g = hasGen(topic);
    while (out.length < n) {
      const useGen = g && (pool.length === 0 || Math.random() < 0.6);
      if (useGen) { out.push(generate(topic)); continue; }
      if (!pool.length) break;
      const q = pool.shift();
      if (q.passage) {
        // keep passage sets together
        const sibs = bank.filter(x => x.passage === q.passage && !exclude.has(x.id));
        sibs.forEach(s => { if (out.length < n || s === q) { out.push(present(s)); exclude.add(s.id); } });
        for (let i = pool.length - 1; i >= 0; i--) if (pool[i].passage === q.passage) pool.splice(i, 1);
      } else { out.push(present(q)); exclude.add(q.id); }
    }
    return out;
  }

  // Draw questions across several topics with weights (topicId -> weight).
  // Passage sets stay together. Returns up to n questions.
  function drawMixed(topicWeights, n, exclude) {
    exclude = exclude || new Set();
    const out = [];
    const ids = Object.keys(topicWeights).filter(t => hasGen(t) || staticFor(t).some(q => !exclude.has(q.id)));
    let guard = 0;
    while (out.length < n && ids.length && guard++ < n * 20) {
      // weighted pick
      const total = ids.reduce((s, t) => s + topicWeights[t], 0);
      let r = Math.random() * total, t = ids[0];
      for (const id of ids) { r -= topicWeights[id]; if (r <= 0) { t = id; break; } }
      const remaining = n - out.length;
      const staticLeft = staticFor(t).filter(q => !exclude.has(q.id));
      const chunk = staticLeft.length && staticLeft.some(q => q.passage) ? Math.min(remaining, 5) : 1;
      const got = drawTopic(t, Math.min(chunk, remaining), exclude);
      if (!got.length) { ids.splice(ids.indexOf(t), 1); continue; }
      got.slice(0, remaining).forEach(q => out.push(q));
    }
    return out;
  }

  return { U, bank, byId, passages, gen, add, addPassage, addCustom, clearCustom, registerGen, generate, present, staticFor, hasGen, countFor, drawTopic, drawMixed, shuffleable };
})();
