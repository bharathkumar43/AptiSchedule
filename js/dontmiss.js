// "Don't Miss" (things candidates often forget) and the Today dashboard.
(function () {
  const ITEMS = [
    { h: '📅 Watch for notifications', b: 'Bookmark <a href="https://www.ibps.in" target="_blank" rel="noopener">ibps.in</a>, <a href="https://sbi.co.in/web/careers" target="_blank" rel="noopener">sbi.co.in/careers</a> and <a href="https://ssc.gov.in" target="_blank" rel="noopener">ssc.gov.in</a> and check them every week. Each notification fixes the exact pattern, vacancies, age cut-off date and fees. Applications stay open for only 2–3 weeks.' },
    { h: '🎓 Eligibility and age cut-off dates', b: 'Age is counted on a date given in the notification, not the exam date. For most bank exams you must have your graduation result (marksheet) by the last date of registration. Keep caste/EWS/PwBD certificates in the <b>central-government format</b> and check their validity date (OBC-NCL and EWS certificates must be for the right financial year).' },
    { h: '🗣️ Language Proficiency Test (LPT)', b: 'IBPS Clerk, IBPS RRB and SBI Clerk require reading, writing and speaking the official language of the state you apply for. You are exempt if you studied that language in Class 10 or 12, so keep the marksheet. In RRB Mains you may answer the language section in Hindi instead of English.' },
    { h: '✍️ Descriptive paper (IBPS PO, SBI PO)', b: 'An essay and a letter, typed on the computer within 30 minutes. From Week 9, write one essay and one letter every week on current topics (digital banking, inflation, climate, women in the workforce). Practise typing so you finish in time.' },
    { h: '🤝 Interview / Phase III', b: 'PO and RRB PO have interviews. SBI PO also has a psychometric test and a group exercise. Prepare: introduce yourself, why banking, your graduation subject, your home state, and current banking news (repo rate, NPAs, digital fraud, mergers).' },
    { h: '💳 Healthy credit history (CIBIL)', b: 'Banks require a healthy credit history at the time of joining. Defaulted loans or credit-card dues can cost you the job even after selection. Check your CIBIL report and clear any dues now.' },
    { h: '⌨️ Typing / DEST (SSC)', b: 'SSC CGL Tier 2 includes the Data Entry Speed Test (2,000 key depressions in 15 minutes, qualifying) for some posts. CHSL has a typing test: 35 wpm in English or 30 wpm in Hindi for LDC/JSA, and 8,000 key depressions/hour for DEO. Spend 15 minutes a day on a typing tutor from Week 6.' },
    { h: '💻 Computer Knowledge module (SSC Tier 2)', b: 'Qualifying, but you <b>must pass it</b>. It covers basics, MS Office, internet and security. These are in this app\'s Computer section.' },
    { h: '📏 Physical standards for some CGL posts', b: 'Some Inspector posts (for example CBIC, CBN) and SI posts have physical standards and a physical test. Read the post-wise table in the CGL notification before you fill in post preferences. Your preference order decides your allocation.' },
    { h: '⚖️ Normalisation and cut-offs', b: 'Exams run in many shifts, so raw scores are normalised. A difficult shift is not a disaster. Bank prelims usually have sectional cut-offs as well as an overall cut-off, so never leave one section weak. Check previous years\' cut-offs for your category and state.' },
    { h: '📚 Previous-year papers (PYQs)', b: 'From Week 7, solve at least one real previous-year paper a week for each family (bank and SSC). SSC publishes answer keys with the question papers. Non-verbal reasoning (figures, mirror images, paper folding) needs images, so practise it from PYQ PDFs.' },
    { h: '📰 Daily current affairs', b: '20–30 minutes every day: one newspaper (The Hindu or Indian Express), PIB releases and RBI press releases (for banking). Revise with a monthly capsule. Bank Mains asks about the last 4–6 months; SSC asks about the last 6–8 months plus a lot of static GK. Add facts you keep forgetting as "My questions" under the Current Affairs topic.' },
    { h: '🧾 Application and admit card checklist', b: 'Photo, signature, left-thumb impression and handwritten declaration in the exact sizes given in the notification. Download the admit card on time. On exam day carry an original photo ID plus a photocopy. Reach early: there is biometric verification.' },
    { h: '🧠 Mock strategy', b: 'Choose your section order and a time limit per section (for example, in bank prelims start with the section you score highest in). Skip any question that takes over 90 seconds. Always analyse a mock for longer than it took to write it. Keep accuracy above 80% before you push for more attempts.' },
    { h: '🩺 Health and consistency', b: 'Study 4–5 hours a day for 16 weeks; consistency matters more than marathon days. Take one lighter evening a week, sleep 7 hours, and keep your phone away during study slots.' }
  ];

  App.register('dontmiss', {
    title: "Don't Miss",
    render(el) {
      el.innerHTML = `<h1>Don't Miss</h1><p class="muted">Things that are easy to overlook while focusing on the syllabus. Tick them off as you take care of each one.</p>
        ${ITEMS.map((it, i) => { const k = 'dm|' + i; const done = !!Store.state.done[k]; return `<div class="card dm ${done ? 'done' : ''}"><label><input type="checkbox" data-act="t" data-k="${k}" ${done ? 'checked' : ''}> <b>${it.h}</b></label><div class="small">${it.b}</div></div>`; }).join('')}`;
      App.bind(el, { t: b => { Store.toggleDone(b.dataset.k); App.render(); } });
    }
  });

  App.register('today', {
    title: 'Today',
    render(el) {
      const { plan, day } = Schedule.dayFor(new Date());
      const o = Analytics.overall();
      const due = Store.dueMistakes().length;
      const weak = Analytics.weakTopics();
      const startsIn = App.daysBetween(new Date(), plan.start);
      const last = Store.state.mocks[Store.state.mocks.length - 1];
      el.innerHTML = `
        <h1>Today <span class="muted small">${App.fmtDate(new Date(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span></h1>
        <div class="tiles">
          <div class="tile"><div class="big">${day ? 'Day ' + day.dayNo : startsIn > 0 ? 'in ' + startsIn + 'd' : 'Done'}</div>${day ? 'of ' + plan.days.length + ' · Phase ' + day.phase : startsIn > 0 ? 'plan starts' : 'plan finished'}</div>
          <div class="tile"><div class="big">${o.streak}</div>day streak</div>
          <div class="tile"><div class="big">${o.acc === null ? '—' : o.acc + '%'}</div>accuracy (${o.a} Qs)</div>
          <div class="tile"><div class="big">${due}</div>mistakes due</div>
        </div>
        ${day ? `<h2>Today's plan</h2>${Schedule.dayHTML(day, true)}<a class="small" href="#schedule">Full schedule →</a>`
          : `<div class="card">${startsIn > 0 ? `Your plan starts on ${App.fmtDate(plan.start)}.` : 'Your 16-week plan has ended. Keep taking full mocks, or set a new start date on the Schedule tab.'} <a href="#schedule">Open schedule</a></div>`}
        <div class="grid3">
          <a class="card action link" href="#practice/weak"><h3>🎯 Weak-topic drill</h3><p class="small">${weak.length ? weak.length + ' weak topic(s)' : 'Mixes topics you haven\'t practised yet'}</p></a>
          <a class="card action link" href="#practice/mistakes"><h3>📕 Mistake notebook</h3><p class="small">${due} due today</p></a>
          <a class="card action link" href="#mock"><h3>⏱️ Mock tests</h3><p class="small">${last ? `Last: ${App.esc(last.title)}, ${last.score}/${last.max}` : 'No mocks yet'}</p></a>
        </div>
        ${Feedback.weakManagerHTML()}
        ${last && (last.good || last.improve) ? `<div class="card small"><b>From your last mock (${App.esc(last.title)}):</b>
          ${last.good && last.good.length ? `<div class="ok">✅ Good at: ${last.good.slice(0, 5).map(id => App.esc((Syllabus.topic(id) || {}).name || id)).join(', ')}</div>` : ''}
          ${last.improve && last.improve.length ? `<div class="bad">⚠️ Improve: ${last.improve.slice(0, 5).map(id => App.esc((Syllabus.topic(id) || {}).name || id)).join(', ')}</div>` : ''}</div>` : ''}
        <div class="card warn small">Exam patterns here were last checked in ${EXAMS_CHECKED}. Confirm details in each official notification. See <a href="#exams">Exams & Pattern</a>.</div>`;
      App.bind(el, Object.assign({}, Feedback.handlers, { toggle: b => { Store.toggleDone(b.dataset.key); App.render(); } }));
    }
  });
})();
