// Exam patterns. Last checked: December 2026, against coaching/aggregator sites that
// summarise the official notifications. Where those sites disagree, the stage has verify:true.
// ALWAYS confirm against the official notification before the exam:
//   IBPS: https://www.ibps.in   SBI: https://sbi.co.in/web/careers   SSC: https://ssc.gov.in
//
// Section fields: q = questions, marks, time (minutes, if sectionally timed),
// pool = which syllabus subjects the mock draws from, with relative weight.
// group/groupTime = SSC modules that share one timer.
// negFrac = marks deducted for a wrong answer, as a fraction of that question's marks.

window.EXAMS_CHECKED = 'December 2026';

window.EXAMS = [
  {
    id: 'ibps_rrb_po', name: 'IBPS RRB PO (Officer Scale-I)', short: 'RRB PO', body: 'IBPS', track: 'bank',
    posts: 'Officer Scale-I (Assistant Manager) in Regional Rural Banks',
    official: 'https://www.ibps.in',
    eligibility: { age: '18–30 years', education: 'Graduate in any discipline', other: 'Proficiency in the local language of the state you apply for. Agriculture, IT, management, law, economics or accountancy degrees are preferred.' },
    windows: [{ label: 'Notification', months: [5, 6, 7, 8] }, { label: 'Prelims', months: [10, 11] }, { label: 'Mains', months: [11, 0] }, { label: 'Interview', months: [1, 2] }],
    finalMerit: 'Mains + Interview in an 80:20 ratio. Prelims is only qualifying.',
    stages: [
      {
        name: 'Prelims', merit: false, duration: 45, negFrac: 0.25, sectional: true, mockable: true,
        note: 'Sectional timing applies; sources disagree on how the 45 minutes split between the two sections (shown here as 25 + 20).',
        verify: true,
        sections: [
          { name: 'Reasoning', q: 40, marks: 40, time: 25, pool: { reasoning: 1 } },
          { name: 'Quantitative Aptitude', q: 40, marks: 40, time: 20, pool: { quant: 1 } }
        ]
      },
      {
        name: 'Mains (Single paper)', merit: true, duration: 120, negFrac: 0.25, sectional: false, mockable: true, verify: true,
        note: 'Language section can be taken in English or Hindi. Some 2026 guides list separate section times.',
        sections: [
          { name: 'Reasoning', q: 40, marks: 50, pool: { reasoning: 1 } },
          { name: 'Computer Knowledge', q: 40, marks: 20, pool: { computer: 1 } },
          { name: 'General Awareness (Banking focus)', q: 40, marks: 40, pool: { banking: 3, ga: 1 } },
          { name: 'English / Hindi Language', q: 40, marks: 40, pool: { english: 1 } },
          { name: 'Quantitative Aptitude', q: 40, marks: 50, pool: { quant: 1 } }
        ]
      },
      { name: 'Interview', merit: true, mockable: false, detail: '100 marks; minimum qualifying marks apply. Weightage 20% of the final score.' }
    ],
    sources: [
      { label: 'Oliveboard – RRB PO pattern', url: 'https://www.oliveboard.in/ibps-rrb-po-exam-pattern/' },
      { label: 'Careers360 – IBPS RRB pattern', url: 'https://competition.careers360.com/articles/ibps-rrb-exam-pattern' },
      { label: 'Mahendras – RRB PO 2026', url: 'https://www.mahendras.org/blogs/ibps-rrb-po-exam-pattern-2026-explained-prelims-mains-interview' }
    ]
  },
  {
    id: 'ibps_rrb_clerk', name: 'IBPS RRB Clerk (Office Assistant)', short: 'RRB Clerk', body: 'IBPS', track: 'bank',
    posts: 'Office Assistant (Multipurpose) in Regional Rural Banks',
    official: 'https://www.ibps.in',
    eligibility: { age: '18–28 years', education: 'Graduate in any discipline', other: 'Proficiency in the local language of the state. Computer knowledge desirable.' },
    windows: [{ label: 'Notification', months: [5, 6, 7, 8] }, { label: 'Prelims', months: [10, 11] }, { label: 'Mains', months: [0, 1] }],
    finalMerit: 'Mains marks only (no interview). Prelims is qualifying.',
    stages: [
      {
        name: 'Prelims', merit: false, duration: 45, negFrac: 0.25, sectional: true, mockable: true, verify: true,
        note: 'Sources disagree on which section gets 20 vs 25 minutes.',
        sections: [
          { name: 'Reasoning', q: 40, marks: 40, time: 25, pool: { reasoning: 1 } },
          { name: 'Numerical Ability', q: 40, marks: 40, time: 20, pool: { quant: 1 } }
        ]
      },
      {
        name: 'Mains (Single paper)', merit: true, duration: 120, negFrac: 0.25, sectional: false, mockable: true, verify: true,
        sections: [
          { name: 'Reasoning', q: 40, marks: 50, pool: { reasoning: 1 } },
          { name: 'Computer Knowledge', q: 40, marks: 20, pool: { computer: 1 } },
          { name: 'General Awareness (Banking focus)', q: 40, marks: 50, pool: { banking: 3, ga: 1 } },
          { name: 'English / Hindi Language', q: 40, marks: 40, pool: { english: 1 } },
          { name: 'Numerical Ability', q: 40, marks: 40, pool: { quant: 1 } }
        ]
      },
      { name: 'Language Proficiency Test', merit: false, mockable: false, detail: 'Local-language test (qualifying) before final joining, if not already proven by your schooling.' }
    ],
    sources: [
      { label: 'Oliveboard – RRB Clerk pattern', url: 'https://www.oliveboard.in/ibps-rrb-clerk-exam-pattern/' },
      { label: 'Testbook – RRB Clerk syllabus', url: 'https://testbook.com/ibps-rrb-clerk/syllabus-exam-pattern' },
      { label: 'Mahendras – RRB Clerk 2026', url: 'https://www.mahendras.org/blogs/ibps-rrb-clerk-exam-pattern-2026-for-pre-and-mains-complete-details' }
    ]
  },
  {
    id: 'ibps_po', name: 'IBPS PO / Management Trainee', short: 'IBPS PO', body: 'IBPS', track: 'bank',
    posts: 'Probationary Officer in public sector banks',
    official: 'https://www.ibps.in',
    eligibility: { age: '20–30 years', education: 'Graduate in any discipline', other: '' },
    windows: [{ label: 'Notification', months: [6, 7] }, { label: 'Prelims', months: [7, 8] }, { label: 'Mains', months: [9, 10] }, { label: 'Interview', months: [0, 1] }],
    finalMerit: 'Mains (objective + descriptive) + Interview in an 80:20 ratio.',
    stages: [
      {
        name: 'Prelims', merit: false, duration: 60, negFrac: 0.25, sectional: true, mockable: true,
        sections: [
          { name: 'English Language', q: 30, marks: 30, time: 20, pool: { english: 1 } },
          { name: 'Quantitative Aptitude', q: 35, marks: 35, time: 20, pool: { quant: 1 } },
          { name: 'Reasoning Ability', q: 35, marks: 35, time: 20, pool: { reasoning: 1 } }
        ]
      },
      {
        name: 'Mains – Objective', merit: true, duration: 175, negFrac: 0.25, sectional: true, mockable: true, verify: true,
        note: 'IBPS revised the Mains in 2025. Section splits and timings differ between sources: check the official notification.',
        sections: [
          { name: 'Reasoning & Computer Aptitude', q: 40, marks: 60, time: 50, pool: { reasoning: 3, computer: 1 } },
          { name: 'Data Analysis & Interpretation', q: 40, marks: 60, time: 45, pool: { quant: 1 } },
          { name: 'General / Economy / Banking Awareness', q: 50, marks: 60, time: 35, pool: { banking: 3, ga: 1 } },
          { name: 'English Language', q: 40, marks: 20, time: 45, pool: { english: 1 } }
        ]
      },
      { name: 'Mains – Descriptive', merit: true, mockable: false, detail: 'Essay + letter writing in English: 2 questions, 25 marks, 30 minutes. Written right after the objective paper.' },
      { name: 'Interview', merit: true, mockable: false, detail: '100 marks; weightage 20% of the final score.' }
    ],
    sources: [
      { label: 'Oliveboard – IBPS PO pattern (2026)', url: 'https://www.oliveboard.in/ibps-po-exam-pattern/' },
      { label: 'Practicemock – IBPS PO pattern 2026', url: 'https://www.practicemock.com/blog/ibps-po-exam-pattern/' },
      { label: 'Careers360 – revised 2025 pattern', url: 'https://competition.careers360.com/articles/ibps-po-exam-pattern-2025-revised' },
      { label: 'Testbook – IBPS PO', url: 'https://testbook.com/ibps-po/syllabus-exam-pattern' }
    ]
  },
  {
    id: 'ibps_clerk', name: 'IBPS Clerk (Customer Service Associate)', short: 'IBPS Clerk', body: 'IBPS', track: 'bank',
    posts: 'Clerk / Customer Service Associate in public sector banks',
    official: 'https://www.ibps.in',
    eligibility: { age: '20–28 years', education: 'Graduate in any discipline', other: 'Must read, write and speak the official language of the state applied for (LPT).' },
    windows: [{ label: 'Notification', months: [7] }, { label: 'Prelims', months: [9] }, { label: 'Mains', months: [11] }],
    finalMerit: 'Mains marks only. Prelims is qualifying.',
    stages: [
      {
        name: 'Prelims', merit: false, duration: 60, negFrac: 0.25, sectional: true, mockable: true,
        sections: [
          { name: 'English Language', q: 30, marks: 30, time: 20, pool: { english: 1 } },
          { name: 'Numerical Ability', q: 35, marks: 35, time: 20, pool: { quant: 1 } },
          { name: 'Reasoning Ability', q: 35, marks: 35, time: 20, pool: { reasoning: 1 } }
        ]
      },
      {
        name: 'Mains', merit: true, duration: 125, negFrac: 0.25, sectional: true, mockable: true, verify: true,
        note: 'Revised in 2025 (155 Q / 120 min). 2026 sources report 160 Q / 125 min with Quant at 40 Q. Check the notification.',
        sections: [
          { name: 'Reasoning & Computer Aptitude', q: 40, marks: 60, time: 35, pool: { reasoning: 3, computer: 1 } },
          { name: 'General English', q: 40, marks: 40, time: 35, pool: { english: 1 } },
          { name: 'Quantitative Aptitude', q: 40, marks: 50, time: 35, pool: { quant: 1 } },
          { name: 'General / Financial Awareness', q: 40, marks: 50, time: 20, pool: { banking: 3, ga: 1 } }
        ]
      },
      { name: 'Language Proficiency Test', merit: false, mockable: false, detail: 'Qualifying test of the state\'s official language.' }
    ],
    sources: [
      { label: 'Testbook – IBPS Clerk', url: 'https://testbook.com/ibps-clerk/syllabus-exam-pattern' },
      { label: 'Practicemock – new vs old pattern', url: 'https://www.practicemock.com/blog/ibps-clerk-2025-exam-new-pattern-vs-old-pattern/' },
      { label: 'PW – IBPS Clerk pattern 2026', url: 'https://www.pw.live/news/ibps-clerk-exam-pattern-2026' }
    ]
  },
  {
    id: 'sbi_po', name: 'SBI PO', short: 'SBI PO', body: 'SBI', track: 'bank',
    posts: 'Probationary Officer, State Bank of India',
    official: 'https://sbi.co.in/web/careers',
    eligibility: { age: '21–30 years', education: 'Graduate in any discipline', other: '' },
    windows: [{ label: 'Notification', months: [5, 6] }, { label: 'Prelims', months: [6, 7] }, { label: 'Mains', months: [8, 9] }, { label: 'Phase III', months: [10, 11] }],
    finalMerit: 'Mains + Phase III (psychometric test, group exercise and interview), normalised in a 75:25 ratio.',
    stages: [
      {
        name: 'Prelims', merit: false, duration: 60, negFrac: 0.25, sectional: true, mockable: true,
        sections: [
          { name: 'English Language', q: 30, marks: 30, time: 20, pool: { english: 1 } },
          { name: 'Quantitative Aptitude', q: 35, marks: 35, time: 20, pool: { quant: 1 } },
          { name: 'Reasoning Ability', q: 35, marks: 35, time: 20, pool: { reasoning: 1 } }
        ]
      },
      {
        name: 'Mains – Objective', merit: true, duration: 180, negFrac: 0.25, sectional: true, mockable: true, verify: true,
        sections: [
          { name: 'Reasoning & Computer Aptitude', q: 40, marks: 50, time: 50, pool: { reasoning: 3, computer: 1 } },
          { name: 'Data Analysis & Interpretation', q: 30, marks: 50, time: 45, pool: { quant: 1 } },
          { name: 'General / Economy / Banking Awareness', q: 50, marks: 60, time: 45, pool: { banking: 3, ga: 1 } },
          { name: 'English Language', q: 35, marks: 40, time: 40, pool: { english: 1 } }
        ]
      },
      { name: 'Mains – Descriptive', merit: true, mockable: false, detail: 'Letter + essay in English, 30 minutes. Sources quote either 50 or 30 marks; check the notification.' },
      { name: 'Phase III', merit: true, mockable: false, detail: 'Psychometric test + group exercise + interview (about 50 marks in total).' }
    ],
    sources: [
      { label: 'Oliveboard – SBI PO pattern', url: 'https://www.oliveboard.in/sbi-po-exam-pattern/' },
      { label: 'Bankersadda – SBI PO pattern', url: 'https://www.bankersadda.com/sbi-po-exam-pattern/' },
      { label: 'Practicemock – SBI PO mains 2026', url: 'https://www.practicemock.com/blog/sbi-po-mains-exam-pattern-2026/amp/' }
    ]
  },
  {
    id: 'sbi_clerk', name: 'SBI Clerk (Junior Associate)', short: 'SBI Clerk', body: 'SBI', track: 'bank',
    posts: 'Junior Associate (Customer Support & Sales), State Bank of India',
    official: 'https://sbi.co.in/web/careers',
    eligibility: { age: '20–28 years', education: 'Graduate in any discipline', other: 'Local Language Test for the state applied for.' },
    windows: [{ label: 'Notification', months: [7] }, { label: 'Prelims', months: [8, 9, 10] }, { label: 'Mains', months: [11, 0] }],
    finalMerit: 'Mains marks only. Prelims is qualifying.',
    stages: [
      {
        name: 'Prelims', merit: false, duration: 60, negFrac: 0.25, sectional: true, mockable: true,
        sections: [
          { name: 'English Language', q: 30, marks: 30, time: 20, pool: { english: 1 } },
          { name: 'Numerical Ability', q: 35, marks: 35, time: 20, pool: { quant: 1 } },
          { name: 'Reasoning Ability', q: 35, marks: 35, time: 20, pool: { reasoning: 1 } }
        ]
      },
      {
        name: 'Mains', merit: true, duration: 160, negFrac: 0.25, sectional: true, mockable: true, verify: true,
        sections: [
          { name: 'General / Financial Awareness', q: 50, marks: 50, time: 35, pool: { banking: 3, ga: 1 } },
          { name: 'General English', q: 40, marks: 40, time: 35, pool: { english: 1 } },
          { name: 'Quantitative Aptitude', q: 50, marks: 50, time: 45, pool: { quant: 1 } },
          { name: 'Reasoning & Computer Aptitude', q: 50, marks: 60, time: 45, pool: { reasoning: 3, computer: 1 } }
        ]
      },
      { name: 'Local Language Test', merit: false, mockable: false, detail: 'Qualifying. Exempt if you studied the language in Class 10 or 12 (proof needed).' }
    ],
    sources: [
      { label: 'Adda247 – SBI Clerk syllabus', url: 'https://www.adda247.com/sbi-clerk/syllabus' },
      { label: 'Prepp – SBI Clerk pattern', url: 'https://prepp.in/sbi-clerk-exam/exam-pattern' },
      { label: 'Mahendras – SBI Clerk pattern', url: 'https://www.mahendras.org/blogs/sbi-clerk-exam-pattern-pre-and-mains' }
    ]
  },
  {
    id: 'ssc_cgl', name: 'SSC CGL (Combined Graduate Level)', short: 'SSC CGL', body: 'SSC', track: 'ssc',
    posts: 'Group B & C posts: Assistant Section Officer, Inspector (Income Tax/GST/Excise), Auditor, Accountant, JSO, etc.',
    official: 'https://ssc.gov.in',
    eligibility: { age: '18–32 years (varies by post; many posts 18–27 or 18–30)', education: 'Graduate in any discipline (JSO needs Maths at 12th with Statistics in graduation)', other: 'Some posts have physical standards or a typing/skill test.' },
    windows: [{ label: 'Notification', months: [5, 6] }, { label: 'Tier 1', months: [8, 9] }, { label: 'Tier 2', months: [11, 0] }],
    finalMerit: 'Tier 2 marks only (Paper 1, plus Paper 2 for JSO). Tier 1 is qualifying.',
    stages: [
      {
        name: 'Tier 1', merit: false, duration: 60, negFrac: 0.25, sectional: false, mockable: true,
        note: 'Wrong answer: −0.50 marks.',
        sections: [
          { name: 'General Intelligence & Reasoning', q: 25, marks: 50, pool: { reasoning: 1 } },
          { name: 'General Awareness', q: 25, marks: 50, pool: { ga: 1 } },
          { name: 'Quantitative Aptitude', q: 25, marks: 50, pool: { quant: 1 } },
          { name: 'English Comprehension', q: 25, marks: 50, pool: { english: 1 } }
        ]
      },
      {
        name: 'Tier 2 – Paper 1', merit: true, duration: 135, negFrac: 1 / 3, sectional: true, mockable: true, verify: true,
        note: 'Wrong answer: −1 mark. Section III (Computer, 60 marks) and DEST (typing 2000 key depressions in 15 min) are qualifying only.',
        sections: [
          { name: 'Mathematical Abilities', q: 30, marks: 90, group: 'Section I', groupTime: 60, pool: { quant: 1 } },
          { name: 'Reasoning & General Intelligence', q: 30, marks: 90, group: 'Section I', groupTime: 60, pool: { reasoning: 1 } },
          { name: 'English Language & Comprehension', q: 45, marks: 135, group: 'Section II', groupTime: 60, pool: { english: 1 } },
          { name: 'General Awareness', q: 25, marks: 75, group: 'Section II', groupTime: 60, pool: { ga: 1 } },
          { name: 'Computer Knowledge (qualifying)', q: 20, marks: 60, group: 'Section III', groupTime: 15, qualifying: true, pool: { computer: 1 } }
        ]
      },
      { name: 'Tier 2 – Paper 2 (JSO only)', merit: true, mockable: false, detail: 'Statistics: 100 questions, 200 marks, 2 hours.' },
      { name: 'DEST / Skill test', merit: false, mockable: false, detail: 'Data Entry Speed Test, qualifying, for posts that need it (part of Tier 2 Paper 1, Section III).' }
    ],
    sources: [
      { label: 'Shiksha – SSC CGL pattern', url: 'https://www.shiksha.com/exams/ssc-cgl-exam-pattern' },
      { label: 'Careers360 – CGL syllabus 2026', url: 'https://competition.careers360.com/articles/ssc-cgl-syllabus-2026' },
      { label: 'Embibe – CGL Tier 2 pattern', url: 'https://www.embibe.com/exams/ssc-cgl-tier-2-exam-pattern/' }
    ]
  },
  {
    id: 'ssc_chsl', name: 'SSC CHSL (Combined Higher Secondary Level)', short: 'SSC CHSL', body: 'SSC', track: 'ssc',
    posts: 'Lower Division Clerk, Junior Secretariat Assistant, Data Entry Operator',
    official: 'https://ssc.gov.in',
    eligibility: { age: '18–27 years', education: '12th pass (DEO in some ministries needs Science with Maths at 12th)', other: '' },
    windows: [{ label: 'Notification', months: [5, 6, 7, 8] }, { label: 'Tier 1', months: [10, 11, 0] }, { label: 'Tier 2', months: [1, 2] }],
    finalMerit: 'Tier 2 (Session I) marks; the typing/skill test is qualifying. Tier 1 is qualifying.',
    stages: [
      {
        name: 'Tier 1', merit: false, duration: 60, negFrac: 0.25, sectional: false, mockable: true,
        note: 'Wrong answer: −0.50 marks.',
        sections: [
          { name: 'English Language', q: 25, marks: 50, pool: { english: 1 } },
          { name: 'General Intelligence', q: 25, marks: 50, pool: { reasoning: 1 } },
          { name: 'Quantitative Aptitude', q: 25, marks: 50, pool: { quant: 1 } },
          { name: 'General Awareness', q: 25, marks: 50, pool: { ga: 1 } }
        ]
      },
      {
        name: 'Tier 2 – Session I', merit: true, duration: 135, negFrac: 1 / 3, sectional: true, mockable: true, verify: true,
        note: 'Wrong answer: −1 mark. Computer module is qualifying. Session II = typing / skill test (qualifying).',
        sections: [
          { name: 'Mathematical Abilities', q: 30, marks: 90, group: 'Section I', groupTime: 60, pool: { quant: 1 } },
          { name: 'Reasoning & General Intelligence', q: 30, marks: 90, group: 'Section I', groupTime: 60, pool: { reasoning: 1 } },
          { name: 'English Language & Comprehension', q: 40, marks: 120, group: 'Section II', groupTime: 60, pool: { english: 1 } },
          { name: 'General Awareness', q: 20, marks: 60, group: 'Section II', groupTime: 60, pool: { ga: 1 } },
          { name: 'Computer Knowledge (qualifying)', q: 15, marks: 45, group: 'Section III', groupTime: 15, qualifying: true, pool: { computer: 1 } }
        ]
      },
      { name: 'Tier 2 – Session II (Skill/Typing)', merit: false, mockable: false, detail: 'DEO: 8,000 key depressions/hour. LDC/JSA typing: 35 wpm English or 30 wpm Hindi.' }
    ],
    sources: [
      { label: 'Careers360 – CHSL pattern', url: 'https://competition.careers360.com/articles/ssc-chsl-exam-pattern' },
      { label: 'PW – CHSL selection process', url: 'https://store.pw.live/blogs/ssc-exams/ssc-chsl-selection-process' },
      { label: 'Mahendras – CHSL pattern', url: 'https://www.mahendras.org/blogs/ssc-chsl-exam-pattern' }
    ]
  }
];

window.Exams = {
  get(id) { return EXAMS.find(e => e.id === id); },
  // Subjects an exam draws on (from its objective sections)
  subjects(exam) {
    const s = new Set();
    exam.stages.forEach(st => (st.sections || []).forEach(sec => Object.keys(sec.pool).forEach(k => s.add(k))));
    if (exam.track === 'bank' || exam.track === 'ssc') s.add('current');
    return Array.from(s);
  },
  totals(stage) {
    return (stage.sections || []).reduce((t, s) => ({ q: t.q + s.q, marks: t.marks + s.marks }), { q: 0, marks: 0 });
  }
};
