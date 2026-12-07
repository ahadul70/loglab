/* ==========================================================================
   Module 2: Laws of Logarithms Sandbox (6 Laws) & "Spot the Illegal Move" Clinic
   ========================================================================== */
(function () {
  document.addEventListener('DOMContentLoaded', () => {
    const LL = window.LogLab;

    const laws = {
      product: {
        formula: 'log<sub>b</sub>(M &middot; N) = log<sub>b</sub>(M) + log<sub>b</sub>(N)',
        params: [
          { key: 'b', label: 'Base b', min: 2, max: 10, step: 1, val: 2 },
          { key: 'm', label: 'Value M', min: 1, max: 32, step: 1, val: 4 },
          { key: 'n', label: 'Value N', min: 1, max: 32, step: 1, val: 8 }
        ],
        compute(p) {
          const logb = x => Math.log(x) / Math.log(p.b);
          const lhs = logb(p.m * p.n);
          const rhs = logb(p.m) + logb(p.n);
          return {
            lhsExpr: `log<sub>${p.b}</sub>(${p.m} &times; ${p.n}) = log<sub>${p.b}</sub>(${p.m * p.n})`,
            rhsExpr: `log<sub>${p.b}</sub>(${p.m}) + log<sub>${p.b}</sub>(${p.n}) = ${LL.fmtDec(logb(p.m), 3)} + ${LL.fmtDec(logb(p.n), 3)}`,
            lhsVal: LL.fmtDec(lhs, 4),
            rhsVal: LL.fmtDec(rhs, 4),
            why: `<strong>Why it works:</strong> Multiplying powers with the same base <em>adds</em> their exponents (<code>b<sup>x</sup> &middot; b<sup>y</sup> = b<sup>x+y</sup></code>). Since logs <em>are</em> exponents, the log of a product equals the sum of the logs.`
          };
        }
      },
      quotient: {
        formula: 'log<sub>b</sub>(M / N) = log<sub>b</sub>(M) &minus; log<sub>b</sub>(N)',
        params: [
          { key: 'b', label: 'Base b', min: 2, max: 10, step: 1, val: 2 },
          { key: 'm', label: 'Numerator M', min: 2, max: 64, step: 1, val: 32 },
          { key: 'n', label: 'Denominator N', min: 1, max: 32, step: 1, val: 4 }
        ],
        compute(p) {
          const logb = x => Math.log(x) / Math.log(p.b);
          const lhs = logb(p.m / p.n);
          const rhs = logb(p.m) - logb(p.n);
          return {
            lhsExpr: `log<sub>${p.b}</sub>(${p.m} / ${p.n}) = log<sub>${p.b}</sub>(${LL.fmtNum(p.m / p.n, 3)})`,
            rhsExpr: `log<sub>${p.b}</sub>(${p.m}) &minus; log<sub>${p.b}</sub>(${p.n}) = ${LL.fmtDec(logb(p.m), 3)} &minus; ${LL.fmtDec(logb(p.n), 3)}`,
            lhsVal: LL.fmtDec(lhs, 4),
            rhsVal: LL.fmtDec(rhs, 4),
            why: `<strong>Why it works:</strong> Dividing powers with the same base <em>subtracts</em> their exponents (<code>b<sup>x</sup> / b<sup>y</sup> = b<sup>x-y</sup></code>).`
          };
        }
      },
      power: {
        formula: 'log<sub>b</sub>(M<sup>k</sup>) = k &middot; log<sub>b</sub>(M)',
        params: [
          { key: 'b', label: 'Base b', min: 2, max: 10, step: 1, val: 2 },
          { key: 'm', label: 'Argument M', min: 2, max: 16, step: 1, val: 4 },
          { key: 'k', label: 'Exponent k', min: -3, max: 5, step: 0.5, val: 3 }
        ],
        compute(p) {
          const logb = x => Math.log(x) / Math.log(p.b);
          const mk = Math.pow(p.m, p.k);
          const lhs = logb(mk);
          const rhs = p.k * logb(p.m);
          return {
            lhsExpr: `log<sub>${p.b}</sub>(${p.m}<sup>${p.k}</sup>) = log<sub>${p.b}</sub>(${LL.fmtNum(mk, 3)})`,
            rhsExpr: `${p.k} &times; log<sub>${p.b}</sub>(${p.m}) = ${p.k} &times; ${LL.fmtDec(logb(p.m), 3)}`,
            lhsVal: LL.fmtDec(lhs, 4),
            rhsVal: LL.fmtDec(rhs, 4),
            why: `<strong>Why it works:</strong> Raising a power to a power multiplies exponents: <code>(b<sup>x</sup>)<sup>k</sup> = b<sup>kx</sup></code>. This is the key tool that pulls an unknown <code>x</code> down from an exponent!`
          };
        }
      },
      cob: {
        formula: 'log<sub>a</sub>(x) = log<sub>c</sub>(x) / log<sub>c</sub>(a) = ln(x) / ln(a)',
        params: [
          { key: 'a', label: 'Original Base a', min: 2, max: 12, step: 1, val: 4 },
          { key: 'x', label: 'Argument x', min: 2, max: 64, step: 1, val: 32 },
          { key: 'c', label: 'New Base c', min: 2, max: 10, step: 1, val: 2 }
        ],
        compute(p) {
          const lhs = Math.log(p.x) / Math.log(p.a);
          const num = Math.log(p.x) / Math.log(p.c);
          const den = Math.log(p.a) / Math.log(p.c);
          const rhs = num / den;
          return {
            lhsExpr: `log<sub>${p.a}</sub>(${p.x})`,
            rhsExpr: `log<sub>${p.c}</sub>(${p.x}) / log<sub>${p.c}</sub>(${p.a}) = ${LL.fmtDec(num, 3)} / ${LL.fmtDec(den, 3)}`,
            lhsVal: LL.fmtDec(lhs, 4),
            rhsVal: LL.fmtDec(rhs, 4),
            why: `<strong>Exam Trick:</strong> Whenever an equation mixes two bases like <code>log<sub>2</sub>(x)</code> and <code>log<sub>4</sub>(x)</code>, convert to the smaller base (or base 10 / <code>ln</code> on a calculator). Notice <code>lg(${p.x}) / lg(${p.a})</code> also gives <strong>${LL.fmtDec(rhs, 4)}</strong>!`
          };
        }
      },
      reciprocal: {
        formula: 'log<sub>a</sub>(b) = 1 / log<sub>b</sub>(a)',
        params: [
          { key: 'a', label: 'Base a', min: 2, max: 16, step: 1, val: 2 },
          { key: 'b', label: 'Argument b', min: 2, max: 16, step: 1, val: 8 }
        ],
        compute(p) {
          const lhs = Math.log(p.b) / Math.log(p.a);
          const logBA = Math.log(p.a) / Math.log(p.b);
          const rhs = 1 / logBA;
          return {
            lhsExpr: `log<sub>${p.a}</sub>(${p.b})`,
            rhsExpr: `1 / log<sub>${p.b}</sub>(${p.a}) = 1 / (${LL.fmtDec(logBA, 4)})`,
            lhsVal: LL.fmtDec(lhs, 4),
            rhsVal: LL.fmtDec(rhs, 4),
            why: `<strong>O Level Favorite:</strong> Swapping the base and the argument flips the log upside down! Essential for solving equations like <code>log<sub>2</sub>(x) + 4 log<sub>x</sub>(2) = 5</code>.`
          };
        }
      },
      natural: {
        formula: 'ln(e<sup>x</sup>) = x &nbsp;&nbsp;and&nbsp;&nbsp; e<sup>ln(y)</sup> = y',
        params: [
          { key: 'x', label: 'Value x', min: -3, max: 5, step: 0.5, val: 2.5 },
          { key: 'y', label: 'Positive y', min: 1, max: 25, step: 1, val: 7 }
        ],
        compute(p) {
          const lhs = Math.log(Math.exp(p.x));
          const rhs = Math.exp(Math.log(p.y));
          return {
            lhsExpr: `ln(e<sup>${p.x}</sup>) = ln(${LL.fmtDec(Math.exp(p.x), 3)})`,
            rhsExpr: `e<sup>ln(${p.y})</sup> = e<sup>${LL.fmtDec(Math.log(p.y), 3)}</sup>`,
            lhsVal: `x = ${LL.fmtDec(lhs, 4)}`,
            rhsVal: `y = ${LL.fmtDec(rhs, 4)}`,
            why: `<strong>Inverse Cancellation:</strong> Because <code>ln</code> and <code>e<sup>x</sup></code> are exact inverses, applying one immediately undoes the other (as long as <code>y &gt; 0</code>).`
          };
        }
      }
    };

    let activeLaw = 'product';
    const currentVals = {};
    Object.keys(laws).forEach(k => {
      currentVals[k] = {};
      laws[k].params.forEach(p => { currentVals[k][p.key] = p.val; });
    });

    const formulaHero = document.getElementById('law-formula-hero');
    const controlsWrap = document.getElementById('law-controls');
    const lhsExpr = document.getElementById('law-lhs-expr');
    const rhsExpr = document.getElementById('law-rhs-expr');
    const lhsVal = document.getElementById('law-lhs-val');
    const rhsVal = document.getElementById('law-rhs-val');
    const lawWhy = document.getElementById('law-why');

    function renderLaw() {
      const def = laws[activeLaw];
      formulaHero.innerHTML = def.formula;

      controlsWrap.innerHTML = def.params.map(p => {
        const v = currentVals[activeLaw][p.key];
        return `
          <div class="control-row">
            <div class="control-label-row">
              <label for="law-p-${p.key}">${p.label}</label>
              <span class="mono-val" id="law-v-${p.key}">${v}</span>
            </div>
            <input type="range" id="law-p-${p.key}" min="${p.min}" max="${p.max}" step="${p.step}" value="${v}" />
          </div>
        `;
      }).join('');

      def.params.forEach(p => {
        const slider = document.getElementById(`law-p-${p.key}`);
        slider.addEventListener('input', () => {
          currentVals[activeLaw][p.key] = Number(slider.value);
          document.getElementById(`law-v-${p.key}`).textContent = slider.value;
          updateLawResult();
        });
      });

      updateLawResult();
    }

    function updateLawResult() {
      const def = laws[activeLaw];
      const out = def.compute(currentVals[activeLaw]);
      lhsExpr.innerHTML = out.lhsExpr;
      rhsExpr.innerHTML = out.rhsExpr;
      lhsVal.textContent = out.lhsVal;
      rhsVal.textContent = out.rhsVal;
      lawWhy.innerHTML = out.why;
    }

    document.querySelectorAll('#law-tabs .law-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#law-tabs .law-tab').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeLaw = btn.dataset.law;
        renderLaw();
      });
    });

    // ---- 2B: Trap Clinic ----
    const traps = [
      {
        title: 'Trap 1: Distributing log over addition',
        myth: 'log₂(A + B)  ≟  log₂(A) + log₂(B)',
        test(a, b) {
          const lhs = Math.log2(a + b);
          const rhs = Math.log2(a) + Math.log2(b);
          return `Try A = ${a}, B = ${b}:<br>
            LHS: log₂(${a} + ${b}) = log₂(${a + b}) = <strong>${lhs.toFixed(3)}</strong><br>
            RHS: log₂(${a}) + log₂(${b}) = ${Math.log2(a).toFixed(3)} + ${Math.log2(b).toFixed(3)} = <strong>${rhs.toFixed(3)}</strong><br>
            <span style="color:var(--danger)"><strong>${lhs.toFixed(3)} ≠ ${rhs.toFixed(3)} — BUSTED!</strong></span>`;
        },
        pairs: [[4, 4], [2, 6], [8, 8]],
        fix: '<strong>Do this instead:</strong> There is NO rule to split <code>log(A + B)</code>. Addition of logs only combines into multiplication: <code>log(A) + log(B) = log(A &middot; B)</code>.'
      },
      {
        title: 'Trap 2: Dividing two logs vs. log of a quotient',
        myth: 'log₂(A) / log₂(B)  ≟  log₂(A − B)  or  log₂(A / B)',
        test(a, b) {
          const lhs = Math.log2(a) / Math.log2(b);
          const wrong1 = Math.log2(a / b);
          return `Try A = ${a}, B = ${b}:<br>
            LHS: log₂(${a}) / log₂(${b}) = ${Math.log2(a).toFixed(2)} / ${Math.log2(b).toFixed(2)} = <strong>${lhs.toFixed(3)}</strong><br>
            Wrong: log₂(${a}/${b}) = log₂(${(a / b).toFixed(2)}) = <strong>${wrong1.toFixed(3)}</strong><br>
            <span style="color:var(--danger)"><strong>${lhs.toFixed(3)} ≠ ${wrong1.toFixed(3)} — BUSTED!</strong></span>`;
        },
        pairs: [[16, 4], [64, 8], [8, 2]],
        fix: '<strong>Do this instead:</strong> A fraction of two logs with the same base is actually Change of Base in reverse: <code>log<sub>c</sub>(A) / log<sub>c</sub>(B) = log<sub>B</sub>(A)</code>!'
      },
      {
        title: 'Trap 3: Pulling down a power outside the log',
        myth: '(log₂ A)²  ≟  2 · log₂(A)',
        test(a, k) {
          const lhs = Math.pow(Math.log2(a), k);
          const rhs = k * Math.log2(a);
          return `Try A = ${a}, power k = ${k}:<br>
            LHS: (log₂ ${a})<sup>${k}</sup> = (${Math.log2(a).toFixed(2)})<sup>${k}</sup> = <strong>${lhs.toFixed(3)}</strong><br>
            RHS: ${k} &middot; log₂(${a}) = <strong>${rhs.toFixed(3)}</strong><br>
            <span style="color:var(--danger)"><strong>${lhs.toFixed(3)} ≠ ${rhs.toFixed(3)} — BUSTED!</strong></span>`;
        },
        pairs: [[8, 2], [16, 2], [8, 3]],
        fix: '<strong>Do this instead:</strong> The Power Law only pulls down an exponent on the <em>argument</em>: <code>log(A<sup>k</sup>) = k log(A)</code>. For <code>(log A)²</code>, substitute <code>u = log A</code> to solve a quadratic!'
      },
      {
        title: 'Trap 4: Forgetting the domain check (Extraneous Roots)',
        myth: 'log₂(x) + log₂(x − 2) = 3  ⇒  x = 4 AND x = −2',
        test() {
          return `Check x = 4: log₂(4) + log₂(2) = 2 + 1 = <strong>3 ✓</strong><br>
            Check x = −2: log₂(−2) + log₂(−4) = <strong style="color:var(--danger)">MATH ERROR!</strong><br>
            2<sup>anything</sup> can NEVER be negative, so log₂(−2) does not exist.`;
        },
        pairs: [[4, -2]],
        fix: '<strong>Do this instead:</strong> Always plug every candidate root back into the <em>original</em> equation and reject any value making an argument <code>&le; 0</code>.'
      }
    ];

    const trapGrid = document.getElementById('trap-grid');
    trapGrid.innerHTML = traps.map((t, i) => `
      <div class="trap-card" data-trap="${i}">
        <div class="card-head" style="margin-bottom:4px">
          <strong style="font-size:0.95rem">${t.title}</strong>
          <button type="button" class="btn btn-ghost btn-sm trap-toggle-btn" data-idx="${i}">Test Counterexample</button>
        </div>
        <div class="trap-myth">✗ &nbsp; ${t.myth}</div>
        <div class="trap-proof hidden" id="trap-proof-${i}"></div>
        <div class="trap-fix">${t.fix}</div>
      </div>
    `).join('');

    const pairIndices = traps.map(() => 0);
    trapGrid.addEventListener('click', e => {
      const btn = e.target.closest('.trap-toggle-btn');
      if (!btn) return;
      const i = Number(btn.dataset.idx);
      const proofEl = document.getElementById(`trap-proof-${i}`);
      const t = traps[i];
      const pair = t.pairs[pairIndices[i] % t.pairs.length];
      pairIndices[i]++;
      proofEl.innerHTML = t.test(pair[0], pair[1]);
      proofEl.classList.remove('hidden');
      if (t.pairs.length > 1) {
        btn.textContent = 'Try Different Numbers ↻';
      } else {
        btn.textContent = 'Verified ✓';
      }
    });

    renderLaw();
  });
})();
