/* ==========================================================================
   Module 4: Step-by-Step Equation Walkthrough Tutor (6 O Level Archetypes)
   ========================================================================== */
(function () {
  document.addEventListener('DOMContentLoaded', () => {
    const walkthroughs = [
      {
        id: 'prod-domain',
        tag: 'Archetype 1 · Domain Trap',
        title: 'Product Log Equation + Domain Check',
        equation: 'log₂(x) + log₂(x − 2) = 3',
        syllabus: 'Class 9 / O Level 4037 / 0606',
        steps: [
          {
            prompt: 'Step 1: Both logs share base 2 and are added together. Which single-log equation is valid?',
            options: [
              { text: 'log₂(x(x − 2)) = 3', correct: true },
              { text: 'log₂(2x − 2) = 3', correct: false, why: 'Adding logs multiplies the arguments (Product Law), not adds them!' },
              { text: 'log₄(x² − 2x) = 3', correct: false, why: 'Never add the bases—the base stays 2!' }
            ],
            hint: 'Use the Product Law: log_b(M) + log_b(N) = log_b(M · N).',
            resultLine: 'log₂(x(x − 2)) = 3'
          },
          {
            prompt: 'Step 2: Convert log₂(x² − 2x) = 3 into exponential (power) form.',
            options: [
              { text: 'x² − 2x = 2³  ⇒  x² − 2x = 8', correct: true },
              { text: 'x² − 2x = 3²  ⇒  x² − 2x = 9', correct: false, why: 'Watch which number is the base! Base 2 is raised to exponent 3, giving 2³ = 8.' },
              { text: 'x² − 2x = 2 × 3  ⇒  x² − 2x = 6', correct: false, why: 'Logarithms undo powers (2³), not multiplication (2 × 3).' }
            ],
            hint: 'Remember: log_b(y) = x  ↔  b^x = y.',
            resultLine: 'x² − 2x − 8 = 0  ⇒  (x − 4)(x + 2) = 0  ⇒  x = 4 or x = −2'
          },
          {
            prompt: 'Step 3 (Crucial Exam Check!): Substitute x = 4 and x = −2 back into the original equation. What is the final answer?',
            options: [
              { text: 'x = 4 only  (reject x = −2 since log₂(−2) is undefined)', correct: true },
              { text: 'x = 4 and x = −2', correct: false, why: 'Trap! Plugging x = −2 into log₂(x) gives log₂(−2), which does not exist.' },
              { text: 'x = 2 only', correct: false, why: 'Check the factors of (x − 4)(x + 2) = 0.' }
            ],
            hint: 'Every argument inside a log must be strictly greater than 0: x > 0 and x − 2 > 0.',
            resultLine: 'Final Answer: x = 4  (x = −2 rejected — extraneous root ✓)'
          }
        ]
      },
      {
        id: 'diff-base-exp',
        tag: 'Archetype 2 · Different Bases',
        title: 'Exponential Equation (Unmatched Bases)',
        equation: '3^(2x − 1) = 5^(x + 1)',
        syllabus: 'O Level 4037 / IGCSE 0606 / 4049',
        steps: [
          {
            prompt: 'Step 1: 3 and 5 cannot be written as powers of the same integer base. What is the clean first move?',
            options: [
              { text: 'Take ln (or lg) of both sides: (2x − 1) ln 3 = (x + 1) ln 5', correct: true },
              { text: 'Set exponents equal: 2x − 1 = x + 1', correct: false, why: 'You can only equate exponents when the bases are identical!' },
              { text: 'Divide by 3: 2x − 1 = (5/3)^(x + 1)', correct: false, why: '3^(2x−1) ÷ 3 is 3^(2x−2), not 2x − 1.' }
            ],
            hint: 'Apply ln to both sides and immediately use the Power Law ln(a^k) = k ln(a).',
            resultLine: '(2x − 1) ln 3 = (x + 1) ln 5'
          },
          {
            prompt: 'Step 2: Expand both brackets and collect all x-terms on the left side.',
            options: [
              { text: 'x(2 ln 3 − ln 5) = ln 5 + ln 3', correct: true },
              { text: 'x(2 ln 3 + ln 5) = ln 5 − ln 3', correct: false, why: 'Check your signs when moving x ln 5 to the left and −ln 3 to the right.' },
              { text: 'x(ln 3 − ln 5) = 2 ln 5', correct: false, why: 'Don’t lose the coefficient 2 on 2x ln 3!' }
            ],
            hint: '2x ln 3 − ln 3 = x ln 5 + ln 5  ⇒  move x ln 5 left and −ln 3 right.',
            resultLine: 'x(2 ln 3 − ln 5) = ln 5 + ln 3  (or x ln(9/5) = ln 15)'
          },
          {
            prompt: 'Step 3: Divide to isolate x and evaluate to 3 significant figures.',
            options: [
              { text: 'x = (ln 5 + ln 3) / (2 ln 3 − ln 5) ≈ 4.61', correct: true },
              { text: 'x = ln(15 / 4) ≈ 1.32', correct: false, why: 'Remember Trap 2: ln(15) / ln(9/5) is NOT ln(15 − 9/5)!' },
              { text: 'x = (ln 5 − ln 3) / (2 ln 3) ≈ 0.232', correct: false, why: 'Re-check the numerator and denominator from Step 2.' }
            ],
            hint: 'Compute ln(15) ÷ ln(9/5) = 2.70805 ÷ 0.58779.',
            resultLine: 'Final Answer: x = ln(15) / ln(9/5) ≈ 4.61 (3 s.f.) ✓'
          }
        ]
      },
      {
        id: 'hidden-quad',
        tag: 'Archetype 3 · Hidden Quadratic',
        title: 'Hidden Quadratic in Indices',
        equation: '2^(2x) − 5(2^x) + 4 = 0',
        syllabus: 'O Level 4037 / IGCSE 0606 / SPM',
        steps: [
          {
            prompt: 'Step 1: Notice 2^(2x) = (2^x)². If we let u = 2^x, what quadratic do we get?',
            options: [
              { text: 'u² − 5u + 4 = 0', correct: true },
              { text: '2u − 5u + 4 = 0', correct: false, why: '2^(2x) is (2^x)² = u², NOT 2 · 2^x!' },
              { text: 'u² − 10u + 4 = 0', correct: false, why: '5(2^x) becomes simply 5u.' }
            ],
            hint: 'By the Power-of-a-Power law, 2^(2x) = (2^x)².',
            resultLine: 'Let u = 2^x  ⇒  u² − 5u + 4 = 0'
          },
          {
            prompt: 'Step 2: Factor and solve u² − 5u + 4 = 0 for u.',
            options: [
              { text: '(u − 4)(u − 1) = 0  ⇒  u = 4 or u = 1', correct: true },
              { text: '(u − 2)(u − 2) = 0  ⇒  u = 2', correct: false, why: '(u − 2)² = u² − 4u + 4, middle term is −4u not −5u.' },
              { text: '(u + 4)(u + 1) = 0  ⇒  u = −4 or u = −1', correct: false, why: 'Check the sign of −5u!' }
            ],
            hint: 'Find two numbers that multiply to +4 and add to −5.',
            resultLine: 'u = 4  or  u = 1  (both are positive, so both yield real x!)'
          },
          {
            prompt: 'Step 3: Substitute back 2^x = u to solve for x.',
            options: [
              { text: '2^x = 4 ⇒ x = 2,  and  2^x = 1 ⇒ x = 0', correct: true },
              { text: 'x = 4  or  x = 1', correct: false, why: 'Don’t stop at u! Remember u = 2^x, so you still need to solve for x.' },
              { text: 'x = 2 only (reject u = 1)', correct: false, why: '2^0 = 1 is completely valid! Don’t reject u = 1.' }
            ],
            hint: '2² = 4 and 2⁰ = 1.',
            resultLine: 'Final Answer: x = 0  or  x = 2 ✓'
          }
        ]
      },
      {
        id: 'reciprocal-base',
        tag: 'Archetype 4 · Change of Base',
        title: 'Reciprocal Base Log Equation',
        equation: 'log₂(x) + 4 logₓ(2) = 5',
        syllabus: 'O Level Add Math 4037 / 0606 / 4049',
        steps: [
          {
            prompt: 'Step 1: One term is base 2 and the other is base x. How do we rewrite logₓ(2) in base 2?',
            options: [
              { text: 'logₓ(2) = 1 / log₂(x)', correct: true },
              { text: 'logₓ(2) = −log₂(x)', correct: false, why: 'Swapping base and argument takes the RECIPROCAL, not the negative!' },
              { text: 'logₓ(2) = log₂(1/x)', correct: false, why: 'log₂(1/x) = −log₂(x), which is still not equal to 1/log₂(x).' }
            ],
            hint: 'Use the Reciprocal Swap identity: log_a(b) = 1 / log_b(a).',
            resultLine: 'log₂(x) + 4 / log₂(x) = 5'
          },
          {
            prompt: 'Step 2: Let u = log₂(x), multiply through by u, and solve the quadratic.',
            options: [
              { text: 'u² − 5u + 4 = 0  ⇒  u = 4 or u = 1', correct: true },
              { text: 'u² + 5u + 4 = 0  ⇒  u = −4 or u = −1', correct: false, why: 'Moving 5u to the left gives −5u.' },
              { text: 'u + 4 = 5  ⇒  u = 1 only', correct: false, why: 'Multiply EVERY term (including u and 5) by u!' }
            ],
            hint: 'u + 4/u = 5  ⇒  u² + 4 = 5u  ⇒  u² − 5u + 4 = 0.',
            resultLine: 'log₂(x) = 4  or  log₂(x) = 1'
          },
          {
            prompt: 'Step 3: Convert back to x and check the base restriction (x > 0, x ≠ 1).',
            options: [
              { text: 'x = 2⁴ = 16  or  x = 2¹ = 2  (both valid since x > 0 and x ≠ 1)', correct: true },
              { text: 'x = 4  or  x = 1', correct: false, why: 'Those are values of log₂(x), not x! Convert using x = 2^u.' },
              { text: 'x = 16 only', correct: false, why: 'x = 2 satisfies x > 0 and x ≠ 1, so both roots are valid.' }
            ],
            hint: 'log₂(x) = u means x = 2^u. Check that neither root equals 1 or ≤ 0.',
            resultLine: 'Final Answer: x = 2  or  x = 16 ✓'
          }
        ]
      },
      {
        id: 'natural-quad',
        tag: 'Archetype 5 · Natural Exp eˣ',
        title: 'Hidden Quadratic in eˣ (Positive Root Rule)',
        equation: 'e^(2x) − 4e^x − 5 = 0',
        syllabus: 'Add Math 4037 / IGCSE 0606 / 4049',
        steps: [
          {
            prompt: 'Step 1: Substitute u = e^x and factor the resulting quadratic.',
            options: [
              { text: '(u − 5)(u + 1) = 0  ⇒  e^x = 5 or e^x = −1', correct: true },
              { text: '(u + 5)(u − 1) = 0  ⇒  e^x = −5 or e^x = 1', correct: false, why: 'Check the middle term: (−5 + 1) = −4, whereas (+5 − 1) = +4.' },
              { text: 'u(u − 4) = 5  ⇒  u = 5 or u = 9', correct: false, why: 'Zero-product property only works when the right-hand side is 0!' }
            ],
            hint: 'Factor u² − 4u − 5 = 0.',
            resultLine: 'e^x = 5  or  e^x = −1'
          },
          {
            prompt: 'Step 2: Apply the range of e^x to both equations and solve for x.',
            options: [
              { text: 'x = ln(5) ≈ 1.61 only  (reject e^x = −1 since e^x > 0 for all real x)', correct: true },
              { text: 'x = ln(5)  or  x = ln(−1)', correct: false, why: 'e^x is strictly positive for all real x, so ln(−1) has no real value!' },
              { text: 'x = 5  only', correct: false, why: 'Take ln of both sides of e^x = 5 to get x = ln(5).' }
            ],
            hint: 'Remember the graph of y = e^x stays strictly above the x-axis (y > 0).',
            resultLine: 'Final Answer: x = ln(5) ≈ 1.61 (3 s.f.) ✓'
          }
        ]
      },
      {
        id: 'simul-logs',
        tag: 'Archetype 6 · Simultaneous',
        title: 'Simultaneous Logarithmic Equations',
        equation: 'log₂(x + y) = 3   and   log₃(x − y) = 1',
        syllabus: 'O Level 4037 / IGCSE 0606 / Class 9',
        steps: [
          {
            prompt: 'Step 1: Convert BOTH equations out of log form into exponential form.',
            options: [
              { text: 'x + y = 2³ = 8   and   x − y = 3¹ = 3', correct: true },
              { text: 'x + y = 6   and   x − y = 3', correct: false, why: '2³ = 8, not 2 × 3 = 6!' },
              { text: 'x + y = 9   and   x − y = 1', correct: false, why: 'Watch base^exponent: 2³ = 8 and 3¹ = 3.' }
            ],
            hint: 'Apply log_b(A) = k  ↔  A = b^k to each equation separately.',
            resultLine: '(1) x + y = 8,   (2) x − y = 3'
          },
          {
            prompt: 'Step 2: Add equations (1) and (2) to eliminate y and find (x, y).',
            options: [
              { text: '2x = 11 ⇒ x = 5.5,  y = 2.5', correct: true },
              { text: '2x = 5 ⇒ x = 2.5,  y = 5.5', correct: false, why: 'Adding 8 + 3 gives 11, not 5.' },
              { text: 'x = 6,  y = 2', correct: false, why: 'Check 6 − 2 = 4 ≠ 3.' }
            ],
            hint: '(x + y) + (x − y) = 8 + 3  ⇒  2x = 11.',
            resultLine: 'Final Answer: x = 5.5, y = 2.5  (Check: x+y=8>0, x−y=3>0 ✓)'
          }
        ]
      }
    ];

    const listEl = document.getElementById('walkthrough-list');
    const stageEl = document.getElementById('walkthrough-stage');

    let activeIdx = 0;
    const progress = walkthroughs.map(() => ({ step: 0, showHint: false, wrongMsg: '' }));

    function renderSidebar() {
      listEl.innerHTML = walkthroughs.map((w, i) => {
        const done = progress[i].step >= w.steps.length;
        return `
          <button type="button" class="wt-nav-card ${i === activeIdx ? 'active' : ''}" data-wt="${i}">
            <span class="wt-num">${w.tag} ${done ? '· ✓ Done' : ''}</span>
            <span class="wt-title">${w.title}</span>
            <span class="wt-eq">${w.equation}</span>
          </button>
        `;
      }).join('');
    }

    function renderStage() {
      const w = walkthroughs[activeIdx];
      const st = progress[activeIdx];
      const allDone = st.step >= w.steps.length;

      let stepsHtml = '';
      for (let s = 0; s < w.steps.length; s++) {
        const stepObj = w.steps[s];
        if (s < st.step) {
          stepsHtml += `
            <div class="wt-step-card completed">
              <div class="wt-step-header">
                <strong>Step ${s + 1} Completed ✓</strong>
              </div>
              <div style="font-family:var(--font-mono);font-size:0.9rem">${stepObj.resultLine}</div>
            </div>
          `;
        } else if (s === st.step) {
          stepsHtml += `
            <div class="wt-step-card current">
              <div class="wt-step-header">
                <strong>Checkpoint ${s + 1} of ${w.steps.length}</strong>
                <button type="button" class="btn btn-ghost btn-sm" id="wt-hint-btn">Need a Hint?</button>
              </div>
              <div style="font-size:0.92rem;font-weight:600">${stepObj.prompt}</div>
              <div class="wt-options">
                ${stepObj.options.map((opt, oi) => `
                  <button type="button" class="wt-opt-btn" data-opt="${oi}">${opt.text}</button>
                `).join('')}
              </div>
              ${st.wrongMsg ? `<div class="feedback-box bad" style="margin-top:10px">${st.wrongMsg}</div>` : ''}
              ${st.showHint ? `<div class="hint-item" style="margin-top:10px"><strong>Hint:</strong> ${stepObj.hint}</div>` : ''}
            </div>
          `;
        } else {
          stepsHtml += `
            <div class="wt-step-card" style="opacity:0.55">
              <strong>Step ${s + 1}</strong> — Complete Checkpoint ${st.step + 1} to unlock.
            </div>
          `;
        }
      }

      stageEl.innerHTML = `
        <div class="card-head">
          <div>
            <span class="badge badge-info">${w.syllabus}</span>
            <h2 style="margin-top:6px">${w.title}</h2>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" id="wt-reset-btn">Restart Walkthrough ↻</button>
        </div>

        <div class="wt-problem-banner">
          <span class="eq-label">Solve for x</span>
          <div class="wt-problem-eq">${w.equation}</div>
        </div>

        ${stepsHtml}

        ${allDone ? `
          <div class="feedback-box ok" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
            <div><strong>Walkthrough Mastered!</strong> You navigated every algebraic checkpoint cleanly.</div>
            ${activeIdx < walkthroughs.length - 1
              ? `<button type="button" class="btn btn-primary btn-sm" id="wt-next-btn">Next Archetype &rarr;</button>`
              : `<button type="button" class="btn btn-primary btn-sm" data-jump="practice" data-tier="5">Go to Practice Arena &rarr;</button>`}
          </div>
        ` : ''}
      `;

      // Bind buttons inside stage
      const resetBtn = document.getElementById('wt-reset-btn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          progress[activeIdx] = { step: 0, showHint: false, wrongMsg: '' };
          renderSidebar();
          renderStage();
        });
      }

      const hintBtn = document.getElementById('wt-hint-btn');
      if (hintBtn) {
        hintBtn.addEventListener('click', () => {
          progress[activeIdx].showHint = true;
          renderStage();
        });
      }

      const nextBtn = document.getElementById('wt-next-btn');
      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          activeIdx++;
          renderSidebar();
          renderStage();
        });
      }

      stageEl.querySelectorAll('.wt-opt-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const oi = Number(btn.dataset.opt);
          const opt = w.steps[st.step].options[oi];
          if (opt.correct) {
            progress[activeIdx].step++;
            progress[activeIdx].showHint = false;
            progress[activeIdx].wrongMsg = '';
            renderSidebar();
            renderStage();
          } else {
            progress[activeIdx].wrongMsg = `<strong>Not quite:</strong> ${opt.why}`;
            renderStage();
          }
        });
      });
    }

    listEl.addEventListener('click', e => {
      const btn = e.target.closest('.wt-nav-card');
      if (!btn) return;
      activeIdx = Number(btn.dataset.wt);
      renderSidebar();
      renderStage();
    });

    renderSidebar();
    renderStage();
  });
})();
