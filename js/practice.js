// Practice: topic-wise questions with instant feedback, weak-topic drills, mistake notebook.
(function () {
  let S = null; // current session

  function topicCountLabel(t) {
    const n = QB.countFor(t.id);
    if (QB.hasGen(t.id)) return '∞ generated' + (n ? ` + ${n}` : '');
    return n ? `${n} Qs` : 'no Qs yet';
  }

  function accBadge(id) {
    const s = Analytics.topicStat(id);
    if (!s.a) return '<span class="muted small">not tried</span>';
    const cls = s.acc >= 75 ? 'ok' : s.acc >= Analytics.WEAK_BELOW ? 'mid' : 'bad';
    return `<span class="acc ${cls}">${s.acc}%</span> <span class="muted small">(${s.a})</span>`;
  }

  function startSession(title, questions, back) {
    S = { title, questions, i: 0, answers: [], back: back || '#practice', qStart: Date.now() };
  }

  function home(el) {
    const due = Store.dueMistakes().length, totalM = Object.keys(Store.state.mistakes).length;
    const weak = Analytics.weakTopics();
    el.innerHTML = `
      <h1>Practice</h1>
      <div class="grid3">
        <div class="card action">
          <h3>🎯 Drill my weak topics</h3>
          <p class="small">${weak.length ? weak.map(t => App.esc(t.name)).join(', ') : 'No weak topics yet. You told me Quant, Reasoning, English and GA are all weak, so this drill mixes topics you haven\'t practised and those with your lowest accuracy.'}</p>
          <button class="primary" data-act="weak">Start 15-question drill</button>
        </div>
        <div class="card action">
          <h3>📕 Mistake notebook</h3>
          <p class="small">${totalM} saved mistake(s), <b>${due}</b> due for review today. Wrong answers come back after 1, 3, 7 and 14 days until you get them right 4 times in a row.</p>
          <button class="primary" data-act="mist" ${totalM ? '' : 'disabled'}>Review ${due ? due + ' due' : 'all'}</button>
        </div>
        <div class="card action">
          <h3>⚡ Quick mixed 10</h3>
          <p class="small">10 random questions from one subject.</p>
          <div class="row-wrap">${['quant', 'reasoning', 'english', 'ga', 'banking', 'computer'].map(s => `<button data-act="mixed" data-s="${s}">${Syllabus.subject(s).icon} ${Syllabus.subject(s).name.split(' ')[0]}</button>`).join('')}</div>
        </div>
      </div>
      <h2>Practise by topic</h2>
      ${Syllabus.subjects.filter(s => s.id !== 'current').map(s => `
        <details class="card subj" ${s.id === 'quant' ? 'open' : ''}>
          <summary><b>${s.icon} ${s.name}</b></summary>
          <table class="list"><thead><tr><th>Topic</th><th>Exams</th><th>Questions</th><th>Your accuracy</th><th></th></tr></thead><tbody>
          ${s.topics.map(t => `<tr class="${Analytics.isWeak(t.id) ? 'weak-row' : ''}">
            <td>${App.esc(t.name)} ${Analytics.isWeak(t.id) ? '<span class="tag weak">weak</span>' : ''}</td>
            <td>${t.tracks.map(x => `<span class="tag ${x}">${x.toUpperCase()}</span>`).join(' ')}</td>
            <td class="small">${topicCountLabel(t)}</td>
            <td>${accBadge(t.id)}</td>
            <td>${QB.hasGen(t.id) || QB.countFor(t.id) ? `<a class="btn" href="#practice/topic/${t.id}">Practise</a>` : '<span class="muted small">use PYQs</span>'}</td></tr>`).join('')}
          </tbody></table>
        </details>`).join('')}
    `;
    App.bind(el, {
      weak: () => App.go('#practice/weak'),
      mist: () => App.go('#practice/mistakes'),
      mixed: b => App.go('#practice/mixed/' + b.dataset.s)
    });
  }

  function weakDrillQuestions() {
    let weights = {};
    const weak = Analytics.weakTopics();
    if (weak.length) weak.forEach(t => { weights[t.id] = 1; });
    else {
      // No flags yet: prefer unpractised topics and lowest accuracy, across the user's weak areas
      Store.state.settings.weakAreas.forEach(sub => Syllabus.subject(sub).topics.forEach(t => {
        const s = Analytics.topicStat(t.id);
        weights[t.id] = s.a ? Math.max(0.2, (100 - s.acc) / 50) : 1.5;
      }));
      // also include banking awareness for the bank track
      Syllabus.subject('banking').topics.forEach(t => { const s = Analytics.topicStat(t.id); weights[t.id] = s.a ? Math.max(0.2, (100 - s.acc) / 50) : 1; });
    }
    return QB.drawMixed(weights, 15, new Set());
  }

  function session(el) {
    if (!S) { App.go('#practice'); return; }
    if (!S.questions.length) {
      el.innerHTML = `<h1>${App.esc(S.title)}</h1><div class="card">No questions available here yet. Practise this topic from previous-year papers (see the Don't Miss tab), or add your own questions under <a href="#progress">My Progress → My questions</a>.</div><a class="btn" href="${S.back}">← Back</a>`;
      return;
    }
    if (S.i >= S.questions.length) return summary(el);
    const q = S.questions[S.i];
    const ans = S.answers[S.i];
    const p = q.passage ? QB.passages[q.passage] : null;
    const topic = Syllabus.topic(q.topic);
    el.innerHTML = `
      <div class="session-head"><a href="${S.back}">← Exit</a><b>${App.esc(S.title)}</b><span>Q ${S.i + 1} / ${S.questions.length}</span></div>
      <div class="progress-line"><div style="width:${App.pct(S.i, S.questions.length)}%"></div></div>
      ${p ? `<details class="card passage" open><summary>${App.esc(p.title)}</summary><div>${App.fmt(p.text)}</div></details>` : ''}
      <div class="card qcard">
        <div class="muted small">${App.esc(topic ? topic.name : q.topic)}${q.generated ? ' · generated' : ''}</div>
        <div class="qtext">${App.fmt(q.q)}</div>
        <div class="opts">${q.options.map((o, i) => {
          let cls = '';
          if (ans) { if (i === q.answer) cls = 'correct'; else if (i === ans.choice) cls = 'wrong'; }
          return `<button class="opt ${cls}" data-act="pick" data-i="${i}" ${ans ? 'disabled' : ''}><span class="k">${i + 1}</span>${App.fmt(o)}</button>`;
        }).join('')}</div>
        ${ans ? `<div class="feedback ${ans.correct ? 'ok' : 'bad'}">${ans.correct ? '✔ Correct' : '✘ Wrong. Answer: ' + App.fmt(q.options[q.answer])} <span class="muted small">· ${ans.secs}s</span>
          ${q.explanation ? `<div class="expl">${App.fmt(q.explanation)}</div>` : ''}</div>
          <button class="primary" data-act="next">${S.i + 1 < S.questions.length ? 'Next →' : 'See summary'}</button>` : '<p class="muted small">Tip: press 1–5 to answer, Enter for next.</p>'}
      </div>`;
    App.bind(el, {
      pick: b => answer(parseInt(b.dataset.i, 10)),
      next: () => { S.i++; S.qStart = Date.now(); App.render(); }
    });
  }

  function answer(choice) {
    if (!S || S.answers[S.i]) return;
    const q = S.questions[S.i];
    const secs = Math.round((Date.now() - S.qStart) / 1000);
    const correct = choice === q.answer;
    S.answers[S.i] = { choice, correct, secs };
    Store.record(q, correct, secs);
    App.render();
  }

  function summary(el) {
    const n = S.answers.filter(Boolean).length, c = S.answers.filter(a => a && a.correct).length;
    const t = S.answers.reduce((s, a) => s + (a ? a.secs : 0), 0);
    const wrong = S.questions.map((q, i) => ({ q, a: S.answers[i] })).filter(x => x.a && !x.a.correct);
    el.innerHTML = `
      <h1>${App.esc(S.title)}: done</h1>
      <div class="tiles">
        <div class="tile"><div class="big">${c}/${n}</div>correct</div>
        <div class="tile"><div class="big">${App.pct(c, n)}%</div>accuracy</div>
        <div class="tile"><div class="big">${n ? Math.round(t / n) : 0}s</div>avg per question</div>
      </div>
      ${Feedback.html(Feedback.analyze(S.questions.map((q, i) => { const a = S.answers[i]; return { topic: q.topic, attempted: !!a, correct: !!(a && a.correct), secs: a ? a.secs : 0 }; }).filter(x => x.attempted)), { title: '📋 How you did in this set' })}
      ${wrong.length ? `<h2>Review your mistakes (saved to the notebook)</h2>${wrong.map(x => `<div class="card small"><div>${App.fmt(x.q.q)}</div><div class="bad">Your answer: ${App.fmt(x.q.options[x.a.choice])}</div><div class="ok">Correct: ${App.fmt(x.q.options[x.q.answer])}</div>${x.q.explanation ? `<div class="expl">${App.fmt(x.q.explanation)}</div>` : ''}</div>`).join('')}` : '<div class="card ok">Perfect round! 🎉</div>'}
      <div class="row-wrap"><button class="primary" data-act="again">Another round</button><a class="btn" href="${S.back}">Back</a></div>`;
    const redo = S.redo;
    App.bind(el, Object.assign({}, Feedback.handlers, { again: () => { if (redo) { redo(); App.render(); } else App.go('#practice'); } }));
  }

  function begin(title, fn, back) {
    const self = () => { startSession(title, fn(), back); S.redo = self; };
    self();
  }

  App.register('practice', {
    title: 'Practice',
    render(el, args) {
      const [mode, arg] = args;
      if (!mode) return home(el);
      if (mode === 'session') return session(el);
      if (mode === 'topic') {
        const t = Syllabus.topic(arg);
        if (!t) return home(el);
        begin(t.name, () => QB.drawTopic(arg, 10, new Set()), '#practice');
      } else if (mode === 'weak') {
        begin('Weak-topic drill', weakDrillQuestions, '#practice');
      } else if (mode === 'mistakes') {
        begin('Mistake notebook', () => {
          let list = Store.dueMistakes();
          if (!list.length) list = Object.keys(Store.state.mistakes).map(k => Store.state.mistakes[k]);
          return QB.U.shuffle(list).slice(0, 20).map(m => Object.assign({}, m.q));
        }, '#practice');
      } else if (mode === 'mixed') {
        const sub = Syllabus.subject(arg);
        if (!sub) return home(el);
        const w = {}; sub.topics.forEach(t => { w[t.id] = t.weight; });
        begin('Mixed: ' + sub.name, () => QB.drawMixed(w, 10, new Set()), '#practice');
      } else return home(el);
      history.replaceState(null, '', '#practice/session');
      session(el);
    }
  });

  document.addEventListener('keydown', e => {
    if (!S || !location.hash.startsWith('#practice/session')) return;
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    const q = S.questions[S.i];
    if (!q) return;
    const n = parseInt(e.key, 10);
    if (!S.answers[S.i] && n >= 1 && n <= q.options.length) answer(n - 1);
    else if (S.answers[S.i] && e.key === 'Enter') { S.i++; S.qStart = Date.now(); App.render(); }
  });
})();
