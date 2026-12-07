// Topic accuracy, weak-topic detection, summaries.
window.Analytics = (function () {
  const MIN_ATTEMPTS = 8;    // attempts before auto-flagging
  const WEAK_BELOW = 60;     // accuracy % below which a topic is weak

  function topicStat(id) {
    const s = Store.state.stats[id] || { a: 0, c: 0, t: 0 };
    return { a: s.a, c: s.c, acc: s.a ? Math.round(s.c * 100 / s.a) : null, avgSec: s.a ? Math.round(s.t / s.a) : null };
  }

  function isAutoWeak(id) { const s = topicStat(id); return s.a >= MIN_ATTEMPTS && s.acc < WEAK_BELOW; }
  function isManualWeak(id) { return !!Store.topic(id).weak; }
  function isWeak(id) { return isManualWeak(id) || isAutoWeak(id); }

  function weakTopics() {
    return Syllabus.allTopics().filter(t => isWeak(t.id) && t.subject !== 'current');
  }

  function subjectSummary(subjectId) {
    const topics = Syllabus.subject(subjectId).topics;
    let a = 0, c = 0, done = 0;
    topics.forEach(t => { const s = topicStat(t.id); a += s.a; c += s.c; if (Store.topic(t.id).status === 2) done++; });
    return { a, c, acc: a ? Math.round(c * 100 / a) : null, done, total: topics.length };
  }

  function overall() {
    let a = 0, c = 0, done = 0, total = 0;
    Syllabus.allTopics().forEach(t => { const s = topicStat(t.id); a += s.a; c += s.c; total++; if (Store.topic(t.id).status === 2) done++; });
    // streak: consecutive days with practice ending today or yesterday
    let streak = 0, d = new Date();
    if (!Store.state.daily[App.todayKey(d)]) d = App.addDays(d, -1);
    while (Store.state.daily[App.todayKey(d)]) { streak++; d = App.addDays(d, -1); }
    return { a, c, acc: a ? Math.round(c * 100 / a) : null, done, total, streak, mocks: Store.state.mocks.length };
  }

  return { MIN_ATTEMPTS, WEAK_BELOW, topicStat, isAutoWeak, isManualWeak, isWeak, weakTopics, subjectSummary, overall };
})();
