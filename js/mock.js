// Mock tests: exam-pattern presets, sectional timers, question palette, negative marking, analysis.
window.Mock = (function () {
  let T = null;     // running test state
  let R = null;     // last result (with full review)
  let ticker = null;

  // ---------- building a test ----------
  function splitCounts(pool, n) {
    const keys = Object.keys(pool), tot = keys.reduce((s, k) => s + pool[k], 0);
    const raw = keys.map(k => ({ k, v: n * pool[k] / tot }));
    const out = {}; let used = 0;
    raw.forEach(r => { out[r.k] = Math.floor(r.v); used += out[r.k]; });
    raw.sort((a, b) => (b.v % 1) - (a.v % 1));
    for (let i = 0; used < n; i++) { out[raw[i % raw.length].k]++; used++; }
    return out;
  }

  function drawSection(pool, n, track, exclude) {
    const counts = splitCounts(pool, n);
    let qs = [];
    Object.keys(counts).forEach(sub => {
      const need = counts[sub];
      if (!need) return;
      const w = {}; Syllabus.topicsFor(sub, track).forEach(t => { w[t.id] = t.weight; });
      let got = QB.drawMixed(w, need, exclude);
      if (got.length < need) {
        const w2 = {}; Syllabus.topicsFor(sub).forEach(t => { w2[t.id] = t.weight; });
        got = got.concat(QB.drawMixed(w2, need - got.length, exclude));
      }
      qs = qs.concat(got.slice(0, need));
    });
    return qs;
  }

  // Timing units exactly as in the real exam: one per sectionally-timed section (or SSC section
  // group that shares a timer), or a single composite timer for the whole paper.
  function stageGroups(st) {
    if (!st.sectional) return [{ name: 'All sections', secs: st.sections.map((_, i) => i), time: st.duration * 60 }];
    const groups = [];
    st.sections.forEach((s, i) => {
      const g = s.group || s.name, last = groups[groups.length - 1];
      if (last && last.name === g) last.secs.push(i);
      else groups.push({ name: g, secs: [i], time: (s.group ? s.groupTime : s.time) * 60 });
    });
    return groups;
  }

  // mode: 'full' = whole paper with the real exam timing;
  // 'sectional' = one real timing unit (only for exams that time sections separately), same time as in the exam.
  function buildTest(examId, stageIdx, mode, groupIdx) {
    const exam = Exams.get(examId), st = exam && exam.stages[stageIdx];
    if (!st || !st.mockable) return null;
    const allGroups = stageGroups(st);
    if (mode === 'sectional' && (!st.sectional || !allGroups[groupIdx || 0])) mode = 'full';
    const useGroups = mode === 'sectional' ? [allGroups[groupIdx || 0]] : allGroups;
    const secIdx = [].concat.apply([], useGroups.map(g => g.secs));
    const exclude = new Set();
    const sections = secIdx.map(i => {
      const s = st.sections[i];
      const g = useGroups.find(x => x.secs.indexOf(i) >= 0);
      const groupQ = g.secs.reduce((a, k) => a + st.sections[k].q, 0);
      return { name: s.name, perQ: s.marks / s.q, n: s.q, qualifying: !!s.qualifying, pace: Math.round(g.time / groupQ), questions: drawSection(s.pool, s.q, exam.track, exclude) };
    });
    const groups = useGroups.map(g => ({ name: g.name, secs: g.secs.map(i => secIdx.indexOf(i)), time: g.time }));
    const label = mode === 'sectional' ? 'Sectional: ' + useGroups[0].name : 'Full mock';
    return { title: `${exam.short} ${st.name} · ${label}`, examId, stage: st.name, mode, negFrac: st.negFrac, locked: st.sectional && groups.length > 1, sections, groups, totalTime: groups.reduce((a, g) => a + g.time, 0) };
  }

  function buildCustom(opts) {
    let questions;
    if (opts.weakOnly) {
      const w = {}; Analytics.weakTopics().forEach(t => { w[t.id] = 1; });
      questions = QB.drawMixed(w, opts.n, new Set());
    } else {
      const pool = {}; opts.subjects.forEach(s => { pool[s] = 1; });
      questions = drawSection(pool, opts.n, null, new Set());
    }
    return { title: 'Custom test', examId: 'custom', stage: 'Custom', mode: 'custom', negFrac: opts.neg ? 0.25 : 0, locked: false,
      sections: [{ name: opts.weakOnly ? 'Weak topics' : opts.subjects.map(s => Syllabus.subject(s).name.split(' ')[0]).join(' + '), perQ: 1, n: questions.length, questions }],
      groups: [{ name: 'All', secs: [0], time: Math.max(60, opts.minutes * 60) }] };
  }

  // ---------- running ----------
  function start(test) {
    T = { test, g: 0, s: test.groups[0].secs[0], i: 0, resp: {}, shownAt: Date.now(), startedAt: Date.now() };
    T.deadline = Date.now() + test.groups[0].time * 1000;
    visit();
    App.guard = () => confirm('Leave this test? Your answers will be lost.');
    clearInterval(ticker);
    ticker = setInterval(tick, 1000);
    history.replaceState(null, '', '#mock/run');
  }

  const key = (s, i) => s + ':' + i;
  function cur() { return T.test.sections[T.s].questions[T.i]; }
  function r(s, i) { const k = key(s, i); return T.resp[k] || (T.resp[k] = { choice: null, marked: false, visited: false, secs: 0 }); }
  function visit() { r(T.s, T.i).visited = true; T.shownAt = Date.now(); }
  function leave() { r(T.s, T.i).secs += (Date.now() - T.shownAt) / 1000; }

  function moveTo(s, i) { leave(); T.s = s; T.i = i; visit(); App.render(); }

  function nextQ() {
    const g = T.test.groups[T.g], sec = T.test.sections[T.s];
    if (T.i + 1 < sec.questions.length) return moveTo(T.s, T.i + 1);
    const pos = g.secs.indexOf(T.s);
    if (pos + 1 < g.secs.length) return moveTo(g.secs[pos + 1], 0);
    moveTo(g.secs[0], 0); // wrap within group
  }

  function nextGroup(auto) {
    leave();
    if (T.g + 1 < T.test.groups.length) {
      T.g++;
      const g = T.test.groups[T.g];
      T.s = g.secs[0]; T.i = 0; T.deadline = Date.now() + g.time * 1000;
      visit();
      if (auto) App.toast('Time up for that section. Moving to: ' + g.name);
      App.render();
    } else finish(auto);
  }

  function tick() {
    if (!T) { clearInterval(ticker); return; }
    const left = (T.deadline - Date.now()) / 1000;
    const el = document.getElementById('mock-timer');
    if (el) { el.textContent = App.mmss(left); el.className = left < 60 ? 'timer low' : 'timer'; }
    if (left <= 0) {
      if (T.test.locked || T.g + 1 < T.test.groups.length) nextGroup(true);
      else finish(true);
    }
  }

  function status(s, i) {
    const x = T.resp[key(s, i)];
    if (!x || !x.visited) return 'nv';
    if (x.choice !== null && x.marked) return 'am';
    if (x.marked) return 'mk';
    if (x.choice !== null) return 'an';
    return 'na';
  }

  function renderRun(el) {
    if (!T) { App.go('#mock'); return; }
    const test = T.test, g = test.groups[T.g], sec = test.sections[T.s], q = cur();
    const resp = r(T.s, T.i);
    const p = q && q.passage ? QB.passages[q.passage] : null;
    const tabs = (test.locked ? g.secs : test.groups.reduce((a, x) => a.concat(x.secs), []));
    let qNo = 0; for (let k = 0; k < T.s; k++) qNo += test.sections[k].questions.length;
    const counts = { an: 0, na: 0, nv: 0, mk: 0, am: 0 };
    sec.questions.forEach((_, i) => counts[status(T.s, i)]++);
    el.innerHTML = `
      <div class="exam-bar">
        <b>${App.esc(test.title)}</b>
        <span>${test.groups.length > 1 ? App.esc(g.name) + ' · ' : ''}Time left <span id="mock-timer" class="timer">${App.mmss((T.deadline - Date.now()) / 1000)}</span></span>
      </div>
      <div class="sec-tabs">${tabs.map(si => `<button class="${si === T.s ? 'active' : ''}" data-act="sec" data-s="${si}">${App.esc(test.sections[si].name)}</button>`).join('')}</div>
      <div class="exam-wrap">
        <div class="exam-main">
          ${!q ? '<div class="card">This section has no questions in the bank yet.</div>' : `
          ${p ? `<div class="card passage scroll"><b>${App.esc(p.title)}</b><div>${App.fmt(p.text)}</div></div>` : ''}
          <div class="card qcard">
            <div class="row-between"><b>Question ${qNo + T.i + 1}</b><span class="muted small">+${App.round2(sec.perQ)} / −${App.round2(sec.perQ * test.negFrac)}</span></div>
            <div class="qtext">${App.fmt(q.q)}</div>
            <div class="opts">${q.options.map((o, i) => `<label class="opt radio ${resp.choice === i ? 'sel' : ''}"><input type="radio" name="opt" data-act="choose" data-i="${i}" ${resp.choice === i ? 'checked' : ''}> ${App.fmt(o)}</label>`).join('')}</div>
          </div>
          <div class="exam-actions">
            <button data-act="markNext">Mark for review & next</button>
            <button data-act="clear">Clear response</button>
            <button class="primary" data-act="saveNext">Save & next</button>
          </div>`}
        </div>
        <aside class="palette card">
          <div class="legend small">
            <span><i class="p an"></i>${counts.an} answered</span><span><i class="p na"></i>${counts.na} not answered</span>
            <span><i class="p nv"></i>${counts.nv} not visited</span><span><i class="p mk"></i>${counts.mk} marked</span><span><i class="p am"></i>${counts.am} answered & marked</span>
          </div>
          <div class="small"><b>${App.esc(sec.name)}</b></div>
          <div class="pgrid">${sec.questions.map((_, i) => `<button class="p ${status(T.s, i)} ${i === T.i ? 'cur' : ''}" data-act="jump" data-i="${i}">${qNo + i + 1}</button>`).join('')}</div>
          ${test.locked && T.g + 1 < test.groups.length ? `<button data-act="nextGroup">Submit section → next</button>` : ''}
          <button class="danger" data-act="submit">Submit test</button>
        </aside>
      </div>`;
    App.bind(el, {
      sec: b => moveTo(parseInt(b.dataset.s, 10), 0),
      jump: b => moveTo(T.s, parseInt(b.dataset.i, 10)),
      choose: b => { r(T.s, T.i).choice = parseInt(b.dataset.i, 10); App.render(); },
      clear: () => { const x = r(T.s, T.i); x.choice = null; App.render(); },
      markNext: () => { r(T.s, T.i).marked = true; nextQ(); },
      saveNext: () => { r(T.s, T.i).marked = false; nextQ(); },
      nextGroup: () => { if (confirm('Submit this section? You cannot come back to it.')) nextGroup(false); },
      submit: () => {
        let answered = 0, total = 0;
        test.sections.forEach((s, si) => s.questions.forEach((_, i) => { total++; const x = T.resp[key(si, i)]; if (x && x.choice !== null) answered++; }));
        if (confirm(`Submit the test? You have answered ${answered} of ${total} questions.`)) finish(false);
      }
    });
  }

  // ---------- results ----------
  function finish(auto) {
    if (!T) return;
    leave();
    clearInterval(ticker);
    const test = T.test;
    const items = []; // for the performance report
    let score = 0, max = 0, correctAll = 0, attemptedAll = 0;
    const secRes = test.sections.map((sec, si) => {
      let c = 0, w = 0, time = 0;
      sec.questions.forEach((q, i) => {
        const x = T.resp[key(si, i)] || { choice: null, secs: 0 };
        time += x.secs;
        const attempted = x.choice !== null, ok = attempted && x.choice === q.answer;
        items.push({ topic: q.topic, attempted, correct: ok, secs: x.secs, target: sec.pace });
        if (!attempted) return;
        if (ok) c++; else w++;
        Store.record(q, ok, x.secs, { deferSave: true });
      });
      const sScore = c * sec.perQ - w * sec.perQ * test.negFrac, sMax = sec.questions.length * sec.perQ;
      if (!sec.qualifying) { score += sScore; max += sMax; }
      correctAll += c; attemptedAll += c + w;
      return { name: sec.name, q: sec.questions.length, attempted: c + w, correct: c, wrong: w, score: App.round2(sScore), max: App.round2(sMax), time: Math.round(time), pace: sec.pace, qualifying: sec.qualifying };
    });
    const report = Feedback.analyze(items);
    const summaryRec = {
      date: App.todayKey(), at: Date.now(), title: test.title, examId: test.examId, mode: test.mode,
      score: App.round2(score), max: App.round2(max), acc: App.pct(correctAll, attemptedAll), attempted: attemptedAll, sections: secRes,
      good: report.strong.map(r => r.id), improve: report.improve.map(r => r.id)
    };
    Store.addMock(summaryRec); // also saves the recorded attempts
    R = { test, resp: T.resp, summary: summaryRec, items };
    T = null;
    App.guard = null;
    if (auto) App.toast('Time is up. Test submitted.');
    App.go('#mock/result');
  }

  // One-line verdict per section: accuracy, attempts and speed against the real exam pace.
  function sectionVerdict(s) {
    if (!s.attempted) return '<span class="bad">Not attempted. Plan time for this section.</span>';
    const acc = s.correct * 100 / s.attempted, rate = s.attempted / s.q, avg = s.time / s.attempted;
    const out = [];
    out.push(acc >= Feedback.GOOD ? '<span class="ok">Good accuracy</span>' : acc >= Feedback.WEAK ? '<span class="mid">Average accuracy</span>' : '<span class="bad">Needs work: too many wrong answers</span>');
    if (rate < 0.5) out.push('low attempts (' + Math.round(rate * 100) + '%)');
    if (s.pace && avg > s.pace * 1.3) out.push(`slow (${Math.round(avg)}s vs exam pace ${s.pace}s)`);
    else if (s.pace && acc >= Feedback.WEAK && rate < 0.8) out.push('you have time to attempt more');
    return out.join(' · ');
  }

  function renderResult(el) {
    if (!R) { App.go('#mock'); return; }
    const sm = R.summary;
    const report = Feedback.analyze(R.items);
    const totTime = sm.sections.reduce((a, s) => a + s.time, 0);
    el.innerHTML = `
      <h1>Result: ${App.esc(sm.title)}</h1>
      <div class="tiles">
        <div class="tile"><div class="big">${sm.score} / ${sm.max}</div>score (negative marking applied)</div>
        <div class="tile"><div class="big">${sm.acc}%</div>accuracy</div>
        <div class="tile"><div class="big">${sm.attempted}</div>attempted</div>
        <div class="tile"><div class="big">${App.mmss(totTime)}</div>time used</div>
      </div>
      ${Feedback.html(report, { title: '📋 Your performance report for this mock' })}
      <div class="card"><h3>Section-wise</h3><div class="table-wrap"><table class="list">
        <thead><tr><th>Section</th><th>Attempted</th><th>Correct</th><th>Wrong</th><th>Score</th><th>Accuracy</th><th>Avg time / Q</th><th>Verdict</th></tr></thead>
        <tbody>${sm.sections.map(s => `<tr><td>${App.esc(s.name)}${s.qualifying ? ' <span class="tag">qualifying</span>' : ''}</td><td>${s.attempted}/${s.q}</td><td class="ok">${s.correct}</td><td class="bad">${s.wrong}</td><td><b>${s.score}</b> / ${s.max}</td><td>${App.pct(s.correct, s.attempted)}%</td><td>${s.attempted ? Math.round(s.time / Math.max(1, s.attempted)) : 0}s${s.pace ? ` <span class="muted small">(exam pace ${s.pace}s)</span>` : ''}</td><td class="small">${sectionVerdict(s)}</td></tr>`).join('')}</tbody></table></div>
        <p class="muted small">Real cut-offs vary every year. As a rough target, aim for 75%+ accuracy, and attempt enough questions to beat the previous year\'s cut-off for your category.</p></div>
      <div class="card"><h3>All topics in this mock</h3><div class="table-wrap"><table class="list"><thead><tr><th>Topic</th><th>Questions</th><th>Attempted</th><th>Correct</th><th>Avg time</th><th></th></tr></thead><tbody>
        ${report.rows.slice().sort((a, b) => (a.acc === null ? 101 : a.acc) - (b.acc === null ? 101 : b.acc)).map(t => `<tr class="${t.a && t.acc < Feedback.WEAK ? 'weak-row' : ''}"><td>${App.esc((Syllabus.topic(t.id) || {}).name || t.id)}</td><td>${t.n}</td><td>${t.a}</td><td>${t.c} ${t.a ? `(${t.acc}%)` : ''}</td><td>${t.a ? t.avg + 's' : '—'}</td><td>${Store.topic(t.id).weak ? `<span class="tag weak">weak</span> <button class="small" data-act="fbUnweak" data-t="${t.id}">Remove</button>` : `<button class="small" data-act="fbWeak" data-t="${t.id}">+ Weak</button>`}</td></tr>`).join('')}
      </tbody></table></div></div>
      <h2>Review answers</h2>
      ${R.test.sections.map((sec, si) => `<details class="card"><summary><b>${App.esc(sec.name)}</b></summary>${sec.questions.map((q, i) => {
        const x = R.resp[si + ':' + i];
        const ch = x && x.choice !== null ? x.choice : null;
        const st = ch === null ? '<span class="muted">Skipped</span>' : ch === q.answer ? '<span class="ok">✔ Correct</span>' : '<span class="bad">✘ Wrong</span>';
        return `<div class="review"><div><b>Q${i + 1}.</b> ${st} <span class="muted small">${x ? Math.round(x.secs) : 0}s</span></div>
          ${q.passage ? `<div class="muted small">(${App.esc(QB.passages[q.passage].title)})</div>` : ''}<div>${App.fmt(q.q)}</div>
          ${ch !== null && ch !== q.answer ? `<div class="bad small">Your answer: ${App.fmt(q.options[ch])}</div>` : ''}
          <div class="ok small">Correct: ${App.fmt(q.options[q.answer])}</div>${q.explanation ? `<div class="expl small">${App.fmt(q.explanation)}</div>` : ''}</div>`;
      }).join('')}</details>`).join('')}
      <div class="row-wrap"><a class="btn primary" href="#mock">More mocks</a><a class="btn" href="#practice/mistakes">Review mistakes</a><a class="btn" href="#progress">My progress</a></div>`;
    App.bind(el, Feedback.handlers);
  }

  // Instructions screen, like the real exam: shows the exact timing before the clock starts.
  function renderIntro(el, examId, stageIdx, mode, groupIdx) {
    const exam = Exams.get(examId), st = exam && exam.stages[stageIdx];
    if (!st || !st.mockable) return home(el);
    const groups = stageGroups(st);
    const sectional = mode === 'sectional' && st.sectional && groups[groupIdx];
    const use = sectional ? [groups[groupIdx]] : groups;
    const totalMin = use.reduce((a, g) => a + g.time, 0) / 60;
    const per = new Set(st.sections.map(x => App.round2(x.marks / x.q * st.negFrac)));
    el.innerHTML = `
      <h1>${App.esc(exam.name)}: ${App.esc(st.name)}${sectional ? ' · Sectional' : ' · Full mock'}</h1>
      <div class="card">
        <h3>⏱️ Timing: same as the real exam</h3>
        <div class="table-wrap"><table class="list">
          <thead><tr><th>${st.sectional ? 'Timed section' : 'Paper'}</th><th>Contains</th><th>Questions</th><th>Marks</th><th>Time</th></tr></thead>
          <tbody>${use.map(g => `<tr><td><b>${App.esc(g.name)}</b></td><td class="small">${g.secs.map(i => App.esc(st.sections[i].name)).join(', ')}</td><td>${g.secs.reduce((a, i) => a + st.sections[i].q, 0)}</td><td>${g.secs.reduce((a, i) => a + st.sections[i].marks, 0)}</td><td><b>${g.time / 60} min</b></td></tr>`).join('')}
          <tr class="total"><td>Total</td><td></td><td>${use.reduce((a, g) => a + g.secs.reduce((b, i) => b + st.sections[i].q, 0), 0)}</td><td>${use.reduce((a, g) => a + g.secs.reduce((b, i) => b + st.sections[i].marks, 0), 0)}</td><td><b>${totalMin} min</b></td></tr></tbody>
        </table></div>
        <ul class="small">
          ${st.sectional && use.length > 1 ? '<li>Each timed section has its <b>own timer</b>. When it ends, the test moves to the next section automatically, and you cannot go back, just like the real exam.</li>' : ''}
          ${!st.sectional ? '<li>One <b>composite timer</b> for the whole paper. You can move between sections freely, as in the real exam.</li>' : ''}
          <li>Negative marking: ${per.size === 1 ? `<b>−${Array.from(per)[0]}</b> per wrong answer` : '<b>¼ of the question\'s marks</b> per wrong answer'}. Unanswered questions get 0.</li>
          <li>The test auto-submits when time runs out. Your performance report appears right after.</li>
          ${st.verify ? '<li class="bad">⚠ Sources disagree on this stage\'s pattern. Check the official notification for the final timing.</li>' : ''}
        </ul>
        <div class="row-wrap"><a class="btn primary" href="#mock/start/${examId}/${stageIdx}/${sectional ? 'sectional/' + groupIdx : 'full'}">I'm ready: start the ${totalMin}-minute test</a><a class="btn" href="#mock">Back</a></div>
      </div>`;
  }

  function home(el) {
    const hist = Store.state.mocks.slice(-25).reverse();
    el.innerHTML = `
      <h1>Mock Tests</h1>
      <p class="muted">Every mock uses the <b>same question count, timing, sectional timers and negative marking as the real exam</b>. <b>Full mock</b> is the complete paper. <b>Sectional</b> is one section exactly as it is timed in the exam (only where the exam times sections separately). After each test you get a report of what you're good at and what to improve.</p>
      <div class="grid2">${EXAMS.map(e => `
        <div class="card">
          <h3>${App.esc(e.name)} <span class="tag ${e.track}">${e.track.toUpperCase()}</span></h3>
          ${e.stages.map((st, si) => {
            if (!st.mockable) return '';
            const tot = Exams.totals(st), groups = stageGroups(st);
            const timing = st.sectional ? groups.map(g => `${App.esc(g.name.split(' ')[0])} ${g.time / 60}m`).join(' · ') : `${st.duration} min composite`;
            return `<div class="stage-row"><div><b>${App.esc(st.name)}</b> <span class="muted small">${tot.q} Q · ${tot.marks} marks · ${st.duration} min${st.verify ? ' · <span title="Pattern varies across sources; check the official notification">⚠ verify</span>' : ''}</span>
              <div class="small muted">⏱️ ${timing}</div></div>
              <div class="row-wrap">
                <a class="btn primary" href="#mock/intro/${e.id}/${si}/full">Full mock · ${st.duration} min</a>
                ${st.sectional && groups.length > 1 ? `<select data-sec="${e.id}/${si}"><option value="">Sectional (real timing)…</option>${groups.map((g, k) => `<option value="${k}">${App.esc(g.name)} · ${g.time / 60} min</option>`).join('')}</select>` : ''}
              </div></div>`;
          }).join('')}
        </div>`).join('')}
      </div>
      <div class="card">
        <h3>Custom practice test <span class="muted small">(your own timing, not an exam mock)</span></h3>
        <div class="row-wrap">
          ${['quant', 'reasoning', 'english', 'ga', 'banking', 'computer'].map(s => `<label><input type="checkbox" name="cs" value="${s}" ${s === 'quant' || s === 'reasoning' ? 'checked' : ''}> ${Syllabus.subject(s).name.split(' ')[0]}</label>`).join('')}
        </div>
        <div class="row-wrap">
          <label>Questions <input type="number" id="cn" value="30" min="5" max="150"></label>
          <label>Minutes <input type="number" id="cm" value="25" min="1" max="180"></label>
          <label><input type="checkbox" id="cneg" checked> Negative marking (¼)</label>
          <label><input type="checkbox" id="cweak"> Only my weak topics</label>
          <button class="primary" data-act="custom">Start custom test</button>
        </div>
      </div>
      <h2>Your mock history</h2>
      ${hist.length ? `<div class="table-wrap"><table class="list"><thead><tr><th>Date</th><th>Test</th><th>Score</th><th>Accuracy</th><th>Sections</th></tr></thead><tbody>
        ${hist.map(m => `<tr><td>${App.esc(m.date)}</td><td>${App.esc(m.title)}</td><td><b>${m.score}</b> / ${m.max}</td><td>${m.acc}%</td><td class="small">${m.sections.map(s => `${App.esc(s.name.split(' ')[0])}: ${s.score}/${s.max}`).join(' · ')}</td></tr>`).join('')}
      </tbody></table></div>` : '<p class="muted">No mocks yet. Start with a sectional test (real exam timing) to get used to the interface, then take a full mock.</p>'}
    `;
    el.querySelectorAll('select[data-sec]').forEach(sel => sel.addEventListener('change', () => {
      if (sel.value !== '') App.go(`#mock/intro/${sel.dataset.sec}/sectional/${sel.value}`);
    }));
    App.bind(el, {
      custom: () => {
        const subjects = Array.from(el.querySelectorAll('input[name=cs]:checked')).map(x => x.value);
        const weakOnly = el.querySelector('#cweak').checked;
        if (!weakOnly && !subjects.length) return App.toast('Pick at least one subject.');
        if (weakOnly && !Analytics.weakTopics().length) return App.toast('No weak topics marked yet.');
        const t = buildCustom({ subjects, weakOnly, n: Math.max(5, Math.min(150, parseInt(el.querySelector('#cn').value, 10) || 30)), minutes: parseInt(el.querySelector('#cm').value, 10) || 25, neg: el.querySelector('#cneg').checked });
        start(t); App.render();
      }
    });
  }

  App.register('mock', {
    title: 'Mock Tests',
    render(el, args) {
      const [mode, a, b, c, d] = args;
      if (mode === 'start') {
        const test = buildTest(a, parseInt(b, 10), c || 'full', parseInt(d, 10) || 0);
        if (!test) return home(el);
        start(test);
        return renderRun(el);
      }
      if (mode === 'intro') return renderIntro(el, a, parseInt(b, 10), c || 'full', parseInt(d, 10) || 0);
      if (mode === 'run') return renderRun(el);
      if (mode === 'result') return renderResult(el);
      return home(el);
    }
  });

  return { buildTest, buildCustom, splitCounts, stageGroups };
})();
