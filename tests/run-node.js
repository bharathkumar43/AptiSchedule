// Run the same checks headlessly: node tests/run-node.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const mem = {};
const ctx = {
  console, Math, Date, JSON, Set, Map, Array, Object, String, Number, Function, parseInt, parseFloat, isFinite, setTimeout, clearTimeout, setInterval, clearInterval,
  localStorage: { getItem: k => mem[k] || null, setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } },
  document: { addEventListener() {}, getElementById() { return null; }, querySelectorAll() { return []; } },
  location: { hash: '' }, history: { replaceState() {} }, addEventListener() {}
};
ctx.window = ctx;
vm.createContext(ctx);
const files = ['js/core.js', 'js/storage.js', 'js/qbank.js', 'data/exams.js', 'data/syllabus.js', 'data/q_quant.js', 'data/q_reasoning.js', 'data/q_english.js', 'data/q_gk.js', 'data/q_banking.js', 'data/q_computer.js', 'js/generators.js', 'js/analytics.js', 'js/feedback.js', 'js/schedule.js', 'js/practice.js', 'js/mock.js', 'js/syllabus.js', 'js/progress.js', 'js/dontmiss.js', 'tests/checks.js'];
for (const f of files) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
const res = ctx.runChecks((ok, name, detail) => console.log((ok === 'warn' ? 'WARN ' : ok ? 'PASS ' : 'FAIL ') + name + (detail ? '\n     ' + String(detail).split('\n').join('\n     ') : '')));
const failed = res.filter(r => !r.ok).length;
console.log(failed ? `\n${failed} FAILED` : `\nALL ${res.length} CHECKS PASSED`);
process.exit(failed ? 1 : 0);
