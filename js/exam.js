/* ==========================================================================
   Module 7: 6-Question Confidence Builder Quiz & Printable Formula Sheet
   ========================================================================== */
(function () {
  document.addEventListener('DOMContentLoaded', () => {
    const QUESTIONS = [
      {
        pillar: 'Foundations & Negative Powers',
        tier: 2,
        module: 'M1',
        prompt: 'What is the exact value of <code>log₂(1/8)</code>?',
        options: ['−3', '1/3', '−4', '3'],
        answer: 0,
        explain: '2⁻³ = 1/2³ = 1/8, so log₂(1/8) = −3.'
      },
      {
        pillar: 'Laws of Logarithms',
        tier: 4,
        module: 'M2',
        prompt: 'Simplify <code>log₆(4) + log₆(9)</code> completely:',
        options: ['log₆(13)', '2', '3', 'log₁₂(36)'],
        answer: 1,
        explain: 'By the Product Law: log₆(4 × 9) = log₆(36) = log₆(6²) = 2.'
      },
      {
        pillar: 'Change of Base & Reciprocal Swap',
        tier: 6,
        module: 'M3',
        prompt: 'Which expression is identical to <code>log₄(32)</code>?',
        options: ['32 / 4 = 8', 'log₂(4) / log₂(32) = 2/5', 'log₂(32) / log₂(4) = 5/2', 'log₂(28)'],
        answer: 2,
        explain: 'Change of Base puts the argument on top: log₂(32) / log₂(4) = 5/2.'
      },
      {
        pillar: 'Natural Logs & Graphs',
        tier: 3,
        module: 'M4',
        prompt: 'What is the value of <code>e^(2 ln 5)</code> and the vertical asymptote of <code>y = ln(x)</code>?',
        options: ['10; asymptote y = 0', '25; asymptote x = 0', '25; asymptote y = 0', '10; asymptote x = 0'],
        answer: 1,
        explain: '2 ln 5 = ln(5²) = ln(25), so e^(ln 25) = 25. And y = ln(x) has domain x > 0 with vertical asymptote x = 0.'
      },
      {
        pillar: 'Equations & Domain Checks',
        tier: 8,
        module: 'M6',
        prompt: 'Solving <code>log₂(x) + log₂(x − 2) = 3</code> gives <code>x = 4</code> or <code>x = −2</code>. Which root(s) are valid?',
        options: ['Both x = 4 and x = −2', 'x = −2 only', 'x = 4 only', 'Neither root is valid'],
        answer: 2,
        explain: 'Log arguments must be strictly positive. x = −2 makes log₂(−2) undefined, so only x = 4 is valid.'
      },
      {
        pillar: 'Add Math Calculus & Applications',
        tier: 10,
        module: 'M8',
        prompt: 'What is the derivative <code>d/dx [ln(3x + 2)]</code>?',
        options: ['1 / (3x + 2)', '3 / (3x + 2)', '3 ln(3x + 2)', '1 / 3'],
        answer: 1,
        explain: 'By the Chain Rule, d/dx [ln(ax + b)] = a / (ax + b) = 3 / (3x + 2).'
      }
    ];

    const container = document.getElementById('quiz-container');
    const timerToggle = document.getElementById('quiz-timer-toggle');
    const timerDisplay = document.getElementById('quiz-timer-display');
    const restartBtn = document.getElementById('quiz-restart-btn');
    const printBtn = document.getElementById('print-sheet-btn');

    let qIdx = 0;
    let selections = Array(QUESTIONS.length).fill(null);
    let submitted = false;
    let timerId = null;
    let secondsLeft = 360;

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
      if (!timerToggle.checked) {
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
          submitted = true;
          render();
        }
      }, 1000);
    }

    function render() {
      if (submitted) {
        stopTimer();
        renderResults();
        return;
      }

      const q = QUESTIONS[qIdx];
      const chosen = selections[qIdx];
      const answeredCount = selections.filter(v => v !== null).length;

      container.innerHTML = `
        <div class="quiz-question-box">
          <div class="quiz-progress-row">
            <span>Question ${qIdx + 1} of ${QUESTIONS.length} · <strong>${q.pillar}</strong></span>
            <span>${answeredCount}/${QUESTIONS.length} answered</span>
          </div>
          <div style="font-size:1.05rem;font-weight:700">${q.prompt}</div>
          <div class="quiz-options">
            ${q.options.map((opt, i) => `
              <button type="button" class="quiz-opt ${chosen === i ? 'selected' : ''}" data-opt="${i}">
                <strong>${String.fromCharCode(65 + i)}.</strong> ${opt}
              </button>
            `).join('')}
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:16px;flex-wrap:wrap;gap:8px">
            <button type="button" class="btn btn-ghost btn-sm" id="quiz-prev" ${qIdx === 0 ? 'disabled' : ''}>&larr; Previous</button>
            <div style="display:flex;gap:8px">
              ${qIdx < QUESTIONS.length - 1
                ? `<button type="button" class="btn btn-primary btn-sm" id="quiz-next">Next Question &rarr;</button>`
                : `<button type="button" class="btn btn-primary btn-sm" id="quiz-submit">Finish &amp; Get Study Plan ✓</button>`}
            </div>
          </div>
        </div>
      `;

      container.querySelectorAll('.quiz-opt').forEach(btn => {
        btn.addEventListener('click', () => {
          selections[qIdx] = Number(btn.dataset.opt);
          render();
        });
      });

      const prevBtn = document.getElementById('quiz-prev');
      if (prevBtn) prevBtn.addEventListener('click', () => { if (qIdx > 0) { qIdx--; render(); } });

      const nextBtn = document.getElementById('quiz-next');
      if (nextBtn) nextBtn.addEventListener('click', () => { if (qIdx < QUESTIONS.length - 1) { qIdx++; render(); } });

      const subBtn = document.getElementById('quiz-submit');
      if (subBtn) subBtn.addEventListener('click', () => { submitted = true; render(); });
    }

    function renderResults() {
      let score = 0;
      const cardsHtml = QUESTIONS.map((q, i) => {
        const right = selections[i] === q.answer;
        if (right) score++;
        return `
          <div class="rx-card ${right ? 'strong' : 'gap'}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
              <strong style="font-size:0.86rem">Q${i + 1}: ${q.pillar}</strong>
              <span class="badge ${right ? 'badge-ok' : 'badge-warn'}">${right ? 'Solid ✓' : 'Focus Next'}</span>
            </div>
            <div style="font-size:0.8rem;color:var(--text-muted)">${q.explain}</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:auto">
              <button type="button" class="btn btn-soft btn-sm" data-jump="practice" data-tier="${q.tier}">Practice Level ${q.tier} &rarr;</button>
              <button type="button" class="btn btn-ghost btn-sm" data-jump="videos" data-module="${q.module}">Watch ${q.module} Videos</button>
            </div>
          </div>
        `;
      }).join('');

      const summaryMsg = score === 6
        ? 'Outstanding! You aced every single pillar—head to Module 6 Past Papers (M9) to sharpen exam speed.'
        : score >= 4
          ? 'Strong foundation! Focus on the amber "Focus Next" cards below to close the final gaps.'
          : 'Great diagnostic start! Click any "Focus Next" button below to jump straight into its guided practice tier and video module.';

      container.innerHTML = `
        <div class="feedback-box ${score >= 4 ? 'ok' : 'bad'}" style="margin-top:0">
          <div style="font-size:1.1rem;font-weight:800">Diagnostic Score: ${score} / ${QUESTIONS.length}</div>
          <p style="margin:4px 0 0;font-size:0.88rem">${summaryMsg}</p>
        </div>
        <div class="rx-grid">${cardsHtml}</div>
      `;
    }

    function restartQuiz() {
      qIdx = 0;
      selections = Array(QUESTIONS.length).fill(null);
      submitted = false;
      secondsLeft = 360;
      startTimerIfEnabled();
      render();
    }

    timerToggle.addEventListener('change', () => {
      if (!submitted) {
        secondsLeft = 360;
        startTimerIfEnabled();
      }
    });

    restartBtn.addEventListener('click', restartQuiz);
    printBtn.addEventListener('click', () => window.print());

    render();
  });
})();
