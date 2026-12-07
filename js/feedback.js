// Performance report ("You are good at… / You need to improve…") and quick weak-topic manager.
// Used after mocks, after practice sessions, on My Progress (all-time) and on Today.
window.Feedback = (function () {
  // Exam pace (seconds per question) used when no exam timing is known, e.g. in practice.
  const PACE = { quant: 45, reasoning: 40, english: 30, ga: 15, banking: 15, computer: 15, current: 15 };
  const GOOD = 75, WEAK = 60;

  const name = id => (Syllabus.topic(id) || {}).name || id;
  const pace = id => PACE[(Syllabus.topic(id) || {}).subject] || 40;

  // items: [{ topic, attempted, correct, secs, target }] → per-topic rows + categories
  function analyze(items) {
    const T = {};
    items.forEach(it => {
      const t = T[it.topic] || (T[it.topic] = { id: it.topic, n: 0, a: 0, c: 0, secs: 0, tgt: 0 });
      t.n++; t.tgt += it.target || pace(it.topic);
      if (it.attempted) { t.a++; t.secs += it.secs || 0; if (it.correct) t.c++; }
    });
    const rows = Object.keys(T).map(k => {
      const t = T[k];
      return Object.assign(t, { acc: t.a ? Math.round(t.c * 100 / t.a) : null, avg: t.a ? Math.round(t.secs / t.a) : 0, tgt: Math.round(t.tgt / t.n) });
    });
    return categorize(rows);
  }

  // All-time report from saved stats (topics with at least `min` attempts)
  function fromStats(min) {
    const rows = Syllabus.allTopics().map(t => {
      const s = Store.state.stats[t.id];
      if (!s || s.a < min) return null;
      return { id: t.id, n: s.a, a: s.a, c: s.c, acc: Math.round(s.c * 100 / s.a), avg: Math.round(s.t / s.a), tgt: pace(t.id) };
    }).filter(Boolean);
    return categorize(rows);
  }

  function categorize(rows) {
    const att = rows.filter(r => r.a > 0);
    return {
      rows,
      strong: att.filter(r => r.acc >= GOOD).sort((x, y) => y.acc - x.acc || y.a - x.a),
      ok: att.filter(r => r.acc >= WEAK && r.acc < GOOD).sort((x, y) => x.acc - y.acc),
      improve: att.filter(r => r.acc < WEAK).sort((x, y) => x.acc - y.acc || y.a - x.a),
      skipped: rows.filter(r => r.n >= 2 && r.a / r.n < 0.5),
      slow: att.filter(r => r.avg > r.tgt * 1.5 && r.tgt > 0)
    };
  }

  const stat = r => `${r.c}/${r.a} correct (${r.acc}%)${r.a === 1 ? ' · only 1 Q' : ''}`;
  const speed = r => r.avg ? ` · ${r.avg}s/Q${r.avg > r.tgt * 1.5 ? ` <span class="bad">(slow: exam pace ≈ ${r.tgt}s)</span>` : r.avg <= r.tgt ? ' <span class="ok">(on pace)</span>' : ''}` : '';
  const weakBtn = id => Store.topic(id).weak
    ? '<span class="tag weak">in weak list</span>'
    : `<button class="small" data-act="fbWeak" data-t="${id}">+ Add to weak topics</button>`;

  function html(rep, opts) {
    opts = opts || {};
    if (!rep.rows.length) return '';
    const s = rep.strong, im = rep.improve;
    let headline;
    if (!s.length && !im.length) headline = 'Not enough answered questions to judge yet. Attempt more questions next time.';
    else if (!im.length) headline = `Excellent! Nothing below ${WEAK}% here. You are strong in ${s.slice(0, 3).map(r => '<b>' + App.esc(name(r.id)) + '</b>').join(', ')}.`;
    else if (!s.length) headline = `Focus first on ${im.slice(0, 3).map(r => '<b>' + App.esc(name(r.id)) + '</b>').join(', ')}. Revise the concept, then practise 20–30 questions per topic before the next mock.`;
    else headline = `You are good at ${s.slice(0, 3).map(r => '<b>' + App.esc(name(r.id)) + '</b>').join(', ')}. You need to improve ${im.slice(0, 3).map(r => '<b>' + App.esc(name(r.id)) + '</b>').join(', ')}.`;
    const newWeak = im.filter(r => !Store.topic(r.id).weak).map(r => r.id);
    const improved = s.filter(r => Store.topic(r.id).weak && r.a >= (opts.minToClear || 3));
    return `<div class="card report">
      <h3>${opts.title || '📋 Your performance report'}</h3>
      <p class="headline">${headline}</p>
      <div class="grid2">
        <div class="fb good"><h4>✅ You are good at</h4>
          ${s.length ? `<ul>${s.map(r => `<li><b>${App.esc(name(r.id))}</b><div class="small">${stat(r)}${speed(r)}</div></li>`).join('')}</ul>` : `<p class="small muted">No topic reached ${GOOD}% accuracy yet.</p>`}
        </div>
        <div class="fb improve"><h4>⚠️ You need to improve</h4>
          ${im.length ? `<ul>${im.map(r => { const t = Syllabus.topic(r.id) || {}; return `<li><b>${App.esc(name(r.id))}</b> ${weakBtn(r.id)}<div class="small">${stat(r)}${speed(r)}</div>
            <div class="small muted">Revise: ${App.esc(t.sub || '')} <a href="#practice/topic/${r.id}">Practise →</a></div></li>`; }).join('')}</ul>
            ${newWeak.length > 1 ? `<button class="primary small" data-act="fbWeakAll" data-ts="${newWeak.join(',')}">+ Add all ${newWeak.length} to my weak topics</button>` : ''}` : '<p class="small muted">Nothing below ' + WEAK + '%. Well done!</p>'}
        </div>
      </div>
      ${rep.ok.length ? `<div class="fb mid"><h4>🟡 Getting there (${WEAK}–${GOOD - 1}%)</h4><div class="small">${rep.ok.map(r => `${App.esc(name(r.id))} (${r.acc}%)`).join(' · ')}. A little more practice will make these strong.</div></div>` : ''}
      ${rep.slow.filter(r => r.acc >= WEAK).length ? `<div class="fb mid"><h4>🐢 Accurate but slow</h4><div class="small">${rep.slow.filter(r => r.acc >= WEAK).map(r => `${App.esc(name(r.id))} (${r.avg}s vs ≈${r.tgt}s)`).join(' · ')}. Learn shortcuts and do timed sets.</div></div>` : ''}
      ${rep.skipped.length ? `<div class="fb mid"><h4>⏭️ Mostly skipped</h4><div class="small">${rep.skipped.map(r => `${App.esc(name(r.id))} (${r.a}/${r.n} attempted)`).join(' · ')}. Skipping is fine when time is short, but build confidence here.</div></div>` : ''}
      ${improved.length ? `<div class="fb good"><h4>📈 Improved: still in your weak list</h4><div class="small">${improved.map(r => `${App.esc(name(r.id))} (${r.acc}%) <button class="small" data-act="fbUnweak" data-t="${r.id}">Remove from weak</button>`).join(' ')}</div></div>` : ''}
    </div>`;
  }

  const handlers = {
    fbWeak: b => { Store.setTopic(b.dataset.t, { weak: true }); App.toast('Added to weak topics. Your schedule and drills now focus on it.'); App.render(); },
    fbWeakAll: b => { b.dataset.ts.split(',').forEach(id => Store.setTopic(id, { weak: true })); App.toast('Added to weak topics.'); App.render(); },
    fbUnweak: b => { Store.setTopic(b.dataset.t, { weak: false }); App.toast('Removed from weak topics. Nice improvement!'); App.render(); },
    wmAdd: (b, e) => {
      const input = b.closest('.weak-manager').querySelector('input[list]');
      const t = Syllabus.allTopics().find(x => x.name.toLowerCase() === input.value.trim().toLowerCase());
      if (!t) return App.toast('Pick a topic from the list.');
      Store.setTopic(t.id, { weak: true }); App.toast(t.name + ' added to weak topics.'); App.render();
    },
    wmRemove: b => { Store.setTopic(b.dataset.t, { weak: false }); App.render(); }
  };

  // Compact "my weak topics" box: shows current weak topics and lets the user add any topic by name.
  function weakManagerHTML() {
    const manual = Syllabus.allTopics().filter(t => Store.topic(t.id).weak);
    const auto = Syllabus.allTopics().filter(t => !Store.topic(t.id).weak && Analytics.isAutoWeak(t.id));
    return `<div class="card weak-manager">
      <h3>🎯 My weak topics</h3>
      <div class="chips">${manual.length ? manual.map(t => `<span class="chip active">${App.esc(t.name)} <button class="x" data-act="wmRemove" data-t="${t.id}" title="Remove">✕</button></span>`).join('') : '<span class="muted small">None added yet.</span>'}
      ${auto.map(t => `<span class="chip auto" title="Auto-flagged: under ${WEAK}% accuracy">${App.esc(t.name)} ⚠</span>`).join('')}</div>
      <div class="row-wrap"><input list="all-topics" placeholder="Type a topic, e.g. Seating Arrangement" class="grow">
        <datalist id="all-topics">${Syllabus.allTopics().map(t => `<option value="${App.esc(t.name)}">`).join('')}</datalist>
        <button class="primary" data-act="wmAdd">Add</button>
        <a class="btn" href="#practice/weak">Drill these</a></div>
      <p class="small muted">Add topics whenever a mock or practice set shows you're losing marks. ⚠ = flagged automatically (under ${WEAK}% after ${Analytics.MIN_ATTEMPTS}+ attempts).</p>
    </div>`;
  }

  return { analyze, fromStats, html, handlers, weakManagerHTML, PACE, GOOD, WEAK };
})();
