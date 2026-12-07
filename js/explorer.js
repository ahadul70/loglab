/* ==========================================================================
   Module 1: Power <-> Log Explorer, 3-Token Memory Mask & Live Canvas Grapher
   ========================================================================== */
(function () {
  document.addEventListener('DOMContentLoaded', () => {
    const LL = window.LogLab;

    const state = {
      base: 2,
      isBaseE: false,
      exp: 3,
      mask: 'none', // 'none' | 'exp' | 'res' | 'base'
      showExpCurve: true,
      showLogCurve: true,
      showMirror: true,
      showTangent: false,
      tangentX: 2.0
    };

    // DOM elements
    const expDisplay = document.getElementById('exp-form-display');
    const logDisplay = document.getElementById('log-form-display');
    const intuitionEl = document.getElementById('explorer-intuition');
    const baseSlider = document.getElementById('base-slider');
    const expSlider = document.getElementById('exp-slider');
    const baseReadout = document.getElementById('base-readout');
    const expReadout = document.getElementById('exp-readout');
    const baseWarning = document.getElementById('base-warning');

    const maskBar = document.getElementById('mask-quiz-bar');
    const maskPrompt = document.getElementById('mask-prompt-text');
    const maskInput = document.getElementById('mask-answer-input');
    const maskFeedback = document.getElementById('mask-feedback');
    const maskCheckBtn = document.getElementById('mask-check-btn');
    const maskRevealBtn = document.getElementById('mask-reveal-btn');

    const canvas = document.getElementById('log-graph-canvas');
    const ctx = canvas.getContext('2d');
    const toggleExp = document.getElementById('toggle-exp-curve');
    const toggleLog = document.getElementById('toggle-log-curve');
    const toggleMirror = document.getElementById('toggle-mirror');
    const toggleTangent = document.getElementById('toggle-tangent');
    const tangentBox = document.getElementById('tangent-probe-box');
    const tangentSlider = document.getElementById('tangent-x-slider');
    const tangentReadout = document.getElementById('tangent-readout');
    const tangentStats = document.getElementById('tangent-stats');
    const graphFacts = document.getElementById('graph-facts');

    function getResult() {
      return Math.pow(state.base, state.exp);
    }

    function formatBaseText() {
      return state.isBaseE ? 'e' : LL.fmtNum(state.base, 2);
    }

    function formatResultText() {
      const y = getResult();
      if (state.isBaseE && Math.abs(state.exp - Math.round(state.exp)) < 1e-6 && state.exp !== 0 && state.exp !== 1) {
        return `e<sup>${Math.round(state.exp)}</sup> (&approx;${LL.fmtDec(y, 2)})`;
      }
      if (state.isBaseE && state.exp === 1) return `e (&approx;2.72)`;
      return LL.fmtNum(y, 3);
    }

    function renderBridge() {
      const bText = formatBaseText();
      const xText = LL.fmtNum(state.exp, 2);
      const yText = formatResultText();
      const yVal = getResult();

      const bTok = state.mask === 'base'
        ? `<span class="tok-chip masked">?</span>`
        : `<span class="tok-chip b">${bText}</span>`;
      const xTok = state.mask === 'exp'
        ? `<span class="tok-chip masked">?</span>`
        : `<span class="tok-chip x">${xText}</span>`;
      const yTok = state.mask === 'res'
        ? `<span class="tok-chip masked">?</span>`
        : `<span class="tok-chip y">${yText}</span>`;

      expDisplay.innerHTML = `${bTok}<sup>${xTok}</sup> = ${yTok}`;

      if (state.mask === 'base') {
        logDisplay.innerHTML = `log<sub>${bTok}</sub>(${yTok}) = ${xTok}`;
      } else if (state.isBaseE) {
        logDisplay.innerHTML = `<span class="tok-chip b">ln</span>(${yTok}) = ${xTok}`;
      } else if (Math.abs(state.base - 10) < 1e-6) {
        logDisplay.innerHTML = `<span class="tok-chip b">lg</span>(${yTok}) = ${xTok}`;
      } else {
        logDisplay.innerHTML = `log<sub>${bTok}</sub>(${yTok}) = ${xTok}`;
      }

      baseReadout.textContent = state.isBaseE ? 'e ≈ 2.7183 (ln)' : `${LL.fmtNum(state.base, 2)}${state.base === 10 ? ' (lg)' : state.base < 1 ? ' (decay)' : ''}`;
      expReadout.textContent = xText;

      // Intuition sentence
      const logPhrase = state.isBaseE ? `ln(${LL.fmtDec(yVal, 3)})` : state.base === 10 ? `lg(${LL.fmtNum(yVal, 3)})` : `log<sub>${bText}</sub>(${LL.fmtNum(yVal, 3)})`;
      if (state.mask === 'none') {
        let extra = '';
        if (state.exp === 0) extra = ' — Any valid base raised to 0 equals 1!';
        else if (state.exp < 0) extra = ' — A negative exponent produces a positive reciprocal fraction (still > 0!).';
        else if (Math.abs(state.exp - 0.5) < 1e-6) extra = ' — An exponent of 0.5 (1/2) means the square root!';
        else if (state.base < 1) extra = ' — With base 0 < b < 1, raising to larger powers shrinks y toward 0.';

        intuitionEl.innerHTML = `<strong>Plain English:</strong> <code>${logPhrase} = ${xText}</code> simply asks: <em>"<strong>${bText}</strong> raised to what power gives <strong>${LL.fmtNum(yVal, 3)}</strong>?"</em> Answer: <strong>${xText}</strong>${extra}`;
      } else {
        const targetLabel = state.mask === 'exp' ? 'exponent x' : state.mask === 'res' ? 'result y' : 'base b';
        intuitionEl.innerHTML = `<strong>Self-Test Active:</strong> Use the power ↔ log link to mentally solve for the hidden <strong>${targetLabel}</strong>, then test yourself above!`;
      }

      // Sync preset chips
      document.querySelectorAll('#base-presets .chip').forEach(btn => {
        const isMatch = btn.dataset.base === 'e' ? state.isBaseE : (!state.isBaseE && Math.abs(Number(btn.dataset.base) - state.base) < 1e-5);
        btn.classList.toggle('active', isMatch);
      });

      // Mask bar visibility
      if (state.mask === 'none') {
        maskBar.classList.add('hidden');
      } else {
        maskBar.classList.remove('hidden');
        const labelMap = {
          exp: 'Solve for the hidden exponent / log value (x):',
          res: 'Solve for the hidden result / argument (y):',
          base: 'Solve for the hidden base (b):'
        };
        maskPrompt.textContent = labelMap[state.mask];
      }
    }

    function checkMaskAnswer() {
      const userVal = LL.parseNumericInput(maskInput.value);
      if (Number.isNaN(userVal)) {
        maskFeedback.style.color = 'var(--danger)';
        maskFeedback.textContent = 'Enter a number or fraction like 3, -2, 1/8, or 0.5.';
        return;
      }
      const expected = state.mask === 'exp' ? state.exp : state.mask === 'res' ? getResult() : state.base;
      const tol = Math.max(0.02, Math.abs(expected) * 0.015);
      if (Math.abs(userVal - expected) <= tol) {
        maskFeedback.style.color = 'var(--ok)';
        maskFeedback.textContent = `Spot on! The hidden value is ${state.mask === 'base' && state.isBaseE ? 'e (≈ 2.72)' : LL.fmtNum(expected, 3)}.`;
      } else {
        maskFeedback.style.color = 'var(--danger)';
        maskFeedback.textContent = `Not quite — double-check how b^x = y rearranges, or try another value.`;
      }
    }

    function drawGraph() {
      const dpr = window.devicePixelRatio || 1;
      const cssW = canvas.clientWidth || 560;
      const cssH = Math.round(cssW * 0.72);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cs = getComputedStyle(document.documentElement);
      const colBg = cs.getPropertyValue('--surface-soft').trim();
      const colGrid = cs.getPropertyValue('--border').trim();
      const colAxis = cs.getPropertyValue('--text-subtle').trim();
      const colText = cs.getPropertyValue('--text').trim();
      const colBase = cs.getPropertyValue('--base').trim();
      const colExp = cs.getPropertyValue('--exp').trim();
      const colRes = cs.getPropertyValue('--res').trim();
      const colAccent = cs.getPropertyValue('--accent').trim();

      ctx.fillStyle = colBg;
      ctx.fillRect(0, 0, cssW, cssH);

      // Coordinate window [-4, 8] x [-4, 8] (square aspect-ish)
      const xMin = -4, xMax = 8, yMin = -4, yMax = 8;
      const toPx = x => ((x - xMin) / (xMax - xMin)) * cssW;
      const toPy = y => cssH - ((y - yMin) / (yMax - yMin)) * cssH;

      // Grid lines
      ctx.lineWidth = 1;
      ctx.strokeStyle = colGrid;
      for (let gx = Math.ceil(xMin); gx <= xMax; gx++) {
        const px = toPx(gx);
        ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, cssH); ctx.stroke();
      }
      for (let gy = Math.ceil(yMin); gy <= yMax; gy++) {
        const py = toPy(gy);
        ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(cssW, py); ctx.stroke();
      }

      // Axes
      ctx.strokeStyle = colAxis;
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(0, toPy(0)); ctx.lineTo(cssW, toPy(0)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(toPx(0), 0); ctx.lineTo(toPx(0), cssH); ctx.stroke();

      // Axis ticks
      ctx.fillStyle = colAxis;
      ctx.font = '11px JetBrains Mono, monospace';
      for (let n = -3; n <= 7; n++) {
        if (n === 0) continue;
        ctx.fillText(String(n), toPx(n) - 4, toPy(0) + 14);
        ctx.fillText(String(n), toPx(0) + 6, toPy(n) + 4);
      }

      // Asymptote highlights
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.5;
      if (state.showExpCurve) {
        ctx.strokeStyle = colBase;
        ctx.globalAlpha = 0.45;
        ctx.beginPath(); ctx.moveTo(0, toPy(0) - 1); ctx.lineTo(cssW, toPy(0) - 1); ctx.stroke();
      }
      if (state.showLogCurve) {
        ctx.strokeStyle = colExp;
        ctx.globalAlpha = 0.45;
        ctx.beginPath(); ctx.moveTo(toPx(0) + 1, 0); ctx.lineTo(toPx(0) + 1, cssH); ctx.stroke();
      }
      ctx.restore();

      // Mirror line y = x
      if (state.showMirror) {
        ctx.save();
        ctx.setLineDash([6, 5]);
        ctx.strokeStyle = colAxis;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(toPx(xMin), toPy(xMin));
        ctx.lineTo(toPx(xMax), toPy(xMax));
        ctx.stroke();
        ctx.fillStyle = colAxis;
        ctx.font = '600 11px Inter, sans-serif';
        ctx.fillText('y = x (mirror)', toPx(5.3), toPy(5.8));
        ctx.restore();
      }

      const b = state.base;
      const lnB = Math.log(b);

      // Curve y = b^x
      if (state.showExpCurve) {
        ctx.strokeStyle = colBase;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        let started = false;
        for (let px = 0; px <= cssW; px += 2) {
          const x = xMin + (px / cssW) * (xMax - xMin);
          const y = Math.pow(b, x);
          if (y >= yMin - 2 && y <= yMax + 2) {
            const py = toPy(y);
            if (!started) { ctx.moveTo(px, py); started = true; }
            else ctx.lineTo(px, py);
          } else {
            started = false;
          }
        }
        ctx.stroke();
        // Intercept (0, 1)
        drawDot(toPx(0), toPy(1), colBase, '(0, 1)', 8, -8);
      }

      // Curve y = log_b(x)
      if (state.showLogCurve) {
        ctx.strokeStyle = colExp;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        let started = false;
        for (let px = 0; px <= cssW; px += 1.5) {
          const x = xMin + (px / cssW) * (xMax - xMin);
          if (x <= 0.002) { started = false; continue; }
          const y = Math.log(x) / lnB;
          if (y >= yMin - 2 && y <= yMax + 2) {
            const py = toPy(y);
            if (!started) { ctx.moveTo(px, py); started = true; }
            else ctx.lineTo(px, py);
          } else {
            started = false;
          }
        }
        ctx.stroke();
        // Intercept (1, 0)
        drawDot(toPx(1), toPy(0), colExp, '(1, 0)', 8, 15);
      }

      // Active reflected pair (x, y) on b^x and (y, x) on log_b(x)
      const ax = state.exp;
      const ay = Math.pow(b, ax);
      const inViewExp = ax >= xMin && ax <= xMax && ay >= yMin && ay <= yMax;
      const inViewLog = ay >= xMin && ay <= xMax && ax >= yMin && ax <= yMax;

      if (state.showMirror && state.showExpCurve && state.showLogCurve && inViewExp && inViewLog) {
        ctx.save();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = colRes;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(toPx(ax), toPy(ay));
        ctx.lineTo(toPx(ay), toPy(ax));
        ctx.stroke();
        ctx.restore();
      }

      if (state.showExpCurve && inViewExp) {
        drawDot(toPx(ax), toPy(ay), colRes, `(${LL.fmtNum(ax, 2)}, ${LL.fmtNum(ay, 2)})`, 8, -10, 5.5);
      }
      if (state.showLogCurve && inViewLog) {
        drawDot(toPx(ay), toPy(ax), colRes, `(${LL.fmtNum(ay, 2)}, ${LL.fmtNum(ax, 2)})`, 8, 14, 5.5);
      }

      // Add Math Tangent Probe on y = log_b(x)
      if (state.showTangent && state.showLogCurve) {
        const x0 = state.tangentX;
        const y0 = Math.log(x0) / lnB;
        const slope = 1 / (x0 * lnB);

        const tx1 = Math.max(0.05, x0 - 2.4);
        const tx2 = x0 + 2.8;
        const ty1 = y0 + slope * (tx1 - x0);
        const ty2 = y0 + slope * (tx2 - x0);

        ctx.save();
        ctx.strokeStyle = colAccent;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(toPx(tx1), toPy(ty1));
        ctx.lineTo(toPx(tx2), toPy(ty2));
        ctx.stroke();
        ctx.restore();

        drawDot(toPx(x0), toPy(y0), colAccent, `P(${x0.toFixed(2)}, ${y0.toFixed(2)})`, 8, -12, 5.5);

        tangentReadout.innerHTML = `x<sub>0</sub> = ${x0.toFixed(2)}`;
        const derivFormula = state.isBaseE
          ? `d/dx[ln x] = 1/x = 1/${x0.toFixed(2)}`
          : `d/dx[log<sub>${formatBaseText()}</sub> x] = 1/(x · ln ${formatBaseText()})`;
        tangentStats.innerHTML = `
          <span><strong>Curve:</strong> y = ${state.isBaseE ? 'ln(x)' : `log<sub>${formatBaseText()}</sub>(x)`}</span>
          <span><strong>Formula:</strong> ${derivFormula}</span>
          <span><strong>Gradient m:</strong> ${slope.toFixed(4)}</span>
        `;
      }

      // Graph facts cards
      const bStr = formatBaseText();
      const behavior = b > 1 ? 'Strictly increasing' : 'Strictly decreasing (0 < b < 1)';
      graphFacts.innerHTML = `
        <div class="fact-pill"><strong>y = ${bStr}<sup>x</sup></strong>Domain: all real x · Range: y &gt; 0 · Asymptote: y = 0</div>
        <div class="fact-pill"><strong>y = ${state.isBaseE ? 'ln(x)' : `log<sub>${bStr}</sub>(x)`}</strong>Domain: x &gt; 0 · Range: all real y · Asymptote: x = 0</div>
        <div class="fact-pill"><strong>Key Intercepts</strong>Exp passes through (0, 1) · Log passes through (1, 0)</div>
        <div class="fact-pill"><strong>Trend &amp; Symmetry</strong>${behavior} · Exact reflection across y = x</div>
      `;

      function drawDot(px, py, color, label, dx, dy, r = 4.5) {
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.strokeStyle = colBg;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        if (label) {
          ctx.fillStyle = colText;
          ctx.font = '600 11px JetBrains Mono, monospace';
          ctx.fillText(label, Math.min(Math.max(px + dx, 6), cssW - 95), Math.min(Math.max(py + dy, 14), cssH - 8));
        }
      }
    }

    function updateAll() {
      renderBridge();
      drawGraph();
    }

    // Event wiring
    baseSlider.addEventListener('input', () => {
      let val = Number(baseSlider.value);
      if (Math.abs(val - 1) < 0.01) {
        val = val >= state.base ? 1.25 : 0.75;
        baseSlider.value = val;
        baseWarning.innerHTML = `<strong style="color:var(--danger)">Skipped b = 1!</strong> Base cannot be 1 because <code>1<sup>x</sup> = 1</code> for every x, so <code>log<sub>1</sub>(y)</code> is undefined.`;
      } else {
        baseWarning.innerHTML = `Valid base: <code>b &gt; 0</code> and <code>b &ne; 1</code> (because <code>1<sup>x</sup></code> is always <code>1</code>).`;
      }
      state.isBaseE = false;
      state.base = val;
      maskFeedback.textContent = '';
      updateAll();
    });

    expSlider.addEventListener('input', () => {
      state.exp = Number(expSlider.value);
      maskFeedback.textContent = '';
      updateAll();
    });

    document.querySelectorAll('#base-presets .chip').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.dataset.base === 'e') {
          state.isBaseE = true;
          state.base = Math.E;
          baseSlider.value = 2.75;
        } else {
          state.isBaseE = false;
          state.base = Number(btn.dataset.base);
          baseSlider.value = state.base;
        }
        maskFeedback.textContent = '';
        updateAll();
      });
    });

    document.querySelectorAll('#olevel-presets .chip').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.dataset.b === 'e') {
          state.isBaseE = true;
          state.base = Math.E;
          baseSlider.value = 2.75;
        } else {
          state.isBaseE = false;
          state.base = Number(btn.dataset.b);
          baseSlider.value = state.base;
        }
        state.exp = Number(btn.dataset.x);
        expSlider.value = state.exp;
        maskFeedback.textContent = '';
        updateAll();
      });
    });

    document.querySelectorAll('#mask-controls .seg-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#mask-controls .seg-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.mask = btn.dataset.mask;
        maskInput.value = '';
        maskFeedback.textContent = '';
        renderBridge();
      });
    });

    maskCheckBtn.addEventListener('click', checkMaskAnswer);
    maskInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); checkMaskAnswer(); }
    });
    maskRevealBtn.addEventListener('click', () => {
      const expected = state.mask === 'exp' ? state.exp : state.mask === 'res' ? getResult() : state.base;
      maskFeedback.style.color = 'var(--base)';
      maskFeedback.textContent = `Answer: ${state.mask === 'base' && state.isBaseE ? 'e (≈ 2.7183)' : LL.fmtNum(expected, 3)}.`;
    });

    toggleExp.addEventListener('change', () => { state.showExpCurve = toggleExp.checked; drawGraph(); });
    toggleLog.addEventListener('change', () => { state.showLogCurve = toggleLog.checked; drawGraph(); });
    toggleMirror.addEventListener('change', () => { state.showMirror = toggleMirror.checked; drawGraph(); });
    toggleTangent.addEventListener('change', () => {
      state.showTangent = toggleTangent.checked;
      tangentBox.classList.toggle('hidden', !state.showTangent);
      if (state.showTangent && !state.isBaseE) {
        // Default gently to ln(x) if user hasn't picked e? Keep current base and show exact derivative!
      }
      drawGraph();
    });
    tangentSlider.addEventListener('input', () => {
      state.tangentX = Number(tangentSlider.value);
      drawGraph();
    });

    LL.on('themeChange', drawGraph);
    LL.on('tabChange', ({ tab }) => {
      if (tab === 'explorer') requestAnimationFrame(drawGraph);
    });
    window.addEventListener('resize', () => {
      if (LL.activeTab === 'explorer') drawGraph();
    });

    updateAll();
  });
})();
