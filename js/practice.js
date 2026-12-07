/* ==========================================================================
   Module 5: Level 0 Pre-Check + 10-Level × 3-Stage Arena + My Mistake Vault
   ========================================================================== */
(function () {
  document.addEventListener('DOMContentLoaded', () => {
    const LL = window.LogLab;

    const STAGE_GOAL = 3; // 3 correct answers per stage to earn a star
    const VAULT_CLEARS_NEEDED = 2; // Solve correctly twice to graduate from Mistake Vault

    const STAGE_META = [
      { id: 1, key: 'warmup', label: 'Warm-Up', desc: 'Gentle foundation' },
      { id: 2, key: 'core', label: 'Core Exam', desc: 'O Level standard' },
      { id: 3, key: 'boss', label: 'Boss Challenge', desc: 'Exam-grade twist' }
    ];

    const LEVEL_ZERO = {
      id: 0,
      name: 'Indices & Quadratics Pre-Check',
      band: 'Pre-Req',
      helpTab: 'explorer',
      helpLabel: 'Power ↔ Log Explorer',
      module: 'M1'
    };

    const LEVELS = [
      { id: 1, name: 'Power ↔ Log Basics', band: 'Beginner', helpTab: 'explorer', helpLabel: 'Power ↔ Log Explorer', module: 'M1' },
      { id: 2, name: 'Negatives & Roots', band: 'Beginner', helpTab: 'explorer', helpLabel: 'Explorer Presets', module: 'M1' },
      { id: 3, name: 'Common (lg) & Natural (ln)', band: 'Foundation', helpTab: 'laws', helpLabel: 'Natural Log Sandbox', module: 'M4' },
      { id: 4, name: 'Product & Quotient Laws', band: 'Foundation', helpTab: 'laws', helpLabel: 'Laws Sandbox', module: 'M2' },
      { id: 5, name: 'Power Law & p, q Drills', band: 'Core', helpTab: 'laws', helpLabel: 'Laws & Trap Clinic', module: 'M2' },
      { id: 6, name: 'Change of Base & Swap', band: 'Core', helpTab: 'laws', helpLabel: 'Change of Base Lab', module: 'M3' },
      { id: 7, name: 'Simple Log & Exp Equations', band: 'Exam', helpTab: 'walkthroughs', helpLabel: 'Equation Tutor', module: 'M6' },
      { id: 8, name: 'Multi-Log & Domain Traps', band: 'Exam', helpTab: 'walkthroughs', helpLabel: 'Equation Tutor', module: 'M6' },
      { id: 9, name: 'Hidden Quadratics & Simul.', band: 'Add Math', helpTab: 'walkthroughs', helpLabel: 'Equation Tutor', module: 'M6' },
      { id: 10, name: 'Calculus & Word Problems', band: 'Add Math', helpTab: 'applications', helpLabel: 'Applications & Calculus', module: 'M8' }
    ];

    const getLevelInfo = id => (id === 0 ? LEVEL_ZERO : LEVELS[id - 1]);
    const pick = arr => arr[Math.floor(Math.random() * arr.length)];

    function evalLinearPQ(raw, pVal, qVal) {
      if (!raw || typeof raw !== 'string') return NaN;
      let s = raw.trim().toLowerCase().replace(/\s+/g, '').replace(/−/g, '-');
      if (!s) return NaN;
      s = s.replace(/(\d)([pq(])/g, '$1*$2').replace(/\)([pq\d(])/g, ')*$1');
      if (!/^[0-9pq+\-*/().]+$/.test(s)) return NaN;
      try {
        // eslint-disable-next-line no-new-func
        const fn = new Function('p', 'q', `"use strict"; return (${s});`);
        const val = fn(pVal, qVal);
        return Number.isFinite(val) ? val : NaN;
      } catch {
        return NaN;
      }
    }

    function parseRootList(raw) {
      return raw
        .split(/[,;]+|\bor\b/i)
        .map(part => LL.parseNumericInput(part.replace(/^[xyu]\s*=\s*/i, '')))
        .filter(n => Number.isFinite(n))
        .sort((a, b) => a - b);
    }

    function numQ(prompt, answer, disp, hints, solution, opts = {}) {
      return {
        prompt,
        formatHint: opts.formatHint || 'Enter an exact integer, fraction (e.g. 1/2), or decimal.',
        answer,
        tol: opts.tol || null,
        answerDisplay: disp || LL.fmtNum(answer, 4),
        type: 'number',
        tag: opts.tag || null,
        hints,
        solution,
        diagnose: opts.diagnose || (() => null)
      };
    }

    // ---- 33-Band Problem Bank (Level 0 + Levels 1-10 × 3 Stages) ----
    function buildBank(level, stage) {
      // LEVEL 0: Indices & Quadratics Pre-Check (Root-Cause Fix)
      if (level === 0) {
        if (stage === 1) {
          const item = pick([
            { prompt: 'Find <strong>k</strong> if <span class="math-expr">2<sup>3</sup> &times; 2<sup>4</sup> = 2<sup>k</sup></span>', ans: 7, h1: 'Multiplying powers with the SAME base adds their exponents.', h2: 'a^m × a^n = a^(m + n) ⇒ 3 + 4.', sol: '2^(3+4) = 2⁷ ⇒ <strong>k = 7</strong>.' },
            { prompt: 'Find <strong>k</strong> if <span class="math-expr">5<sup>6</sup> &divide; 5<sup>2</sup> = 5<sup>k</sup></span>', ans: 4, h1: 'Dividing powers with the SAME base subtracts their exponents.', h2: 'a^m ÷ a^n = a^(m − n) ⇒ 6 − 2.', sol: '5^(6−2) = 5⁴ ⇒ <strong>k = 4</strong>.' },
            { prompt: 'Find <strong>k</strong> if <span class="math-expr">(3<sup>2</sup>)<sup>4</sup> = 3<sup>k</sup></span>', ans: 8, h1: 'A power raised to a power multiplies the exponents.', h2: '(a^m)^n = a^(m × n) ⇒ 2 × 4.', sol: '3^(2×4) = 3⁸ ⇒ <strong>k = 8</strong>.' },
            { prompt: 'Evaluate <span class="math-expr">7<sup>0</sup></span>', ans: 1, h1: 'Any non-zero number raised to the power 0 equals 1!', h2: 'a⁰ = 1 (which is why log_a(1) = 0!).', sol: '7⁰ = <strong>1</strong>.' },
            { prompt: 'Evaluate <span class="math-expr">2<sup>5</sup></span>', ans: 32, h1: 'Multiply 2 by itself 5 times.', h2: '2 × 2 × 2 × 2 × 2 = 32.', sol: '2⁵ = <strong>32</strong>.' },
            { prompt: 'Evaluate <span class="math-expr">3<sup>4</sup></span>', ans: 81, h1: 'Multiply 3 by itself 4 times.', h2: '3² = 9, so 3⁴ = 9 × 9.', sol: '3⁴ = <strong>81</strong>.' }
          ]);
          return numQ(item.prompt, item.ans, String(item.ans), [item.h1, item.h2, 'Enter the exact integer.'], [item.sol], { tag: 'Index Law' });
        }
        if (stage === 2) {
          const item = pick([
            { prompt: 'Evaluate <span class="math-expr">2<sup>&minus;3</sup></span>', ans: 1 / 8, disp: '1/8', h1: 'A negative exponent means reciprocal: a^(−n) = 1 / a^n.', h2: '2⁻³ = 1 / 2³ = 1/8.', sol: '2⁻³ = <strong>1/8</strong>.' },
            { prompt: 'Evaluate <span class="math-expr">3<sup>&minus;2</sup></span>', ans: 1 / 9, disp: '1/9', h1: 'Use a^(−n) = 1 / a^n.', h2: '3⁻² = 1 / 3² = 1/9.', sol: '3⁻² = <strong>1/9</strong>.' },
            { prompt: 'Evaluate <span class="math-expr">9<sup>1/2</sup></span>', ans: 3, disp: '3', h1: 'Power 1/2 means square root: a^(1/2) = √a.', h2: '√9 = 3.', sol: '9^(1/2) = √9 = <strong>3</strong>.' },
            { prompt: 'Evaluate <span class="math-expr">8<sup>1/3</sup></span>', ans: 2, disp: '2', h1: 'Power 1/3 means cube root: a^(1/3) = ∛a.', h2: '2³ = 8, so ∛8 = 2.', sol: '8^(1/3) = <strong>2</strong>.' },
            { prompt: 'Evaluate <span class="math-expr">4<sup>3/2</sup></span>', ans: 8, disp: '8', h1: 'Take the square root (denominator 2) first, then cube (numerator 3)!', h2: '(√4)³ = 2³ = 8.', sol: '4^(3/2) = 2³ = <strong>8</strong>.' },
            { prompt: 'Evaluate <span class="math-expr">27<sup>2/3</sup></span>', ans: 9, disp: '9', h1: 'Take the cube root first (∛27 = 3), then square it.', h2: '3² = 9.', sol: '27^(2/3) = (∛27)² = <strong>9</strong>.' },
            { prompt: 'Evaluate <span class="math-expr">16<sup>&minus;1/2</sup></span>', ans: 0.25, disp: '1/4', h1: 'Combine reciprocal (minus) and square root (1/2).', h2: '1 / √16 = 1/4.', sol: '16^(−1/2) = <strong>1/4</strong>.' }
          ]);
          return numQ(item.prompt, item.ans, item.disp, [item.h1, item.h2, 'Enter as a clean integer or fraction like 1/8.'], [item.sol], {
            tag: 'Negative / Fractional Index',
            diagnose: u => u < 0 ? 'Careful! A negative exponent does NOT make the answer negative—it makes a positive fraction (1 / a^n)!' : null
          });
        }
        // Level 0 Stage 3 Boss: Factoring Quadratics & Base Rewriting (prep for Levels 8-9!)
        if (Math.random() < 0.7) {
          const item = pick([
            { eq: 'x² − 5x + 4 = 0', roots: [1, 4], disp: '1, 4', h2: 'Find two numbers multiplying to +4 and adding to −5: −1 and −4.', sol: '(x − 1)(x − 4) = 0 ⇒ <strong>x = 1, 4</strong>.' },
            { eq: 'x² − 2x − 8 = 0', roots: [-2, 4], disp: '-2, 4', h2: 'Two numbers multiplying to −8 and adding to −2: −4 and +2.', sol: '(x − 4)(x + 2) = 0 ⇒ <strong>x = −2, 4</strong>.' },
            { eq: 'u² − 6u + 8 = 0', roots: [2, 4], disp: '2, 4', h2: 'Factor into (u − 2)(u − 4) = 0.', sol: '<strong>u = 2, 4</strong>.' },
            { eq: 'u² − 4u − 5 = 0', roots: [-1, 5], disp: '-1, 5', h2: 'Factor into (u − 5)(u + 1) = 0.', sol: '<strong>u = −1, 5</strong>.' }
          ]);
          return {
            prompt: `Factor and solve the quadratic (used in log equations!): <span class="math-expr">${item.eq}</span>`,
            formatHint: 'Enter BOTH roots separated by a comma (e.g. -2, 4).',
            roots: item.roots,
            answerDisplay: item.disp,
            type: 'roots',
            tag: 'Quadratic Factoring',
            hints: ['Factor into two brackets (x + a)(x + b) = 0.', item.h2, 'Set each bracket equal to 0 and list both roots.'],
            solution: [item.sol],
            diagnose: () => null
          };
        } else {
          const item = pick([
            { eq: '4<sup>x</sup> = 2<sup>kx</sup>', ans: 2, h2: '4 = 2², so 4^x = (2²)^x = 2^(2x).', sol: 'k = 2.' },
            { eq: '8<sup>x</sup> = 2<sup>kx</sup>', ans: 3, h2: '8 = 2³, so 8^x = (2³)^x = 2^(3x).', sol: 'k = 3.' },
            { eq: '9<sup>x</sup> = 3<sup>kx</sup>', ans: 2, h2: '9 = 3², so 9^x = (3²)^x = 3^(2x).', sol: 'k = 2.' }
          ]);
          return numQ(
            `Rewrite in a smaller base — find <strong>k</strong> if <span class="math-expr">${item.eq}</span>`,
            item.ans, String(item.ans),
            ['Replace the bigger base with a power of the smaller base.', item.h2, 'Compare the exponents on both sides.'],
            [`<strong>${item.sol}</strong>`],
            { tag: 'Index Law' }
          );
        }
      }

      // LEVEL 1: Power <-> Log Basics
      if (level === 1) {
        if (stage === 1) {
          const pairs = [[2, 2], [2, 3], [2, 4], [3, 2], [3, 3], [4, 2], [5, 2], [10, 2], [10, 3], [2, 0], [5, 0], [7, 1], [3, 1]];
          const [b, x] = pick(pairs);
          const y = Math.pow(b, x);
          return numQ(
            `Evaluate <span class="math-expr">log<sub>${b}</sub>(${y})</span>`,
            x, String(x),
            [
              `Ask: "${b} raised to what power equals ${y}?"`,
              x === 0 ? 'Special rule: any valid base to the power 0 equals 1!' : x === 1 ? 'Special rule: b¹ = b, so log_b(b) = 1!' : `Count how many times you multiply ${b} by itself to reach ${y}.`,
              `${b}<sup>${x}</sup> = ${y}, so log<sub>${b}</sub>(${y}) = ?`
            ],
            [`Rewrite in index form: ${b}<sup>x</sup> = ${y} = ${b}<sup>${x}</sup>.`, `Therefore, <strong>x = ${x}</strong>.`],
            {
              tag: 'Power ↔ Log Conversion',
              formatHint: 'Enter a whole number (0, 1, 2, 3, ...).',
              diagnose: u => Math.abs(u - y / b) < 0.01 && u !== x ? `Careful: logs find the EXPONENT, not ${y} ÷ ${b}!` : null
            }
          );
        }
        if (stage === 2) {
          if (Math.random() < 0.55) {
            const [b, x] = pick([[2, 5], [3, 4], [4, 3], [5, 3], [6, 2], [2, 6]]);
            const y = Math.pow(b, x);
            return numQ(
              `Find <strong>y</strong> if <span class="math-expr">log<sub>${b}</sub>(y) = ${x}</span>`,
              y, String(y),
              ['Convert log form back to exponential form: log_b(y) = x ↔ y = b^x.', `Here y = ${b}<sup>${x}</sup>.`, `Multiply ${b} by itself ${x} times.`],
              [`y = ${b}<sup>${x}</sup> = <strong>${y}</strong>.`],
              { tag: 'Power ↔ Log Conversion', diagnose: u => u === b * x ? `Watch out! It is ${b}<sup>${x}</sup> (power), NOT ${b} × ${x}!` : null }
            );
          } else {
            const [b, x] = pick([[2, 3], [3, 2], [4, 2], [5, 2], [6, 2], [2, 4], [3, 3]]);
            const y = Math.pow(b, x);
            return numQ(
              `Find the positive base <strong>b</strong> if <span class="math-expr">log<sub>b</sub>(${y}) = ${x}</span>`,
              b, String(b),
              [`Rewrite in exponential form: b<sup>${x}</sup> = ${y}.`, `Which positive number raised to power ${x} equals ${y}?`, `Take the ${x === 2 ? 'square' : x === 3 ? 'cube' : x + 'th'} root of ${y}.`],
              [`b<sup>${x}</sup> = ${y} ⇒ <strong>b = ${b}</strong>.`],
              { tag: 'Power ↔ Log Conversion', formatHint: 'Enter a positive integer base.' }
            );
          }
        }
        const boss = pick([
          { prompt: 'Evaluate <span class="math-expr">log₂(16) + log₃(9)</span>', ans: 6, h1: 'Evaluate each logarithm separately first.', h2: 'log₂(16) = 4 and log₃(9) = 2.', sol: '4 + 2 = 6.' },
          { prompt: 'Evaluate <span class="math-expr">log₅(125) − log₄(1)</span>', ans: 3, h1: 'Evaluate each term separately.', h2: 'log₅(125) = 3 and log₄(1) = 0.', sol: '3 − 0 = 3.' },
          { prompt: 'Evaluate <span class="math-expr">2 · log₂(8) − log₇(7)</span>', ans: 5, h1: 'Find log₂(8) and log₇(7) first.', h2: 'log₂(8) = 3 and log₇(7) = 1.', sol: '2(3) − 1 = 5.' },
          { prompt: 'Find base <strong>b</strong> if <span class="math-expr">log<sub>b</sub>(64) = 3</span>', ans: 4, h1: 'Convert to index form: b³ = 64.', h2: 'Find the cube root of 64.', sol: '4³ = 64 ⇒ b = 4.' },
          { prompt: 'Find <strong>y</strong> if <span class="math-expr">log₃(y + 1) = 3</span>', ans: 26, h1: 'Convert to index form: y + 1 = 3³.', h2: 'y + 1 = 27.', sol: 'y = 27 − 1 = 26.' }
        ]);
        return numQ(boss.prompt, boss.ans, String(boss.ans), [boss.h1, boss.h2, 'Finish the final arithmetic step carefully.'], [boss.sol], { tag: 'Power ↔ Log Conversion' });
      }

      // LEVEL 2: Negatives & Fractional Powers
      if (level === 2) {
        if (stage === 1) {
          const [b, negX] = pick([[2, -1], [2, -2], [2, -3], [3, -1], [3, -2], [5, -1], [5, -2], [10, -1], [10, -2]]);
          const den = Math.pow(b, -negX);
          return numQ(
            `Evaluate <span class="math-expr">log<sub>${b}</sub>(1/${den})</span>`,
            negX, String(negX),
            [`Since 1/${den} is a fraction less than 1, the exponent must be NEGATIVE.`, `First find ${b}^? = ${den}, then put a minus sign in front.`, `${b}<sup>${negX}</sup> = 1/${b}<sup>${-negX}</sup> = 1/${den}.`],
            [`1/${den} = ${b}<sup>${negX}</sup> ⇒ <strong>${negX}</strong>.`],
            {
              tag: 'Sign / Reciprocal',
              formatHint: 'Enter a negative integer (e.g. -2).',
              diagnose: u => u === -negX ? `Almost! You forgot the minus sign—1/${den} is a reciprocal, so the exponent is ${negX}.` : null
            }
          );
        }
        if (stage === 2) {
          const item = pick([
            { b: 9, y: '3', ans: 0.5, disp: '1/2', h2: '√9 = 3, and square root is power 1/2.' },
            { b: 16, y: '4', ans: 0.5, disp: '1/2', h2: '√16 = 4 = 16^(1/2).' },
            { b: 25, y: '5', ans: 0.5, disp: '1/2', h2: '√25 = 5 = 25^(1/2).' },
            { b: 8, y: '2', ans: 1 / 3, disp: '1/3', h2: '∛8 = 2 = 8^(1/3).' },
            { b: 27, y: '3', ans: 1 / 3, disp: '1/3', h2: '∛27 = 3 = 27^(1/3).' },
            { b: 2, y: '1/16', ans: -4, disp: '-4', h2: '1/16 = 1/2⁴ = 2⁻⁴.' },
            { b: 3, y: '1/27', ans: -3, disp: '-3', h2: '1/27 = 1/3³ = 3⁻³.' }
          ]);
          return numQ(
            `Evaluate <span class="math-expr">log<sub>${item.b}</sub>(${item.y})</span>`,
            item.ans, item.disp,
            [`Rewrite ${item.y} as a power of ${item.b}.`, item.h2, 'Read off the exponent directly.'],
            [`${item.b}<sup>${item.disp}</sup> = ${item.y} ⇒ <strong>${item.disp}</strong>.`],
            {
              tag: 'Fractional / Negative Log',
              formatHint: 'Enter a fraction like 1/2, 1/3, or a negative integer.',
              diagnose: u => Math.abs(u - 1 / item.ans) < 0.02 ? `Flipped! ${item.b} is bigger than ${item.y}, so the power is a fraction (${item.disp}), not ${Math.round(1 / item.ans)}.` : null
            }
          );
        }
        const item = pick([
          { expr: 'log₄(8)', ans: 1.5, disp: '3/2', h1: 'Write both 4 and 8 as powers of 2.', h2: '4^x = 8 ⇒ (2²)^x = 2³ ⇒ 2x = 3.', sol: '2x = 3 ⇒ x = 3/2.' },
          { expr: 'log₉(27)', ans: 1.5, disp: '3/2', h1: 'Write both 9 and 27 as powers of 3.', h2: '3^(2x) = 3³ ⇒ 2x = 3.', sol: 'x = 3/2.' },
          { expr: 'log₈(1/4)', ans: -2 / 3, disp: '-2/3', h1: 'Write 8 = 2³ and 1/4 = 2⁻².', h2: '(2³)^x = 2⁻² ⇒ 3x = −2.', sol: 'x = −2/3.' },
          { expr: 'log₉(1/27)', ans: -1.5, disp: '-3/2', h1: 'Write 9 = 3² and 1/27 = 3⁻³.', h2: '3^(2x) = 3⁻³ ⇒ 2x = −3.', sol: 'x = −3/2.' },
          { expr: 'log₀.₅(8)', ans: -3, disp: '-3', h1: 'Notice 0.5 = 1/2 = 2⁻¹.', h2: '(2⁻¹)^x = 2³ ⇒ −x = 3.', sol: 'x = −3.' },
          { expr: 'log₀.₂₅(2)', ans: -0.5, disp: '-1/2', h1: 'Notice 0.25 = 1/4 = 2⁻².', h2: '(2⁻²)^x = 2¹ ⇒ −2x = 1.', sol: 'x = −1/2.' }
        ]);
        return numQ(`Evaluate exactly: <span class="math-expr">${item.expr}</span>`, item.ans, item.disp, [item.h1, item.h2, 'Solve the linear equation for x.'], [item.sol], { tag: 'Fractional / Negative Log', formatHint: 'Enter an exact fraction (e.g. 3/2 or -2/3).' });
      }

      // LEVEL 3: Common Logs (lg) & Natural Logs (ln & e)
      if (level === 3) {
        if (stage === 1) {
          const item = pick([
            { expr: 'lg(100)', ans: 2, h1: 'lg means log base 10.', h2: '100 = 10².' },
            { expr: 'lg(10000)', ans: 4, h1: 'lg means log base 10.', h2: 'Count the zeros: 10000 = 10⁴.' },
            { expr: 'lg(1)', ans: 0, h1: 'lg means log base 10.', h2: '10⁰ = 1.' },
            { expr: 'ln(e)', ans: 1, h1: 'ln means log base e.', h2: 'e¹ = e.' },
            { expr: 'ln(e⁵)', ans: 5, h1: 'ln and e^x cancel directly.', h2: 'ln(e^k) = k.' },
            { expr: 'e^(ln 7)', ans: 7, h1: 'e^(ln y) cancels directly for y > 0.', h2: 'e^(ln 7) = 7.' }
          ]);
          return numQ(`Evaluate <span class="math-expr">${item.expr}</span>`, item.ans, String(item.ans), [item.h1, item.h2, 'Simplify directly to a single number.'], [`<strong>${item.expr} = ${item.ans}</strong>.`], { tag: 'Common / Natural Log' });
        }
        if (stage === 2) {
          const item = pick([
            { expr: 'lg(0.001)', ans: -3, disp: '-3', h1: 'Write 0.001 as a power of 10.', h2: '0.001 = 1/1000 = 10⁻³.' },
            { expr: 'lg(√10)', ans: 0.5, disp: '1/2', h1: 'Express √10 using an exponent.', h2: '√10 = 10^(1/2).' },
            { expr: 'ln(1 / e⁴)', ans: -4, disp: '-4', h1: 'Rewrite 1/e⁴ with a negative exponent.', h2: '1/e⁴ = e⁻⁴.' },
            { expr: 'ln(√e)', ans: 0.5, disp: '1/2', h1: 'Write √e as a fractional power of e.', h2: '√e = e^(1/2).' },
            { expr: 'ln(1 / √e)', ans: -0.5, disp: '-1/2', h1: 'Combine reciprocal (negative) and square root (1/2).', h2: '1/√e = e^(-1/2).' },
            { expr: 'lg(100√10)', ans: 2.5, disp: '5/2', h1: 'Combine powers of 10: 10² × 10^(1/2).', h2: '10^(2 + 0.5) = 10^(2.5).' }
          ]);
          return numQ(`Evaluate exactly: <span class="math-expr">${item.expr}</span>`, item.ans, item.disp, [item.h1, item.h2, 'Apply lg(10^k) = k or ln(e^k) = k.'], [`<strong>${item.expr} = ${item.disp}</strong>.`], { tag: 'Common / Natural Log' });
        }
        const item = pick([
          { expr: 'e^(2 ln 5)', ans: 25, disp: '25', h1: 'Move the 2 inside ln first using the Power Law!', h2: '2 ln 5 = ln(5²) = ln(25).', sol: 'e^(ln 25) = 25.' },
          { expr: 'e^(3 ln 2)', ans: 8, disp: '8', h1: 'Use k ln(a) = ln(a^k) before cancelling e.', h2: '3 ln 2 = ln(2³) = ln(8).', sol: 'e^(ln 8) = 8.' },
          { expr: 'e^(−ln 4)', ans: 0.25, disp: '1/4', h1: 'Move the minus sign inside as power −1.', h2: '−ln 4 = ln(4⁻¹) = ln(1/4).', sol: 'e^(ln(1/4)) = 1/4.' },
          { expr: '10^(2 lg 3)', ans: 9, disp: '9', h1: 'Move 2 inside lg first.', h2: '2 lg 3 = lg(3²) = lg(9).', sol: '10^(lg 9) = 9.' },
          { expr: 'ln(e³ · e⁴) − ln(e²)', ans: 5, disp: '5', h1: 'Simplify inside ln using index laws first.', h2: 'ln(e⁷) − ln(e²) = 7 − 2.', sol: '7 − 2 = 5.' }
        ]);
        return numQ(`Simplify without a calculator: <span class="math-expr">${item.expr}</span>`, item.ans, item.disp, [item.h1, item.h2, 'Now cancel the inverse base and logarithm!'], [item.sol], {
          tag: 'Common / Natural Log',
          diagnose: u => item.expr === 'e^(2 ln 5)' && u === 10 ? 'Trap! 2 ln 5 = ln(5²) = ln(25), NOT ln(2 × 5)!' : null
        });
      }

      // LEVEL 4: Product & Quotient Laws
      if (level === 4) {
        if (stage === 1) {
          const item = pick([
            { expr: 'log₆(4) + log₆(9)', ans: 2, step: 'log₆(4 × 9) = log₆(36) = 2', law: 'Product Law' },
            { expr: 'lg(25) + lg(4)', ans: 2, step: 'lg(25 × 4) = lg(100) = 2', law: 'Product Law' },
            { expr: 'log₄(8) + log₄(2)', ans: 2, step: 'log₄(16) = 2', law: 'Product Law' },
            { expr: 'log₂(24) − log₂(3)', ans: 3, step: 'log₂(24/3) = log₂(8) = 3', law: 'Quotient Law' },
            { expr: 'log₅(50) − log₅(2)', ans: 2, step: 'log₅(25) = 2', law: 'Quotient Law' },
            { expr: 'lg(200) − lg(2)', ans: 2, step: 'lg(100) = 2', law: 'Quotient Law' }
          ]);
          return numQ(`Combine into a single log and evaluate: <span class="math-expr">${item.expr}</span>`, item.ans, String(item.ans), [`Both terms share the same base—apply the ${item.law}.`, 'Plus (+) multiplies arguments; minus (−) divides arguments.', `${item.step.split('=')[0]}= ...`], [`<strong>${item.step}</strong>.`], { tag: 'Log Law' });
        }
        if (stage === 2) {
          const item = pick([
            { expr: 'log₂(6) + log₂(8) − log₂(3)', ans: 4, step: 'log₂((6 × 8) / 3) = log₂(16) = 4' },
            { expr: 'lg(50) + lg(4) − lg(2)', ans: 2, step: 'lg((50 × 4) / 2) = lg(100) = 2' },
            { expr: 'log₃(12) + log₃(9) − log₃(4)', ans: 3, step: 'log₃((12 × 9) / 4) = log₃(27) = 3' },
            { expr: 'log₅(10) + log₅(15) − log₅(6)', ans: 2, step: 'log₅((10 × 15) / 6) = log₅(25) = 2' },
            { expr: 'log₂(48) − log₂(3) − log₂(2)', ans: 3, step: 'log₂(48 / (3 × 2)) = log₂(8) = 3' }
          ]);
          return numQ(`Simplify without a calculator: <span class="math-expr">${item.expr}</span>`, item.ans, String(item.ans), ['Combine all positive log terms in the numerator and subtracted log terms in the denominator.', 'Simplify the fraction inside the single logarithm.', `${item.step.split('=')[0]}= ...`], [`<strong>${item.step}</strong>.`], { tag: 'Log Law' });
        }
        const item = pick([
          { expr: 'log₃(54) − log₃(2) + log₃(1/3)', ans: 2, step: 'log₃((54 / 2) × 1/3) = log₃(9) = 2' },
          { expr: 'lg(250) + lg(40) − lg(10)', ans: 3, step: 'lg((250 × 40) / 10) = lg(1000) = 3' },
          { expr: 'log₂(5) − log₂(40)', ans: -3, step: 'log₂(5/40) = log₂(1/8) = −3' },
          { expr: 'log₄(3) + log₄(12) − log₄(9/4)', ans: 2, step: 'log₄(36 ÷ 9/4) = log₄(16) = 2' },
          { expr: 'lg(0.2) + lg(50)', ans: 1, step: 'lg(0.2 × 50) = lg(10) = 1' }
        ]);
        return numQ(`Evaluate cleanly without a calculator: <span class="math-expr">${item.expr}</span>`, item.ans, String(item.ans), ['Combine every term into one single fraction inside the logarithm.', 'Cancel common factors carefully before taking the log.', `${item.step.split('=')[0]}= ...`], [`<strong>${item.step}</strong>.`], { tag: 'Log Law' });
      }

      // LEVEL 5: Power Law & Symbolic p, q Drills
      if (level === 5) {
        if (stage === 1) {
          const item = pick([
            { expr: '2 log₃(9)', ans: 4, sol: '2 × 2 = 4 (or log₃(81) = 4)' },
            { expr: '3 log₂(4)', ans: 6, sol: '3 × 2 = 6' },
            { expr: 'log₅(5⁷)', ans: 7, sol: '7 log₅(5) = 7' },
            { expr: '2 log₃(6) − log₃(4)', ans: 2, sol: 'log₃(36) − log₃(4) = log₃(9) = 2' },
            { expr: '2 lg(5) + lg(4)', ans: 2, sol: 'lg(25) + lg(4) = lg(100) = 2' }
          ]);
          return numQ(`Use the Power Law to evaluate: <span class="math-expr">${item.expr}</span>`, item.ans, String(item.ans), ['Remember: k · log_b(M) = log_b(M^k).', 'Move front numbers inside as powers before combining logs!', 'Simplify the resulting power.'], [`<strong>${item.sol}</strong>.`], { tag: 'Power Law' });
        }
        if (stage === 2) {
          const item = pick([
            { ask: 'log<sub>b</sub>(6)', pqSpec: { p: 1, q: 1, c: 0 }, disp: 'p + q', fact: '6 = 2 × 3', sol: 'log_b(2) + log_b(3) = p + q' },
            { ask: 'log<sub>b</sub>(4)', pqSpec: { p: 2, q: 0, c: 0 }, disp: '2p', fact: '4 = 2²', sol: '2 log_b(2) = 2p' },
            { ask: 'log<sub>b</sub>(9)', pqSpec: { p: 0, q: 2, c: 0 }, disp: '2q', fact: '9 = 3²', sol: '2 log_b(3) = 2q' },
            { ask: 'log<sub>b</sub>(12)', pqSpec: { p: 2, q: 1, c: 0 }, disp: '2p + q', fact: '12 = 2² × 3', sol: '2 log_b(2) + log_b(3) = 2p + q' },
            { ask: 'log<sub>b</sub>(3 / 2)', pqSpec: { p: -1, q: 1, c: 0 }, disp: 'q - p', fact: 'Quotient 3 ÷ 2', sol: 'log_b(3) − log_b(2) = q − p' }
          ]);
          return {
            prompt: `Given <code>log<sub>b</sub>(2) = p</code> and <code>log<sub>b</sub>(3) = q</code>, express <span class="math-expr">${item.ask}</span> in terms of <strong>p</strong> and <strong>q</strong>.`,
            formatHint: 'Type an expression using p and q (e.g. 2p + q or q - p).',
            pqSpec: item.pqSpec,
            answerDisplay: item.disp,
            type: 'symbolic_pq',
            tag: 'Symbolic p & q',
            hints: ['Break the number into factors of 2 and 3.', `Factorization: ${item.fact}.`, 'Apply Product/Quotient/Power laws, then substitute p and q.'],
            solution: [`${item.fact} ⇒ <strong>${item.sol}</strong>.`],
            diagnose: () => null
          };
        }
        const item = pick([
          { ask: 'log<sub>b</sub>(18)', pqSpec: { p: 1, q: 2, c: 0 }, disp: 'p + 2q', fact: '18 = 2 × 3²', sol: 'p + 2q' },
          { ask: 'log<sub>b</sub>(8 / 9)', pqSpec: { p: 3, q: -2, c: 0 }, disp: '3p - 2q', fact: '8/9 = 2³ / 3²', sol: '3p − 2q' },
          { ask: 'log<sub>b</sub>(27 / 16)', pqSpec: { p: -4, q: 3, c: 0 }, disp: '3q - 4p', fact: '27/16 = 3³ / 2⁴', sol: '3q − 4p' },
          { ask: 'log<sub>b</sub>(√12)', pqSpec: { p: 1, q: 0.5, c: 0 }, disp: 'p + 0.5q (or p + q/2)', fact: '√12 = (2² × 3)^(1/2) = 2 × 3^(1/2)', sol: 'p + (1/2)q' },
          { ask: 'log<sub>b</sub>(√6)', pqSpec: { p: 0.5, q: 0.5, c: 0 }, disp: '(p + q)/2', fact: '√6 = (2 × 3)^(1/2)', sol: '(1/2)(p + q)' },
          { ask: 'log<sub>b</sub>(72)', pqSpec: { p: 3, q: 2, c: 0 }, disp: '3p + 2q', fact: '72 = 2³ × 3²', sol: '3p + 2q' }
        ]);
        return {
          prompt: `Given <code>log<sub>b</sub>(2) = p</code> and <code>log<sub>b</sub>(3) = q</code>, express <span class="math-expr">${item.ask}</span> in terms of <strong>p</strong> and <strong>q</strong>.`,
          formatHint: 'Type an algebraic expression in p and q (e.g. 3p - 2q or (p+q)/2).',
          pqSpec: item.pqSpec,
          answerDisplay: item.disp,
          type: 'symbolic_pq',
          tag: 'Symbolic p & q',
          hints: ['Write the argument purely as powers of 2 and 3.', `Prime form: ${item.fact}.`, 'Pull exponents to the front and replace log_b(2) → p, log_b(3) → q.'],
          solution: [`${item.fact} ⇒ <strong>${item.sol}</strong>.`],
          diagnose: () => null
        };
      }

      // LEVEL 6: Change of Base & Reciprocal Swap
      if (level === 6) {
        if (stage === 1) {
          const item = pick([
            { expr: '1 / log₈(2)', ans: 3, disp: '3', h1: 'Use the Reciprocal Swap: 1 / log_a(b) = log_b(a).', h2: '1 / log₈(2) = log₂(8).' },
            { expr: '1 / log₉(3)', ans: 2, disp: '2', h1: 'Swap base and argument when flipping a log.', h2: '1 / log₉(3) = log₃(9).' },
            { expr: 'log₄(16)', ans: 2, disp: '2', h1: 'Change to base 2: log₂(16) / log₂(4).', h2: '4 / 2 = 2.' },
            { expr: 'log₈(64)', ans: 2, disp: '2', h1: 'Change to base 2: log₂(64) / log₂(8).', h2: '6 / 3 = 2.' },
            { expr: 'lg(8) / lg(2)', ans: 3, disp: '3', h1: 'Use Change of Base in reverse: lg(A)/lg(B) = log_B(A)!', h2: 'lg(8) / lg(2) = log₂(8).' }
          ]);
          return numQ(`Evaluate exactly: <span class="math-expr">${item.expr}</span>`, item.ans, item.disp, [item.h1, item.h2, 'Finish the exact integer evaluation.'], [`<strong>${item.expr} = ${item.disp}</strong>.`], { tag: 'Change of Base' });
        }
        if (stage === 2) {
          const item = pick([
            { expr: 'log₈(16)', ans: 4 / 3, disp: '4/3', b: 2, top: 4, bot: 3 },
            { expr: 'log₂₇(9)', ans: 2 / 3, disp: '2/3', b: 3, top: 2, bot: 3 },
            { expr: 'log₄(32)', ans: 2.5, disp: '5/2', b: 2, top: 5, bot: 2 },
            { expr: 'log₁₆(8)', ans: 0.75, disp: '3/4', b: 2, top: 3, bot: 4 },
            { expr: 'log₉(27)', ans: 1.5, disp: '3/2', b: 3, top: 3, bot: 2 }
          ]);
          return numQ(`Evaluate using Change of Base: <span class="math-expr">${item.expr}</span>`, item.ans, item.disp, [`Convert to base ${item.b}: log_a(x) = log_${item.b}(x) / log_${item.b}(a).`, `Numerator = ${item.top}, Denominator = ${item.bot}.`, `Simplify ${item.top}/${item.bot}.`], [`Using base ${item.b}: ${item.top} / ${item.bot} = <strong>${item.disp}</strong>.`], {
            tag: 'Change of Base',
            formatHint: 'Enter an exact fraction (e.g. 4/3 or 2/3).',
            diagnose: u => Math.abs(u - 1 / item.ans) < 0.02 ? 'Inverted! Argument goes on TOP and original base goes on the BOTTOM.' : null
          });
        }
        const item = pick([
          { expr: 'log₂(9) × log₃(4)', ans: 4, disp: '4', h2: '(lg 9 / lg 2) × (lg 4 / lg 3) = (2 lg 3 / lg 2) × (2 lg 2 / lg 3).', sol: '2 × 2 = 4.' },
          { expr: 'log₅(3) × log₃(25)', ans: 2, disp: '2', h2: '(ln 3 / ln 5) × (ln 25 / ln 3) = ln 25 / ln 5 = log₅(25).', sol: 'log₅(25) = 2.' },
          { expr: 'log₂(5) × log₅(7) × log₇(8)', ans: 3, disp: '3', h2: 'All middle logs cancel like dominoes, leaving log₂(8)!', sol: '(lg 5/lg 2)(lg 7/lg 5)(lg 8/lg 7) = lg 8 / lg 2 = 3.' },
          { expr: 'log₃(8) × log₄(9)', ans: 3, disp: '3', h2: '(3 lg 2 / lg 3) × (2 lg 3 / 2 lg 2) = 3.', sol: '(3/1) × (2/2) = 3.' }
        ]);
        return numQ(`Evaluate the chained log product: <span class="math-expr">${item.expr}</span>`, item.ans, item.disp, ['Rewrite every log in base 10 (lg) or ln using Change of Base.', item.h2, 'Cancel matching log factors top and bottom!'], [item.sol], { tag: 'Change of Base' });
      }

      // LEVEL 7: Simple Log & Exponential Equations
      if (level === 7) {
        if (stage === 1) {
          const item = pick([
            { eq: '2<sup>x</sup> = 16', ans: 4, h2: '16 = 2⁴ ⇒ x = 4.' },
            { eq: '3<sup>x + 1</sup> = 27', ans: 2, h2: '27 = 3³ ⇒ x + 1 = 3.' },
            { eq: '5<sup>x − 1</sup> = 25', ans: 3, h2: '25 = 5² ⇒ x − 1 = 2.' },
            { eq: 'log₂(x) = 5', ans: 32, h2: 'Convert to index form: x = 2⁵.' },
            { eq: 'log₃(x) = 3', ans: 27, h2: 'Convert to index form: x = 3³.' },
            { eq: 'lg(x) = 2', ans: 100, h2: 'lg is base 10: x = 10².' }
          ]);
          return numQ(`Solve for <strong>x</strong>: <span class="math-expr">${item.eq}</span>`, item.ans, String(item.ans), ['Match the bases or convert directly between index and log form.', item.h2, 'Finish isolating x.'], [`<strong>x = ${item.ans}</strong>.`], { tag: 'Log / Exp Equation' });
        }
        if (stage === 2) {
          if (Math.random() < 0.5) {
            const item = pick([
              { eq: 'log₃(2x − 1) = 2', ans: 5, step: '2x − 1 = 3² = 9 ⇒ 2x = 10 ⇒ x = 5' },
              { eq: 'log₂(3x + 2) = 4', ans: 14 / 3, disp: '14/3', step: '3x + 2 = 2⁴ = 16 ⇒ 3x = 14 ⇒ x = 14/3' },
              { eq: 'log₅(4x − 3) = 2', ans: 7, step: '4x − 3 = 5² = 25 ⇒ 4x = 28 ⇒ x = 7' },
              { eq: '2<sup>3x − 1</sup> = 32', ans: 2, step: '32 = 2⁵ ⇒ 3x − 1 = 5 ⇒ x = 2' },
              { eq: 'ln(2x − 5) = 0', ans: 3, step: '2x − 5 = e⁰ = 1 ⇒ 2x = 6 ⇒ x = 3' }
            ]);
            return numQ(`Solve for <strong>x</strong>: <span class="math-expr">${item.eq}</span>`, item.ans, item.disp || String(item.ans), ['Convert out of log form (or match bases).', 'Set up the resulting linear equation.', item.step.split('⇒')[0] + '⇒ ...'], [`<strong>${item.step}</strong>.`], { tag: 'Log / Exp Equation' });
          } else {
            const [a, target] = pick([[5, 14], [3, 20], [2, 11], [7, 30], [4, 15]]);
            const ans = Math.log(target) / Math.log(a);
            const ans3 = Number(ans.toPrecision(3));
            return numQ(`Solve for <strong>x</strong> (3 s.f.): <span class="math-expr">${a}<sup>x</sup> = ${target}</span>`, ans, `${ans3} (ln(${target})/ln(${a}))`, ['Take ln (or lg) of both sides.', `Use Power Law: x · ln(${a}) = ln(${target}).`, `x = ln(${target}) / ln(${a}).`], [`x = ln(${target}) / ln(${a}) ≈ <strong>${ans3} (3 s.f.)</strong>.`], { tag: 'Log / Exp Equation', formatHint: 'Round to 3 s.f. (or type exact ln(14)/ln(5)).', tol: 0.02 });
          }
        }
        const item = pick([
          { eq: '2<sup>x + 1</sup> = 3<sup>x</sup>', ans: Math.log(2) / Math.log(1.5), disp: '1.71', h2: '(x + 1) ln 2 = x ln 3 ⇒ x(ln 3 − ln 2) = ln 2.', sol: 'x = ln(2) / ln(3/2) ≈ 1.71 (3 s.f.).' },
          { eq: '3<sup>2x − 1</sup> = 5<sup>x + 1</sup>', ans: Math.log(15) / Math.log(9 / 5), disp: '4.61', h2: '(2x − 1) ln 3 = (x + 1) ln 5 ⇒ x(2 ln 3 − ln 5) = ln 5 + ln 3.', sol: 'x = ln(15) / ln(9/5) ≈ 4.61 (3 s.f.).' },
          { eq: '4<sup>x − 1</sup> = 7', ans: 1 + Math.log(7) / Math.log(4), disp: '2.40', h2: '(x − 1) ln 4 = ln 7 ⇒ x = 1 + ln(7)/ln(4).', sol: 'x ≈ 2.40 (3 s.f.).' },
          { eq: '5<sup>x</sup> = 2<sup>x + 3</sup>', ans: Math.log(8) / Math.log(2.5), disp: '2.27', h2: 'x ln 5 = (x + 3) ln 2 ⇒ x(ln 5 − ln 2) = 3 ln 2.', sol: 'x = ln(8) / ln(2.5) ≈ 2.27 (3 s.f.).' }
        ]);
        return numQ(`Solve for <strong>x</strong> to 3 significant figures: <span class="math-expr">${item.eq}</span>`, item.ans, item.disp, ['Take ln (or lg) of both sides and bring the powers down.', item.h2, 'Divide to isolate x and evaluate to 3 s.f.'], [item.sol], { tag: 'Log / Exp Equation', formatHint: 'Give your answer to 3 significant figures (e.g. 1.71).', tol: 0.025 });
      }

      // LEVEL 8: Multi-Log Equations & Domain Traps
      if (level === 8) {
        if (stage === 1) {
          const item = pick([
            { eq: 'log₃(2x + 1) = log₃(x + 5)', ans: 4, step: '2x + 1 = x + 5 ⇒ x = 4' },
            { eq: 'lg(5x − 3) = lg(2x + 9)', ans: 4, step: '5x − 3 = 2x + 9 ⇒ 3x = 12 ⇒ x = 4' },
            { eq: 'ln(4x − 1) = ln(x + 8)', ans: 3, step: '4x − 1 = x + 8 ⇒ 3x = 9 ⇒ x = 3' },
            { eq: 'log₂(3x − 4) = log₂(x + 6)', ans: 5, step: '3x − 4 = x + 6 ⇒ 2x = 10 ⇒ x = 5' }
          ]);
          return numQ(`Solve for <strong>x</strong>: <span class="math-expr">${item.eq}</span>`, item.ans, String(item.ans), ['Since both sides are a single log with the SAME base, equate their arguments!', item.step.split('⇒')[0], 'Solve for x and confirm arguments stay > 0.'], [`<strong>${item.step}</strong> (both arguments positive ✓).`], { tag: 'Domain Trap' });
        }
        if (stage === 2) {
          const item = pick([
            { eq: 'log₂(x) + log₂(x − 2) = 3', pos: 4, neg: -2, rhs: 8 },
            { eq: 'log₂(x) + log₂(x − 6) = 4', pos: 8, neg: -2, rhs: 16 },
            { eq: 'log₃(x) + log₃(x − 8) = 2', pos: 9, neg: -1, rhs: 9 },
            { eq: 'lg(x) + lg(x − 3) = 1', pos: 5, neg: -2, rhs: 10 }
          ]);
          return numQ(`Solve for <strong>x</strong> (check domain!): <span class="math-expr">${item.eq}</span>`, item.pos, `${item.pos} (reject ${item.neg})`, ['Combine the two logs using the Product Law.', `Convert to index form: product = ${item.rhs}.`, `Solve the quadratic and reject x = ${item.neg} since log arguments must be > 0!`], [`Quadratic gives x = ${item.pos} or x = ${item.neg}.`, `Reject x = ${item.neg} (negative log argument). <strong>x = ${item.pos}</strong>.`], {
            tag: 'Domain Trap',
            formatHint: 'Enter ONLY the valid root (reject extraneous roots!).',
            diagnose: u => u === item.neg ? `Domain Trap! x = ${item.neg} makes log(x) negative (undefined). Use the positive root!` : null
          });
        }
        const item = pick([
          { eq: 'log₂(x + 6) − log₂(x) = 2', ans: 2, h1: 'Combine using Quotient Law: log₂((x + 6)/x) = 2.', h2: '(x + 6)/x = 2² = 4 ⇒ x + 6 = 4x.', sol: '3x = 6 ⇒ x = 2 (arguments 8 and 2 are positive ✓).' },
          { eq: '2 log₃(x) = log₃(x + 6)', ans: 3, h1: 'Move 2 inside the log first: log₃(x²) = log₃(x + 6).', h2: 'x² − x − 6 = 0 ⇒ x = 3 or x = −2.', sol: 'Reject x = −2 since log₃(x) needs x > 0. Answer: x = 3.' },
          { eq: 'log₅(2x + 3) − log₅(x − 1) = 1', ans: 8 / 3, disp: '8/3', h1: 'Use Quotient Law: (2x + 3)/(x − 1) = 5¹.', h2: '2x + 3 = 5x − 5 ⇒ 3x = 8.', sol: 'x = 8/3 (check x − 1 = 5/3 > 0 ✓).' },
          { eq: 'lg(x + 4) + lg(x − 5) = 1', ans: 6, h1: 'Combine: lg((x + 4)(x − 5)) = 1 ⇒ (x + 4)(x − 5) = 10.', h2: 'x² − x − 30 = 0 ⇒ (x − 6)(x + 5) = 0.', sol: 'Reject x = −5 (makes arguments negative). Answer: x = 6.' }
        ]);
        return numQ(`Solve for the valid root <strong>x</strong>: <span class="math-expr">${item.eq}</span>`, item.ans, item.disp || String(item.ans), [item.h1, item.h2, 'Check that every original log argument is > 0.'], [item.sol], { tag: 'Domain Trap' });
      }

      // LEVEL 9: Hidden Quadratics & Simultaneous Logs
      if (level === 9) {
        if (stage === 1) {
          const item = pick([
            { eq: '2<sup>2x</sup> − 3(2<sup>x</sup>) + 2 = 0', roots: [0, 1], disp: '0, 1', h2: 'u² − 3u + 2 = 0 ⇒ u = 1 or u = 2.', sol: '2^x = 1 ⇒ x = 0; 2^x = 2 ⇒ x = 1.' },
            { eq: '3<sup>2x</sup> − 4(3<sup>x</sup>) + 3 = 0', roots: [0, 1], disp: '0, 1', h2: 'u² − 4u + 3 = 0 ⇒ u = 1 or u = 3.', sol: '3^x = 1 ⇒ x = 0; 3^x = 3 ⇒ x = 1.' },
            { eq: '2<sup>2x</sup> − 6(2<sup>x</sup>) + 8 = 0', roots: [1, 2], disp: '1, 2', h2: 'u² − 6u + 8 = 0 ⇒ u = 2 or u = 4.', sol: '2^x = 2 ⇒ x = 1; 2^x = 4 ⇒ x = 2.' }
          ]);
          return {
            prompt: `Solve the hidden quadratic: <span class="math-expr">${item.eq}</span>`,
            formatHint: 'Enter BOTH roots separated by a comma (e.g. 0, 1).',
            roots: item.roots,
            answerDisplay: item.disp,
            type: 'roots',
            tag: 'Hidden Quadratic',
            hints: ['Substitute u = a^x so a^(2x) = u².', item.h2, 'Convert each u back to x!'],
            solution: [item.h2, `<strong>${item.sol}</strong>`],
            diagnose: () => null
          };
        }
        if (stage === 2) {
          const item = pick([
            { eq: '2<sup>2x</sup> − 5(2<sup>x</sup>) + 4 = 0', roots: [0, 2], disp: '0, 2', h2: '(u − 4)(u − 1) = 0 ⇒ u = 1, 4.', sol: 'x = 0, 2.' },
            { eq: '3<sup>2x</sup> − 10(3<sup>x</sup>) + 9 = 0', roots: [0, 2], disp: '0, 2', h2: '(u − 9)(u − 1) = 0 ⇒ u = 1, 9.', sol: 'x = 0, 2.' },
            { eq: '(log₂ x)² − 3 log₂(x) + 2 = 0', roots: [2, 4], disp: '2, 4', h2: 'Let u = log₂(x): (u − 2)(u − 1) = 0.', sol: 'log₂(x) = 1 or 2 ⇒ x = 2, 4.' },
            { eq: '(lg x)² − 4 lg(x) + 3 = 0', roots: [10, 1000], disp: '10, 1000', h2: 'Let u = lg(x): (u − 3)(u − 1) = 0.', sol: 'lg(x) = 1 or 3 ⇒ x = 10, 1000.' }
          ]);
          return {
            prompt: `Solve for all valid values of <strong>x</strong>: <span class="math-expr">${item.eq}</span>`,
            formatHint: 'Enter both roots separated by a comma (e.g. 2, 4).',
            roots: item.roots,
            answerDisplay: item.disp,
            type: 'roots',
            tag: 'Hidden Quadratic',
            hints: ['Spot the repeated term and substitute u.', item.h2, 'Solve back for x for both roots.'],
            solution: [item.h2, `<strong>${item.sol}</strong>`],
            diagnose: () => null
          };
        }
        const bossType = pick(['ex', 'recip', 'simul']);
        if (bossType === 'ex') {
          const item = pick([{ eq: 'e<sup>2x</sup> − 4e<sup>x</sup> − 5 = 0', k: 5 }, { eq: 'e<sup>2x</sup> − 2e<sup>x</sup> − 3 = 0', k: 3 }, { eq: 'e<sup>2x</sup> − 6e<sup>x</sup> − 7 = 0', k: 7 }]);
          return numQ(`Solve for real <strong>x</strong>: <span class="math-expr">${item.eq}</span>`, Math.log(item.k), `ln(${item.k}) ≈ ${Number(Math.log(item.k).toPrecision(3))}`, [`Let u = e^x and factor (u − ${item.k})(u + 1) = 0.`, 'Since e^x > 0 for all real x, reject e^x = −1!', `Solve e^x = ${item.k} by taking ln.`], [`e^x = ${item.k} (reject −1). <strong>x = ln(${item.k}) ≈ ${Math.log(item.k).toFixed(3)}</strong>.`], { tag: 'Hidden Quadratic', formatHint: `Type exact ln(${item.k}) or decimal to 3 s.f.`, tol: 0.025 });
        }
        if (bossType === 'recip') {
          return {
            prompt: 'Solve for <strong>x</strong>: <span class="math-expr">log₂(x) + 4 logₓ(2) = 5</span>',
            formatHint: 'Enter both valid roots separated by a comma (e.g. 2, 16).',
            roots: [2, 16],
            answerDisplay: '2, 16',
            type: 'roots',
            tag: 'Hidden Quadratic',
            hints: ['Rewrite log_x(2) = 1 / log₂(x).', 'Let u = log₂(x): u + 4/u = 5 ⇒ u² − 5u + 4 = 0 ⇒ u = 1 or 4.', 'Solve log₂(x) = 1 and log₂(x) = 4.'],
            solution: ['u = 1 ⇒ x = 2; u = 4 ⇒ x = 16. Both satisfy x > 0, x ≠ 1. <strong>x = 2, 16</strong>.'],
            diagnose: () => null
          };
        }
        return numQ('Given <span class="math-expr">log₂(x + y) = 3</span> and <span class="math-expr">log₃(x − y) = 1</span>, find <strong>x</strong>.', 5.5, '5.5 (or 11/2)', ['Convert both equations out of log form.', 'x + y = 2³ = 8 and x − y = 3¹ = 3.', 'Add the two equations: 2x = 11.'], ['(x + y) + (x − y) = 8 + 3 ⇒ 2x = 11 ⇒ <strong>x = 5.5</strong>.'], { tag: 'Simultaneous Logs' });
      }

      // LEVEL 10: Add Math Calculus & Word Problems
      if (stage === 1) {
        const a = pick([2, 3, 4, 5]);
        const b = pick([1, 2, 3]);
        const x0 = pick([1, 2]);
        const grad = a / (a * x0 + b);
        return numQ(`Find the gradient of <span class="math-expr">y = ln(${a}x + ${b})</span> at <strong>x = ${x0}</strong>.`, grad, LL.fmtNum(grad, 4), ['Rule: d/dx [ln(ax + b)] = a / (ax + b).', `dy/dx = ${a} / (${a}x + ${b}).`, `Plug in x = ${x0}: ${a} / ${a * x0 + b}.`], [`dy/dx = ${a}/(${a}x + ${b}) ⇒ at x = ${x0}, gradient = <strong>${LL.fmtNum(grad, 4)}</strong>.`], {
          tag: 'Calculus / App',
          diagnose: u => Math.abs(u - 1 / (a * x0 + b)) < 0.01 ? `Chain rule! Multiply by inner derivative a = ${a}.` : null
        });
      }
      if (stage === 2) {
        if (Math.random() < 0.5) {
          const a = pick([2, 3, 4]);
          const x2 = pick([2, 3, 4]);
          const arg = a * x2 + 1;
          const val = Math.log(arg);
          return numQ(`Evaluate <span class="math-expr">&int;<sub>0</sub><sup>${x2}</sup> ${a} / (${a}x + 1) dx</span>`, val, `ln(${arg}) ≈ ${Number(val.toPrecision(3))}`, [`Numerator ${a} is the derivative of (${a}x + 1)!`, `Integral is [ln(${a}x + 1)] from 0 to ${x2}.`, `ln(${arg}) − ln(1) = ln(${arg}).`], [`[ln(${a}x + 1)]₀^${x2} = <strong>ln(${arg}) ≈ ${val.toFixed(3)}</strong>.`], { tag: 'Calculus / App', formatHint: `Type ln(${arg}) or 3 s.f. decimal.`, tol: 0.025 });
        } else {
          const r = pick([6, 8, 10, 12]);
          const f = 1 + r / 100;
          const t = Math.log(2) / Math.log(f);
          const t3 = Number(t.toPrecision(3));
          return numQ(`Savings grow by <strong>${r}% per year</strong> (<code>A = P₀(${f.toFixed(2)})<sup>t</sup></code>). How many years <strong>t</strong> to double? (3 s.f.)`, t, `${t3} years`, [`Set (${f.toFixed(2)})^t = 2.`, `Take ln both sides: t · ln(${f.toFixed(2)}) = ln(2).`, `t = ln(2) / ln(${f.toFixed(2)}).`], [`t = ln(2) / ln(${f.toFixed(2)}) ≈ <strong>${t3} years</strong>.`], { tag: 'Calculus / App', formatHint: 'Give t to 3 significant figures.', tol: 0.06 });
        }
      }
      const boss = pick([
        { prompt: 'Find the gradient of <span class="math-expr">y = 4 ln(3x − 1)</span> at <strong>x = 3</strong>.', ans: 1.5, disp: '3/2 (or 1.5)', hints: ['Differentiate using d/dx[k ln(ax + b)] = ka / (ax + b).', 'dy/dx = 12 / (3x − 1).', 'At x = 3: 12 / (9 − 1) = 12/8.'], sol: ['dy/dx = 12 / (3x − 1) = 12/8 = <strong>3/2 = 1.5</strong>.'] },
        { prompt: 'Evaluate <span class="math-expr">&int;<sub>1</sub><sup>3</sup> 6 / (2x + 1) dx</span> (give exact <code>3 ln(...)</code> or 3 s.f.).', ans: 3 * Math.log(7 / 3), disp: '3 ln(7/3) ≈ 2.54', tol: 0.03, hints: ['Use ∫ k/(ax + b) dx = (k/a) ln|ax + b|.', 'Here k/a = 6/2 = 3, giving [3 ln(2x + 1)] from 1 to 3.', '3(ln 7 − ln 3) = 3 ln(7/3).'], sol: ['[3 ln(2x + 1)]₁³ = 3 ln(7) − 3 ln(3) = <strong>3 ln(7/3) ≈ 2.54</strong>.'] },
        { prompt: 'A radioactive sample decays by <strong>15% per hour</strong> (<code>M = M₀(0.85)<sup>t</sup></code>). Find its half-life <strong>t</strong> in hours (3 s.f.).', ans: Math.log(0.5) / Math.log(0.85), disp: '4.27 hours', tol: 0.05, hints: ['Half-life means M = 0.5 M₀, so (0.85)^t = 0.5.', 'Take ln both sides: t · ln(0.85) = ln(0.5).', 'Divide: t = ln(0.5) / ln(0.85).'], sol: ['t = ln(0.5) / ln(0.85) ≈ <strong>4.27 hours</strong>.'] }
      ]);
      return numQ(boss.prompt, boss.ans, boss.disp, boss.hints, boss.sol, { tag: 'Calculus / App', tol: boss.tol || null });
    }

    // ---- State & Persistence ----
    function loadProgress() {
      const raw = LL.loadJSON(LL.STORAGE_KEYS.mastery, {});
      return {
        stages: raw.stages || {},
        streak: raw.streak || 0,
        freeExplore: Boolean(raw.freeExplore)
      };
    }

    function loadVault() {
      const arr = LL.loadJSON(LL.STORAGE_KEYS.mistakes, []);
      return Array.isArray(arr) ? arr : [];
    }

    let progress = loadProgress();
    let vault = loadVault();
    let activeLevel = 1;
    let activeStage = 1;
    let vaultReviewId = null; // when non-null, we are reviewing a vaulted mistake
    let vaultDrawerOpen = false;
    let currentQ = null;
    let lastPrompt = '';
    let hintsShown = 0;
    let solvedCurrent = false;
    let consecutiveMisses = 0;
    let sessionQNum = 0;

    // DOM
    const journeyBar = document.getElementById('journey-bar');
    const level0Banner = document.getElementById('level0-banner');
    const tierGrid = document.getElementById('tier-grid');
    const vaultPanel = document.getElementById('mistake-vault-panel');
    const vaultSummary = document.getElementById('vault-summary');
    const vaultList = document.getElementById('vault-list');
    const vaultStartBtn = document.getElementById('vault-start-btn');
    const vaultClearBtn = document.getElementById('vault-clear-btn');
    const vaultCloseBtn = document.getElementById('vault-close-btn');
    const vaultModeBanner = document.getElementById('vault-mode-banner');
    const vaultModeDetail = document.getElementById('vault-mode-detail');
    const vaultExitBtn = document.getElementById('vault-exit-btn');

    const stageStepper = document.getElementById('stage-stepper');
    const stageGoalBar = document.getElementById('stage-goal-bar');
    const levelupBanner = document.getElementById('levelup-banner');
    const freeToggle = document.getElementById('free-explore-toggle');
    const tierBadge = document.getElementById('practice-tier-badge');
    const topicLabel = document.getElementById('practice-topic-label');
    const bandLabel = document.getElementById('practice-band-label');
    const tierProg = document.getElementById('practice-tier-progress');
    const qCounter = document.getElementById('question-counter');
    const qDiffTag = document.getElementById('question-diff-tag');
    const qPrompt = document.getElementById('question-prompt');
    const qFormat = document.getElementById('question-format-hint');
    const ansInput = document.getElementById('practice-answer');
    const form = document.getElementById('practice-form');
    const hintBtn = document.getElementById('hint-btn');
    const showSolBtn = document.getElementById('show-solution-btn');
    const newQBtn = document.getElementById('new-question-btn');
    const feedbackBox = document.getElementById('practice-feedback');
    const nudgeBox = document.getElementById('adaptive-nudge');
    const hintLadder = document.getElementById('hint-ladder');
    const solBox = document.getElementById('full-solution-box');
    const resetProgBtn = document.getElementById('reset-progress-btn');
    const keypad = document.getElementById('math-keypad');

    const getStageCount = (lvl, stg) => progress.stages[`${lvl}_${stg}`] || 0;
    const isStageDone = (lvl, stg) => getStageCount(lvl, stg) >= STAGE_GOAL;
    const getLevelStars = lvl => [1, 2, 3].filter(s => isStageDone(lvl, s)).length;
    const getTotalStars = () => LEVELS.reduce((acc, l) => acc + getLevelStars(l.id), 0);

    function isLevelUnlocked(lvl) {
      if (progress.freeExplore || lvl === 0 || lvl === 1) return true;
      return getLevelStars(lvl - 1) >= 2;
    }

    function isStageUnlocked(lvl, stg) {
      if (progress.freeExplore) return true;
      if (!isLevelUnlocked(lvl)) return false;
      if (stg === 1) return true;
      return isStageDone(lvl, stg - 1);
    }

    function getRecommendedTarget() {
      for (let l = 1; l <= LEVELS.length; l++) {
        for (let s = 1; s <= 3; s++) {
          if (!isStageDone(l, s)) return { level: l, stage: s };
        }
      }
      return { level: 10, stage: 3 };
    }

    function saveProgress() {
      LL.saveJSON(LL.STORAGE_KEYS.mastery, progress);
      LL.updateHeaderStats();
    }

    function saveVault() {
      LL.saveJSON(LL.STORAGE_KEYS.mistakes, vault);
    }

    // Add or update a missed question inside the Mistake Vault
    function recordMistakeInVault(q, lvl, stg) {
      const existing = vault.find(item => item.prompt === q.prompt);
      if (existing) {
        existing.misses = (existing.misses || 1) + 1;
        existing.clears = 0; // Reset clear progress if missed again!
        existing.updatedAt = Date.now();
      } else {
        const lvlInfo = getLevelInfo(lvl);
        vault.unshift({
          id: `v_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          level: lvl,
          stage: stg,
          levelName: lvlInfo.name,
          tag: q.tag || lvlInfo.name,
          prompt: q.prompt,
          formatHint: q.formatHint,
          type: q.type,
          answer: q.answer,
          tol: q.tol || null,
          roots: q.roots || null,
          pqSpec: q.pqSpec || null,
          answerDisplay: q.answerDisplay,
          hints: q.hints || [],
          solution: q.solution || [],
          misses: 1,
          clears: 0,
          updatedAt: Date.now()
        });
      }
      saveVault();
      renderJourneyBar();
      renderVaultPanel();
    }

    function renderJourneyBar() {
      const totalStars = getTotalStars();
      const pct = Math.round((totalStars / (LEVELS.length * 3)) * 100);
      const rec = getRecommendedTarget();
      const recLevel = LEVELS[rec.level - 1];
      const recStage = STAGE_META[rec.stage - 1];
      const vCount = vault.length;

      journeyBar.innerHTML = `
        <div class="journey-info">
          <span class="journey-stars">★ ${totalStars} / ${LEVELS.length * 3} Stars</span>
          <span style="font-size:0.82rem;color:var(--text-muted)">
            Next step: <strong>Level ${rec.level} (${recLevel.name}) · ${recStage.label}</strong>
          </span>
        </div>
        <div class="journey-track" aria-label="Overall mastery ${pct}%">
          <div class="journey-fill" style="width:${pct}%"></div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="btn ${vCount > 0 ? 'btn-soft' : 'btn-ghost'} btn-sm" id="toggle-vault-btn" style="${vCount > 0 ? 'border-color:var(--danger-border);color:var(--danger);background:var(--danger-bg)' : ''}">
            Mistake Vault (${vCount})
          </button>
          <button type="button" class="btn btn-soft btn-sm" id="jump-recommended-btn">Continue Path &rarr;</button>
        </div>
      `;

      document.getElementById('toggle-vault-btn').addEventListener('click', () => {
        vaultDrawerOpen = !vaultDrawerOpen;
        renderVaultPanel();
      });

      document.getElementById('jump-recommended-btn').addEventListener('click', () => {
        vaultReviewId = null;
        loadQuestion({ level: rec.level, stage: rec.stage });
      });
    }

    function renderVaultPanel() {
      vaultPanel.classList.toggle('hidden', !vaultDrawerOpen);
      if (!vaultDrawerOpen) return;

      vaultStartBtn.disabled = vault.length === 0;
      vaultClearBtn.disabled = vault.length === 0;

      if (vault.length === 0) {
        vaultSummary.innerHTML = `<span class="badge badge-ok">Vault Clear ✓</span> <span style="font-size:0.84rem;color:var(--text-muted)">No mistakes queued! Any problem you miss during practice will appear here automatically for spaced review.</span>`;
        vaultList.innerHTML = '';
        return;
      }

      // Compute tag frequency summary
      const tagCounts = {};
      vault.forEach(v => { tagCounts[v.tag] = (tagCounts[v.tag] || 0) + 1; });
      const sortedTags = Object.entries(tagCounts).sort((a, b) => b[1] - a[1]);

      vaultSummary.innerHTML = sortedTags.map(([tag, cnt]) =>
        `<span class="badge badge-danger">${tag}: ${cnt}</span>`
      ).join('');

      vaultList.innerHTML = vault.map(item => `
        <div class="vault-item">
          <div class="vault-item-top">
            <span class="badge badge-danger">${item.tag}</span>
            <span class="badge badge-info">Lv ${item.level} · S${item.stage}</span>
          </div>
          <div class="vault-item-prompt">${item.prompt}</div>
          <div class="vault-item-foot">
            <span>Clears: <strong>${item.clears}/${VAULT_CLEARS_NEEDED}</strong> · Missed ${item.misses}&times;</span>
            <button type="button" class="btn btn-soft btn-sm vault-practice-one" data-vid="${item.id}">Retry &rarr;</button>
          </div>
        </div>
      `).join('');
    }

    function renderLevel0Banner() {
      const stars = getLevelStars(0);
      const starIcons = [1, 2, 3].map(s => `<span class="${s <= stars ? '' : 'star-empty'}">★</span>`).join('');
      const isSelected = activeLevel === 0 && !vaultReviewId;
      level0Banner.classList.toggle('active', isSelected);

      level0Banner.innerHTML = `
        <div class="level0-meta">
          <span class="badge badge-ok">Level 0 · Optional Pre-Check</span>
          <div>
            <strong style="font-size:0.92rem">Indices &amp; Quadratics Quick-Fix</strong>
            <div style="font-size:0.79rem;color:var(--text-muted)">Shaky on negative powers (<code>2<sup>-3</sup></code>), roots (<code>9<sup>1/2</sup></code>), or factoring quadratics? Sharpen them here first!</div>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:12px">
          <span class="tier-stars" style="font-size:0.95rem">${starIcons}</span>
          <span class="btn btn-soft btn-sm">${stars === 3 ? 'Ready ✓ (Review)' : isSelected ? 'Practicing Now' : 'Start Pre-Check →'}</span>
        </div>
      `;
    }

    function renderLevelGrid() {
      tierGrid.innerHTML = LEVELS.map(l => {
        const stars = getLevelStars(l.id);
        const unlocked = isLevelUnlocked(l.id);
        const totalSolved = Math.min(3, getStageCount(l.id, 1)) + Math.min(3, getStageCount(l.id, 2)) + Math.min(3, getStageCount(l.id, 3));
        const pct = Math.round((totalSolved / 9) * 100);
        const starIcons = [1, 2, 3].map(s => `<span class="${s <= stars ? '' : 'star-empty'}">★</span>`).join('');
        const isActive = l.id === activeLevel && !vaultReviewId;
        return `
          <button type="button" class="tier-btn ${isActive ? 'active' : ''} ${stars === 3 ? 'mastered' : ''} ${!unlocked ? 'locked' : ''}" data-level="${l.id}">
            <div class="tier-top">
              <span>${unlocked ? `Lv ${l.id}` : `🔒 Lv ${l.id}`}</span>
              <span class="tier-stars">${starIcons}</span>
            </div>
            <div class="tier-name">${l.name}</div>
            <div class="tier-band">${l.band}</div>
            <div class="tier-bar"><span style="width:${pct}%"></span></div>
          </button>
        `;
      }).join('');
    }

    function renderStageStepper() {
      stageStepper.classList.toggle('hidden', Boolean(vaultReviewId));
      stageGoalBar.classList.toggle('hidden', Boolean(vaultReviewId));
      if (vaultReviewId) return;

      stageStepper.innerHTML = STAGE_META.map(s => {
        const unlocked = isStageUnlocked(activeLevel, s.id);
        const done = isStageDone(activeLevel, s.id);
        const count = getStageCount(activeLevel, s.id);
        const label = activeLevel === 0
          ? (s.id === 1 ? 'Index Laws' : s.id === 2 ? 'Negatives & Roots' : 'Factoring Prep')
          : s.label;
        return `
          <button type="button" class="stage-pill ${s.id === activeStage ? 'active' : ''} ${done ? 'done' : ''} ${!unlocked ? 'locked' : ''}" data-stage="${s.id}">
            <div>
              <span class="stage-pill-title">${unlocked ? '' : '🔒 '}Stage ${s.id}: ${label}</span>
              <span class="stage-pill-sub">${s.desc}</span>
            </div>
            <span class="badge ${done ? 'badge-ok' : s.id === activeStage ? 'badge-info' : 'badge-warn'}">${done ? '★ Done' : `${Math.min(count, STAGE_GOAL)}/${STAGE_GOAL}`}</span>
          </button>
        `;
      }).join('');
    }

    function renderStageGoalBar() {
      if (vaultReviewId) return;
      const count = getStageCount(activeLevel, activeStage);
      const done = count >= STAGE_GOAL;
      const dots = Array.from({ length: STAGE_GOAL }, (_, i) => `<span class="pdot ${i < count ? 'filled' : ''}"></span>`).join('');
      const stgMeta = STAGE_META[activeStage - 1];
      const msg = done
        ? `Stage ${activeStage} (${stgMeta.label}) star earned ★! Keep practicing or step up when ready.`
        : `Solve ${STAGE_GOAL - count} more question${STAGE_GOAL - count === 1 ? '' : 's'} to earn ★ and unlock the next step.`;

      stageGoalBar.innerHTML = `
        <div class="progress-dots">${dots} <strong style="margin-left:4px">${Math.min(count, STAGE_GOAL)} / ${STAGE_GOAL}</strong></div>
        <span>${msg}</span>
      `;
    }

    function generateNonRepeating(lvl, stg) {
      let q = buildBank(lvl, stg);
      for (let attempt = 0; attempt < 5 && q.prompt === lastPrompt; attempt++) {
        q = buildBank(lvl, stg);
      }
      lastPrompt = q.prompt;
      return q;
    }

    function loadVaultItem(itemId) {
      const item = vault.find(v => v.id === itemId) || vault[0];
      if (!item) {
        vaultReviewId = null;
        loadQuestion();
        return;
      }

      vaultReviewId = item.id;
      activeLevel = item.level;
      activeStage = item.stage;
      sessionQNum++;
      hintsShown = 0;
      solvedCurrent = false;

      currentQ = {
        ...item,
        diagnose: () => null
      };

      vaultModeBanner.classList.remove('hidden');
      vaultModeDetail.innerHTML = `Tag: <strong>${item.tag}</strong> · Progress: <strong>${item.clears}/${VAULT_CLEARS_NEEDED} clears</strong> to graduate out of the vault.`;

      tierBadge.textContent = `Vault · Lv ${item.level}`;
      topicLabel.textContent = item.levelName;
      bandLabel.textContent = item.tag;
      tierProg.textContent = `${item.clears} / ${VAULT_CLEARS_NEEDED} clears`;

      qCounter.textContent = `Vault Review #${sessionQNum}`;
      qDiffTag.textContent = `Missed ${item.misses}× · Retry`;
      qPrompt.innerHTML = currentQ.prompt;
      qFormat.textContent = currentQ.formatHint;

      ansInput.value = '';
      feedbackBox.classList.add('hidden');
      nudgeBox.classList.add('hidden');
      levelupBanner.classList.add('hidden');
      hintLadder.innerHTML = '';
      solBox.classList.add('hidden');
      hintBtn.textContent = 'Hint (1/3)';
      hintBtn.disabled = false;

      renderJourneyBar();
      renderLevel0Banner();
      renderLevelGrid();
      renderStageStepper();
      renderVaultPanel();
      LL.emit('practiceQuestionLoaded', { level: activeLevel, stage: activeStage, vault: true });
    }

    function loadQuestion(opts = {}) {
      vaultReviewId = null;
      vaultModeBanner.classList.add('hidden');

      if (opts.level !== undefined) activeLevel = Math.min(LEVELS.length, Math.max(0, opts.level));
      if (opts.stage) activeStage = Math.min(3, Math.max(1, opts.stage));
      else if (opts.autoStage) {
        activeStage = 1;
        for (let s = 1; s <= 3; s++) {
          if (isStageUnlocked(activeLevel, s) && !isStageDone(activeLevel, s)) {
            activeStage = s;
            break;
          }
        }
      }

      sessionQNum++;
      currentQ = generateNonRepeating(activeLevel, activeStage);
      hintsShown = 0;
      solvedCurrent = false;

      const lvlInfo = getLevelInfo(activeLevel);
      const stgInfo = STAGE_META[activeStage - 1];
      const count = getStageCount(activeLevel, activeStage);

      tierBadge.textContent = `Level ${activeLevel}`;
      topicLabel.textContent = lvlInfo.name;
      bandLabel.textContent = lvlInfo.band;
      tierProg.textContent = count >= STAGE_GOAL ? `Stage ★ Mastered (${count} solved)` : `${count} / ${STAGE_GOAL} to ★`;

      qCounter.textContent = `Question #${sessionQNum}`;
      qDiffTag.textContent = `Stage ${activeStage} · ${stgInfo.label}`;
      qPrompt.innerHTML = currentQ.prompt;
      qFormat.textContent = currentQ.formatHint;

      ansInput.value = '';
      feedbackBox.classList.add('hidden');
      feedbackBox.className = 'feedback-box hidden';
      nudgeBox.classList.add('hidden');
      levelupBanner.classList.add('hidden');
      hintLadder.innerHTML = '';
      solBox.classList.add('hidden');
      hintBtn.textContent = 'Hint (1/3)';
      hintBtn.disabled = false;

      renderJourneyBar();
      renderLevel0Banner();
      renderLevelGrid();
      renderStageStepper();
      renderStageGoalBar();
      LL.emit('practiceQuestionLoaded', { level: activeLevel, stage: activeStage, vault: false });
    }

    function showLevelUpBanner(newlyCompletedStage) {
      if (!newlyCompletedStage) return;
      let html = '';
      if (activeStage < 3) {
        const nextStg = STAGE_META[activeStage];
        html = `
          <div><strong>★ Stage ${activeStage} Complete!</strong> You're ready to move up to <strong>Stage ${activeStage + 1}: ${nextStg.label}</strong>.</div>
          <button type="button" class="btn btn-primary btn-sm" id="btn-advance-step">Step Up to Stage ${activeStage + 1} &rarr;</button>
        `;
      } else if (activeLevel < LEVELS.length) {
        const nextLvl = LEVELS[activeLevel]; // works for activeLevel=0 -> LEVELS[0] (Level 1)!
        html = `
          <div><strong>★★★ Level ${activeLevel} Mastered!</strong> Ready for <strong>Level ${nextLvl.id}: ${nextLvl.name}</strong>?</div>
          <button type="button" class="btn btn-primary btn-sm" id="btn-advance-step">Level Up to Level ${nextLvl.id} &rarr;</button>
        `;
      } else {
        html = `
          <div><strong>★★★ All 10 Levels Conquered!</strong> You've mastered the entire O Level &amp; Add Math Logarithm ladder!</div>
          <button type="button" class="btn btn-primary btn-sm" data-jump="exam">Take Confidence Quiz &rarr;</button>
        `;
      }
      levelupBanner.innerHTML = html;
      levelupBanner.classList.remove('hidden');

      const advBtn = document.getElementById('btn-advance-step');
      if (advBtn) {
        advBtn.addEventListener('click', () => {
          if (activeStage < 3) loadQuestion({ stage: activeStage + 1 });
          else if (activeLevel < LEVELS.length) loadQuestion({ level: activeLevel + 1, stage: 1 });
        });
      }
    }

    function checkSubmission(e) {
      e.preventDefault();
      const raw = ansInput.value.trim();
      if (!raw) return;

      let isCorrect = false;
      let diag = null;

      if (currentQ.type === 'number') {
        const uVal = LL.parseNumericInput(raw);
        if (Number.isNaN(uVal)) {
          showFeedback(false, 'Could not read that number. Try an integer, fraction like <code>3/2</code>, or <code>ln(5)</code>.');
          return;
        }
        const tol = currentQ.tol || Math.max(0.01, Math.abs(currentQ.answer) * 0.012);
        isCorrect = Math.abs(uVal - currentQ.answer) <= tol;
        if (!isCorrect && currentQ.diagnose) diag = currentQ.diagnose(uVal);
      } else if (currentQ.type === 'roots') {
        const uRoots = parseRootList(raw);
        const expRoots = [...currentQ.roots].sort((a, b) => a - b);
        if (uRoots.length === expRoots.length) {
          isCorrect = expRoots.every((r, idx) => Math.abs(uRoots[idx] - r) <= 0.03);
        } else if (uRoots.length === 1 && expRoots.length === 2) {
          diag = 'You found 1 root, but this quadratic has <strong>2 valid roots</strong> — enter both separated by a comma!';
        }
      } else if (currentQ.type === 'symbolic_pq') {
        const spec = currentQ.pqSpec;
        const tests = [[2.31, 4.17], [-1.7, 3.29], [5.13, -2.07]];
        isCorrect = tests.every(([pv, qv]) => {
          const u = evalLinearPQ(raw, pv, qv);
          const expected = spec.p * pv + spec.q * qv + (spec.c || 0);
          return Number.isFinite(u) && Math.abs(u - expected) < 1e-4;
        });
        if (!isCorrect) {
          diag = 'Check your prime factors and signs: multiply → add (+), divide → subtract (−), power → multiply front.';
        }
      }

      if (isCorrect) {
        consecutiveMisses = 0;
        nudgeBox.classList.add('hidden');

        // Special handling if in Vault Review Mode
        if (vaultReviewId) {
          if (!solvedCurrent) {
            solvedCurrent = true;
            progress.streak = (progress.streak || 0) + 1;
            saveProgress();

            const idx = vault.findIndex(v => v.id === vaultReviewId);
            if (idx !== -1) {
              vault[idx].clears = (vault[idx].clears || 0) + 1;
              const graduated = vault[idx].clears >= VAULT_CLEARS_NEEDED;
              if (graduated) {
                vault.splice(idx, 1);
                saveVault();
                renderJourneyBar();
                renderVaultPanel();
                showFeedback(true, `<strong>Graduated from Mistake Vault ✓!</strong> Answer: <code>${currentQ.answerDisplay}</code>. You conquered this mistake twice! <button type="button" class="btn btn-primary btn-sm" id="inline-next-q" style="margin-left:10px">${vault.length ? 'Next Vault Item →' : 'Back to Practice →'}</button>`);
              } else {
                const rem = VAULT_CLEARS_NEEDED - vault[idx].clears;
                saveVault();
                renderJourneyBar();
                renderVaultPanel();
                vaultModeDetail.innerHTML = `Tag: <strong>${vault[idx].tag}</strong> · Progress: <strong>${vault[idx].clears}/${VAULT_CLEARS_NEEDED} clears</strong>!`;
                showFeedback(true, `<strong>Vault Clear ${vault[idx].clears}/${VAULT_CLEARS_NEEDED} ✓!</strong> Answer: <code>${currentQ.answerDisplay}</code> (${rem} more clear to graduate). <button type="button" class="btn btn-primary btn-sm" id="inline-next-q" style="margin-left:10px">Practice Again / Next →</button>`);
              }
              const nextBtn = document.getElementById('inline-next-q');
              if (nextBtn) {
                nextBtn.addEventListener('click', () => {
                  if (vault.length) {
                    // Pick another vault item if available, otherwise retry this one
                    const other = vault.find(v => v.id !== vaultReviewId) || vault[0];
                    loadVaultItem(other.id);
                  } else {
                    loadQuestion();
                  }
                });
              }
            }
          }
          return;
        }

        // Standard level progression
        let newlyCompleted = false;
        if (!solvedCurrent) {
          solvedCurrent = true;
          const key = `${activeLevel}_${activeStage}`;
          const prev = progress.stages[key] || 0;
          progress.stages[key] = prev + 1;
          progress.streak = (progress.streak || 0) + 1;
          if (prev < STAGE_GOAL && progress.stages[key] >= STAGE_GOAL) {
            newlyCompleted = true;
          }
          saveProgress();
          renderJourneyBar();
          renderLevel0Banner();
          renderLevelGrid();
          renderStageStepper();
          renderStageGoalBar();
        }

        const count = getStageCount(activeLevel, activeStage);
        tierProg.textContent = count >= STAGE_GOAL ? `Stage ★ Mastered (${count} solved)` : `${count} / ${STAGE_GOAL} to ★`;

        showFeedback(true, `<strong>Correct!</strong> Answer: <code>${currentQ.answerDisplay}</code> · Streak: <strong>${progress.streak}</strong>. <button type="button" class="btn btn-primary btn-sm" id="inline-next-q" style="margin-left:10px">Next Question &rarr;</button>`);
        const nextBtn = document.getElementById('inline-next-q');
        if (nextBtn) nextBtn.addEventListener('click', () => loadQuestion());

        if (newlyCompleted) showLevelUpBanner(true);
      } else {
        consecutiveMisses++;
        progress.streak = 0;
        saveProgress();
        recordMistakeInVault(currentQ, activeLevel, activeStage);

        const extra = diag
          ? `<br><span style="color:var(--res)"><strong>Diagnostic Tip:</strong> ${diag}</span>`
          : ' Try a hint from the ladder below, then check again!';
        showFeedback(false, `<strong>Not quite yet</strong> (saved to <em>Mistake Vault</em> for review). ${extra}`);

        if (consecutiveMisses >= 2 && !vaultReviewId) {
          const lvlInfo = getLevelInfo(activeLevel);
          const stepDownBtn = activeStage > 1
            ? `<button type="button" class="btn btn-soft btn-sm" id="nudge-stepdown">Step Back to Stage ${activeStage - 1}</button>`
            : activeLevel > 0
              ? `<button type="button" class="btn btn-soft btn-sm" id="nudge-lvl0">Try Level 0 Pre-Check</button>`
              : '';
          nudgeBox.innerHTML = `
            <div><strong>Need a quick breather?</strong> Review <em>${lvlInfo.helpLabel}</em> or step back to rebuild momentum.</div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              ${stepDownBtn}
              <button type="button" class="btn btn-ghost btn-sm" data-jump="${lvlInfo.helpTab}">Open ${lvlInfo.helpLabel} &rarr;</button>
            </div>
          `;
          nudgeBox.classList.remove('hidden');
          const sd = document.getElementById('nudge-stepdown');
          if (sd) sd.addEventListener('click', () => { consecutiveMisses = 0; loadQuestion({ stage: activeStage - 1 }); });
          const l0 = document.getElementById('nudge-lvl0');
          if (l0) l0.addEventListener('click', () => { consecutiveMisses = 0; loadQuestion({ level: 0, autoStage: true }); });
        }
      }
    }

    function showFeedback(ok, html) {
      feedbackBox.className = `feedback-box ${ok ? 'ok' : 'bad'}`;
      feedbackBox.innerHTML = html;
      feedbackBox.classList.remove('hidden');
    }

    // Event bindings
    hintBtn.addEventListener('click', () => {
      if (hintsShown >= currentQ.hints.length) return;
      const idx = hintsShown++;
      const div = document.createElement('div');
      div.className = 'hint-item';
      div.innerHTML = `<strong>Hint ${hintsShown}/3:</strong> ${currentQ.hints[idx]}`;
      hintLadder.appendChild(div);
      if (hintsShown >= 3) {
        hintBtn.textContent = 'All Hints Shown';
        hintBtn.disabled = true;
      } else {
        hintBtn.textContent = `Hint (${hintsShown + 1}/3)`;
      }
    });

    showSolBtn.addEventListener('click', () => {
      solBox.innerHTML = `
        <div class="eq-label" style="margin-bottom:6px">Full Worked Solution</div>
        ${currentQ.solution.map(line => `<div class="worked-step">${line}</div>`).join('')}
      `;
      solBox.classList.remove('hidden');
    });

    newQBtn.addEventListener('click', () => {
      if (vaultReviewId && vault.length > 1) {
        const nextItem = vault.find(v => v.id !== vaultReviewId) || vault[0];
        loadVaultItem(nextItem.id);
      } else {
        loadQuestion();
      }
    });

    form.addEventListener('submit', checkSubmission);

    keypad.addEventListener('click', e => {
      const btn = e.target.closest('.key-btn');
      if (!btn) return;
      const ins = btn.dataset.ins;
      const start = ansInput.selectionStart ?? ansInput.value.length;
      const end = ansInput.selectionEnd ?? ansInput.value.length;
      ansInput.value = ansInput.value.slice(0, start) + ins + ansInput.value.slice(end);
      ansInput.focus();
      ansInput.setSelectionRange(start + ins.length, start + ins.length);
    });

    level0Banner.addEventListener('click', () => {
      consecutiveMisses = 0;
      loadQuestion({ level: 0, autoStage: true });
    });
    level0Banner.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        consecutiveMisses = 0;
        loadQuestion({ level: 0, autoStage: true });
      }
    });

    tierGrid.addEventListener('click', e => {
      const btn = e.target.closest('.tier-btn');
      if (!btn) return;
      const lvl = Number(btn.dataset.level);
      if (!isLevelUnlocked(lvl)) {
        showFeedback(false, `<strong>Level ${lvl} is still locked.</strong> Earn 2 stars (Warm-Up + Core) on Level ${lvl - 1} to unlock it—or turn on <strong>Unlock All Levels</strong> above!`);
        return;
      }
      consecutiveMisses = 0;
      loadQuestion({ level: lvl, autoStage: true });
    });

    stageStepper.addEventListener('click', e => {
      const btn = e.target.closest('.stage-pill');
      if (!btn) return;
      const stg = Number(btn.dataset.stage);
      if (!isStageUnlocked(activeLevel, stg)) {
        showFeedback(false, `<strong>Stage ${stg} unlocks next!</strong> Solve ${STAGE_GOAL} questions in Stage ${stg - 1} first (or toggle <strong>Unlock All Levels</strong> above).`);
        return;
      }
      consecutiveMisses = 0;
      loadQuestion({ stage: stg });
    });

    // Vault panel actions
    vaultCloseBtn.addEventListener('click', () => {
      vaultDrawerOpen = false;
      renderVaultPanel();
    });

    vaultStartBtn.addEventListener('click', () => {
      if (!vault.length) return;
      vaultDrawerOpen = false;
      renderVaultPanel();
      loadVaultItem(vault[0].id);
    });

    vaultList.addEventListener('click', e => {
      const btn = e.target.closest('.vault-practice-one');
      if (!btn) return;
      vaultDrawerOpen = false;
      renderVaultPanel();
      loadVaultItem(btn.dataset.vid);
    });

    vaultExitBtn.addEventListener('click', () => {
      loadQuestion();
    });

    vaultClearBtn.addEventListener('click', () => {
      if (!confirm('Clear all saved items in your Mistake Vault?')) return;
      vault = [];
      saveVault();
      if (vaultReviewId) loadQuestion();
      else { renderJourneyBar(); renderVaultPanel(); }
    });

    freeToggle.checked = progress.freeExplore;
    freeToggle.addEventListener('change', () => {
      progress.freeExplore = freeToggle.checked;
      saveProgress();
      renderLevelGrid();
      renderStageStepper();
    });

    resetProgBtn.addEventListener('click', () => {
      if (!confirm('Reset all practice stars, level progress, streak, and Mistake Vault?')) return;
      progress = { stages: {}, streak: 0, freeExplore: progress.freeExplore };
      vault = [];
      saveProgress();
      saveVault();
      consecutiveMisses = 0;
      vaultDrawerOpen = false;
      renderVaultPanel();
      loadQuestion({ level: 1, stage: 1 });
    });

    LL.on('tabChange', ({ tab, opts }) => {
      if (tab === 'practice' && opts && opts.tier !== undefined) {
        const targetLvl = Math.min(LEVELS.length, Math.max(0, Number(opts.tier)));
        if (!isLevelUnlocked(targetLvl)) {
          progress.freeExplore = true;
          freeToggle.checked = true;
          saveProgress();
        }
        loadQuestion({ level: targetLvl, autoStage: true });
      }
    });

    const startRec = getRecommendedTarget();
    loadQuestion({ level: startRec.level, stage: startRec.stage });
  });
})();
