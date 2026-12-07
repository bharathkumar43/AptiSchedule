// Complete topic list for Bank (IBPS/SBI/RRB) and SSC (CGL/CHSL) objective papers.
// tracks: which exam family asks it. weight: how often it appears (3 = every paper, many Qs;
// 1 = occasional). phase: 1 = learn in Foundation weeks, 2 = learn in Advanced weeks.
window.SYLLABUS = [
  {
    id: 'quant', name: 'Quantitative Aptitude', icon: '🔢',
    topics: [
      { id: 'q_simplification', name: 'Simplification & BODMAS', tracks: ['bank', 'ssc'], weight: 3, phase: 1, sub: 'BODMAS, percentages/fractions/squares/cubes/roots in expressions, tables up to 30, squares up to 50, cubes up to 25.' },
      { id: 'q_approximation', name: 'Approximation', tracks: ['bank'], weight: 2, phase: 1, sub: 'Rounding decimals, % approximations, root approximations.' },
      { id: 'q_number_series', name: 'Number Series (missing / wrong)', tracks: ['bank', 'ssc'], weight: 3, phase: 1, sub: 'Difference, double difference, ×+ patterns, squares/cubes, alternating, Fibonacci-type.' },
      { id: 'q_quadratic', name: 'Quadratic Equations (x vs y)', tracks: ['bank'], weight: 2, phase: 1, sub: 'Solve two equations, compare roots: x>y, x<y, x≥y, x≤y, x=y/CNE.' },
      { id: 'q_number_system', name: 'Number System, HCF & LCM', tracks: ['bank', 'ssc'], weight: 2, phase: 1, sub: 'Divisibility, remainders, unit digit, factors, HCF/LCM word problems.' },
      { id: 'q_percentage', name: 'Percentage', tracks: ['bank', 'ssc'], weight: 3, phase: 1, sub: 'Fraction ↔ % table, successive change, population, exam/election problems.' },
      { id: 'q_profit_loss', name: 'Profit, Loss & Discount', tracks: ['bank', 'ssc'], weight: 3, phase: 1, sub: 'CP/SP/MP, successive discounts, dishonest dealer, articles problems.' },
      { id: 'q_si_ci', name: 'Simple & Compound Interest', tracks: ['bank', 'ssc'], weight: 2, phase: 1, sub: 'SI, CI yearly/half-yearly, CI−SI difference, instalments.' },
      { id: 'q_ratio', name: 'Ratio, Proportion & Partnership', tracks: ['bank', 'ssc'], weight: 3, phase: 1, sub: 'Dividing amounts, mean/third proportional, partnership profit sharing.' },
      { id: 'q_average', name: 'Average', tracks: ['bank', 'ssc'], weight: 2, phase: 1, sub: 'Replacement, new member, consecutive numbers, cricket average.' },
      { id: 'q_ages', name: 'Problems on Ages', tracks: ['bank', 'ssc'], weight: 2, phase: 1, sub: 'Ratio of present/past/future ages.' },
      { id: 'q_mixture', name: 'Mixture & Alligation', tracks: ['bank', 'ssc'], weight: 2, phase: 2, sub: 'Alligation rule, replacement, milk–water ratios.' },
      { id: 'q_time_work', name: 'Time & Work, Pipes & Cisterns', tracks: ['bank', 'ssc'], weight: 3, phase: 1, sub: 'LCM method, efficiency, wages, leaky pipes.' },
      { id: 'q_tsd', name: 'Speed, Time & Distance (Trains, Boats)', tracks: ['bank', 'ssc'], weight: 3, phase: 1, sub: 'Relative speed, trains, boats & streams, average speed, races.' },
      { id: 'q_mensuration', name: 'Mensuration (2D & 3D)', tracks: ['bank', 'ssc'], weight: 2, phase: 2, sub: 'Area/perimeter, cylinder, cone, sphere, cuboid, prism.' },
      { id: 'q_pnc_prob', name: 'Permutation, Combination & Probability', tracks: ['bank'], weight: 2, phase: 2, sub: 'Arrangements, selections, dice/cards/balls probability.' },
      { id: 'q_di', name: 'Data Interpretation', tracks: ['bank', 'ssc'], weight: 3, phase: 2, sub: 'Table, bar, line, pie, caselet, missing DI, arithmetic DI. Biggest scorer in bank Mains.' },
      { id: 'q_data_sufficiency', name: 'Data Sufficiency (Quant)', tracks: ['bank'], weight: 1, phase: 2, sub: 'Decide which statements are enough to answer.' },
      { id: 'q_algebra', name: 'Algebra', tracks: ['ssc'], weight: 3, phase: 2, sub: 'Identities, x + 1/x, factorisation, linear equations, surds & indices.' },
      { id: 'q_geometry', name: 'Geometry', tracks: ['ssc'], weight: 3, phase: 2, sub: 'Triangles (centres, congruence, similarity), circles, quadrilaterals, polygons.' },
      { id: 'q_trigonometry', name: 'Trigonometry, Heights & Distances', tracks: ['ssc'], weight: 3, phase: 2, sub: 'Ratios, identities, standard angles, maxima/minima, heights & distances.' },
      { id: 'q_statistics', name: 'Statistics (Mean, Median, Mode)', tracks: ['ssc'], weight: 1, phase: 2, sub: 'Central tendency; CGL JSO Paper 2 needs full Statistics.' }
    ]
  },
  {
    id: 'reasoning', name: 'Reasoning / General Intelligence', icon: '🧩',
    topics: [
      { id: 'r_puzzles', name: 'Puzzles (floor, box, scheduling)', tracks: ['bank'], weight: 3, phase: 2, sub: 'Floor/flat, box, month/day scheduling, comparison, blood-relation puzzles. 10–20 Qs in bank papers.' },
      { id: 'r_seating', name: 'Seating Arrangement', tracks: ['bank', 'ssc'], weight: 3, phase: 2, sub: 'Linear (one/two rows), circular, square/rectangular, facing in/out.' },
      { id: 'r_syllogism', name: 'Syllogism', tracks: ['bank', 'ssc'], weight: 2, phase: 1, sub: 'All/Some/No, possibility cases, only a few.' },
      { id: 'r_inequality', name: 'Inequality (coded / direct)', tracks: ['bank'], weight: 2, phase: 1, sub: 'Direct and coded inequalities, either-or cases.' },
      { id: 'r_coding', name: 'Coding–Decoding', tracks: ['bank', 'ssc'], weight: 2, phase: 1, sub: 'Letter shifting, reverse, number coding, new-pattern (sentence) coding.' },
      { id: 'r_blood', name: 'Blood Relations', tracks: ['bank', 'ssc'], weight: 2, phase: 1, sub: 'Direct, coded and family-tree questions.' },
      { id: 'r_direction', name: 'Direction & Distance', tracks: ['bank', 'ssc'], weight: 2, phase: 1, sub: 'Turns, shortest distance, shadow problems.' },
      { id: 'r_order_ranking', name: 'Order & Ranking', tracks: ['bank', 'ssc'], weight: 2, phase: 1, sub: 'Position from left/right, total persons, interchange.' },
      { id: 'r_alphanumeric', name: 'Alphabet & Alpha-numeric Series', tracks: ['bank', 'ssc'], weight: 2, phase: 1, sub: 'Letter positions, opposite letters, element arrangement, word formation.' },
      { id: 'r_input_output', name: 'Input–Output (Machine)', tracks: ['bank'], weight: 1, phase: 2, sub: 'Step-wise word/number arrangement (mainly Mains).' },
      { id: 'r_data_suff', name: 'Data Sufficiency (Reasoning)', tracks: ['bank'], weight: 1, phase: 2, sub: 'Which statements are needed to answer.' },
      { id: 'r_critical', name: 'Critical / Verbal Reasoning', tracks: ['bank'], weight: 2, phase: 2, sub: 'Statement–assumption, course of action, inference, cause–effect, argument strength (Mains).' },
      { id: 'r_analogy', name: 'Analogy', tracks: ['ssc'], weight: 2, phase: 1, sub: 'Word, letter, number and figure analogy.' },
      { id: 'r_classification', name: 'Classification (Odd One Out)', tracks: ['ssc'], weight: 2, phase: 1, sub: 'Word, letter, number and figure classification.' },
      { id: 'r_series', name: 'Letter / Number Series (SSC)', tracks: ['ssc'], weight: 2, phase: 1, sub: 'Letter-cluster series, mixed series.' },
      { id: 'r_math_ops', name: 'Mathematical Operations & Missing Number', tracks: ['ssc'], weight: 2, phase: 1, sub: 'Symbol substitution, interchange of signs, number matrices.' },
      { id: 'r_venn', name: 'Venn Diagrams', tracks: ['ssc'], weight: 1, phase: 1, sub: 'Relationship between classes, counting regions.' },
      { id: 'r_dictionary', name: 'Word Arrangement & Calendar/Clock', tracks: ['ssc', 'bank'], weight: 1, phase: 1, sub: 'Dictionary order, calendar days, clock angles.' },
      { id: 'r_nonverbal', name: 'Non-verbal (figures, mirror, paper folding)', tracks: ['ssc'], weight: 2, phase: 2, sub: 'Mirror/water image, paper cutting, embedded figures, counting figures, cube & dice. Practise on PYQ PDFs (needs images).' }
    ]
  },
  {
    id: 'english', name: 'English Language', icon: '📖',
    topics: [
      { id: 'e_rc', name: 'Reading Comprehension', tracks: ['bank', 'ssc'], weight: 3, phase: 1, sub: 'Theme, inference, tone, vocabulary-in-context. 8–15 Qs in bank papers.' },
      { id: 'e_cloze', name: 'Cloze Test', tracks: ['bank', 'ssc'], weight: 3, phase: 1, sub: 'Contextual blanks in a passage.' },
      { id: 'e_error', name: 'Error Spotting', tracks: ['bank', 'ssc'], weight: 3, phase: 1, sub: 'Subject–verb agreement, tenses, articles, prepositions, pronouns, parallelism.' },
      { id: 'e_fillers', name: 'Fillers (single/double)', tracks: ['bank', 'ssc'], weight: 2, phase: 1, sub: 'Vocabulary + grammar blanks.' },
      { id: 'e_para_jumble', name: 'Para Jumbles / Sentence Rearrangement', tracks: ['bank', 'ssc'], weight: 2, phase: 2, sub: 'Opening sentence, connectors, pronoun links.' },
      { id: 'e_sentence_improvement', name: 'Sentence Improvement / Phrase Replacement', tracks: ['bank', 'ssc'], weight: 2, phase: 1, sub: 'Replace the bold phrase with the correct one.' },
      { id: 'e_vocab', name: 'Vocabulary: Synonyms & Antonyms', tracks: ['bank', 'ssc'], weight: 3, phase: 1, sub: 'Learn 15 new words/day from editorials.' },
      { id: 'e_idioms', name: 'Idioms & Phrases', tracks: ['ssc', 'bank'], weight: 2, phase: 1, sub: 'Common idioms and phrasal verbs.' },
      { id: 'e_ows', name: 'One-Word Substitution', tracks: ['ssc'], weight: 2, phase: 1, sub: 'Standard lists (people, government, phobias, sciences).' },
      { id: 'e_spelling', name: 'Spelling Correction', tracks: ['ssc'], weight: 1, phase: 1, sub: 'Commonly misspelt words.' },
      { id: 'e_voice_narration', name: 'Active–Passive & Direct–Indirect', tracks: ['ssc'], weight: 2, phase: 2, sub: 'Voice change of all tenses, narration rules.' },
      { id: 'e_word_usage', name: 'Word Usage / Odd Sentence / Column Match', tracks: ['bank'], weight: 1, phase: 2, sub: 'New-pattern bank questions.' },
      { id: 'e_descriptive', name: 'Descriptive Writing (Essay & Letter)', tracks: ['bank'], weight: 1, phase: 2, sub: 'IBPS PO / SBI PO Mains: 250-word essay, 150-word formal letter. Practise twice a week from Week 9.' }
    ]
  },
  {
    id: 'ga', name: 'General Awareness / General Studies', icon: '🌏',
    topics: [
      { id: 'g_history', name: 'History (Ancient, Medieval, Modern)', tracks: ['ssc'], weight: 3, phase: 1, sub: 'Indus Valley, Vedic, Maurya, Gupta, Delhi Sultanate, Mughals, freedom struggle.' },
      { id: 'g_polity', name: 'Indian Polity & Constitution', tracks: ['ssc', 'bank'], weight: 3, phase: 1, sub: 'Articles, schedules, amendments, Parliament, judiciary, constitutional bodies.' },
      { id: 'g_geography', name: 'Geography (India & World)', tracks: ['ssc'], weight: 3, phase: 1, sub: 'Physical, rivers, soils, climate, national parks, world geography.' },
      { id: 'g_economy', name: 'Indian Economy', tracks: ['ssc', 'bank'], weight: 2, phase: 2, sub: 'National income, planning, NITI Aayog, inflation, budget, taxes.' },
      { id: 'g_science', name: 'General Science (Physics, Chemistry, Biology)', tracks: ['ssc'], weight: 3, phase: 2, sub: 'Units, laws, everyday chemistry, human body, diseases, vitamins.' },
      { id: 'g_static', name: 'Static GK', tracks: ['ssc', 'bank'], weight: 2, phase: 1, sub: 'Dances, festivals, national parks, books & authors, awards, first in India, HQs, currencies.' },
      { id: 'g_culture', name: 'Art & Culture', tracks: ['ssc'], weight: 1, phase: 2, sub: 'Music, instruments, temples, paintings, UNESCO sites.' },
      { id: 'g_sports', name: 'Sports', tracks: ['ssc', 'bank'], weight: 1, phase: 2, sub: 'Trophies, players per side, venues, recent events.' }
    ]
  },
  {
    id: 'banking', name: 'Banking & Financial Awareness', icon: '🏦',
    topics: [
      { id: 'b_rbi', name: 'RBI & Monetary Policy', tracks: ['bank'], weight: 3, phase: 1, sub: 'RBI functions, repo/reverse repo, CRR/SLR, MSF, MPC, OMO, inflation targeting.' },
      { id: 'b_terms', name: 'Banking Terms & Concepts', tracks: ['bank'], weight: 3, phase: 1, sub: 'NPA, CASA, KYC, cheques, NEFT/RTGS/IMPS/UPI, Basel norms, MCLR.' },
      { id: 'b_history', name: 'Banking History & Structure', tracks: ['bank'], weight: 2, phase: 1, sub: 'Nationalisation, RRBs, payment banks, small finance banks, mergers.' },
      { id: 'b_institutions', name: 'Financial Institutions & Regulators', tracks: ['bank'], weight: 2, phase: 2, sub: 'NABARD, SIDBI, EXIM, SEBI, IRDAI, PFRDA, NPCI, international bodies and HQs.' },
      { id: 'b_schemes', name: 'Government Schemes & Financial Inclusion', tracks: ['bank'], weight: 2, phase: 2, sub: 'PMJDY, Mudra, APY, PMJJBY, PMSBY, Stand-Up India, priority sector.' },
      { id: 'b_markets', name: 'Financial Markets & Insurance', tracks: ['bank'], weight: 1, phase: 2, sub: 'Money vs capital market, T-bills, indices, insurance basics.' },
      { id: 'b_acts', name: 'Banking Acts & Laws', tracks: ['bank'], weight: 1, phase: 2, sub: 'Banking Regulation Act 1949, NI Act, SARFAESI, IBC.' }
    ]
  },
  {
    id: 'computer', name: 'Computer Knowledge', icon: '💻',
    topics: [
      { id: 'c_fundamentals', name: 'Computer Fundamentals & Hardware', tracks: ['bank', 'ssc'], weight: 2, phase: 2, sub: 'Generations, CPU, memory, I/O devices, number systems.' },
      { id: 'c_software', name: 'Software & Operating Systems', tracks: ['bank', 'ssc'], weight: 2, phase: 2, sub: 'System vs application software, OS functions, file systems.' },
      { id: 'c_office', name: 'MS Office & Shortcuts', tracks: ['bank', 'ssc'], weight: 2, phase: 2, sub: 'Word, Excel, PowerPoint features; keyboard shortcuts.' },
      { id: 'c_internet', name: 'Internet & Networking', tracks: ['bank', 'ssc'], weight: 2, phase: 2, sub: 'LAN/WAN, protocols, IP, email, browsers, web terms.' },
      { id: 'c_security', name: 'Cyber Security', tracks: ['bank', 'ssc'], weight: 1, phase: 2, sub: 'Malware types, phishing, firewall, encryption.' },
      { id: 'c_dbms', name: 'DBMS & Misc', tracks: ['bank'], weight: 1, phase: 2, sub: 'Database basics, keys, SQL terms, abbreviations.' }
    ]
  },
  {
    id: 'current', name: 'Current Affairs', icon: '📰',
    topics: [
      { id: 'ca_daily', name: 'Current Affairs (last 6–8 months)', tracks: ['bank', 'ssc'], weight: 3, phase: 1, sub: 'Daily 20–30 min: appointments, awards, summits, sports, economy & banking news, schemes, reports & indices. Revise monthly PDFs. Not in the question bank because it changes every day. Add your own questions under My Progress → My questions.' }
    ]
  }
];

window.Syllabus = (function () {
  const topicMap = {};
  SYLLABUS.forEach(s => s.topics.forEach(t => { t.subject = s.id; topicMap[t.id] = t; }));
  return {
    subjects: SYLLABUS,
    subject(id) { return SYLLABUS.find(s => s.id === id); },
    topic(id) { return topicMap[id]; },
    allTopics() { return Object.keys(topicMap).map(k => topicMap[k]); },
    topicsFor(subjectId, track) {
      const s = SYLLABUS.find(x => x.id === subjectId);
      if (!s) return [];
      return s.topics.filter(t => !track || t.tracks.indexOf(track) >= 0);
    }
  };
})();
