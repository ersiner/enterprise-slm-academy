/* Enterprise SLM Academy — Main SPA Controller & Learning Engine */
(function () {
  "use strict";

  const $ = function (sel, root) { return (root || document).querySelector(sel); };
  const $$ = function (sel, root) { return Array.from((root || document).querySelectorAll(sel)); };

  let lastFocusBeforeModal = null;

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

  function stripTags(str) {
    return String(str || "").replace(/<[^>]+>/g, " ");
  }

  function trLower(str) {
    return String(str || "").toLocaleLowerCase("tr-TR");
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
    const done = function () {
      if (buttonEl) {
        const orig = buttonEl.getAttribute("data-orig-label") || buttonEl.textContent;
        buttonEl.setAttribute("data-orig-label", orig);
        buttonEl.textContent = "Kopyalandı ✓";
        buttonEl.classList.add("copied");
        setTimeout(function () {
          buttonEl.textContent = orig;
          buttonEl.classList.remove("copied");
        }, 1600);
      }
      showToast(customToast || "Panoya kopyalandı ✓");
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () {
        fallbackCopy(text);
        done();
      });
    } else {
      fallbackCopy(text);
      done();
    }
  };

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (_e) {}
    document.body.removeChild(ta);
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

  function closeModals() {
    const s = $("#search-modal");
    const y = $("#sync-modal");
    const wasOpen = (s && s.classList.contains("open")) || (y && y.classList.contains("open"));
    if (s) s.classList.remove("open");
    if (y) y.classList.remove("open");
    if (wasOpen && lastFocusBeforeModal && typeof lastFocusBeforeModal.focus === "function") {
      lastFocusBeforeModal.focus();
      lastFocusBeforeModal = null;
    }
  }

  function navigateTo(route, opts) {
    const options = opts || {};
    const validRoutes = new Set(["home", "datasets", "glossary"].concat(window.SLM_COURSE_META.chapterOrder));
    const target = validRoutes.has(route) ? route : "home";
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
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }

  /* ==================== SIDEBAR & TOPBAR ==================== */
  function renderChrome() {
    const stats = window.SLMState.getProgressStats();
    const state = window.SLMState.get();

    const pctEl = $("#topbar-progress-pct");
    const countEl = $("#topbar-progress-count");
    const fillEl = $("#topbar-progress-fill");
    if (pctEl) pctEl.textContent = "%" + stats.percent;
    if (countEl) countEl.textContent = stats.completedChapters + " / " + stats.totalChapters + " bölüm";
    if (fillEl) fillEl.style.width = stats.percent + "%";

    const themeBtn = $("#btn-theme");
    if (themeBtn) {
      themeBtn.textContent = state.theme === "dark" ? "☀ Aydınlık" : "☾ Koyu";
    }

    const nav = $("#sidebar-nav");
    if (!nav) return;

    const order = window.SLM_COURSE_META.chapterOrder;
    const chapters = window.SLM_CHAPTERS || {};

    let html = `
      <div class="sidebar-section-label">Genel Bakış</div>
      <button type="button" class="nav-item ${state.activeRoute === "home" ? "active" : ""}" data-nav="home">
        <span class="nav-badge">⌂</span>
        <span class="nav-body">
          <span class="nav-title">Kurs Ana Sayfası</span>
          <span class="nav-meta">İlerleme: %${stats.percent} · Yol Haritası</span>
        </span>
      </button>
      <button type="button" class="nav-item ${state.activeRoute === "datasets" ? "active" : ""}" data-nav="datasets">
        <span class="nav-badge">DB</span>
        <span class="nav-body">
          <span class="nav-title">Veri Setleri &amp; Açık Modeller</span>
          <span class="nav-meta">${window.SLM_COURSE_META.datasetsCatalog.length} veri seti · ${window.SLM_COURSE_META.openModelsCatalog.length} SLM</span>
        </span>
      </button>
      <button type="button" class="nav-item ${state.activeRoute === "glossary" ? "active" : ""}" data-nav="glossary">
        <span class="nav-badge">Aa</span>
        <span class="nav-body">
          <span class="nav-title">Sezgisel Terimler Sözlüğü</span>
          <span class="nav-meta">${window.SLM_COURSE_META.glossary.length} temel kavram</span>
        </span>
      </button>
      <div class="sidebar-section-label" style="margin-top:0.5rem">Müfredat (9 Bölüm)</div>
    `;

    order.forEach(function (chId) {
      const ch = chapters[chId];
      if (!ch) return;
      const done = window.SLMState.isChapterComplete(chId);
      const chStats = window.SLMState.getChapterStats(chId);
      const isAct = state.activeRoute === chId;
      const badge = done ? "✓" : String(ch.number).padStart(2, "0");
      const bm = state.bookmarks[chId] ? " ★" : "";
      html += `
        <button type="button" class="nav-item ${isAct ? "active" : ""} ${done ? "completed" : ""}" data-nav="${esc(chId)}">
          <span class="nav-badge">${badge}</span>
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
    });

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

    const nextChapterId = meta.chapterOrder.find(function (id) {
      return !window.SLMState.isChapterComplete(id);
    }) || state.lastVisitedChapter || "ch00";
    const resumeCh = chapters[nextChapterId] || chapters["ch00"];
    const allDone = stats.totalChapters > 0 && stats.completedChapters === stats.totalChapters;

    let ctaLabel = "Kursa Başla: Bölüm 00 (Giriş)";
    if (allDone) {
      ctaLabel = "Tüm Bölümler Tamamlandı — Bölüm 08'i İncele";
    } else if (stats.completedChapters > 0 && resumeCh) {
      ctaLabel = "Devam Et: Bölüm " + String(resumeCh.number).padStart(2, "0") + " →";
    }

    const r = 38;
    const circ = 2 * Math.PI * r;
    const offset = circ * (1 - stats.percent / 100);

    let cardsHtml = "";
    meta.chapterOrder.forEach(function (chId) {
      const ch = chapters[chId];
      if (!ch) return;
      const done = window.SLMState.isChapterComplete(chId);
      const st = window.SLMState.getChapterStats(chId);
      cardsHtml += `
        <button type="button" class="chapter-card" data-open-ch="${esc(chId)}">
          <div class="chapter-card-head">
            <span class="chapter-num-tag">BÖLÜM ${String(ch.number).padStart(2, "0")}</span>
            <span class="status-pill ${done ? "done" : ""}">${done ? "Tamamlandı ✓" : esc(ch.difficulty)}</span>
          </div>
          <div class="chapter-card-title">${esc(ch.title)}</div>
          <div class="chapter-card-sub">${esc(ch.subtitle)}</div>
          <div class="chapter-card-foot">
            <span>${esc(ch.duration)}</span>
            <span>Quiz ${st.correctEx}/${st.totalEx}</span>
          </div>
        </button>
      `;
    });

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
          <div class="hero-eyebrow">Kendi Hızında Uygulamalı Eğitim · 9 Bölüm · Google Colab</div>
          <div class="hero-grid">
            <div>
              <h1>${esc(meta.subtitle)}</h1>
              <p class="lead">${esc(meta.tagline)}</p>
              <div class="hero-actions">
                <button type="button" class="btn btn-primary" id="btn-hero-resume">${esc(ctaLabel)}</button>
                <button type="button" class="btn" id="btn-hero-datasets">Veri Setleri &amp; Colab Rehberi</button>
              </div>
            </div>
            <div class="progress-ring-box" aria-label="Kurs ilerleme yüzdesi">
              <svg class="ring-svg" viewBox="0 0 92 92">
                <circle class="ring-bg" cx="46" cy="46" r="${r}"></circle>
                <circle class="ring-fg" cx="46" cy="46" r="${r}" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"></circle>
              </svg>
              <div class="ring-label">%${stats.percent}</div>
              <div class="ring-sub">${stats.completedChapters} / ${stats.totalChapters} bölüm tamamlandı</div>
            </div>
          </div>
        </section>

        <section class="stats-strip" aria-label="İlerleme istatistikleri">
          <div class="stat-card">
            <div class="stat-value">${stats.completedChapters} / ${stats.totalChapters}</div>
            <div class="stat-label">Tamamlanan Bölüm</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${stats.correctExercises} / ${stats.totalExercises}</div>
            <div class="stat-label">Doğru Yanıtlanan Alıştırma</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${stats.checkedLabItems} / ${stats.totalLabItems}</div>
            <div class="stat-label">Tamamlanan Colab Lab Adımı</div>
          </div>
        </section>

        <section style="margin-bottom:2.25rem">
          <h2>Eğitim Müfredatı</h2>
          <p style="color:var(--ink-muted);font-size:0.9rem;margin:0 0 1rem">Her bölümde sezgisel anlatım, etkileşimli araç, kopyala-yapıştır Colab labı (8 pratik bölümde indirilebilir <code>.ipynb</code> defteri) ve tarayıcınızda saklanan alıştırmalar bulunur.</p>
          <div class="roadmap-grid">${cardsHtml}</div>
        </section>

        <section>
          <h2>Google Colab ile 4 Adımda Başlangıç</h2>
          <div class="roadmap-grid" style="grid-template-columns:repeat(auto-fit,minmax(210px,1fr))">${guideHtml}</div>
        </section>
      </div>
    `;

    $("#btn-hero-resume", root).addEventListener("click", function () {
      navigateTo(allDone ? "ch08" : nextChapterId);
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

  /* ==================== CHAPTER VIEW ==================== */
  function renderChapter(root, chapterId) {
    const ch = (window.SLM_CHAPTERS || {})[chapterId];
    if (!ch) {
      root.innerHTML = `<div class="page-container"><h1>Bölüm bulunamadı</h1><p>Bu bölüm henüz yüklenmedi.</p></div>`;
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

    root.innerHTML = `
      <article class="page-container">
        <header class="chapter-header">
          <div class="chapter-kicker">
            <span class="chapter-num-tag">BÖLÜM ${String(ch.number).padStart(2, "0")}</span>
            <span>${esc(ch.duration)}</span>
            <span>·</span>
            <span>${esc(ch.difficulty)}</span>
            ${tagsHtml}
            <button type="button" class="btn btn-sm" id="btn-bookmark" style="margin-left:auto">
              ${bookmarked ? "★ Kayıtlı" : "☆ Yer İmi"}
            </button>
          </div>
          <h1>${esc(ch.title)}</h1>
          <p class="lead">${esc(ch.subtitle)}</p>
          ${ch.bridgeFromPrev && prevCh ? `
            <div class="bridge-banner">
              <strong>Önceki Bölümden Bağlantı (<a href="#${esc(prevCh.id)}" data-jump-ch="${esc(prevCh.id)}">Bölüm ${String(prevCh.number).padStart(2, "0")}</a>):</strong>
              ${safeInlineHtml(ch.bridgeFromPrev)}
            </div>
          ` : ""}
        </header>

        <div class="chapter-tabs" role="tablist">
          <button type="button" role="tab" aria-selected="${activeTab === "learn"}" aria-controls="chapter-tab-content" class="chapter-tab-btn ${activeTab === "learn" ? "active" : ""}" data-ch-tab="learn">
            1. Ders &amp; Sezgi <span class="tab-count">${(ch.sections || []).length}</span>
          </button>
          <button type="button" role="tab" aria-selected="${activeTab === "lab"}" aria-controls="chapter-tab-content" class="chapter-tab-btn ${activeTab === "lab" ? "active" : ""}" data-ch-tab="lab">
            2. Colab &amp; Tooling Labı <span class="tab-count" id="tab-count-lab">${chStats.doneLab}/${chStats.totalLab}</span>
          </button>
          <button type="button" role="tab" aria-selected="${activeTab === "practice"}" aria-controls="chapter-tab-content" class="chapter-tab-btn ${activeTab === "practice" ? "active" : ""}" data-ch-tab="practice">
            3. Alıştırmalar &amp; Notlar <span class="tab-count" id="tab-count-practice">${chStats.correctEx}/${chStats.totalEx}</span>
          </button>
        </div>

        <div id="chapter-tab-content" role="tabpanel">${bodyHtml}</div>

        ${ch.bridgeToNext && nextCh ? `
          <div class="bridge-banner" style="margin-top:2rem">
            <strong>Sonraki Bölüme Köprü (<a href="#${esc(nextCh.id)}" data-jump-ch="${esc(nextCh.id)}">Bölüm ${String(nextCh.number).padStart(2, "0")}: ${esc(nextCh.title)}</a>):</strong>
            ${safeInlineHtml(ch.bridgeToNext)}
          </div>
        ` : ""}

        <footer class="chapter-footer-nav">
          <div>
            ${prevCh ? `<button type="button" class="btn" data-jump-ch="${esc(prevCh.id)}">← Bölüm ${String(prevCh.number).padStart(2, "0")}</button>` : `<button type="button" class="btn" data-jump-ch="home">← Ana Sayfa</button>`}
          </div>
          <button type="button" class="btn ${done ? "btn-success" : "btn-primary"}" id="btn-toggle-complete">
            ${done ? "Bölüm Tamamlandı ✓" : "Bu Bölümü Tamamladım Olarak İşaretle"}
          </button>
          <div>
            ${nextCh ? `<button type="button" class="btn btn-primary" data-jump-ch="${esc(nextCh.id)}">Sonraki: Bölüm ${String(nextCh.number).padStart(2, "0")} →</button>` : `<button type="button" class="btn" data-jump-ch="home">Kurs Özeti →</button>`}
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
              <span class="code-title">${esc(sec.codeSnippet.title || sec.codeSnippet.language || "Kod")}</span>
              <button type="button" class="copy-btn" data-copy-snippet="${sIdx}">Kopyala</button>
            </div>
            <pre><code>${esc(sec.codeSnippet.code)}</code></pre>
          </div>
        `;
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
          ${widgetMount}
        </section>
      `;
    }).join("");

    const takeaways = (ch.keyTakeaways || []).map(function (k) {
      return "<li>" + safeInlineHtml(k) + "</li>";
    }).join("");

    return `
      <div class="objectives-box">
        <h3>Bu Bölümde Neler Kazanacaksınız?</h3>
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
        <h3>Bölüm Özeti — Aklınızda Kalması Gerekenler</h3>
        <ul class="objectives-list">${takeaways}</ul>
        <div style="margin-top:1rem;display:flex;flex-wrap:wrap;gap:0.6rem">
          <button type="button" class="btn btn-primary" data-ch-tab="lab">Sıradaki Adım: Colab &amp; Tooling Labı →</button>
          <button type="button" class="btn" data-ch-tab="practice">Alıştırmalara Geç</button>
        </div>
      </div>
    `;
  }

  function buildLabTabHtml(ch) {
    const lab = ch.colabLab;
    if (!lab) {
      return `<div class="colab-hero"><h2>Bu bölüm teorik giriş odaklıdır</h2></div>`;
    }

    const dsHtml = (lab.datasetsUsed || []).map(function (ds) {
      return `
        <div class="colab-meta-item">
          <span>Veri Seti / Kaynak</span>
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
              <span class="code-title">Colab Hücre ${idx + 1} · Python</span>
              <button type="button" class="copy-btn" data-copy-cell="${idx}">Hücreyi Kopyala</button>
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
            <span>Önerilen GPU / Süre</span>
            <strong>${esc(lab.gpuRecommendation)}</strong>
          </div>
          <div class="colab-meta-item">
            <span>Tahmini Maliyet</span>
            <strong>${esc(lab.estimatedCost)}</strong>
          </div>
          ${dsHtml}
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:0.6rem;margin-top:1rem">
          <a href="${esc(colabOpenUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">${lab.notebookFile ? "▶ Tek Tıkla Google Colab'de Aç ↗" : "Google Colab'i Aç ↗"}</a>
          ${lab.notebookFile ? `<a href="${esc(lab.notebookFile)}" download class="btn">⬇ Hazır .ipynb Dosyasını İndir</a>` : ""}
          ${githubNbUrl ? `<a href="${esc(githubNbUrl)}" target="_blank" rel="noopener noreferrer" class="btn">GitHub'da Gör ↗</a>` : ""}
          <button type="button" class="btn" id="btn-copy-all-cells">Tüm Hücreleri Tek Script Olarak Kopyala</button>
        </div>
        <div style="margin-top:1.1rem;padding-top:0.9rem;border-top:1px solid var(--border)">
          <h3 style="font-size:0.88rem">Colab Çalıştırma Adımları</h3>
          <ol style="margin:0.4rem 0 0;padding-left:1.25rem;font-size:0.86rem;color:var(--ink-secondary)">${stepsHtml}</ol>
        </div>
      </div>

      ${cellsHtml}

      <div class="checklist-box">
        <h3>Lab Uygulama Kontrol Listesi (Tarayıcınızda Kaydedilir)</h3>
        <div style="margin-top:0.5rem">${checkHtml}</div>
        <div style="margin-top:1rem">
          <button type="button" class="btn btn-primary" data-ch-tab="practice">Sıradaki Adım: Alıştırmalar &amp; Quiz →</button>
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

      const feedbackHtml = saved ? `
        <div class="quiz-feedback ${saved.isCorrect ? "correct" : "wrong"}">
          <strong>${saved.isCorrect ? "Doğru! ✓" : "Tam değil — doğru seçenek: " + letters[ex.correctIndex]}</strong><br/>
          ${safeInlineHtml(ex.explanation)}
        </div>
      ` : "";

      const hintHtml = ex.hint ? `
        <div style="margin-top:0.65rem">
          <button type="button" class="btn btn-sm" data-toggle-hint="${esc(ex.id)}">İpucu Göster</button>
          <div class="hint-box" id="hint-${esc(ex.id)}" style="display:none">${safeInlineHtml(ex.hint)}</div>
        </div>
      ` : "";

      return `
        <div class="quiz-card">
          <div class="quiz-head">
            <span class="chapter-num-tag">SORU ${idx + 1}</span>
            <span class="tag">${esc(ex.difficulty || "Kontrol")}</span>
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
          <h2 style="margin-bottom:0.2rem">Bölüm Alıştırmaları</h2>
          <p style="margin:0;font-size:0.86rem;color:var(--ink-muted)">Skorunuz: <strong>${chStats.correctEx} / ${chStats.totalEx} doğru</strong> (tarayıcınızda otomatik saklanır).</p>
        </div>
        <button type="button" class="btn btn-sm" id="btn-reset-quiz">Bu Bölüm Testini Sıfırla</button>
      </div>

      ${quizzesHtml}

      <div class="notes-card">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem">
          <h3 style="margin:0">Kişisel Çalışma Notlarım (Bölüm ${String(ch.number).padStart(2, "0")})</h3>
          <span id="note-save-status" style="font-size:0.76rem;color:var(--ink-muted)">Otomatik kaydedilir</span>
        </div>
        <textarea id="chapter-notes-input" class="notes-textarea" aria-label="Bölüm çalışma notları" placeholder="Colab deney sonuçlarınızı, loss değerlerinizi, kendi veri seti fikirlerinizi buraya not alabilirsiniz...">${esc(noteText)}</textarea>
      </div>
    `;
  }

  function bindChapterInteractions(root, ch, activeTab) {
    // Bookmark — update chrome + button in place so interactive widgets aren't reset!
    const bmBtn = $("#btn-bookmark", root);
    if (bmBtn) {
      bmBtn.addEventListener("click", function () {
        const now = window.SLMState.toggleBookmark(ch.id);
        bmBtn.textContent = now ? "★ Kayıtlı" : "☆ Yer İmi";
        renderChrome();
        showToast(now ? "Bölüm yer imlerine eklendi." : "Yer imi kaldırıldı.");
      });
    }

    // Chapter jump links
    $$("[data-jump-ch]", root).forEach(function (el) {
      el.addEventListener("click", function (e) {
        e.preventDefault();
        navigateTo(el.getAttribute("data-jump-ch"));
      });
    });

    // Sub-tabs
    $$("[data-ch-tab]", root).forEach(function (btn) {
      btn.addEventListener("click", function () {
        const nextTab = btn.getAttribute("data-ch-tab");
        window.SLMState.setChapterTab(ch.id, nextTab);
        renderAll();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });

    // Complete toggle — update chrome + button in place without resetting widgets!
    const compBtn = $("#btn-toggle-complete", root);
    if (compBtn) {
      compBtn.addEventListener("click", function () {
        const now = window.SLMState.toggleChapterComplete(ch.id);
        compBtn.className = "btn " + (now ? "btn-success" : "btn-primary");
        compBtn.textContent = now ? "Bölüm Tamamlandı ✓" : "Bu Bölümü Tamamladım Olarak İşaretle";
        renderChrome();
        showToast(now ? "Tebrikler! Bölüm tamamlandı olarak kaydedildi." : "Bölüm tamamlandı işareti kaldırıldı.");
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
            window.SLMCopyText(sec.codeSnippet.code, btn, "Kod örneği panoya kopyalandı ✓");
          });
        }
      });
    } else if (activeTab === "lab" && ch.colabLab) {
      $$("[data-copy-cell]", root).forEach(function (btn) {
        const idx = Number(btn.getAttribute("data-copy-cell"));
        const cell = (ch.colabLab.cells || [])[idx];
        if (cell) {
          btn.addEventListener("click", function () {
            window.SLMCopyText(cell.code, btn, "Panoya kopyalandı — Colab hücresine yapıştırabilirsiniz.");
          });
        }
      });
      const copyAllBtn = $("#btn-copy-all-cells", root);
      if (copyAllBtn) {
        copyAllBtn.addEventListener("click", function () {
          const joined = (ch.colabLab.cells || []).map(function (c, i) {
            return "# ===== " + (i + 1) + ". " + c.title + " =====\n" + c.code;
          }).join("\n\n");
          window.SLMCopyText(joined, copyAllBtn, "Tüm Colab hücreleri tek script olarak kopyalandı ✓");
        });
      }
      // Update lab checkbox in-place to preserve keyboard focus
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
          const exId = btn.getAttribute("data-quiz-ex");
          const optIdx = Number(btn.getAttribute("data-opt-idx"));
          const ex = (ch.exercises || []).find(function (x) { return x.id === exId; });
          if (!ex) return;
          window.SLMState.recordQuizAnswer(ch.id, exId, optIdx, optIdx === ex.correctIndex);
          renderAll({ preserveScroll: true });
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
            btn.textContent = visible ? "İpucu Göster" : "İpucunu Gizle";
          }
        });
      });

      const resetBtn = $("#btn-reset-quiz", root);
      if (resetBtn) {
        resetBtn.addEventListener("click", function () {
          window.SLMState.resetChapterQuizzes(ch.id);
          showToast("Bu bölümün quiz yanıtları sıfırlandı.");
          renderAll({ preserveScroll: true });
        });
      }

      const notesEl = $("#chapter-notes-input", root);
      const statusEl = $("#note-save-status", root);
      if (notesEl) {
        let timer = null;
        notesEl.addEventListener("input", function () {
          if (statusEl) statusEl.textContent = "Kaydediliyor...";
          clearTimeout(timer);
          timer = setTimeout(function () {
            window.SLMState.setNote(ch.id, notesEl.value);
            if (statusEl) statusEl.textContent = "Kaydedildi ✓";
          }, 250);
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
          <div class="chapter-kicker"><span class="chapter-num-tag">KAYNAK MERKEZİ</span><span>Tüm Linkler Doğrulanmış Hugging Face Kaynakları</span></div>
          <h1>Açık Veri Setleri &amp; Referans SLM Modelleri</h1>
          <p class="lead">Kendi şirket veriniz olmasa bile bu kurstaki her aşamayı aşağıdaki gerçek, ücretsiz Hugging Face veri setleri ve açık kaynak 2026 SLM modelleriyle Google Colab'de doğrudan çalıştırabilirsiniz.</p>
        </header>

        <section style="margin-bottom:2.2rem">
          <h2>Doğrulanmış Eğitim &amp; Değerlendirme Veri Setleri</h2>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Veri Seti</th><th>Dil</th><th>Aşama</th><th>Neden Seçtik?</th><th>Bölümler</th></tr></thead>
              <tbody>${dsRows}</tbody>
            </table>
          </div>
        </section>

        <section style="margin-bottom:2rem">
          <h2>Açık Kaynak Referans SLM Modelleri (2026)</h2>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Model</th><th>Boyut</th><th>BF16</th><th>Q4_K_M</th><th>En İyi Kullanım Alanı</th></tr></thead>
              <tbody>${modelRows}</tbody>
            </table>
          </div>
        </section>

        <div class="callout tip">
          <div class="callout-title">Kendi Kurumsal Verinizi (PDF, DOCX, Transkript) Ne Zaman Takmalısınız?</div>
          <p>Önce buradaki açık veri setleriyle Colab lab'larını 10–15 dakikada çalıştırıp tüm hattın sorunsuz aktığını görün. Ardından Bölüm 02 (Veri Kürasyonu) ve Bölüm 06 (RAG &amp; RAFT) içindeki PDF/klasör okuyucu hücrelerine kendi şirket klasörünüzü göstermeniz yeterlidir.</p>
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
        listEl.innerHTML = `<p style="color:var(--ink-muted)">Aramanızla eşleşen kavram bulunamadı.</p>`;
        return;
      }
      listEl.innerHTML = filtered.map(function (g) {
        return `
          <div class="stat-card" style="margin-bottom:0.75rem">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;margin-bottom:0.35rem">
              <strong style="font-size:0.98rem">${esc(g.term)}</strong>
              <button type="button" class="btn btn-sm" data-gloss-ch="${esc(g.chapter)}">${esc(g.chapter.toUpperCase())} →</button>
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
          <div class="chapter-kicker"><span class="chapter-num-tag">SÖZLÜK</span><span>Matematiksel Jargonsuz Türkçe Referans</span></div>
          <h1>Sezgisel SLM Terimler Sözlüğü</h1>
          <p class="lead">Kurs boyunca geçen her modern SLM kavramının 1–2 cümlelik sade ve pratik açıklaması.</p>
        </header>
        <input type="search" id="glossary-filter" class="search-input" aria-label="Sözlükte kavram ara" placeholder="Kavram ara (ör. LoRA, RAFT, GQA, KV Cache, GGUF)..." />
        <div id="glossary-list"></div>
      </div>
    `;

    drawList("");
    $("#glossary-filter", root).addEventListener("input", function (e) {
      drawList(e.target.value);
    });
  }

  /* ==================== SEARCH MODAL (Cmd/Ctrl + K) ==================== */
  function openSearchModal() {
    lastFocusBeforeModal = document.activeElement;
    const modal = $("#search-modal");
    const inp = $("#global-search-input");
    modal.classList.add("open");
    inp.value = "";
    renderSearchResults("");
    setTimeout(function () { inp.focus(); }, 30);
  }

  function renderSearchResults(query) {
    const box = $("#global-search-results");
    const q = trLower((query || "").trim());
    const results = [];
    const order = window.SLM_COURSE_META.chapterOrder;
    const chapters = window.SLM_CHAPTERS || {};

    order.forEach(function (chId) {
      const ch = chapters[chId];
      if (!ch) return;
      const hay = trLower(ch.title + " " + ch.subtitle + " " + (ch.tags || []).join(" "));
      if (!q || hay.includes(q)) {
        results.push({ type: "Bölüm " + String(ch.number).padStart(2, "0"), title: ch.title, sub: ch.subtitle, route: chId, secId: "" });
      }
      if (q) {
        (ch.sections || []).forEach(function (sec) {
          const sHay = trLower(sec.title + " " + stripTags((sec.paragraphs || []).join(" ")));
          if (sHay.includes(q)) {
            results.push({ type: "Bölüm " + String(ch.number).padStart(2, "0") + " · Alt Başlık", title: sec.title, sub: ch.title, route: chId, secId: sec.id || "" });
          }
        });
      }
    });

    if (q) {
      (window.SLM_COURSE_META.glossary || []).forEach(function (g) {
        if (trLower(g.term + " " + g.definition).includes(q)) {
          results.push({ type: "Sözlük", title: g.term, sub: g.definition.slice(0, 110), route: "glossary", secId: "" });
        }
      });
    }

    if (!results.length) {
      box.innerHTML = `<p style="font-size:0.86rem;color:var(--ink-muted);margin:0.5rem 0">Sonuç bulunamadı.</p>`;
      return;
    }

    box.innerHTML = results.slice(0, 18).map(function (r) {
      return `
        <button type="button" class="search-result-item" data-sr-route="${esc(r.route)}" data-sr-sec="${esc(r.secId)}">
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
        closeModals();
        if (secId && route.startsWith("ch")) {
          window.SLMState.setChapterTab(route, "learn");
          navigateTo(route, { scrollToSection: secId });
        } else {
          navigateTo(route);
        }
      });
    });
  }

  /* ==================== PERSISTENCE & SYNC MODAL ==================== */
  function openSyncModal() {
    lastFocusBeforeModal = document.activeElement;
    const modal = $("#sync-modal");
    const st = window.SLMState.get();
    const bytes = window.SLMState.storageBytes();
    const stats = window.SLMState.getProgressStats();

    const noteCount = Object.keys(st.notes || {}).filter(function (k) {
      return typeof st.notes[k] === "string" && st.notes[k].trim();
    }).length;

    $("#sync-stats-text").textContent =
      stats.completedChapters + "/" + stats.totalChapters + " bölüm, " +
      stats.correctExercises + " doğru quiz, " +
      noteCount + " not (" +
      (bytes / 1024).toFixed(1) + " KB localStorage).";
    const cs = st.cloudSync || {};
    $("#cloud-profile-input").value = cs.profileName || "Öğrenci";
    $("#cloud-record-input").value = cs.recordId || "";
    $("#cloud-autosync-cb").checked = Boolean(cs.autoSync);
    $("#cloud-sync-status").textContent = cs.lastSyncedAt
      ? "Son bulut eşitleme: " + new Date(cs.lastSyncedAt).toLocaleString("tr-TR")
      : (cs.recordId ? "Bağlı kod: " + cs.recordId : "Henüz bulut kaydı oluşturulmadı.");
    modal.classList.add("open");
    setTimeout(function () { $("#btn-export-json").focus(); }, 30);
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
    } else {
      renderChapter(root, route);
    }
  }

  function init() {
    const hashRoute = (window.location.hash || "").replace(/^#/, "");
    if (hashRoute) {
      const valid = new Set(["home", "datasets", "glossary"].concat(window.SLM_COURSE_META.chapterOrder));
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
    $("#close-search-modal").addEventListener("click", closeModals);
    $("#search-modal").addEventListener("click", function (e) {
      if (e.target === e.currentTarget) closeModals();
    });
    $("#global-search-input").addEventListener("input", function (e) {
      renderSearchResults(e.target.value);
    });

    $("#btn-sync").addEventListener("click", openSyncModal);
    $("#close-sync-modal").addEventListener("click", closeModals);
    $("#sync-modal").addEventListener("click", function (e) {
      if (e.target === e.currentTarget) closeModals();
    });

    $("#btn-export-json").addEventListener("click", function () {
      const blob = new Blob([window.SLMState.exportJSON()], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "enterprise-slm-academy-progress.json";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      showToast("İlerleme yedeği indirildi.");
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
          showToast("Yedek başarıyla geri yüklendi ✓");
          closeModals();
          renderAll();
        } catch (err) {
          showToast("Hata: " + err.message);
        }
      };
      reader.readAsText(file);
      e.target.value = "";
    });

    $("#btn-cloud-push").addEventListener("click", async function () {
      const btn = $("#btn-cloud-push");
      const statusEl = $("#cloud-sync-status");
      const pname = $("#cloud-profile-input").value;
      const autoCb = $("#cloud-autosync-cb").checked;
      window.SLMState.setCloudSettings(pname, autoCb);
      btn.disabled = true;
      btn.textContent = "Gönderiliyor...";
      statusEl.textContent = "here.now Site Data'ya bağlanılıyor...";
      try {
        const res = await window.SLMState.syncToHereNow(pname);
        $("#cloud-record-input").value = res.recordId;
        statusEl.textContent =
          (res.action === "created" ? "Yeni bulut kaydı oluşturuldu ✓ Kodunuz: " : "Bulut kaydı güncellendi ✓ Kod: ") +
          res.recordId;
        showToast("here.now Site Data'ya kaydedildi ✓");
      } catch (err) {
        statusEl.textContent = err.message;
        showToast("Bulut eşitleme başarısız — detay pencere içinde.");
      } finally {
        btn.disabled = false;
        btn.textContent = "☁ Buluta Kaydet";
      }
    });

    $("#btn-cloud-copy").addEventListener("click", function (e) {
      const code = $("#cloud-record-input").value.trim();
      if (!code) {
        showToast("Önce 'Buluta Kaydet' ile bir Senkronizasyon Kodu oluşturun.");
        return;
      }
      window.SLMCopyText(code, e.currentTarget, "Senkronizasyon Kodu panoya kopyalandı ✓");
    });

    $("#btn-cloud-pull").addEventListener("click", async function () {
      const btn = $("#btn-cloud-pull");
      const statusEl = $("#cloud-sync-status");
      const code = $("#cloud-record-input").value.trim();
      btn.disabled = true;
      btn.textContent = "Yükleniyor...";
      try {
        await window.SLMState.loadFromHereNow(code);
        showToast("İlerlemeniz here.now buluttan geri yüklendi ✓");
        closeModals();
        renderAll();
      } catch (err) {
        statusEl.textContent = err.message;
        showToast("Yükleme başarısız — detay pencere içinde.");
      } finally {
        btn.disabled = false;
        btn.textContent = "⬇ Yükle";
      }
    });

    $("#cloud-autosync-cb").addEventListener("change", function (e) {
      window.SLMState.setCloudSettings($("#cloud-profile-input").value, e.target.checked);
      showToast(e.target.checked ? "Otomatik bulut eşitleme açıldı." : "Otomatik bulut eşitleme kapatıldı.");
    });

    $("#btn-reset-all").addEventListener("click", function () {
      if (window.confirm("Tüm bölüm ilerlemeleri, quiz skorları ve notlarınız silinecek. Emin misiniz?")) {
        window.SLMState.resetAll();
        closeModals();
        showToast("Tüm yerel ilerleme sıfırlandı.");
        navigateTo("home");
      }
    });

    document.addEventListener("keydown", function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openSearchModal();
      } else if (e.key === "Escape") {
        closeModals();
        closeMobileSidebar();
      }
    });

    window.addEventListener("hashchange", function () {
      const next = (window.location.hash || "").replace(/^#/, "") || "home";
      if (next !== window.SLMState.get().activeRoute) {
        navigateTo(next, { fromHash: true });
      }
    });

    renderAll();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
