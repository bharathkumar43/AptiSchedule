// Data-integrity and generator checks. Used by tests.html (browser) and tests/run-node.js (Node).
window.runChecks = function (log) {
  const results = [];
  const pass = (name, detail) => { results.push({ ok: true, name, detail }); log && log(true, name, detail); };
  const fail = (name, detail) => { results.push({ ok: false, name, detail }); log && log(false, name, detail); };
  const warn = (name, detail) => { results.push({ ok: true, warn: true, name, detail }); log && log('warn', name, detail); };

  // 1. Static questions
  let bad = [];
  QB.bank.forEach(q => {
    const t = Syllabus.topic(q.topic);
    if (!t) bad.push(q.id + ': unknown topic');
    else if (t.subject !== q.subject) bad.push(q.id + `: subject ${q.subject} ≠ topic subject ${t.subject}`);
    if (!Array.isArray(q.options) || q.options.length < 2) bad.push(q.id + ': fewer than 2 options');
    if (!(q.answer >= 0 && q.answer < q.options.length)) bad.push(q.id + ': answer index out of range');
    if (new Set(q.options.map(String)).size !== q.options.length) bad.push(q.id + ': duplicate options');
    if (q.passage && !QB.passages[q.passage]) bad.push(q.id + ': missing passage ' + q.passage);
    if (!q.q || !String(q.q).trim()) bad.push(q.id + ': empty question');
  });
  bad.length ? fail('Static questions valid', bad.join('\n')) : pass('Static questions valid', QB.bank.length + ' questions checked');

  // 2. Coverage
  const empty = Syllabus.allTopics().filter(t => !QB.hasGen(t.id) && !QB.countFor(t.id)).map(t => t.id);
  empty.length ? warn('Topics with no questions', empty.join(', ') + ' (practise these from PYQs / add your own)') : pass('Every topic has questions');
  const counts = {};
  QB.bank.forEach(q => { counts[q.subject] = (counts[q.subject] || 0) + 1; });
  pass('Question counts by subject', Object.keys(counts).map(k => k + ': ' + counts[k]).join(', ') + ' · generators: ' + Object.keys(QB.gen).length + ' topics');

  // 3. Generators
  const num = s => parseFloat(String(s).replace(/[₹,]/g, ''));
  Object.keys(QB.gen).forEach(topic => {
    const errs = [];
    for (let k = 0; k < 1000 && errs.length < 5; k++) {
      let q;
      try { q = QB.generate(topic); } catch (e) { errs.push('threw: ' + e.message); continue; }
      if (!q.options || q.options.length < 4) errs.push('too few options: ' + JSON.stringify(q.options) + ' for ' + q.q);
      if (new Set(q.options).size !== q.options.length) errs.push('duplicate options: ' + JSON.stringify(q.options));
      if (!(q.answer >= 0 && q.answer < q.options.length)) errs.push('bad answer index in: ' + q.q);
      if (q.options.some(o => /NaN|undefined|Infinity|null/.test(String(o)))) errs.push('bad option text: ' + JSON.stringify(q.options));
      const c = q.check;
      if (c && c.expr) {
        const exact = Function('"use strict"; return (' + c.expr + ')')();
        if (c.approx) {
          const vals = q.options.map(num);
          const best = vals.reduce((bi, v, i) => Math.abs(v - exact) < Math.abs(vals[bi] - exact) ? i : bi, 0);
          if (best !== q.answer) errs.push(`approx: exact ${exact} closest to "${q.options[best]}" but answer "${q.options[q.answer]}" · ${q.q}`);
        } else if (Math.abs(num(q.options[q.answer]) - exact) > 0.011) errs.push(`expr ${c.expr} = ${exact} but answer "${q.options[q.answer]}" · ${q.q}`);
      }
      if (c && c.quad) {
        const roots = co => { const [a, b, cc] = co, d = Math.sqrt(b * b - 4 * a * cc); return [(-b + d) / (2 * a), (-b - d) / (2 * a)]; };
        const X = roots(c.quad[0]), Y = roots(c.quad[1]);
        const pairs = []; X.forEach(x => Y.forEach(y => pairs.push(Math.abs(x - y) < 1e-9 ? 0 : Math.sign(x - y))));
        let rel;
        if (pairs.every(p => p > 0)) rel = 0;
        else if (pairs.every(p => p < 0)) rel = 1;
        else if (pairs.every(p => p === 0)) rel = 4;
        else if (pairs.every(p => p >= 0)) rel = 2;
        else if (pairs.every(p => p <= 0)) rel = 3;
        else rel = 4;
        if (rel !== q.answer) errs.push(`quadratic: expected option ${rel}, got ${q.answer} · ${q.q}`);
      }
      if (c && c.ineq) {
        // brute force: every assignment of values 0..n-1 satisfying the chain.
        // n distinct levels are enough to realise every possible ordering of n letters, so this is exact.
        const { letters, ops, c1, c2 } = c.ineq, n = letters.length;
        const cmp = (a, op, b) => op === '>' ? a > b : op === '<' ? a < b : op === '≥' ? a >= b : op === '≤' ? a <= b : a === b;
        let always1 = true, always2 = true, either = true, any = false;
        const vals = new Array(n).fill(0);
        const total = Math.pow(n, n);
        for (let m = 0; m < total; m++) {
          let x = m; for (let i = 0; i < n; i++) { vals[i] = x % n; x = Math.floor(x / n); }
          let ok = true; for (let i = 0; i < n - 1; i++) if (!cmp(vals[i], ops[i], vals[i + 1])) { ok = false; break; }
          if (!ok) continue;
          any = true;
          const t1 = cmp(vals[c1[0]], c1[2], vals[c1[1]]), t2 = cmp(vals[c2[0]], c2[2], vals[c2[1]]);
          if (!t1) always1 = false; if (!t2) always2 = false; if (!t1 && !t2) either = false;
        }
        const sameUnordered = (c1[0] === c2[0] && c1[1] === c2[1]) || (c1[0] === c2[1] && c1[1] === c2[0]);
        let exp = always1 && always2 ? 4 : always1 ? 0 : always2 ? 1 : (either && sameUnordered ? 2 : 3);
        if (any && exp !== q.answer) errs.push(`inequality: expected ${exp}, got ${q.answer} · ${q.q.replace(/\n/g, ' | ')}`);
      }
    }
    errs.length ? fail('Generator ' + topic, errs.join('\n')) : pass('Generator ' + topic, '1000 runs OK');
  });

  // 4. Mock presets can be built with full question counts
  const shortMocks = [];
  let built = 0;
  EXAMS.forEach(e => e.stages.forEach((st, si) => {
    if (!st.mockable) return;
    // Full mock: exact question count, and total time equals the real exam duration
    const t = Mock.buildTest(e.id, si, 'full');
    built++;
    t.sections.forEach(s => { if (s.questions.length !== s.n) shortMocks.push(`${e.short} ${st.name} full · ${s.name}: ${s.questions.length}/${s.n}`); });
    const tot = t.groups.reduce((a, g) => a + g.time, 0);
    if (tot !== st.duration * 60) shortMocks.push(`${e.short} ${st.name}: mock time ${tot / 60} min ≠ exam ${st.duration} min`);
    if (t.sections.reduce((a, s) => a + s.n, 0) !== Exams.totals(st).q) shortMocks.push(`${e.short} ${st.name}: question total differs from exam`);
    // Sectional mocks: one per real timing group, using that group's real time
    const groups = Mock.stageGroups(st);
    if (st.sectional) groups.forEach((g, k) => {
      const s = Mock.buildTest(e.id, si, 'sectional', k);
      built++;
      s.sections.forEach(x => { if (x.questions.length !== x.n) shortMocks.push(`${e.short} ${st.name} sectional ${k}: ${x.questions.length}/${x.n}`); });
      if (s.groups.length !== 1 || s.groups[0].time !== g.time) shortMocks.push(`${e.short} ${st.name} sectional ${k}: time ${s.groups[0].time} ≠ ${g.time}`);
    });
  }));
  shortMocks.length ? fail('Mock presets draw enough questions', shortMocks.join('\n')) : pass('Mock presets draw enough questions', built + ' presets built');

  // 5. Schedule: length, structure, and weak topics get extra slots
  const plan = Schedule.build();
  const studyDays = plan.days.filter(d => d.type === 'study');
  const okLen = plan.days.length === plan.weeks * 7 && studyDays.every(d => d.slots.length >= 3);
  okLen ? pass('Schedule builds', plan.days.length + ' days, ' + studyDays.length + ' study days') : fail('Schedule builds', 'unexpected structure');
  const probe = 'q_profit_loss';
  const countIn = p => p.days.filter(d => d.phase < 3 && d.slots.some(s => s.topic === probe)).length;
  const prevWeak = Store.topic(probe).weak;
  Store.state.topics[probe] = Object.assign({}, Store.topic(probe), { weak: false });
  const before = countIn(Schedule.build());
  Store.state.topics[probe] = Object.assign({}, Store.topic(probe), { weak: true });
  const after = countIn(Schedule.build());
  Store.state.topics[probe] = Object.assign({}, Store.topic(probe), { weak: prevWeak });
  after > before ? pass('Weak topic gets extra schedule days', `${probe}: ${before} → ${after} days when marked weak`) : fail('Weak topic gets extra schedule days', `${before} → ${after}`);

  return results;
};
