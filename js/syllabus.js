// Views: "Exams & Pattern" and "Syllabus".
(function () {
  const negText = st => {
    if (!st.negFrac) return 'None';
    const per = new Set(st.sections.map(x => App.round2(x.marks / x.q * st.negFrac)));
    return per.size === 1 ? `−${Array.from(per)[0]} mark(s)` : '¼ of that question\'s marks';
  };

  function stageTable(st) {
    if (!st.sections) return `<div class="stage-extra"><b>${App.esc(st.name)}</b> ${st.merit ? '<span class="tag merit">counts in merit</span>' : '<span class="tag">qualifying</span>'}<div class="small">${App.esc(st.detail || '')}</div></div>`;
    const tot = Exams.totals(st);
    return `<div class="stage">
      <div class="row-between"><b>${App.esc(st.name)}</b>
        <span>${st.merit ? '<span class="tag merit">counts in merit</span>' : '<span class="tag">qualifying</span>'} ${st.verify ? '<span class="tag warn" title="Coaching sites disagree on some numbers here">⚠ verify with notification</span>' : ''}</span></div>
      <div class="table-wrap"><table class="list">
        <thead><tr><th>Section</th><th>Questions</th><th>Marks</th><th>Time</th></tr></thead>
        <tbody>${st.sections.map(s => `<tr><td>${App.esc(s.name)}${s.qualifying ? ' <span class="tag">qualifying</span>' : ''}</td><td>${s.q}</td><td>${s.marks}</td><td>${s.time ? s.time + ' min' : s.groupTime ? `${s.group}: ${s.groupTime} min` : '—'}</td></tr>`).join('')}
        <tr class="total"><td>Total</td><td>${tot.q}</td><td>${tot.marks}</td><td>${st.duration} min${st.sectional ? ' (sectional timing)' : ' (composite)'}</td></tr></tbody>
      </table></div>
      <div class="small muted">Negative marking: ${negText(st)} per wrong answer. ${st.note ? App.esc(st.note) : ''}</div>
    </div>`;
  }

  function examCard(e) {
    return `<details class="card exam" id="ex-${e.id}">
      <summary><b>${App.esc(e.name)}</b> <span class="tag ${e.track}">${e.track.toUpperCase()}</span> <span class="muted small">${App.esc(e.body)}</span></summary>
      <p class="small">${App.esc(e.posts)}</p>
      <div class="grid2 small">
        <div><b>Age:</b> ${App.esc(e.eligibility.age)}<br><b>Education:</b> ${App.esc(e.eligibility.education)}${e.eligibility.other ? '<br><b>Also:</b> ' + App.esc(e.eligibility.other) : ''}<br><span class="muted">Age relaxation (usual): SC/ST 5 yrs, OBC 3 yrs, PwBD 10 yrs.</span></div>
        <div><b>Final selection:</b> ${App.esc(e.finalMerit)}<br><b>Typical calendar:</b> ${e.windows.map(w => `${w.label}: ${w.months.map(m => ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m]).join('/')}`).join(' · ')}</div>
      </div>
      ${e.stages.map(stageTable).join('')}
      <div class="small"><b>Official site:</b> <a href="${e.official}" target="_blank" rel="noopener">${e.official}</a> · <b>Sources checked:</b> ${e.sources.map(s => `<a href="${s.url}" target="_blank" rel="noopener">${App.esc(s.label)}</a>`).join(' · ')}</div>
      <div class="row-wrap"><a class="btn" href="#syllabus/${e.id}">See syllabus for this exam</a><a class="btn primary" href="#mock">Take a mock</a></div>
    </details>`;
  }

  App.register('exams', {
    title: 'Exams & Pattern',
    render(el, args) {
      const f = args[0] || 'all';
      const list = EXAMS.filter(e => f === 'all' || e.track === f);
      el.innerHTML = `
        <h1>Exams & Marks Pattern</h1>
        <div class="card warn small">Patterns last checked <b>${EXAMS_CHECKED}</b> against coaching/aggregator sites (Testbook, Adda247, Oliveboard, PW, Careers360, Practicemock and others). Those sites sometimes disagree, and IBPS changed the PO/Clerk Mains in 2025. Stages marked <b>⚠ verify</b> are where they disagree. <b>Always confirm against the official notification</b> before your exam: <a href="https://www.ibps.in" target="_blank" rel="noopener">ibps.in</a>, <a href="https://sbi.co.in/web/careers" target="_blank" rel="noopener">sbi.co.in/careers</a>, <a href="https://ssc.gov.in" target="_blank" rel="noopener">ssc.gov.in</a>.</div>
        <div class="chips">${['all', 'bank', 'ssc'].map(x => `<a class="chip ${f === x ? 'active' : ''}" href="#exams/${x}">${x === 'all' ? 'All exams' : x.toUpperCase()}</a>`).join('')}</div>
        <h2>At a glance</h2>
        <div class="table-wrap"><table class="list glance">
          <thead><tr><th>Exam</th><th>Stage 1</th><th>Stage 2</th><th>Then</th><th>Age</th></tr></thead>
          <tbody>${list.map(e => {
            const obj = e.stages.filter(s => s.sections);
            const extra = e.stages.filter(s => !s.sections).map(s => s.name).join(', ');
            const neg = s => { const per = new Set(s.sections.map(x => App.round2(x.marks / x.q * s.negFrac))); return per.size === 1 ? `−${Array.from(per)[0]} per wrong` : '−¼ of Q marks per wrong'; };
            const cell = s => s ? `${App.esc(s.name)}<br><span class="small">${Exams.totals(s).q} Q · ${Exams.totals(s).marks} M · ${s.duration} min · ${neg(s)}</span>` : '—';
            return `<tr><td><a href="#exams/${f}" data-act="open" data-id="${e.id}">${App.esc(e.short)}</a></td><td>${cell(obj[0])}</td><td>${cell(obj[1])}</td><td class="small">${App.esc(extra || '—')}</td><td class="small">${App.esc(e.eligibility.age)}</td></tr>`;
          }).join('')}</tbody></table></div>
        <h2>Full details</h2>
        ${list.map(examCard).join('')}
        <div class="card small"><b>How the tracks overlap:</b> Quant, Reasoning and English are common to every exam, so you study them once. Bank exams add Banking/Financial Awareness, Computer Knowledge and (for PO) descriptive writing. SSC adds History, Polity, Geography, Science and Static GK, plus SSC-only Maths (Algebra, Geometry, Trigonometry). Current affairs are needed for both.</div>`;
      App.bind(el, { open: b => { const d = el.querySelector('#ex-' + b.dataset.id); d.open = true; d.scrollIntoView({ behavior: 'smooth' }); } });
    }
  });

  App.register('syllabus', {
    title: 'Syllabus',
    render(el, args) {
      const examId = args[0] || 'all';
      const exam = examId !== 'all' ? Exams.get(examId) : null;
      const subjects = exam ? Exams.subjects(exam) : null;
      const visible = Syllabus.subjects.filter(s => !subjects || subjects.indexOf(s.id) >= 0);
      const topicsShown = [];
      visible.forEach(s => s.topics.forEach(t => { if (!exam || t.tracks.indexOf(exam.track) >= 0) topicsShown.push(t); }));
      const done = topicsShown.filter(t => Store.topic(t.id).status === 2).length;
      const learning = topicsShown.filter(t => Store.topic(t.id).status === 1).length;
      el.innerHTML = `
        <h1>Full Syllabus</h1>
        <div class="card row-wrap">
          <label>Show syllabus for <select id="exsel"><option value="all">All exams (Bank + SSC)</option>${EXAMS.map(e => `<option value="${e.id}" ${e.id === examId ? 'selected' : ''}>${App.esc(e.name)}</option>`).join('')}</select></label>
          <div class="grow"><div class="progress-line"><div style="width:${App.pct(done, topicsShown.length)}%"></div></div>
          <span class="small">${done} done · ${learning} learning · ${topicsShown.length - done - learning} not started (of ${topicsShown.length} topics)</span></div>
        </div>
        <p class="muted small">★ = how often a topic appears (★★★ = in almost every paper, with many questions). Mark each topic's status and whether it is weak; weak topics get more time in your schedule and in the drills.</p>
        ${visible.map(s => {
          const ts = s.topics.filter(t => !exam || t.tracks.indexOf(exam.track) >= 0);
          if (!ts.length) return '';
          return `<details class="card subj" open><summary><b>${s.icon} ${s.name}</b> <span class="muted small">${ts.length} topics</span></summary>
          <div class="table-wrap"><table class="list syl">
            <thead><tr><th>Topic</th><th>Exams</th><th>Weight</th><th>Status</th><th>Weak?</th><th></th></tr></thead>
            <tbody>${ts.map(t => {
              const st = Store.topic(t.id);
              return `<tr class="${Analytics.isWeak(t.id) ? 'weak-row' : ''}">
                <td><b>${App.esc(t.name)}</b><div class="small muted">${App.esc(t.sub)}</div></td>
                <td>${t.tracks.map(x => `<span class="tag ${x}">${x.toUpperCase()}</span>`).join(' ')}</td>
                <td class="stars">${'★'.repeat(t.weight)}${'☆'.repeat(3 - t.weight)}</td>
                <td><select data-status="${t.id}">${['Not started', 'Learning', 'Done'].map((x, i) => `<option value="${i}" ${st.status === i ? 'selected' : ''}>${x}</option>`).join('')}</select></td>
                <td><label><input type="checkbox" data-weak="${t.id}" ${st.weak ? 'checked' : ''}> weak</label>${Analytics.isAutoWeak(t.id) ? '<div class="small bad">auto: under 60%</div>' : ''}</td>
                <td>${QB.hasGen(t.id) || QB.countFor(t.id) ? `<a class="btn small" href="#practice/topic/${t.id}">Practise</a>` : ''}</td></tr>`;
            }).join('')}</tbody></table></div></details>`;
        }).join('')}`;
      el.querySelector('#exsel').addEventListener('change', e => App.go('#syllabus/' + e.target.value));
      el.querySelectorAll('[data-status]').forEach(s => s.addEventListener('change', () => { Store.setTopic(s.dataset.status, { status: parseInt(s.value, 10) }); App.render(); }));
      el.querySelectorAll('[data-weak]').forEach(c => c.addEventListener('change', () => { Store.setTopic(c.dataset.weak, { weak: c.checked }); App.toast(c.checked ? 'Marked weak. Your schedule now gives it extra days.' : 'Unmarked.'); App.render(); }));
    }
  });
})();
