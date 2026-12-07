/* ==========================================================================
   Module 3D: Linear Law Lab (y = ab^x & y = ax^n -> Y = mX + c)
   Cambridge O Level / IGCSE Add Math 4037 / 0606 / Singapore A-Math 4049
   ========================================================================== */
(function () {
  document.addEventListener('DOMContentLoaded', () => {
    const LL = window.LogLab;

    const state = {
      model: 'exp', // 'exp' (y = a * b^x) | 'pow' (y = a * x^n)
      logBase: 'lg', // 'lg' (base 10) | 'ln' (base e)
      a: 3.0,
      b: 2.0
    };

    const aSlider = document.getElementById('ll-a-slider');
    const bSlider = document.getElementById('ll-b-slider');
    const aReadout = document.getElementById('ll-a-readout');
    const bReadout = document.getElementById('ll-b-readout');
    const bLabel = document.getElementById('ll-b-label');
    const derivEl = document.getElementById('ll-derivation');
    const curveEqEl = document.getElementById('ll-curve-eq');
    const lineEqEl = document.getElementById('ll-line-eq');

    const curveCanvas = document.getElementById('ll-curve-canvas');
    const lineCanvas = document.getElementById('ll-line-canvas');
    const cCtx = curveCanvas.getContext('2d');
    const lCtx = lineCanvas.getContext('2d');

    // Exam drill elements
    const drillPromptEl = document.getElementById('ll-drill-prompt');
    const drillForm = document.getElementById('ll-drill-form');
    const ansAInput = document.getElementById('ll-ans-a');
    const ansBInput = document.getElementById('ll-ans-b');
    const ansBLabel = document.getElementById('ll-ans-b-label');
    const drillFeedback = document.getElementById('ll-drill-feedback');
    const drillSolBox = document.getElementById('ll-drill-solution');
    const newDrillBtn = document.getElementById('ll-new-drill-btn');
    const showSolBtn = document.getElementById('ll-drill-sol-btn');

    const logFn = v => (state.logBase === 'lg' ? Math.log10(v) : Math.log(v));
    const invLogFn = v => (state.logBase === 'lg' ? Math.pow(10, v) : Math.exp(v));

    function updateVisualizer() {
      const { a, b, model, logBase } = state;
      const logSym = logBase;
      const invSym = logBase === 'lg' ? '10' : 'e';
      aReadout.textContent = a.toFixed(1);
      bReadout.textContent = b.toFixed(2);

      const cVal = logFn(a);
      const mVal = model === 'exp' ? logFn(b) : b;

      if (model === 'exp') {
        curveEqEl.innerHTML = `y = ${a.toFixed(1)} &middot; (${b.toFixed(2)})<sup>x</sup>`;
        lineEqEl.innerHTML = `${logSym} y = (${mVal.toFixed(3)})x + ${cVal.toFixed(3)}`;
        derivEl.innerHTML = `
          <div class="worked-step"><strong>1. Start with curve:</strong> y = a &middot; b<sup>x</sup> = ${a.toFixed(1)} &middot; (${b.toFixed(2)})<sup>x</sup></div>
          <div class="worked-step"><strong>2. Take ${logSym} of both sides:</strong> ${logSym}(y) = ${logSym}(a &middot; b<sup>x</sup>) = ${logSym}(a) + x &middot; ${logSym}(b)</div>
          <div class="worked-step"><strong>3. Match Y = mX + c:</strong> Plot <strong style="color:var(--exp)">Y = ${logSym} y</strong> against <strong style="color:var(--base)">X = x</strong> &rArr; Gradient <strong>m = ${logSym} b = ${mVal.toFixed(3)}</strong>, y-intercept <strong>c = ${logSym} a = ${cVal.toFixed(3)}</strong></div>
          <div class="worked-step"><strong>4. Recover constants from graph:</strong> a = ${invSym}<sup>c</sup> = ${invSym}<sup>${cVal.toFixed(3)}</sup> = <strong style="color:var(--ok)">${a.toFixed(2)}</strong> &nbsp;|&nbsp; b = ${invSym}<sup>m</sup> = ${invSym}<sup>${mVal.toFixed(3)}</sup> = <strong style="color:var(--ok)">${b.toFixed(2)}</strong></div>
        `;
      } else {
        curveEqEl.innerHTML = `y = ${a.toFixed(1)} &middot; x<sup>${b.toFixed(2)}</sup>`;
        lineEqEl.innerHTML = `${logSym} y = (${b.toFixed(2)}) ${logSym} x + ${cVal.toFixed(3)}`;
        derivEl.innerHTML = `
          <div class="worked-step"><strong>1. Start with power curve:</strong> y = a &middot; x<sup>n</sup> = ${a.toFixed(1)} &middot; x<sup>${b.toFixed(2)}</sup></div>
          <div class="worked-step"><strong>2. Take ${logSym} of both sides:</strong> ${logSym}(y) = ${logSym}(a &middot; x<sup>n</sup>) = ${logSym}(a) + n &middot; ${logSym}(x)</div>
          <div class="worked-step"><strong>3. Match Y = mX + c:</strong> Plot <strong style="color:var(--exp)">Y = ${logSym} y</strong> against <strong style="color:var(--base)">X = ${logSym} x</strong> &rArr; Gradient <strong>m = n = ${mVal.toFixed(2)}</strong>, y-intercept <strong>c = ${logSym} a = ${cVal.toFixed(3)}</strong></div>
          <div class="worked-step"><strong>4. Recover constants from graph:</strong> a = ${invSym}<sup>c</sup> = ${invSym}<sup>${cVal.toFixed(3)}</sup> = <strong style="color:var(--ok)">${a.toFixed(2)}</strong> &nbsp;|&nbsp; n = m = <strong style="color:var(--ok)">${b.toFixed(2)}</strong></div>
        `;
      }

      drawBothCanvases(cVal, mVal);
    }

    function setupCanvas(canvas, ctx) {
      const dpr = window.devicePixelRatio || 1;
      const cssW = canvas.clientWidth || 480;
      const cssH = 260;
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w: cssW, h: cssH };
    }

    function drawBothCanvases(cVal, mVal) {
      const cs = getComputedStyle(document.documentElement);
      const colBg = cs.getPropertyValue('--surface').trim();
      const colGrid = cs.getPropertyValue('--border').trim();
      const colAxis = cs.getPropertyValue('--text-subtle').trim();
      const colText = cs.getPropertyValue('--text').trim();
      const colBase = cs.getPropertyValue('--base').trim();
      const colExp = cs.getPropertyValue('--exp').trim();
      const colRes = cs.getPropertyValue('--res').trim();

      const { a, b, model, logBase } = state;
      const sampleXs = model === 'exp' ? [0.5, 1.5, 2.5, 3.5] : [1, 2, 3, 4];

      // ---- LEFT CANVAS: Original Curve ----
      const L = setupCanvas(curveCanvas, cCtx);
      cCtx.fillStyle = colBg;
      cCtx.fillRect(0, 0, L.w, L.h);

      const padL = 46, padR = 18, padT = 18, padB = 30;
      const plotW = L.w - padL - padR;
      const plotH = L.h - padT - padB;

      const xMin = model === 'exp' ? 0 : 0.4;
      const xMax = 4.2;
      const evalY = x => (model === 'exp' ? a * Math.pow(b, x) : a * Math.pow(x, b));

      let yMax = 0;
      for (let i = 0; i <= 40; i++) {
        const xi = xMin + (i / 40) * (xMax - xMin);
        yMax = Math.max(yMax, evalY(xi));
      }
      yMax = Math.max(yMax * 1.12, 4);

      const toPxL = x => padL + ((x - xMin) / (xMax - xMin)) * plotW;
      const toPyL = y => padT + plotH - (y / yMax) * plotH;

      // Grid + Axes
      cCtx.strokeStyle = colGrid;
      cCtx.lineWidth = 1;
      for (let i = 1; i <= 4; i++) {
        const gy = padT + (i / 4) * plotH;
        cCtx.beginPath(); cCtx.moveTo(padL, gy); cCtx.lineTo(padL + plotW, gy); cCtx.stroke();
      }
      cCtx.strokeStyle = colAxis;
      cCtx.lineWidth = 1.5;
      cCtx.beginPath();
      cCtx.moveTo(padL, padT); cCtx.lineTo(padL, padT + plotH); cCtx.lineTo(padL + plotW, padT + plotH);
      cCtx.stroke();

      // Curve
      cCtx.strokeStyle = colBase;
      cCtx.lineWidth = 2.6;
      cCtx.beginPath();
      for (let i = 0; i <= 80; i++) {
        const xi = xMin + (i / 80) * (xMax - xMin);
        const yi = evalY(xi);
        if (i === 0) cCtx.moveTo(toPxL(xi), toPyL(yi));
        else cCtx.lineTo(toPxL(xi), toPyL(yi));
      }
      cCtx.stroke();

      // Sample points on curve
      sampleXs.forEach(sx => {
        const sy = evalY(sx);
        const px = toPxL(sx), py = toPyL(sy);
        cCtx.beginPath();
        cCtx.arc(px, py, 4.5, 0, Math.PI * 2);
        cCtx.fillStyle = colRes;
        cCtx.fill();
      });

      cCtx.fillStyle = colAxis;
      cCtx.font = '600 11px JetBrains Mono, monospace';
      cCtx.fillText('y', padL - 16, padT + 8);
      cCtx.fillText('x', padL + plotW - 6, padT + plotH + 18);
      cCtx.fillText(yMax.toFixed(0), 6, padT + 10);
      cCtx.fillText('0', padL - 12, padT + plotH + 4);

      // ---- RIGHT CANVAS: Straightened Line Y = mX + c ----
      const R = setupCanvas(lineCanvas, lCtx);
      lCtx.fillStyle = colBg;
      lCtx.fillRect(0, 0, R.w, R.h);

      const Xvals = sampleXs.map(x => (model === 'exp' ? x : logFn(x)));
      const Yvals = sampleXs.map(x => logFn(evalY(x)));

      const Xmin = 0;
      const Xmax = Math.max(Xvals[Xvals.length - 1] * 1.15, 1.2);
      const Ylo = Math.min(0, cVal, ...Yvals) - 0.35;
      const Yhi = Math.max(cVal, ...Yvals) + 0.45;

      const toPxR = X => padL + ((X - Xmin) / (Xmax - Xmin)) * plotW;
      const toPyR = Y => padT + plotH - ((Y - Ylo) / (Yhi - Ylo)) * plotH;

      // Grid
      lCtx.strokeStyle = colGrid;
      lCtx.lineWidth = 1;
      for (let i = 1; i <= 4; i++) {
        const gy = padT + (i / 4) * plotH;
        lCtx.beginPath(); lCtx.moveTo(padL, gy); lCtx.lineTo(padL + plotW, gy); lCtx.stroke();
      }
      // Axes (draw X-axis at Y=0 if visible, otherwise bottom)
      lCtx.strokeStyle = colAxis;
      lCtx.lineWidth = 1.5;
      const yAxisZero = Math.min(padT + plotH, Math.max(padT, toPyR(0)));
      lCtx.beginPath();
      lCtx.moveTo(padL, padT); lCtx.lineTo(padL, padT + plotH);
      lCtx.moveTo(padL, yAxisZero); lCtx.lineTo(padL + plotW, yAxisZero);
      lCtx.stroke();

      // Straight line Y = mX + c
      lCtx.strokeStyle = colExp;
      lCtx.lineWidth = 2.8;
      lCtx.beginPath();
      lCtx.moveTo(toPxR(0), toPyR(cVal));
      lCtx.lineTo(toPxR(Xmax), toPyR(mVal * Xmax + cVal));
      lCtx.stroke();

      // Gradient rise/run triangle between sample 1 and sample 3
      const X1 = Xvals[1], Y1 = Yvals[1];
      const X2 = Xvals[3], Y2 = Yvals[3];
      lCtx.save();
      lCtx.setLineDash([4, 4]);
      lCtx.strokeStyle = colBase;
      lCtx.lineWidth = 1.6;
      lCtx.beginPath();
      lCtx.moveTo(toPxR(X1), toPyR(Y1));
      lCtx.lineTo(toPxR(X2), toPyR(Y1));
      lCtx.lineTo(toPxR(X2), toPyR(Y2));
      lCtx.stroke();
      lCtx.restore();

      // Gradient label
      lCtx.fillStyle = colBase;
      lCtx.font = '700 11px JetBrains Mono, monospace';
      lCtx.fillText(`m = ${mVal.toFixed(2)}`, Math.min(toPxR(X2) + 5, R.w - 72), (toPyR(Y1) + toPyR(Y2)) / 2 + 4);

      // Transformed points
      Xvals.forEach((Xv, idx) => {
        lCtx.beginPath();
        lCtx.arc(toPxR(Xv), toPyR(Yvals[idx]), 4.5, 0, Math.PI * 2);
        lCtx.fillStyle = colRes;
        lCtx.fill();
      });

      // Y-intercept dot (0, c)
      lCtx.beginPath();
      lCtx.arc(toPxR(0), toPyR(cVal), 5, 0, Math.PI * 2);
      lCtx.fillStyle = colBase;
      lCtx.fill();
      lCtx.fillStyle = colText;
      lCtx.font = '700 11px JetBrains Mono, monospace';
      lCtx.fillText(`c = ${cVal.toFixed(2)}`, toPxR(0) + 7, Math.max(14, toPyR(cVal) - 6));

      // Axis titles
      lCtx.fillStyle = colAxis;
      lCtx.font = '600 11px JetBrains Mono, monospace';
      lCtx.fillText(`Y = ${logBase} y`, padL + 4, padT + 11);
      lCtx.fillText(`X = ${model === 'exp' ? 'x' : logBase + ' x'}`, padL + plotW - 64, padT + plotH + 18);
    }

    // ---- Interactive Exam-Style Reverse-Solver Drill ----
    let currentDrill = null;
    const DRILLS = [
      { model: 'exp', base: 'lg', x1: 1, y1: 0.70, x2: 5, y2: 1.90 },
      { model: 'exp', base: 'lg', x1: 2, y1: 1.00, x2: 6, y2: 2.20 },
      { model: 'exp', base: 'ln', x1: 1, y1: 1.20, x2: 4, y2: 2.70 },
      { model: 'pow', base: 'lg', x1: 0.5, y1: 1.15, x2: 2.5, y2: 4.15 },
      { model: 'pow', base: 'ln', x1: 1.0, y1: 2.30, x2: 3.0, y2: 5.30 }
    ];
    let drillIdx = 0;

    function loadDrill() {
      const d = DRILLS[drillIdx % DRILLS.length];
      drillIdx++;
      const m = (d.y2 - d.y1) / (d.x2 - d.x1);
      const c = d.y1 - m * d.x1;
      const inv = d.base === 'lg' ? v => Math.pow(10, v) : v => Math.exp(v);
      const trueA = inv(c);
      const trueB = d.model === 'exp' ? inv(m) : m;

      currentDrill = { ...d, m, c, trueA, trueB };

      const eqStr = d.model === 'exp' ? 'y = a b<sup>x</sup>' : 'y = a x<sup>n</sup>';
      const axesStr = d.model === 'exp'
        ? `<code>${d.base} y</code> against <code>x</code>`
        : `<code>${d.base} y</code> against <code>${d.base} x</code>`;
      const secondSym = d.model === 'exp' ? 'b' : 'n';

      drillPromptEl.innerHTML = `
        Variables <code>x</code> and <code>y</code> are related by <strong>${eqStr}</strong>.
        When ${axesStr} is plotted, a straight line passes through <code>(${d.x1}, ${d.y1.toFixed(2)})</code> and <code>(${d.x2}, ${d.y2.toFixed(2)})</code>.
        Find the constants <strong>a</strong> and <strong>${secondSym}</strong> (to 3 s.f.).
      `;
      ansBLabel.innerHTML = `Find <strong>${secondSym}</strong> (to 2–3 s.f.)`;
      ansAInput.value = '';
      ansBInput.value = '';
      drillFeedback.classList.add('hidden');
      drillSolBox.classList.add('hidden');
    }

    drillForm.addEventListener('submit', e => {
      e.preventDefault();
      if (!currentDrill) return;
      const uA = LL.parseNumericInput(ansAInput.value);
      const uB = LL.parseNumericInput(ansBInput.value);
      if (Number.isNaN(uA) || Number.isNaN(uB)) {
        drillFeedback.className = 'feedback-box bad';
        drillFeedback.innerHTML = 'Enter numeric values for both constants (rounded to 2–3 s.f.).';
        drillFeedback.classList.remove('hidden');
        return;
      }
      const okA = Math.abs(uA - currentDrill.trueA) <= Math.max(0.06, currentDrill.trueA * 0.03);
      const okB = Math.abs(uB - currentDrill.trueB) <= Math.max(0.05, Math.abs(currentDrill.trueB) * 0.03);
      const sym2 = currentDrill.model === 'exp' ? 'b' : 'n';

      if (okA && okB) {
        drillFeedback.className = 'feedback-box ok';
        drillFeedback.innerHTML = `<strong>Full Marks [5/5] ✓!</strong> <code>a ≈ ${currentDrill.trueA.toFixed(2)}</code> and <code>${sym2} ≈ ${currentDrill.trueB.toFixed(2)}</code>.`;
      } else {
        drillFeedback.className = 'feedback-box bad';
        drillFeedback.innerHTML = `<strong>Check your working:</strong> ${okA ? '<code>a</code> is right ✓' : 'Check y-intercept <code>c</code> and <code>a = ' + (currentDrill.base === 'lg' ? '10^c' : 'e^c') + '</code>'} · ${okB ? `<code>${sym2}</code> is right ✓` : `Check gradient <code>m = (Y₂−Y₁)/(X₂−X₁)</code>`}.`;
      }
      drillFeedback.classList.remove('hidden');
    });

    showSolBtn.addEventListener('click', () => {
      if (!currentDrill) return;
      const d = currentDrill;
      const invSym = d.base === 'lg' ? '10' : 'e';
      const sym2 = d.model === 'exp' ? 'b' : 'n';
      const bStep = d.model === 'exp'
        ? `${d.base}(b) = m = ${d.m.toFixed(3)} &rArr; b = ${invSym}<sup>${d.m.toFixed(3)}</sup> = <strong>${d.trueB.toFixed(2)}</strong>`
        : `n = m = <strong>${d.trueB.toFixed(2)}</strong>`;
      drillSolBox.innerHTML = `
        <div class="worked-step"><strong>1. Gradient m:</strong> (${d.y2.toFixed(2)} &minus; ${d.y1.toFixed(2)}) / (${d.x2} &minus; ${d.x1}) = <strong>${d.m.toFixed(3)}</strong></div>
        <div class="worked-step"><strong>2. Intercept c:</strong> ${d.y1.toFixed(2)} &minus; (${d.m.toFixed(3)})(${d.x1}) = <strong>${d.c.toFixed(3)}</strong></div>
        <div class="worked-step"><strong>3. Constant a:</strong> ${d.base}(a) = c &rArr; a = ${invSym}<sup>${d.c.toFixed(3)}</sup> = <strong>${d.trueA.toFixed(2)}</strong></div>
        <div class="worked-step"><strong>4. Constant ${sym2}:</strong> ${bStep}</div>
      `;
      drillSolBox.classList.remove('hidden');
    });

    newDrillBtn.addEventListener('click', loadDrill);

    // Controls wiring
    aSlider.addEventListener('input', () => { state.a = Number(aSlider.value); updateVisualizer(); });
    bSlider.addEventListener('input', () => { state.b = Number(bSlider.value); updateVisualizer(); });

    document.querySelectorAll('#ll-model-toggle .seg-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#ll-model-toggle .seg-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.model = btn.dataset.model;
        if (state.model === 'exp') {
          bLabel.innerHTML = 'Growth Factor <strong>b</strong>';
          bSlider.min = 0.5; bSlider.max = 4; bSlider.step = 0.25; bSlider.value = 2; state.b = 2;
        } else {
          bLabel.innerHTML = 'Power Exponent <strong>n</strong>';
          bSlider.min = 0.5; bSlider.max = 3.5; bSlider.step = 0.25; bSlider.value = 1.5; state.b = 1.5;
        }
        updateVisualizer();
      });
    });

    document.querySelectorAll('#ll-base-toggle .seg-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#ll-base-toggle .seg-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.logBase = btn.dataset.base;
        updateVisualizer();
      });
    });

    LL.on('themeChange', updateVisualizer);
    LL.on('tabChange', ({ tab }) => {
      if (tab === 'applications') requestAnimationFrame(updateVisualizer);
    });
    window.addEventListener('resize', () => {
      if (LL.activeTab === 'applications') updateVisualizer();
    });

    updateVisualizer();
    loadDrill();
  });
})();
