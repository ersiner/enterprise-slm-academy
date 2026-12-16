/* Unified SLM Visual Studio — Track 3: Grounding, Inference & Deployment
 * Visuals for Chapters 06, 07, and 08.
 * Follows strict English UI chrome + natural Turkish captions/readouts.
 */
(function () {
  "use strict";

  const V = window.SLMVis;
  const reg = window.SLMInteractives && window.SLMInteractives.register;
  if (!V || !reg) return;

  const esc = V.esc;
  const setPressed = V.setPressed;

  /* ---------------------------------------------------------------
   * 16. CH06: vis-hybrid-rrf-pipeline (BM25 + Dense -> RRF -> Rerank)
   * --------------------------------------------------------------- */
  function renderHybridRrf(container) {
    const queries = {
      sku: {
        label: "Exact Code (SKU-4092-TR)",
        q: "SKU-4092-TR garanti süresi nedir?",
        docs: [
          { id: "Doc-1", name: "SKU-4092-TR Spec", rB: 1, rD: 4, ce: 0.96, desc: "BM25 tam kodu (#1) yakaladı; Dense ortalama (#4) kaldı. RRF ikisini harmanlayıp üst sıraya taşıdı." },
          { id: "Doc-2", name: "Genel Garanti SSS", rB: 4, rD: 1, ce: 0.72, desc: "Dense anlam benzerliğinden #1 verdi ama özel SKU kodunu kaçırdı." },
          { id: "Doc-3", name: "SKU-4092-TR İade", rB: 2, rD: 2, ce: 0.91, desc: "Hem BM25 (#2) hem Dense (#2) listesinde üstte! k=60 dengeli RRF'te zirveye tırmanır." },
          { id: "Doc-4", name: "2022 Arşiv (Eski)", rB: 3, rD: 5, ce: 0.21, desc: "Cross-Encoder derin bağlam okumasında eski arşivi eler." }
        ]
      },
      semantic: {
        label: "Semantic (Leave Carryover)",
        q: "Kullanılmayan tatil günleri seneye aktarılır mı?",
        docs: [
          { id: "Doc-1", name: "Yıllık İzin Devri", rB: 4, rD: 1, ce: 0.97, desc: "'tatil' yerine belgede 'yıllık izin' geçtiği için BM25 kaçırdı (#4); Dense anlamsal olarak #1 buldu!" },
          { id: "Doc-2", name: "İK Tatil Takvimi", rB: 1, rD: 5, ce: 0.34, desc: "BM25 sadece 'tatil' kelimesi geçtiği için #1 dedi; Cross-Encoder alakasız olduğunu tespit edip eler." },
          { id: "Doc-3", name: "İzin Hakları Özeti", rB: 2, rD: 2, ce: 0.89, desc: "İki kanalda birden üstte olduğu için RRF füzyonunda güçlü skor alır." },
          { id: "Doc-4", name: "Resmi Bayramlar", rB: 3, rD: 4, ce: 0.18, desc: "Düşük RRF ve düşük Cross-Encoder skoruyla Top-2 dışında kalır." }
        ]
      }
    };

    let qKey = "sku";
    let step = 2; // 1=Parallel, 2=RRF, 3=Cross-Encoder
    let kVal = 60;
    let selectedDoc = "Doc-3";

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">Hybrid RAG Rank Fusion: BM25 + Dense → RRF → Cross-Encoder</div>
        <span class="widget-tag">STEPPER</span>
      </div>
      <div class="vis-toolbar">
        <div class="seg-group" data-qs></div>
        <div class="seg-group" data-ks>
          <button type="button" class="seg-btn active" data-k="60" aria-pressed="true">RRF k = 60 (Balanced)</button>
          <button type="button" class="seg-btn" data-k="1" aria-pressed="false">RRF k = 1 (Top-Heavy)</button>
        </div>
      </div>
      <div class="seg-group" style="margin-bottom:0.75rem" data-steps>
        <button type="button" class="seg-btn" data-s="1" aria-pressed="false">1. Parallel Search</button>
        <button type="button" class="seg-btn active" data-s="2" aria-pressed="true">2. RRF Fusion (1/(k+r))</button>
        <button type="button" class="seg-btn" data-s="3" aria-pressed="false">3. Cross-Encoder Top-2</button>
      </div>
      <div class="vis-stage" data-stage></div>
      <div class="vis-caption" data-caption></div>
    `;

    const qWrap = container.querySelector("[data-qs]");
    const stage = container.querySelector("[data-stage]");
    const cap = container.querySelector("[data-caption]");

    function render() {
      Array.from(qWrap.children).forEach(function (b) { setPressed(b, b.dataset.q === qKey); });
      container.querySelectorAll("[data-k]").forEach(function (b) { setPressed(b, Number(b.dataset.k) === kVal); });
      container.querySelectorAll("[data-s]").forEach(function (b) { setPressed(b, Number(b.dataset.s) === step); });

      const qObj = queries[qKey];
      const scored = qObj.docs.map(function (d) {
        const rrf = (1 / (kVal + d.rB)) + (1 / (kVal + d.rD));
        return Object.assign({}, d, { rrf: rrf });
      });
      const byB = scored.slice().sort(function (a, b) { return a.rB - b.rB; });
      const byD = scored.slice().sort(function (a, b) { return a.rD - b.rD; });
      const byRrf = scored.slice().sort(function (a, b) { return b.rrf - a.rrf; });
      const byCe = scored.slice().sort(function (a, b) { return b.ce - a.ce; });

      // Stack BM25 (top-left) and Dense (bottom-left) so zero lines cross behind any column!
      function yTop(list, id) { return 36 + list.findIndex(function (x) { return x.id === id; }) * 28; }
      function yBot(list, id) { return 166 + list.findIndex(function (x) { return x.id === id; }) * 28; }
      function yMid(list, id) { return 68 + list.findIndex(function (x) { return x.id === id; }) * 42; }

      let lines = "";
      scored.forEach(function (d) {
        const isSel = d.id === selectedDoc;
        const yb = yTop(byB, d.id);
        const yd = yBot(byD, d.id);
        const yr = yMid(byRrf, d.id);
        const yc = yMid(byCe, d.id);
        if (step >= 2) {
          lines += `<path d="M 190 ${yb} C 232 ${yb}, 236 ${yr}, 276 ${yr}" class="vis-edge ${isSel ? "is-active is-flow" : "is-muted"}"></path>`;
          lines += `<path d="M 190 ${yd} C 232 ${yd}, 236 ${yr}, 276 ${yr}" class="vis-edge ${isSel ? "is-info is-flow" : "is-muted"}"></path>`;
        }
        if (step >= 3) {
          lines += `<path d="M 456 ${yr} C 482 ${yr}, 488 ${yc}, 514 ${yc}" class="vis-edge ${isSel ? "is-active is-flow" : "is-muted"}"></path>`;
        }
      });

      function stackNodes(list, x, y0, stepY, w, h, fmt, dim) {
        return list.map(function (d, i) {
          const y = y0 + i * stepY;
          const isSel = d.id === selectedDoc;
          const topKeep = dim === "ce" && i < 2;
          const tone = dim === "muted"
            ? "is-muted"
            : (isSel ? "is-active" : (topKeep ? "is-success" : ""));
          return `
            <g data-doc="${d.id}" role="button" tabindex="0">
              <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" class="vis-node is-clickable ${tone}"></rect>
              <text x="${x + 8}" y="${y + Math.round(h * 0.65)}" class="vis-mono ${isSel ? "is-accent" : ""}">${esc(fmt(d, i))}</text>
            </g>
          `;
        }).join("");
      }

      stage.innerHTML = `
        <div class="vis-subcard-title">
          <span>Query: <code>"${esc(qObj.q)}"</code></span>
          <span class="vis-sub">Click any Doc-1..Doc-4 to trace its RRF path</span>
        </div>
        <svg class="vis-svg" viewBox="0 0 704 274" role="img" aria-label="BM25 and Dense parallel search fused via RRF and Cross-Encoder">
          <text x="103" y="16" text-anchor="middle" class="vis-label">1a. BM25 (Lexical)</text>
          <text x="103" y="146" text-anchor="middle" class="vis-label">1b. Dense (Semantic)</text>
          <text x="366" y="42" text-anchor="middle" class="vis-label">2. RRF Fusion (k=${kVal})</text>
          <text x="602" y="42" text-anchor="middle" class="vis-label">3. Cross-Encoder Top-2</text>
          ${lines}
          ${stackNodes(byB, 16, 24, 28, 174, 23, function (d) { return "#" + d.rB + " " + d.id + " · " + d.name.slice(0, 11); }, "b")}
          ${stackNodes(byD, 16, 154, 28, 174, 23, function (d) { return "#" + d.rD + " " + d.id + " · " + d.name.slice(0, 11); }, "d")}
          ${stackNodes(byRrf, 276, 52, 42, 180, 32, function (d, i) { return "#" + (i + 1) + " " + d.id + " (" + d.rrf.toFixed(4) + ")"; }, step >= 2 ? "rrf" : "muted")}
          ${stackNodes(byCe, 514, 52, 42, 174, 32, function (d, i) { return (i < 2 ? "✓ " : "✗ ") + d.id + " (" + d.ce.toFixed(2) + ")"; }, step >= 3 ? "ce" : "muted")}
        </svg>
      `;

      stage.querySelectorAll("[data-doc]").forEach(function (g) {
        V.bindSvgButton(g, function () { selectedDoc = g.getAttribute("data-doc"); render(); });
      });

      const cur = scored.find(function (d) { return d.id === selectedDoc; }) || scored[0];
      cap.className = "vis-caption is-ok";
      cap.innerHTML = `<strong>${esc(cur.id)} (${esc(cur.name)}):</strong> RRF = <code>1/(${kVal}+${cur.rB}) + 1/(${kVal}+${cur.rD}) = ${cur.rrf.toFixed(4)}</code> · Cross-Encoder = <code>${cur.ce.toFixed(2)}</code>. ${esc(cur.desc)}`;
    }

    Object.keys(queries).forEach(function (k) {
      const b = V.el("button", { class: "seg-btn", type: "button", "data-q": k, "aria-pressed": "false" }, queries[k].label);
      b.addEventListener("click", function () { qKey = k; render(); });
      qWrap.appendChild(b);
    });
    container.querySelectorAll("[data-k]").forEach(function (b) {
      b.addEventListener("click", function () { kVal = Number(b.dataset.k); render(); });
    });
    container.querySelectorAll("[data-s]").forEach(function (b) {
      b.addEventListener("click", function () { step = Number(b.dataset.s); render(); });
    });
    render();
  }

  /* ---------------------------------------------------------------
   * 17. CH07: vis-paged-attention-batching (PagedAttention + Continuous)
   * --------------------------------------------------------------- */
  function renderPagedAttention(container) {
    let mode = "vllm"; // naive vs vllm
    let prefixCache = true;
    let tickStep = 3; // 0..6

    // 4 concurrent users with varying decode lengths (in pages of 16 tokens)
    const users = [
      { id: "U1", nextId: "U5", cls: "u0", need: 2, finishAt: 2 },
      { id: "U2", nextId: "U8", cls: "u1", need: 6, finishAt: 6 },
      { id: "U3", nextId: "U6", cls: "u2", need: 3, finishAt: 3 },
      { id: "U4", nextId: "U7", cls: "u3", need: 4, finishAt: 5 }
    ];

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">PagedAttention KV Blocks &amp; Continuous Batching Simulator</div>
        <span class="widget-tag">ANIMATION</span>
      </div>
      <div class="vis-toolbar">
        <div class="seg-group" data-modes>
          <button type="button" class="seg-btn" data-m="naive" aria-pressed="false">Naive Contiguous (Static Batch)</button>
          <button type="button" class="seg-btn active" data-m="vllm" aria-pressed="true">vLLM PagedAttention + Continuous</button>
        </div>
        <div class="vis-play-group">
          <button type="button" class="vis-btn is-primary" data-play>▶ Play</button>
          <button type="button" class="vis-btn" data-step>Step +1</button>
          <button type="button" class="vis-btn" data-reset>Reset</button>
        </div>
      </div>
      <div style="margin-bottom:0.7rem">
        <label class="vis-check"><input type="checkbox" checked data-pfx /><span>Prefix Caching (Share 2-Block System Policy KV Across All Users)</span></label>
      </div>
      <div class="vis-stage" data-stage></div>
      <div class="kpi-grid" style="margin-top:0.75rem;margin-bottom:0" data-kpis></div>
      <div class="vis-caption" data-caption></div>
    `;

    const stage = container.querySelector("[data-stage]");
    const kpis = container.querySelector("[data-kpis]");
    const cap = container.querySelector("[data-caption]");
    const playBtn = container.querySelector("[data-play]");
    const pfxCb = container.querySelector("[data-pfx]");

    const player = V.createPlayer(container, 900, function () {
      tickStep = (tickStep + 1) % 7;
      render();
      return true;
    });

    function render() {
      container.querySelectorAll("[data-m]").forEach(function (b) { setPressed(b, b.dataset.m === mode); });
      pfxCb.disabled = mode === "naive";

      const totalPages = 32;
      const cells = Array(totalPages).fill(null).map(function (_, i) {
        return { cls: "", label: "P" + i };
      });

      let usedPages = 0;
      let wastePages = 0;
      let activeUsers = 0;

      if (mode === "naive") {
        // Static contiguous slabs: each of 4 users pre-reserves 8 contiguous pages (max_len)
        users.forEach(function (u, ui) {
          const base = ui * 8;
          const activeLen = Math.min(u.need, Math.max(1, tickStep + 1));
          const finished = tickStep >= u.finishAt;
          if (!finished) activeUsers += 1;
          for (let j = 0; j < 8; j++) {
            if (j < activeLen) {
              cells[base + j] = { cls: u.cls, label: u.id + (finished ? "⏸" : "") };
              usedPages += 1;
            } else {
              cells[base + j] = { cls: "waste", label: "RSV" };
              wastePages += 1;
            }
          }
        });
      } else {
        // vLLM PagedAttention: allocate only needed blocks non-contiguously + free finished users + bring in U5..U8!
        if (prefixCache) {
          cells[0] = { cls: "shared", label: "SYS0" };
          cells[1] = { cls: "shared", label: "SYS1" };
          usedPages += 2;
        }
        // Scatter indices for realistic non-contiguous OS-style paging (includes 0 & 1 when prefixCache=false)
        const baseOrder = [2, 9, 4, 15, 6, 21, 11, 3, 18, 7, 13, 25, 8, 22, 5, 16, 12, 27, 10, 19, 14, 29, 17, 23, 20, 26, 24, 28, 30, 31];
        const order = prefixCache ? baseOrder : [0, 1].concat(baseOrder);
        let oIdx = 0;
        const nextSlot = function () { return oIdx < order.length ? order[oIdx++] : -1; };

        users.forEach(function (u) {
          const finished = tickStep >= u.finishAt;
          if (!finished) {
            activeUsers += 1;
            const blocks = Math.min(u.need, Math.max(1, tickStep + 1)) + (prefixCache ? 0 : 2);
            for (let b = 0; b < blocks; b++) {
              const slot = nextSlot();
              if (slot >= 0) {
                cells[slot] = { cls: u.cls, label: u.id + "·" + b };
                usedPages += 1;
              }
            }
          } else {
            // Continuous batching immediately refills the freed slot with a unique queued user (U5..U8)!
            activeUsers += 1;
            const newBlocks = Math.min(4, Math.max(1, tickStep - u.finishAt + 1)) + (prefixCache ? 0 : 2);
            for (let b = 0; b < newBlocks; b++) {
              const slot = nextSlot();
              if (slot >= 0) {
                cells[slot] = { cls: u.cls, label: u.nextId + "·" + b };
                usedPages += 1;
              }
            }
          }
        });
        wastePages = 0; // <4% internal fragmentation at final token
      }

      const wastePct = mode === "naive" ? Math.round((wastePages / totalPages) * 100) : 3;
      const freePages = totalPages - usedPages - wastePages;

      stage.innerHTML = `
        <div class="vis-subcard-title">
          <span>Physical GPU KV Cache Pool (32 Pages × 16 Tokens) · Decode Step t = ${tickStep}</span>
          <span class="vis-pill ${mode === "vllm" ? "is-success" : "is-danger"}">${mode === "vllm" ? "Zero Reserved Waste · Slots Auto-Refilled ✓" : "Static Contiguous Slabs · Idle Wait!"}</span>
        </div>
        <div class="vis-page-grid">
          ${cells.map(function (c) {
            return `<div class="vis-page-cell ${c.cls}">${esc(c.label)}</div>`;
          }).join("")}
        </div>
        ${V.legend([
          { tone: "accent", label: "Active KV Pages (U1..U8 / Shared SYS)" },
          { tone: "danger", label: "RSV = Reserved Empty VRAM Waste" },
          { tone: "muted", label: "Free VRAM Pages (Ready for New Requests)" }
        ])}
      `;

      kpis.innerHTML = `
        <div class="kpi-tile"><div class="kpi-tile-label">VRAM Waste (Fragmentation)</div><div class="kpi-tile-val" style="font-size:0.95rem;color:${wastePct > 20 ? "var(--danger)" : "var(--success)"}">${wastePct}%</div></div>
        <div class="kpi-tile"><div class="kpi-tile-label">Free Pages Available</div><div class="kpi-tile-val" style="font-size:0.95rem;color:var(--accent)">${freePages} / ${totalPages}</div></div>
        <div class="kpi-tile"><div class="kpi-tile-label">Active GPU Batch Slots</div><div class="kpi-tile-val" style="font-size:0.95rem">${activeUsers} / 4 (${mode === "vllm" ? "100% Busy" : Math.round((activeUsers / 4) * 100) + "%"})</div></div>
      `;

      cap.className = "vis-caption" + (mode === "vllm" ? " is-ok" : " is-warn");
      cap.innerHTML = mode === "vllm"
        ? "<strong>vLLM PagedAttention + Continuous Batching ✓</strong> KV Cache işletim sistemi sanal belleği gibi 16 token'lık sayfalara bölünür — bitişik alan gerekmez! <code>U1</code> biter bitmez yeni istek <code>U5</code> anında koltuğu devralır" + (prefixCache ? " ve tüm kullanıcılar ortak <code>SYS0/SYS1</code> kurumsal yönerge bloklarını VRAM'de tek kopya paylaşır." : " (Prefix Caching kapalıyken her kullanıcı 2 sistem yönerge bloğunu ayrı ayrı kopyalar).")
        : "<strong>Statik Bitişik Bellek İsrafı!</strong> Her kullanıcı için önceden <code>max_len</code> kadar bitişik blok ayrıldığı için VRAM'in <strong>%" + wastePct + "'i</strong> boş <code>RSV</code> hücrelerinde kilitlenir. Kısa yanıtlı <code>U1</code> bitse bile en uzun <code>U2</code> bitene kadar koltuk boşta bekler.";
    }

    container.querySelectorAll("[data-m]").forEach(function (b) {
      b.addEventListener("click", function () { mode = b.dataset.m; render(); });
    });
    playBtn.addEventListener("click", function () {
      const running = player.toggle();
      playBtn.textContent = running ? "⏸ Pause" : "▶ Play";
    });
    container.querySelector("[data-step]").addEventListener("click", function () {
      player.stop(); playBtn.textContent = "▶ Play";
      tickStep = (tickStep + 1) % 7; render();
    });
    container.querySelector("[data-reset]").addEventListener("click", function () {
      player.stop(); playBtn.textContent = "▶ Play";
      tickStep = 0; render();
    });
    pfxCb.addEventListener("change", function (e) { prefixCache = e.target.checked; render(); });
    render();
  }

  /* ---------------------------------------------------------------
   * 18. CH07: vis-speculative-timeline (Draft vs Parallel Target Verify)
   * --------------------------------------------------------------- */
  function renderSpeculativeTimeline(container) {
    const regimes = {
      rag: {
        label: "Structured RAG / Citation (~85% Accept)",
        drafts: ["İade", "süresi", "30", "gündür", "[Doc-2]"],
        rejectAt: 4, // Accepts indices 0..3; rejects 5th token ("[Doc-2]") and corrects to "[Doc-1]."
        bonusNext: ["gündür", "[Doc-1].", "."], // bonus when K=3 (idx 3), K=4 (idx 4), etc.
        correction: "[Doc-1].",
        isCreative: false
      },
      creative: {
        label: "Open Creative Writing (~35% Accept)",
        drafts: ["Güneş", "yavaşça", "mor", "ufuktan", "battı"],
        rejectAt: 1, // Rejects 2nd token ("yavaşça" -> "kızıl")
        bonusNext: [],
        correction: "kızıl",
        isCreative: true
      }
    };

    let regime = "rag";
    let K = 4;
    let phase = 2; // 0=Drafting, 1=Parallel Verify, 2=Committed

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">Speculative Decoding: Fast Draft + 1 Parallel Target Verify Pass</div>
        <span class="widget-tag">STEPPER</span>
      </div>
      <div class="vis-toolbar">
        <div class="seg-group" data-regs></div>
        <div class="seg-group" data-ks>
          <button type="button" class="seg-btn" data-k="3" aria-pressed="false">Lookahead K = 3</button>
          <button type="button" class="seg-btn active" data-k="4" aria-pressed="true">Lookahead K = 4</button>
          <button type="button" class="seg-btn" data-k="5" aria-pressed="false">Lookahead K = 5</button>
        </div>
      </div>
      <div class="vis-toolbar" style="margin-bottom:0.65rem">
        <div class="seg-group" data-phases>
          <button type="button" class="seg-btn" data-p="0" aria-pressed="false">1. Draft (0.6B)</button>
          <button type="button" class="seg-btn" data-p="1" aria-pressed="false">2. Single Target Verify (1.7B)</button>
          <button type="button" class="seg-btn active" data-p="2" aria-pressed="true">3. Commit + Free Bonus Token</button>
        </div>
        <span class="vis-pill is-success">Exact Distribution Match ✓</span>
      </div>
      <div class="vis-stage" data-stage></div>
      <div class="kpi-grid" style="margin-top:0.75rem;margin-bottom:0" data-kpis></div>
      <div class="vis-caption" data-caption></div>
    `;

    const regWrap = container.querySelector("[data-regs]");
    const stage = container.querySelector("[data-stage]");
    const kpis = container.querySelector("[data-kpis]");
    const cap = container.querySelector("[data-caption]");

    function render() {
      Array.from(regWrap.children).forEach(function (b) { setPressed(b, b.dataset.r === regime); });
      container.querySelectorAll("[data-k]").forEach(function (b) { setPressed(b, Number(b.dataset.k) === K); });
      container.querySelectorAll("[data-p]").forEach(function (b) { setPressed(b, Number(b.dataset.p) === phase); });

      const r = regimes[regime];
      const proposed = r.drafts.slice(0, K);
      const rejectIdx = r.rejectAt < K ? r.rejectAt : -1;
      const acceptedCount = rejectIdx === -1 ? K : rejectIdx;
      const totalProduced = acceptedCount + 1;
      const speedup = (totalProduced / (1 + K * 0.14)).toFixed(2);
      const bonusTok = rejectIdx === -1
        ? (K === 3 ? r.drafts[3] : r.correction)
        : r.correction;

      const draftPills = proposed.map(function (tok, i) {
        if (phase === 0) return `<span class="vis-pill is-info">${esc(tok)}</span>`;
        if (rejectIdx === -1 || i < rejectIdx) return `<span class="vis-pill is-success">${esc(tok)} ✓</span>`;
        if (i === rejectIdx) return `<span class="vis-pill is-danger">${esc(tok)} ✗</span>`;
        return `<span class="vis-pill is-strike">${esc(tok)}</span>`;
      }).join("");

      const bonusPill = phase === 2
        ? `<span class="vis-pill is-accent">${esc(bonusTok)} (${rejectIdx === -1 ? "+1 Bonus" : "Target Fix"})</span>`
        : "";

      const phaseBadge = phase === 0
        ? `Drafting K=${K} candidate tokens (0.6B)…`
        : (phase === 1 ? `1 Parallel Target Pass verifying ${K} drafts…` : `1 Target Pass = ${totalProduced} Guaranteed Tokens!`);

      stage.innerHTML = `
        <div class="vis-subcard" style="margin-bottom:0.55rem">
          <div class="vis-subcard-title"><span>Baseline: Target Only (1.7B Autoregressive)</span><span class="vis-mono is-muted">1 Target Pass = 1 Token</span></div>
          <div class="vis-strip">
            <span class="vis-pill is-muted">Pass 1 → "${esc(proposed[0])}"</span>
            <span class="vis-mono is-muted">… needs ${totalProduced} sequential Target passes for ${totalProduced} tokens</span>
          </div>
        </div>
        <div class="vis-subcard" style="border-color:var(--accent)">
          <div class="vis-subcard-title"><span>Speculative: Draft (0.6B, K=${K}) + 1 Parallel Target Verify Pass</span><span class="vis-mono is-accent">${esc(phaseBadge)}</span></div>
          <div class="vis-strip">
            ${draftPills}
            ${bonusPill}
          </div>
        </div>
      `;

      kpis.innerHTML = `
        <div class="kpi-tile"><div class="kpi-tile-label">Tokens / 1 Target Pass</div><div class="kpi-tile-val" style="font-size:0.95rem;color:var(--accent)">${phase === 0 ? "Pending Verify" : totalProduced + " tokens (vs 1)"}</div></div>
        <div class="kpi-tile"><div class="kpi-tile-label">Effective Decode Speedup</div><div class="kpi-tile-val" style="font-size:0.95rem;color:${Number(speedup) >= 2 ? "var(--success)" : "var(--amber)"}">~${speedup}×</div></div>
        <div class="kpi-tile"><div class="kpi-tile-label">Output Quality Loss</div><div class="kpi-tile-val" style="font-size:0.95rem;color:var(--success)">0.0% (Mathematically Exact)</div></div>
      `;

      cap.className = "vis-caption" + (phase < 2 ? "" : (rejectIdx === -1 || acceptedCount >= 3 ? " is-ok" : " is-amber"));
      if (phase === 0) {
        cap.innerHTML = "<strong>Adım 1 — Hızlı Taslak (Draft 0.6B):</strong> Küçük ve ucuz Draft modeli çok düşük maliyetle sıradaki <code>K=" + K + "</code> aday token'ı hızlıca yazar; büyük Target model henüz hiç çalışmadı.";
      } else if (phase === 1) {
        cap.innerHTML = "<strong>Adım 2 — Tek Paralel Doğrulama (Target 1.7B):</strong> Target model tüm <code>" + K + "</code> taslak token'ı <strong>tek bir paralel forward geçişinde</strong> kontrol eder: <strong>" + acceptedCount + "/" + K + "</strong> onaylandı" + (rejectIdx >= 0 ? ", <code>\"" + esc(proposed[rejectIdx]) + "\"</code> reddedildi." : " ✓");
      } else if (rejectIdx === -1) {
        cap.innerHTML = "<strong>Adım 3 — Tam Onay + Bedava Bonus Token ✓</strong> Küçük Draft modeli " + K + " token önerdi; büyük Target model hepsini tek paralel geçişte onayladı ve üstüne +1 bonus token (<code>" + esc(bonusTok) + "</code>) ekledi. Çıktı dağılımı Target modelle <strong>%100 aynıdır</strong>!";
      } else {
        const trailingDiscarded = K - 1 - rejectIdx;
        const tailNote = trailingDiscarded > 0 ? " ve sonrasındaki " + trailingDiscarded + " taslak çöpe atıldı" : "";
        const regNote = r.isCreative
          ? " Açık uçlu yaratıcı metinde kabul oranı düştüğü için kazanç daha mütevazıdır."
          : " Yapısal RAG metninde ilk 4 token kabul edildiği için tek geçişte yine 5 garantili token kazandık!";
        cap.innerHTML = "<strong>Adım 3 — Kısmi Onay + Anında Düzeltme:</strong> İlk " + acceptedCount + " token onaylandı, <code>\"" + esc(proposed[rejectIdx]) + "\"</code> reddedildi" + tailNote + "; Target modelin o tek geçişi düzeltilmiş token'ı (<code>\"" + esc(bonusTok) + "\"</code>) bedava üretti." + regNote;
      }
    }

    Object.keys(regimes).forEach(function (k) {
      const b = V.el("button", { class: "seg-btn", type: "button", "data-r": k, "aria-pressed": "false" }, regimes[k].label);
      b.addEventListener("click", function () { regime = k; render(); });
      regWrap.appendChild(b);
    });
    container.querySelectorAll("[data-k]").forEach(function (b) {
      b.addEventListener("click", function () { K = Number(b.dataset.k); render(); });
    });
    container.querySelectorAll("[data-p]").forEach(function (b) {
      b.addEventListener("click", function () { phase = Number(b.dataset.p); render(); });
    });
    render();
  }

  /* ---------------------------------------------------------------
   * 19. CH08: vis-one-model-four-targets (Merge DAG & 4-Target Fanout)
   * --------------------------------------------------------------- */
  function renderOneModelFourTargets(container) {
    let cleanMerge = true;
    let activeTarget = "cloud";

    const targets = {
      cloud: {
        title: "1. Cloud / On-Prem API",
        artifact: "vLLM / SGLang / Modal (AWQ / BF16)",
        size: "~1.2 GB FP16 / ~0.5 GB AWQ",
        note: "Temiz FP16 merged checkpoint doğrudan vLLM (--enable-prefix-caching) veya scale-to-zero Modal konteynerinde servis edilir."
      },
      laptop: {
        title: "2. 100% Offline Laptop",
        artifact: "llama.cpp GGUF Q4_K_M / Ollama / MLX",
        size: "~400 MB – 1.1 GB GGUF",
        note: "Aynı FP16 checkpoint tek komutla GGUF Q4_K_M'e çevrilir; Ollama veya Apple MLX ile sıfır bulut maliyeti ve tam gizlilikle çalışır."
      },
      mobile: {
        title: "3. Offline Mobile (iOS/Android)",
        artifact: "GGUF Q4_K_M + PocketPal / ExecuTorch",
        size: "~400 MB (<1.5 GB App RAM)",
        note: "0.6B–1.7B Q4_K_M paketi mobil uygulama RAM sınırının (~2 GB) altında kalır; uçakta/sahada offline çalışır."
      },
      hub: {
        title: "4. Hugging Face Hub",
        artifact: "Versioned Repo + Model Card + Eval",
        size: "Safetensors + GGUF + Eval JSON",
        note: "Eval Harness skorları, kullanım sınırları ve versiyonlu ağırlıklar tek Model Card altında ekiple paylaşılır."
      }
    };

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">One Canonical Checkpoint → Four Production Targets (Merge Fan-Out)</div>
        <span class="widget-tag">DIAGRAM</span>
      </div>
      <div class="seg-group" data-merges>
        <button type="button" class="seg-btn active" data-clean="1" aria-pressed="true">Clean FP16 Merge (Recommended ✓)</button>
        <button type="button" class="seg-btn" data-clean="0" aria-pressed="false">4-Bit QLoRA Merge Trap (Corrupted ✗)</button>
      </div>
      <div class="vis-stage" data-stage></div>
      <div class="vis-caption" data-caption></div>
    `;

    const stage = container.querySelector("[data-stage]");
    const cap = container.querySelector("[data-caption]");

    function render() {
      container.querySelectorAll("[data-clean]").forEach(function (b) {
        setPressed(b, (b.dataset.clean === "1") === cleanMerge);
      });

      const edgeTone = cleanMerge ? "is-active is-flow" : "is-danger is-flow";
      const arrId = cleanMerge ? "om-arr-accent" : "om-arr-danger";

      const branchDefs = [
        { k: "cloud", y: 12, label: "1. Cloud API (vLLM/Modal)", sub: "FP16 / AWQ · Scale-to-Zero" },
        { k: "laptop", y: 62, label: "2. Offline Laptop (Ollama)", sub: "GGUF Q4_K_M / Apple MLX" },
        { k: "mobile", y: 112, label: "3. Offline Mobile (Edge)", sub: "GGUF Q4_K_M (<1.5 GB RAM)" },
        { k: "hub", y: 162, label: "4. HF Hub + Model Card", sub: "Safetensors + Eval Scores" }
      ];

      const branchesSvg = branchDefs.map(function (b) {
        const isSel = b.k === activeTarget;
        const tone = !cleanMerge ? "is-danger" : (isSel ? "is-active" : "is-success");
        return `
          <path d="M 384 106 C 424 106, 424 ${b.y + 20}, 460 ${b.y + 20}" class="vis-edge ${isSel || !cleanMerge ? edgeTone : ""}" marker-end="url(#${isSel || !cleanMerge ? arrId : "om-arr"})"></path>
          <g data-tgt="${b.k}" role="button" tabindex="0">
            <rect x="462" y="${b.y}" width="224" height="40" rx="7" class="vis-node is-clickable ${tone}" style="${isSel ? "stroke-width:2.5" : ""}"></rect>
            <text x="474" y="${b.y + 17}" class="vis-label">${esc(b.label)}</text>
            <text x="474" y="${b.y + 32}" class="vis-mono ${!cleanMerge ? "is-danger" : "is-muted"}">${!cleanMerge ? "⚠ Double-Quant Degraded!" : esc(b.sub)}</text>
          </g>
        `;
      }).join("");

      stage.innerHTML = `
        <svg class="vis-svg" viewBox="0 0 700 214" role="img" aria-label="One model four deployment targets fan-out diagram">
          ${V.arrowDefs("om")}
          <rect x="14" y="42" width="154" height="54" rx="8" class="vis-node ${cleanMerge ? "is-info" : "is-danger"}"></rect>
          <text x="91" y="65" text-anchor="middle" class="vis-label">${cleanMerge ? "Base Model (FP16)" : "Base (4-bit NF4!)"}</text>
          <text x="91" y="83" text-anchor="middle" class="vis-mono ${cleanMerge ? "is-info" : "is-danger"}">${cleanMerge ? "Clean Precision ✓" : "Quantized Trap ✗"}</text>

          <rect x="14" y="114" width="154" height="54" rx="8" class="vis-node is-active"></rect>
          <text x="91" y="137" text-anchor="middle" class="vis-label">LoRA Adapter</text>
          <text x="91" y="155" text-anchor="middle" class="vis-mono is-accent">SFT → DPO → RAFT</text>

          <path d="M 168 69 L 216 98" class="vis-edge ${edgeTone}" marker-end="url(#${arrId})"></path>
          <path d="M 168 141 L 216 114" class="vis-edge ${edgeTone}" marker-end="url(#${arrId})"></path>

          <rect x="218" y="66" width="166" height="80" rx="8" class="vis-node ${cleanMerge ? "is-success" : "is-danger"}"></rect>
          <text x="301" y="92" text-anchor="middle" class="vis-label">merge_and_unload()</text>
          <text x="301" y="111" text-anchor="middle" class="vis-mono ${cleanMerge ? "is-success" : "is-danger"}">${cleanMerge ? "merged_fp16/" : "CORRUPTED MERGE!"}</text>
          <text x="301" y="130" text-anchor="middle" class="vis-sub">${cleanMerge ? "Single Source of Truth" : "NF4 → FP16 → Q4 Error"}</text>

          ${branchesSvg}
        </svg>
      `;

      stage.querySelectorAll("[data-tgt]").forEach(function (g) {
        V.bindSvgButton(g, function () { activeTarget = g.getAttribute("data-tgt"); render(); });
      });

      const t = targets[activeTarget];
      cap.className = "vis-caption" + (cleanMerge ? " is-ok" : " is-warn");
      cap.innerHTML = cleanMerge
        ? `<strong>${esc(t.title)}</strong> (<code>${esc(t.size)}</code>): ${esc(t.note)}`
        : "<strong>4-Bit Merge Tuzağı!</strong> LoRA adaptörünü <code>load_in_4bit=True</code> ile yüklenmiş tabana birleştirip tekrar GGUF Q4'e çevirirseniz <strong>çift quantization bozulması</strong> yaşanır ve 4 hedefin tamamında kalite dramatik biçimde düşer. Her zaman önce temiz FP16/BF16 tabana merge edin!";
    }

    container.querySelectorAll("[data-clean]").forEach(function (b) {
      b.addEventListener("click", function () { cleanMerge = b.dataset.clean === "1"; render(); });
    });
    render();
  }

  reg("vis-hybrid-rrf-pipeline", renderHybridRrf);
  reg("vis-paged-attention-batching", renderPagedAttention);
  reg("vis-speculative-timeline", renderSpeculativeTimeline);
  reg("vis-one-model-four-targets", renderOneModelFourTargets);
})();
