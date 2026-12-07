/* ==========================================================================
   Module 7B: Mixed Past-Paper Mini-Exam with Official-Style B1 / M1 / A1 Mark Scheme
   ========================================================================== */
(function () {
  document.addEventListener('DOMContentLoaded', () => {
    const LL = window.LogLab;

    // Helper evaluators for automatic final-answer checking
    function evalPQ(raw, p, q) {
      if (!raw) return NaN;
      let s = raw.trim().toLowerCase().replace(/\s+/g, '').replace(/−/g, '-');
      s = s.replace(/(\d)([pq(])/g, '$1*$2').replace(/\)([pq\d(])/g, ')*$1');
      if (!/^[0-9pq+\-*/().]+$/.test(s)) return NaN;
      try {
        // eslint-disable-next-line no-new-func
        return new Function('p', 'q', `"use strict"; return (${s});`)(p, q);
      } catch {
        return NaN;
      }
    }

    function matchNumber(raw, target, tol = 0.025) {
      const v = LL.parseNumericInput(raw);
      return Number.isFinite(v) && Math.abs(v - target) <= tol;
    }

    function matchRoots(raw, expectedRoots, tol = 0.03) {
      const parsed = (raw || '')
        .split(/[,;]+|\bor\b/i)
        .map(part => LL.parseNumericInput(part.replace(/^[xy]\s*=\s*/i, '')))
        .filter(n => Number.isFinite(n))
        .sort((a, b) => a - b);
      const exp = [...expectedRoots].sort((a, b) => a - b);
      return parsed.length === exp.length && exp.every((r, i) => Math.abs(parsed[i] - r) <= tol);
    }

    function matchPQ(raw, pCoeff, qCoeff) {
      return [[2.31, 4.17], [-1.7, 3.29], [4.13, -1.5]].every(([pv, qv]) => {
        const v = evalPQ(raw, pv, qv);
        return Number.isFinite(v) && Math.abs(v - (pCoeff * pv + qCoeff * qv)) < 1e-4;
      });
    }

    // ---- 3 Complete 20-Mark Past-Paper Sets ----
    const PAPERS = [
      {
        id: 'paper_a',
        code: 'Paper A',
        title: 'Class 9 & O Level Core',
        subtitle: 'Laws · p & q · Equations · Growth (20 marks)',
        questions: [
          {
            num: 1,
            marks: 3,
            level: 4,
            topic: 'Log Laws & Negative Powers',
            prompt: 'Without using a calculator, evaluate <code>2 log₃(6) − log₃(4) + log₅(1/25)</code>.',
            inputs: [{ key: 'ans', label: 'Final Exact Value', placeholder: 'e.g. 0', check: r => matchNumber(r, 0, 0.01) }],
            rubric: [
              { code: 'M1', text: 'Applies Power + Quotient Laws: <code>2 log₃(6) − log₃(4) = log₃(36 / 4) = log₃(9) = 2</code>', autoKey: null },
              { code: 'B1', text: 'Evaluates reciprocal log: <code>log₅(1/25) = log₅(5⁻²) = −2</code>', autoKey: null },
              { code: 'A1', text: 'Combines accurately: <code>2 + (−2) = 0</code>', autoKey: 'ans' }
            ]
          },
          {
            num: 2,
            marks: 4,
            level: 5,
            topic: 'Symbolic p & q + Linear Log Equation',
            prompt: '(a) Given <code>log<sub>b</sub>(2) = p</code> and <code>log<sub>b</sub>(3) = q</code>, express <code>log<sub>b</sub>(18)</code> in terms of <code>p</code> and <code>q</code>. <strong>[2]</strong><br>(b) Solve <code>log₂(3x − 1) = 4</code>. <strong>[2]</strong>',
            inputs: [
              { key: 'a', label: '(a) Expression in p & q', placeholder: 'e.g. p + 2q', check: r => matchPQ(r, 1, 2) },
              { key: 'b', label: '(b) Value of x', placeholder: 'e.g. 17/3', check: r => matchNumber(r, 17 / 3, 0.02) }
            ],
            rubric: [
              { code: 'M1', text: '(a) Prime factorizes <code>18 = 2 × 3²</code> and splits into <code>log_b(2) + 2 log_b(3)</code>', autoKey: null },
              { code: 'A1', text: '(a) Final symbolic expression: <code>p + 2q</code>', autoKey: 'a' },
              { code: 'M1', text: '(b) Converts to index form: <code>3x − 1 = 2⁴ = 16</code>', autoKey: null },
              { code: 'A1', text: '(b) Solves accurately: <code>x = 17/3</code> (or <code>5.67</code>)', autoKey: 'b' }
            ]
          },
          {
            num: 3,
            marks: 4,
            level: 8,
            topic: 'Product Log Equation & Domain Trap',
            prompt: 'Solve the equation <code>log₂(x) + log₂(x − 6) = 4</code>.',
            inputs: [{ key: 'ans', label: 'Valid root x', placeholder: 'e.g. 8', check: r => matchNumber(r, 8, 0.01) }],
            rubric: [
              { code: 'M1', text: 'Combines logs with Product Law: <code>log₂(x(x − 6)) = 4</code>', autoKey: null },
              { code: 'M1', text: 'Converts to quadratic: <code>x² − 6x = 2⁴ = 16 ⇒ x² − 6x − 16 = 0</code>', autoKey: null },
              { code: 'A1', text: 'Factors to obtain candidate roots: <code>(x − 8)(x + 2) = 0 ⇒ x = 8 or x = −2</code>', autoKey: null },
              { code: 'A1', text: 'Rejects extraneous root <code>x = −2</code> (since <code>x &gt; 0</code>) and states final answer <code>x = 8</code> only', autoKey: 'ans' }
            ]
          },
          {
            num: 4,
            marks: 4,
            level: 9,
            topic: 'Exponential & Hidden Quadratic',
            prompt: '(a) Solve <code>3^(x + 1) = 7</code>, giving your answer to 3 significant figures. <strong>[2]</strong><br>(b) Solve <code>2^(2x) − 5(2^x) + 4 = 0</code>. <strong>[2]</strong>',
            inputs: [
              { key: 'a', label: '(a) x (3 s.f.)', placeholder: 'e.g. 0.771', check: r => matchNumber(r, Math.log(7) / Math.log(3) - 1, 0.02) },
              { key: 'b', label: '(b) Both roots for x', placeholder: 'e.g. 0, 2', check: r => matchRoots(r, [0, 2]) }
            ],
            rubric: [
              { code: 'M1', text: '(a) Takes logs both sides: <code>(x + 1) ln 3 = ln 7 ⇒ x = (ln 7 / ln 3) − 1</code>', autoKey: null },
              { code: 'A1', text: '(a) <code>x = 0.771</code> (3 s.f.)', autoKey: 'a' },
              { code: 'M1', text: '(b) Substitutes <code>u = 2^x</code> and factors <code>(u − 4)(u − 1) = 0 ⇒ u = 1, 4</code>', autoKey: null },
              { code: 'A1', text: '(b) Converts back: <code>x = 0</code> and <code>x = 2</code>', autoKey: 'b' }
            ]
          },
          {
            num: 5,
            marks: 5,
            level: 10,
            topic: 'Compound Growth Word Problem',
            prompt: 'A savings account starts with <strong>$2000</strong> and grows by <strong>8% per year</strong> according to <code>A = 2000(1.08)^t</code>.<br>(a) Find the exact value of <code>t</code> (to 3 s.f.) when the account reaches <strong>$5000</strong>. <strong>[4]</strong><br>(b) State the least whole number of years needed to exceed $5000. <strong>[1]</strong>',
            inputs: [
              { key: 'a', label: '(a) t (3 s.f.)', placeholder: 'e.g. 11.9', check: r => matchNumber(r, Math.log(2.5) / Math.log(1.08), 0.06) },
              { key: 'b', label: '(b) Whole years', placeholder: 'e.g. 12', check: r => matchNumber(r, 12, 0.01) }
            ],
            rubric: [
              { code: 'M1', text: '(a) Sets up equation and divides: <code>(1.08)^t = 5000 / 2000 = 2.5</code>', autoKey: null },
              { code: 'M1', text: '(a) Takes <code>ln</code> or <code>lg</code> both sides: <code>t · ln(1.08) = ln(2.5)</code>', autoKey: null },
              { code: 'M1', text: '(a) Isolates <code>t = ln(2.5) / ln(1.08) = 11.905...</code>', autoKey: null },
              { code: 'A1', text: '(a) Rounds accurately to 3 s.f.: <code>t = 11.9</code> years', autoKey: 'a' },
              { code: 'B1', text: '(b) Rounds UP to next complete year: <code>12</code> years', autoKey: 'b' }
            ]
          }
        ]
      },
      {
        id: 'paper_b',
        code: 'Paper B',
        title: 'Add Math 4037 / 0606 Standard',
        subtitle: 'Change of Base · Reciprocal · eˣ · Linear Law (20 marks)',
        questions: [
          {
            num: 1,
            marks: 3,
            level: 6,
            topic: 'Change of Base & Reciprocal Swap',
            prompt: 'Evaluate exactly: <code>log₂(9) × log₃(4) − 1 / log₈(2)</code>.',
            inputs: [{ key: 'ans', label: 'Exact value', placeholder: 'e.g. 1', check: r => matchNumber(r, 1, 0.01) }],
            rubric: [
              { code: 'M1', text: 'Applies Change of Base: <code>(2 lg 3 / lg 2) × (2 lg 2 / lg 3) = 4</code>', autoKey: null },
              { code: 'B1', text: 'Uses Reciprocal Swap: <code>1 / log₈(2) = log₂(8) = 3</code>', autoKey: null },
              { code: 'A1', text: 'Subtracts accurately: <code>4 − 3 = 1</code>', autoKey: 'ans' }
            ]
          },
          {
            num: 2,
            marks: 4,
            level: 7,
            topic: 'Unmatched-Base Exponential Equation',
            prompt: 'Solve <code>3^(2x − 1) = 5^(x + 1)</code>, giving your answer to 3 significant figures.',
            inputs: [{ key: 'ans', label: 'x (3 s.f.)', placeholder: 'e.g. 4.61', check: r => matchNumber(r, Math.log(15) / Math.log(9 / 5), 0.03) }],
            rubric: [
              { code: 'M1', text: 'Takes <code>ln</code> (or <code>lg</code>) of both sides: <code>(2x − 1) ln 3 = (x + 1) ln 5</code>', autoKey: null },
              { code: 'M1', text: 'Expands and collects <code>x</code> terms: <code>x(2 ln 3 − ln 5) = ln 5 + ln 3</code>', autoKey: null },
              { code: 'M1', text: 'Isolates <code>x = ln(15) / ln(9/5) = 4.607...</code>', autoKey: null },
              { code: 'A1', text: 'Final answer to 3 s.f.: <code>x = 4.61</code>', autoKey: 'ans' }
            ]
          },
          {
            num: 3,
            marks: 4,
            level: 9,
            topic: 'Reciprocal-Base Log Equation',
            prompt: 'Solve the equation <code>log₂(x) + 4 logₓ(2) = 5</code>.',
            inputs: [{ key: 'ans', label: 'Both roots for x', placeholder: 'e.g. 2, 16', check: r => matchRoots(r, [2, 16]) }],
            rubric: [
              { code: 'M1', text: 'Converts base using <code>logₓ(2) = 1 / log₂(x)</code>', autoKey: null },
              { code: 'M1', text: 'Substitutes <code>u = log₂(x)</code> and clears denominator: <code>u² − 5u + 4 = 0</code>', autoKey: null },
              { code: 'A1', text: 'Solves quadratic: <code>u = 1</code> or <code>u = 4</code>', autoKey: null },
              { code: 'A1', text: 'Converts back & checks <code>x &gt; 0, x ≠ 1</code>: <code>x = 2</code> and <code>x = 16</code>', autoKey: 'ans' }
            ]
          },
          {
            num: 4,
            marks: 4,
            level: 9,
            topic: 'Hidden Quadratic in eˣ',
            prompt: 'Solve <code>e^(2x) − 4e^x − 5 = 0</code>, giving the exact value (or 3 s.f.).',
            inputs: [{ key: 'ans', label: 'Valid real root x', placeholder: 'e.g. ln(5) or 1.61', check: r => matchNumber(r, Math.log(5), 0.025) }],
            rubric: [
              { code: 'M1', text: 'Substitutes <code>u = e^x</code> to obtain <code>u² − 4u − 5 = 0</code>', autoKey: null },
              { code: 'A1', text: 'Factors to <code>(e^x − 5)(e^x + 1) = 0 ⇒ e^x = 5</code> or <code>e^x = −1</code>', autoKey: null },
              { code: 'B1', text: 'Explicitly rejects <code>e^x = −1</code> because <code>e^x &gt; 0</code> for all real <code>x</code>', autoKey: null },
              { code: 'A1', text: 'States final root: <code>x = ln(5) ≈ 1.61</code>', autoKey: 'ans' }
            ]
          },
          {
            num: 5,
            marks: 5,
            level: 10,
            topic: 'Linear Law (y = abˣ)',
            prompt: 'Variables <code>x</code> and <code>y</code> satisfy <code>y = ab^x</code>. When <code>lg y</code> is plotted against <code>x</code>, a straight line passes through <code>(1, 0.70)</code> and <code>(5, 1.90)</code>. Find <code>a</code> and <code>b</code> to 3 s.f.',
            inputs: [
              { key: 'a', label: 'Constant a (3 s.f.)', placeholder: 'e.g. 2.51', check: r => matchNumber(r, Math.pow(10, 0.4), 0.06) },
              { key: 'b', label: 'Constant b (3 s.f.)', placeholder: 'e.g. 2.00', check: r => matchNumber(r, Math.pow(10, 0.3), 0.05) }
            ],
            rubric: [
              { code: 'B1', text: 'Linearizes model: <code>lg y = (lg b)x + lg a</code>', autoKey: null },
              { code: 'M1', text: 'Finds gradient <code>m = (1.90 − 0.70) / (5 − 1) = 0.30</code>', autoKey: null },
              { code: 'A1', text: 'Recovers <code>b = 10^(0.30) = 2.00</code> (3 s.f.)', autoKey: 'b' },
              { code: 'M1', text: 'Finds y-intercept <code>c = 0.70 − 0.30(1) = 0.40</code>', autoKey: null },
              { code: 'A1', text: 'Recovers <code>a = 10^(0.40) = 2.51</code> (3 s.f.)', autoKey: 'a' }
            ]
          }
        ]
      },
      {
        id: 'paper_c',
        code: 'Paper C',
        title: 'Distinction / HOTS (4037 · 4049)',
        subtitle: 'Simultaneous · Domain · Calculus · Decay (20 marks)',
        questions: [
          {
            num: 1,
            marks: 4,
            level: 9,
            topic: 'Simultaneous Log Equations',
            prompt: 'Solve the simultaneous equations <code>log₂(x + y) = 3</code> and <code>log₃(x − y) = 1</code>.',
            inputs: [
              { key: 'x', label: 'Value of x', placeholder: 'e.g. 5.5', check: r => matchNumber(r, 5.5, 0.02) },
              { key: 'y', label: 'Value of y', placeholder: 'e.g. 2.5', check: r => matchNumber(r, 2.5, 0.02) }
            ],
            rubric: [
              { code: 'B1', text: 'Converts first equation: <code>x + y = 2³ = 8</code>', autoKey: null },
              { code: 'B1', text: 'Converts second equation: <code>x − y = 3¹ = 3</code>', autoKey: null },
              { code: 'M1', text: 'Adds equations to eliminate <code>y</code>: <code>2x = 11</code>', autoKey: null },
              { code: 'A1', text: 'Both accurate values: <code>x = 5.5</code> and <code>y = 2.5</code>', autoKey: 'both_xy' }
            ]
          },
          {
            num: 2,
            marks: 4,
            level: 8,
            topic: 'Power-Law Log Equation & Domain Check',
            prompt: 'Solve <code>2 log₃(x) = log₃(x + 6)</code>.',
            inputs: [{ key: 'ans', label: 'Valid root x', placeholder: 'e.g. 3', check: r => matchNumber(r, 3, 0.01) }],
            rubric: [
              { code: 'M1', text: 'Applies Power Law: <code>log₃(x²) = log₃(x + 6)</code>', autoKey: null },
              { code: 'M1', text: 'Equates arguments: <code>x² − x − 6 = 0</code>', autoKey: null },
              { code: 'A1', text: 'Factors to <code>(x − 3)(x + 2) = 0 ⇒ x = 3</code> or <code>x = −2</code>', autoKey: null },
              { code: 'A1', text: 'Rejects <code>x = −2</code> (since <code>log₃(x)</code> requires <code>x &gt; 0</code>) ⇒ <code>x = 3</code>', autoKey: 'ans' }
            ]
          },
          {
            num: 3,
            marks: 4,
            level: 10,
            topic: 'Differentiating ln(ax + b)',
            prompt: 'A curve has equation <code>y = 4 ln(3x − 1)</code> for <code>x &gt; 1/3</code>. Find the exact gradient of the curve at <code>x = 3</code>.',
            inputs: [{ key: 'ans', label: 'Gradient at x = 3', placeholder: 'e.g. 3/2 or 1.5', check: r => matchNumber(r, 1.5, 0.01) }],
            rubric: [
              { code: 'M1', text: 'Uses <code>d/dx [ln(ax + b)] = a / (ax + b)</code>', autoKey: null },
              { code: 'A1', text: 'Correct derivative with chain rule: <code>dy/dx = 4 × 3 / (3x − 1) = 12 / (3x − 1)</code>', autoKey: null },
              { code: 'M1', text: 'Substitutes <code>x = 3</code>: <code>12 / (9 − 1) = 12 / 8</code>', autoKey: null },
              { code: 'A1', text: 'Simplifies to <code>3/2</code> (or <code>1.5</code>)', autoKey: 'ans' }
            ]
          },
          {
            num: 4,
            marks: 4,
            level: 10,
            topic: 'Definite Integration of k / (ax + b)',
            prompt: 'Evaluate <code>&int;<sub>1</sub><sup>3</sup> 6 / (2x + 1) dx</code>, giving your answer as <code>3 ln(7/3)</code> or to 3 s.f.',
            inputs: [{ key: 'ans', label: 'Exact or 3 s.f. value', placeholder: 'e.g. 3*ln(7/3) or 2.54', check: r => matchNumber(r, 3 * Math.log(7 / 3), 0.03) }],
            rubric: [
              { code: 'M1', text: 'Integrates to form <code>k ln(2x + 1)</code>', autoKey: null },
              { code: 'A1', text: 'Divides by inner coefficient 2: <code>(6/2) ln(2x + 1) = 3 ln(2x + 1)</code>', autoKey: null },
              { code: 'M1', text: 'Applies limits 1 to 3: <code>3 ln(7) − 3 ln(3)</code>', autoKey: null },
              { code: 'A1', text: 'Combines using Quotient Law: <code>3 ln(7/3) ≈ 2.54</code>', autoKey: 'ans' }
            ]
          },
          {
            num: 5,
            marks: 4,
            level: 10,
            topic: 'Continuous Exponential Decay',
            prompt: 'The mass of a substance is modelled by <code>M = 80 e^(−0.12t)</code>, where <code>t</code> is in hours. Find the half-life <code>t</code> (when <code>M = 40</code>) to 3 s.f.',
            inputs: [{ key: 'ans', label: 'Half-life t (hours)', placeholder: 'e.g. 5.78', check: r => matchNumber(r, Math.log(2) / 0.12, 0.04) }],
            rubric: [
              { code: 'M1', text: 'Substitutes <code>M = 40</code> and divides by 80: <code>e^(−0.12t) = 0.5</code>', autoKey: null },
              { code: 'M1', text: 'Takes <code>ln</code> of both sides: <code>−0.12t = ln(0.5)</code>', autoKey: null },
              { code: 'M1', text: 'Divides: <code>t = ln(0.5) / (−0.12) = ln(2) / 0.12 = 5.776...</code>', autoKey: null },
              { code: 'A1', text: 'Rounds accurately to 3 s.f.: <code>t = 5.78</code> hours', autoKey: 'ans' }
            ]
          }
        ]
      }
    ];

    // State
    let history = LL.loadJSON(LL.STORAGE_KEYS.examHistory, {});
    let activePaperId = PAPERS[0].id;
    let submitted = false;
    let answers = {}; // { qNum: { work: '', inputs: { key: val } } }
    let earnedMarks = {}; // { `${qNum}_${rIdx}`: boolean }
    let timerId = null;
    let secondsLeft = 900; // 15 minutes

    const tabsEl = document.getElementById('me-paper-tabs');
    const stageEl = document.getElementById('me-stage');
    const timerToggle = document.getElementById('me-timer-toggle');
    const timerDisplay = document.getElementById('me-timer-display');

    const getPaper = () => PAPERS.find(p => p.id === activePaperId) || PAPERS[0];

    function stopTimer() {
      if (timerId) { clearInterval(timerId); timerId = null; }
    }

    function updateTimerUI() {
      const m = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
      const s = String(secondsLeft % 60).padStart(2, '0');
      timerDisplay.textContent = `${m}:${s}`;
    }

    function startTimerIfEnabled() {
      stopTimer();
      if (!timerToggle.checked || submitted) {
        timerDisplay.classList.add('hidden');
        return;
      }
      timerDisplay.classList.remove('hidden');
      updateTimerUI();
      timerId = setInterval(() => {
        secondsLeft--;
        updateTimerUI();
        if (secondsLeft <= 0) {
          stopTimer();
          gradePaper();
        }
      }, 1000);
    }

    function resetPaperState(paperId) {
      activePaperId = paperId;
      submitted = false;
      answers = {};
      earnedMarks = {};
      secondsLeft = 900;
      startTimerIfEnabled();
      renderTabs();
      renderStage();
    }

    function computeScore() {
      const paper = getPaper();
      let earned = 0;
      let total = 0;
      const perQ = [];

      paper.questions.forEach(q => {
        let qEarned = 0;
        q.rubric.forEach((_, ri) => {
          total++;
          if (earnedMarks[`${q.num}_${ri}`]) { earned++; qEarned++; }
        });
        perQ.push({ q, earned: qEarned, total: q.marks });
      });

      return { earned, total, pct: Math.round((earned / total) * 100), perQ };
    }

    function getGrade(pct) {
      if (pct >= 90) return { grade: 'A*', msg: 'Distinction-level mastery! Ready for Cambridge exam day.' };
      if (pct >= 80) return { grade: 'A', msg: 'Strong exam performance! Polish any missed method steps below.' };
      if (pct >= 70) return { grade: 'B', msg: 'Solid progress! Review the missed rubric steps to push into A/A*.' };
      if (pct >= 55) return { grade: 'C', msg: 'Good pass foundation—use the weakest-topic jump link below to gain fast marks.' };
      return { grade: 'Build', msg: 'Great exam practice! Compare your working against each M1 line and practice the weakest topic below.' };
    }

    function saveBestScore() {
      const { earned, total } = computeScore();
      const prev = history[activePaperId];
      if (!prev || earned > prev.best) {
        history[activePaperId] = { best: earned, total, updatedAt: Date.now() };
        LL.saveJSON(LL.STORAGE_KEYS.examHistory, history);
        renderTabs();
      }
    }

    function gradePaper() {
      stopTimer();
      submitted = true;
      const paper = getPaper();

      // Auto-check final answers and pre-award corresponding A1/M1 marks when answer is completely right!
      paper.questions.forEach(q => {
        const qAns = (answers[q.num] && answers[q.num].inputs) || {};
        const resultsByKey = {};
        q.inputs.forEach(inp => {
          resultsByKey[inp.key] = inp.check(qAns[inp.key] || '');
        });
        const allInputsCorrect = q.inputs.every(inp => resultsByKey[inp.key]);

        q.rubric.forEach((step, ri) => {
          const id = `${q.num}_${ri}`;
          if (allInputsCorrect) {
            // If all final answers for this question are right, pre-check all marks (learner can still uncheck if they guessed!)
            earnedMarks[id] = true;
          } else if (step.autoKey === 'both_xy') {
            earnedMarks[id] = Boolean(resultsByKey.x && resultsByKey.y);
          } else if (step.autoKey) {
            earnedMarks[id] = Boolean(resultsByKey[step.autoKey]);
          } else {
            // Leave method marks unchecked when final answer isn't right so learner self-marks honestly from their scratchpad!
            earnedMarks[id] = false;
          }
        });
      });

      saveBestScore();
      renderStage();
    }

    function renderTabs() {
      tabsEl.innerHTML = PAPERS.map(p => {
        const best = history[p.id];
        return `
          <button type="button" class="me-paper-btn ${p.id === activePaperId ? 'active' : ''}" data-paper="${p.id}">
            <div class="me-paper-top">
              <span>${p.code}</span>
              <span>${best ? `Best: ${best.best}/${best.total}` : '20 Marks'}</span>
            </div>
            <div class="me-paper-title">${p.title}</div>
            <div class="me-paper-sub">${p.subtitle}</div>
          </button>
        `;
      }).join('');
    }

    function renderStage() {
      const paper = getPaper();

      let bannerHtml = '';
      if (submitted) {
        const { earned, total, pct, perQ } = computeScore();
        const { grade, msg } = getGrade(pct);
        const weakest = [...perQ].sort((a, b) => (a.earned / a.total) - (b.earned / b.total))[0];
        bannerHtml = `
          <div class="me-score-banner">
            <div style="display:flex;align-items:center;gap:14px">
              <div class="me-grade-badge">${grade}</div>
              <div>
                <div style="font-size:1.05rem;font-weight:800">Mark Scheme Score: ${earned} / ${total} (${pct}%)</div>
                <div style="font-size:0.83rem;color:var(--text-muted)">${msg}</div>
                <div style="font-size:0.78rem;color:var(--text-subtle);margin-top:2px">Tick any <strong>M1 / B1</strong> method marks you earned in your working below to update your score live!</div>
              </div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              ${weakest && weakest.earned < weakest.total
                ? `<button type="button" class="btn btn-soft btn-sm" data-jump="practice" data-tier="${weakest.q.level}">Drill Weakest: Lv ${weakest.q.level} &rarr;</button>`
                : ''}
              <button type="button" class="btn btn-primary btn-sm" id="me-retake-btn">Retake ${paper.code} ↻</button>
            </div>
          </div>
        `;
      }

      const questionsHtml = paper.questions.map(q => {
        const qData = answers[q.num] || { work: '', inputs: {} };
        const qEarned = submitted
          ? q.rubric.filter((_, ri) => earnedMarks[`${q.num}_${ri}`]).length
          : null;

        let rubricHtml = '';
        if (submitted) {
          rubricHtml = `
            <div class="me-rubric-box">
              <div class="me-rubric-head">
                <span>Official-Style Mark Scheme · Topic: ${q.topic}</span>
                <span class="badge ${qEarned === q.marks ? 'badge-ok' : 'badge-info'}">Earned: ${qEarned} / ${q.marks}</span>
              </div>
              ${q.rubric.map((step, ri) => {
                const key = `${q.num}_${ri}`;
                const checked = Boolean(earnedMarks[key]);
                const codeCls = step.code.toLowerCase();
                return `
                  <label class="me-rubric-row ${checked ? 'earned' : ''}">
                    <input type="checkbox" class="me-mark-cb" data-mkey="${key}" ${checked ? 'checked' : ''} style="margin-top:3px" />
                    <span class="me-code ${codeCls}">${step.code}</span>
                    <span>${step.text}</span>
                  </label>
                `;
              }).join('')}
            </div>
          `;
        }

        return `
          <div class="me-q-card">
            <div class="me-q-head">
              <div class="me-q-prompt"><strong>Q${q.num}.</strong> ${q.prompt}</div>
              <span class="me-marks-pill">[${q.marks}]</span>
            </div>

            <div class="me-work-grid">
              <label class="field">
                <span>Working Scratchpad (write lines for M1 method marks)</span>
                <textarea class="me-scratch" data-qwork="${q.num}" placeholder="Line 1: ...&#10;Line 2: ..." ${submitted ? 'readonly' : ''}>${escapeHtml(qData.work || '')}</textarea>
              </label>
              <div class="me-ans-stack">
                ${q.inputs.map(inp => `
                  <label class="field">
                    <span>${inp.label}</span>
                    <input type="text" class="me-ans-input" data-qnum="${q.num}" data-ikey="${inp.key}" placeholder="${inp.placeholder}" value="${escapeHtml((qData.inputs && qData.inputs[inp.key]) || '')}" ${submitted ? 'readonly' : ''} />
                  </label>
                `).join('')}
              </div>
            </div>

            ${rubricHtml}
          </div>
        `;
      }).join('');

      const footerAction = submitted
        ? ''
        : `
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-top:14px">
            <span style="font-size:0.83rem;color:var(--text-muted)">Tip: Show at least 1–2 working lines per question so you can honestly award yourself <strong>M1</strong> method marks!</span>
            <button type="button" class="btn btn-primary" id="me-submit-btn">Submit Paper &amp; Open Mark Scheme ✓</button>
          </div>
        `;

      stageEl.innerHTML = `${bannerHtml}${questionsHtml}${footerAction}`;

      // Bind inputs while sitting exam
      stageEl.querySelectorAll('.me-scratch').forEach(ta => {
        ta.addEventListener('input', () => {
          const qn = Number(ta.dataset.qwork);
          if (!answers[qn]) answers[qn] = { work: '', inputs: {} };
          answers[qn].work = ta.value;
        });
      });

      stageEl.querySelectorAll('.me-ans-input').forEach(inp => {
        inp.addEventListener('input', () => {
          const qn = Number(inp.dataset.qnum);
          const ik = inp.dataset.ikey;
          if (!answers[qn]) answers[qn] = { work: '', inputs: {} };
          answers[qn].inputs[ik] = inp.value;
        });
      });

      const subBtn = document.getElementById('me-submit-btn');
      if (subBtn) subBtn.addEventListener('click', gradePaper);

      const retakeBtn = document.getElementById('me-retake-btn');
      if (retakeBtn) retakeBtn.addEventListener('click', () => resetPaperState(activePaperId));

      stageEl.querySelectorAll('.me-mark-cb').forEach(cb => {
        cb.addEventListener('change', () => {
          earnedMarks[cb.dataset.mkey] = cb.checked;
          saveBestScore();
          renderStage();
        });
      });
    }

    function escapeHtml(s) {
      return String(s || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    tabsEl.addEventListener('click', e => {
      const btn = e.target.closest('.me-paper-btn');
      if (!btn) return;
      if (btn.dataset.paper !== activePaperId) {
        resetPaperState(btn.dataset.paper);
      }
    });

    timerToggle.addEventListener('change', () => {
      if (!submitted) {
        secondsLeft = 900;
        startTimerIfEnabled();
      }
    });

    renderTabs();
    renderStage();
  });
})();
