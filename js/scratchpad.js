/* ==========================================================================
   Practice Arena Interactive Scratchpad — Stylus/Mouse Vector Canvas + Typed Pad
   ========================================================================== */
(function () {
  document.addEventListener('DOMContentLoaded', () => {
    const LL = window.LogLab;
    const PREF_KEY = 'loglab_scratchpad_pref_v1';

    const prefs = LL.loadJSON(PREF_KEY, { open: false, mode: 'draw', autoClear: true, grid: true });

    const splitEl = document.getElementById('practice-split');
    const toggleBtn = document.getElementById('scratchpad-toggle-btn');
    const panelEl = document.getElementById('scratchpad-panel');
    const autoClearCb = document.getElementById('sp-autoclear-toggle');

    const drawView = document.getElementById('sp-draw-view');
    const typeView = document.getElementById('sp-type-view');

    const canvas = document.getElementById('sp-canvas');
    const ctx = canvas.getContext('2d');
    const penBtn = document.getElementById('sp-pen-btn');
    const eraserBtn = document.getElementById('sp-eraser-btn');
    const gridBtn = document.getElementById('sp-grid-btn');
    const undoBtn = document.getElementById('sp-undo-btn');
    const clearDrawBtn = document.getElementById('sp-clear-draw-btn');

    const textarea = document.getElementById('sp-textarea');
    const typeKeys = document.getElementById('sp-type-keys');
    const copyAnsBtn = document.getElementById('sp-copy-ans-btn');
    const clearTypeBtn = document.getElementById('sp-clear-type-btn');
    const practiceAnsInput = document.getElementById('practice-answer');

    // Vector stroke storage (normalized 0..1 coordinates so resize & theme switches preserve drawings crisply!)
    let strokes = []; // [{ color: 'ink' | '#...', eraser: bool, size: number, points: [{x, y}] }]
    let activeStroke = null;
    let penColor = 'ink';
    let isEraser = false;

    function savePrefs() {
      LL.saveJSON(PREF_KEY, prefs);
    }

    function applyOpenState() {
      panelEl.classList.toggle('hidden', !prefs.open);
      splitEl.classList.toggle('pad-open', prefs.open);
      toggleBtn.setAttribute('aria-expanded', String(prefs.open));
      toggleBtn.textContent = prefs.open ? '✏ Hide Pad' : '✏ Working Pad';
      toggleBtn.classList.toggle('btn-primary', prefs.open);
      toggleBtn.classList.toggle('btn-soft', !prefs.open);
      if (prefs.open && prefs.mode === 'draw') {
        requestAnimationFrame(redrawCanvas);
      }
    }

    function applyModeState() {
      const isDraw = prefs.mode === 'draw';
      drawView.classList.toggle('hidden', !isDraw);
      typeView.classList.toggle('hidden', isDraw);
      document.querySelectorAll('#sp-mode-toggle .seg-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.spmode === prefs.mode);
      });
      if (isDraw && prefs.open) {
        requestAnimationFrame(redrawCanvas);
      }
    }

    function syncToolButtons() {
      penBtn.classList.toggle('active', !isEraser);
      eraserBtn.classList.toggle('active', isEraser);
      gridBtn.classList.toggle('active', prefs.grid);
      undoBtn.disabled = strokes.length === 0;
    }

    function redrawCanvas() {
      if (panelEl.classList.contains('hidden') || drawView.classList.contains('hidden')) return;
      const dpr = window.devicePixelRatio || 1;
      const cssW = canvas.clientWidth || 420;
      const cssH = canvas.clientHeight || 290;
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cs = getComputedStyle(document.documentElement);
      const colBg = cs.getPropertyValue('--surface').trim();
      const colGrid = cs.getPropertyValue('--border').trim();
      const colInk = cs.getPropertyValue('--text').trim();

      // Background
      ctx.fillStyle = colBg;
      ctx.fillRect(0, 0, cssW, cssH);

      // Subtle math notebook grid
      if (prefs.grid) {
        ctx.strokeStyle = colGrid;
        ctx.lineWidth = 0.8;
        ctx.globalAlpha = 0.55;
        const step = 22;
        ctx.beginPath();
        for (let x = step; x < cssW; x += step) {
          ctx.moveTo(x, 0); ctx.lineTo(x, cssH);
        }
        for (let y = step; y < cssH; y += step) {
          ctx.moveTo(0, y); ctx.lineTo(cssW, y);
        }
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // Draw all vector strokes
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const s of strokes) {
        if (!s.points.length) continue;
        ctx.strokeStyle = s.eraser ? colBg : (s.color === 'ink' ? colInk : s.color);
        ctx.lineWidth = s.eraser ? 16 : s.size;
        ctx.beginPath();
        const p0 = s.points[0];
        ctx.moveTo(p0.x * cssW, p0.y * cssH);
        if (s.points.length === 1) {
          ctx.lineTo(p0.x * cssW + 0.1, p0.y * cssH + 0.1);
        } else {
          for (let i = 1; i < s.points.length; i++) {
            const p = s.points[i];
            ctx.lineTo(p.x * cssW, p.y * cssH);
          }
        }
        ctx.stroke();
      }
      syncToolButtons();
    }

    function getNormPoint(e) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: Math.min(1, Math.max(0, (e.clientX - rect.left) / (rect.width || 1))),
        y: Math.min(1, Math.max(0, (e.clientY - rect.top) / (rect.height || 1)))
      };
    }

    // Pointer Events (unified mouse + finger touch + Apple Pencil / stylus)
    canvas.addEventListener('pointerdown', e => {
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      const pt = getNormPoint(e);
      const baseSize = e.pointerType === 'pen' && e.pressure > 0 ? Math.max(1.8, e.pressure * 4) : 2.5;
      activeStroke = {
        color: penColor,
        eraser: isEraser,
        size: baseSize,
        points: [pt]
      };
      strokes.push(activeStroke);
      redrawCanvas();
    });

    canvas.addEventListener('pointermove', e => {
      if (!activeStroke) return;
      e.preventDefault();
      activeStroke.points.push(getNormPoint(e));
      redrawCanvas();
    });

    function finishStroke(e) {
      if (!activeStroke) return;
      activeStroke = null;
      if (e && canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
      syncToolButtons();
    }

    canvas.addEventListener('pointerup', finishStroke);
    canvas.addEventListener('pointercancel', finishStroke);

    // Controls
    toggleBtn.addEventListener('click', () => {
      prefs.open = !prefs.open;
      savePrefs();
      applyOpenState();
    });

    document.querySelectorAll('#sp-mode-toggle .seg-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        prefs.mode = btn.dataset.spmode;
        savePrefs();
        applyModeState();
      });
    });

    autoClearCb.checked = prefs.autoClear;
    autoClearCb.addEventListener('change', () => {
      prefs.autoClear = autoClearCb.checked;
      savePrefs();
    });

    document.querySelectorAll('#sp-swatches .sp-swatch').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#sp-swatches .sp-swatch').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        penColor = btn.dataset.color;
        isEraser = false;
        syncToolButtons();
      });
    });

    penBtn.addEventListener('click', () => { isEraser = false; syncToolButtons(); });
    eraserBtn.addEventListener('click', () => { isEraser = true; syncToolButtons(); });
    gridBtn.addEventListener('click', () => {
      prefs.grid = !prefs.grid;
      savePrefs();
      redrawCanvas();
    });

    undoBtn.addEventListener('click', () => {
      if (!strokes.length) return;
      strokes.pop();
      redrawCanvas();
    });

    clearDrawBtn.addEventListener('click', () => {
      strokes = [];
      redrawCanvas();
    });

    // Typed working pad helpers
    typeKeys.addEventListener('click', e => {
      const btn = e.target.closest('.key-btn');
      if (!btn) return;
      const ins = btn.dataset.tins;
      const start = textarea.selectionStart ?? textarea.value.length;
      const end = textarea.selectionEnd ?? textarea.value.length;
      textarea.value = textarea.value.slice(0, start) + ins + textarea.value.slice(end);
      textarea.focus();
      textarea.setSelectionRange(start + ins.length, start + ins.length);
    });

    clearTypeBtn.addEventListener('click', () => {
      textarea.value = '';
      textarea.focus();
    });

    copyAnsBtn.addEventListener('click', () => {
      const lines = textarea.value
        .split(/\r?\n/)
        .map(l => l.trim())
        .filter(Boolean);
      if (!lines.length || !practiceAnsInput) return;
      let last = lines[lines.length - 1];
      // Strip leading "x = " / "Step 3: x = " and any trailing implication arrow
      if (last.includes('=')) last = last.split('=').pop().trim();
      last = last.replace(/[⇒→]+$/g, '').trim();
      practiceAnsInput.value = last;
      practiceAnsInput.focus();
    });

    // Clear pad on new practice question when Auto-clear is enabled
    LL.on('practiceQuestionLoaded', () => {
      if (!prefs.autoClear) return;
      strokes = [];
      textarea.value = '';
      redrawCanvas();
    });

    LL.on('themeChange', redrawCanvas);
    LL.on('tabChange', ({ tab }) => {
      if (tab === 'practice' && prefs.open) requestAnimationFrame(redrawCanvas);
    });
    window.addEventListener('resize', () => {
      if (LL.activeTab === 'practice' && prefs.open) redrawCanvas();
    });

    applyOpenState();
    applyModeState();
    syncToolButtons();
  });
})();
