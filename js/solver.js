/* ==========================================================================
   Module 8: Detailed Step-by-Step Solution Calculator (Broad Parser + 6 Templates)
   ========================================================================== */
(function () {
  document.addEventListener('DOMContentLoaded', () => {
    const LL = window.LogLab;

    const freeForm = document.getElementById('solver-free-form');
    const freeInput = document.getElementById('solver-free-input');
    const exampleChips = document.getElementById('solver-example-chips');
    const tplTabs = document.getElementById('solver-tpl-tabs');
    const tplArea = document.getElementById('solver-tpl-form-area');
    const outputCard = document.getElementById('solver-output-card');
    const outputEl = document.getElementById('solver-output');

    let isInitialBoot = true;

    // ---- Formatting Helpers ----
    function fmt3sf(v) {
      if (!Number.isFinite(v)) return 'undefined';
      if (Math.abs(v) < 1e-10) return '0';
      return Number(v.toPrecision(3)).toString();
    }

    function fmtLog(b, argHtml, isBaseE = false) {
      if (isBaseE || Math.abs(b - Math.E) < 1e-5) return `ln(${argHtml})`;
      if (Math.abs(b - 10) < 1e-5) return `lg(${argHtml})`;
      return `log<sub>${LL.fmtNum(b, 3)}</sub>(${argHtml})`;
    }

    function fmtLinear(p, q, varName = 'x') {
      const pPart = p === 1 ? varName : p === -1 ? `−${varName}` : `${LL.fmtNum(p, 3)}${varName}`;
      if (Math.abs(q) < 1e-9) return pPart;
      return q > 0 ? `${pPart} + ${LL.fmtNum(q, 3)}` : `${pPart} − ${LL.fmtNum(Math.abs(q), 3)}`;
    }

    function fmtShift(q, varName = 'x') {
      if (Math.abs(q) < 1e-9) return varName;
      return q > 0 ? `${varName} + ${LL.fmtNum(q, 3)}` : `${varName} − ${LL.fmtNum(Math.abs(q), 3)}`;
    }

    function fmtQuad(a, b, c, v = 'x') {
      const parts = [];
      parts.push(a === 1 ? `${v}²` : a === -1 ? `−${v}²` : `${LL.fmtNum(a, 3)}${v}²`);
      if (Math.abs(b) > 1e-9) {
        const s = b > 0 ? '+' : '−';
        const ab = Math.abs(b);
        parts.push(`${s} ${ab === 1 ? v : LL.fmtNum(ab, 3) + v}`);
      }
      if (Math.abs(c) > 1e-9) {
        parts.push(`${c > 0 ? '+' : '−'} ${LL.fmtNum(Math.abs(c), 3)}`);
      }
      return parts.join(' ');
    }

    function findCommonSmallBase(a, b) {
      const bases = [2, 3, 5, 7, 10];
      for (const base of bases) {
        const pa = Math.log(a) / Math.log(base);
        const pb = Math.log(b) / Math.log(base);
        if (Math.abs(pa - Math.round(pa)) < 1e-7 && Math.abs(pb - Math.round(pb)) < 1e-7) {
          return { base, pa: Math.round(pa), pb: Math.round(pb) };
        }
      }
      return null;
    }

    // ---- Master Renderer (with visual pulse + smooth scroll on user action) ----
    function renderSolution({ category, problemHtml, steps, finalHtml, noSolution = false, tip }) {
      const stepsHtml = steps.map((st, idx) => `
        <div class="sol-step-card ${st.tone || ''}">
          <div class="sol-step-top">
            <span class="sol-step-num">Step ${idx + 1} · ${st.title}</span>
            <span class="badge ${st.tone === 'warn' ? 'badge-warn' : st.tone === 'check' ? 'badge-ok' : st.tone === 'reject' ? 'badge-danger' : 'badge-info'}">${st.rule}</span>
          </div>
          <div class="sol-step-math">${st.math}</div>
          <div class="sol-step-explain">${st.explain}</div>
        </div>
      `).join('');

      outputEl.innerHTML = `
        <div class="sol-header-box">
          <span class="eq-label">${category}</span>
          <div class="sol-problem-title">${problemHtml}</div>
        </div>

        <div class="sol-step-list">${stepsHtml}</div>

        <div class="sol-final-box ${noSolution ? 'none' : ''}">
          <span class="eq-label">${noSolution ? 'Notice' : 'Final Answer'}</span>
          <div class="sol-final-ans">${finalHtml}</div>
        </div>

        ${tip ? `<div class="sol-tip-box"><strong>Exam Tip:</strong> ${tip}</div>` : ''}
      `;

      if (!isInitialBoot && outputCard) {
        outputCard.classList.remove('sol-flash');
        void outputCard.offsetWidth; // restart animation
        outputCard.classList.add('sol-flash');

        const rect = outputCard.getBoundingClientRect();
        if (rect.top < 80 || rect.top > window.innerHeight - 140) {
          outputCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }
    }

    // =========================================================================
    // SOLVER 1: Evaluate Single Log OR Combine Two Logs
    // =========================================================================
    function solveSingleLog(b, y, isBaseE = false, frontCoeff = 1) {
      const bVal = isBaseE ? Math.E : b;
      const logPart = fmtLog(bVal, LL.fmtNum(y, 4), isBaseE);
      const prob = frontCoeff === 1 ? logPart : `${LL.fmtNum(frontCoeff, 3)} &middot; ${logPart}`;

      if (!(bVal > 0) || Math.abs(bVal - 1) < 1e-9) {
        return renderSolution({
          category: 'Logarithm Evaluation · Domain Error',
          problemHtml: prob,
          steps: [{ title: 'Check Base Restriction', rule: 'Domain Rule', tone: 'reject', math: `Base b = ${LL.fmtNum(bVal, 3)} is invalid`, explain: 'A logarithm base must satisfy b > 0 and b ≠ 1.' }],
          finalHtml: 'Undefined (Invalid Base)',
          noSolution: true
        });
      }
      if (!(y > 0)) {
        return renderSolution({
          category: 'Logarithm Evaluation · Domain Error',
          problemHtml: prob,
          steps: [{ title: 'Check Argument Restriction', rule: 'Domain Rule', tone: 'reject', math: `Argument y = ${LL.fmtNum(y, 4)} ≤ 0`, explain: 'You cannot take the logarithm of zero or a negative number because b^x is always strictly positive.' }],
          finalHtml: 'Undefined (Argument must be > 0)',
          noSolution: true
        });
      }

      const rawVal = Math.log(y) / Math.log(bVal);
      const val = frontCoeff * rawVal;
      const steps = [];
      const bDisp = isBaseE ? 'e' : LL.fmtNum(bVal, 3);
      const yDisp = LL.fmtNum(y, 4);

      steps.push({
        title: 'Translate to Exponential Question',
        rule: 'Definition',
        math: `Let u = ${logPart} &nbsp;&harr;&nbsp; ${bDisp}<sup>u</sup> = ${yDisp}`,
        explain: `A logarithm asks: "${bDisp} raised to what power gives ${yDisp}?"`
      });

      if (Math.abs(y - 1) < 1e-9) {
        steps.push({ title: 'Apply Zero-Power Rule', rule: 'Zero Rule', tone: 'check', math: `${bDisp}<sup>0</sup> = 1 &nbsp;&rArr;&nbsp; u = 0`, explain: 'Any valid base raised to power 0 equals 1.' });
      } else if (Math.abs(rawVal - Math.round(rawVal)) < 1e-7) {
        const k = Math.round(rawVal);
        steps.push({
          title: 'Match Powers Directly',
          rule: 'Index Form',
          tone: 'check',
          math: `${yDisp} = ${bDisp}<sup>${k}</sup> &nbsp;&rArr;&nbsp; ${logPart} = ${k}`,
          explain: k < 0 ? `Since ${yDisp} is a reciprocal fraction, the exponent is negative (${k}).` : `Express ${yDisp} directly as an exact power of ${bDisp}.`
        });
      } else if (!isBaseE) {
        const common = findCommonSmallBase(bVal, y);
        if (common) {
          steps.push({
            title: 'Change to Common Prime Base ' + common.base,
            rule: 'Change of Base',
            math: `${logPart} = log<sub>${common.base}</sub>(${yDisp}) / log<sub>${common.base}</sub>(${bDisp}) = ${common.pb} / ${common.pa}`,
            explain: `Both ${bDisp} = ${common.base}<sup>${common.pa}</sup> and ${yDisp} = ${common.base}<sup>${common.pb}</sup> are exact powers of ${common.base}!`
          });
        } else {
          steps.push({
            title: 'Apply Change of Base Formula',
            rule: 'Change of Base',
            math: `${logPart} = ln(${yDisp}) / ln(${bDisp}) = ${Math.log(y).toFixed(4)} / ${Math.log(bVal).toFixed(4)} = ${rawVal.toFixed(4)}`,
            explain: 'Convert to natural log (ln) or common log (lg) so you can evaluate accurately on any calculator.'
          });
        }
      } else {
        steps.push({
          title: 'Evaluate Natural Logarithm',
          rule: 'Base e',
          math: `ln(${yDisp}) = ${rawVal.toFixed(5)}`,
          explain: 'Use the ln key on your calculator (base e ≈ 2.7183).'
        });
      }

      if (frontCoeff !== 1) {
        steps.push({
          title: 'Multiply by Front Coefficient',
          rule: 'Arithmetic',
          tone: 'check',
          math: `${LL.fmtNum(frontCoeff, 3)} &times; ${LL.fmtNum(rawVal, 4)} = <strong>${LL.fmtNum(val, 4)}</strong>`,
          explain: 'Multiply the evaluated logarithm by the coefficient in front.'
        });
      }

      const exactStr = LL.fmtNum(val, 4);
      const isExact = Math.abs(val - Math.round(val * 12) / 12) < 1e-6;
      renderSolution({
        category: 'Exact & Calculator Logarithm Evaluation',
        problemHtml: `Evaluate ${prob}`,
        steps,
        finalHtml: isExact ? `${exactStr}${Math.abs(val - Math.round(val)) > 1e-6 ? ` &nbsp;(&approx; ${fmt3sf(val)})` : ''}` : `${val.toFixed(4)} &nbsp;(3 s.f.: ${fmt3sf(val)})`,
        tip: 'Always check whether the base and argument share a small prime base (like 2, 3, or 5) before reaching for a calculator!'
      });
    }

    function solveCombineLogs(b, p, M, op, q, N, isBaseE = false) {
      const bVal = isBaseE ? Math.E : b;
      const pTxt = p === 1 ? '' : `${LL.fmtNum(p, 2)} &middot; `;
      const qTxt = q === 1 ? '' : `${LL.fmtNum(q, 2)} &middot; `;
      const prob = `${pTxt}${fmtLog(bVal, LL.fmtNum(M, 3), isBaseE)} ${op === '+' ? '+' : '&minus;'} ${qTxt}${fmtLog(bVal, LL.fmtNum(N, 3), isBaseE)}`;

      if (!(bVal > 0) || Math.abs(bVal - 1) < 1e-9 || !(M > 0) || !(N > 0)) {
        return renderSolution({
          category: 'Log Laws Simplifier · Domain Error',
          problemHtml: prob,
          steps: [{ title: 'Domain Violation', rule: 'Domain Rule', tone: 'reject', math: 'Require b > 0, b ≠ 1, M > 0, N > 0', explain: 'Every base must be positive (≠ 1) and every argument must be strictly positive.' }],
          finalHtml: 'Undefined',
          noSolution: true
        });
      }

      const mp = Math.pow(M, p);
      const nq = Math.pow(N, q);
      const combined = op === '+' ? mp * nq : mp / nq;
      const ans = Math.log(combined) / Math.log(bVal);

      const steps = [];
      if (p !== 1 || q !== 1) {
        steps.push({
          title: 'Pull Front Coefficients Inside as Powers',
          rule: 'Power Law',
          math: `${fmtLog(bVal, `${LL.fmtNum(M, 3)}<sup>${LL.fmtNum(p, 2)}</sup>`, isBaseE)} ${op === '+' ? '+' : '&minus;'} ${fmtLog(bVal, `${LL.fmtNum(N, 3)}<sup>${LL.fmtNum(q, 2)}</sup>`, isBaseE)} = ${fmtLog(bVal, LL.fmtNum(mp, 4), isBaseE)} ${op === '+' ? '+' : '&minus;'} ${fmtLog(bVal, LL.fmtNum(nq, 4), isBaseE)}`,
          explain: 'Move multipliers in front inside as exponents: k·log(M) = log(M^k).'
        });
      }

      steps.push({
        title: op === '+' ? 'Combine Added Logs via Multiplication' : 'Combine Subtracted Logs via Division',
        rule: op === '+' ? 'Product Law' : 'Quotient Law',
        math: `${fmtLog(bVal, `${LL.fmtNum(mp, 4)} ${op === '+' ? '&times;' : '&divide;'} ${LL.fmtNum(nq, 4)}`, isBaseE)} = ${fmtLog(bVal, LL.fmtNum(combined, 4), isBaseE)}`,
        explain: op === '+' ? 'log_b(A) + log_b(B) = log_b(A · B).' : 'log_b(A) − log_b(B) = log_b(A / B).'
      });

      const exact = LL.fmtNum(ans, 4);
      const isClean = Math.abs(ans - Math.round(ans * 12) / 12) < 1e-6;
      steps.push({
        title: 'Evaluate the Single Logarithm',
        rule: isClean ? 'Exact Power' : 'Change of Base',
        tone: 'check',
        math: `${fmtLog(bVal, LL.fmtNum(combined, 4), isBaseE)} = ${isClean ? exact : ans.toFixed(4)}`,
        explain: isClean ? `Exact match! (${isBaseE ? 'e' : LL.fmtNum(bVal, 2)})^(${exact}) = ${LL.fmtNum(combined, 4)}.` : `Evaluated via ln(${LL.fmtNum(combined, 4)}) / ln(${isBaseE ? 'e' : LL.fmtNum(bVal, 3)}).`
      });

      renderSolution({
        category: 'Laws of Logarithms · Combine & Evaluate',
        problemHtml: `Simplify ${prob}`,
        steps,
        finalHtml: isClean ? exact : `${ans.toFixed(4)} &nbsp;(3 s.f.: ${fmt3sf(ans)})`,
        tip: 'Always apply the Power Law BEFORE combining logs with the Product or Quotient Law!'
      });
    }

    // =========================================================================
    // SOLVER 2: Exponential Equation or Inequality  k·A^(px + q) [op] B^(rx + s)
    // =========================================================================
    function solveExponential(A, p, q, op, B, r, s, isAE = false, isBE = false, frontK = 1, varName = 'x') {
      const Aval = isAE ? Math.E : A;
      let Bval = isBE ? Math.E : B;
      const Adisp = isAE ? 'e' : LL.fmtNum(Aval, 3);
      const origBDisp = isBE ? 'e' : LL.fmtNum(Bval, 3);
      const leftExp = fmtLinear(p, q, varName);
      const rightExp = Math.abs(r) < 1e-9 ? (Math.abs(s - 1) < 1e-9 ? '' : LL.fmtNum(s, 3)) : fmtLinear(r, s, varName);
      const ABaseHtml = Adisp.includes('/') ? `(${Adisp})` : Adisp;
      const BBaseHtml = origBDisp.includes('/') && rightExp ? `(${origBDisp})` : origBDisp;
      const opHtml = op === '<=' ? '&le;' : op === '>=' ? '&ge;' : op === '<' ? '&lt;' : op === '>' ? '&gt;' : '=';
      const kPrefix = frontK !== 1 ? `${LL.fmtNum(frontK, 3)} &middot; ` : '';
      const prob = `${kPrefix}${ABaseHtml}<sup>${leftExp}</sup> ${opHtml} ${BBaseHtml}${rightExp ? `<sup>${rightExp}</sup>` : ''}`;

      if (!(Aval > 0) || Math.abs(Aval - 1) < 1e-9) {
        return renderSolution({
          category: 'Exponential Solver · Invalid Base',
          problemHtml: prob,
          steps: [{ title: 'Base Check', rule: 'Domain Rule', tone: 'reject', math: `Base ${Adisp} must be > 0 and ≠ 1`, explain: 'Exponential bases must be positive and not equal to 1.' }],
          finalHtml: 'Invalid base',
          noSolution: true
        });
      }

      const steps = [];
      let curOp = op;
      const flipMap = { '<': '>', '>': '<', '<=': '>=', '>=': '<=', '=': '=' };

      // Handle leading multiplier k * A^(px+q) [op] B
      if (frontK !== 1 && Math.abs(r) < 1e-9 && Math.abs(s - 1) < 1e-9 && !isBE) {
        if (frontK < 0 && curOp !== '=') curOp = flipMap[curOp];
        Bval = Bval / frontK;
        const cOpHtml = curOp === '<=' ? '&le;' : curOp === '>=' ? '&ge;' : curOp === '<' ? '&lt;' : curOp === '>' ? '&gt;' : '=';
        steps.push({
          title: `Divide Both Sides by ${LL.fmtNum(frontK, 3)} First`,
          rule: 'Isolate Power',
          tone: frontK < 0 && op !== '=' ? 'warn' : '',
          math: `${ABaseHtml}<sup>${leftExp}</sup> ${cOpHtml} ${LL.fmtNum(B, 3)} / ${LL.fmtNum(frontK, 3)} = ${LL.fmtNum(Bval, 4)}`,
          explain: 'Always isolate the exponential term BEFORE taking logarithms!'
        });
      }

      const Bdisp = isBE ? 'e' : LL.fmtNum(Bval, 4);
      const curOpHtml = curOp === '<=' ? '&le;' : curOp === '>=' ? '&ge;' : curOp === '<' ? '&lt;' : curOp === '>' ? '&gt;' : '=';

      if (!(Bval > 0)) {
        const alwaysTrue = (curOp === '>' || curOp === '>=');
        steps.push({
          title: 'Apply Positive Range of Exponentials',
          rule: 'Range Rule',
          tone: alwaysTrue ? 'check' : 'reject',
          math: `${ABaseHtml}<sup>${leftExp}</sup> &gt; 0 for every real ${varName}`,
          explain: `A positive base raised to any real power is ALWAYS strictly positive, so it can never equal or be less than ${Bdisp}.`
        });
        return renderSolution({
          category: 'Exponential Solver · Range Property',
          problemHtml: prob,
          steps,
          finalHtml: alwaysTrue ? `True for all real ${varName}` : 'No real solution',
          noSolution: !alwaysTrue
        });
      }

      const lnA = Math.log(Aval);
      const lnB = Math.log(Bval);

      // Common small base shortcut
      const common = (!isAE && !isBE && curOp === '=' && Math.abs(r) < 1e-9 && Math.abs(s - 1) < 1e-9) ? findCommonSmallBase(Aval, Bval) : null;
      if (common && p !== 0) {
        const rhsVal = common.pb - common.pa * q;
        const xVal = rhsVal / (common.pa * p);
        steps.push({
          title: 'Rewrite Both Sides Using Common Base ' + common.base,
          rule: 'Matching Bases',
          math: `(${common.base}<sup>${common.pa}</sup>)<sup>${leftExp}</sup> = ${common.base}<sup>${common.pb}</sup> &nbsp;&rArr;&nbsp; ${common.base}<sup>${fmtLinear(common.pa * p, common.pa * q, varName)}</sup> = ${common.base}<sup>${common.pb}</sup>`,
          explain: `Since ${Adisp} = ${common.base}<sup>${common.pa}</sup> and ${Bdisp} = ${common.base}<sup>${common.pb}</sup>, matching bases gives an exact answer without a calculator!`
        });
        steps.push({
          title: 'Equate the Exponents',
          rule: 'One-to-One Property',
          math: `${fmtLinear(common.pa * p, common.pa * q, varName)} = ${common.pb}`,
          explain: 'When the bases are identical, their exponents must be equal.'
        });
        steps.push({
          title: `Solve for ${varName}`,
          rule: 'Linear Algebra',
          tone: 'check',
          math: `${LL.fmtNum(common.pa * p, 3)}${varName} = ${LL.fmtNum(rhsVal, 3)} &nbsp;&rArr;&nbsp; ${varName} = ${LL.fmtNum(xVal, 4)}`,
          explain: `Exact solution verified: ${ABaseHtml}^(${LL.fmtNum(p * xVal + q, 3)}) = ${Bdisp} ✓.`
        });
        return renderSolution({
          category: 'Exponential Equation · Matching Bases',
          problemHtml: `Solve ${prob}`,
          steps,
          finalHtml: `${varName} = ${LL.fmtNum(xVal, 4)}`,
          tip: 'Whenever both numbers are exact powers of 2, 3, or 5, matching bases gives an instant exact answer!'
        });
      }

      const rhsExprText = Math.abs(r) < 1e-9
        ? (Math.abs(s - 1) < 1e-9 ? `ln(${Bdisp})` : `${LL.fmtNum(s, 3)} ln(${Bdisp})`)
        : `(${rightExp}) ln(${Bdisp})`;

      steps.push({
        title: 'Take Natural Log (ln) of Both Sides',
        rule: 'Power Law',
        math: `(${leftExp}) &middot; ln(${Adisp}) ${curOpHtml} ${rhsExprText}`,
        explain: 'Taking ln of both sides pulls the unknown down from the exponent.'
      });

      const coeffX = p * lnA - r * lnB;
      const rhsConst = s * lnB - q * lnA;

      if (Math.abs(r) > 1e-9 || Math.abs(q) > 1e-9) {
        steps.push({
          title: `Expand Brackets & Collect ${varName}-Terms`,
          rule: 'Algebraic Rearrangement',
          math: `${varName}(${LL.fmtNum(p, 3)} ln ${Adisp}${Math.abs(r) > 1e-9 ? ` − ${LL.fmtNum(r, 3)} ln ${Bdisp}` : ''}) ${curOpHtml} ${LL.fmtNum(s, 3)} ln ${Bdisp}${Math.abs(q) > 1e-9 ? (q > 0 ? ` − ${LL.fmtNum(q, 3)} ln ${Adisp}` : ` + ${LL.fmtNum(Math.abs(q), 3)} ln ${Adisp}`) : ''}`,
          explain: `Numerically: (${coeffX.toFixed(4)})${varName} ${curOpHtml} ${rhsConst.toFixed(4)}.`
        });
      }

      if (Math.abs(coeffX) < 1e-10) {
        return renderSolution({
          category: 'Exponential Solver',
          problemHtml: `Solve ${prob}`,
          steps,
          finalHtml: Math.abs(rhsConst) < 1e-9 ? `Identity (all real ${varName})` : `No solution (${varName} cancels out)`,
          noSolution: Math.abs(rhsConst) >= 1e-9
        });
      }

      const flipped = curOp !== '=' && coeffX < 0;
      const finalOp = flipped ? flipMap[curOp] : curOp;
      const finalOpHtml = finalOp === '<=' ? '&le;' : finalOp === '>=' ? '&ge;' : finalOp === '<' ? '&lt;' : finalOp === '>' ? '&gt;' : '=';
      const xAns = rhsConst / coeffX;

      if (flipped) {
        steps.push({
          title: 'SIGN FLIP ALERT — Dividing by a Negative Coefficient!',
          rule: '⚠ Inequality Flip',
          tone: 'warn',
          math: `Coeff = ${coeffX.toFixed(4)} &lt; 0 &nbsp;&rArr;&nbsp; ${curOpHtml} flips to <strong>${finalOpHtml}</strong>`,
          explain: `Because ln(${Adisp}) is negative when 0 < base < 1, dividing both sides by ${coeffX.toFixed(4)} REVERSES the inequality sign! This is one of Cambridge's favorite A* traps.`
        });
      }

      steps.push({
        title: `Divide to Isolate ${varName}`,
        rule: 'Final Evaluation',
        tone: 'check',
        math: `${varName} ${finalOpHtml} ${rhsConst.toFixed(4)} / (${coeffX.toFixed(4)}) = ${xAns.toFixed(4)}`,
        explain: `Rounded to 3 significant figures (Cambridge standard): ${varName} ${finalOpHtml} ${fmt3sf(xAns)}.`
      });

      const intTip = flipped && (finalOp === '>' || finalOp === '>=')
        ? `Smallest integer satisfying this inequality: ${varName} = ${Math.floor(xAns) + 1}.`
        : 'Keep full calculator precision during intermediate steps; only round at the very end to 3 significant figures!';

      renderSolution({
        category: curOp === '=' ? 'Exponential Equation · Logarithm Method' : 'Exponential Inequality · A* Sign-Flip Solver',
        problemHtml: `Solve ${prob}`,
        steps,
        finalHtml: `${varName} ${finalOpHtml} ${fmt3sf(xAns)} &nbsp;<small style="font-weight:500">(4 d.p.: ${xAns.toFixed(4)})</small>`,
        tip: intTip
      });
    }

    // =========================================================================
    // SOLVER 3A: Single Linear Log Equation  c·log_b(px + q) = k
    // =========================================================================
    function solveLinearLogEq(b, p, q, k, isBaseE = false, frontC = 1) {
      const bVal = isBaseE ? Math.E : b;
      const bDisp = isBaseE ? 'e' : LL.fmtNum(bVal, 3);
      const lin = fmtLinear(p, q);
      const cPref = frontC === 1 ? '' : `${LL.fmtNum(frontC, 3)} &middot; `;
      const prob = `${cPref}${fmtLog(bVal, lin, isBaseE)} = ${LL.fmtNum(k, 3)}`;

      if (!(bVal > 0) || Math.abs(bVal - 1) < 1e-9 || p === 0 || frontC === 0) {
        return renderSolution({
          category: 'Logarithmic Equation · Invalid Parameters',
          problemHtml: prob,
          steps: [{ title: 'Check Parameters', rule: 'Validation', tone: 'reject', math: 'Need b > 0, b ≠ 1, and p ≠ 0', explain: 'Check your base and x-coefficient.' }],
          finalHtml: 'Invalid equation',
          noSolution: true
        });
      }

      const kEff = k / frontC;
      const rhs = Math.pow(bVal, kEff);
      const xAns = (rhs - q) / p;
      const checkArg = p * xAns + q;

      const steps = [
        {
          title: 'State the Domain Restriction First',
          rule: 'Domain Rule',
          math: `${lin} &gt; 0 &nbsp;&rArr;&nbsp; x ${p > 0 ? '&gt;' : '&lt;'} ${LL.fmtNum(-q / p, 3)}`,
          explain: 'Every argument inside a logarithm must stay strictly positive.'
        }
      ];

      if (frontC !== 1) {
        steps.push({
          title: `Divide Both Sides by ${LL.fmtNum(frontC, 3)}`,
          rule: 'Isolate Log',
          math: `${fmtLog(bVal, lin, isBaseE)} = ${LL.fmtNum(k, 3)} / ${LL.fmtNum(frontC, 3)} = ${LL.fmtNum(kEff, 4)}`,
          explain: 'Isolate the single logarithm before converting to exponential form.'
        });
      }

      steps.push(
        {
          title: 'Convert from Log Form to Exponential Form',
          rule: 'Definition',
          math: `${lin} = ${bDisp}<sup>${LL.fmtNum(kEff, 4)}</sup> = ${LL.fmtNum(rhs, 4)}`,
          explain: 'Use log_b(A) = k ↔ A = b^k to remove the logarithm cleanly.'
        },
        {
          title: 'Solve the Linear Equation for x',
          rule: 'Linear Algebra',
          math: `${LL.fmtNum(p, 3)}x = ${LL.fmtNum(rhs, 4)} ${q >= 0 ? `− ${LL.fmtNum(q, 3)}` : `+ ${LL.fmtNum(Math.abs(q), 3)}`} = ${LL.fmtNum(rhs - q, 4)} &nbsp;&rArr;&nbsp; x = ${LL.fmtNum(xAns, 4)}`,
          explain: 'Isolate x carefully by subtracting q and dividing by p.'
        },
        {
          title: 'Verify Against Domain Restriction',
          rule: 'Domain Check',
          tone: 'check',
          math: `Check: ${LL.fmtNum(p, 3)}(${LL.fmtNum(xAns, 4)}) ${q >= 0 ? `+ ${LL.fmtNum(q, 3)}` : `− ${LL.fmtNum(Math.abs(q), 3)}`} = ${LL.fmtNum(checkArg, 4)} &gt; 0 ✓`,
          explain: 'Argument is positive, so the root is 100% valid!'
        }
      );

      renderSolution({
        category: 'Linear Logarithmic Equation',
        problemHtml: `Solve ${prob}`,
        steps,
        finalHtml: `x = ${LL.fmtNum(xAns, 4)}${Math.abs(xAns - Math.round(xAns)) > 1e-6 ? ` &nbsp;(&approx; ${fmt3sf(xAns)})` : ''}`,
        tip: 'Watch out for the classic trap: log_2(3x - 1) = 4 means 3x - 1 = 2⁴ = 16, NOT 2 × 4 = 8!'
      });
    }

    // =========================================================================
    // SOLVER 3B: Two-Log Equation  log_b(p1*x + q1) ± log_b(p2*x + q2) = k
    // =========================================================================
    function solveTwoLogEq(b, p1, q1, op, p2, q2, k, isBaseE = false) {
      const bVal = isBaseE ? Math.E : b;
      const bDisp = isBaseE ? 'e' : LL.fmtNum(bVal, 3);
      const a1 = fmtLinear(p1, q1);
      const a2 = fmtLinear(p2, q2);
      const prob = `${fmtLog(bVal, a1, isBaseE)} ${op === '+' ? '+' : '&minus;'} ${fmtLog(bVal, a2, isBaseE)} = ${LL.fmtNum(k, 3)}`;

      if (!(bVal > 0) || Math.abs(bVal - 1) < 1e-9) {
        return renderSolution({
          category: 'Multi-Log Equation · Invalid Base',
          problemHtml: prob,
          steps: [{ title: 'Base Check', rule: 'Domain Rule', tone: 'reject', math: 'Base b must satisfy b > 0 and b ≠ 1', explain: 'Fix the base value.' }],
          finalHtml: 'Invalid base',
          noSolution: true
        });
      }

      const bk = Math.pow(bVal, k);
      const steps = [
        {
          title: 'Write Down Both Domain Restrictions',
          rule: 'Domain Rule',
          math: `${a1} &gt; 0 &nbsp;and&nbsp; ${a2} &gt; 0`,
          explain: 'Any final answer must keep BOTH expressions strictly positive.'
        }
      ];

      let candidates = [];

      if (op === '+') {
        steps.push({
          title: 'Combine Logs into a Single Product',
          rule: 'Product Law',
          math: `${fmtLog(bVal, `(${a1})(${a2})`, isBaseE)} = ${LL.fmtNum(k, 3)}`,
          explain: 'Adding logs of the same base multiplies their arguments.'
        });
        const A = p1 * p2;
        const B = p1 * q2 + p2 * q1;
        const C = q1 * q2 - bk;
        steps.push({
          title: 'Convert to Index Form & Expand Quadratic',
          rule: 'Index Form',
          math: `(${a1})(${a2}) = ${bDisp}<sup>${LL.fmtNum(k, 3)}</sup> = ${LL.fmtNum(bk, 4)} &nbsp;&rArr;&nbsp; ${fmtQuad(A, B, C)} = 0`,
          explain: `Expand the brackets and move ${LL.fmtNum(bk, 4)} to the left so RHS = 0.`
        });

        const disc = B * B - 4 * A * C;
        if (disc < -1e-9) {
          steps.push({ title: 'Check Discriminant', rule: 'Quadratic Formula', tone: 'reject', math: `Δ = (${LL.fmtNum(B, 3)})² − 4(${LL.fmtNum(A, 3)})(${LL.fmtNum(C, 3)}) = ${disc.toFixed(3)} &lt; 0`, explain: 'Negative discriminant means no real roots exist.' });
          return renderSolution({ category: 'Multi-Log Equation', problemHtml: `Solve ${prob}`, steps, finalHtml: 'No real solution', noSolution: true });
        }

        const r1 = (-B + Math.sqrt(Math.max(0, disc))) / (2 * A);
        const r2 = (-B - Math.sqrt(Math.max(0, disc))) / (2 * A);
        candidates = Math.abs(r1 - r2) < 1e-7 ? [r1] : [r1, r2];

        const intRoots = A === 1 && candidates.every(r => Math.abs(r - Math.round(r)) < 1e-6);
        const factorStr = intRoots && candidates.length === 2
          ? `(${fmtShift(-Math.round(r1))})(${fmtShift(-Math.round(r2))}) = 0 &nbsp;&rArr;&nbsp; `
          : `Quadratic formula (Δ = ${LL.fmtNum(disc, 3)}) &rArr; `;
        steps.push({
          title: 'Solve the Quadratic for Candidate Roots',
          rule: intRoots ? 'Factoring' : 'Quadratic Formula',
          math: `${factorStr}${candidates.map(r => `x = ${LL.fmtNum(r, 4)}`).join(' &nbsp;or&nbsp; ')}`,
          explain: 'These are candidate roots — NEVER stop here before running the domain check!'
        });
      } else {
        steps.push({
          title: 'Combine Logs into a Single Quotient',
          rule: 'Quotient Law',
          math: `${fmtLog(bVal, `(${a1}) / (${a2})`, isBaseE)} = ${LL.fmtNum(k, 3)}`,
          explain: 'Subtracting logs of the same base divides their arguments.'
        });
        steps.push({
          title: 'Convert to Index Form & Clear Fraction',
          rule: 'Index Form',
          math: `(${a1}) / (${a2}) = ${bDisp}<sup>${LL.fmtNum(k, 3)}</sup> = ${LL.fmtNum(bk, 4)} &nbsp;&rArr;&nbsp; ${a1} = ${LL.fmtNum(bk, 4)}(${a2})`,
          explain: `Multiply both sides by (${a2}) to get a clean linear equation.`
        });

        const coefX = p1 - bk * p2;
        const rhs = bk * q2 - q1;
        if (Math.abs(coefX) < 1e-9) {
          return renderSolution({ category: 'Multi-Log Equation', problemHtml: `Solve ${prob}`, steps, finalHtml: 'No solution (x cancels out)', noSolution: true });
        }
        const xVal = rhs / coefX;
        candidates = [xVal];
        steps.push({
          title: 'Solve Linear Equation',
          rule: 'Linear Algebra',
          math: `${LL.fmtNum(coefX, 4)}x = ${LL.fmtNum(rhs, 4)} &nbsp;&rArr;&nbsp; x = ${LL.fmtNum(xVal, 4)}`,
          explain: 'Collect x terms on one side and divide.'
        });
      }

      const validRoots = [];
      const checkLines = candidates.map(r => {
        const v1 = p1 * r + q1;
        const v2 = p2 * r + q2;
        const ok = v1 > 1e-9 && v2 > 1e-9;
        if (ok) validRoots.push(r);
        return ok
          ? `<span style="color:var(--ok)">✓ x = ${LL.fmtNum(r, 4)}: (${a1}) = ${LL.fmtNum(v1, 3)} &gt; 0, (${a2}) = ${LL.fmtNum(v2, 3)} &gt; 0 — <strong>VALID</strong></span>`
          : `<span style="color:var(--danger)">✗ x = ${LL.fmtNum(r, 4)}: gives negative/zero argument (${LL.fmtNum(Math.min(v1, v2), 3)} &le; 0) — <strong>REJECTED (Extraneous Root)</strong></span>`;
      });

      steps.push({
        title: 'Mandatory Exam Domain Check',
        rule: 'Extraneous Check',
        tone: validRoots.length === candidates.length ? 'check' : 'warn',
        math: checkLines.join('<br>'),
        explain: 'In Cambridge O Level / Add Math, showing the rejection of invalid roots earns the final accuracy mark (A1)!'
      });

      renderSolution({
        category: 'Multi-Log Equation · With Automatic Domain Check',
        problemHtml: `Solve ${prob}`,
        steps,
        finalHtml: validRoots.length ? validRoots.map(r => `x = ${LL.fmtNum(r, 4)}`).join(' &nbsp;or&nbsp; ') : 'No valid real solution (all roots rejected)',
        noSolution: validRoots.length === 0,
        tip: 'Always write "reject x = ... since log of a negative number is undefined" on your exam script to secure the final A1 mark.'
      });
    }

    // =========================================================================
    // SOLVER 3C: Logs on Both Sides  c1·log_b(p1*x+q1) = c2·log_b(p2*x+q2)
    // =========================================================================
    function solveEqualLogsEq(b, c1, p1, q1, c2, p2, q2, isBaseE = false) {
      const bVal = isBaseE ? Math.E : b;
      const a1 = fmtLinear(p1, q1);
      const a2 = fmtLinear(p2, q2);
      const prob = `${c1 === 1 ? '' : c1 + ' '}${fmtLog(bVal, a1, isBaseE)} = ${c2 === 1 ? '' : c2 + ' '}${fmtLog(bVal, a2, isBaseE)}`;

      const steps = [
        {
          title: 'State Both Domain Restrictions',
          rule: 'Domain Rule',
          math: `${a1} &gt; 0 &nbsp;and&nbsp; ${a2} &gt; 0`,
          explain: 'Both log arguments must stay strictly positive.'
        }
      ];

      let candidates = [];
      if (c1 === 1 && c2 === 1) {
        steps.push({
          title: 'Equate Arguments Directly (Same Base)',
          rule: 'One-to-One Property',
          math: `${a1} = ${a2}`,
          explain: 'Since both sides are a single logarithm with the exact same base, their arguments must be equal.'
        });
        const cx = p1 - p2;
        const rhs = q2 - q1;
        if (Math.abs(cx) < 1e-9) {
          return renderSolution({ category: 'Equal-Base Log Equation', problemHtml: `Solve ${prob}`, steps, finalHtml: Math.abs(rhs) < 1e-9 ? 'Identity' : 'No solution', noSolution: true });
        }
        const xv = rhs / cx;
        candidates = [xv];
        steps.push({ title: 'Solve Linear Equation', rule: 'Linear Algebra', math: `${LL.fmtNum(cx, 3)}x = ${LL.fmtNum(rhs, 3)} &nbsp;&rArr;&nbsp; x = ${LL.fmtNum(xv, 4)}`, explain: 'Isolate x.' });
      } else if ((c1 === 2 && c2 === 1) || (c1 === 1 && c2 === 2)) {
        // Move coefficient 2 inside as square!
        const sqP = c1 === 2 ? p1 : p2;
        const sqQ = c1 === 2 ? q1 : q2;
        const linP = c1 === 2 ? p2 : p1;
        const linQ = c1 === 2 ? q2 : q1;
        steps.push({
          title: 'Apply Power Law to Move 2 Inside',
          rule: 'Power Law',
          math: `${fmtLog(bVal, `(${fmtLinear(sqP, sqQ)})²`, isBaseE)} = ${fmtLog(bVal, fmtLinear(linP, linQ), isBaseE)}`,
          explain: 'Move the front multiplier 2 inside as a square BEFORE removing the logs!'
        });
        const A = sqP * sqP;
        const B = 2 * sqP * sqQ - linP;
        const C = sqQ * sqQ - linQ;
        steps.push({
          title: 'Equate Arguments & Form Quadratic',
          rule: 'Quadratic Form',
          math: `(${fmtLinear(sqP, sqQ)})² = ${fmtLinear(linP, linQ)} &nbsp;&rArr;&nbsp; ${fmtQuad(A, B, C)} = 0`,
          explain: 'Expand the square and move everything to one side.'
        });
        const disc = B * B - 4 * A * C;
        if (disc < -1e-9) {
          return renderSolution({ category: 'Logarithmic Equation', problemHtml: `Solve ${prob}`, steps, finalHtml: 'No real solution', noSolution: true });
        }
        const r1 = (-B + Math.sqrt(Math.max(0, disc))) / (2 * A);
        const r2 = (-B - Math.sqrt(Math.max(0, disc))) / (2 * A);
        candidates = Math.abs(r1 - r2) < 1e-7 ? [r1] : [r1, r2];
        steps.push({
          title: 'Solve Quadratic for Candidate Roots',
          rule: 'Quadratic Roots',
          math: candidates.map(r => `x = ${LL.fmtNum(r, 4)}`).join(' &nbsp;or&nbsp; '),
          explain: 'Check every candidate against the original domain!'
        });
      }

      const validRoots = [];
      const lines = candidates.map(r => {
        const v1 = p1 * r + q1;
        const v2 = p2 * r + q2;
        const ok = v1 > 1e-9 && v2 > 1e-9;
        if (ok) validRoots.push(r);
        return ok
          ? `<span style="color:var(--ok)">✓ x = ${LL.fmtNum(r, 4)} keeps both arguments positive (${LL.fmtNum(v1, 3)}, ${LL.fmtNum(v2, 3)}) — <strong>VALID</strong></span>`
          : `<span style="color:var(--danger)">✗ x = ${LL.fmtNum(r, 4)} gives ≤ 0 inside original log — <strong>REJECTED</strong></span>`;
      });
      steps.push({ title: 'Domain Verification', rule: 'Extraneous Check', tone: validRoots.length === candidates.length ? 'check' : 'warn', math: lines.join('<br>'), explain: 'Confirm every solution satisfies the original equation.' });

      renderSolution({
        category: 'Equal-Base Logarithmic Equation',
        problemHtml: `Solve ${prob}`,
        steps,
        finalHtml: validRoots.length ? validRoots.map(r => `x = ${LL.fmtNum(r, 4)}`).join(' &nbsp;or&nbsp; ') : 'No valid solution',
        noSolution: validRoots.length === 0,
        tip: 'Always check candidate roots in the ORIGINAL equation (before squaring or combining logs)!'
      });
    }

    // =========================================================================
    // SOLVER 4: Hidden Quadratic  a·(b^x)^2 + c·(b^x) + d = 0
    // =========================================================================
    function solveHiddenQuadratic(isBaseE, bNum, a, c, d) {
      const bVal = isBaseE ? Math.E : bNum;
      const bDisp = isBaseE ? 'e' : LL.fmtNum(bVal, 3);
      const prob = `${a === 1 ? '' : LL.fmtNum(a, 2)}${bDisp}<sup>2x</sup> ${c >= 0 ? '+' : '&minus;'} ${Math.abs(c) === 1 ? '' : LL.fmtNum(Math.abs(c), 2)}(${bDisp}<sup>x</sup>) ${d >= 0 ? '+' : '&minus;'} ${LL.fmtNum(Math.abs(d), 2)} = 0`;

      if (!(bVal > 0) || Math.abs(bVal - 1) < 1e-9 || a === 0) {
        return renderSolution({
          category: 'Hidden Quadratic · Invalid Parameters',
          problemHtml: prob,
          steps: [{ title: 'Check Inputs', rule: 'Validation', tone: 'reject', math: 'Require a ≠ 0 and base b > 0, b ≠ 1', explain: 'Enter valid quadratic coefficients.' }],
          finalHtml: 'Invalid equation',
          noSolution: true
        });
      }

      const steps = [
        {
          title: 'Recognize the Hidden Quadratic Substitution',
          rule: 'Substitution',
          math: `Notice ${bDisp}<sup>2x</sup> = (${bDisp}<sup>x</sup>)² &nbsp;&rArr;&nbsp; Let <strong>u = ${bDisp}<sup>x</sup></strong> (with <strong>u &gt; 0</strong>)`,
          explain: `Since ${bDisp}^x is strictly positive for all real x, any negative or zero root for u must be rejected.`
        },
        {
          title: 'Rewrite as a Standard Quadratic in u',
          rule: 'Quadratic Form',
          math: `${fmtQuad(a, c, d, 'u')} = 0`,
          explain: 'Solve for u using factoring or the quadratic formula.'
        }
      ];

      const disc = c * c - 4 * a * d;
      if (disc < -1e-9) {
        steps.push({ title: 'Discriminant Check', rule: 'Δ < 0', tone: 'reject', math: `Δ = (${c})² − 4(${a})(${d}) = ${disc.toFixed(3)} &lt; 0`, explain: 'No real solutions for u, hence no real x.' });
        return renderSolution({ category: 'Hidden Quadratic', problemHtml: `Solve ${prob}`, steps, finalHtml: 'No real solution', noSolution: true });
      }

      const u1 = (-c + Math.sqrt(Math.max(0, disc))) / (2 * a);
      const u2 = (-c - Math.sqrt(Math.max(0, disc))) / (2 * a);
      const uList = Math.abs(u1 - u2) < 1e-7 ? [u1] : [u1, u2];

      steps.push({
        title: 'Solve Quadratic for u',
        rule: 'Roots of u',
        math: `Δ = ${LL.fmtNum(disc, 3)} &nbsp;&rArr;&nbsp; ${uList.map(u => `u = ${LL.fmtNum(u, 4)}`).join(' &nbsp;or&nbsp; ')}`,
        explain: 'Now substitute u = ' + bDisp + '^x back in for each positive root.'
      });

      const validXs = [];
      const backLines = uList.map(u => {
        if (u <= 1e-10) {
          return `<span style="color:var(--danger)">✗ ${bDisp}<sup>x</sup> = ${LL.fmtNum(u, 4)} &le; 0 — <strong>REJECTED</strong> (no real x since ${bDisp}<sup>x</sup> &gt; 0)</span>`;
        }
        const xv = Math.log(u) / Math.log(bVal);
        const exactInt = Math.abs(xv - Math.round(xv)) < 1e-6;
        const exactDisp = exactInt ? String(Math.round(xv)) : isBaseE ? `ln(${LL.fmtNum(u, 3)}) ≈ ${fmt3sf(xv)}` : `${fmt3sf(xv)} (ln ${LL.fmtNum(u, 3)} / ln ${bDisp})`;
        validXs.push(exactDisp);
        return `<span style="color:var(--ok)">✓ ${bDisp}<sup>x</sup> = ${LL.fmtNum(u, 4)} &rArr; <strong>x = ${exactDisp}</strong></span>`;
      });

      steps.push({
        title: 'Convert Positive Roots Back to x & Reject u ≤ 0',
        rule: 'Range Check',
        tone: validXs.length < uList.length ? 'warn' : 'check',
        math: backLines.join('<br>'),
        explain: 'Apply logs to each positive u value to recover x.'
      });

      renderSolution({
        category: 'Hidden Quadratic in Exponentials',
        problemHtml: `Solve ${prob}`,
        steps,
        finalHtml: validXs.length ? validXs.map(s => `x = ${s}`).join(' &nbsp;or&nbsp; ') : 'No real solution (no positive u roots)',
        noSolution: validXs.length === 0,
        tip: 'Don’t stop after finding u! Always solve b^x = u for x, and reject any u ≤ 0.'
      });
    }

    // =========================================================================
    // SOLVER 5: Reciprocal Base Equation  log_b(x) + k·log_x(b) = c
    // =========================================================================
    function solveReciprocalBase(b, k, c) {
      const prob = `log<sub>${LL.fmtNum(b, 2)}</sub>(x) ${k >= 0 ? '+' : '&minus;'} ${LL.fmtNum(Math.abs(k), 2)} log<sub>x</sub>(${LL.fmtNum(b, 2)}) = ${LL.fmtNum(c, 2)}`;

      if (!(b > 0) || Math.abs(b - 1) < 1e-9) {
        return renderSolution({
          category: 'Reciprocal Base Equation · Invalid Base',
          problemHtml: prob,
          steps: [{ title: 'Base Check', rule: 'Domain Rule', tone: 'reject', math: 'Require b > 0 and b ≠ 1', explain: 'Enter a valid base.' }],
          finalHtml: 'Invalid base',
          noSolution: true
        });
      }

      const steps = [
        {
          title: 'State Base & Argument Restrictions',
          rule: 'Domain Rule',
          math: `Since x appears as a base in log<sub>x</sub>(${b}), require <strong>x &gt; 0 and x &ne; 1</strong>`,
          explain: 'Note also that log_b(x) ≠ 0 when x ≠ 1, so dividing by log_b(x) is safe.'
        },
        {
          title: 'Apply Reciprocal Swap Identity',
          rule: 'Change of Base',
          math: `log<sub>x</sub>(${b}) = 1 / log<sub>${b}</sub>(x) &nbsp;&rArr;&nbsp; log<sub>${b}</sub>(x) + (${k}) / log<sub>${b}</sub>(x) = ${c}`,
          explain: 'Swapping the base and argument flips the logarithm upside down!'
        },
        {
          title: 'Substitute u = log_b(x) & Multiply Through by u',
          rule: 'Quadratic Form',
          math: `u + (${k})/u = ${c} &nbsp;&rArr;&nbsp; ${fmtQuad(1, -c, k, 'u')} = 0`,
          explain: 'Multiply EVERY term (including u and the RHS) by u, then move all terms to one side.'
        }
      ];

      const disc = c * c - 4 * k;
      if (disc < -1e-9) {
        steps.push({ title: 'Discriminant Check', rule: 'Δ < 0', tone: 'reject', math: `Δ = (${-c})² − 4(${k}) = ${disc.toFixed(3)} &lt; 0`, explain: 'No real roots for u.' });
        return renderSolution({ category: 'Reciprocal Base Equation', problemHtml: `Solve ${prob}`, steps, finalHtml: 'No real solution', noSolution: true });
      }

      const u1 = (c + Math.sqrt(Math.max(0, disc))) / 2;
      const u2 = (c - Math.sqrt(Math.max(0, disc))) / 2;
      const uList = Math.abs(u1 - u2) < 1e-7 ? [u1] : [u1, u2];
      steps.push({
        title: 'Solve Quadratic for u = log_b(x)',
        rule: 'Solve u',
        math: uList.map(u => `log<sub>${b}</sub>(x) = ${LL.fmtNum(u, 4)}`).join(' &nbsp;or&nbsp; '),
        explain: 'Convert each value of u back into x using x = b^u.'
      });

      const validXs = [];
      const checkLines = uList.map(u => {
        const xv = Math.pow(b, u);
        if (Math.abs(xv - 1) < 1e-7) {
          return `<span style="color:var(--danger)">✗ u = 0 ⇒ x = 1 — <strong>REJECTED</strong> (base cannot be 1)</span>`;
        }
        validXs.push(xv);
        return `<span style="color:var(--ok)">✓ x = ${b}<sup>${LL.fmtNum(u, 3)}</sup> = <strong>${LL.fmtNum(xv, 4)}</strong> (x &gt; 0, x &ne; 1 ✓)</span>`;
      });

      steps.push({
        title: 'Convert Back to x & Verify Base Restrictions',
        rule: 'Domain Check',
        tone: 'check',
        math: checkLines.join('<br>'),
        explain: 'Every positive root other than 1 satisfies the original equation!'
      });

      renderSolution({
        category: 'Reciprocal-Base Logarithmic Equation',
        problemHtml: `Solve ${prob}`,
        steps,
        finalHtml: validXs.length ? validXs.map(x => `x = ${LL.fmtNum(x, 4)}`).join(' &nbsp;or&nbsp; ') : 'No valid solution',
        noSolution: validXs.length === 0,
        tip: 'Whenever you see log_b(x) and log_x(b) in the same equation, immediately replace log_x(b) with 1 / log_b(x)!'
      });
    }

    // =========================================================================
    // SOLVER 6: Add Math Calculus  d/dx[k ln(ax+b)]  &  ∫ k/(ax+b) dx
    // =========================================================================
    function solveCalculus(mode, k, a, b, x0, x1, x2) {
      const lin = fmtLinear(a, b);
      if (a === 0) {
        return renderSolution({
          category: 'Add Math Calculus · Invalid Inner Derivative',
          problemHtml: 'a cannot be 0',
          steps: [{ title: 'Check Coefficient a', rule: 'Validation', tone: 'reject', math: 'a = 0', explain: 'Set a ≠ 0 so the expression depends on x.' }],
          finalHtml: 'Invalid parameters',
          noSolution: true
        });
      }

      if (mode === 'diff') {
        const prob = `d/dx [${k === 1 ? '' : LL.fmtNum(k, 2) + ' '}ln(${lin})]`;
        const num = k * a;
        const inner = a * x0 + b;
        const steps = [
          {
            title: 'Identify Outer & Inner Functions',
            rule: 'Chain Rule',
            math: `Outer: ${LL.fmtNum(k, 2)} ln(u), &nbsp; Inner: u = ${lin} &nbsp;&rArr;&nbsp; du/dx = ${LL.fmtNum(a, 2)}`,
            explain: 'For y = k ln(ax + b), multiply k / (ax + b) by the derivative of the inside (a).'
          },
          {
            title: 'Apply d/dx [k ln(ax + b)] = ka / (ax + b)',
            rule: 'Log Derivative',
            math: `dy/dx = (${LL.fmtNum(k, 2)} &times; ${LL.fmtNum(a, 2)}) / (${lin}) = <strong>${LL.fmtNum(num, 2)} / (${lin})</strong>`,
            explain: `Valid on domain ${lin} > 0 (i.e. x ${a > 0 ? '>' : '<'} ${LL.fmtNum(-b / a, 3)}).`
          }
        ];

        if (inner > 0) {
          const grad = num / inner;
          const bSign = b >= 0 ? `+ ${LL.fmtNum(b, 2)}` : `&minus; ${LL.fmtNum(Math.abs(b), 2)}`;
          steps.push({
            title: `Evaluate Gradient at x = ${LL.fmtNum(x0, 2)}`,
            rule: 'Substitution',
            tone: 'check',
            math: `dy/dx = ${LL.fmtNum(num, 2)} / (${LL.fmtNum(a, 2)}(${LL.fmtNum(x0, 2)}) ${bSign}) = ${LL.fmtNum(num, 2)} / ${LL.fmtNum(inner, 3)} = <strong>${LL.fmtNum(grad, 4)}</strong>`,
            explain: `Inside value ${LL.fmtNum(inner, 3)} > 0, so the curve and its tangent exist at x = ${x0}.`
          });
          renderSolution({
            category: 'Add Math Calculus · Differentiation of ln(ax + b)',
            problemHtml: `Find ${prob} at x = ${LL.fmtNum(x0, 2)}`,
            steps,
            finalHtml: `dy/dx = ${LL.fmtNum(num, 2)}/(${lin}) &nbsp;|&nbsp; Gradient at x=${x0}: ${LL.fmtNum(grad, 4)}`,
            tip: 'Never forget the Chain Rule factor a! d/dx[ln(3x − 1)] is 3/(3x − 1), NOT 1/(3x − 1).'
          });
        } else {
          steps.push({
            title: `Check x = ${x0} Against Domain`,
            rule: 'Domain Error',
            tone: 'reject',
            math: `${lin} = ${LL.fmtNum(inner, 3)} &le; 0 at x = ${x0}`,
            explain: 'ln(ax + b) is undefined at this x₀! Pick an x₀ where ax + b > 0.'
          });
          renderSolution({
            category: 'Add Math Calculus · Differentiation',
            problemHtml: `Find ${prob}`,
            steps,
            finalHtml: `dy/dx = ${LL.fmtNum(num, 2)} / (${lin}) (undefined at x = ${x0})`,
            tip: 'Always check ax + b > 0 before plugging in an x-coordinate.'
          });
        }
      } else {
        const prob = `&int;<sub>${x1}</sub><sup>${x2}</sup> ${LL.fmtNum(k, 2)} / (${lin}) dx`;
        const coeff = k / a;
        const v1 = a * x1 + b;
        const v2 = a * x2 + b;
        const steps = [
          {
            title: 'Find Indefinite Integral Using Reverse Chain Rule',
            rule: 'Log Integral',
            math: `&int; ${LL.fmtNum(k, 2)} / (${lin}) dx = (${LL.fmtNum(k, 2)} / ${LL.fmtNum(a, 2)}) ln|${lin}| + c = <strong>${LL.fmtNum(coeff, 4)} ln|${lin}| + c</strong>`,
            explain: 'Divide by the inner x-coefficient a = ' + LL.fmtNum(a, 2) + ' when integrating 1/(ax + b).'
          }
        ];

        if (v1 > 0 && v2 > 0 && x2 > x1) {
          const ratio = v2 / v1;
          const val = coeff * Math.log(ratio);
          steps.push({
            title: `Substitute Upper (${x2}) and Lower (${x1}) Limits`,
            rule: 'Definite Integral',
            math: `${LL.fmtNum(coeff, 4)} [ ln(${LL.fmtNum(v2, 3)}) &minus; ln(${LL.fmtNum(v1, 3)}) ]`,
            explain: `Both ${LL.fmtNum(v1, 3)} > 0 and ${LL.fmtNum(v2, 3)} > 0, so the interval does not cross the asymptote.`
          });
          steps.push({
            title: 'Combine Using Quotient Law of Logarithms',
            rule: 'Quotient Law',
            tone: 'check',
            math: `${LL.fmtNum(coeff, 4)} ln(${LL.fmtNum(v2, 3)} / ${LL.fmtNum(v1, 3)}) = ${LL.fmtNum(coeff, 4)} ln(${LL.fmtNum(ratio, 4)}) &approx; ${val.toFixed(4)}`,
            explain: 'Cambridge Paper 1/2 frequently asks for the exact form p ln(q) — always combine the two logs!'
          });
          renderSolution({
            category: 'Add Math Calculus · Integration to ln(ax + b)',
            problemHtml: `Evaluate ${prob}`,
            steps,
            finalHtml: `${LL.fmtNum(coeff, 4)} ln(${LL.fmtNum(ratio, 4)}) &nbsp;(&approx; ${fmt3sf(val)})`,
            tip: 'Check your integral by differentiating it mentally: d/dx[(k/a) ln(ax+b)] = (k/a)·a/(ax+b) = k/(ax+b) ✓.'
          });
        } else {
          steps.push({
            title: 'Limit / Asymptote Alert',
            rule: 'Domain Check',
            tone: 'reject',
            math: `Lower inner = ${LL.fmtNum(v1, 3)}, Upper inner = ${LL.fmtNum(v2, 3)}`,
            explain: 'Ensure x₂ > x₁ and (${lin}) stays positive across [x₁, x₂].'
          });
          renderSolution({
            category: 'Add Math Calculus · Integration',
            problemHtml: `Evaluate ${prob}`,
            steps,
            finalHtml: `Indefinite: ${LL.fmtNum(coeff, 4)} ln|${lin}| + c`,
            tip: 'Watch for the vertical asymptote at ax + b = 0!'
          });
        }
      }
    }

    // =========================================================================
    // SOLVER 7: General Numeric Log / Index Expression Evaluator
    // =========================================================================
    function trySolveNumericExpression(raw, compact) {
      if (/[=<>]/.test(compact) || /[a-df-km-z]/i.test(compact.replace(/log_[\d.]+|lg|ln|sqrt/gi, ''))) {
        return false;
      }
      const steps = [];
      let expr = compact;

      // Replace log_b(arg) tokens step-by-step
      const logCalls = [];
      expr = expr.replace(/log_(\d+(?:\.\d+)?)\(([^()]+)\)/gi, (full, bStr, argStr) => {
        const b = Number(bStr);
        const a = LL.parseNumericInput(argStr);
        if (!(b > 0 && b !== 1 && a > 0)) return 'NaN';
        const val = Math.log(a) / Math.log(b);
        logCalls.push(`log<sub>${bStr}</sub>(${argStr}) = ${LL.fmtNum(val, 4)}`);
        return `(${val})`;
      });
      expr = expr.replace(/lg\(([^()]+)\)/gi, (full, argStr) => {
        const a = LL.parseNumericInput(argStr);
        if (!(a > 0)) return 'NaN';
        const val = Math.log10(a);
        logCalls.push(`lg(${argStr}) = ${LL.fmtNum(val, 4)}`);
        return `(${val})`;
      });
      expr = expr.replace(/ln\(([^()]+)\)/gi, (full, argStr) => {
        const a = LL.parseNumericInput(argStr);
        if (!(a > 0)) return 'NaN';
        const val = Math.log(a);
        logCalls.push(`ln(${argStr}) = ${LL.fmtNum(val, 4)}`);
        return `(${val})`;
      });

      const val = LL.parseNumericInput(expr);
      if (!Number.isFinite(val)) return false;

      if (logCalls.length) {
        steps.push({
          title: 'Evaluate Each Logarithm Term',
          rule: 'Term-by-Term',
          math: logCalls.join(' &nbsp;|&nbsp; '),
          explain: 'Evaluate each individual logarithm cleanly (using exact powers or Change of Base).'
        });
      }
      steps.push({
        title: 'Combine the Simplified Values',
        rule: 'Arithmetic Evaluation',
        tone: 'check',
        math: `${raw} = <strong>${LL.fmtNum(val, 4)}</strong>`,
        explain: `Final result to 4 d.p.: ${val.toFixed(4)} (3 s.f.: ${fmt3sf(val)}).`
      });

      const isExact = Math.abs(val - Math.round(val * 12) / 12) < 1e-6;
      renderSolution({
        category: 'Step-by-Step Expression Evaluator',
        problemHtml: `Evaluate ${raw}`,
        steps,
        finalHtml: isExact ? LL.fmtNum(val, 4) : `${val.toFixed(4)} &nbsp;(3 s.f.: ${fmt3sf(val)})`,
        tip: 'For mixed-base products like log₂(9) × log₃(4), you can also rewrite every term as lg(arg)/lg(base) and cancel matching logs!'
      });
      return true;
    }

    // =========================================================================
    // SMART FREE-TEXT PARSER (Broad, Forgiving Normalization)
    // =========================================================================
    function parseLinearExpr(str, varName = 'x') {
      let s = str.replace(/\s+/g, '').replace(/−/g, '-');
      if (/^[+-]?\d+(\.\d+)?$/.test(s)) return { p: 0, q: Number(s) };
      const re1 = new RegExp(`^([+-]?\\d*(?:\\.\\d+)?)${varName}([+-]\\d+(?:\\.\\d+)?)?$`, 'i');
      const m1 = s.match(re1);
      if (m1) {
        const pStr = m1[1];
        const p = pStr === '' || pStr === '+' ? 1 : pStr === '-' ? -1 : Number(pStr);
        const q = m1[2] ? Number(m1[2]) : 0;
        return { p, q };
      }
      const re2 = new RegExp(`^([+-]?\\d+(?:\\.\\d+)?)([+-]\\d*(?:\\.\\d+)?)${varName}$`, 'i');
      const m2 = s.match(re2);
      if (m2) {
        const q = Number(m2[1]);
        const pStr = m2[2];
        const p = pStr === '+' ? 1 : pStr === '-' ? -1 : Number(pStr);
        return { p, q };
      }
      return null;
    }

    function parseLogToken(token) {
      // Allows 1 level of nested parentheses inside log arguments (e.g. log_2(sqrt(8)), lg(sqrt(10)))
      const m = token.match(/^([+-]?\d*(?:\.\d+)?)\*?(log_([a-z0-9.]+)|lg|ln)\(((?:[^()]|\([^()]*\))+)\)$/i);
      if (!m) return null;
      const cStr = m[1];
      const coeff = cStr === '' || cStr === '+' ? 1 : cStr === '-' ? -1 : Number(cStr);
      const fn = m[2].toLowerCase();
      let b = 10, isBaseE = false, baseVar = false;
      if (fn === 'ln') { b = Math.E; isBaseE = true; }
      else if (fn === 'lg') { b = 10; }
      else {
        const bStr = m[3].toLowerCase();
        if (bStr === 'e') { b = Math.E; isBaseE = true; }
        else if (bStr === 'x') { baseVar = true; b = NaN; }
        else b = Number(bStr);
      }
      return { coeff, b, isBaseE, baseVar, arg: m[4] };
    }

    function parseAndSolveFreeText(raw) {
      const trimmed = (raw || '').trim();
      if (!trimmed) {
        freeInput.focus();
        return renderSolution({
          category: 'Enter a Problem First',
          problemHtml: 'The input box is empty',
          steps: [{
            title: 'Type an Equation or Click Any Example Chip Above',
            rule: 'Ready',
            tone: 'warn',
            math: 'log_2(x) + log_2(x - 2) = 3 &nbsp;|&nbsp; 3^(2x - 1) = 5^(x + 1) &nbsp;|&nbsp; 0.8^x < 0.05',
            explain: 'Type your homework problem into the box above and press Enter or click "Solve Step-by-Step →".'
          }],
          finalHtml: 'Waiting for your equation',
          noSolution: true
        });
      }

      let s = trimmed
        .replace(/−/g, '-')
        .replace(/×/g, '*')
        .replace(/÷/g, '/')
        .replace(/≤/g, '<=')
        .replace(/≥/g, '>=')
        .replace(/₀/g, '0').replace(/₁/g, '1').replace(/₂/g, '2').replace(/₃/g, '3').replace(/₄/g, '4')
        .replace(/₅/g, '5').replace(/₆/g, '6').replace(/₇/g, '7').replace(/₈/g, '8').replace(/₉/g, '9')
        .replace(/ₓ/g, 'x')
        .replace(/√\s*\(/g, 'sqrt(')
        .replace(/√\s*(\d+(?:\.\d+)?|e)/gi, 'sqrt($1)')
        .replace(/\blog\s*\(/gi, 'lg(')
        .replace(/\blog\s+([0-9.]+)\s*\(/gi, 'log_$1(')
        .replace(/\blog([0-9]+|x)\(/gi, 'log_$1(')
        .replace(/\b(lg|ln)\s+([0-9.]+|e\^?[+-]?[0-9.]*)/gi, '$1($2)');

      // Detect variable name (x, t, n, or y if no x present)
      const cleanedNoFns = s.replace(/d\/dx|log_[a-z0-9.]+|lg|ln|sqrt/gi, '');
      const varMatch = cleanedNoFns.match(/\b([xtn])\b/i) || cleanedNoFns.match(/([xtn])/i);
      const varName = varMatch ? varMatch[1].toLowerCase() : 'x';

      // 1. Calculus d/dx [k ln(ax+b)]
      const diffM = s.match(/^d\/dx\s*\[?\s*([+-]?\d*(?:\.\d+)?)\s*\*?\s*ln\(([^)]+)\)\s*\]?$/i);
      if (diffM) {
        const kStr = diffM[1];
        const k = kStr === '' || kStr === '+' ? 1 : kStr === '-' ? -1 : Number(kStr);
        const lin = parseLinearExpr(diffM[2], 'x');
        if (lin && lin.p !== 0) {
          const safeX0 = lin.p > 0 ? Math.max(1, Math.ceil(-lin.q / lin.p) + 1) : Math.floor(-lin.q / lin.p) - 1;
          return solveCalculus('diff', k, lin.p, lin.q, safeX0, 0, 2);
        }
      }

      const compact = s.replace(/\s+/g, '');

      // 2. Hidden quadratic in e^(2x) or b^(2x)
      const hqE = compact.match(/^([+-]?\d*(?:\.\d+)?)e\^\(?2x\)?([+-]\d*(?:\.\d+)?)\*?e\^x([+-]\d+(?:\.\d+)?)=0$/i);
      if (hqE) {
        const a = hqE[1] === '' || hqE[1] === '+' ? 1 : hqE[1] === '-' ? -1 : Number(hqE[1]);
        const c = hqE[2] === '+' ? 1 : hqE[2] === '-' ? -1 : Number(hqE[2]);
        return solveHiddenQuadratic(true, Math.E, a, c, Number(hqE[3]));
      }
      const hqB = compact.match(/^([+-]?\d*(?:\.\d+)?)\*?(\d+(?:\.\d+)?)\^\(?2x\)?([+-]\d*(?:\.\d+)?)\*?\(?(\d+(?:\.\d+)?)\^x\)?([+-]\d+(?:\.\d+)?)=0$/i);
      if (hqB && Number(hqB[2]) === Number(hqB[4])) {
        const a = hqB[1] === '' || hqB[1] === '+' ? 1 : hqB[1] === '-' ? -1 : Number(hqB[1]);
        const c = hqB[3] === '+' ? 1 : hqB[3] === '-' ? -1 : Number(hqB[3]);
        return solveHiddenQuadratic(false, Number(hqB[2]), a, c, Number(hqB[5]));
      }

      // 3. Reciprocal base equation: log_b(x) + k*log_x(b) = c
      const recM = compact.match(/^log_(\d+(?:\.\d+)?)\(x\)([+-]\d*(?:\.\d+)?)\*?log_x\((\d+(?:\.\d+)?)\)=([+-]?\d+(?:\.\d+)?)$/i);
      if (recM && Number(recM[1]) === Number(recM[3])) {
        const k = recM[2] === '+' ? 1 : recM[2] === '-' ? -1 : Number(recM[2]);
        return solveReciprocalBase(Number(recM[1]), k, Number(recM[4]));
      }

      // 4. Logs on BOTH sides: c1*log_b(p1*x+q1) = c2*log_b(p2*x+q2)
      const eqLogsM = compact.match(/^([+-]?\d*\*?(?:log_[\de.]+|lg|ln)\([^)]+\))=([+-]?\d*\*?(?:log_[\de.]+|lg|ln)\([^)]+\))$/i);
      if (eqLogsM) {
        const t1 = parseLogToken(eqLogsM[1]);
        const t2 = parseLogToken(eqLogsM[2]);
        if (t1 && t2 && Math.abs(t1.b - t2.b) < 1e-6) {
          const l1 = parseLinearExpr(t1.arg, 'x');
          const l2 = parseLinearExpr(t2.arg, 'x');
          if (l1 && l2 && ((t1.coeff === 1 && t2.coeff === 1) || (t1.coeff === 2 && t2.coeff === 1) || (t1.coeff === 1 && t2.coeff === 2))) {
            return solveEqualLogsEq(t1.b, t1.coeff, l1.p, l1.q, t2.coeff, l2.p, l2.q, t1.isBaseE);
          }
        }
      }

      // 5. Two-log equation: log_b(p1*x+q1) +/- log_b(p2*x+q2) = k
      const twoLogEq = compact.match(/^(log_[\de.]+|lg|ln)\(([^)]+)\)([+-])(log_[\de.]+|lg|ln)\(([^)]+)\)=([+-]?\d+(?:\.\d+)?)$/i);
      if (twoLogEq) {
        const t1 = parseLogToken(`${twoLogEq[1]}(${twoLogEq[2]})`);
        const t2 = parseLogToken(`${twoLogEq[4]}(${twoLogEq[5]})`);
        const l1 = parseLinearExpr(twoLogEq[2], 'x');
        const l2 = parseLinearExpr(twoLogEq[5], 'x');
        if (t1 && t2 && l1 && l2 && l1.p !== 0 && l2.p !== 0 && Math.abs(t1.b - t2.b) < 1e-6) {
          return solveTwoLogEq(t1.b, l1.p, l1.q, twoLogEq[3], l2.p, l2.q, Number(twoLogEq[6]), t1.isBaseE);
        }
      }

      // 6. Single linear log equation: [c*]log_b(px+q) = k
      const oneLogEq = compact.match(/^([+-]?\d*(?:\.\d+)?\*?(?:log_[\de.]+|lg|ln)\([^)]+\))=([+-]?\d+(?:\.\d+)?)$/i);
      if (oneLogEq) {
        const t = parseLogToken(oneLogEq[1]);
        if (t && !t.baseVar) {
          const lin = parseLinearExpr(t.arg, 'x');
          if (lin && lin.p !== 0) {
            return solveLinearLogEq(t.b, lin.p, lin.q, Number(oneLogEq[2]), t.isBaseE, t.coeff);
          }
        }
      }

      // 7. Exponential equation / inequality: [k*]A^(px+q) [op] B^(rx+s)  (supports x, t, or n!)
      const expM = compact.match(/^(?:([+-]?\d+(?:\.\d+)?)\*?)?\(?(\d+(?:\.\d+)?|e)\)?\^\(?([^)=<>]+)\)?(<=|>=|=|<|>)(\d+(?:\.\d+)?|e)(?:\^\(?([^)=<>]+)\)?)?$/i);
      if (expM) {
        const frontK = expM[1] ? Number(expM[1]) : 1;
        const isAE = expM[2].toLowerCase() === 'e';
        const isBE = expM[5].toLowerCase() === 'e';
        const A = isAE ? Math.E : Number(expM[2]);
        const B = isBE ? Math.E : Number(expM[5]);
        const lhs = parseLinearExpr(expM[3], varName);
        const rhs = expM[6] ? parseLinearExpr(expM[6], varName) : { p: 0, q: 1 };
        if (lhs && rhs) {
          return solveExponential(A, lhs.p, lhs.q, expM[4], B, rhs.p, rhs.q, isAE, isBE, frontK, varName);
        }
      }

      // 8. Combine two same-base numeric logs: p*log_b(M) +/- q*log_b(N) (supports nested sqrt)
      const logArgPat = '(?:[^()]|\\([^()]*\\))+';
      const combRe = new RegExp(`^([+-]?\\d*(?:\\.\\d+)?\\*?(?:log_[\\de.]+|lg|ln)\\(${logArgPat}\\))([+-])(\\d*(?:\\.\\d+)?\\*?(?:log_[\\de.]+|lg|ln)\\(${logArgPat}\\))$`, 'i');
      const combM = compact.match(combRe);
      if (combM) {
        const t1 = parseLogToken(combM[1]);
        const t2 = parseLogToken(combM[3]);
        if (t1 && t2 && Math.abs(t1.b - t2.b) < 1e-6) {
          const M = LL.parseNumericInput(t1.arg);
          const N = LL.parseNumericInput(t2.arg);
          if (Number.isFinite(M) && Number.isFinite(N)) {
            return solveCombineLogs(t1.b, t1.coeff, M, combM[2], t2.coeff, N, t1.isBaseE);
          }
        }
      }

      // 9. Single numeric log evaluation: [c*]log_b(y), lg(y), ln(y)
      const singleT = parseLogToken(compact);
      if (singleT && !singleT.baseVar) {
        const y = LL.parseNumericInput(singleT.arg);
        if (Number.isFinite(y)) {
          return solveSingleLog(singleT.b, y, singleT.isBaseE, singleT.coeff);
        }
      }

      // 10. General numeric log/index expression (e.g. log_2(8) + log_3(9), log_2(9)*log_3(4), 1/log_8(2))
      if (trySolveNumericExpression(trimmed, compact)) return;

      // Fallback guidance
      renderSolution({
        category: 'Need a Hand Formatting That?',
        problemHtml: trimmed,
        steps: [{
          title: 'Try Standard Syntax or Pick a Plug-In Template on the Left',
          rule: 'Format Guide',
          tone: 'warn',
          math: 'log_2(x) + log_2(x - 2) = 3 &nbsp;|&nbsp; 3^(2x - 1) = 5^(x + 1) &nbsp;|&nbsp; 2000*(1.08)^t = 5000',
          explain: 'Use <code>log_b(...)</code> for custom bases, <code>lg(...)</code> or <code>log(...)</code> for base 10, <code>ln(...)</code> for base e, and <code>^</code> for powers—or simply plug your numbers into any of the 6 Templates on the left!'
        }],
        finalHtml: 'Pick a template on the left or click any example chip above',
        noSolution: true
      });
    }

    // =========================================================================
    // 6 GUIDED PLUG-IN TEMPLATES (8B)
    // =========================================================================
    let activeTpl = 'eval';

    function renderTemplate() {
      if (activeTpl === 'eval') {
        tplArea.innerHTML = `
          <div class="segmented" id="tpl-eval-sub" style="margin-bottom:10px">
            <button type="button" class="seg-btn active" data-sub="single">Single log<sub>b</sub>(y)</button>
            <button type="button" class="seg-btn" data-sub="combine">Combine p·log ± q·log</button>
          </div>
          <div id="tpl-eval-fields"></div>
        `;
        let sub = 'single';
        const renderSub = () => {
          const box = document.getElementById('tpl-eval-fields');
          if (sub === 'single') {
            box.innerHTML = `
              <div class="solver-preview-eq">Evaluate: log<sub>b</sub>(y)</div>
              <div class="solver-tpl-grid">
                <label class="field"><span>Base b (or "e")</span><input type="text" id="t-ev-b" value="8" /></label>
                <label class="field"><span>Argument y (e.g. 16 or 1/8)</span><input type="text" id="t-ev-y" value="16" /></label>
              </div>
              <button type="button" class="btn btn-primary" id="t-ev-go" style="width:100%">Show Detailed Solution &rarr;</button>
            `;
            document.getElementById('t-ev-go').addEventListener('click', () => {
              const bRaw = document.getElementById('t-ev-b').value.trim().toLowerCase();
              const isE = bRaw === 'e';
              solveSingleLog(isE ? Math.E : LL.parseNumericInput(bRaw), LL.parseNumericInput(document.getElementById('t-ev-y').value), isE);
            });
          } else {
            box.innerHTML = `
              <div class="solver-preview-eq">p &middot; log<sub>b</sub>(M) &plusmn; q &middot; log<sub>b</sub>(N)</div>
              <div class="solver-tpl-grid">
                <label class="field"><span>Base b</span><input type="text" id="t-cb-b" value="3" /></label>
                <label class="field"><span>Coeff p</span><input type="number" id="t-cb-p" value="2" step="0.5" /></label>
                <label class="field"><span>Arg M</span><input type="text" id="t-cb-m" value="6" /></label>
                <label class="field"><span>Sign</span><select id="t-cb-op"><option value="-">&minus; (Subtract)</option><option value="+">+ (Add)</option></select></label>
                <label class="field"><span>Coeff q</span><input type="number" id="t-cb-q" value="1" step="0.5" /></label>
                <label class="field"><span>Arg N</span><input type="text" id="t-cb-n" value="4" /></label>
              </div>
              <button type="button" class="btn btn-primary" id="t-cb-go" style="width:100%">Show Detailed Solution &rarr;</button>
            `;
            document.getElementById('t-cb-go').addEventListener('click', () => {
              const bRaw = document.getElementById('t-cb-b').value.trim().toLowerCase();
              const isE = bRaw === 'e';
              solveCombineLogs(isE ? Math.E : LL.parseNumericInput(bRaw), Number(document.getElementById('t-cb-p').value), LL.parseNumericInput(document.getElementById('t-cb-m').value), document.getElementById('t-cb-op').value, Number(document.getElementById('t-cb-q').value), LL.parseNumericInput(document.getElementById('t-cb-n').value), isE);
            });
          }
        };
        document.querySelectorAll('#tpl-eval-sub .seg-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            document.querySelectorAll('#tpl-eval-sub .seg-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            sub = btn.dataset.sub;
            renderSub();
          });
        });
        renderSub();
      } else if (activeTpl === 'exp') {
        tplArea.innerHTML = `
          <div class="solver-preview-eq">A<sup>px + q</sup> &nbsp;[=, &lt;, &gt;]&nbsp; B<sup>rx + s</sup></div>
          <div class="solver-tpl-grid">
            <label class="field"><span>Base A (or e)</span><input type="text" id="t-ex-a" value="3" /></label>
            <label class="field"><span>p (in px+q)</span><input type="number" id="t-ex-p" value="2" step="0.5" /></label>
            <label class="field"><span>q (in px+q)</span><input type="number" id="t-ex-q" value="-1" step="0.5" /></label>
            <label class="field"><span>Relation</span><select id="t-ex-op"><option value="=">=</option><option value="<">&lt;</option><option value=">">&gt;</option><option value="<=">&le;</option><option value=">=">&ge;</option></select></label>
            <label class="field"><span>Base B (or e)</span><input type="text" id="t-ex-b" value="5" /></label>
            <label class="field"><span>r (0 if plain B)</span><input type="number" id="t-ex-r" value="1" step="0.5" /></label>
            <label class="field"><span>s (1 if plain B)</span><input type="number" id="t-ex-s" value="1" step="0.5" /></label>
          </div>
          <button type="button" class="btn btn-primary" id="t-ex-go" style="width:100%">Solve Step-by-Step &rarr;</button>
        `;
        document.getElementById('t-ex-go').addEventListener('click', () => {
          const aRaw = document.getElementById('t-ex-a').value.trim().toLowerCase();
          const bRaw = document.getElementById('t-ex-b').value.trim().toLowerCase();
          solveExponential(
            aRaw === 'e' ? Math.E : LL.parseNumericInput(aRaw),
            Number(document.getElementById('t-ex-p').value),
            Number(document.getElementById('t-ex-q').value),
            document.getElementById('t-ex-op').value,
            bRaw === 'e' ? Math.E : LL.parseNumericInput(bRaw),
            Number(document.getElementById('t-ex-r').value),
            Number(document.getElementById('t-ex-s').value),
            aRaw === 'e', bRaw === 'e'
          );
        });
      } else if (activeTpl === 'logeq') {
        tplArea.innerHTML = `
          <div class="solver-preview-eq">log<sub>b</sub>(x + p) &plusmn; log<sub>b</sub>(x + q) = k</div>
          <div class="solver-tpl-grid">
            <label class="field"><span>Base b (or e)</span><input type="text" id="t-le-b" value="2" /></label>
            <label class="field"><span>Shift p</span><input type="number" id="t-le-p" value="0" step="1" /></label>
            <label class="field"><span>Sign</span><select id="t-le-op"><option value="+">+ (Product)</option><option value="-">&minus; (Quotient)</option></select></label>
            <label class="field"><span>Shift q</span><input type="number" id="t-le-q" value="-2" step="1" /></label>
            <label class="field"><span>RHS k</span><input type="number" id="t-le-k" value="3" step="1" /></label>
          </div>
          <button type="button" class="btn btn-primary" id="t-le-go" style="width:100%">Solve + Run Domain Check &rarr;</button>
        `;
        document.getElementById('t-le-go').addEventListener('click', () => {
          const bRaw = document.getElementById('t-le-b').value.trim().toLowerCase();
          const isE = bRaw === 'e';
          solveTwoLogEq(isE ? Math.E : LL.parseNumericInput(bRaw), 1, Number(document.getElementById('t-le-p').value), document.getElementById('t-le-op').value, 1, Number(document.getElementById('t-le-q').value), Number(document.getElementById('t-le-k').value), isE);
        });
      } else if (activeTpl === 'quad') {
        tplArea.innerHTML = `
          <div class="solver-preview-eq">a &middot; b<sup>2x</sup> + c &middot; b<sup>x</sup> + d = 0</div>
          <div class="solver-tpl-grid">
            <label class="field"><span>Base b (or e)</span><input type="text" id="t-hq-b" value="2" /></label>
            <label class="field"><span>Coeff a</span><input type="number" id="t-hq-a" value="1" step="1" /></label>
            <label class="field"><span>Coeff c</span><input type="number" id="t-hq-c" value="-5" step="1" /></label>
            <label class="field"><span>Const d</span><input type="number" id="t-hq-d" value="4" step="1" /></label>
          </div>
          <button type="button" class="btn btn-primary" id="t-hq-go" style="width:100%">Solve Hidden Quadratic &rarr;</button>
        `;
        document.getElementById('t-hq-go').addEventListener('click', () => {
          const bRaw = document.getElementById('t-hq-b').value.trim().toLowerCase();
          const isE = bRaw === 'e';
          solveHiddenQuadratic(isE, isE ? Math.E : LL.parseNumericInput(bRaw), Number(document.getElementById('t-hq-a').value), Number(document.getElementById('t-hq-c').value), Number(document.getElementById('t-hq-d').value));
        });
      } else if (activeTpl === 'recip') {
        tplArea.innerHTML = `
          <div class="solver-preview-eq">log<sub>b</sub>(x) + k &middot; log<sub>x</sub>(b) = c</div>
          <div class="solver-tpl-grid">
            <label class="field"><span>Base b</span><input type="number" id="t-rb-b" value="2" min="2" step="1" /></label>
            <label class="field"><span>Coeff k</span><input type="number" id="t-rb-k" value="4" step="1" /></label>
            <label class="field"><span>RHS c</span><input type="number" id="t-rb-c" value="5" step="1" /></label>
          </div>
          <button type="button" class="btn btn-primary" id="t-rb-go" style="width:100%">Solve Reciprocal Base &rarr;</button>
        `;
        document.getElementById('t-rb-go').addEventListener('click', () => {
          solveReciprocalBase(Number(document.getElementById('t-rb-b').value), Number(document.getElementById('t-rb-k').value), Number(document.getElementById('t-rb-c').value));
        });
      } else {
        tplArea.innerHTML = `
          <div class="solver-preview-eq">Differentiate k ln(ax + b) &nbsp;or&nbsp; Integrate k / (ax + b)</div>
          <div class="solver-tpl-grid">
            <label class="field"><span>Mode</span><select id="t-ca-m"><option value="diff">Differentiate</option><option value="int">Definite Integral</option></select></label>
            <label class="field"><span>Multiplier k</span><input type="number" id="t-ca-k" value="6" step="1" /></label>
            <label class="field"><span>Inner a</span><input type="number" id="t-ca-a" value="2" step="1" /></label>
            <label class="field"><span>Const b</span><input type="number" id="t-ca-b" value="1" step="1" /></label>
            <label class="field"><span>At x₀ (diff)</span><input type="number" id="t-ca-x0" value="3" step="0.5" /></label>
            <label class="field"><span>Limits x₁, x₂ (int)</span><input type="text" id="t-ca-lim" value="1, 3" /></label>
          </div>
          <button type="button" class="btn btn-primary" id="t-ca-go" style="width:100%">Show Calculus Steps &rarr;</button>
        `;
        document.getElementById('t-ca-go').addEventListener('click', () => {
          const lims = document.getElementById('t-ca-lim').value.split(',').map(Number);
          solveCalculus(
            document.getElementById('t-ca-m').value,
            Number(document.getElementById('t-ca-k').value),
            Number(document.getElementById('t-ca-a').value),
            Number(document.getElementById('t-ca-b').value),
            Number(document.getElementById('t-ca-x0').value),
            Number.isFinite(lims[0]) ? lims[0] : 0,
            Number.isFinite(lims[1]) ? lims[1] : 2
          );
        });
      }
    }

    // Event wiring — Equation Builder Keypad (selectable log base, √, brackets, power)
    const baseSelect = document.getElementById('solver-base-select');
    const insertLogBtn = document.getElementById('solver-insert-log-btn');
    const mathKeys = document.getElementById('solver-math-keys');
    const clearInputBtn = document.getElementById('solver-clear-input-btn');

    function insertIntoFreeInput(openStr, closeStr = '') {
      const start = freeInput.selectionStart ?? freeInput.value.length;
      const end = freeInput.selectionEnd ?? freeInput.value.length;
      const selected = freeInput.value.slice(start, end);
      const nextVal = freeInput.value.slice(0, start) + openStr + selected + closeStr + freeInput.value.slice(end);
      freeInput.value = nextVal;
      freeInput.focus();
      const caret = selected.length > 0 ? start + openStr.length + selected.length + closeStr.length : start + openStr.length;
      freeInput.setSelectionRange(caret, caret);
    }

    function updateInsertLogBtnLabel() {
      if (!baseSelect || !insertLogBtn) return;
      const b = baseSelect.value;
      if (b === '10') insertLogBtn.innerHTML = 'lg( )';
      else if (b === 'e') insertLogBtn.innerHTML = 'ln( )';
      else insertLogBtn.innerHTML = `log<sub>${b}</sub>( )`;
    }

    if (baseSelect && insertLogBtn) {
      baseSelect.addEventListener('change', updateInsertLogBtnLabel);
      insertLogBtn.addEventListener('click', () => {
        const b = baseSelect.value;
        const prefix = b === '10' ? 'lg(' : b === 'e' ? 'ln(' : `log_${b}(`;
        insertIntoFreeInput(prefix, ')');
      });
      updateInsertLogBtnLabel();
    }

    if (mathKeys) {
      mathKeys.addEventListener('click', e => {
        const btn = e.target.closest('.key-btn');
        if (!btn || btn.id === 'solver-clear-input-btn') return;
        insertIntoFreeInput(btn.dataset.open || '', btn.dataset.close || '');
      });
    }

    if (clearInputBtn) {
      clearInputBtn.addEventListener('click', () => {
        freeInput.value = '';
        freeInput.focus();
      });
    }

    freeForm.addEventListener('submit', e => {
      e.preventDefault();
      parseAndSolveFreeText(freeInput.value);
    });

    exampleChips.addEventListener('click', e => {
      const btn = e.target.closest('.chip');
      if (!btn) return;
      freeInput.value = btn.dataset.ex;
      parseAndSolveFreeText(btn.dataset.ex);
    });

    tplTabs.addEventListener('click', e => {
      const btn = e.target.closest('.law-tab');
      if (!btn) return;
      tplTabs.querySelectorAll('.law-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeTpl = btn.dataset.tpl;
      renderTemplate();
    });

    // Initial render
    renderTemplate();
    freeInput.value = 'log_2(x) + log_2(x - 2) = 3';
    parseAndSolveFreeText('log_2(x) + log_2(x - 2) = 3');
    isInitialBoot = false;
  });
})();
