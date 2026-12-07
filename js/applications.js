/* ==========================================================================
   Module 3: Real-World Applications & Add Math Calculus (4037 / 0606 / 4049)
   ========================================================================== */
(function () {
  document.addEventListener('DOMContentLoaded', () => {
    const LL = window.LogLab;

    // ---- 3A: Compound Growth & Decay Time Solver ----
    const p0Input = document.getElementById('app-p0');
    const rateInput = document.getElementById('app-rate');
    const targetInput = document.getElementById('app-target');
    const growthSolution = document.getElementById('growth-solution');
    const growthCanvas = document.getElementById('growth-canvas');
    const gCtx = growthCanvas.getContext('2d');

    function updateGrowth() {
      const P0 = Number(p0Input.value);
      const rPct = Number(rateInput.value);
      const A = Number(targetInput.value);
      const factor = 1 + rPct / 100;

      if (!(P0 > 0) || !(A > 0) || !(factor > 0) || Math.abs(factor - 1) < 1e-9) {
        growthSolution.innerHTML = `<span style="color:var(--danger)"><strong>Check inputs:</strong> Enter positive P<sub>0</sub> and A, and a non-zero rate greater than -100%.</span>`;
        return;
      }

      const ratio = A / P0;
      const t = Math.log(ratio) / Math.log(factor);
      const validDir = t >= 0;

      if (!validDir) {
        const verb = rPct > 0 ? 'growing' : 'decaying';
        growthSolution.innerHTML = `
          <div style="color:var(--danger);font-weight:600">Target unreachable in positive time (t = ${t.toFixed(2)}).</div>
          <p style="margin:6px 0 0;font-size:0.84rem">Since the quantity is <strong>${verb}</strong> (${rPct > 0 ? '+' : ''}${rPct}% per period), set Target A ${rPct > 0 ? 'greater' : 'smaller'} than P<sub>0</sub> (${P0}).</p>
        `;
        drawGrowthCurve(P0, factor, A, 10, false);
        return;
      }

      const wholePeriods = Math.ceil(t);
      growthSolution.innerHTML = `
        <div class="worked-step"><strong>1. Model:</strong> ${A} = ${P0} &middot; (${factor.toFixed(2)})<sup>t</sup></div>
        <div class="worked-step"><strong>2. Divide by P<sub>0</sub>:</strong> (${factor.toFixed(2)})<sup>t</sup> = ${A} / ${P0} = ${ratio.toFixed(4)}</div>
        <div class="worked-step"><strong>3. Take ln both sides:</strong> t &middot; ln(${factor.toFixed(2)}) = ln(${ratio.toFixed(4)})</div>
        <div class="worked-step"><strong>4. Solve for t:</strong> t = ln(${ratio.toFixed(4)}) / ln(${factor.toFixed(2)}) = <strong style="color:var(--ok)">${t.toFixed(2)} periods</strong> (3 s.f.: <strong>${Number(t.toPrecision(3))}</strong>)</div>
        <div class="worked-step"><strong>Exam phrasing tip:</strong> "Least whole number of years/periods" &rArr; round UP to <strong>${wholePeriods}</strong>.</div>
      `;

      drawGrowthCurve(P0, factor, A, t, true);
    }

    function drawGrowthCurve(P0, factor, A, tStar, valid) {
      const dpr = window.devicePixelRatio || 1;
      const cssW = growthCanvas.clientWidth || 500;
      const cssH = 190;
      growthCanvas.width = Math.round(cssW * dpr);
      growthCanvas.height = Math.round(cssH * dpr);
      gCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cs = getComputedStyle(document.documentElement);
      const colBg = cs.getPropertyValue('--surface-soft').trim();
      const colBorder = cs.getPropertyValue('--border').trim();
      const colText = cs.getPropertyValue('--text-muted').trim();
      const colBase = cs.getPropertyValue('--base').trim();
      const colOk = cs.getPropertyValue('--ok').trim();
      const colRes = cs.getPropertyValue('--res').trim();

      gCtx.fillStyle = colBg;
      gCtx.fillRect(0, 0, cssW, cssH);

      const padL = 44, padR = 18, padT = 18, padB = 26;
      const w = cssW - padL - padR;
      const h = cssH - padT - padB;
      const tMax = valid ? Math.max(2, tStar * 1.35) : 10;
      const yEnd = P0 * Math.pow(factor, tMax);
      const yMax = Math.max(P0, A, yEnd) * 1.12;

      const px = t => padL + (t / tMax) * w;
      const py = y => padT + h - (Math.max(0, y) / yMax) * h;

      // Axes
      gCtx.strokeStyle = colBorder;
      gCtx.lineWidth = 1.5;
      gCtx.beginPath();
      gCtx.moveTo(padL, padT);
      gCtx.lineTo(padL, padT + h);
      gCtx.lineTo(padL + w, padT + h);
      gCtx.stroke();

      // Target dashed line
      gCtx.save();
      gCtx.setLineDash([5, 4]);
      gCtx.strokeStyle = colRes;
      gCtx.beginPath();
      gCtx.moveTo(padL, py(A));
      gCtx.lineTo(padL + w, py(A));
      gCtx.stroke();
      gCtx.restore();

      // Exponential curve
      gCtx.strokeStyle = colBase;
      gCtx.lineWidth = 2.5;
      gCtx.beginPath();
      for (let i = 0; i <= 100; i++) {
        const ti = (i / 100) * tMax;
        const yi = P0 * Math.pow(factor, ti);
        if (i === 0) gCtx.moveTo(px(ti), py(yi));
        else gCtx.lineTo(px(ti), py(yi));
      }
      gCtx.stroke();

      // Intersection marker
      if (valid) {
        const ix = px(tStar), iy = py(A);
        gCtx.save();
        gCtx.setLineDash([3, 3]);
        gCtx.strokeStyle = colOk;
        gCtx.beginPath();
        gCtx.moveTo(ix, iy);
        gCtx.lineTo(ix, padT + h);
        gCtx.stroke();
        gCtx.restore();

        gCtx.beginPath();
        gCtx.arc(ix, iy, 5, 0, Math.PI * 2);
        gCtx.fillStyle = colOk;
        gCtx.fill();

        gCtx.fillStyle = colOk;
        gCtx.font = '700 11px JetBrains Mono, monospace';
        gCtx.fillText(`t = ${tStar.toFixed(2)}`, Math.min(ix + 7, cssW - 76), Math.max(iy - 8, 14));
      }

      gCtx.fillStyle = colText;
      gCtx.font = '10px JetBrains Mono, monospace';
      gCtx.fillText('0', padL - 12, padT + h + 4);
      gCtx.fillText(`t=${tMax.toFixed(1)}`, padL + w - 34, padT + h + 16);
      gCtx.fillText(`A=${A}`, padL + 4, Math.max(py(A) - 5, 12));
    }

    document.querySelectorAll('#growth-presets .chip').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#growth-presets .chip').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        p0Input.value = btn.dataset.p0;
        rateInput.value = btn.dataset.r;
        targetInput.value = btn.dataset.a;
        updateGrowth();
      });
    });

    [p0Input, rateInput, targetInput].forEach(inp => inp.addEventListener('input', updateGrowth));

    // ---- 3B: Base-10 Scale Explorer (Richter & pH) ----
    let scaleMode = 'richter';
    const scaleDesc = document.getElementById('scale-desc');
    const scaleL1 = document.getElementById('scale-l1');
    const scaleL2 = document.getElementById('scale-l2');
    const scaleR1 = document.getElementById('scale-r1');
    const scaleR2 = document.getElementById('scale-r2');
    const scaleV1 = document.getElementById('scale-v1');
    const scaleV2 = document.getElementById('scale-v2');
    const scaleResult = document.getElementById('scale-result');

    function updateScale() {
      const v1 = Number(scaleV1.value);
      const v2 = Number(scaleV2.value);
      scaleR1.textContent = v1.toFixed(1);
      scaleR2.textContent = v2.toFixed(1);

      if (scaleMode === 'richter') {
        const diff = Math.abs(v2 - v1);
        const ampRatio = Math.pow(10, diff);
        const energyRatio = Math.pow(10, 1.5 * diff);
        const stronger = v2 > v1 ? 'Event B' : v1 > v2 ? 'Event A' : 'Neither (Equal)';
        const ampStr = ampRatio >= 1000 ? Math.round(ampRatio).toLocaleString() : ampRatio.toFixed(1);
        const engStr = energyRatio >= 1000 ? Math.round(energyRatio).toLocaleString() : energyRatio.toFixed(1);

        scaleResult.innerHTML = `
          <div class="eq-label">Richter Formula: M = lg(I / I<sub>0</sub>) &rArr; I<sub>B</sub>/I<sub>A</sub> = 10<sup>|M<sub>B</sub> &minus; M<sub>A</sub>|</sup></div>
          <div class="scale-big-num">${ampStr}&times; Wave Amplitude</div>
          <p style="margin:0 0 8px;font-size:0.86rem">
            <strong>${stronger}</strong> has <strong>${ampStr}&times;</strong> larger seismic wave amplitude (<code>10<sup>${diff.toFixed(1)}</sup></code>) and releases roughly <strong>${engStr}&times;</strong> more energy!
          </p>
          <div class="scale-bars">
            <div class="scale-bar-row">
              <span>Event A (${v1.toFixed(1)})</span>
              <div class="scale-bar-track"><div class="scale-bar-fill" style="width:${(v1 / 9) * 100}%;background:var(--base)"></div></div>
              <span>10<sup>${v1.toFixed(1)}</sup></span>
            </div>
            <div class="scale-bar-row">
              <span>Event B (${v2.toFixed(1)})</span>
              <div class="scale-bar-track"><div class="scale-bar-fill" style="width:${(v2 / 9) * 100}%;background:var(--exp)"></div></div>
              <span>10<sup>${v2.toFixed(1)}</sup></span>
            </div>
          </div>
        `;
      } else {
        const diff = Math.abs(v2 - v1);
        const acidRatio = Math.pow(10, diff);
        const moreAcidic = v1 < v2 ? 'Solution A' : v2 < v1 ? 'Solution B' : 'Equal Acidity';
        const ratioStr = acidRatio >= 1000 ? Math.round(acidRatio).toLocaleString() : acidRatio.toFixed(1);
        const labelFor = p => p < 3 ? 'Strong Acid' : p < 6.5 ? 'Weak Acid' : p <= 7.5 ? 'Neutral' : p < 11 ? 'Weak Alkali' : 'Strong Alkali';

        scaleResult.innerHTML = `
          <div class="eq-label">Chemistry Formula: pH = &minus;lg[H<sup>+</sup>] &rArr; Lower pH = More Acidic</div>
          <div class="scale-big-num">${ratioStr}&times; Higher [H<sup>+</sup>]</div>
          <p style="margin:0 0 8px;font-size:0.86rem">
            <strong>${moreAcidic}</strong> has <strong>${ratioStr}&times;</strong> higher hydrogen ion concentration (<code>10<sup>${diff.toFixed(1)}</sup></code>). Because of the minus sign in <code>&minus;lg[H<sup>+</sup>]</code>, stepping <em>down</em> by 1 pH multiplies acidity by 10&times;.
          </p>
          <div class="scale-bars">
            <div class="scale-bar-row">
              <span>Sol A (pH ${v1.toFixed(1)})</span>
              <div class="scale-bar-track"><div class="scale-bar-fill" style="width:${(v1 / 14) * 100}%;background:var(--res)"></div></div>
              <span>${labelFor(v1)}</span>
            </div>
            <div class="scale-bar-row">
              <span>Sol B (pH ${v2.toFixed(1)})</span>
              <div class="scale-bar-track"><div class="scale-bar-fill" style="width:${(v2 / 14) * 100}%;background:var(--base)"></div></div>
              <span>${labelFor(v2)}</span>
            </div>
          </div>
        `;
      }
    }

    document.querySelectorAll('#scale-mode-toggle .seg-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#scale-mode-toggle .seg-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        scaleMode = btn.dataset.scale;
        if (scaleMode === 'richter') {
          scaleDesc.textContent = 'Each +1 step on the Richter scale multiplies seismic wave amplitude by 10× (and energy by ≈ 31.6×).';
          scaleL1.textContent = 'Event A Magnitude';
          scaleL2.textContent = 'Event B Magnitude';
          scaleV1.min = 1; scaleV1.max = 9; scaleV1.value = 5;
          scaleV2.min = 1; scaleV2.max = 9; scaleV2.value = 7;
        } else {
          scaleDesc.textContent = 'pH = −lg[H⁺]. Each decrease of 1 pH unit means the solution is 10× more acidic!';
          scaleL1.textContent = 'Solution A (pH)';
          scaleL2.textContent = 'Solution B (pH)';
          scaleV1.min = 1; scaleV1.max = 14; scaleV1.value = 3;
          scaleV2.min = 1; scaleV2.max = 14; scaleV2.value = 6;
        }
        updateScale();
      });
    });

    [scaleV1, scaleV2].forEach(s => s.addEventListener('input', updateScale));

    // ---- 3C: Add Math Calculus Lab ----
    const calcK = document.getElementById('calc-k');
    const calcA = document.getElementById('calc-a');
    const calcB = document.getElementById('calc-b');
    const calcX0 = document.getElementById('calc-x0');
    const calcX1 = document.getElementById('calc-x1');
    const calcX2 = document.getElementById('calc-x2');
    const diffOut = document.getElementById('calc-diff-out');
    const intOut = document.getElementById('calc-int-out');

    function fmtLinear(a, b) {
      const aStr = a === 1 ? 'x' : a === -1 ? '-x' : `${a}x`;
      if (b === 0) return aStr;
      return b > 0 ? `${aStr} + ${b}` : `${aStr} - ${Math.abs(b)}`;
    }

    function updateCalculus() {
      const k = Number(calcK.value) || 1;
      const a = Number(calcA.value);
      const b = Number(calcB.value);
      const x0 = Number(calcX0.value);
      const x1 = Number(calcX1.value);
      const x2 = Number(calcX2.value);

      if (!a) {
        diffOut.innerHTML = `<h3>Differentiation</h3><p style="color:var(--danger)">Set <code>a &ne; 0</code> so the inner expression depends on x.</p>`;
        intOut.innerHTML = `<h3>Integration</h3><p style="color:var(--danger)">Set <code>a &ne; 0</code> to integrate <code>k / (ax + b)</code>.</p>`;
        return;
      }

      const lin = fmtLinear(a, b);
      const inner0 = a * x0 + b;
      const numCoeff = k * a;

      // Differentiation panel
      const domainIneq = a > 0 ? `x &gt; ${LL.fmtNum(-b / a, 3)}` : `x &lt; ${LL.fmtNum(-b / a, 3)}`;
      let gradBlock = '';
      if (inner0 > 0) {
        const grad = numCoeff / inner0;
        gradBlock = `<div class="worked-step"><strong>At x<sub>0</sub> = ${x0}:</strong> dy/dx = ${numCoeff} / (${a}(${x0}) + ${b}) = ${numCoeff}/${LL.fmtNum(inner0, 3)} = <strong style="color:var(--ok)">${LL.fmtNum(grad, 4)}</strong></div>`;
      } else {
        gradBlock = `<div class="worked-step" style="color:var(--danger)"><strong>Domain Alert:</strong> At x<sub>0</sub> = ${x0}, (${lin}) = ${inner0} &le; 0, so ln(${lin}) is undefined! Choose ${domainIneq}.</div>`;
      }

      diffOut.innerHTML = `
        <h3>Differentiation: y = ${k === 1 ? '' : k + ' '}ln(${lin})</h3>
        <div class="worked-step"><strong>Chain Rule:</strong> d/dx [k ln(ax + b)] = k &middot; a / (ax + b)</div>
        <div class="worked-step"><strong>Derivative:</strong> dy/dx = <strong style="color:var(--base)">${numCoeff} / (${lin})</strong></div>
        <div class="worked-step"><strong>Valid Domain:</strong> ${lin} &gt; 0 &rArr; <code>${domainIneq}</code></div>
        ${gradBlock}
      `;

      // Integration panel
      const v1 = a * x1 + b;
      const v2 = a * x2 + b;
      const coeffFrac = LL.fmtNum(k / a, 4);
      let defBlock = '';
      if (v1 > 0 && v2 > 0 && x2 > x1) {
        const val = (k / a) * Math.log(v2 / v1);
        const ratio = LL.fmtNum(v2 / v1, 4);
        defBlock = `
          <div class="worked-step"><strong>Definite Integral from ${x1} to ${x2}:</strong></div>
          <div class="worked-step">= [${coeffFrac} ln(${lin})]<sub>${x1}</sub><sup>${x2}</sup> = ${coeffFrac} [ln(${v2}) &minus; ln(${v1})]</div>
          <div class="worked-step"><strong>Exact Log Form:</strong> <strong style="color:var(--base)">${coeffFrac} ln(${ratio})</strong> &approx; <strong style="color:var(--ok)">${val.toFixed(4)}</strong></div>
        `;
      } else {
        defBlock = `<div class="worked-step" style="color:var(--danger)"><strong>Check Limits:</strong> Make sure x<sub>2</sub> &gt; x<sub>1</sub> and (${lin}) stays positive on [x<sub>1</sub>, x<sub>2</sub>] so the integral does not cross the vertical asymptote!</div>`;
      }

      intOut.innerHTML = `
        <h3>Integration: &int; ${k} / (${lin}) dx</h3>
        <div class="worked-step"><strong>Rule:</strong> &int; k/(ax + b) dx = (k/a) ln|ax + b| + c</div>
        <div class="worked-step"><strong>Indefinite:</strong> <strong style="color:var(--exp)">${coeffFrac} ln|${lin}| + c</strong></div>
        ${defBlock}
      `;
    }

    [calcK, calcA, calcB, calcX0, calcX1, calcX2].forEach(el => el.addEventListener('input', updateCalculus));

    LL.on('themeChange', updateGrowth);
    LL.on('tabChange', ({ tab }) => {
      if (tab === 'applications') requestAnimationFrame(updateGrowth);
    });

    updateGrowth();
    updateScale();
    updateCalculus();
  });
})();
