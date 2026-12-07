// Procedural question generators. Each returns { q, options, answer, explanation, check? }.
// `check` lets tests.html verify the answer independently.
(function () {
  const U = QB.U, R = U.rnd, P = U.pick, N = U.num;

  function make(q, correct, distractors, explanation, fmt, check) {
    const o = U.options(correct, distractors, 5, fmt);
    return { q, options: o.options, answer: o.answer, explanation, check };
  }
  function near(c, step) {
    step = step || Math.max(1, Math.round(Math.abs(c) * 0.05));
    return U.shuffle([c + step, c - step, c + 2 * step, c - 2 * step, c + 3 * step, c + 5 * step]);
  }
  const rs = n => '₹' + N(n);
  const pc = n => N(n) + '%';
  const tryGen = fn => { for (let i = 0; i < 200; i++) { const r = fn(); if (r) return r; } throw new Error('generator failed'); };

  // ================= QUANT =================

  QB.registerGen('q_simplification', () => tryGen(() => {
    const t = R(1, 6);
    if (t === 1) {
      const p = 4 * R(2, 24), a = 25 * R(4, 40), b = R(11, 29), c = R(6, 19), e = R(3, 12), d = e * R(4, 25);
      const v = p * a / 100 + b * c - d / e;
      return make(`${p}% of ${a} + ${b} × ${c} − ${d} ÷ ${e} = ?`, v, near(v, R(2, 6)),
        `${p}% of ${a} = ${p * a / 100}; ${b} × ${c} = ${b * c}; ${d} ÷ ${e} = ${d / e}. So ${p * a / 100} + ${b * c} − ${d / e} = ${v}.`, null,
        { expr: `${p}/100*${a}+${b}*${c}-${d}/${e}` });
    }
    if (t === 2) {
      const a = R(15, 45), b = R(5, a - 3), c = R(3, 12), v = (a + b) * c;
      return make(`(${a}² − ${b}²) ÷ (${a} − ${b}) × ${c} = ?`, v, near(v, c),
        `a² − b² = (a + b)(a − b), so the division leaves (${a} + ${b}) = ${a + b}; × ${c} = ${v}.`, null,
        { expr: `(${a}**2-${b}**2)/(${a}-${b})*${c}` });
    }
    if (t === 3) {
      const s = R(12, 35), k = R(3, 15), m = R(4, 12), x = R(10, 99), v = s * k + m * m * m - x;
      return make(`√${s * s} × ${k} + ${m}³ − ${x} = ?`, v, near(v, R(2, 8)),
        `√${s * s} = ${s}; ${s} × ${k} = ${s * k}; ${m}³ = ${m * m * m}. Total = ${s * k} + ${m * m * m} − ${x} = ${v}.`, null,
        { expr: `Math.sqrt(${s * s})*${k}+${m}**3-${x}` });
    }
    if (t === 4) {
      const ans = R(6, 40), a = R(4, 18), b = P([10, 20, 25, 40, 50, 60, 75]), c = 20 * R(5, 40);
      const tt = b * c / 100, d = ans * a - tt;
      if (d <= 0) return null;
      return make(`? × ${a} = ${b}% of ${c} + ${d}`, ans, near(ans, 1),
        `${b}% of ${c} = ${tt}. ${tt} + ${d} = ${tt + d}. ? = ${tt + d} ÷ ${a} = ${ans}.`, null,
        { expr: `(${b}/100*${c}+${d})/${a}` });
    }
    if (t === 5) {
      const d1 = P([3, 4, 5, 7, 8, 9]), d2 = P([3, 4, 5, 7, 8, 9]), n1 = R(1, d1 - 1), n2 = R(1, d2 - 1), x = d1 * d2 * R(3, 20);
      const v = n1 * n2 * x / (d1 * d2);
      return make(`${n1}/${d1} of ${n2}/${d2} of ${x} = ?`, v, near(v, Math.max(1, Math.round(v / 10))),
        `${n2}/${d2} of ${x} = ${n2 * x / d2}; ${n1}/${d1} of that = ${v}.`, null,
        { expr: `${n1}/${d1}*${n2}/${d2}*${x}` });
    }
    const p1 = 5 * R(2, 19), a = 20 * R(5, 50), p2 = 5 * R(2, 19), b = 20 * R(5, 50), v = p1 * a / 100 + p2 * b / 100;
    return make(`${p1}% of ${a} + ${p2}% of ${b} = ?`, v, near(v, 5),
      `${p1}% of ${a} = ${p1 * a / 100}; ${p2}% of ${b} = ${p2 * b / 100}; sum = ${v}.`, null,
      { expr: `${p1}/100*${a}+${p2}/100*${b}` });
  }));

  function fuzz(n) {
    const d = R(1, 9) / 100 * (Math.random() < 0.5 ? -1 : 1);
    return (n + d).toFixed(2);
  }
  function spread(c) {
    return [Math.round(c * 1.12), Math.round(c * 0.88), Math.round(c * 1.25), Math.round(c * 0.76), Math.round(c * 1.4)];
  }
  // Only accept an approximation question if the rounded answer is clearly the closest option to the exact value.
  function approxQ(q, v, expl, expr) {
    const exact = Function('"use strict"; return (' + expr + ')')();
    const r = make(q, v, spread(v), expl, null, { expr, approx: true });
    const vals = r.options.map(Number);
    const ok = vals.every((x, i) => i === r.answer || Math.abs(x - exact) > Math.abs(vals[r.answer] - exact) * 1.5 + 0.5);
    return ok ? r : null;
  }
  QB.registerGen('q_approximation', () => tryGen(() => {
    const t = R(1, 3);
    if (t === 1) {
      const A = R(12, 40), B = R(8, 25), C = R(20, 150), a = fuzz(A), b = fuzz(B), c = fuzz(C), v = A * B - C;
      if (v < 60) return null;
      return approxQ(`${a} × ${b} − ${c} ≈ ?`, v, `Round each number: ${A} × ${B} − ${C} = ${A * B} − ${C} = ${v}.`, `${a}*${b}-${c}`);
    }
    if (t === 2) {
      const p = P([10, 20, 25, 40, 50, 60, 75, 80]), n = 40 * R(5, 40), m = R(10, 99);
      const ps = (p + (Math.random() < 0.5 ? -0.03 : 0.02)).toFixed(2), ns = fuzz(n), ms = fuzz(m), v = p * n / 100 + m;
      return approxQ(`${ps}% of ${ns} + ${ms} ≈ ?`, v, `≈ ${p}% of ${n} + ${m} = ${p * n / 100} + ${m} = ${v}.`, `${ps}/100*${ns}+${ms}`);
    }
    const s = R(11, 30), k = R(5, 25), sq = s * s + P([-3, -2, -1, 1, 2, 3]), ks = (k + 0.98).toFixed(2), v = s * (k + 1);
    return approxQ(`√${sq} × ${ks} ≈ ?`, v, `√${sq} ≈ ${s} (since ${s}² = ${s * s}); ${ks} ≈ ${k + 1}. ${s} × ${k + 1} = ${v}.`, `Math.sqrt(${sq})*${ks}`);
  }));

  const SERIES = [
    () => { const s = R(5, 60), d = R(2, 9), k = R(1, 6); const t = [s]; for (let i = 0; i < 5; i++) t.push(t[i] + d + k * i); return { t, rule: `Differences increase by ${k}: +${d}, +${d + k}, +${d + 2 * k}, …` }; },
    () => { const s = R(2, 12), m = R(2, 3), c = R(-3, 5); const t = [s]; for (let i = 0; i < 5; i++) t.push(t[i] * m + c); return { t, rule: `Each term = previous × ${m} ${c >= 0 ? '+ ' + c : '− ' + (-c)}` }; },
    () => { const s = R(2, 7); const t = [s]; for (let i = 0; i < 5; i++) t.push(t[i] * (i + 1) + (i + 1)); return { t, rule: 'Pattern ×1+1, ×2+2, ×3+3, ×4+4, ×5+5' }; },
    () => { const n0 = R(2, 10), c = P([-1, 1, 2, -2, 0]); const t = []; for (let i = 0; i < 6; i++) t.push((n0 + i) * (n0 + i) + c); return { t, rule: `Terms are n² ${c >= 0 ? '+ ' + c : '− ' + (-c)} for n = ${n0}, ${n0 + 1}, …` }; },
    () => { const s = R(5, 50), n0 = R(1, 5); const t = [s]; for (let i = 0; i < 5; i++) t.push(t[i] + (n0 + i) * (n0 + i)); return { t, rule: `Add consecutive squares: +${n0}², +${n0 + 1}², +${n0 + 2}², …` }; },
    () => { const s = 32 * R(1, 4); const t = [s]; for (let i = 0; i < 5; i++) t.push(t[i] * 1.5); return { t, rule: 'Each term = previous × 1.5' }; },
    () => { const a = R(1, 9), b = R(2, 12); const t = [a, b]; for (let i = 0; i < 4; i++) t.push(t[i] + t[i + 1]); return { t, rule: 'Each term = sum of the previous two terms' }; },
    () => { const s = R(5, 20), c = R(1, 9); const t = [s]; for (let i = 0; i < 5; i++) t.push(t[i] * 2 - c); return { t, rule: `Each term = previous × 2 − ${c}` }; }
  ];
  QB.registerGen('q_number_series', () => tryGen(() => {
    const { t, rule } = P(SERIES)();
    if (new Set(t).size !== t.length) return null;
    if (Math.random() < 0.65) {
      const k = R(1, 5), ans = t[k];
      const shown = t.map((x, i) => i === k ? '?' : x).join(', ');
      const step = Math.max(1, Math.round(Math.abs(ans) * 0.04));
      return make(`Find the missing number: ${shown}`, ans, near(ans, step), `${rule}. Series: ${t.join(', ')}.`);
    }
    const w = R(1, 5), shownT = t.slice();
    const delta = P([1, 2, 3, 4, 5, -1, -2, -3]);
    shownT[w] = t[w] + delta;
    if (new Set(shownT).size !== shownT.length) return null;
    const options = shownT.slice(1).map(String);
    return { q: `Find the wrong number in the series: ${shownT.join(', ')}`, options, answer: w - 1, explanation: `${rule}. ${shownT[w]} should be ${t[w]}.` };
  }));

  // Quadratic comparison
  function polyStr(a, b, c, v) {
    let s = (a === 1 ? '' : a === -1 ? '−' : a) + v + '²';
    if (b) s += (b > 0 ? ' + ' : ' − ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + v;
    if (c) s += (c > 0 ? ' + ' : ' − ') + Math.abs(c);
    return s + ' = 0';
  }
  function quadFrom() {
    const r1 = P([-9, -8, -7, -6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const a = P([1, 1, 2, 3]);
    let m;
    do { m = R(-12, 12); } while (m === 0 || (a > 1 && m % a === 0 && Math.random() < 0.7));
    return { coef: [a, -(m + a * r1), r1 * m], roots: [r1, m / a] };
  }
  const QREL = ['x > y', 'x < y', 'x ≥ y', 'x ≤ y', 'x = y or relationship cannot be established'];
  function relation(X, Y) {
    const minX = Math.min(...X), maxX = Math.max(...X), minY = Math.min(...Y), maxY = Math.max(...Y);
    if (minX > maxY) return 0;
    if (maxX < minY) return 1;
    if (minX === maxX && minY === maxY && minX === minY) return 4;
    if (minX >= maxY) return 2;
    if (maxX <= minY) return 3;
    return 4;
  }
  QB.registerGen('q_quadratic', () => {
    const e1 = quadFrom();
    let e2 = quadFrom();
    if (Math.random() < 0.25) {
      // share an extreme root to create ≥ / ≤ cases
      const r = P(e1.roots), other = R(-9, 9) || 1;
      e2 = { coef: [1, -(r + other), r * other], roots: [r, other] };
      if (!Number.isInteger(r)) e2 = quadFrom();
    }
    const ans = relation(e1.roots, e2.roots);
    const fr = x => Number.isInteger(x) ? String(x) : N(x);
    return {
      q: `I. ${polyStr(e1.coef[0], e1.coef[1], e1.coef[2], 'x')}\nII. ${polyStr(e2.coef[0], e2.coef[1], e2.coef[2], 'y')}\nCompare x and y.`,
      options: QREL.slice(), answer: ans,
      explanation: `x = ${e1.roots.map(fr).join(', ')}; y = ${e2.roots.map(fr).join(', ')}. Compare every x with every y → ${QREL[ans]}.`,
      check: { quad: [e1.coef, e2.coef] }
    };
  });

  QB.registerGen('q_number_system', () => tryGen(() => {
    const t = R(1, 4);
    if (t === 1) {
      const set = U.shuffle([4, 5, 6, 8, 9, 10, 12, 15, 16, 18, 20, 24]).slice(0, 3);
      const l = set.reduce((x, y) => U.lcm(x, y)), r = R(1, Math.min(...set) - 1), v = l + r;
      return make(`What is the least number which, when divided by ${set.join(', ')}, leaves remainder ${r} in each case?`, v,
        [l, l - r, 2 * l + r, l + r + 1, v + set[0]], `LCM(${set.join(', ')}) = ${l}. Required number = LCM + remainder = ${l} + ${r} = ${v}.`);
    }
    if (t === 2) {
      const h = R(3, 15); let x, y;
      do { x = R(2, 12); y = R(2, 12); } while (x === y || U.gcd(x, y) !== 1);
      const prod = h * h * x * y, l = h * x * y;
      return make(`The product of two numbers is ${prod} and their HCF is ${h}. Find their LCM.`, l, [l * 2, prod / (x || 1), l + h, l - h, h * h],
        `HCF × LCM = product of the numbers, so LCM = ${prod} ÷ ${h} = ${l}.`);
    }
    if (t === 3) {
      const a = R(12, 99), n = R(20, 200), u = a % 10;
      const cyc = []; let p = u;
      do { cyc.push(p); p = (p * u) % 10; } while (p !== cyc[0] && cyc.length < 4);
      const d = cyc[(n - 1) % cyc.length];
      const options = U.shuffle(Array.from(new Set([d, (d + 1) % 10, (d + 3) % 10, (d + 7) % 10, (d + 5) % 10]))).slice(0, 4).map(String);
      if (options.indexOf(String(d)) < 0) options[0] = String(d);
      return { q: `What is the unit digit of ${a}^${n}?`, options, answer: options.indexOf(String(d)), explanation: `Unit digit of ${a} is ${u}; its powers cycle as ${cyc.join(', ')} (length ${cyc.length}). ${n} mod ${cyc.length} = ${n % cyc.length || cyc.length} → unit digit ${d}.` };
    }
    const h = R(7, 40);
    let ms;
    do { ms = [R(3, 30), R(3, 30), R(3, 30)]; } while (U.gcd(U.gcd(ms[0], ms[1]), ms[2]) !== 1 || new Set(ms).size < 3);
    const r = R(1, Math.min(h - 1, 9)), nums = ms.map(m => h * m + r);
    return make(`Find the greatest number which divides ${nums.join(', ')} leaving the same remainder ${r} in each case.`, h, [h * 2, h - 1, h + r, nums[0] - nums[1] > 0 ? nums[0] - nums[1] : h + 3],
      `Subtract the remainder: ${nums.map(x => x - r).join(', ')}. Their HCF = ${h}.`);
  }));

  QB.registerGen('q_percentage', () => tryGen(() => {
    const t = R(1, 5);
    if (t === 1) {
      const p = P([20, 25, 50, 60, 100, 150, 40, 30]), v = p * 100 / (100 + p);
      return make(`A's income is ${p}% more than B's. By what percent is B's income less than A's?`, v, [p, p - 5, v + 5, 100 - p > 0 ? 100 - p : v + 10, v - 5].filter(x => x > 0), `Take B = 100, A = ${100 + p}. B is less by ${p}/${100 + p} × 100 = ${N(v)}%.`, pc);
    }
    if (t === 2) {
      const a = P([10, 20, 25, 30, 40, 50]), b = P([10, 20, 25, 30, 40]), v = a - b - a * b / 100;
      const f = x => (x >= 0 ? N(x) + '% increase' : N(-x) + '% decrease');
      return make(`The price of an item is first increased by ${a}% and then decreased by ${b}%. What is the net change?`, v, [a - b, a - b + a * b / 100, -v, v + 2, v - 2], `Net = a − b − ab/100 = ${a} − ${b} − ${a * b / 100} = ${N(v)}%.`, f);
    }
    if (t === 3) {
      const r = P([5, 10, 20]), base = r === 5 ? 400 * R(5, 60) : 100 * R(20, 200), v = base * (1 + r / 100) * (1 + r / 100);
      return make(`The population of a town is ${base}. It increases by ${r}% every year. What will it be after 2 years?`, Math.round(v), [base + 2 * base * r / 100, Math.round(v * 1.05), Math.round(v * 0.95), Math.round(v + base * r / 100)], `${base} × (1 + ${r}/100)² = ${N(v)}.`);
    }
    if (t === 4) {
      const x = P([10, 20, 25, 40, 50]), y = P([20, 25, 40, 50, 75, 80]), A = 40 * R(5, 50);
      if (x === y) return null;
      const B = x * A / y;
      if (!Number.isInteger(B)) return null;
      return make(`If ${x}% of A = ${y}% of B and A = ${A}, find B.`, B, [y * A / x, B + 10, B - 10, A], `B = ${x} × ${A} ÷ ${y} = ${B}.`);
    }
    const M = 100 * R(3, 10), p = R(25, 35), q = R(p + 5, p + 20), f = R(5, 40);
    const pass = p * M / 100 + f, g = q * M / 100 - pass;
    if (g <= 0 || !Number.isInteger(pass) || !Number.isInteger(g)) return null;
    return make(`A student scoring ${p}% fails by ${f} marks, while another scoring ${q}% gets ${g} marks more than the pass mark. Find the maximum marks.`, M, [M + 100, M - 100, pass, M + 50], `(${q}% − ${p}%) of max = ${f} + ${g} = ${f + g}. Max = ${f + g} × 100 ÷ ${q - p} = ${M}.`);
  }));

  QB.registerGen('q_profit_loss', () => tryGen(() => {
    const t = R(1, 5);
    const pl = x => (x >= 0 ? N(x) + '% profit' : N(-x) + '% loss');
    if (t === 1) {
      const m = P([20, 25, 30, 40, 50, 60]), d = P([10, 12, 15, 20, 25]), v = ((1 + m / 100) * (1 - d / 100) - 1) * 100;
      return make(`A shopkeeper marks goods ${m}% above cost price and gives a ${d}% discount. Find the profit or loss percent.`, v, [m - d, v + 2, v - 2, m - d + 3, -v], `Take CP = 100 → MP = ${100 + m} → SP = ${100 + m} × ${(100 - d) / 100} = ${N(100 + v)}. Result = ${pl(v)}.`, pl);
    }
    if (t === 2) {
      const l = P([5, 8, 10, 12, 15, 20]), g = P([5, 8, 10, 12, 15, 20]), CP = 100 * R(3, 40), x = CP * (l + g) / 100;
      return make(`An article is sold at a loss of ${l}%. Had it been sold for ${rs(x)} more, there would have been a gain of ${g}%. Find the cost price.`, CP, [CP + 100, CP - 100, x * 10, CP * 1.1], `${rs(x)} = (${l} + ${g})% of CP → CP = ${x} × 100 ÷ ${l + g} = ${rs(CP)}.`, rs);
    }
    if (t === 3) {
      const w = P([800, 900, 750, 960, 950, 875, 920]), v = (1000 - w) / w * 100;
      return make(`A dishonest dealer claims to sell at cost price but uses a ${w} g weight instead of 1 kg. Find his gain percent.`, v, [(1000 - w) / 10, v + 2, v - 1.5, (1000 - w) / 1000 * 100 + 1], `Gain = error ÷ (true value − error) × 100 = ${1000 - w}/${w} × 100 = ${N(v)}%.`, pc);
    }
    if (t === 4) {
      const A = R(10, 35), B = R(8, 40);
      if (A === B) return null;
      const v = (A - B) / B * 100;
      return make(`The cost price of ${A} articles equals the selling price of ${B} articles. Find the profit or loss percent.`, v, [(A - B) / A * 100, -v, v + 5, (A - B)], `Let each CP = 1. SP of ${B} = ${A} → profit/loss = (${A} − ${B})/${B} × 100 = ${pl(v)}.`, pl);
    }
    const CP = 20 * R(10, 150), p = P([10, 15, 20, 25, 30, 40]), SP = CP * (100 + p) / 100;
    return make(`By selling an article for ${rs(SP)}, a man gains ${p}%. Find the cost price.`, CP, [SP * (100 - p) / 100, CP + 20, CP - 20, SP - p], `CP = SP × 100 ÷ (100 + ${p}) = ${SP} × 100 ÷ ${100 + p} = ${rs(CP)}.`, rs);
  }));

  QB.registerGen('q_si_ci', () => tryGen(() => {
    const t = R(1, 4);
    if (t === 1) {
      const Pp = 500 * R(2, 40), r = P([4, 5, 6, 8, 10, 12, 15]), y = R(2, 6), v = Pp * r * y / 100;
      return make(`Find the simple interest on ${rs(Pp)} at ${r}% per annum for ${y} years.`, v, [v * 1.1, v + Pp * r / 100, v - Pp * r / 100, Pp * r / 100], `SI = P × R × T ÷ 100 = ${Pp} × ${r} × ${y} ÷ 100 = ${rs(v)}.`, rs);
    }
    if (t === 2) {
      const [r, mult] = P([[10, 100], [20, 25], [5, 400], [15, 400], [8, 625], [12, 625]]);
      const Pp = mult * R(10, 60), v = Pp * ((1 + r / 100) ** 2 - 1);
      return make(`Find the compound interest on ${rs(Pp)} at ${r}% per annum for 2 years, compounded annually.`, Math.round(v * 100) / 100, [Pp * r * 2 / 100, v + Pp * r / 100 / 10, v * 1.1, v - 50], `CI = P[(1 + r/100)² − 1] = ${Pp} × ${N((1 + r / 100) ** 2 - 1)} = ${rs(v)}.`, rs, { expr: `${Pp}*((1+${r}/100)**2-1)` });
    }
    if (t === 3) {
      const [r, mult] = P([[10, 100], [5, 400], [20, 25], [4, 625]]);
      const Pp = mult * R(5, 80), d = Pp * r * r / 10000;
      if (Math.random() < 0.5)
        return make(`Find the difference between compound and simple interest on ${rs(Pp)} at ${r}% per annum for 2 years.`, d, [d * 2, d + r, Pp * r / 100, d * r / 10], `For 2 years, CI − SI = P(r/100)² = ${Pp} × (${r}/100)² = ${rs(d)}.`, rs);
      return make(`The difference between CI and SI on a sum at ${r}% per annum for 2 years is ${rs(d)}. Find the sum.`, Pp, [Pp * 2, Pp + mult, Pp - mult, d * 100], `P = difference × (100/r)² = ${d} × ${(100 / r) ** 2} = ${rs(Pp)}.`, rs);
    }
    const r = P([5, 8, 10, 12.5, 20, 25]), k = P([2, 3]), n = (k - 1) * 100 / r;
    return make(`In how many years will a sum become ${k} times itself at ${r}% per annum simple interest?`, n, [100 / r, n + 2, n * 2, n - 1].filter(x => x > 0), `Interest needed = ${k - 1} × P = P × ${r} × T ÷ 100 → T = ${(k - 1) * 100}/${r} = ${N(n)} years.`, x => N(x) + ' years');
  }));

  QB.registerGen('q_ratio', () => tryGen(() => {
    const t = R(1, 4);
    if (t === 1) {
      const a = R(1, 9), b = R(1, 9), c = R(1, 9), u = 10 * R(10, 300), total = (a + b + c) * u;
      return make(`${rs(total)} is divided among A, B and C in the ratio ${a} : ${b} : ${c}. Find B's share.`, b * u, [a * u, c * u, (b + 1) * u, total / 3], `B = ${b}/${a + b + c} × ${total} = ${rs(b * u)}.`, rs);
    }
    if (t === 2) {
      const x = 1000 * R(2, 20), y = 1000 * R(2, 20), m = R(2, 8);
      const pa = 12 * x, pb = (12 - m) * y, g = U.gcd(pa, pb), p = pa / g, q = pb / g;
      if (p + q > 60) return null;
      const k = R(50, 600) * 10, profit = (p + q) * k;
      return make(`A starts a business with ${rs(x)}. After ${m} months B joins with ${rs(y)}. Out of a year-end profit of ${rs(profit)}, what is B's share?`, q * k, [p * k, profit / 2, (q + 1) * k, y * profit / (x + y)], `Capital × time: A = ${x} × 12, B = ${y} × ${12 - m} → ${p} : ${q}. B = ${q}/${p + q} × ${profit} = ${rs(q * k)}.`, rs);
    }
    if (t === 3) {
      const a = R(2, 7), b = R(a + 1, 11);
      if (U.gcd(a, b) !== 1) return null;
      const u = R(3, 15), k = R(2, 20);
      let c = a * u + k, d = b * u + k; const g = U.gcd(c, d); c /= g; d /= g;
      if (c === a && d === b || d > 40) return null;
      return make(`Two numbers are in the ratio ${a} : ${b}. If ${k} is added to each, the ratio becomes ${c} : ${d}. Find the larger number.`, b * u, [a * u, b * u + k, (b + 1) * u, a * u + b * u], `Let the numbers be ${a}x and ${b}x. (${a}x + ${k}) : (${b}x + ${k}) = ${c} : ${d} → x = ${u}. Larger = ${b * u}.`);
    }
    const kk = R(2, 6), x = R(1, 6), y = R(x + 1, 9), a = kk * x * x, b = kk * y * y, v = kk * x * y;
    return make(`Find the mean proportional between ${a} and ${b}.`, v, [(a + b) / 2, v + kk, b * b / a, v * 2], `Mean proportional = √(${a} × ${b}) = √${a * b} = ${v}.`);
  }));

  QB.registerGen('q_average', () => tryGen(() => {
    const t = R(1, 4);
    if (t === 1) {
      const n = R(10, 40), A = R(10, 16), d = 1, v = A + d * (n + 1);
      return make(`The average age of ${n} students is ${A} years. When the teacher's age is included, the average increases by ${d} year. Find the teacher's age.`, v, [A + n, v + 1, v - 1, A + n + 2], `Teacher = new average + n × increase = (${A} + ${d}) + ${n} × ${d} = ${v} years.`, x => N(x) + ' years');
    }
    if (t === 2) {
      const n = R(5, 20), w = R(45, 80), d = P([0.5, 1, 1.5, 2, 2.5]), v = w + n * d;
      return make(`The average weight of ${n} persons increases by ${d} kg when a person weighing ${w} kg is replaced by a new person. Find the new person's weight.`, v, [w + d, w - n * d, v + n, v + 2], `New weight = old + n × increase = ${w} + ${n} × ${d} = ${N(v)} kg.`, x => N(x) + ' kg');
    }
    if (t === 3) {
      const n = R(10, 80), kind = P(['natural', 'even', 'odd']), v = kind === 'natural' ? (n + 1) / 2 : kind === 'even' ? n + 1 : n;
      return make(`Find the average of the first ${n} ${kind} numbers.`, v, [n, n + 1, n / 2, (n + 1) / 2, n + 2, n - 1].filter(x => x !== v), `Average of first n natural numbers = (n + 1)/2; even = n + 1; odd = n. Answer = ${N(v)}.`);
    }
    const c = P([3, 5, 7]), A = R(15, 80) | 1, step = 2, v = A + (c - 1) / 2 * step;
    return make(`The average of ${c} consecutive odd numbers is ${A}. Find the largest of them.`, v, [A + c - 1, v - 2, v + 2, A + c], `Consecutive odd numbers are symmetric about the average. Largest = ${A} + ${(c - 1) / 2} × 2 = ${v}.`);
  }));

  QB.registerGen('q_ages', () => tryGen(() => {
    const a = R(1, 7), b = R(a + 1, 9);
    if (U.gcd(a, b) !== 1) return null;
    const k = R(2, 8), tt = R(2, 12), future = Math.random() < 0.6;
    let c = future ? a * k + tt : a * k - tt, d = future ? b * k + tt : b * k - tt;
    if (c <= 0) return null;
    const g = U.gcd(c, d); c /= g; d /= g;
    if (d > 15 || (c === a && d === b)) return null;
    const when = future ? `After ${tt} years` : `${tt} years ago`;
    const ask = Math.random() < 0.5 ? 'older' : 'sum';
    const v = ask === 'older' ? b * k : (a + b) * k;
    return make(`The present ages of A and B are in the ratio ${a} : ${b}. ${when}, the ratio ${future ? 'will be' : 'was'} ${c} : ${d}. Find ${ask === 'older' ? "B's present age" : 'the sum of their present ages'}.`, v, [v + a, v - b, v + 5, (a + b) * (k + 1), b * (k + 1)], `Let ages be ${a}x and ${b}x. (${a}x ${future ? '+' : '−'} ${tt}) : (${b}x ${future ? '+' : '−'} ${tt}) = ${c} : ${d} → x = ${k}. A = ${a * k}, B = ${b * k}.`, x => N(x) + ' years');
  }));

  QB.registerGen('q_mixture', () => tryGen(() => {
    const t = R(1, 3);
    if (t === 1) {
      let m = R(1, 6), n = R(1, 6);
      if (U.gcd(m, n) !== 1 || m === n) return null;
      const p1 = R(20, 60), diff = (m + n) * R(2, 10), p2 = p1 + diff, mean = p1 + n * diff / (m + n);
      const correct = `${m} : ${n}`;
      const cand = [`${n} : ${m}`, `${m + 1} : ${n}`, `${m} : ${n + 1}`, `${m + n} : ${n}`, `${m} : ${m + n}`, `${m + 2} : ${n + 1}`, `${m + 1} : ${n + 2}`];
      const set = [correct];
      cand.forEach(c => { if (set.indexOf(c) < 0 && set.length < 5) set.push(c); });
      const opts = U.shuffle(set);
      return { q: `In what ratio must rice at ₹${p1}/kg be mixed with rice at ₹${p2}/kg so that the mixture costs ₹${mean}/kg?`, options: opts, answer: opts.indexOf(correct), explanation: `Alligation: (${p2} − ${mean}) : (${mean} − ${p1}) = ${p2 - mean} : ${mean - p1} = ${m} : ${n}.` };
    }
    if (t === 2) {
      const a = R(2, 9), b = R(1, 6), c = R(b + 1, b + 6);
      if (U.gcd(a, b) !== 1 || U.gcd(a, c) !== 1) return null;
      const u = R(2, 10), V = (a + b) * u, w = u * (c - b);
      return make(`A ${V}-litre mixture has milk and water in the ratio ${a} : ${b}. How much water must be added to make the ratio ${a} : ${c}?`, w, [w + u, w - 1, c * u, V / a], `Milk = ${a * u} L, water = ${b * u} L. For ${a} : ${c}, water must be ${c * u} L. Add ${c * u} − ${b * u} = ${w} L.`, x => N(x) + ' L');
    }
    const [V, x] = P([[40, 4], [50, 5], [80, 8], [100, 10], [60, 12], [20, 4], [50, 10]]), v = V * (1 - x / V) ** 2;
    return make(`A container holds ${V} L of milk. ${x} L is taken out and replaced with water. This is done once more. How much milk is now in the container?`, Math.round(v * 100) / 100, [V - 2 * x, v + x / 2, V * (1 - x / V), v - 1], `Milk left = ${V} × (1 − ${x}/${V})² = ${N(v)} L.`, z => N(z) + ' L', { expr: `${V}*(1-${x}/${V})**2` });
  }));

  function workTriple() {
    for (;;) { const a = R(4, 40), b = R(a + 1, 72); if ((a * b) % (a + b) === 0) return [a, b, a * b / (a + b)]; }
  }
  QB.registerGen('q_time_work', () => tryGen(() => {
    const t = R(1, 5), d = x => N(x) + ' days', h = x => N(x) + ' hours';
    if (t === 1) {
      const [a, b, T] = workTriple();
      return make(`A can finish a work in ${a} days and B in ${b} days. In how many days will they finish it together?`, T, [(a + b) / 2, T + 1, T - 1, T + 2, b - a].filter(x => x > 0), `Together per day = 1/${a} + 1/${b}. Time = ${a} × ${b} ÷ (${a} + ${b}) = ${T} days.`, d, { expr: `1/(1/${a}+1/${b})` });
    }
    if (t === 2) {
      const [a, b, T] = workTriple();
      return make(`A and B together can finish a work in ${T} days. A alone can do it in ${a} days. How long will B alone take?`, b, [b - T, b + a, a + T, b + 2], `1/B = 1/${T} − 1/${a} → B = ${a} × ${T} ÷ (${a} − ${T}) = ${b} days.`, d, { expr: `1/(1/${T}-1/${a})` });
    }
    if (t === 3) {
      const a = R(2, 20), b = R(a + 1, 40);
      if ((a * b) % (b - a) !== 0) return null;
      const v = a * b / (b - a);
      return make(`Pipe A fills a tank in ${a} hours and pipe B empties it in ${b} hours. If both are opened together, in how many hours will the tank be full?`, v, [a * b / (a + b), v + 1, v - 1, b - a].filter(x => x > 0), `Net per hour = 1/${a} − 1/${b}. Time = ${a} × ${b} ÷ (${b} − ${a}) = ${v} hours.`, h, { expr: `1/(1/${a}-1/${b})` });
    }
    if (t === 4) {
      const a = R(6, 30), b = R(6, 40), dd = R(1, a - 1), v = b * (a - dd) / a;
      if (!Number.isInteger(v) || v <= 0) return null;
      return make(`A can do a work in ${a} days and B in ${b} days. A works for ${dd} days and leaves. How many days will B take to finish the remaining work?`, v, [b - dd, v + 1, v - 1, a - dd].filter(x => x > 0), `A does ${dd}/${a} of the work. Remaining ${a - dd}/${a} × ${b} = ${v} days for B.`, d);
    }
    const k = P([2, 3, 4]), T = k * R(2, 10), vB = T * (k + 1);
    return make(`A is ${k} times as efficient as B. Together they finish a work in ${T} days. How many days will B alone take?`, vB, [T * (k + 1) / k, T * k, vB + k, vB - T], `Efficiencies ${k} : 1, total work = ${T} × ${k + 1} = ${vB} units. B alone = ${vB} ÷ 1 = ${vB} days.`, d);
  }));

  QB.registerGen('q_tsd', () => tryGen(() => {
    const t = R(1, 6), sec = x => N(x) + ' s', m = x => N(x) + ' m', kmh = x => N(x) + ' km/h';
    const speeds = [36, 54, 72, 90, 108, 126, 144];
    if (t === 1) {
      const s = P(speeds), mps = s * 5 / 18, tt = R(6, 20), L = mps * tt;
      return make(`A train ${L} m long runs at ${s} km/h. How long will it take to cross a pole?`, tt, [tt + 2, tt - 1, L / s, tt * 2], `${s} km/h = ${s} × 5/18 = ${mps} m/s. Time = ${L} ÷ ${mps} = ${tt} s.`, sec, { expr: `${L}/(${s}*5/18)` });
    }
    if (t === 2) {
      const s = P(speeds), mps = s * 5 / 18, tt = R(15, 40), total = mps * tt, Pl = 10 * R(Math.ceil(total * 0.3 / 10), Math.floor(total * 0.7 / 10)), L = total - Pl;
      if (L < 60) return null;
      return make(`A train running at ${s} km/h crosses a ${Pl} m long platform in ${tt} seconds. Find the length of the train.`, L, [total, L + 50, L - 50, Pl], `Distance = ${mps} × ${tt} = ${total} m = train + platform. Train = ${total} − ${Pl} = ${L} m.`, m);
    }
    if (t === 3) {
      const s1 = P(speeds), s2 = P(speeds.slice(0, 4)), opp = Math.random() < 0.6;
      const rel = opp ? s1 + s2 : s1 - s2;
      if (rel <= 0) return null;
      const relm = rel * 5 / 18, tt = R(8, 40), tot = relm * tt;
      if (!Number.isInteger(tot)) return null;
      const L1 = 10 * R(Math.ceil(tot * 0.3 / 10), Math.floor(tot * 0.6 / 10)), L2 = tot - L1;
      if (L2 < 50) return null;
      return make(`Two trains ${L1} m and ${L2} m long run at ${s1} km/h and ${s2} km/h in ${opp ? 'opposite directions' : 'the same direction'}. How long will they take to cross each other?`, tt, [tot / ((opp ? s1 - s2 : s1 + s2) * 5 / 18 || 1), tt + 3, tt - 2, tt * 2].filter(x => x > 0 && isFinite(x)), `Relative speed = ${s1} ${opp ? '+' : '−'} ${s2} = ${rel} km/h = ${N(relm)} m/s. Time = (${L1} + ${L2}) ÷ ${N(relm)} = ${tt} s.`, sec, { expr: `(${L1}+${L2})/(${rel}*5/18)` });
    }
    if (t === 4) {
      const b = R(6, 20), s = R(1, b - 2), D = U.lcm(b + s, b - s) * R(1, 2), t1 = D / (b + s), t2 = D / (b - s);
      if (D > 200) return null;
      const askB = Math.random() < 0.5;
      return make(`A boat covers ${D} km downstream in ${t1} hours and the same distance upstream in ${t2} hours. Find the speed of ${askB ? 'the boat in still water' : 'the stream'}.`, askB ? b : s, askB ? [b + s, b - s, s, b + 1] : [b, s + 1, b - s, s * 2], `Downstream speed = ${D}/${t1} = ${b + s}; upstream = ${D}/${t2} = ${b - s}. Boat = (${b + s} + ${b - s})/2 = ${b}; stream = (${b + s} − ${b - s})/2 = ${s} km/h.`, kmh);
    }
    if (t === 5) {
      const [a, b] = P([[40, 60], [30, 60], [20, 30], [45, 90], [36, 45], [60, 90], [24, 40], [12, 18], [30, 45], [40, 80]]), v = 2 * a * b / (a + b);
      return make(`A person goes to a place at ${a} km/h and returns by the same route at ${b} km/h. Find the average speed for the whole journey.`, v, [(a + b) / 2, v + 2, v - 2, (a + b) / 2 + 1], `Equal distances: average speed = 2ab/(a + b) = 2 × ${a} × ${b} ÷ ${a + b} = ${N(v)} km/h.`, kmh, { expr: `2*${a}*${b}/(${a}+${b})` });
    }
    const a = R(20, 60), b = R(20, 60), tt = P([1, 1.5, 2, 2.5, 3, 4]), D = (a + b) * tt;
    return make(`Two cars start at the same time from two cities ${D} km apart and travel towards each other at ${a} km/h and ${b} km/h. After how many hours will they meet?`, tt, [tt + 0.5, tt + 1, D / Math.abs(a - b || 1), tt - 0.5].filter(x => x > 0), `Relative speed = ${a} + ${b} = ${a + b} km/h. Time = ${D} ÷ ${a + b} = ${tt} h.`, x => N(x) + ' hours');
  }));

  QB.registerGen('q_mensuration', () => tryGen(() => {
    const t = R(1, 6);
    if (t === 1) {
      const r = 7 * R(1, 4), h = R(5, 30), v = 22 / 7 * r * r * h;
      return make(`Find the volume of a cylinder with radius ${r} cm and height ${h} cm. (π = 22/7)`, v, [2 * 22 / 7 * r * h, v / 2, v + 22 * r, 22 / 7 * r * h * h], `V = πr²h = 22/7 × ${r}² × ${h} = ${N(v)} cm³.`, x => N(x) + ' cm³');
    }
    if (t === 2) {
      const a = R(2, 9), c = R(1, a - 1 || 1), u = R(2, 12);
      if (U.gcd(a, c) !== 1 || a === c) return null;
      const per = 2 * (a + c) * u, area = a * c * u * u;
      return make(`The length and breadth of a rectangle are in the ratio ${a} : ${c} and its perimeter is ${per} m. Find its area.`, area, [area + u * u, (a + c) * u * u, per * u, area - u], `Sides ${a}x, ${c}x → 2(${a + c})x = ${per} → x = ${u}. Area = ${a * u} × ${c * u} = ${area} m².`, x => N(x) + ' m²');
    }
    if (t === 3) {
      const r = 7 * R(1, 6), C = 44 * r / 7, A = 22 / 7 * r * r;
      return make(`The circumference of a circle is ${C} cm. Find its area. (π = 22/7)`, A, [A * 2, C * r, A + C, 22 / 7 * (r + 7) * (r + 7)], `r = C ÷ 2π = ${C} × 7 ÷ 44 = ${r} cm. Area = 22/7 × ${r}² = ${N(A)} cm².`, x => N(x) + ' cm²');
    }
    if (t === 4) {
      const l = R(4, 20), b = R(3, 15), h = R(2, 12), s = 2 * (l * b + b * h + h * l);
      return make(`Find the total surface area of a cuboid ${l} cm × ${b} cm × ${h} cm.`, s, [l * b * h, s / 2, s + 2 * l, 2 * (l + b) * h], `TSA = 2(lb + bh + hl) = 2(${l * b} + ${b * h} + ${h * l}) = ${s} cm².`, x => N(x) + ' cm²');
    }
    if (t === 5) {
      const d = 2 * R(3, 25), a = d * d / 2;
      return make(`The diagonal of a square is ${d} cm. Find its area.`, a, [d * d, a + d, d * d / 4, 2 * d], `Area = d²/2 = ${d * d}/2 = ${a} cm².`, x => N(x) + ' cm²');
    }
    const r = 7 * R(1, 3), h = 3 * R(2, 10), v = 22 / 7 * r * r * h / 3;
    return make(`Find the volume of a cone with radius ${r} cm and height ${h} cm. (π = 22/7)`, v, [v * 3, v / 2, 22 / 7 * r * h, v + r * h], `V = (1/3)πr²h = 1/3 × 22/7 × ${r}² × ${h} = ${N(v)} cm³.`, x => N(x) + ' cm³');
  }));

  // ================= REASONING =================

  const LETTERS = 'ABCDEFGHJKLMPQRSTUVWZ'.split('');
  const INEQ_OPS = ['>', '≥', '=', '<', '≤'];
  // actual relation between chain[i] and chain[j] (i < j): 'gt','ge','eq','lt','le' or null
  function chainRel(ops, i, j) {
    const seg = ops.slice(i, j);
    const up = seg.every(o => o === '>' || o === '≥' || o === '=');
    const down = seg.every(o => o === '<' || o === '≤' || o === '=');
    if (up && down) return 'eq';
    if (up) return seg.indexOf('>') >= 0 ? 'gt' : 'ge';
    if (down) return seg.indexOf('<') >= 0 ? 'lt' : 'le';
    return null;
  }
  const FLIP = { '>': '<', '<': '>', '≥': '≤', '≤': '≥', '=': '=' };
  const IMPLIES = { gt: ['>', '≥'], ge: ['≥'], eq: ['=', '≥', '≤'], lt: ['<', '≤'], le: ['≤'] };
  QB.registerGen('r_inequality', () => tryGen(() => {
    const n = R(5, 6), L = U.shuffle(LETTERS).slice(0, n);
    const ops = []; for (let i = 0; i < n - 1; i++) ops.push(P(INEQ_OPS));
    const statement = L.map((x, i) => x + (i < n - 1 ? ' ' + ops[i] + ' ' : '')).join('');
    const truth = (i, j, op) => { // claim chain[i] op chain[j]
      if (i > j) { [i, j] = [j, i]; op = FLIP[op]; }
      const r = chainRel(ops, i, j);
      return !!r && IMPLIES[r].indexOf(op) >= 0;
    };
    const fmtC = (i, j, op) => `${L[i]} ${op} ${L[j]}`;
    let c1, c2, ans;
    if (Math.random() < 0.3) {
      // either–or on the same pair
      const i = R(0, n - 2), j = R(i + 1, n - 1), r = chainRel(ops, i, j);
      let pair;
      if (r === 'ge') pair = [['>', '=']];
      else if (r === 'le') pair = [['<', '=']];
      else if (r === null) pair = [['≥', '<'], ['≤', '>']];
      else return null;
      const [o1, o2] = P(pair);
      const swap = Math.random() < 0.5;
      c1 = swap ? [j, i, FLIP[o1]] : [i, j, o1];
      c2 = swap ? [j, i, FLIP[o2]] : [i, j, o2];
      if (Math.random() < 0.5) [c1, c2] = [c2, c1];
      ans = 2;
    } else {
      const mk = () => { const i = R(0, n - 1); let j; do { j = R(0, n - 1); } while (j === i); return [i, j, P(INEQ_OPS)]; };
      c1 = mk(); c2 = mk();
      // avoid accidental either–or: never ask two conclusions about the same pair here
      if ((c1[0] === c2[0] && c1[1] === c2[1]) || (c1[0] === c2[1] && c1[1] === c2[0])) return null;
      const t1 = truth(...c1), t2 = truth(...c2);
      ans = t1 && t2 ? 4 : t1 ? 0 : t2 ? 1 : 3;
    }
    const why = c => { const t = truth(...c); return `${fmtC(...c)} is ${t ? 'definitely true' : 'not definitely true'}`; };
    return {
      q: `Statement: ${statement}\nConclusions:\nI. ${fmtC(...c1)}\nII. ${fmtC(...c2)}`,
      options: ['Only I is true', 'Only II is true', 'Either I or II is true', 'Neither I nor II is true', 'Both I and II are true'],
      answer: ans,
      explanation: ans === 2 ? `Neither conclusion is definite alone, but they involve the same pair and together cover every possibility → Either I or II.` : `${why(c1)}; ${why(c2)}. Follow the chain between the two letters: a definite relation exists only if all signs point the same way.`,
      check: { ineq: { letters: L, ops, c1, c2 } }
    };
  }));

  const WORDS = ['PENCIL', 'MARKET', 'FLOWER', 'GARDEN', 'SILVER', 'PLANET', 'BRIDGE', 'CANDLE', 'WINTER', 'FOREST', 'BANKER', 'TICKET', 'MOTHER', 'SCHOOL', 'NATION', 'POCKET', 'ORANGE', 'BUTTER', 'LADDER', 'STREAM', 'CREDIT', 'DEPOSIT', 'CHEQUE', 'MONEY', 'TRAIN', 'PAPER', 'LIGHT', 'WATER', 'EARTH', 'CLOUD'];
  const shift = (w, k) => w.split('').map(c => String.fromCharCode((c.charCodeAt(0) - 65 + k + 26 * 10) % 26 + 65)).join('');
  const opp = w => w.split('').map(c => String.fromCharCode(155 - c.charCodeAt(0))).join('');
  const pos = c => c.charCodeAt(0) - 64;
  QB.registerGen('r_coding', () => tryGen(() => {
    const [w1, w2] = U.shuffle(WORDS).slice(0, 2), t = R(1, 4);
    if (t === 1) {
      const k = P([-3, -2, -1, 1, 2, 3, 4]), c1 = shift(w1, k), ans = shift(w2, k);
      return make(`If ${w1} is coded as ${c1}, how is ${w2} coded?`, ans, [shift(w2, k + 1), shift(w2, k - 1), shift(w2, -k), ans.split('').reverse().join('')], `Each letter moves ${k > 0 ? '+' + k : k} in the alphabet: ${w2} → ${ans}.`, x => x);
    }
    if (t === 2) {
      const c1 = opp(w1), ans = opp(w2);
      return make(`If ${w1} is written as ${c1}, how is ${w2} written?`, ans, [shift(w2, 1), opp(w2).split('').reverse().join(''), shift(ans, 1), shift(ans, -1)], `Each letter is replaced by its opposite letter (A↔Z, B↔Y, …; position sum 27): ${w2} → ${ans}.`, x => x);
    }
    if (t === 3) {
      const k = P([1, 2, -1]), c1 = shift(w1.split('').reverse().join(''), k), ans = shift(w2.split('').reverse().join(''), k);
      return make(`If ${w1} is coded as ${c1}, how is ${w2} coded?`, ans, [shift(w2, k), shift(w2.split('').reverse().join(''), k + 1), w2.split('').reverse().join(''), shift(ans, -2)], `Reverse the word, then shift each letter by ${k > 0 ? '+' + k : k}: ${w2} → ${w2.split('').reverse().join('')} → ${ans}.`, x => x);
    }
    const s1 = w1.split('').reduce((s, c) => s + pos(c), 0), s2 = w2.split('').reduce((s, c) => s + pos(c), 0);
    return make(`If ${w1} = ${s1}, then ${w2} = ?`, s2, [s2 + 1, s2 - 2, s2 + w2.length, s2 - w2.length], `Code = sum of alphabet positions. ${w2}: ${w2.split('').map(pos).join(' + ')} = ${s2}.`);
  }));

  const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  QB.registerGen('r_alphanumeric', () => tryGen(() => {
    const t = R(1, 3);
    if (t === 1) {
      const m = R(3, 24), fromLeft = Math.random() < 0.5, k = R(2, 9), dirRight = Math.random() < 0.5;
      const base = fromLeft ? m : 27 - m, target = dirRight ? base + k : base - k;
      if (target < 1 || target > 26) return null;
      const ans = ALPHA[target - 1];
      const opts = U.shuffle(Array.from(new Set([ans, ALPHA[(target) % 26], ALPHA[(target + 24) % 26], ALPHA[(27 - target) - 1], ALPHA[(base - 1)]]))).slice(0, 5);
      if (opts.indexOf(ans) < 0) return null;
      return { q: `In the English alphabet, which letter is ${k}th to the ${dirRight ? 'right' : 'left'} of the ${m}th letter from the ${fromLeft ? 'left' : 'right'}?`, options: opts, answer: opts.indexOf(ans), explanation: `${m}th from the ${fromLeft ? 'left' : 'right'} = ${ALPHA[base - 1]} (position ${base}). ${dirRight ? '+' : '−'}${k} → position ${target} = ${ans}.` };
    }
    if (t === 2) {
      const w = P(WORDS), sorted = w.split('').sort().join('');
      if (new Set(w).size !== w.length) return null;
      let same = 0; for (let i = 0; i < w.length; i++) if (w[i] === sorted[i]) same++;
      return make(`If the letters of the word ${w} are arranged in alphabetical order, how many letters will remain at the same position?`, same, [same + 1, same + 2, same - 1 >= 0 ? same - 1 : 4, 3].filter(x => x >= 0), `Alphabetical order: ${sorted}. Letters in the same place: ${same}.`, x => x === 0 ? 'None' : String(x));
    }
    const c = ALPHA[R(0, 25)], o = String.fromCharCode(155 - c.charCodeAt(0));
    const cands = [ALPHA[(pos(o)) % 26], ALPHA[(pos(o) + 24) % 26], ALPHA[(pos(c)) % 26], ALPHA[(pos(c) + 24) % 26], c];
    const dist = []; cands.concat(U.shuffle(ALPHA.split(''))).forEach(x => { if (x !== o && dist.indexOf(x) < 0 && dist.length < 4) dist.push(x); });
    return make(`What is the opposite letter of ${c} in the English alphabet (A ↔ Z)?`, o, dist, `Opposite letters add up to 27: ${c} = ${pos(c)}, so opposite = ${27 - pos(c)} = ${o}.`, x => x);
  }));

  const DIRS = ['North', 'East', 'South', 'West'];
  function dirName(dx, dy) {
    if (dx === 0 && dy === 0) return 'At the starting point';
    const ns = dy > 0 ? 'North' : dy < 0 ? 'South' : '', ew = dx > 0 ? 'East' : dx < 0 ? 'West' : '';
    return ns && ew ? ns + '-' + ew : ns || ew;
  }
  QB.registerGen('r_direction', () => tryGen(() => {
    let h = R(0, 3), x = 0, y = 0;
    const steps = R(3, 5), parts = [];
    for (let i = 0; i < steps; i++) {
      const d = 5 * R(1, 6);
      if (i > 0) { const right = Math.random() < 0.5; h = (h + (right ? 1 : 3)) % 4; parts.push(`turns ${right ? 'right' : 'left'} and walks ${d} m`); }
      else parts.push(`walks ${d} m towards ${DIRS[h]}`);
      x += [0, 1, 0, -1][h] * d; y += [1, 0, -1, 0][h] * d;
    }
    const dist = Math.sqrt(x * x + y * y);
    if (!Number.isInteger(dist) || dist === 0) return null;
    const correct = `${dist} m, ${dirName(x, y)}`;
    const wrong = [`${Math.abs(x) + Math.abs(y)} m, ${dirName(x, y)}`, `${dist} m, ${dirName(-x, -y)}`, `${dist} m, ${dirName(y, x) === dirName(x, y) ? dirName(-y, x) : dirName(y, x)}`, `${dist + 5} m, ${dirName(x, y)}`, `${dist} m, ${dirName(x, -y)}`];
    const opts = [correct];
    wrong.forEach(wr => { if (opts.indexOf(wr) < 0 && opts.length < 5) opts.push(wr); });
    const sh = U.shuffle(opts);
    return { q: `Ravi ${parts.join(', then ')}. How far and in which direction is he from the starting point?`, options: sh, answer: sh.indexOf(correct), explanation: `Net movement: ${x >= 0 ? x + ' m East' : -x + ' m West'}, ${y >= 0 ? y + ' m North' : -y + ' m South'}. Distance = √(${x}² + ${y}²) = ${dist} m, direction ${dirName(x, y)}.` };
  }));

  QB.registerGen('r_order_ranking', () => tryGen(() => {
    const t = R(1, 3);
    if (t === 1) {
      const p = R(5, 30), q = R(5, 30), v = p + q - 1;
      return make(`In a row of students, Meena is ${p}th from the left and ${q}th from the right. How many students are in the row?`, v, [p + q, p + q - 2, p + q + 1, Math.max(p, q) * 2]
        , `Total = left rank + right rank − 1 = ${p} + ${q} − 1 = ${v}.`);
    }
    if (t === 2) {
      const n = R(20, 60), p = R(3, n - 2), v = n - p + 1;
      return make(`In a class of ${n} students, Arun's rank is ${p}th from the top. What is his rank from the bottom?`, v, [n - p, v + 1, n - p + 2, p], `Rank from bottom = total − rank from top + 1 = ${n} − ${p} + 1 = ${v}.`);
    }
    const n = R(25, 60), p = R(4, 15), q = R(4, 15);
    if (p + q >= n) return null;
    const v = n - p - q;
    return make(`In a row of ${n} people, A is ${p}th from the left and B is ${q}th from the right. How many people are between A and B?`, v, [v + 1, v - 1, v + 2, n - p], `People between = total − (A's position from left + B's position from right) = ${n} − ${p + q} = ${v}.`);
  }));

  QB.registerGen('r_series', () => tryGen(() => {
    const k = R(2, 3), steps = []; for (let i = 0; i < k; i++) steps.push(P([-3, -2, -1, 1, 2, 3, 4, 5]));
    const start = []; for (let i = 0; i < k; i++) start.push(R(0, 25));
    const groups = [];
    for (let g = 0; g < 5; g++) groups.push(start.map((s, i) => ALPHA[((s + steps[i] * g) % 26 + 26) % 26]).join(''));
    const ans = groups[4];
    const shown = groups.slice(0, 4).join(', ') + ', ?';
    const dist = [start.map((s, i) => ALPHA[((s + steps[i] * 4 + 1) % 26 + 26) % 26]).join(''),
      start.map((s, i) => ALPHA[((s + steps[i] * 5) % 26 + 26) % 26]).join(''),
      ans.split('').reverse().join(''),
      start.map((s, i) => ALPHA[((s + steps[i] * 4 + (i === 0 ? 1 : 0)) % 26 + 26) % 26]).join('')];
    // extra fallbacks so options stay distinct even for symmetric groups like "RR, SS, TT"
    for (let j = 2; j < 8; j++) dist.push(start.map((s, i) => ALPHA[((s + steps[i] * 4 + (i === j % k ? j : -1)) % 26 + 26) % 26]).join(''));
    return make(`Find the next term: ${shown}`, ans, dist, `Position-wise steps: ${steps.map(s => (s > 0 ? '+' : '') + s).join(', ')}. Next term = ${ans}.`, x => x);
  }));
})();
