// 16-week study plan generator + Schedule view.
window.Schedule = (function () {
  const PHASES = [
    { n: 1, name: 'Foundation', weeks: [1, 6], desc: 'Arithmetic, basic reasoning, grammar, static GK. Learn concepts, then practise 20–30 questions per topic.' },
    { n: 2, name: 'Advanced', weeks: [7, 12], desc: 'DI, puzzles & seating, RC/cloze, banking + SSC GS. Sectional tests and a weekly full mock.' },
    { n: 3, name: 'Mock phase', weeks: [13, 16], desc: '3–4 full mocks a week, deep analysis, revision of weak topics and the mistake notebook.' }
  ];
  const MOCK_ROTATION = [['ibps_po', 0], ['ssc_cgl', 0], ['sbi_clerk', 0], ['ssc_chsl', 0], ['ibps_rrb_po', 0], ['sbi_po', 0], ['ibps_clerk', 0], ['ibps_rrb_clerk', 0]];
  const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  function settings() {
    const s = Store.state.settings;
    if (!s.startDate) { s.startDate = App.todayKey(); Store.save(); }
    return s;
  }

  // Build a queue of topic-days for one phase from a topic list, filled to `cap` days.
  function queue(topics, cap, fillFrom) {
    let items = [];
    topics.forEach(t => {
      const n = t.weight + (Analytics.isWeak(t.id) ? 2 : 0);
      items.push({ t, n });
    });
    let total = items.reduce((s, i) => s + i.n, 0);
    if (total > cap) {
      // shrink non-weak topics first, never below 1 day
      while (total > cap) {
        const c = items.filter(i => i.n > 1).sort((a, b) => (Analytics.isWeak(a.t.id) - Analytics.isWeak(b.t.id)) || b.n - a.n)[0];
        if (!c) break;
        c.n--; total--;
      }
    }
    const out = [];
    items.forEach(i => { for (let k = 0; k < i.n; k++) out.push({ topic: i.t.id, rev: false, part: k + 1, parts: i.n }); });
    // fill remaining days with revision: weak topics first, then highest-weight topics
    const weak = fillFrom.filter(t => Analytics.isWeak(t.id));
    const heavy = fillFrom.filter(t => t.weight >= 3);
    const cyc = (weak.length ? weak.concat(heavy) : heavy.length ? heavy : fillFrom);
    let k = 0;
    while (out.length < cap && cyc.length) { out.push({ topic: cyc[k % cyc.length].id, rev: true }); k++; }
    return out.slice(0, cap);
  }

  function topicsOf(subjects, phase) {
    let list = [];
    subjects.forEach(s => { list = list.concat(Syllabus.subject(s).topics.filter(t => !phase || t.phase === phase)); });
    return list;
  }

  function build() {
    const s = settings();
    const start = App.parseDate(s.startDate);
    const weeks = s.weeks || 16;
    const M = Math.round((s.hoursPerDay || 4.5) * 60);
    const r5 = x => Math.max(15, Math.round(x / 5) * 5);
    const mins = { quant: r5(M * 0.28), reasoning: r5(M * 0.28), english: r5(M * 0.17), ga: r5(M * 0.17), practice: r5(M * 0.10) };

    const studyDaysPerPhase = { 1: 36, 2: 36 };
    const q = {};
    [1, 2].forEach(ph => {
      const cap = studyDaysPerPhase[ph];
      q['quant' + ph] = queue(topicsOf(['quant'], ph), cap, topicsOf(['quant']));
      q['reasoning' + ph] = queue(topicsOf(['reasoning'], ph), cap, topicsOf(['reasoning']));
      q['english' + ph] = queue(topicsOf(['english'], ph), cap, topicsOf(['english']));
      q['bank' + ph] = queue(topicsOf(ph === 1 ? ['banking'] : ['banking', 'computer'], ph), cap / 2, topicsOf(['banking', 'computer']));
      q['ssc' + ph] = queue(topicsOf(['ga'], ph), cap / 2, topicsOf(['ga']));
    });
    // phase 3 rotation: weak topics first, then heavy ones
    const rot = subj => { const all = topicsOf(subj); const w = all.filter(t => Analytics.isWeak(t.id)); return w.length ? w.concat(all.filter(t => t.weight >= 3)) : all.filter(t => t.weight >= 2); };
    const rot3 = { quant: rot(['quant']), reasoning: rot(['reasoning']), english: rot(['english']), ga: rot(['ga', 'banking']) };

    const days = [];
    const idx = { 1: 0, 2: 0 };
    let mockN = 0, p3 = 0;
    for (let i = 0; i < weeks * 7; i++) {
      const date = App.addDays(start, i);
      const week = Math.floor(i / 7) + 1;
      const phase = week <= 6 ? 1 : week <= 12 ? 2 : 3;
      const isMockDay = i % 7 === 6;
      const key = App.todayKey(date);
      const day = { date, key, week, phase, dayNo: i + 1, wd: WD[date.getDay()], slots: [] };
      const slot = (k, label, m, topic, text, link) => day.slots.push({ k, label, mins: m, topic, text, link, weak: topic ? Analytics.isWeak(topic) : false });

      if (isMockDay) {
        day.type = 'mock';
        if (week <= 2) {
          slot('mock', 'Sectional test', 60, null, 'One sectional test with the real exam timing (Mock Tests → Sectional, e.g. SBI Clerk Prelims Numerical Ability, 20 min), then read the performance report and analyse every wrong answer.', '#mock');
          slot('rev', 'Revision', M - 90, null, 'Revise formulas, vocabulary and GK notes from this week. Clear the mistake notebook.', '#practice/mistakes');
          slot('ca', 'Current affairs', 30, null, 'Weekly current-affairs recap (last 7 days).', null);
        } else {
          const [ex, st] = MOCK_ROTATION[mockN++ % MOCK_ROTATION.length];
          const exam = Exams.get(ex);
          slot('mock', 'Full mock', exam.stages[st].duration || 60, null, `Full ${exam.short} ${exam.stages[st].name} mock.`, `#mock/start/${ex}/${st}/full`);
          slot('analysis', 'Mock analysis', 75, null, 'Analyse the mock: section scores, time per question, every wrong and skipped question. Note weak topics.', '#progress');
          slot('rev', 'Revision', Math.max(30, M - 75 - (exam.stages[st].duration || 60) - 30), null, 'Revise the mistake notebook and the week\'s notes.', '#practice/mistakes');
          slot('ca', 'Current affairs', 30, null, 'Weekly current-affairs recap.', null);
        }
      } else if (phase < 3) {
        day.type = 'study';
        const n = idx[phase]++;
        const pick = (qq, j) => qq[Math.min(j, qq.length - 1)];
        const qd = pick(q['quant' + phase], n), rd = pick(q['reasoning' + phase], n), ed = pick(q['english' + phase], n);
        const gq = n % 2 === 0 ? q['bank' + phase] : q['ssc' + phase];
        const gd = pick(gq, Math.floor(n / 2));
        const txt = d => { const t = Syllabus.topic(d.topic); return d.rev ? `Revision + practice: ${t.name}` : `${t.name}${d.parts > 1 ? ` (part ${d.part}/${d.parts})` : ''}`; };
        slot('quant', 'Quant', mins.quant, qd.topic, txt(qd), '#practice/topic/' + qd.topic);
        slot('reasoning', 'Reasoning', mins.reasoning, rd.topic, txt(rd), '#practice/topic/' + rd.topic);
        slot('english', 'English', mins.english, ed.topic, txt(ed), '#practice/topic/' + ed.topic);
        slot('ga', n % 2 === 0 ? 'Banking / Computer' : 'SSC GS', mins.ga, gd.topic, txt(gd) + ' + 20 min current affairs', '#practice/topic/' + gd.topic);
        slot('practice', phase === 1 ? 'Topic test' : 'Sectional test', mins.practice, null,
          phase === 1 ? 'Quick test on today\'s topics + mistake notebook review.' : ['Quant', 'Reasoning', 'English'][n % 3] + ' sectional test (Mock Tests → Sectional), then review mistakes.',
          phase === 1 ? '#practice/mistakes' : '#mock');
      } else {
        day.type = 'study';
        const n = p3++;
        const r = (k) => rot3[k][n % rot3[k].length];
        const isFullMockDay = n % 2 === 0; // with Sundays this gives about 4 full mocks a week
        if (isFullMockDay) {
          const [ex, st] = MOCK_ROTATION[mockN++ % MOCK_ROTATION.length];
          const exam = Exams.get(ex);
          slot('mock', 'Full mock', exam.stages[st].duration || 60, null, `Full ${exam.short} ${exam.stages[st].name} mock.`, `#mock/start/${ex}/${st}/full`);
          slot('analysis', 'Mock analysis', 60, null, 'Section-wise analysis; add weak topics to your list.', '#progress');
        }
        slot('quant', 'Quant', isFullMockDay ? 45 : mins.quant, r('quant').id, 'Mixed practice + revise: ' + r('quant').name, '#practice/topic/' + r('quant').id);
        slot('reasoning', 'Reasoning', isFullMockDay ? 45 : mins.reasoning, r('reasoning').id, 'Puzzle set + revise: ' + r('reasoning').name, '#practice/topic/' + r('reasoning').id);
        if (!isFullMockDay) slot('english', 'English', mins.english, r('english').id, 'RC + revise: ' + r('english').name, '#practice/topic/' + r('english').id);
        slot('ga', 'GA revision', isFullMockDay ? 30 : mins.ga, r('ga').id, 'Revise: ' + r('ga').name + ' + current affairs (last 6 months)', '#practice/topic/' + r('ga').id);
      }
      days.push(day);
    }
    return { start, weeks, days, mins };
  }

  function dayFor(date) {
    const plan = build();
    const k = App.todayKey(date || new Date());
    return { plan, day: plan.days.find(d => d.key === k) || null };
  }

  function doneKey(day, slot) { return day.key + '|' + slot.k; }

  function slotHTML(day, s) {
    const done = !!Store.state.done[doneKey(day, s)];
    return `<li class="slot ${done ? 'done' : ''}">
      <label><input type="checkbox" data-act="toggle" data-key="${App.esc(doneKey(day, s))}" ${done ? 'checked' : ''}>
      <span class="slot-label">${App.esc(s.label)}</span> <span class="muted">${s.mins} min</span></label>
      <div class="slot-text">${s.weak ? '<span class="tag weak">weak</span> ' : ''}${App.esc(s.text)}
      ${s.link ? `<a href="${s.link}" class="mini-link">Open →</a>` : ''}</div></li>`;
  }

  function dayHTML(day, isToday) {
    const total = day.slots.length, done = day.slots.filter(s => Store.state.done[doneKey(day, s)]).length;
    return `<div class="day-card ${isToday ? 'today' : ''} ${day.type}">
      <div class="day-head"><b>${day.wd}, ${App.fmtDate(day.date, { day: 'numeric', month: 'short' })}</b>
      <span class="muted">Day ${day.dayNo} · Week ${day.week}${day.type === 'mock' ? ' · Mock day' : ''}</span>
      <span class="pill ${done === total ? 'ok' : ''}">${done}/${total}</span></div>
      <ul class="slots">${day.slots.map(s => slotHTML(day, s)).join('')}</ul></div>`;
  }

  function timelineHTML(startDate) {
    const months = [];
    for (let i = 0; i < 12; i++) { const d = new Date(startDate.getFullYear(), startDate.getMonth() + i, 1); months.push(d); }
    const end = App.addDays(startDate, 16 * 7);
    return `<div class="table-wrap"><table class="timeline"><thead><tr><th>Exam</th>${months.map(m => `<th>${m.toLocaleDateString('en-IN', { month: 'short' })}<br><span class="muted">${String(m.getFullYear()).slice(2)}</span></th>`).join('')}</tr></thead><tbody>
      <tr><td><b>Your plan</b></td>${months.map(m => { const me = new Date(m.getFullYear(), m.getMonth() + 1, 0); const inPlan = me >= startDate && m <= end; return `<td class="${inPlan ? 'tl-plan' : ''}">${inPlan ? '■' : ''}</td>`; }).join('')}</tr>
      ${EXAMS.map(e => `<tr><td>${App.esc(e.short)}</td>${months.map(m => { const w = e.windows.filter(x => x.months.indexOf(m.getMonth()) >= 0).map(x => x.label); return `<td class="${w.length ? 'tl-on' : ''}" title="${App.esc(w.join(', '))}">${App.esc(w.map(x => x[0] === 'N' ? 'N' : x.replace('Prelims', 'P').replace('Mains', 'M').replace('Interview', 'I').replace('Tier ', 'T').replace('Phase III', 'III')).join(' '))}</td>`; }).join('')}</tr>`).join('')}
      </tbody></table></div>
      <p class="muted small">N = notification, P = prelims, M = mains, I = interview, T1/T2 = SSC tiers. These are typical windows from recent cycles; exact dates come only in the official notification.</p>`;
  }

  App.register('schedule', {
    title: 'Schedule',
    render(el, args) {
      const s = settings();
      const plan = build();
      const todayIdx = plan.days.findIndex(d => d.key === App.todayKey());
      let week = parseInt(args[0], 10) || (todayIdx >= 0 ? plan.days[todayIdx].week : 1);
      week = Math.max(1, Math.min(plan.weeks, week));
      const wdays = plan.days.filter(d => d.week === week);
      const allDone = plan.days.reduce((n, d) => n + d.slots.filter(x => Store.state.done[doneKey(d, x)]).length, 0);
      const allSlots = plan.days.reduce((n, d) => n + d.slots.length, 0);
      const weakList = Analytics.weakTopics();
      el.innerHTML = `
        <h1>Study Schedule <span class="muted small">· ${plan.weeks} weeks · ${s.hoursPerDay} hrs/day · Bank + SSC equal weight</span></h1>
        <div class="card row-wrap">
          <label>Start date <input type="date" id="sd" value="${s.startDate}"></label>
          <label>Hours per day <select id="hpd">${[3, 3.5, 4, 4.5, 5, 6, 7].map(h => `<option ${h == s.hoursPerDay ? 'selected' : ''}>${h}</option>`).join('')}</select></label>
          <span class="muted small">Daily split: Quant ${plan.mins.quant}m · Reasoning ${plan.mins.reasoning}m · English ${plan.mins.english}m · GA ${plan.mins.ga}m · Test ${plan.mins.practice}m</span>
          <div class="progress-line"><div style="width:${App.pct(allDone, allSlots)}%"></div></div><span class="small">${App.pct(allDone, allSlots)}% of plan done</span>
        </div>
        <div class="phases">${PHASES.map(p => {
          const sd = App.addDays(plan.start, (p.weeks[0] - 1) * 7), ed = App.addDays(plan.start, p.weeks[1] * 7 - 1);
          return `<div class="phase ${week >= p.weeks[0] && week <= p.weeks[1] ? 'active' : ''}"><b>Phase ${p.n}: ${p.name}</b><div class="small">Weeks ${p.weeks[0]}–${p.weeks[1]} · ${App.fmtDate(sd, { day: 'numeric', month: 'short' })} – ${App.fmtDate(ed, { day: 'numeric', month: 'short' })}</div><div class="small muted">${p.desc}</div></div>`;
        }).join('')}</div>
        <div class="card info small">${weakList.length ? `<b>Rebalanced for ${weakList.length} weak topic(s):</b> ${weakList.map(t => App.esc(t.name)).join(', ')}. Each gets 2 extra study days and comes first in revision slots.` : 'No weak topics marked yet. Mark them in <a href="#syllabus">Syllabus</a> or <a href="#progress">My Progress</a>; topics under 60% accuracy are flagged automatically. The plan then gives them extra days.'}</div>
        <div class="week-nav">
          <button data-act="wk" data-w="${week - 1}" ${week <= 1 ? 'disabled' : ''}>← Week ${week - 1}</button>
          <b>Week ${week} of ${plan.weeks}</b>
          <button data-act="wk" data-w="${week + 1}" ${week >= plan.weeks ? 'disabled' : ''}>Week ${week + 1} →</button>
          ${todayIdx >= 0 ? `<button data-act="wk" data-w="${plan.days[todayIdx].week}">This week</button>` : ''}
        </div>
        <div class="days">${wdays.map(d => dayHTML(d, d.key === App.todayKey())).join('')}</div>
        <h2>Exam calendar (typical)</h2>
        ${timelineHTML(plan.start)}
      `;
      el.querySelector('#sd').addEventListener('change', e => { Store.state.settings.startDate = e.target.value; Store.save(); App.render(); });
      el.querySelector('#hpd').addEventListener('change', e => { Store.state.settings.hoursPerDay = parseFloat(e.target.value); Store.save(); App.render(); });
      App.bind(el, {
        wk: b => App.go('#schedule/' + b.dataset.w),
        toggle: b => { Store.toggleDone(b.dataset.key); App.render(); }
      });
    }
  });

  return { build, dayFor, dayHTML, doneKey, PHASES };
})();
