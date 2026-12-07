/* ==========================================================================
   Module 6: Video Study Library — Search, Filters, Progress & CSV Importer
   ========================================================================== */
(function () {
  document.addEventListener('DOMContentLoaded', () => {
    const LL = window.LogLab;
    const VD = window.LogLabVideoData;

    const PAGE_SIZE = 18;

    let customCatalog = LL.loadJSON(LL.STORAGE_KEYS.customVideos, null);
    let videos = Array.isArray(customCatalog) && customCatalog.length ? customCatalog : VD.STARTER_VIDEOS;
    let watchedMap = LL.loadJSON(LL.STORAGE_KEYS.watched, {});

    const filterState = {
      module: 'all',
      board: 'all',
      type: 'all',
      status: 'all',
      query: '',
      page: 1
    };

    const statsBar = document.getElementById('video-stats-bar');
    const modPills = document.getElementById('video-module-pills');
    const searchInput = document.getElementById('video-search');
    const boardSelect = document.getElementById('video-board-filter');
    const typeSelect = document.getElementById('video-type-filter');
    const statusSelect = document.getElementById('video-status-filter');
    const videoGrid = document.getElementById('video-grid');
    const pagination = document.getElementById('video-pagination');
    const csvInput = document.getElementById('csv-import-input');
    const csvStatus = document.getElementById('csv-import-status');
    const resetCatalogBtn = document.getElementById('reset-catalog-btn');

    // RFC-4180 compliant CSV parser (handles quoted commas & newlines)
    function parseCSV(text) {
      const rows = [];
      let row = [];
      let field = '';
      let inQuotes = false;
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        const next = text[i + 1];
        if (inQuotes) {
          if (ch === '"' && next === '"') {
            field += '"';
            i++;
          } else if (ch === '"') {
            inQuotes = false;
          } else {
            field += ch;
          }
        } else {
          if (ch === '"') {
            inQuotes = true;
          } else if (ch === ',') {
            row.push(field.trim());
            field = '';
          } else if (ch === '\r' && next === '\n') {
            row.push(field.trim());
            rows.push(row);
            row = [];
            field = '';
            i++;
          } else if (ch === '\n') {
            row.push(field.trim());
            rows.push(row);
            row = [];
            field = '';
          } else {
            field += ch;
          }
        }
      }
      if (field.length > 0 || row.length > 0) {
        row.push(field.trim());
        rows.push(row);
      }
      return rows.filter(r => r.some(cell => cell !== ''));
    }

    function populateBoards() {
      const boards = [...new Set(videos.map(v => v.board).filter(Boolean))].sort();
      boardSelect.innerHTML = `<option value="all">All Exam Boards (${boards.length})</option>` +
        boards.map(b => `<option value="${escapeHtml(b)}">${escapeHtml(b)}</option>`).join('');
      if (!boards.includes(filterState.board)) filterState.board = 'all';
      boardSelect.value = filterState.board;
    }

    function escapeHtml(s) {
      return String(s || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function getFilteredVideos() {
      const q = filterState.query.trim().toLowerCase();
      return videos.filter(v => {
        if (filterState.module !== 'all' && v.module !== filterState.module) return false;
        if (filterState.board !== 'all' && v.board !== filterState.board) return false;
        if (filterState.type !== 'all' && v.type !== filterState.type) return false;
        const isWatched = Boolean(watchedMap[v.id]);
        if (filterState.status === 'watched' && !isWatched) return false;
        if (filterState.status === 'unwatched' && isWatched) return false;
        if (q) {
          const hay = `${v.title} ${v.channel} ${v.board} ${v.topic} ${v.module}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
    }

    function renderStats() {
      const total = videos.length;
      const watchedCount = videos.filter(v => watchedMap[v.id]).length;
      const pastCount = videos.filter(v => v.type === 'past-paper').length;
      const pct = total ? Math.round((watchedCount / total) * 100) : 0;
      const isCustom = Array.isArray(customCatalog) && customCatalog.length > 0;

      resetCatalogBtn.classList.toggle('hidden', !isCustom);

      statsBar.innerHTML = `
        <div class="vstat-card">
          <div class="vstat-label">Catalog Source</div>
          <div class="vstat-val" style="font-size:0.98rem">${isCustom ? `Imported CSV (${total})` : `Built-in (${total} · CSV Ready)`}</div>
        </div>
        <div class="vstat-card">
          <div class="vstat-label">Watched Progress</div>
          <div class="vstat-val" style="color:var(--ok)">${watchedCount} / ${total} (${pct}%)</div>
        </div>
        <div class="vstat-card">
          <div class="vstat-label">Concept &amp; Practice</div>
          <div class="vstat-val" style="color:var(--base)">${total - pastCount}</div>
        </div>
        <div class="vstat-card">
          <div class="vstat-label">Past Papers &amp; HOTS</div>
          <div class="vstat-val" style="color:var(--res)">${pastCount}</div>
        </div>
      `;
    }

    function renderModulePills() {
      const counts = { all: videos.length };
      VD.VIDEO_MODULES.forEach(m => { counts[m.code] = 0; });
      videos.forEach(v => { counts[v.module] = (counts[v.module] || 0) + 1; });

      modPills.innerHTML = `
        <button type="button" class="mod-pill ${filterState.module === 'all' ? 'active' : ''}" data-mod="all">All Modules (${counts.all})</button>
        ${VD.VIDEO_MODULES.map(m => `
          <button type="button" class="mod-pill ${filterState.module === m.code ? 'active' : ''}" data-mod="${m.code}">
            ${m.code}: ${m.name.replace(/^\d+\.\s*/, '')} (${counts[m.code] || 0})
          </button>
        `).join('')}
      `;
    }

    function renderGrid() {
      const filtered = getFilteredVideos();
      const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
      if (filterState.page > totalPages) filterState.page = totalPages;

      const start = (filterState.page - 1) * PAGE_SIZE;
      const slice = filtered.slice(start, start + PAGE_SIZE);

      if (!slice.length) {
        videoGrid.innerHTML = `<div class="card" style="grid-column:1/-1;text-align:center;color:var(--text-muted)">No videos match your current filters. Try clearing the search box or switching modules.</div>`;
        pagination.innerHTML = '';
        return;
      }

      videoGrid.innerHTML = slice.map(v => {
        const watched = Boolean(watchedMap[v.id]);
        const safeUrl = /^https?:\/\//i.test(v.url) ? v.url : `https://www.youtube.com/results?search_query=${encodeURIComponent(v.title)}`;
        const isDirectWatch = /youtube\.com\/watch|youtu\.be\//i.test(safeUrl);
        return `
          <article class="video-card ${watched ? 'watched' : ''}">
            <div>
              <div class="video-meta-top">
                <span class="badge badge-info">${escapeHtml(v.module)}</span>
                <span class="badge ${v.type === 'past-paper' ? 'badge-warn' : 'badge-ok'}">${v.type === 'past-paper' ? 'Past Paper' : 'Concept'}</span>
                <span style="font-family:var(--font-mono);font-size:0.74rem;color:var(--text-subtle);margin-left:auto">${escapeHtml(v.duration || '')}</span>
              </div>
              <h3 class="video-title" style="margin-top:8px">${escapeHtml(v.title)}</h3>
              <div class="video-sub" style="margin-top:6px">
                <span><strong>${escapeHtml(v.channel)}</strong></span>
                <span>&middot; ${escapeHtml(v.board)}</span>
                <span>&middot; ${escapeHtml(v.topic)}</span>
              </div>
            </div>
            <div class="video-footer">
              <label class="watch-check">
                <input type="checkbox" class="watch-toggle" data-vid="${escapeHtml(v.id)}" ${watched ? 'checked' : ''} />
                <span>${watched ? 'Watched ✓' : 'Mark watched'}</span>
              </label>
              <a href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-soft btn-sm">
                ${isDirectWatch ? 'Watch Video ↗' : 'Find on YouTube ↗'}
              </a>
            </div>
          </article>
        `;
      }).join('');

      // Pagination controls
      if (totalPages > 1) {
        pagination.innerHTML = `
          <button type="button" class="btn btn-ghost btn-sm" id="pg-prev" ${filterState.page <= 1 ? 'disabled' : ''}>&larr; Prev</button>
          <span style="font-family:var(--font-mono);font-size:0.82rem;color:var(--text-muted)">
            Showing ${start + 1}–${Math.min(start + PAGE_SIZE, filtered.length)} of ${filtered.length} (Page ${filterState.page}/${totalPages})
          </span>
          <button type="button" class="btn btn-ghost btn-sm" id="pg-next" ${filterState.page >= totalPages ? 'disabled' : ''}>Next &rarr;</button>
        `;
        document.getElementById('pg-prev').addEventListener('click', () => {
          if (filterState.page > 1) { filterState.page--; renderGrid(); }
        });
        document.getElementById('pg-next').addEventListener('click', () => {
          if (filterState.page < totalPages) { filterState.page++; renderGrid(); }
        });
      } else {
        pagination.innerHTML = `<span style="font-family:var(--font-mono);font-size:0.8rem;color:var(--text-subtle)">Showing all ${filtered.length} matching resources</span>`;
      }
    }

    function renderAll() {
      populateBoards();
      renderStats();
      renderModulePills();
      renderGrid();
      LL.updateHeaderStats();
    }

    // Events
    modPills.addEventListener('click', e => {
      const btn = e.target.closest('.mod-pill');
      if (!btn) return;
      filterState.module = btn.dataset.mod;
      filterState.page = 1;
      renderModulePills();
      renderGrid();
    });

    searchInput.addEventListener('input', () => {
      filterState.query = searchInput.value;
      filterState.page = 1;
      renderGrid();
    });

    boardSelect.addEventListener('change', () => {
      filterState.board = boardSelect.value;
      filterState.page = 1;
      renderGrid();
    });

    typeSelect.addEventListener('change', () => {
      filterState.type = typeSelect.value;
      filterState.page = 1;
      renderGrid();
    });

    statusSelect.addEventListener('change', () => {
      filterState.status = statusSelect.value;
      filterState.page = 1;
      renderGrid();
    });

    videoGrid.addEventListener('change', e => {
      const cb = e.target.closest('.watch-toggle');
      if (!cb) return;
      const id = cb.dataset.vid;
      watchedMap[id] = cb.checked;
      LL.saveJSON(LL.STORAGE_KEYS.watched, watchedMap);
      renderStats();
      renderGrid();
      LL.updateHeaderStats();
    });

    // CSV Import (supports exact schema: #, Title, Channel, Duration, Syllabus / Exam Board, Topic Focus, YouTube URL)
    csvInput.addEventListener('change', () => {
      const file = csvInput.files && csvInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const rows = parseCSV(String(reader.result || ''));
          if (rows.length < 2) throw new Error('CSV appears empty.');
          const header = rows[0].map(h => h.toLowerCase());
          const colIdx = names => header.findIndex(h => names.some(n => h.includes(n)));

          const iTitle = colIdx(['title', 'video', 'name']);
          const iChan = colIdx(['channel', 'creator', 'author']);
          const iDur = colIdx(['duration', 'length', 'time']);
          const iBoard = colIdx(['syllabus', 'board', 'exam', 'curriculum']);
          const iTopic = colIdx(['topic', 'focus', 'category', 'module']);
          const iUrl = colIdx(['url', 'link', 'youtube']);

          if (iTitle === -1) throw new Error('Could not find a "Title" column in the CSV header.');

          const imported = rows.slice(1).map((r, idx) => {
            const title = r[iTitle] || `Lesson ${idx + 1}`;
            const topic = iTopic !== -1 ? (r[iTopic] || 'Concepts & Basics') : 'Concepts & Basics';
            const board = iBoard !== -1 ? (r[iBoard] || 'O Level Math') : 'O Level Math';
            const channel = iChan !== -1 ? (r[iChan] || 'YouTube Tutor') : 'YouTube Tutor';
            const duration = iDur !== -1 ? (r[iDur] || '') : '';
            const url = iUrl !== -1 && r[iUrl] ? r[iUrl] : `https://www.youtube.com/results?search_query=${encodeURIComponent(title)}`;
            const isPast = /past paper|paper \d|challenging|hots/i.test(`${topic} ${title}`);
            return {
              id: `csv_${idx + 1}`,
              num: idx + 1,
              title,
              channel,
              duration,
              board,
              topic,
              type: isPast ? 'past-paper' : 'concept',
              module: VD.mapTopicToModule(topic, title),
              url
            };
          });

          customCatalog = imported;
          videos = imported;
          LL.saveJSON(LL.STORAGE_KEYS.customVideos, imported);
          filterState.module = 'all';
          filterState.board = 'all';
          filterState.page = 1;
          csvStatus.style.color = 'var(--ok)';
          csvStatus.textContent = `Imported ${imported.length} videos from "${file.name}" and mapped them across Modules M1–M9!`;
          renderAll();
        } catch (err) {
          csvStatus.style.color = 'var(--danger)';
          csvStatus.textContent = `Import failed: ${err.message}`;
        }
        csvInput.value = '';
      };
      reader.readAsText(file);
    });

    resetCatalogBtn.addEventListener('click', () => {
      customCatalog = null;
      videos = VD.STARTER_VIDEOS;
      localStorage.removeItem(LL.STORAGE_KEYS.customVideos);
      csvStatus.style.color = 'var(--text-muted)';
      csvStatus.textContent = 'Restored the built-in curated O Level & Add Math library.';
      filterState.module = 'all';
      filterState.board = 'all';
      filterState.page = 1;
      renderAll();
    });

    LL.on('tabChange', ({ tab, opts }) => {
      if (tab === 'videos' && opts && opts.module) {
        filterState.module = opts.module;
        filterState.page = 1;
        renderModulePills();
        renderGrid();
      }
    });

    renderAll();
  });
})();
