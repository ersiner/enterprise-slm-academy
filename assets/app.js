/* Building SLMs from Scratch — Main SPA Controller & Learning Engine (100% English UI, Turkish Lesson Content) */
(function () {
  "use strict";

  const $ = function (sel, root) { return (root || document).querySelector(sel); };
  const $$ = function (sel, root) { return Array.from((root || document).querySelectorAll(sel)); };

  let lastFocusBeforeModal = null;
  let pendingGlossaryQuery = "";

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* Allow ONLY safe inline formatting tags in prose (<strong>, <em>, <code>, <br>) */
  function safeInlineHtml(str) {
    let out = esc(str);
    out = out.replace(/&lt;(\/?)(strong|em|code)&gt;/gi, "<$1$2>");
    out = out.replace(/&lt;br\s*\/?&gt;/gi, "<br>");
    return out;
  }

  /* Strip ONLY safe inline HTML tags so special tokens like <|im_start|> or <think> remain searchable */
  function stripTags(str) {
    return String(str || "").replace(/<\/?(strong|em|code|br\s*\/?)>/gi, " ");
  }

  function trLower(str) {
    return String(str || "").toLocaleLowerCase("tr-TR");
  }

  function getAllModuleIds() {
    const meta = window.SLM_COURSE_META || {};
    return (meta.chapterOrder || []).concat(meta.appendixOrder || []);
  }

  function isAppendixModule(ch) {
    return Boolean(ch && (ch.kind === "appendix" || String(ch.id || "").startsWith("app")));
  }

  function moduleShortBadge(ch) {
    if (!ch) return "";
    if (isAppendixModule(ch)) return ch.badgeLabel || ("APP " + (ch.code || ""));
    return String(ch.number).padStart(2, "0");
  }

  function moduleKickerLabel(ch) {
    if (!ch) return "";
    if (isAppendixModule(ch)) return "APPENDIX " + (ch.code || "");
    return "CHAPTER " + String(ch.number).padStart(2, "0");
  }

  function moduleShortRef(ch) {
    if (!ch) return "";
    if (isAppendixModule(ch)) return "Appendix " + (ch.code || "");
    return "Chapter " + String(ch.number).padStart(2, "0");
  }

  let toastTimer = null;
  function showToast(msg) {
    const t = $("#toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      t.classList.remove("show");
    }, 2200);
  }

  window.SLMCopyText = function (text, buttonEl, customToast) {
    const done = function (ok) {
      if (!ok) {
        showToast("Clipboard copy not supported — please copy manually.");
        return;
      }
      if (buttonEl) {
        if (!buttonEl.hasAttribute("data-orig-label")) {
          buttonEl.setAttribute("data-orig-label", buttonEl.textContent);
        }
        const orig = buttonEl.getAttribute("data-orig-label");
        clearTimeout(buttonEl._copyTimer);
        buttonEl.textContent = "Copied ✓";
        buttonEl.classList.add("copied");
        buttonEl._copyTimer = setTimeout(function () {
          buttonEl.textContent = orig;
          buttonEl.classList.remove("copied");
        }, 1600);
      }
      showToast(customToast || "Copied to clipboard ✓");
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }).catch(function () {
        done(fallbackCopy(text));
      });
    } else {
      done(fallbackCopy(text));
    }
  };

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = Boolean(document.execCommand("copy")); } catch (_e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function setMobileSidebarOpen(isOpen) {
    const sb = $("#sidebar");
    const ov = $("#sidebar-overlay");
    const btn = $("#btn-mobile-menu");
    if (sb) sb.classList.toggle("open", isOpen);
    if (ov) ov.classList.toggle("open", isOpen);
    if (btn) btn.setAttribute("aria-expanded", String(Boolean(isOpen)));
  }

  function closeMobileSidebar() {
    setMobileSidebarOpen(false);
  }

  function getOpenModal() {
    const s = $("#search-modal");
    if (s && s.classList.contains("open")) return s;
    const y = $("#sync-modal");
    if (y && y.classList.contains("open")) return y;
    return null;
  }

  function closeModals(opts) {
    const restoreFocus = !(opts && opts.skipFocusRestore);
    const s = $("#search-modal");
    const y = $("#sync-modal");
    const wasOpen = (s && s.classList.contains("open")) || (y && y.classList.contains("open"));
    if (s) s.classList.remove("open");
    if (y) y.classList.remove("open");
    if (wasOpen && restoreFocus && lastFocusBeforeModal && typeof lastFocusBeforeModal.focus === "function") {
      lastFocusBeforeModal.focus();
      lastFocusBeforeModal = null;
    }
  }

  function flushActiveNoteIfAny() {
    const notesEl = $("#chapter-notes-input");
    if (!notesEl) return;
    const route = window.SLMState.get().activeRoute;
    if (route && (window.SLM_CHAPTERS || {})[route]) {
      if (notesEl._saveTimer) {
        clearTimeout(notesEl._saveTimer);
        notesEl._saveTimer = null;
      }
      if (notesEl.value !== window.SLMState.getNote(route)) {
        window.SLMState.setNote(route, notesEl.value);
      }
    }
  }

  function navigateTo(route, opts) {
    const options = opts || {};
    flushActiveNoteIfAny();
    const validRoutes = new Set(["home", "datasets", "glossary", "summary"].concat(getAllModuleIds()));
    const target = validRoutes.has(route) ? route : "home";
    pendingGlossaryQuery = target === "glossary" && options.glossaryQuery ? String(options.glossaryQuery) : "";

    window.SLMState.setRoute(target);
    if (!options.fromHash && window.location.hash !== "#" + target) {
      try {
        history.pushState(null, "", "#" + target);
      } catch (_e) {
        window.location.hash = "#" + target;
      }
    }
    closeMobileSidebar();
    renderAll();
    if (options.scrollToSection) {
      setTimeout(function () {
        const targetSec = document.getElementById(options.scrollToSection);
        if (targetSec) targetSec.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 40);
    } else if (!options.preserveScroll) {
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      window.scrollTo(0, 0);
    }
  }

  /* ==================== SIDEBAR & TOPBAR ==================== */
  function renderChrome() {
    const stats = window.SLMState.getProgressStats();
    const state = window.SLMState.get();

    const pctEl = $("#topbar-progress-pct");
    const countEl = $("#topbar-progress-count");
    const fillEl = $("#topbar-progress-fill");
    const trackEl = $("#topbar-progress-track");
    if (pctEl) pctEl.textContent = stats.percent + "%";
    if (countEl) countEl.textContent = stats.completedChapters + " / " + stats.totalChapters + " chapters";
    if (fillEl) fillEl.style.width = stats.percent + "%";
    if (trackEl) trackEl.setAttribute("aria-valuenow", String(stats.percent));

    const themeBtn = $("#btn-theme");
    if (themeBtn) {
      themeBtn.textContent = state.theme === "dark" ? "☀ Light" : "☾ Dark";
    }

    const nav = $("#sidebar-nav");
    if (!nav) return;

    const meta = window.SLM_COURSE_META;
    const order = meta.chapterOrder || [];
    const appOrder = meta.appendixOrder || [];
    const chapters = window.SLM_CHAPTERS || {};

    let html = `
      <div class="sidebar-section-label">Overview</div>
      <button type="button" class="nav-item ${state.activeRoute === "home" ? "active" : ""}" data-nav="home">
        <span class="nav-badge">⌂</span>
        <span class="nav-body">
          <span class="nav-title">Course Home</span>
          <span class="nav-meta">Progress: ${stats.percent}% · Roadmap</span>
        </span>
      </button>
      <button type="button" class="nav-item ${state.activeRoute === "datasets" ? "active" : ""}" data-nav="datasets">
        <span class="nav-badge">DB</span>
        <span class="nav-body">
          <span class="nav-title">Datasets &amp; Open Models</span>
          <span class="nav-meta">${meta.datasetsCatalog.length} datasets · ${meta.openModelsCatalog.length} SLMs</span>
        </span>
      </button>
      <button type="button" class="nav-item ${state.activeRoute === "glossary" ? "active" : ""}" data-nav="glossary">
        <span class="nav-badge">Aa</span>
        <span class="nav-body">
          <span class="nav-title">SLM Glossary</span>
          <span class="nav-meta">${meta.glossary.length} terms</span>
        </span>
      </button>
      <button type="button" class="nav-item ${state.activeRoute === "summary" ? "active" : ""}" data-nav="summary">
        <span class="nav-badge">Σ</span>
        <span class="nav-body">
          <span class="nav-title">Course Summary &amp; Progress</span>
          <span class="nav-meta">Quiz ${stats.correctExercises}/${stats.totalExercises} · Pipeline map</span>
        </span>
      </button>
    `;

    function renderNavModule(modId) {
      const ch = chapters[modId];
      if (!ch) return "";
      const done = window.SLMState.isChapterComplete(modId);
      const chStats = window.SLMState.getChapterStats(modId);
      const isAct = state.activeRoute === modId;
      const badge = done ? "✓" : moduleShortBadge(ch);
      const bm = state.bookmarks[modId] ? " ★" : "";
      return `
        <button type="button" class="nav-item ${isAct ? "active" : ""} ${done ? "completed" : ""}" data-nav="${esc(modId)}">
          <span class="nav-badge">${esc(badge)}</span>
          <span class="nav-body">
            <span class="nav-title">${esc(ch.title)}${bm}</span>
            <span class="nav-meta">
              <span>${esc(ch.difficulty)}</span>
              <span>·</span>
              <span>Quiz ${chStats.correctEx}/${chStats.totalEx}</span>
            </span>
          </span>
        </button>
      `;
    }

    if (appOrder.length) {
      html += `<div class="sidebar-section-label" style="margin-top:0.55rem">Appendices (Prerequisites)</div>`;
      appOrder.forEach(function (appId) { html += renderNavModule(appId); });
    }

    html += `<div class="sidebar-section-label" style="margin-top:0.55rem">Contents (${order.length} Chapters)</div>`;
    order.forEach(function (chId) { html += renderNavModule(chId); });

    nav.innerHTML = html;
    $$("[data-nav]", nav).forEach(function (btn) {
      btn.addEventListener("click", function () {
        navigateTo(btn.getAttribute("data-nav"));
      });
    });
  }

  /* ==================== HOME DASHBOARD VIEW ==================== */
  function renderHome(root) {
    const meta = window.SLM_COURSE_META;
    const stats = window.SLMState.getProgressStats();
    const state = window.SLMState.get();
    const chapters = window.SLM_CHAPTERS || {};
    const order = meta.chapterOrder || [];
    const appOrder = meta.appendixOrder || [];

    const nextChapterId = order.find(function (id) {
      return !window.SLMState.isChapterComplete(id);
    }) || state.lastVisitedChapter || "ch00";
    const resumeCh = chapters[nextChapterId] || chapters["ch00"];
    const allDone = stats.totalChapters > 0 && stats.completedChapters === stats.totalChapters;

    let ctaLabel = "Start Course: Chapter 00 (Introduction)";
    if (allDone) {
      ctaLabel = "All Chapters Complete — View Summary →";
    } else if (stats.completedChapters > 0 && resumeCh) {
      ctaLabel = "Continue: " + moduleShortRef(resumeCh) + " →";
    }

    const r = 38;
    const circ = 2 * Math.PI * r;
    const offset = circ * (1 - stats.percent / 100);

    function buildModuleCard(modId) {
      const ch = chapters[modId];
      if (!ch) return "";
      const done = window.SLMState.isChapterComplete(modId);
      const st = window.SLMState.getChapterStats(modId);
      return `
        <button type="button" class="chapter-card" data-open-ch="${esc(modId)}">
          <div class="chapter-card-head">
            <span class="chapter-num-tag">${esc(moduleKickerLabel(ch))}</span>
            <span class="status-pill ${done ? "done" : ""}">${done ? "Completed ✓" : esc(ch.difficulty)}</span>
          </div>
          <div class="chapter-card-title">${esc(ch.title)}</div>
          <div class="chapter-card-sub">${esc(ch.subtitle)}</div>
          <div class="chapter-card-foot">
            <span>${esc(ch.duration)}</span>
            <span>Quiz ${st.correctEx}/${st.totalEx}</span>
          </div>
        </button>
      `;
    }

    const cardsHtml = order.map(buildModuleCard).join("");
    const appendixCardsHtml = appOrder.map(buildModuleCard).join("");

    const guideHtml = meta.colabQuickGuide.map(function (g) {
      return `
        <div class="stat-card">
          <h3 style="font-size:0.92rem;margin-bottom:0.35rem">${esc(g.step)}</h3>
          <p style="margin:0;font-size:0.84rem;color:var(--ink-muted)">${esc(g.detail)}</p>
        </div>
      `;
    }).join("");

    root.innerHTML = `
      <div class="page-container">
        <section class="hero-panel">
          <div class="hero-eyebrow" lang="en">Hands-On Course · ${order.length} Chapters${appOrder.length ? " + " + appOrder.length + " Appendices" : ""} · Google Colab</div>
          <div class="hero-grid">
            <div>
              <h1>${esc(meta.title)}</h1>
              <p style="font-size:1.06rem;font-weight:600;color:var(--accent);margin:-0.25rem 0 0.65rem">${esc(meta.subtitle)}</p>
              <p class="lead">${esc(meta.tagline)}</p>
              <div class="hero-actions">
                <button type="button" class="btn btn-primary" id="btn-hero-resume">${esc(ctaLabel)}</button>
                <button type="button" class="btn" id="btn-hero-datasets">Datasets &amp; Open Models</button>
              </div>
            </div>
            <div class="progress-ring-box" aria-label="Course progress percentage">
              <svg class="ring-svg" viewBox="0 0 92 92" aria-hidden="true">
                <circle class="ring-bg" cx="46" cy="46" r="${r}"></circle>
                <circle class="ring-fg" cx="46" cy="46" r="${r}" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"></circle>
              </svg>
              <div class="ring-label">${stats.percent}%</div>
              <div class="ring-sub">${stats.completedChapters} / ${stats.totalChapters} chapters completed</div>
            </div>
          </div>
        </section>

        <section class="stats-strip" aria-label="Progress metrics">
          <div class="stat-card">
            <div class="stat-value">${stats.completedChapters} / ${stats.totalChapters}</div>
            <div class="stat-label">Core Chapters${stats.totalAppendices ? " (+" + stats.completedAppendices + "/" + stats.totalAppendices + " Appendices)" : ""}</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${stats.correctExercises} / ${stats.totalExercises}</div>
            <div class="stat-label">Quiz Questions Solved</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${stats.checkedLabItems} / ${stats.totalLabItems}</div>
            <div class="stat-label">Colab Lab Steps Completed</div>
          </div>
        </section>

        ${appendixCardsHtml ? `
          <section style="margin-bottom:2.25rem">
            <h2>Appendices (Optional Prerequisites)</h2>
            <p style="color:var(--ink-muted);font-size:0.9rem;margin:0 0 1rem">Modern Python ML kalıpları veya PyTorch konusunda tazelenmeye ihtiyacınız varsa Chapter 01'e geçmeden önce bu iki eki tamamlayın. Zaten aşinaysanız doğrudan Chapter 00'dan devam edebilirsiniz — ekler ana içerikteki %100 ilerleme puanınızı engellemez.</p>
            <div class="roadmap-grid" style="grid-template-columns:repeat(auto-fit,minmax(300px,1fr))">${appendixCardsHtml}</div>
          </section>
        ` : ""}

        <section style="margin-bottom:2.25rem">
          <h2>Course Contents (${order.length} Chapters)</h2>
          <p style="color:var(--ink-muted);font-size:0.9rem;margin:0 0 1rem">Kendi temponuzda ilerleyebileceğiniz her bölümde sade ve pratik Türkçe anlatım, interaktif diyagram ve simülasyonlar, kopyala-yapıştır Colab lab (uygulamalı bölümlerde tek tıkla açılan <code>.ipynb</code> notebook) ve tarayıcınızda saklanan quiz alıştırmaları bulunur.</p>
          <div class="roadmap-grid">${cardsHtml}</div>
        </section>

        <section>
          <h2>Quick Start with Google Colab (4 Steps)</h2>
          <div class="roadmap-grid" style="grid-template-columns:repeat(auto-fit,minmax(210px,1fr))">${guideHtml}</div>
        </section>
      </div>
    `;

    $("#btn-hero-resume", root).addEventListener("click", function () {
      navigateTo(allDone ? "summary" : nextChapterId);
    });
    $("#btn-hero-datasets", root).addEventListener("click", function () {
      navigateTo("datasets");
    });
    $$("[data-open-ch]", root).forEach(function (card) {
      card.addEventListener("click", function () {
        navigateTo(card.getAttribute("data-open-ch"));
      });
    });
  }

  /* ==================== CHAPTER / APPENDIX VIEW ==================== */
  function renderChapter(root, chapterId) {
    const ch = (window.SLM_CHAPTERS || {})[chapterId];
    if (!ch) {
      root.innerHTML = `<div class="page-container"><h1>Chapter Not Found</h1><p>This module could not be loaded.</p></div>`;
      return;
    }

    const state = window.SLMState.get();
    const activeTab = window.SLMState.getChapterTab(chapterId);
    const done = window.SLMState.isChapterComplete(chapterId);
    const bookmarked = Boolean(state.bookmarks[chapterId]);
    const chStats = window.SLMState.getChapterStats(chapterId);
    const prevCh = ch.prevChapterId ? window.SLM_CHAPTERS[ch.prevChapterId] : null;
    const nextCh = ch.nextChapterId ? window.SLM_CHAPTERS[ch.nextChapterId] : null;

    const tagsHtml = (ch.tags || []).map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("");

    let bodyHtml = "";
    if (activeTab === "learn") {
      bodyHtml = buildLearnTabHtml(ch);
    } else if (activeTab === "lab") {
      bodyHtml = buildLabTabHtml(ch);
    } else {
      bodyHtml = buildPracticeTabHtml(ch);
    }

    const activeTabId = "tab-btn-" + activeTab;

    root.innerHTML = `
      <article class="page-container">
        <header class="chapter-header">
          <div class="chapter-kicker">
            <span class="chapter-num-tag">${esc(moduleKickerLabel(ch))}</span>
            <span>${esc(ch.duration)}</span>
            <span>·</span>
            <span>${esc(ch.difficulty)}</span>
            ${tagsHtml}
            <button type="button" class="btn btn-sm" id="btn-bookmark" aria-pressed="${bookmarked}" style="margin-left:auto">
              ${bookmarked ? "★ Bookmarked" : "☆ Bookmark"}
            </button>
          </div>
          <h1>${esc(ch.title)}</h1>
          <p class="lead">${esc(ch.subtitle)}</p>
          ${ch.bridgeFromPrev && prevCh ? `
            <div class="bridge-banner">
              <strong>From Previous (<a href="#${esc(prevCh.id)}" data-jump-ch="${esc(prevCh.id)}">${esc(moduleShortRef(prevCh))}</a>):</strong>
              ${safeInlineHtml(ch.bridgeFromPrev)}
            </div>
          ` : ""}
        </header>

        <div class="chapter-tabs" role="tablist">
          <button type="button" role="tab" id="tab-btn-learn" aria-selected="${activeTab === "learn"}" aria-controls="chapter-tab-content" class="chapter-tab-btn ${activeTab === "learn" ? "active" : ""}" data-ch-tab="learn">
            1. Lesson &amp; Concepts <span class="tab-count">${(ch.sections || []).length}</span>
          </button>
          <button type="button" role="tab" id="tab-btn-lab" aria-selected="${activeTab === "lab"}" aria-controls="chapter-tab-content" class="chapter-tab-btn ${activeTab === "lab" ? "active" : ""}" data-ch-tab="lab">
            2. Colab &amp; Tooling Lab <span class="tab-count" id="tab-count-lab">${chStats.doneLab}/${chStats.totalLab}</span>
          </button>
          <button type="button" role="tab" id="tab-btn-practice" aria-selected="${activeTab === "practice"}" aria-controls="chapter-tab-content" class="chapter-tab-btn ${activeTab === "practice" ? "active" : ""}" data-ch-tab="practice">
            3. Quiz &amp; Notes <span class="tab-count" id="tab-count-practice">${chStats.correctEx}/${chStats.totalEx}</span>
          </button>
        </div>

        <div id="chapter-tab-content" role="tabpanel" aria-labelledby="${esc(activeTabId)}">${bodyHtml}</div>

        ${ch.bridgeToNext && nextCh ? `
          <div class="bridge-banner" style="margin-top:2rem">
            <strong>Up Next (<a href="#${esc(nextCh.id)}" data-jump-ch="${esc(nextCh.id)}">${esc(moduleShortRef(nextCh))}: ${esc(nextCh.title)}</a>):</strong>
            ${safeInlineHtml(ch.bridgeToNext)}
          </div>
        ` : ""}

        <footer class="chapter-footer-nav">
          <div>
            ${prevCh ? `<button type="button" class="btn" data-jump-ch="${esc(prevCh.id)}">← ${esc(moduleShortRef(prevCh))}</button>` : `<button type="button" class="btn" data-jump-ch="home">← Home</button>`}
          </div>
          <button type="button" class="btn ${done ? "btn-success" : "btn-primary"}" id="btn-toggle-complete" aria-pressed="${done}">
            ${done ? "Completed ✓" : "Mark as Complete"}
          </button>
          <div>
            ${nextCh ? `<button type="button" class="btn btn-primary" data-jump-ch="${esc(nextCh.id)}">Next: ${esc(moduleShortRef(nextCh))} →</button>` : `<button type="button" class="btn btn-primary" data-jump-ch="summary">Course Summary →</button>`}
          </div>
        </footer>
      </article>
    `;

    bindChapterInteractions(root, ch, activeTab);
  }

  function buildLearnTabHtml(ch) {
    const objItems = (ch.objectives || []).map(function (o) {
      return "<li>" + safeInlineHtml(o) + "</li>";
    }).join("");

    const sectionsHtml = (ch.sections || []).map(function (sec, sIdx) {
      const paras = (sec.paragraphs || []).map(function (p) {
        return "<p>" + safeInlineHtml(p) + "</p>";
      }).join("");

      let bullets = "";
      if (sec.bullets && sec.bullets.length) {
        bullets = "<ul>" + sec.bullets.map(function (b) {
          return "<li><strong>" + esc(b.label) + "</strong> " + safeInlineHtml(b.text) + "</li>";
        }).join("") + "</ul>";
      }

      let table = "";
      if (sec.comparisonTable && sec.comparisonTable.headers) {
        const ths = sec.comparisonTable.headers.map(function (h) { return "<th>" + esc(h) + "</th>"; }).join("");
        const trs = (sec.comparisonTable.rows || []).map(function (r) {
          return "<tr>" + r.map(function (cell) { return "<td>" + safeInlineHtml(cell) + "</td>"; }).join("") + "</tr>";
        }).join("");
        table = `<div class="table-wrap"><table><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table></div>`;
      }

      let callout = "";
      if (sec.callout) {
        const t = ["intuition", "warning", "tooling", "tip"].includes(sec.callout.type) ? sec.callout.type : "intuition";
        callout = `<div class="callout ${t}"><div class="callout-title">${esc(sec.callout.title)}</div><p>${safeInlineHtml(sec.callout.text)}</p></div>`;
      }

      let snippet = "";
      if (sec.codeSnippet && sec.codeSnippet.code) {
        snippet = `
          <div class="code-block">
            <div class="code-header">
              <span class="code-title">${esc(sec.codeSnippet.title || sec.codeSnippet.language || "Code")}</span>
              <button type="button" class="copy-btn" data-copy-snippet="${sIdx}">Copy</button>
            </div>
            <pre><code>${esc(sec.codeSnippet.code)}</code></pre>
          </div>
        `;
      }

      let visualMount = "";
      if (sec.visualId && window.SLMInteractives && window.SLMInteractives.has(sec.visualId)) {
        visualMount = `<div data-mount-widget="${esc(sec.visualId)}"></div>`;
      }

      let widgetMount = "";
      if (sec.interactiveWidgetId && window.SLMInteractives && window.SLMInteractives.has(sec.interactiveWidgetId)) {
        widgetMount = `<div data-mount-widget="${esc(sec.interactiveWidgetId)}"></div>`;
      }

      return `
        <section class="lesson-section" id="${esc(sec.id)}">
          <h2>${esc(sec.title)}</h2>
          ${paras}
          ${bullets}
          ${table}
          ${callout}
          ${snippet}
          ${visualMount}
          ${widgetMount}
        </section>
      `;
    }).join("");

    const takeaways = (ch.keyTakeaways || []).map(function (k) {
      return "<li>" + safeInlineHtml(k) + "</li>";
    }).join("");

    const prereqBanner =
      ch.id === "ch00" || ch.id === "ch01"
        ? `
          <div class="callout tip" style="margin-bottom:1.25rem">
            <div class="callout-title">Need a Python or PyTorch Refresher?</div>
            <p>Modern Python kalıplarını (comprehension, generator, JSONL) tazelemek için <a href="#appA" data-jump-ch="appA"><strong>Appendix A: Essential Python for ML &amp; SLM</strong></a>, PyTorch bilmiyorsanız (tensor, <code>[B, T, D]</code> shape, autograd, <code>nn.Module</code>, training loop) <a href="#appB" data-jump-ch="appB"><strong>Appendix B: PyTorch Essentials for LLMs &amp; SLMs</strong></a> ekine geçip geri dönebilirsiniz.</p>
          </div>
        `
        : "";

    return `
      ${prereqBanner}
      <div class="objectives-box">
        <h3>Learning Objectives</h3>
        <ul class="objectives-list">${objItems}</ul>
      </div>
      ${ch.whyItMatters ? `
        <div class="why-box">
          <h3>${esc(ch.whyItMatters.title)}</h3>
          <p>${safeInlineHtml(ch.whyItMatters.body)}</p>
        </div>
      ` : ""}
      ${sectionsHtml}
      <div class="objectives-box" style="margin-top:1.5rem">
        <h3>Key Takeaways</h3>
        <ul class="objectives-list">${takeaways}</ul>
        <div style="margin-top:1rem;display:flex;flex-wrap:wrap;gap:0.6rem">
          <button type="button" class="btn btn-primary" data-ch-tab="lab">Next: Colab &amp; Tooling Lab →</button>
          <button type="button" class="btn" data-ch-tab="practice">Jump to Quiz</button>
        </div>
      </div>
    `;
  }

  function buildLabTabHtml(ch) {
    const lab = ch.colabLab;
    if (!lab) {
      return `<div class="colab-hero"><h2>Conceptual Introduction Module</h2></div>`;
    }

    const dsHtml = (lab.datasetsUsed || []).map(function (ds) {
      return `
        <div class="colab-meta-item">
          <span>Dataset / Source</span>
          <a href="${esc(ds.url)}" target="_blank" rel="noopener noreferrer"><strong>${esc(ds.name)}</strong> ↗</a>
          <div style="font-size:0.77rem;color:var(--ink-muted);margin-top:0.2rem">${esc(ds.role)}</div>
        </div>
      `;
    }).join("");

    const stepsHtml = (lab.setupSteps || []).map(function (s) {
      return "<li>" + safeInlineHtml(s) + "</li>";
    }).join("");

    const cellsHtml = (lab.cells || []).map(function (cell, idx) {
      return `
        <div class="colab-cell-card">
          <h3>${esc(cell.title)}</h3>
          <p>${safeInlineHtml(cell.explanation)}</p>
          <div class="code-block" style="margin:0">
            <div class="code-header">
              <span class="code-title">Colab Cell ${idx + 1} · Python</span>
              <button type="button" class="copy-btn" data-copy-cell="${idx}">Copy Cell</button>
            </div>
            <pre><code>${esc(cell.code)}</code></pre>
          </div>
        </div>
      `;
    }).join("");

    const checkHtml = (lab.checklist || []).map(function (item) {
      const checked = window.SLMState.isLabItemChecked(ch.id, item.id);
      return `
        <label class="check-row ${checked ? "checked" : ""}">
          <input type="checkbox" data-lab-check="${esc(item.id)}" ${checked ? "checked" : ""} />
          <span>${esc(item.text)}</span>
        </label>
      `;
    }).join("");

    const meta = window.SLM_COURSE_META || {};
    const colabOpenUrl = lab.notebookFile && meta.githubRepo
      ? "https://colab.research.google.com/github/" + meta.githubRepo + "/blob/" + (meta.githubBranch || "main") + "/" + lab.notebookFile
      : "https://colab.research.google.com/#create=true";
    const githubNbUrl = lab.notebookFile && meta.githubUrl
      ? meta.githubUrl + "/blob/" + (meta.githubBranch || "main") + "/" + lab.notebookFile
      : (meta.githubUrl || "");

    return `
      <div class="colab-hero">
        <h2>${esc(lab.title)}</h2>
        <p style="margin:0 0 0.85rem;color:var(--ink-secondary);font-size:0.94rem">${safeInlineHtml(lab.summary)}</p>
        <div class="colab-meta-grid">
          <div class="colab-meta-item">
            <span>Recommended GPU / Time</span>
            <strong>${esc(lab.gpuRecommendation)}</strong>
          </div>
          <div class="colab-meta-item">
            <span>Estimated Cost</span>
            <strong>${esc(lab.estimatedCost)}</strong>
          </div>
          ${dsHtml}
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:0.6rem;margin-top:1rem">
          <a href="${esc(colabOpenUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">${lab.notebookFile ? "▶ Open in Google Colab ↗" : "Open Google Colab ↗"}</a>
          ${lab.notebookFile ? `<a href="${esc(lab.notebookFile)}" download class="btn">⬇ Download .ipynb</a>` : ""}
          ${githubNbUrl ? `<a href="${esc(githubNbUrl)}" target="_blank" rel="noopener noreferrer" class="btn">View on GitHub ↗</a>` : ""}
          <button type="button" class="btn" id="btn-copy-all-cells">Copy All Cells as Script</button>
        </div>
        <div style="margin-top:1.1rem;padding-top:0.9rem;border-top:1px solid var(--border)">
          <h3 style="font-size:0.88rem">Colab Setup Steps</h3>
          <ol style="margin:0.4rem 0 0;padding-left:1.25rem;font-size:0.86rem;color:var(--ink-secondary)">${stepsHtml}</ol>
        </div>
      </div>

      ${cellsHtml}

      <div class="checklist-box">
        <h3>Lab Checklist (Saved in Browser)</h3>
        <div style="margin-top:0.5rem">${checkHtml}</div>
        <div style="margin-top:1rem">
          <button type="button" class="btn btn-primary" data-ch-tab="practice">Next: Quiz &amp; Notes →</button>
        </div>
      </div>
    `;
  }

  function buildPracticeTabHtml(ch) {
    const chStats = window.SLMState.getChapterStats(ch.id);
    const noteText = window.SLMState.getNote(ch.id);
    const letters = ["A", "B", "C", "D", "E"];

    const quizzesHtml = (ch.exercises || []).map(function (ex, idx) {
      const saved = window.SLMState.getQuizAnswer(ch.id, ex.id);
      const optsHtml = (ex.options || []).map(function (opt, oIdx) {
        let cls = "quiz-opt";
        if (saved) {
          if (oIdx === ex.correctIndex) cls += " correct";
          else if (oIdx === saved.selectedIndex && !saved.isCorrect) cls += " wrong";
        }
        return `
          <button type="button" class="${cls}" data-quiz-ex="${esc(ex.id)}" data-opt-idx="${oIdx}">
            <span class="opt-letter">${letters[oIdx] || oIdx + 1}</span>
            <span>${safeInlineHtml(opt)}</span>
          </button>
        `;
      }).join("");

      const correctLabel = letters[ex.correctIndex] || String(ex.correctIndex + 1);
      const feedbackHtml = saved ? `
        <div class="quiz-feedback ${saved.isCorrect ? "correct" : "wrong"}">
          <strong>${saved.isCorrect ? "Correct! ✓" : "Not quite — correct answer: " + correctLabel}</strong><br/>
          ${safeInlineHtml(ex.explanation)}
        </div>
      ` : "";

      const hintHtml = ex.hint ? `
        <div style="margin-top:0.65rem">
          <button type="button" class="btn btn-sm" data-toggle-hint="${esc(ex.id)}">Show Hint</button>
          <div class="hint-box" id="hint-${esc(ex.id)}" style="display:none">${safeInlineHtml(ex.hint)}</div>
        </div>
      ` : "";

      return `
        <div class="quiz-card">
          <div class="quiz-head">
            <span class="chapter-num-tag">QUESTION ${idx + 1}</span>
            <span class="tag">${esc(ex.difficulty || "Check")}</span>
          </div>
          <div class="quiz-q">${safeInlineHtml(ex.question)}</div>
          <div class="quiz-options">${optsHtml}</div>
          ${!saved ? hintHtml : ""}
          ${feedbackHtml}
        </div>
      `;
    }).join("");

    return `
      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.75rem;margin-bottom:1.15rem">
        <div>
          <h2 style="margin-bottom:0.2rem">Chapter Quiz</h2>
          <p style="margin:0;font-size:0.86rem;color:var(--ink-muted)">Score: <strong>${chStats.correctEx} / ${chStats.totalEx} correct</strong> (saved automatically in your browser).</p>
        </div>
        <button type="button" class="btn btn-sm" id="btn-reset-quiz">Reset Quiz</button>
      </div>

      ${quizzesHtml}

      <div class="notes-card">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem">
          <h3 style="margin:0">Personal Study Notes (${esc(moduleShortRef(ch))})</h3>
          <span id="note-save-status" style="font-size:0.76rem;color:var(--ink-muted)">Auto-saved</span>
        </div>
        <textarea id="chapter-notes-input" class="notes-textarea" aria-label="Chapter study notes" placeholder="Write your Colab experiment results, loss values, or custom dataset ideas here...">${esc(noteText)}</textarea>
      </div>
    `;
  }

  function bindChapterInteractions(root, ch, activeTab) {
    const bmBtn = $("#btn-bookmark", root);
    if (bmBtn) {
      bmBtn.addEventListener("click", function () {
        const now = window.SLMState.toggleBookmark(ch.id);
        bmBtn.textContent = now ? "★ Bookmarked" : "☆ Bookmark";
        bmBtn.setAttribute("aria-pressed", String(now));
        renderChrome();
        showToast(now ? "Added to bookmarks." : "Removed from bookmarks.");
      });
    }

    $$("[data-jump-ch]", root).forEach(function (el) {
      el.addEventListener("click", function (e) {
        e.preventDefault();
        navigateTo(el.getAttribute("data-jump-ch"));
      });
    });

    $$("[data-ch-tab]", root).forEach(function (btn) {
      btn.addEventListener("click", function () {
        flushActiveNoteIfAny();
        const nextTab = btn.getAttribute("data-ch-tab");
        window.SLMState.setChapterTab(ch.id, nextTab);
        renderAll();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });

    const compBtn = $("#btn-toggle-complete", root);
    if (compBtn) {
      compBtn.addEventListener("click", function () {
        const now = window.SLMState.toggleChapterComplete(ch.id);
        compBtn.className = "btn " + (now ? "btn-success" : "btn-primary");
        compBtn.textContent = now ? "Completed ✓" : "Mark as Complete";
        compBtn.setAttribute("aria-pressed", String(now));
        renderChrome();
        showToast(now ? "Marked as completed ✓" : "Completion mark removed.");
      });
    }

    if (activeTab === "learn") {
      $$("[data-mount-widget]", root).forEach(function (slot) {
        const wId = slot.getAttribute("data-mount-widget");
        window.SLMInteractives.mount(wId, slot);
      });
      $$("[data-copy-snippet]", root).forEach(function (btn) {
        const idx = Number(btn.getAttribute("data-copy-snippet"));
        const sec = (ch.sections || [])[idx];
        if (sec && sec.codeSnippet) {
          btn.addEventListener("click", function () {
            window.SLMCopyText(sec.codeSnippet.code, btn, "Code snippet copied ✓");
          });
        }
      });
    } else if (activeTab === "lab" && ch.colabLab) {
      $$("[data-copy-cell]", root).forEach(function (btn) {
        const idx = Number(btn.getAttribute("data-copy-cell"));
        const cell = (ch.colabLab.cells || [])[idx];
        if (cell) {
          btn.addEventListener("click", function () {
            window.SLMCopyText(cell.code, btn, "Copied — paste into a Colab cell ✓");
          });
        }
      });
      const copyAllBtn = $("#btn-copy-all-cells", root);
      if (copyAllBtn) {
        copyAllBtn.addEventListener("click", function () {
          const joined = (ch.colabLab.cells || []).map(function (c, i) {
            return "# ===== " + (i + 1) + ". " + c.title + " =====\n" + c.code;
          }).join("\n\n");
          window.SLMCopyText(joined, copyAllBtn, "All Colab cells copied as script ✓");
        });
      }
      $$("[data-lab-check]", root).forEach(function (cb) {
        cb.addEventListener("change", function () {
          const itemId = cb.getAttribute("data-lab-check");
          const isNow = window.SLMState.toggleLabItem(ch.id, itemId);
          const row = cb.closest(".check-row");
          if (row) row.classList.toggle("checked", isNow);
          const chStats = window.SLMState.getChapterStats(ch.id);
          const tabBadge = $("#tab-count-lab", root);
          if (tabBadge) tabBadge.textContent = chStats.doneLab + "/" + chStats.totalLab;
          renderChrome();
        });
      });
    } else if (activeTab === "practice") {
      $$("[data-quiz-ex]", root).forEach(function (btn) {
        btn.addEventListener("click", function () {
          flushActiveNoteIfAny();
          const scrollY = window.scrollY;
          const exId = btn.getAttribute("data-quiz-ex");
          const optIdx = Number(btn.getAttribute("data-opt-idx"));
          const ex = (ch.exercises || []).find(function (x) { return x.id === exId; });
          if (!ex) return;
          window.SLMState.recordQuizAnswer(ch.id, exId, optIdx, optIdx === ex.correctIndex);
          renderAll();
          window.scrollTo(0, scrollY);
          const ref = root.querySelector('[data-quiz-ex="' + exId + '"][data-opt-idx="' + optIdx + '"]');
          if (ref) ref.focus();
        });
      });

      $$("[data-toggle-hint]", root).forEach(function (btn) {
        btn.addEventListener("click", function () {
          const box = $("#hint-" + btn.getAttribute("data-toggle-hint"), root);
          if (box) {
            const visible = box.style.display !== "none";
            box.style.display = visible ? "none" : "block";
            btn.textContent = visible ? "Show Hint" : "Hide Hint";
          }
        });
      });

      const resetBtn = $("#btn-reset-quiz", root);
      if (resetBtn) {
        resetBtn.addEventListener("click", function () {
          flushActiveNoteIfAny();
          const scrollY = window.scrollY;
          window.SLMState.resetChapterQuizzes(ch.id);
          showToast("Chapter quiz answers reset.");
          renderAll();
          window.scrollTo(0, scrollY);
        });
      }

      const notesEl = $("#chapter-notes-input", root);
      const statusEl = $("#note-save-status", root);
      if (notesEl) {
        notesEl.addEventListener("input", function () {
          if (statusEl) statusEl.textContent = "Saving...";
          clearTimeout(notesEl._saveTimer);
          notesEl._saveTimer = setTimeout(function () {
            notesEl._saveTimer = null;
            window.SLMState.setNote(ch.id, notesEl.value);
            if (statusEl) statusEl.textContent = "Saved ✓";
          }, 250);
        });
        notesEl.addEventListener("blur", function () {
          flushActiveNoteIfAny();
          if (statusEl) statusEl.textContent = "Saved ✓";
        });
      }
    }
  }

  /* ==================== DATASETS & MODELS HUB ==================== */
  function renderDatasets(root) {
    const meta = window.SLM_COURSE_META;
    const dsRows = meta.datasetsCatalog.map(function (d) {
      const chLinks = d.chapters.map(function (cid) {
        return `<a href="#${esc(cid)}" data-ds-jump="${esc(cid)}">${esc(cid.toUpperCase())}</a>`;
      }).join(", ");
      return `
        <tr>
          <td>
            <a href="${esc(d.url)}" target="_blank" rel="noopener noreferrer"><strong>${esc(d.name)}</strong> ↗</a>
            <div style="font-size:0.76rem;color:var(--ink-muted)">${esc(d.size)}</div>
          </td>
          <td><span class="tag">${esc(d.language)}</span></td>
          <td>${esc(d.stage)}</td>
          <td style="font-size:0.83rem;color:var(--ink-secondary)">${esc(d.whyUse)}</td>
          <td style="white-space:nowrap">${chLinks}</td>
        </tr>
      `;
    }).join("");

    const modelRows = meta.openModelsCatalog.map(function (m) {
      return `
        <tr>
          <td><a href="${esc(m.url)}" target="_blank" rel="noopener noreferrer"><strong>${esc(m.name)}</strong> ↗</a></td>
          <td style="font-family:var(--font-mono)">${esc(m.params)}</td>
          <td style="font-family:var(--font-mono)">${esc(m.vramBf16)}</td>
          <td style="font-family:var(--font-mono)">${esc(m.vramQ4)}</td>
          <td style="font-size:0.83rem;color:var(--ink-secondary)">${esc(m.bestFor)}</td>
        </tr>
      `;
    }).join("");

    root.innerHTML = `
      <div class="page-container">
        <header class="chapter-header">
          <div class="chapter-kicker"><span class="chapter-num-tag">RESOURCE HUB</span><span>Verified Hugging Face Sources</span></div>
          <h1>Datasets &amp; Open Models</h1>
          <p class="lead">Kendi şirket veriniz olmasa bile bu kurstaki her aşamayı aşağıdaki ücretsiz Hugging Face veri setleri ve açık kaynak SLM modelleriyle Google Colab'de doğrudan çalıştırabilirsiniz.</p>
        </header>

        <section style="margin-bottom:2.2rem">
          <h2>Verified Training &amp; Evaluation Datasets</h2>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Dataset</th><th>Language</th><th>Stage</th><th>Why We Picked It</th><th>Chapters</th></tr></thead>
              <tbody>${dsRows}</tbody>
            </table>
          </div>
        </section>

        <section style="margin-bottom:2rem">
          <h2>Open-Source Reference SLM Models</h2>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Model</th><th>Params</th><th>BF16</th><th>Q4_K_M</th><th>Best For</th></tr></thead>
              <tbody>${modelRows}</tbody>
            </table>
          </div>
        </section>

        <div class="callout tip">
          <div class="callout-title">When Should You Plug In Private Company Data (PDF, DOCX, Transcripts)?</div>
          <p>Önce buradaki açık veri setleriyle Colab lab'larını 10–15 dakikada çalıştırıp tüm pipeline'ın sorunsuz aktığını görün. Ardından Chapter 02 (Data Curation) ve Chapter 06 (RAG &amp; RAFT) içindeki PDF/klasör okuyucu cell'lerine kendi şirket klasörünüzü göstermeniz yeterlidir.</p>
        </div>
      </div>
    `;

    $$("[data-ds-jump]", root).forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        navigateTo(a.getAttribute("data-ds-jump"));
      });
    });
  }

  /* ==================== GLOSSARY VIEW ==================== */
  function renderGlossary(root) {
    const items = window.SLM_COURSE_META.glossary || [];

    function drawList(filter) {
      const q = trLower((filter || "").trim());
      const filtered = items.filter(function (g) {
        return !q || trLower(g.term).includes(q) || trLower(g.definition).includes(q);
      });
      const listEl = $("#glossary-list", root);
      if (!listEl) return;
      if (!filtered.length) {
        listEl.innerHTML = `<p style="color:var(--ink-muted)">No matching terms found.</p>`;
        return;
      }
      listEl.innerHTML = filtered.map(function (g) {
        const ch = (window.SLM_CHAPTERS || {})[g.chapter];
        const btnLabel = ch ? moduleShortRef(ch) : g.chapter.toUpperCase();
        return `
          <div class="stat-card" style="margin-bottom:0.75rem">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;margin-bottom:0.35rem">
              <strong style="font-size:0.98rem">${esc(g.term)}</strong>
              <button type="button" class="btn btn-sm" data-gloss-ch="${esc(g.chapter)}">${esc(btnLabel)} →</button>
            </div>
            <p style="margin:0;font-size:0.89rem;color:var(--ink-secondary)">${esc(g.definition)}</p>
          </div>
        `;
      }).join("");
      $$("[data-gloss-ch]", listEl).forEach(function (b) {
        b.addEventListener("click", function () { navigateTo(b.getAttribute("data-gloss-ch")); });
      });
    }

    root.innerHTML = `
      <div class="page-container">
        <header class="chapter-header">
          <div class="chapter-kicker"><span class="chapter-num-tag">GLOSSARY</span><span>English Technical Terms · Concise Turkish Explanations</span></div>
          <h1>SLM Glossary</h1>
          <p class="lead">Kurs boyunca geçen SLM, Python, PyTorch ve LLM terimlerinin 1–2 cümlelik kısa, pratik Türkçe açıklamaları.</p>
        </header>
        <input type="search" id="glossary-filter" class="search-input" aria-label="Search glossary terms" placeholder="Filter terms (e.g. PyTorch, LoRA, RAFT, GQA, KV Cache, GGUF)..." />
        <div id="glossary-list"></div>
      </div>
    `;

    const filterInput = $("#glossary-filter", root);
    if (pendingGlossaryQuery) {
      filterInput.value = pendingGlossaryQuery;
      drawList(pendingGlossaryQuery);
      pendingGlossaryQuery = "";
    } else {
      drawList("");
    }
    filterInput.addEventListener("input", function (e) {
      drawList(e.target.value);
    });
  }

  /* ==================== COURSE SUMMARY & GRADUATION VIEW ==================== */
  function renderSummary(root) {
    const meta = window.SLM_COURSE_META;
    const stats = window.SLMState.getProgressStats();
    const state = window.SLMState.get();
    const chapters = window.SLM_CHAPTERS || {};
    const allIds = (meta.chapterOrder || []).concat(meta.appendixOrder || []);

    const r = 38;
    const circ = 2 * Math.PI * r;
    const offset = circ * (1 - stats.percent / 100);
    const quizPct = stats.totalExercises ? Math.round((stats.correctExercises / stats.totalExercises) * 100) : 0;
    const labPct = stats.totalLabItems ? Math.round((stats.checkedLabItems / stats.totalLabItems) * 100) : 0;

    const savedNotes = allIds
      .map(function (id) {
        const text = (state.notes && state.notes[id]) ? state.notes[id].trim() : "";
        return text ? { id: id, ch: chapters[id], text: text } : null;
      })
      .filter(Boolean);

    const statusRows = allIds.map(function (modId) {
      const ch = chapters[modId];
      if (!ch) return "";
      const done = window.SLMState.isChapterComplete(modId);
      const st = window.SLMState.getChapterStats(modId);
      const hasNote = Boolean(state.notes && state.notes[modId] && state.notes[modId].trim());
      return `
        <tr>
          <td style="white-space:nowrap;font-family:var(--font-mono);font-weight:700">${esc(moduleShortRef(ch))}</td>
          <td>
            <strong>${esc(ch.title)}</strong>
            ${hasNote ? ' <span class="tag">Notes</span>' : ""}
          </td>
          <td><span class="status-pill ${done ? "done" : ""}">${done ? "Completed ✓" : "In Progress"}</span></td>
          <td style="font-family:var(--font-mono);white-space:nowrap">${st.correctEx} / ${st.totalEx}</td>
          <td style="font-family:var(--font-mono);white-space:nowrap">${st.doneLab} / ${st.totalLab}</td>
          <td style="white-space:nowrap"><button type="button" class="btn btn-sm" data-sum-jump="${esc(modId)}">Open →</button></td>
        </tr>
      `;
    }).join("");

    const pipelineRows = [
      ["Chapter 01", "Modern SLM Architecture", "RMSNorm, RoPE, GQA, SwiGLU, QK-Norm blokları", "ch01"],
      ["Chapter 02", "Data Curation & BPE Tokenizer", "Temiz Türkçe/İngilizce corpus + <code>slm_bpe_tokenizer.json</code>", "ch02"],
      ["Chapter 03", "Pretraining & CPT", "Sıfırdan mini base model (<code>./my-slm-base</code>) + CPT Replay", "ch03"],
      ["Chapter 04", "SFT, LoRA & QLoRA", "Instruction-tuned asistan (<code>./my-slm-sft</code>)", "ch04"],
      ["Chapter 05", "Preference Alignment (DPO / GRPO)", "Guardrail & refusal hizalanmış model (<code>./my-slm-aligned</code>)", "ch05"],
      ["Chapter 06", "Hybrid RAG, RAFT & Eval Harness", "Oracle + Distractor eğitimli <code>./my-slm-raft-merged</code> + Eval raporu", "ch06"],
      ["Chapter 07", "Inference Engineering", "TTFT / TPOT benchmark, KV Cache, Speculative Decoding, Quantization", "ch07"],
      ["Chapter 08", "Deployment (4 Targets)", "<code>GGUF Q4_K_M</code>, Ollama, Offline Mobile, vLLM / Modal API & Model Card", "ch08"]
    ].map(function (row) {
      return `
        <tr>
          <td style="white-space:nowrap;font-family:var(--font-mono);font-weight:700"><a href="#${row[3]}" data-sum-jump="${row[3]}">${row[0]}</a></td>
          <td><strong>${row[1]}</strong></td>
          <td>${row[2]}</td>
        </tr>
      `;
    }).join("");

    const notesHtml = savedNotes.length
      ? savedNotes.map(function (n) {
          return `
            <div class="stat-card" style="margin-bottom:0.75rem">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;margin-bottom:0.35rem">
                <strong>${esc(moduleShortRef(n.ch))}: ${esc(n.ch.title)}</strong>
                <button type="button" class="btn btn-sm" data-sum-jump="${esc(n.id)}">Edit →</button>
              </div>
              <p style="margin:0;font-size:0.87rem;white-space:pre-wrap;color:var(--ink-secondary)">${esc(n.text)}</p>
            </div>
          `;
        }).join("")
      : `<p style="color:var(--ink-muted);font-size:0.88rem">Henüz bölüm çalışma notu eklemediniz. Her bölümün <strong>3. Quiz &amp; Notes</strong> sekmesinden Colab deney sonuçlarınızı not alabilirsiniz.</p>`;

    const allCoreDone = stats.totalChapters > 0 && stats.completedChapters === stats.totalChapters;

    root.innerHTML = `
      <div class="page-container">
        <section class="hero-panel">
          <div class="hero-eyebrow" lang="en">Course Summary &amp; Progress Report · ${esc(meta.title)}</div>
          <div class="hero-grid">
            <div>
              <h1>${allCoreDone ? "Course Complete — All Core Chapters Finished!" : "Course Summary &amp; Progress"}</h1>
              <p class="lead">${allCoreDone
                ? "Chapter 00'dan Chapter 08'e kadar modern bir SLM'in mimari, veri, pre-train, fine-tune, alignment, RAG/RAFT, inference ve devreye alma hattını uçtan uca tamamladınız."
                : "Tüm ana bölümler ve ön koşul eklerindeki ilerlemenizi, quiz skorlarınızı, Colab lab adımlarınızı ve uçtan uca ürettiğiniz SLM pipeline özetini tek ekranda görebilirsiniz."}</p>
              <div class="hero-actions">
                <button type="button" class="btn btn-primary" id="btn-summary-sync">☁ Backup / Cloud Sync</button>
                <button type="button" class="btn" data-sum-jump="home">← Back to Home</button>
                <button type="button" class="btn" data-sum-jump="datasets">Datasets &amp; Open Models</button>
              </div>
            </div>
            <div class="progress-ring-box" aria-label="Overall completion percentage">
              <svg class="ring-svg" viewBox="0 0 92 92" aria-hidden="true">
                <circle class="ring-bg" cx="46" cy="46" r="${r}"></circle>
                <circle class="ring-fg" cx="46" cy="46" r="${r}" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"></circle>
              </svg>
              <div class="ring-label">${stats.percent}%</div>
              <div class="ring-sub">${stats.completedChapters} / ${stats.totalChapters} core chapters</div>
            </div>
          </div>
        </section>

        <section class="stats-strip" aria-label="Summary metrics">
          <div class="stat-card">
            <div class="stat-value">${stats.completedChapters} / ${stats.totalChapters}</div>
            <div class="stat-label">Core Chapters (+${stats.completedAppendices}/${stats.totalAppendices} Appendices)</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${stats.correctExercises} / ${stats.totalExercises} (${quizPct}%)</div>
            <div class="stat-label">Quiz Score</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${stats.checkedLabItems} / ${stats.totalLabItems} (${labPct}%)</div>
            <div class="stat-label">Colab Lab Steps</div>
          </div>
        </section>

        <section style="margin-bottom:2.2rem">
          <h2>Module-by-Module Progress</h2>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Module</th><th>Title</th><th>Status</th><th>Quiz</th><th>Colab Lab</th><th>Action</th></tr></thead>
              <tbody>${statusRows}</tbody>
            </table>
          </div>
        </section>

        <section style="margin-bottom:2.2rem">
          <h2>End-to-End SLM Pipeline Map (Ch01 → Ch08)</h2>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Chapter</th><th>Stage</th><th>Artifact / Output</th></tr></thead>
              <tbody>${pipelineRows}</tbody>
            </table>
          </div>
        </section>

        <section style="margin-bottom:1.5rem">
          <h2>Personal Study Notes (${savedNotes.length})</h2>
          ${notesHtml}
        </section>
      </div>
    `;

    const syncBtn = $("#btn-summary-sync", root);
    if (syncBtn) syncBtn.addEventListener("click", openSyncModal);
    $$("[data-sum-jump]", root).forEach(function (el) {
      el.addEventListener("click", function (e) {
        e.preventDefault();
        navigateTo(el.getAttribute("data-sum-jump"));
      });
    });
  }

  /* ==================== SEARCH MODAL (Cmd/Ctrl + K) ==================== */
  function openSearchModal() {
    const alreadyOpen = getOpenModal();
    if (!alreadyOpen) lastFocusBeforeModal = document.activeElement;
    closeModals({ skipFocusRestore: true });
    const modal = $("#search-modal");
    const inp = $("#global-search-input");
    modal.classList.add("open");
    inp.value = "";
    renderSearchResults("");
    setTimeout(function () { inp.focus(); }, 30);
  }

  function truncateClean(str, maxLen) {
    const s = String(str || "").trim();
    if (s.length <= maxLen) return s;
    const cut = s.slice(0, maxLen);
    const sp = cut.lastIndexOf(" ");
    return (sp > maxLen * 0.6 ? cut.slice(0, sp) : cut) + "…";
  }

  function renderSearchResults(query) {
    const box = $("#global-search-results");
    const q = trLower((query || "").trim());
    const results = [];
    const allIds = getAllModuleIds();
    const chapters = window.SLM_CHAPTERS || {};

    allIds.forEach(function (modId) {
      const ch = chapters[modId];
      if (!ch) return;
      const prefix = moduleShortRef(ch);
      const hay = trLower(ch.title + " " + ch.subtitle + " " + (ch.tags || []).join(" "));
      if (!q || hay.includes(q)) {
        results.push({ type: prefix, title: ch.title, sub: ch.subtitle, route: modId, secId: "", glossQuery: "" });
      }
      if (q) {
        (ch.sections || []).forEach(function (sec) {
          const bulletText = (sec.bullets || []).map(function (b) { return (b.label || "") + " " + (b.text || ""); }).join(" ");
          const calloutText = sec.callout ? (sec.callout.title || "") + " " + (sec.callout.text || "") : "";
          const sHay = trLower(sec.title + " " + stripTags((sec.paragraphs || []).join(" ") + " " + bulletText + " " + calloutText));
          if (sHay.includes(q)) {
            results.push({ type: prefix + " · Section", title: sec.title, sub: ch.title, route: modId, secId: sec.id || "", glossQuery: "" });
          }
        });
      }
    });

    if (q) {
      (window.SLM_COURSE_META.glossary || []).forEach(function (g) {
        if (trLower(g.term + " " + g.definition).includes(q)) {
          results.push({ type: "Glossary", title: g.term, sub: truncateClean(g.definition, 110), route: "glossary", secId: "", glossQuery: g.term });
        }
      });
      (window.SLM_COURSE_META.datasetsCatalog || []).forEach(function (d) {
        if (trLower(d.name + " " + d.stage + " " + d.whyUse).includes(q)) {
          results.push({ type: "Dataset", title: d.name, sub: truncateClean(d.whyUse, 110), route: "datasets", secId: "", glossQuery: "" });
        }
      });
      (window.SLM_COURSE_META.openModelsCatalog || []).forEach(function (m) {
        if (trLower(m.name + " " + m.bestFor).includes(q)) {
          results.push({ type: "Open Model", title: m.name, sub: truncateClean(m.bestFor, 110), route: "datasets", secId: "", glossQuery: "" });
        }
      });
    }

    if (!results.length) {
      box.innerHTML = `<p style="font-size:0.86rem;color:var(--ink-muted);margin:0.5rem 0">No results found.</p>`;
      return;
    }

    box.innerHTML = results.slice(0, 18).map(function (r) {
      return `
        <button type="button" class="search-result-item" data-sr-route="${esc(r.route)}" data-sr-sec="${esc(r.secId)}" data-sr-gloss="${esc(r.glossQuery)}">
          <div style="font-size:0.71rem;font-family:var(--font-mono);color:var(--accent);font-weight:700">${esc(r.type)}</div>
          <div style="font-weight:700;font-size:0.9rem">${esc(r.title)}</div>
          <div style="font-size:0.8rem;color:var(--ink-muted)">${esc(r.sub)}</div>
        </button>
      `;
    }).join("");

    $$("[data-sr-route]", box).forEach(function (b) {
      b.addEventListener("click", function () {
        const route = b.getAttribute("data-sr-route");
        const secId = b.getAttribute("data-sr-sec");
        const glossQuery = b.getAttribute("data-sr-gloss");
        closeModals({ skipFocusRestore: true });
        if (secId && (window.SLM_CHAPTERS || {})[route]) {
          window.SLMState.setChapterTab(route, "learn");
          navigateTo(route, { scrollToSection: secId });
        } else if (route === "glossary" && glossQuery) {
          navigateTo("glossary", { glossaryQuery: glossQuery });
        } else {
          navigateTo(route);
        }
      });
    });
  }

  /* ==================== PERSISTENCE & SYNC MODAL ==================== */
  function openSyncModal() {
    const alreadyOpen = getOpenModal();
    if (!alreadyOpen) lastFocusBeforeModal = document.activeElement;
    closeModals({ skipFocusRestore: true });
    const modal = $("#sync-modal");
    const st = window.SLMState.get();
    const bytes = window.SLMState.storageBytes();
    const stats = window.SLMState.getProgressStats();

    const noteCount = Object.keys(st.notes || {}).filter(function (k) {
      return typeof st.notes[k] === "string" && st.notes[k].trim();
    }).length;

    $("#sync-stats-text").textContent =
      stats.completedChapters + "/" + stats.totalChapters + " chapters, " +
      stats.correctExercises + " quiz solved, " +
      noteCount + " notes (" +
      (bytes / 1024).toFixed(1) + " KB localStorage).";
    const cs = st.cloudSync || {};
    $("#cloud-profile-input").value = cs.profileName || "Learner";
    $("#cloud-record-input").value = cs.recordId || "";
    $("#cloud-autosync-cb").checked = Boolean(cs.autoSync);
    $("#cloud-sync-status").textContent = cs.lastSyncedAt
      ? "Last Cloud Sync: " + new Date(cs.lastSyncedAt).toLocaleString("en-US")
      : (cs.recordId ? "Linked Sync Code: " + cs.recordId : "No Cloud Sync record created yet.");
    modal.classList.add("open");
    setTimeout(function () { $("#btn-export-json").focus(); }, 30);
  }

  function trapFocusInModal(e, modal) {
    const focusables = $$('button:not([disabled]), [href], input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])', modal)
      .filter(function (el) { return el.offsetParent !== null; });
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  /* ==================== MAIN RENDER LOOP ==================== */
  function renderAll() {
    renderChrome();
    const root = $("#main-view");
    const route = window.SLMState.get().activeRoute;
    if (route === "home") {
      renderHome(root);
    } else if (route === "datasets") {
      renderDatasets(root);
    } else if (route === "glossary") {
      renderGlossary(root);
    } else if (route === "summary") {
      renderSummary(root);
    } else {
      renderChapter(root, route);
    }
  }

  function syncFromLocationHash() {
    const next = (window.location.hash || "").replace(/^#/, "") || "home";
    if (next !== window.SLMState.get().activeRoute) {
      navigateTo(next, { fromHash: true });
    }
  }

  function init() {
    const kbdEl = $("#search-shortcut-kbd");
    if (kbdEl) {
      const isMac = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || "");
      kbdEl.textContent = isMac ? "⌘K" : "Ctrl+K";
    }

    const hashRoute = (window.location.hash || "").replace(/^#/, "");
    if (hashRoute) {
      const valid = new Set(["home", "datasets", "glossary", "summary"].concat(getAllModuleIds()));
      if (valid.has(hashRoute)) {
        window.SLMState.setRoute(hashRoute);
      }
    }

    $("#btn-mobile-menu").addEventListener("click", function () {
      const isOpen = !$("#sidebar").classList.contains("open");
      setMobileSidebarOpen(isOpen);
    });
    $("#sidebar-overlay").addEventListener("click", closeMobileSidebar);

    $("#btn-brand-home").addEventListener("click", function () { navigateTo("home"); });

    $("#btn-theme").addEventListener("click", function () {
      const cur = window.SLMState.get().theme;
      window.SLMState.setTheme(cur === "dark" ? "light" : "dark");
      renderChrome();
    });

    $("#btn-search").addEventListener("click", openSearchModal);
    $("#close-search-modal").addEventListener("click", function () { closeModals(); });
    $("#search-modal").addEventListener("click", function (e) {
      if (e.target === e.currentTarget) closeModals();
    });
    $("#global-search-input").addEventListener("input", function (e) {
      renderSearchResults(e.target.value);
    });

    $("#btn-sync").addEventListener("click", openSyncModal);
    $("#close-sync-modal").addEventListener("click", function () { closeModals(); });
    $("#sync-modal").addEventListener("click", function (e) {
      if (e.target === e.currentTarget) closeModals();
    });

    $("#btn-export-json").addEventListener("click", function () {
      flushActiveNoteIfAny();
      const blob = new Blob([window.SLMState.exportJSON()], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "building-slms-from-scratch-progress.json";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      showToast("JSON Backup downloaded ✓");
    });

    $("#btn-import-trigger").addEventListener("click", function () {
      $("#input-import-json").click();
    });

    $("#input-import-json").addEventListener("change", function (e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function () {
        try {
          window.SLMState.importJSON(String(reader.result));
          showToast("JSON Backup restored ✓");
          closeModals();
          renderAll();
        } catch (err) {
          showToast("Error: " + err.message);
        }
      };
      reader.readAsText(file);
      e.target.value = "";
    });

    $("#btn-cloud-push").addEventListener("click", async function () {
      flushActiveNoteIfAny();
      const btn = $("#btn-cloud-push");
      const statusEl = $("#cloud-sync-status");
      const pname = $("#cloud-profile-input").value;
      const autoCb = $("#cloud-autosync-cb").checked;
      window.SLMState.setCloudSettings(pname, autoCb);
      btn.disabled = true;
      btn.textContent = "Saving...";
      statusEl.textContent = "Connecting to here.now Site Data...";
      try {
        const res = await window.SLMState.syncToHereNow(pname);
        $("#cloud-record-input").value = res.recordId;
        statusEl.textContent =
          (res.action === "created" ? "New Cloud Sync record created ✓ Sync Code: " : "Cloud Sync updated ✓ Sync Code: ") +
          res.recordId;
        showToast("Saved to here.now Site Data ✓");
      } catch (err) {
        statusEl.textContent = err.message;
        showToast("Cloud Sync failed — see details in modal.");
      } finally {
        btn.disabled = false;
        btn.textContent = "☁ Save to Cloud";
      }
    });

    $("#btn-cloud-copy").addEventListener("click", function (e) {
      const code = $("#cloud-record-input").value.trim();
      if (!code) {
        showToast("Click 'Save to Cloud' first to generate a Sync Code.");
        return;
      }
      window.SLMCopyText(code, e.currentTarget, "Sync Code copied ✓");
    });

    $("#btn-cloud-pull").addEventListener("click", async function () {
      const btn = $("#btn-cloud-pull");
      const statusEl = $("#cloud-sync-status");
      const code = $("#cloud-record-input").value.trim();
      btn.disabled = true;
      btn.textContent = "Loading...";
      try {
        await window.SLMState.loadFromHereNow(code);
        showToast("Progress restored from here.now Site Data ✓");
        closeModals();
        renderAll();
      } catch (err) {
        statusEl.textContent = err.message;
        showToast("Load failed — see details in modal.");
      } finally {
        btn.disabled = false;
        btn.textContent = "⬇ Load";
      }
    });

    $("#cloud-autosync-cb").addEventListener("change", function (e) {
      window.SLMState.setCloudSettings($("#cloud-profile-input").value, e.target.checked);
      showToast(e.target.checked ? "Auto Cloud Sync enabled." : "Auto Cloud Sync disabled.");
    });

    $("#btn-reset-all").addEventListener("click", function () {
      if (window.confirm("This will erase all chapter progress, quiz scores, and notes in this browser. Continue?")) {
        window.SLMState.resetAll();
        closeModals();
        showToast("All local progress reset.");
        navigateTo("home");
      }
    });

    document.addEventListener("keydown", function (e) {
      const openModal = getOpenModal();
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openSearchModal();
      } else if (e.key === "Escape") {
        closeModals();
        closeMobileSidebar();
      } else if (e.key === "Tab" && openModal) {
        trapFocusInModal(e, openModal);
      }
    });

    window.addEventListener("hashchange", syncFromLocationHash);
    window.addEventListener("popstate", syncFromLocationHash);

    renderAll();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
