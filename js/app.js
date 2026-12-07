/* ==========================================================================
   LogLab Core — Navigation, State Persistence, Math Formatting & Theme
   ========================================================================== */
(function () {
  const STORAGE_KEYS = {
    theme: 'loglab_theme_v1',
    mastery: 'loglab_mastery_v1',
    mistakes: 'loglab_mistakes_v1',
    examHistory: 'loglab_exam_history_v1',
    watched: 'loglab_watched_v1',
    customVideos: 'loglab_custom_videos_v1'
  };

  const TABS = ['explorer', 'laws', 'applications', 'walkthroughs', 'practice', 'videos', 'exam', 'solver'];

  const LogLab = {
    STORAGE_KEYS,
    TABS,
    activeTab: 'explorer',
    listeners: {},

    on(event, fn) {
      if (!this.listeners[event]) this.listeners[event] = [];
      this.listeners[event].push(fn);
    },

    emit(event, payload) {
      (this.listeners[event] || []).forEach(fn => fn(payload));
    },

    // Safe localStorage JSON helpers
    loadJSON(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch {
        return fallback;
      }
    },

    saveJSON(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {
        // Ignore storage quota errors gracefully
      }
    },

    // Format numbers cleanly (exact fractions for common negative powers of integers, or tidy decimals)
    fmtNum(val, maxDec = 4) {
      if (!Number.isFinite(val)) return 'undefined';
      if (Math.abs(val) < 1e-10) return '0';
      if (Math.abs(val - Math.E) < 1e-6) return 'e';
      if (Math.abs(val - Math.round(val)) < 1e-9) return String(Math.round(val));

      // Check clean reciprocal fractions 1/n for n <= 64
      if (val > 0 && val < 1) {
        const inv = 1 / val;
        if (Math.abs(inv - Math.round(inv)) < 1e-6 && Math.round(inv) <= 256) {
          return `1/${Math.round(inv)}`;
        }
      }
      // Check simple fractions p/q (q in {2,3,4,5,6,8,9,10,16})
      const denoms = [2, 3, 4, 5, 6, 8, 9, 16];
      for (const d of denoms) {
        const n = val * d;
        if (Math.abs(n - Math.round(n)) < 1e-6 && Math.abs(Math.round(n)) <= 100) {
          const rn = Math.round(n);
          const g = this.gcd(Math.abs(rn), d);
          const num = rn / g;
          const den = d / g;
          if (den === 1) return String(num);
          return `${num}/${den}`;
        }
      }

      return Number(val.toFixed(maxDec)).toString();
    },

    fmtDec(val, dec = 4) {
      if (!Number.isFinite(val)) return 'undefined';
      if (Math.abs(val) < 1e-10) return '0';
      return Number(val.toFixed(dec)).toString();
    },

    gcd(a, b) {
      return b === 0 ? a : this.gcd(b, a % b);
    },

    // Parse user numeric math input (supports fractions "1/8", "-3/2", "ln(5)", "lg(7)", "e^2", decimals)
    parseNumericInput(raw) {
      if (typeof raw !== 'string') return NaN;
      let s = raw.trim().toLowerCase().replace(/\s+/g, '');
      if (!s) return NaN;

      // Replace common math notation
      s = s.replace(/−/g, '-').replace(/×/g, '*');

      // Handle single fraction a/b
      if (/^[+-]?\d+(\.\d+)?\/[+-]?\d+(\.\d+)?$/.test(s)) {
        const [num, den] = s.split('/').map(Number);
        return den === 0 ? NaN : num / den;
      }

      // Handle ln(...) or lg(...) or log(...) or e^...
      try {
        const safe = s
          .replace(/ln\(([^)]+)\)/g, 'Math.log($1)')
          .replace(/lg\(([^)]+)\)/g, 'Math.log10($1)')
          .replace(/log10\(([^)]+)\)/g, 'Math.log10($1)')
          .replace(/log\(([^)]+)\)/g, 'Math.log10($1)')
          .replace(/sqrt\(([^)]+)\)/g, 'Math.sqrt($1)')
          .replace(/\be\^([+-]?[\d.]+|\([^)]+\))/g, 'Math.exp($1)')
          .replace(/\^/g, '**')
          .replace(/\be\b/g, 'Math.E');

        // Strict whitelist before evaluation
        const cleaned = safe.replace(/Math\.(log10|log|exp|sqrt|E)/g, '');
        if (/^[0-9+\-*/().\s*]+$/.test(cleaned)) {
          // eslint-disable-next-line no-new-func
          const val = Function(`"use strict"; return (${safe});`)();
          return typeof val === 'number' && Number.isFinite(val) ? val : NaN;
        }
      } catch {
        return NaN;
      }
      return NaN;
    },

    // Format log notation nicely for any base
    formatLogLabel(baseVal, argHtml, isBaseE = false) {
      if (isBaseE || Math.abs(baseVal - Math.E) < 1e-5) {
        return `ln(${argHtml})`;
      }
      if (Math.abs(baseVal - 10) < 1e-5) {
        return `lg(${argHtml})`;
      }
      return `log<sub>${this.fmtNum(baseVal, 2)}</sub>(${argHtml})`;
    },

    // Update top header stats pills
    updateHeaderStats() {
      const mastery = this.loadJSON(STORAGE_KEYS.mastery, { stages: {}, streak: 0 });
      const stagesObj = mastery.stages || {};
      let starsEarned = 0;
      for (let l = 1; l <= 10; l++) {
        for (let s = 1; s <= 3; s++) {
          if ((stagesObj[`${l}_${s}`] || 0) >= 3) starsEarned++;
        }
      }
      const watched = this.loadJSON(STORAGE_KEYS.watched, {});
      const watchedCount = Object.values(watched).filter(Boolean).length;

      const hdrMastery = document.getElementById('hdr-mastery');
      const hdrStreak = document.getElementById('hdr-streak');
      const hdrVideos = document.getElementById('hdr-videos');

      if (hdrMastery) hdrMastery.textContent = `${starsEarned}/30 ★`;
      if (hdrStreak) hdrStreak.textContent = `${mastery.streak || 0} Streak`;
      if (hdrVideos) hdrVideos.textContent = `${watchedCount} Watched`;
    },

    navigateTo(tabName, opts = {}) {
      const target = TABS.includes(tabName) ? tabName : 'explorer';
      this.activeTab = target;

      document.querySelectorAll('.nav-tab').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === target);
      });
      document.querySelectorAll('.module-panel').forEach(panel => {
        panel.classList.toggle('active', panel.id === `panel-${target}`);
      });

      if (window.location.hash !== `#${target}`) {
        history.replaceState(null, '', `#${target}`);
      }

      window.scrollTo({ top: 0, behavior: 'smooth' });
      this.emit('tabChange', { tab: target, opts });
    },

    applyTheme(theme) {
      document.documentElement.setAttribute('data-theme', theme);
      const icon = document.getElementById('theme-icon');
      if (icon) icon.textContent = theme === 'dark' ? '☀' : '☾';
      localStorage.setItem(STORAGE_KEYS.theme, theme);
      this.emit('themeChange', theme);
    },

    init() {
      // Theme init
      const savedTheme = localStorage.getItem(STORAGE_KEYS.theme) || 'light';
      this.applyTheme(savedTheme);

      const themeBtn = document.getElementById('theme-toggle');
      if (themeBtn) {
        themeBtn.addEventListener('click', () => {
          const cur = document.documentElement.getAttribute('data-theme');
          this.applyTheme(cur === 'dark' ? 'light' : 'dark');
        });
      }

      // Navigation tabs
      document.querySelectorAll('.nav-tab').forEach(btn => {
        btn.addEventListener('click', () => this.navigateTo(btn.dataset.tab));
      });

      // Brand click
      document.querySelectorAll('[data-nav]').forEach(el => {
        el.addEventListener('click', e => {
          e.preventDefault();
          this.navigateTo(el.dataset.nav);
        });
      });

      // Cross-module quick jump buttons
      document.body.addEventListener('click', e => {
        const jumpBtn = e.target.closest('[data-jump]');
        if (!jumpBtn) return;
        const tab = jumpBtn.dataset.jump;
        const opts = {};
        if (jumpBtn.dataset.tier) opts.tier = Number(jumpBtn.dataset.tier);
        if (jumpBtn.dataset.module) opts.module = jumpBtn.dataset.module;
        this.navigateTo(tab, opts);
      });

      // Initial hash routing
      const initialHash = (window.location.hash || '#explorer').replace('#', '');
      this.navigateTo(initialHash);

      window.addEventListener('hashchange', () => {
        const h = (window.location.hash || '#explorer').replace('#', '');
        if (TABS.includes(h) && h !== this.activeTab) {
          this.navigateTo(h);
        }
      });

      this.updateHeaderStats();
    }
  };

  window.LogLab = LogLab;
  document.addEventListener('DOMContentLoaded', () => LogLab.init());
})();
