// My Progress: stats, mock trend, weak-topic manager, own questions, backup.
(function () {
  function trendSVG(mocks) {
    if (mocks.length < 2) return '<p class="muted small">Take at least two mocks to see your score trend.</p>';
    const W = 640, H = 200, pl = 36, pr = 12, pt = 12, pb = 24;
    const pts = mocks.map((m, i) => ({ x: pl + i * (W - pl - pr) / (mocks.length - 1), y: pt + (1 - Math.max(0, m.score) / (m.max || 1)) * (H - pt - pb), m }));
    const grid = [0, 25, 50, 75, 100].map(v => { const y = pt + (1 - v / 100) * (H - pt - pb); return `<line x1="${pl}" x2="${W - pr}" y1="${y}" y2="${y}" class="grid"/><text x="${pl - 6}" y="${y + 4}" class="axis" text-anchor="end">${v}%</text>`; }).join('');
    const path = pts.map((p, i) => (i ? 'L' : 'M') + p.x.toFixed(1) + ',' + p.y.toFixed(1)).join(' ');
    return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Mock score percentage over time">${grid}
      <path d="${path}" class="line"/>
      ${pts.map(p => `<g class="pt"><circle cx="${p.x}" cy="${p.y}" r="12" class="hit"/><circle cx="${p.x}" cy="${p.y}" r="4.5" class="dot"/><title>${App.esc(p.m.date)} · ${App.esc(p.m.title)}\nScore ${p.m.score}/${p.m.max} (${App.pct(Math.max(0, p.m.score), p.m.max)}%) · accuracy ${p.m.acc}%</title></g>`).join('')}
      <text x="${pl}" y="${H - 6}" class="axis">first mock</text><text x="${W - pr}" y="${H - 6}" class="axis" text-anchor="end">latest</text>
    </svg>`;
  }

  function download(name, text) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    a.download = name; document.body.appendChild(a); a.click(); a.remove();
  }

  App.register('progress', {
    title: 'My Progress',
    render(el) {
      const o = Analytics.overall();
      const mocks = Store.state.mocks;
      const topics = Syllabus.allTopics().filter(t => t.subject !== 'current');
      const attempted = topics.filter(t => Analytics.topicStat(t.id).a).sort((a, b) => Analytics.topicStat(a.id).acc - Analytics.topicStat(b.id).acc);
      const subjects = Syllabus.subjects.filter(s => s.id !== 'current');
      el.innerHTML = `
        <h1>My Progress</h1>
        <div class="tiles">
          <div class="tile"><div class="big">${o.a}</div>questions practised</div>
          <div class="tile"><div class="big">${o.acc === null ? '—' : o.acc + '%'}</div>overall accuracy</div>
          <div class="tile"><div class="big">${o.streak}</div>day streak</div>
          <div class="tile"><div class="big">${o.done}/${o.total}</div>topics done</div>
          <div class="tile"><div class="big">${o.mocks}</div>mocks taken</div>
          <div class="tile"><div class="big">${Object.keys(Store.state.mistakes).length}</div>mistakes to clear</div>
        </div>

        <div class="grid2">
          <div class="card"><h3>Mock score trend (% of max)</h3>${trendSVG(mocks.slice(-20))}<a class="small" href="#mock">Full mock history →</a></div>
          <div class="card"><h3>Accuracy by subject</h3>
            ${subjects.map(s => { const x = Analytics.subjectSummary(s.id); return `<div class="hbar"><span class="hb-label">${s.icon} ${App.esc(s.name.split(' ')[0])}</span>
              <span class="hb-track"><span class="hb-fill" style="width:${x.acc || 0}%"></span></span>
              <span class="hb-val">${x.acc === null ? '<span class="muted">—</span>' : x.acc + '%'} <span class="muted small">${x.a} Qs</span></span></div>`; }).join('')}
            <p class="muted small">Target: 80%+ accuracy in practice before the mock phase.</p>
          </div>
        </div>

        ${Feedback.html(Feedback.fromStats(5), { title: '📋 All-time report: strengths and weaknesses (topics with 5+ attempts)', minToClear: 10 }) || '<div class="card muted small">Your all-time "good at / need to improve" report appears here once you have answered 5+ questions in a topic.</div>'}

        <div class="card" id="weak">
          <h3>📝 Tell me where you're lagging</h3>
          <p class="small">Tick every topic where you lose marks. Ticked topics get <b>2 extra days</b> in your schedule, appear first in revision slots, and form your <a href="#practice/weak">weak-topic drill</a> and the "Only my weak topics" custom mock. Topics under ${Analytics.WEAK_BELOW}% accuracy (after ${Analytics.MIN_ATTEMPTS}+ attempts) are flagged automatically.</p>
          ${subjects.map(s => `<div class="weak-group"><b>${s.icon} ${App.esc(s.name)}</b><div class="chips">${s.topics.map(t => `<label class="chip ${Store.topic(t.id).weak ? 'active' : ''} ${Analytics.isAutoWeak(t.id) ? 'auto' : ''}"><input type="checkbox" data-weak="${t.id}" ${Store.topic(t.id).weak ? 'checked' : ''}> ${App.esc(t.name)}${Analytics.isAutoWeak(t.id) ? ' ⚠' : ''}</label>`).join('')}</div></div>`).join('')}
          <label class="block small">Notes in your own words (for example, "I lose time on seating puzzles", "I keep confusing CRR and SLR"):
            <textarea id="notes" rows="3">${App.esc(Store.state.notes)}</textarea></label>
        </div>

        <div class="card"><h3>Topic-wise performance</h3>
          ${attempted.length ? `<div class="table-wrap"><table class="list"><thead><tr><th>Topic</th><th>Subject</th><th>Attempts</th><th>Accuracy</th><th>Avg time</th><th></th></tr></thead><tbody>
          ${attempted.map(t => { const s = Analytics.topicStat(t.id); return `<tr class="${Analytics.isWeak(t.id) ? 'weak-row' : ''}"><td>${App.esc(t.name)}</td><td class="small">${App.esc(Syllabus.subject(t.subject).name.split(' ')[0])}</td><td>${s.a}</td><td><span class="acc ${s.acc >= 75 ? 'ok' : s.acc >= 60 ? 'mid' : 'bad'}">${s.acc}%</span></td><td>${s.avgSec}s</td><td><a class="btn small" href="#practice/topic/${t.id}">Practise</a></td></tr>`; }).join('')}
          </tbody></table></div>` : '<p class="muted">Practise some questions and your topic-wise numbers will appear here.</p>'}
        </div>

        <div class="card" id="myq">
          <h3>➕ My questions</h3>
          <p class="small">Add questions from previous-year papers, current affairs, or anything you got wrong elsewhere. They appear in practice and mocks for their topic.</p>
          <div class="form-grid">
            <label>Topic <select id="mq-topic">${subjects.concat([Syllabus.subject('current')]).map(s => `<optgroup label="${App.esc(s.name)}">${s.topics.map(t => `<option value="${t.id}">${App.esc(t.name)}</option>`).join('')}</optgroup>`).join('')}</select></label>
            <label class="span2">Question <textarea id="mq-q" rows="2"></textarea></label>
            ${[0, 1, 2, 3, 4].map(i => `<label>Option ${i + 1}${i === 4 ? ' (optional)' : ''} <input id="mq-o${i}"></label>`).join('')}
            <label>Correct option <select id="mq-a">${[1, 2, 3, 4, 5].map(i => `<option value="${i - 1}">${i}</option>`).join('')}</select></label>
            <label class="span2">Explanation (optional) <input id="mq-e"></label>
          </div>
          <button class="primary" data-act="addq">Add question</button>
          ${Store.state.custom.length ? `<details><summary class="small">${Store.state.custom.length} question(s) added</summary>${Store.state.custom.map((c, i) => `<div class="review small"><b>${App.esc((Syllabus.topic(c.topic) || {}).name || c.topic)}:</b> ${App.esc(c.q)} <button class="small danger" data-act="delq" data-i="${i}">Delete</button></div>`).join('')}</details>` : ''}
        </div>

        <div class="card"><h3>💾 Backup</h3>
          <p class="small">Progress is saved in this browser only. Export a backup now and then, and import it on another computer or browser.</p>
          <div class="row-wrap"><button data-act="export">Export backup</button>
          <label class="btn">Import backup <input type="file" id="imp" accept=".json,application/json" hidden></label>
          <button class="danger" data-act="reset">Reset everything</button></div>
        </div>`;

      el.querySelectorAll('[data-weak]').forEach(c => c.addEventListener('change', () => { Store.setTopic(c.dataset.weak, { weak: c.checked }); c.parentElement.classList.toggle('active', c.checked); }));
      const notes = el.querySelector('#notes');
      notes.addEventListener('input', () => { Store.state.notes = notes.value; clearTimeout(notes._t); notes._t = setTimeout(Store.save, 400); });
      el.querySelector('#imp').addEventListener('change', e => {
        const f = e.target.files[0]; if (!f) return;
        f.text().then(txt => { try { Store.importJSON(txt); QB.addCustom(Store.state.custom); App.toast('Backup imported.'); App.render(); } catch (err) { alert('Import failed: ' + err.message); } });
      });
      App.bind(el, Object.assign({}, Feedback.handlers, {
        export: () => download('aptischedule-backup-' + App.todayKey() + '.json', Store.exportJSON()),
        reset: () => { if (confirm('Delete ALL progress, mocks, mistakes and your own questions? Export a backup first if unsure.')) { Store.reset(); App.toast('Reset done.'); App.render(); } },
        addq: () => {
          const v = id => el.querySelector(id).value.trim();
          const options = [0, 1, 2, 3, 4].map(i => v('#mq-o' + i)).filter(Boolean);
          const q = v('#mq-q'), answer = parseInt(v('#mq-a'), 10);
          if (!q || options.length < 2) return App.toast('Enter the question and at least 2 options.');
          if (answer >= options.length) return App.toast('The correct option number is beyond the options you entered.');
          const topic = v('#mq-topic');
          const c = { uid: Date.now().toString(36), subject: Syllabus.topic(topic).subject, topic, q, options, answer, explanation: v('#mq-e') };
          Store.state.custom.push(c); Store.save(); QB.addCustom([c]);
          App.toast('Question added.'); App.render();
        },
        delq: b => {
          const c = Store.state.custom.splice(parseInt(b.dataset.i, 10), 1)[0];
          Store.save();
          const id = 'custom#' + (c.uid || b.dataset.i);
          const k = QB.bank.findIndex(x => x.id === id); if (k >= 0) QB.bank.splice(k, 1);
          delete QB.byId[id];
          App.render();
        }
      }));
    }
  });
})();
