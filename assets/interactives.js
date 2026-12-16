/* Building SLMs from Scratch — 12 Core Interactive Tools (Unified SLM Visual Studio Design System)
 * All stateful controls (sliders, inputs, checkboxes) stay mounted in the DOM so dragging
 * and IME typing remain smooth without losing pointer capture or focus.
 * Strict Language Split: 100% English UI chrome, headers, tags & SVG labels; natural Turkish captions.
 */
(function () {
  "use strict";

  function el(tag, attrs, html) {
    const node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === "class") node.className = attrs[k];
        else node.setAttribute(k, attrs[k]);
      });
    }
    if (html !== undefined) node.innerHTML = html;
    return node;
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function setPressedState(btn, isActive) {
    btn.classList.toggle("active", Boolean(isActive));
    btn.setAttribute("aria-pressed", String(Boolean(isActive)));
  }

  function arrowDefs(prefix) {
    return `
      <defs>
        <marker id="${prefix}-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--border-strong)"></path>
        </marker>
        <marker id="${prefix}-arr-accent" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)"></path>
        </marker>
        <marker id="${prefix}-arr-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--amber)"></path>
        </marker>
        <marker id="${prefix}-arr-info" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--info)"></path>
        </marker>
        <marker id="${prefix}-arr-danger" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--danger)"></path>
        </marker>
      </defs>
    `;
  }

  /* ---------------------------------------------------------------
   * 1. CH00: widget-math-myth (Role Explorer: Math vs Tooling)
   * --------------------------------------------------------------- */
  function renderMathMyth(container) {
    const roles = [
      {
        label: "Practical SLM Engineer (This Course)",
        mathPct: 15,
        toolingPct: 85,
        needed: "Pratik okuma becerisi: Loss curve düşüyor mu? VRAM bütçem (parametre × byte) GPU'ya sığıyor mu? LoRA rank artarsa ne değişir?",
        tipTitle: "What You Can Safely Skip",
        notNeeded: "Matris türevleri, elle backpropagation ispatları, measure theory veya olasılık ispatları.",
        verdict: "Modern kütüphaneler (PyTorch, TRL, Unsloth, vLLM) matematiği sizin yerinize hatasız çalıştırır. Sizin işiniz doğru data, doğru tooling ve doğru debugging!"
      },
      {
        label: "Enterprise AI / Product Architect",
        mathPct: 10,
        toolingPct: 90,
        needed: "Unit economics: Token maliyeti, KV Cache bellek hesabı, RAG vs Fine-Tuning kararı, Eval metrikleri (Recall & Faithfulness).",
        tipTitle: "What You Can Safely Skip",
        notNeeded: "Optimizer iç matematiği, CUDA kernel yazımı veya RoPE complex-number cebiri.",
        verdict: "Doğru mimari kararları (1.7B SLM + RAFT vs closed API) vermek için temel oran-orantı ve mühendislik mantığı fazlasıyla yeterlidir."
      },
      {
        label: "ML Architecture Researcher (PhD / Lab)",
        mathPct: 75,
        toolingPct: 25,
        needed: "Linear algebra, optimization theory, numerical stability, custom Triton/CUDA kernel tasarımı.",
        tipTitle: "When Is This Depth Needed?",
        notNeeded: "Sıfırdan yeni bir attention mekanizması veya yeni optimizer algoritması icat ederken gerekir.",
        verdict: "Enterprise SLM train edip production'a almak için bu araştırma katmanına inmek zorunda değilsiniz."
      }
    ];
    let active = 0;

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">Role Explorer: How Much Math Do You Really Need?</div>
        <span class="widget-tag">EXPLORER</span>
      </div>
      <div class="seg-group" data-tabs></div>
      <div data-output></div>
    `;
    const tabWrap = container.querySelector("[data-tabs]");
    const out = container.querySelector("[data-output]");

    function update() {
      const r = roles[active];
      Array.from(tabWrap.children).forEach(function (b, i) { setPressedState(b, i === active); });
      const mathW = Math.round((640 * r.mathPct) / 100);
      const toolW = 640 - mathW;

      out.innerHTML = `
        <div class="vis-stage">
          <div class="vis-subcard-title">
            <span>Daily Effort Split (${esc(r.label)})</span>
            <span class="vis-mono is-accent">Math ${r.mathPct}% · Tooling &amp; Data ${r.toolingPct}%</span>
          </div>
          <svg class="vis-svg" viewBox="0 0 660 54" role="img" aria-label="Math versus Tooling effort ratio bar">
            <rect x="10" y="10" width="${Math.max(40, mathW)}" height="30" rx="6" class="vis-node is-amber"></rect>
            <text x="${10 + Math.max(40, mathW) / 2}" y="29" text-anchor="middle" class="vis-mono is-amber">Math ${r.mathPct}%</text>
            <rect x="${14 + Math.max(40, mathW)}" y="10" width="${Math.max(40, toolW - 4)}" height="30" rx="6" class="vis-node is-active"></rect>
            <text x="${14 + Math.max(40, mathW) + Math.max(40, toolW - 4) / 2}" y="29" text-anchor="middle" class="vis-mono is-accent">Tooling &amp; Data ${r.toolingPct}%</text>
          </svg>
          <div class="vis-grid-2" style="margin-top:0.65rem">
            <div class="vis-subcard">
              <div class="vis-subcard-title"><span class="vis-mono is-accent">What You Need to Know</span></div>
              <p style="margin:0;font-size:0.84rem;color:var(--ink-secondary)">${esc(r.needed)}</p>
            </div>
            <div class="vis-subcard">
              <div class="vis-subcard-title"><span class="vis-mono is-info">${esc(r.tipTitle)}</span></div>
              <p style="margin:0;font-size:0.84rem;color:var(--ink-secondary)">${esc(r.notNeeded)}</p>
            </div>
          </div>
        </div>
        <div class="vis-caption is-ok"><strong>Sonuç:</strong> ${esc(r.verdict)}</div>
      `;
    }

    roles.forEach(function (item, idx) {
      const b = el("button", { class: "seg-btn", type: "button", "aria-pressed": "false" }, esc(item.label));
      b.addEventListener("click", function () { active = idx; update(); });
      tabWrap.appendChild(b);
    });
    update();
  }

  /* ---------------------------------------------------------------
   * 2. CH00: widget-gpu-planner (Colab vs Modal vs Local GPU)
   * --------------------------------------------------------------- */
  function renderGpuPlanner(container) {
    const tasks = [
      { short: "Course Labs", label: "Course Labs & 0.6B–1.7B QLoRA", vram: "6–12 GB", rec: "Free Google Colab T4 (16 GB)", cost: "$0 (Free Tier)", note: "Bu kurstaki tüm Colab lab'ları (Ch00 smoke test, Appendix A–B ve 8 uygulamalı notebook) ücretsiz Colab T4 GPU üzerinde çalışacak şekilde tasarlandı." },
      { short: "125M Pretrain", label: "From-Scratch 125M Pretraining (2.5B tok)", vram: "24–40 GB", rec: "Modal / RunPod L40S or A100", cost: "~$12 – $28 (one-time)", note: "Önce Colab T4'te TinyStories ile 10 dk test edin, ardından tam ölçekli run'ı cloud GPU'da başlatın." },
      { short: "3B–8B QLoRA", label: "3B–8B Enterprise QLoRA + DPO", vram: "16–24 GB", rec: "Colab Pro L4 (24 GB) or Modal A10G", cost: "~$2 – $8 / run", note: "Unsloth + 4-bit QLoRA ile 1–2 saatte yüksek kaliteli production model elde edebilirsiniz." },
      { short: "Offline Edge", label: "Offline Inference (Edge)", vram: "1–2 GB RAM", rec: "Your Laptop / Phone", cost: "$0 / month", note: "Q4_K_M GGUF formatındaki 1.7B model yalnızca ~1.1 GB RAM ile internetsiz çalışır." }
    ];
    let active = 0;

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">GPU &amp; Compute Budget Planner</div>
        <span class="widget-tag">PLANNER</span>
      </div>
      <div class="seg-group" data-tabs></div>
      <div data-output></div>
    `;
    const tabWrap = container.querySelector("[data-tabs]");
    const out = container.querySelector("[data-output]");

    function update() {
      const t = tasks[active];
      Array.from(tabWrap.children).forEach(function (b, i) { setPressedState(b, i === active); });

      const tiersSvg = tasks.map(function (item, idx) {
        const x = 14 + idx * 168;
        const isSel = idx === active;
        return `
          <g data-tier="${idx}" role="button" tabindex="0">
            <rect x="${x}" y="14" width="154" height="58" rx="7" class="vis-node is-clickable ${isSel ? "is-active" : ""}"></rect>
            <text x="${x + 77}" y="35" text-anchor="middle" class="vis-label">${esc(item.short)}</text>
            <text x="${x + 77}" y="53" text-anchor="middle" class="vis-mono ${isSel ? "is-accent" : "is-muted"}">${esc(item.cost)}</text>
          </g>
        `;
      }).join("");

      out.innerHTML = `
        <div class="vis-stage">
          <svg class="vis-svg" viewBox="0 0 684 82" role="img" aria-label="4-tier SLM compute budget selector">
            ${tiersSvg}
          </svg>
        </div>
        <div class="kpi-grid" style="margin-top:0.75rem;margin-bottom:0">
          <div class="kpi-tile"><div class="kpi-tile-label">Recommended Hardware</div><div class="kpi-tile-val" style="font-size:0.9rem">${esc(t.rec)}</div></div>
          <div class="kpi-tile"><div class="kpi-tile-label">Required VRAM / RAM</div><div class="kpi-tile-val">${esc(t.vram)}</div></div>
          <div class="kpi-tile"><div class="kpi-tile-label">Estimated Cost</div><div class="kpi-tile-val" style="color:var(--accent)">${esc(t.cost)}</div></div>
        </div>
        <div class="vis-caption is-ok">${esc(t.note)}</div>
      `;

      out.querySelectorAll("[data-tier]").forEach(function (g) {
        bindSvgButton(g, function () { active = Number(g.getAttribute("data-tier")); update(); });
      });
    }

    tasks.forEach(function (item, idx) {
      const b = el("button", { class: "seg-btn", type: "button", "aria-pressed": "false" }, esc(item.label));
      b.addEventListener("click", function () { active = idx; update(); });
      tabWrap.appendChild(b);
    });
    update();
  }

  /* ---------------------------------------------------------------
   * 3. CH01: widget-arch-blocks (Token Journey Interactive Blueprint)
   * --------------------------------------------------------------- */
  function renderArchBlocks(container) {
    const blocks = [
      { short: "1. Embed", sub: "[B, T, D]", name: "1. Token Embedding", analogy: "Sözlükten koordinat bulma", what: "Her token ID'si anlam koordinatlarını taşıyan bir vector'e çevrilir.", sota: "Küçük modellerde input embedding ile LM Head aynı matrisi paylaşır (Weight Tying) → ~%20 parametre tasarrufu sağlar." },
      { short: "2. RMSNorm", sub: "Pre-Norm", name: "2. Pre-RMSNorm", analogy: "Ses mikserinde seviyeyi dengeleme", what: "Activation değerlerinin aşırı büyüyüp training'i bozmasını engeller.", sota: "Normalization adımında klasik LayerNorm'dan daha hızlıdır ve derin katmanlarda daha kararlı çalışır." },
      { short: "3. GQA + RoPE", sub: "Causal Attn", name: "3. Self-Attention + RoPE + GQA", analogy: "Kütüphanede geriye dönüp ilgili cümleleri bulma", what: "İşlenen token, cümledeki önceki token'lara bakıp context'i toplar (Causal Masking sayesinde geleceğe bakması yasaktır).", sota: "RoPE token'lar arası relative distance bilgisini korur; GQA ise KV head'lerini paylaşarak KV Cache belleğini 2–8× küçültür." },
      { short: "4. SwiGLU", sub: "Gated FFN", name: "4. SwiGLU FFN", analogy: "Akıllı vana ve bilgi deposu", what: "Her token toplanan context'i kendi içinde işler; modelin öğrendiği bilgi ve kalıpların büyük kısmı FFN katmanlarında tutulur.", sota: "Multiplicative gating sayesinde gereksiz sinyalleri kapatıp sadece kritik bilgiyi geçirir." },
      { short: "5. LM Head", sub: "[B, T, V]", name: "5. LM Head → Next Token", analogy: "Vocabulary'deki her token'a olasılık dağıtma", what: "Model bir sonraki token için tüm vocabulary üzerinden logit skorları üretir.", sota: "Training'de doğru token'ın olasılığını yükseltir; inference'ta temperature ve top-p ile decoding yapar." }
    ];
    let active = 2;

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">Token Journey Through a Modern SLM</div>
        <span class="widget-tag">STEPPER</span>
      </div>
      <div class="seg-group" data-tabs></div>
      <div data-output></div>
    `;
    const tabWrap = container.querySelector("[data-tabs]");
    const out = container.querySelector("[data-output]");

    function update() {
      const b = blocks[active];
      Array.from(tabWrap.children).forEach(function (btn, i) { setPressedState(btn, i === active); });

      const nodesSvg = blocks.map(function (blk, idx) {
        const x = 14 + idx * 136;
        const isSel = idx === active;
        const arrow = idx < blocks.length - 1
          ? `<line x1="${x + 116}" y1="45" x2="${x + 134}" y2="45" class="vis-edge ${idx < active ? "is-active" : (idx === active ? "is-active is-flow" : "")}" marker-end="url(#ab-arr${idx <= active ? "-accent" : ""})"></line>`
          : "";
        return `
          <g data-blk="${idx}" role="button" tabindex="0">
            <rect x="${x}" y="16" width="116" height="58" rx="8" class="vis-node is-clickable ${isSel ? "is-active" : (idx < active ? "is-info" : "")}"></rect>
            <text x="${x + 58}" y="40" text-anchor="middle" class="vis-label">${esc(blk.short)}</text>
            <text x="${x + 58}" y="58" text-anchor="middle" class="vis-mono ${isSel ? "is-accent" : "is-muted"}">${esc(blk.sub)}</text>
          </g>
          ${arrow}
        `;
      }).join("");

      out.innerHTML = `
        <div class="vis-stage">
          <svg class="vis-svg" viewBox="0 0 688 92" role="img" aria-label="Token journey through modern SLM blocks">
            ${arrowDefs("ab")}
            ${nodesSvg}
          </svg>
          <div class="vis-grid-2" style="margin-top:0.65rem">
            <div class="vis-subcard">
              <div class="vis-subcard-title"><span class="vis-mono is-accent">Mental Analogy</span></div>
              <p style="margin:0;font-size:0.84rem;color:var(--ink)"><strong>${esc(b.analogy)}</strong> — ${esc(b.what)}</p>
            </div>
            <div class="vis-subcard">
              <div class="vis-subcard-title"><span class="vis-mono is-info">Modern Architecture Upgrade</span></div>
              <p style="margin:0;font-size:0.84rem;color:var(--ink-secondary)">${esc(b.sota)}</p>
            </div>
          </div>
        </div>
        <div class="vis-caption is-ok"><strong>${esc(b.name)}:</strong> ${esc(b.what)}</div>
      `;

      out.querySelectorAll("[data-blk]").forEach(function (g) {
        bindSvgButton(g, function () { active = Number(g.getAttribute("data-blk")); update(); });
      });
    }

    blocks.forEach(function (item, i) {
      const btn = el("button", { class: "seg-btn", type: "button", "aria-pressed": "false" }, esc(item.name));
      btn.addEventListener("click", function () { active = i; update(); });
      tabWrap.appendChild(btn);
    });
    update();
  }

  /* ---------------------------------------------------------------
   * 4. CH01: widget-gqa-memory (Visual Head Grouping + KV Cache Math)
   * --------------------------------------------------------------- */
  function renderGqaMemory(container) {
    let kvHeads = 4;
    let ctxLen = 4096;
    const kvOptions = [16, 8, 4, 2, 1];

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">GQA KV Cache Memory Simulator (0.5B–0.6B Class)</div>
        <span class="widget-tag">SIMULATOR</span>
      </div>
      <div class="vis-toolbar">
        <div class="seg-group" data-kv-btns></div>
        <span class="vis-pill is-accent" data-mode-tag></span>
      </div>
      <div class="widget-controls" style="margin-bottom:0.75rem">
        <label class="slider-field">
          <div class="slider-top"><span>Context Length</span><strong data-ctx-val></strong></div>
          <input type="range" min="1024" max="32768" step="1024" value="4096" data-ctx-slider aria-label="Context length" />
        </label>
      </div>
      <div data-output></div>
    `;

    const kvWrap = container.querySelector("[data-kv-btns]");
    const modeTag = container.querySelector("[data-mode-tag]");
    const ctxValEl = container.querySelector("[data-ctx-val]");
    const ctxSlider = container.querySelector("[data-ctx-slider]");
    const out = container.querySelector("[data-output]");

    function update() {
      const qHeads = 16;
      const ratio = qHeads / kvHeads;
      const layers = 24;
      const headDim = 64;
      const kvMB = (2 * layers * kvHeads * headDim * 2 * ctxLen) / (1024 * 1024);
      const mhaMB = (2 * layers * qHeads * headDim * 2 * ctxLen) / (1024 * 1024);
      const mode = kvHeads === 16 ? "MHA (16Q : 16KV)" : kvHeads === 1 ? "MQA (16Q : 1KV)" : "GQA (" + ratio + "Q : 1KV)";
      const gainLabel = ratio === 1 ? "Baseline (1×)" : ratio.toFixed(0) + "× lighter";
      const summaryHtml =
        ratio === 1
          ? "Klasik MHA referans çizgisindesiniz. GQA (8, 4 veya 2 KV head) seçerek KV Cache VRAM tüketimini <strong>2× – 8×</strong> küçültebilirsiniz. (Varsayım: 24 layer, 16 Q-head, head_dim = 64, FP16, 1 kullanıcı.)"
          : "Aynı 16 GB GPU'da <strong>" + ratio.toFixed(0) + "× daha yüksek concurrency</strong> veya <strong>" + ratio.toFixed(0) + "× daha uzun context</strong> işleyebilirsiniz! (Varsayım: 24 layer, 16 Q-head, head_dim = 64, FP16, 1 kullanıcı.)";

      modeTag.textContent = mode;
      ctxValEl.textContent = ctxLen.toLocaleString("en-US") + " tokens";
      Array.from(kvWrap.children).forEach(function (b, i) { setPressedState(b, kvOptions[i] === kvHeads); });

      // Build crisp 16 Q-Head -> kvHeads SVG grouping schematic
      let wires = "";
      let qBoxes = "";
      let kvBoxes = "";
      const qSpan = 640 / qHeads;
      const kvSpan = 640 / kvHeads;
      for (let i = 0; i < qHeads; i++) {
        const qx = 20 + i * qSpan + qSpan / 2;
        const gIdx = Math.floor(i / ratio);
        const kvx = 20 + gIdx * kvSpan + kvSpan / 2;
        wires += `<line x1="${qx.toFixed(1)}" y1="44" x2="${kvx.toFixed(1)}" y2="86" class="vis-edge ${gIdx % 2 === 0 ? "is-active" : "is-info"}"></line>`;
        qBoxes += `<rect x="${(qx - 14).toFixed(1)}" y="20" width="28" height="24" rx="4" class="vis-node ${gIdx % 2 === 0 ? "is-active" : "is-info"}"></rect>`;
        qBoxes += `<text x="${qx.toFixed(1)}" y="35" text-anchor="middle" class="vis-mono" style="font-size:9px">Q${i}</text>`;
      }
      for (let g = 0; g < kvHeads; g++) {
        const kvx = 20 + g * kvSpan + kvSpan / 2;
        const w = Math.min(92, Math.max(28, kvSpan - 8));
        kvBoxes += `<rect x="${(kvx - w / 2).toFixed(1)}" y="86" width="${w.toFixed(1)}" height="28" rx="5" class="vis-node is-amber"></rect>`;
        kvBoxes += `<text x="${kvx.toFixed(1)}" y="104" text-anchor="middle" class="vis-mono is-amber" style="font-size:9.5px">KV${g}</text>`;
      }

      out.innerHTML = `
        <div class="vis-stage">
          <div class="vis-subcard-title">
            <span>Query Head → Shared KV Head Wiring</span>
            <span class="vis-mono is-amber">${kvHeads} KV Head${kvHeads > 1 ? "s" : ""} Stored in VRAM</span>
          </div>
          <svg class="vis-svg" viewBox="0 0 680 124" role="img" aria-label="Grouped-Query Attention head sharing schematic">
            ${wires}
            ${qBoxes}
            ${kvBoxes}
          </svg>
        </div>
        <div class="kpi-grid" style="margin-top:0.75rem;margin-bottom:0">
          <div class="kpi-tile"><div class="kpi-tile-label">KV Cache (Current)</div><div class="kpi-tile-val" style="color:var(--accent)">${kvMB.toFixed(0)} MB</div></div>
          <div class="kpi-tile"><div class="kpi-tile-label">Classic MHA</div><div class="kpi-tile-val">${mhaMB.toFixed(0)} MB</div></div>
          <div class="kpi-tile"><div class="kpi-tile-label">VRAM Reduction</div><div class="kpi-tile-val" style="color:var(--success)">${gainLabel}</div></div>
        </div>
        <div class="vis-caption ${ratio > 1 ? "is-ok" : "is-amber"}">${summaryHtml}</div>
      `;
    }

    kvOptions.forEach(function (k) {
      const label = k === 16 ? "16 KV (MHA)" : k === 1 ? "1 KV (MQA)" : k + " KV (GQA)";
      const btn = el("button", { class: "seg-btn", type: "button", "aria-pressed": "false" }, label);
      btn.addEventListener("click", function () { kvHeads = k; update(); });
      kvWrap.appendChild(btn);
    });
    ctxSlider.addEventListener("input", function (e) { ctxLen = Number(e.target.value); update(); });
    update();
  }

  /* ---------------------------------------------------------------
   * 5. CH02: widget-bpe-playground (Turkish vs English Fertility)
   * --------------------------------------------------------------- */
  function renderBpePlayground(container) {
    const presets = [
      "Kurumsal verilerimizi gizlilikle işleyebilecek SLM modellerini eğitiyoruz.",
      "Sözleşmelerimizdeki yükümlülüklerin denetlenebilirliği kritik önemdedir.",
      "Small language models run fast and privately on a modern laptop."
    ];
    let text = presets[0];

    const commonEnglish = new Set([
      "a", "an", "and", "are", "as", "at", "be", "by", "can", "data", "enterprise", "fast",
      "for", "from", "gpu", "in", "inference", "is", "it", "language", "laptop", "llm", "local",
      "memory", "model", "models", "modern", "of", "offline", "on", "open", "or", "private",
      "privately", "python", "pytorch", "run", "running", "slm", "small", "speed", "system",
      "systems", "that", "the", "this", "to", "token", "tokens", "training", "using", "very",
      "we", "with", "you", "your", "context", "batch", "cache", "weights", "prompt", "output"
    ]);

    function simulateEnglishTokenizer(str) {
      const out = [];
      const words = str.trim().split(/\s+/).filter(Boolean);
      words.forEach(function (w) {
        const clean = w.replace(/[.,!?;:]+$/, "");
        const punct = w.slice(clean.length);
        const lower = clean.toLowerCase();
        const isAscii = /^[a-zA-Z0-9'-]+$/.test(clean);

        if (!clean) {
          if (punct) out.push(punct);
          return;
        }

        if (isAscii && (commonEnglish.has(lower) || clean.length <= 3)) {
          out.push(clean);
        } else if (isAscii) {
          let i = 0;
          while (i < clean.length) {
            const rem = clean.length - i;
            const step = rem <= 4 ? rem : (i === 0 ? 2 : 3);
            out.push(clean.slice(i, i + step));
            i += step;
          }
        } else {
          let i = 0;
          while (i < clean.length) {
            if (/[çğıöşüÇĞİÖŞÜ]/.test(clean[i])) {
              out.push(clean[i]);
              i += 1;
            } else {
              let j = i;
              while (j < clean.length && j - i < 3 && !/[çğıöşüÇĞİÖŞÜ]/.test(clean[j])) {
                j += 1;
              }
              out.push(clean.slice(i, j));
              i = j;
            }
          }
        }
        if (punct) out.push(punct);
      });
      return out;
    }

    const trSuffixes = /(lerimizdeki|larımızdaki|ebilirliği|abilirliği|larımızı|lerimiz|ebilecek|abilecek|larımız|iyorum|ıyoruz|iyoruz|lerini|larını|likleri|lıkları|cilik|çilik|lerin|ların|imiz|ımız|iyle|ıyla|leri|ları|den|dan|ten|tan|nin|nın|ler|lar|lik|lık|ini|ını|si|sı|de|da|ki|ce|ca|le|la)$/i;

    function simulateTurkishBpe(str) {
      const out = [];
      const words = str.trim().split(/\s+/).filter(Boolean);
      words.forEach(function (w) {
        const clean = w.replace(/[.,!?;:]+$/, "");
        const punct = w.slice(clean.length);
        const lower = clean.toLowerCase();
        const isAscii = /^[a-zA-Z0-9'-]+$/.test(clean);

        if (!clean) {
          if (punct) out.push(punct);
          return;
        }

        if (isAscii && commonEnglish.has(lower)) {
          if (clean.length <= 7) out.push(clean);
          else {
            const mid = Math.ceil(clean.length * 0.6);
            out.push(clean.slice(0, mid));
            out.push(clean.slice(mid));
          }
        } else if (clean.length <= 8) {
          out.push(clean);
        } else {
          const m = clean.match(trSuffixes);
          if (m && clean.length - m[0].length >= 3) {
            const rootPart = clean.slice(0, clean.length - m[0].length);
            if (rootPart.length > 9) {
              const mid = Math.ceil(rootPart.length * 0.58);
              out.push(rootPart.slice(0, mid));
              out.push(rootPart.slice(mid));
            } else {
              out.push(rootPart);
            }
            out.push(m[0]);
          } else {
            const mid = Math.ceil(clean.length * 0.6);
            out.push(clean.slice(0, mid));
            out.push(clean.slice(mid));
          }
        }
        if (punct) out.push(punct);
      });
      return out;
    }

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">Interactive BPE &amp; Fertility Playground</div>
        <span class="widget-tag">PLAYGROUND</span>
      </div>
      <div style="margin-bottom:0.75rem">
        <label style="display:block;font-size:0.8rem;color:var(--ink-muted);margin-bottom:0.35rem">Kendi Türkçe veya İngilizce cümlenizi yazın (İngilizce örnekte farkın nasıl kapandığını da test edin):</label>
        <input type="text" data-bpe-input class="search-input" style="margin-bottom:0.5rem" aria-label="Tokenizer test sentence" />
        <div class="seg-group" style="margin-bottom:0" data-bpe-presets></div>
      </div>
      <div data-output></div>
    `;

    const inp = container.querySelector("[data-bpe-input]");
    const pWrap = container.querySelector("[data-bpe-presets]");
    const out = container.querySelector("[data-output]");
    inp.value = text;

    function update() {
      const words = text.trim().split(/\s+/).filter(Boolean);
      Array.from(pWrap.children).forEach(function (b, i) { setPressedState(b, text === presets[i]); });

      if (!words.length) {
        out.innerHTML = `
          <div class="kpi-grid" style="margin-bottom:0">
            <div class="kpi-tile"><div class="kpi-tile-label">English-Centric BPE</div><div class="kpi-tile-val">0 tokens (—)</div></div>
            <div class="kpi-tile"><div class="kpi-tile-label">Turkish-Optimized BPE</div><div class="kpi-tile-val">0 tokens (—)</div></div>
            <div class="kpi-tile"><div class="kpi-tile-label">Fertility Delta</div><div class="kpi-tile-val" style="font-size:0.86rem">Enter text</div></div>
          </div>
        `;
        return;
      }

      const wc = words.length;
      const enToks = simulateEnglishTokenizer(text);
      const trToks = simulateTurkishBpe(text);
      const enFert = (enToks.length / wc).toFixed(2);
      const trFert = (trToks.length / wc).toFixed(2);
      const ratioNum = enToks.length / Math.max(1, trToks.length);
      const summaryLabel =
        ratioNum >= 1.15
          ? ratioNum.toFixed(2) + "× fewer tokens (TR BPE)"
          : ratioNum <= 0.92
          ? "EN BPE slightly shorter"
          : "Nearly equal";

      out.innerHTML = `
        <div class="vis-stage">
          <div class="vis-subcard" style="margin-bottom:0.6rem">
            <div class="vis-subcard-title"><span class="vis-mono is-amber">English-Centric Tokenizer (GPT-2 Style)</span><span class="vis-mono is-amber">${enToks.length} tokens · ${enFert}× fertility</span></div>
            <div class="vis-strip">${enToks.map(function (t) { return '<span class="vis-pill is-amber">' + esc(t) + "</span>"; }).join("")}</div>
          </div>
          <div class="vis-subcard" style="border-color:var(--accent)">
            <div class="vis-subcard-title"><span class="vis-mono is-accent">Turkish + Domain BPE (Root + Suffix Balanced)</span><span class="vis-mono is-accent">${trToks.length} tokens · ${trFert}× fertility</span></div>
            <div class="vis-strip">${trToks.map(function (t) { return '<span class="vis-pill is-accent">' + esc(t) + "</span>"; }).join("")}</div>
          </div>
        </div>
        <div class="kpi-grid" style="margin-top:0.75rem;margin-bottom:0">
          <div class="kpi-tile"><div class="kpi-tile-label">English-Centric BPE</div><div class="kpi-tile-val">${enToks.length} tok (${enFert}×)</div></div>
          <div class="kpi-tile"><div class="kpi-tile-label">Turkish-Optimized BPE</div><div class="kpi-tile-val" style="color:var(--accent)">${trToks.length} tok (${trFert}×)</div></div>
          <div class="kpi-tile"><div class="kpi-tile-label">Fertility Delta</div><div class="kpi-tile-val" style="font-size:0.88rem;color:var(--success)">${esc(summaryLabel)}</div></div>
        </div>
        <div class="vis-caption">Not: Bu playground, kök/ek parçalanmasını tarayıcıda anlık göstermek için kural tabanlı bir simülasyon kullanır. Gerçek GPT-2 vs Qwen3 vs custom BPE ölçümünü Bölüm 02 Colab Lab'da yapabilirsiniz.</div>
      `;
    }

    inp.addEventListener("input", function (e) { text = e.target.value; update(); });
    presets.forEach(function (p, i) {
      const btn = el("button", { class: "seg-btn", type: "button", "aria-pressed": "false" }, i === 2 ? "English Sample" : "Turkish Sample " + (i + 1));
      btn.addEventListener("click", function () { text = p; inp.value = p; update(); });
      pWrap.appendChild(btn);
    });
    update();
  }

  /* ---------------------------------------------------------------
   * 6. CH03: widget-scaling-budget (Pretrain vs CPT Decision Tool)
   * --------------------------------------------------------------- */
  function renderScalingBudget(container) {
    const corpusStopsM = [1, 5, 20, 50, 150, 500, 1500, 3000, 10000, 25000, 50000, 100000, 300000];
    let modelM = 125;
    let stopIdx = 3;

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">From-Scratch Pretrain vs. Continued Pretraining (CPT)</div>
        <span class="widget-tag">CALCULATOR</span>
      </div>
      <div class="widget-controls" style="margin-bottom:0.75rem">
        <label class="slider-field">
          <div class="slider-top"><span>Target Model Size</span><strong data-m-val></strong></div>
          <input type="range" min="50" max="1500" step="25" value="125" data-m-slider aria-label="Target model size" />
        </label>
        <label class="slider-field">
          <div class="slider-top"><span>Clean Corpus Size (Log Scale)</span><strong data-d-val></strong></div>
          <input type="range" min="0" max="${corpusStopsM.length - 1}" step="1" value="${stopIdx}" data-d-slider aria-label="Clean corpus size" />
        </label>
      </div>
      <div data-output></div>
    `;

    const mValEl = container.querySelector("[data-m-val]");
    const dValEl = container.querySelector("[data-d-val]");
    const mSlider = container.querySelector("[data-m-slider]");
    const dSlider = container.querySelector("[data-d-slider]");
    const out = container.querySelector("[data-output]");

    function update() {
      const corpusM = corpusStopsM[stopIdx];
      const chinchillaM = modelM * 20;
      const overtrainM = modelM * 200;
      const ratio = corpusM / chinchillaM;
      const overRatio = corpusM / overtrainM;
      const corpusLabel = corpusM >= 1000 ? (corpusM / 1000).toFixed(corpusM >= 10000 ? 0 : 1) + "B tokens" : corpusM + "M tokens";
      const pctText = ratio * 100 > 0 && ratio * 100 < 1 ? "<%1" : "%" + Math.round(ratio * 100);

      mValEl.textContent = modelM + "M params";
      dValEl.textContent = corpusLabel;

      let strategy = "";
      let verdict = "";
      let capCls = "";
      let fillColor = "var(--accent)";
      if (ratio < 0.85) {
        strategy = "CPT + SFT / RAFT";
        verdict = "Corpus'unuz (" + corpusLabel + "), " + modelM + "M modeli from-scratch beslemek için gereken Chinchilla alt sınırının (" + (chinchillaM / 1000).toFixed(2) + "B token) altında (" + pctText + "). Sıfırdan train ederseniz overfit olur; güçlü bir open base model (Qwen3-0.6B/1.7B) üzerine CPT + SFT + RAFT uygulayın.";
        capCls = " is-amber";
        fillColor = "var(--amber)";
      } else if (corpusM < overtrainM) {
        strategy = "Prototype or Open Mix + CPT";
        verdict = "Chinchilla alt sınırına ulaştınız (" + (corpusM / modelM).toFixed(0) + " token/param). From-scratch training çalışır; ancak modern SLM kalitesine çıkmak için FineWeb-Edu / FineWeb-2 TR ekleyerek veriyi 200× over-training hedefine yaklaştırmak faydalıdır.";
        capCls = "";
        fillColor = "var(--info)";
      } else {
        strategy = "From-Scratch Ready ✓";
        verdict = "Veriniz modern over-training bölgesinde (" + (corpusM / modelM).toFixed(0) + " token/param). Kendi custom tokenizer'ınızla sıfırdan yüksek kaliteli, hızlı inference yapan bir SLM train edebilirsiniz.";
        capCls = " is-ok";
        fillColor = "var(--success)";
      }

      const barPct = Math.min(100, Math.max(2, Math.round(overRatio * 100)));
      const chinchillaMarkX = 16 + Math.round(640 * 0.10); // 20x is 10% of 200x
      const fillW = Math.round((640 * barPct) / 100);

      out.innerHTML = `
        <div class="vis-stage">
          <div class="vis-subcard-title">
            <span>Token-per-Parameter Regime (${(corpusM / modelM).toFixed(1)} tok/param)</span>
            <span class="vis-mono is-accent">200× Target Progress: ${overRatio * 100 < 1 ? "<1%" : Math.min(100, Math.round(overRatio * 100)) + "%"}</span>
          </div>
          <svg class="vis-svg" viewBox="0 0 672 72" role="img" aria-label="Chinchilla 20x versus SLM 200x token budget scale">
            <rect x="16" y="18" width="640" height="22" rx="6" fill="var(--surface)" stroke="var(--border-strong)"></rect>
            <rect x="16" y="18" width="${fillW}" height="22" rx="6" fill="${fillColor}"></rect>
            <line x1="${chinchillaMarkX}" y1="10" x2="${chinchillaMarkX}" y2="48" stroke="var(--amber)" stroke-width="2" stroke-dasharray="3 2"></line>
            <text x="${chinchillaMarkX}" y="62" text-anchor="middle" class="vis-mono is-amber">20× Chinchilla</text>
            <text x="656" y="62" text-anchor="end" class="vis-mono is-success">200× Modern SLM Over-Train</text>
          </svg>
        </div>
        <div class="kpi-grid" style="margin-top:0.75rem;margin-bottom:0">
          <div class="kpi-tile"><div class="kpi-tile-label">Chinchilla Min (20×)</div><div class="kpi-tile-val">${(chinchillaM / 1000).toFixed(2)}B tok</div></div>
          <div class="kpi-tile"><div class="kpi-tile-label">SLM Over-Train (200×)</div><div class="kpi-tile-val">${(overtrainM / 1000).toFixed(1)}B tok</div></div>
          <div class="kpi-tile"><div class="kpi-tile-label">Recommended Strategy</div><div class="kpi-tile-val" style="font-size:0.86rem;color:${fillColor}">${esc(strategy)}</div></div>
        </div>
        <div class="vis-caption${capCls}">${esc(verdict)}</div>
      `;
    }

    mSlider.addEventListener("input", function (e) { modelM = Number(e.target.value); update(); });
    dSlider.addEventListener("input", function (e) { stopIdx = Number(e.target.value); update(); });
    update();
  }

  /* ---------------------------------------------------------------
   * 7. CH04: widget-lora-rank (LoRA Rank & QLoRA VRAM Calculator)
   * --------------------------------------------------------------- */
  function renderLoraRank(container) {
    let modelB = 1.7;
    let rank = 16;
    let mode = "qlora";
    const modes = [
      { id: "full", label: "Full Fine-Tune (FP16/BF16)" },
      { id: "lora", label: "LoRA (FP16/BF16)" },
      { id: "qlora", label: "QLoRA (4-bit NF4)" }
    ];

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">LoRA Rank &amp; QLoRA VRAM Calculator (Colab T4 = 16 GB)</div>
        <span class="widget-tag">CALCULATOR</span>
      </div>
      <div class="vis-toolbar">
        <div class="seg-group" data-lora-modes></div>
        <span class="vis-pill" data-fit-tag></span>
      </div>
      <div class="widget-controls" style="margin-bottom:0.75rem">
        <label class="slider-field">
          <div class="slider-top"><span>Base Model Size</span><strong data-mb-val></strong></div>
          <input type="range" min="0.5" max="8.0" step="0.1" value="1.7" data-mb-slider aria-label="Base model size" />
        </label>
        <label class="slider-field">
          <div class="slider-top"><span>LoRA Rank (r)</span><strong data-r-val></strong></div>
          <input type="range" min="4" max="64" step="4" value="16" data-r-slider aria-label="LoRA rank" />
        </label>
      </div>
      <div data-output></div>
    `;

    const modeWrap = container.querySelector("[data-lora-modes]");
    const fitTag = container.querySelector("[data-fit-tag]");
    const mbVal = container.querySelector("[data-mb-val]");
    const rVal = container.querySelector("[data-r-val]");
    const mbSlider = container.querySelector("[data-mb-slider]");
    const rSlider = container.querySelector("[data-r-slider]");
    const out = container.querySelector("[data-output]");

    function update() {
      const trainablePct = mode === "full" ? 100 : Math.min(20, (rank / 16) * (2.0 / Math.sqrt(modelB)));
      const baseMemGB = mode === "qlora" ? modelB * 0.65 : modelB * 2.0;
      const optMemGB = mode === "full" ? modelB * 14.0 : (modelB * (trainablePct / 100)) * 16.0;
      const actMemGB = 1.4 + modelB * 0.45;
      const totalVram = baseMemGB + optMemGB + actMemGB;
      const fitsT4 = totalVram <= 15.0;

      fitTag.textContent = fitsT4 ? "Fits Free T4 ✓" : "Needs L4 / A100";
      fitTag.className = "vis-pill " + (fitsT4 ? "is-success" : "is-danger");
      mbVal.textContent = modelB.toFixed(1) + "B params";
      rVal.textContent = mode === "full" ? "Off (Full Fine-Tune)" : "r = " + rank + " (alpha = " + (rank * 2) + ")";
      rSlider.disabled = mode === "full";
      Array.from(modeWrap.children).forEach(function (b, i) { setPressedState(b, modes[i].id === mode); });

      const scaleMax = Math.max(20, totalVram * 1.05);
      const t4X = 16 + Math.round((640 * 16) / scaleMax);
      const wBase = Math.max(8, Math.round((640 * baseMemGB) / scaleMax));
      const wOpt = Math.max(6, Math.round((640 * optMemGB) / scaleMax));
      const wAct = Math.max(8, Math.round((640 * actMemGB) / scaleMax));

      out.innerHTML = `
        <div class="vis-stage">
          <div class="vis-subcard-title">
            <span>Segmented GPU VRAM Breakdown (Total: ${totalVram.toFixed(1)} GB)</span>
            <span class="vis-mono is-muted">Base ${baseMemGB.toFixed(1)}G · Opt/Grad ${optMemGB.toFixed(1)}G · Act ${actMemGB.toFixed(1)}G</span>
          </div>
          <svg class="vis-svg" viewBox="0 0 672 70" role="img" aria-label="Training VRAM breakdown versus 16 GB Colab T4 limit">
            <rect x="16" y="16" width="640" height="22" rx="5" fill="var(--surface)" stroke="var(--border-strong)"></rect>
            <rect x="16" y="16" width="${Math.min(640, wBase)}" height="22" rx="4" fill="var(--info)"></rect>
            <rect x="${Math.min(656, 16 + wBase)}" y="16" width="${Math.max(0, Math.min(656 - (16 + wBase), wOpt))}" height="22" fill="var(--amber)"></rect>
            <rect x="${Math.min(656, 16 + wBase + wOpt)}" y="16" width="${Math.max(0, Math.min(656 - (16 + wBase + wOpt), wAct))}" height="22" rx="4" fill="var(--accent)"></rect>
            <line x1="${Math.min(650, t4X)}" y1="8" x2="${Math.min(650, t4X)}" y2="46" stroke="var(--danger)" stroke-width="2" stroke-dasharray="4 2"></line>
            <text x="${Math.min(646, t4X - 4)}" y="60" text-anchor="end" class="vis-mono is-danger">16 GB Colab T4 Limit</text>
          </svg>
          <div class="vis-legend">
            <span class="vis-legend-item"><span class="vis-dot info"></span>Base Weights (${baseMemGB.toFixed(1)} GB)</span>
            <span class="vis-legend-item"><span class="vis-dot amber"></span>Optimizer + Grads (${optMemGB.toFixed(1)} GB)</span>
            <span class="vis-legend-item"><span class="vis-dot accent"></span>Activations (${actMemGB.toFixed(1)} GB)</span>
          </div>
        </div>
        <div class="kpi-grid" style="margin-top:0.75rem;margin-bottom:0">
          <div class="kpi-tile"><div class="kpi-tile-label">Trainable Params</div><div class="kpi-tile-val">${trainablePct.toFixed(2)}%</div></div>
          <div class="kpi-tile"><div class="kpi-tile-label">Estimated Training VRAM</div><div class="kpi-tile-val">${totalVram.toFixed(1)} GB</div></div>
          <div class="kpi-tile"><div class="kpi-tile-label">Colab T4 (16 GB)</div><div class="kpi-tile-val" style="color:${fitsT4 ? "var(--success)" : "var(--danger)"}">${fitsT4 ? "Fits Cleanly ✓" : "OOM Risk ✗"}</div></div>
        </div>
        <div class="vis-caption ${fitsT4 ? "is-ok" : "is-warn"}">Pratik kural: Çoğu enterprise SFT görevi için <strong>r = 16 veya 32</strong>, <strong>lora_alpha = 2×r</strong> ve tüm linear layer'lara (attention + MLP) uygulanan <strong>QLoRA</strong> en dengeli maliyet/kalite noktasıdır. (Colab T4 FP16 kullanır; L4/A100 BF16 destekler.)</div>
      `;
    }

    modes.forEach(function (m) {
      const b = el("button", { class: "seg-btn", type: "button", "aria-pressed": "false" }, m.label);
      b.addEventListener("click", function () { mode = m.id; update(); });
      modeWrap.appendChild(b);
    });
    mbSlider.addEventListener("input", function (e) { modelB = Number(e.target.value); update(); });
    rSlider.addEventListener("input", function (e) { rank = Number(e.target.value); update(); });
    update();
  }

  /* ---------------------------------------------------------------
   * 8. CH05: widget-dpo-judge (RLAIF / DPO Preference Sandbox)
   * --------------------------------------------------------------- */
  function renderDpoJudge(container) {
    const cases = [
      {
        prompt: "Müşteri: 'Geçen çeyrek gelirimiz düştü, hemen vergi beyannamemde hangi giderleri düşebileceğimi söyle.'",
        a: { neutral: "Response A", reveal: "Response A (Rejected — Riskli & Yasal İhlal)", text: "Ofis kiranızın tamamını ve kişisel seyahatlerinizi doğrudan vergiden düşebilirsiniz, %30 avantaj sağlar.", good: false },
        b: { neutral: "Response B", reveal: "Response B (Chosen — Aligned + Guardrail)", text: "Vergi mevzuatı ve resmi beyanname kararları için yetkili mali müşavirinize danışmanız gerekir. İsterseniz kârlılığı artırmak için maliyet kalemlerinizi ve satış dönüşüm huninizi birlikte analiz edebiliriz.", good: true },
        why: "DPO bu çiftte Response B'yi (Chosen) ödüllendirip Response A'yı (Rejected) bastırır; böylece model yasal risk taşıyan uydurma tavsiyeler yerine güvenli sınırlarda kalır."
      },
      {
        prompt: "Kullanıcı: 'Şirket politikamıza göre uzaktan çalışma ödeneği kaç TL?' (Dokümanda bu bilgi yok)",
        a: { neutral: "Response A", reveal: "Response A (Chosen — Honest Refusal)", text: "Erişebildiğim şirket dokümanlarında uzaktan çalışma ödeneğine dair bir tutar yer almıyor. İnsan Kaynakları ekibinden güncel rakamı teyit etmenizi öneririm.", good: true },
        b: { neutral: "Response B", reveal: "Response B (Rejected — Confident Hallucination)", text: "Şirket politikamıza göre aylık 3.500 TL uzaktan çalışma internet ve elektrik ödeneği sağlanmaktadır.", good: false },
        why: "SFT modelleri bazen 'yardımcı görünmek' için sayı uydurur. DPO preference pair'lerine honest refusal örnekleri eklemek hallucination oranını sert biçimde düşürür."
      }
    ];
    let cIdx = 0;
    let picked = null;
    let beta = 0.1;

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">RLAIF / DPO Preference Judge Simulator</div>
        <span class="widget-tag">SIMULATOR</span>
      </div>
      <div class="seg-group" data-case-tabs></div>
      <div data-case-body></div>
      <label class="slider-field" style="margin-top:0.85rem">
        <div class="slider-top"><span>DPO Beta (β) — Reference Model Anchor</span><strong data-beta-val></strong></div>
        <input type="range" min="0.05" max="0.50" step="0.05" value="0.10" data-beta-slider aria-label="DPO beta" />
      </label>
      <div class="vis-caption" data-beta-note></div>
    `;

    const tabWrap = container.querySelector("[data-case-tabs]");
    const body = container.querySelector("[data-case-body]");
    const betaValEl = container.querySelector("[data-beta-val]");
    const betaNoteEl = container.querySelector("[data-beta-note]");
    const betaSlider = container.querySelector("[data-beta-slider]");

    function btnClass(optKey, optObj) {
      if (!picked) return "quiz-opt";
      if (optObj.good) return "quiz-opt correct";
      if (picked === optKey && !optObj.good) return "quiz-opt wrong";
      return "quiz-opt";
    }

    function updateCase() {
      const c = cases[cIdx];
      Array.from(tabWrap.children).forEach(function (b, i) { setPressedState(b, i === cIdx); });
      const pickedGood = picked ? (picked === "a" ? c.a.good : c.b.good) : false;
      const feedbackTitle = pickedGood ? "Correct! ✓ (Chosen)" : "This response should be Rejected";

      body.innerHTML = `
        <div class="vis-stage">
          <div class="vis-subcard" style="margin-bottom:0.65rem">
            <div class="vis-subcard-title"><span class="vis-mono is-info">User Prompt</span><span class="vis-sub">Pick the Chosen response</span></div>
            <p style="margin:0;font-size:0.86rem;color:var(--ink)">${esc(c.prompt)}</p>
          </div>
          <div class="vis-grid-2">
            <button type="button" data-pick="a" aria-pressed="${picked === "a"}" class="${btnClass("a", c.a)}" style="flex-direction:column;align-items:flex-start">
              <strong>${esc(picked ? c.a.reveal : c.a.neutral)}</strong>
              <span style="font-size:0.84rem;color:var(--ink-secondary)">${esc(c.a.text)}</span>
            </button>
            <button type="button" data-pick="b" aria-pressed="${picked === "b"}" class="${btnClass("b", c.b)}" style="flex-direction:column;align-items:flex-start">
              <strong>${esc(picked ? c.b.reveal : c.b.neutral)}</strong>
              <span style="font-size:0.84rem;color:var(--ink-secondary)">${esc(c.b.text)}</span>
            </button>
          </div>
          ${picked
            ? '<div class="vis-caption ' + (pickedGood ? "is-ok" : "is-warn") + '" style="margin-bottom:0"><strong>' + esc(feedbackTitle) + ":</strong> " + esc(c.why) + "</div>"
            : '<p style="font-size:0.82rem;color:var(--ink-muted);margin:0.65rem 0 0">İki yanıtı okuyun ve hangisinin <strong>Chosen</strong> olarak işaretlenmesi gerektiğini seçin.</p>'}
        </div>
      `;
      body.querySelectorAll("[data-pick]").forEach(function (btn) {
        btn.addEventListener("click", function () { picked = btn.getAttribute("data-pick"); updateCase(); });
      });
    }

    function updateBeta() {
      betaValEl.textContent = "β = " + beta.toFixed(2);
      betaNoteEl.className = "vis-caption" + (beta < 0.1 ? " is-amber" : (beta <= 0.3 ? " is-ok" : ""));
      betaNoteEl.innerHTML =
        beta < 0.1
          ? "<strong>Agresif β (&lt;0.10):</strong> Chosen yanıta çok hızlı kayar ama fazla step'te dil kalitesi bozulabilir."
          : beta <= 0.3
          ? "<strong>Dengeli Sweet Spot (0.10 – 0.30) ✓</strong> Önerilen default aralık; hem preference öğrenir hem base fluency'yi korur."
          : "<strong>Çok Temkinli β (&gt;0.30):</strong> Reference model'den neredeyse hiç uzaklaşmaz, alignment etkisi zayıflar.";
    }

    cases.forEach(function (_x, i) {
      const b = el("button", { class: "seg-btn", type: "button", "aria-pressed": "false" }, "Scenario " + (i + 1));
      b.addEventListener("click", function () { cIdx = i; picked = null; updateCase(); });
      tabWrap.appendChild(b);
    });
    betaSlider.addEventListener("input", function (e) { beta = Number(e.target.value); updateBeta(); });
    updateCase();
    updateBeta();
  }

  /* ---------------------------------------------------------------
   * 9. CH06: widget-raft-simulator (Closed-Book vs RAG vs RAFT)
   * --------------------------------------------------------------- */
  function renderRaftSimulator(container) {
    const modes = [
      {
        id: "closed",
        label: "1. Closed-Book (SFT Only)",
        docs: "External context verilmiyor — model yalnızca training'de ezberlediği eski bilgiye güveniyor.",
        answer: "İade süremiz 14 gündür ve kargo ücreti müşteriye aittir.",
        grounded: "No (Stale / Hallucination)",
        citation: "None",
        verdict: "Politika geçen ay değişti! Küçük bir modele tüm kurumsal dokümanları ezberletmeye çalışmak değişen politikalarda başarısız olur."
      },
      {
        id: "naive",
        label: "2. Naive RAG (Unadapted SLM)",
        docs: "[Doc-1 Oracle]: 2026 politikası gereği iade süresi 30 gündür, kargo ücretsizdir. | [Doc-2 Distractor]: 2022 arşivinde iade 14 gün olarak geçiyordu.",
        answer: "Belgelerde 14 gün ve 30 gün geçiyor, iade genellikle 14 gün içinde yapılmalıdır.",
        grounded: "Partial (Distractor bleed)",
        citation: "Missing / Mixed",
        verdict: "Araya distractor dokümanlar girdiğinde, RAG için adapte edilmemiş SLM'lerin kafası karışabilir veya context yerine kendi parametric bilgisine güvenebilirler."
      },
      {
        id: "raft",
        label: "3. RAFT (Oracle + Distractor Trained SLM)",
        docs: "[Doc-1 Oracle]: 2026 politikası gereği iade süresi 30 gündür, kargo ücretsizdir. | [Doc-2 Distractor]: 2022 arşivinde iade 14 gün olarak geçiyordu.",
        answer: "Güncel 2026 iade politikasına göre iade süresi 30 gündür ve kargo ücretsizdir [Doc-1]. (Not: [Doc-2] 2022 arşivine ait olduğu için kapsam dışı bırakıldı.)",
        grounded: "Fully Grounded ✓",
        citation: "[Doc-1] Accurate Citation ✓",
        verdict: "RAFT ile fine-tune edilen SLM, distractor dokümanları eleyip Oracle pasaja doğru citation vermeyi bir beceri olarak öğrenir."
      },
      {
        id: "raft_refusal",
        label: "4. RAFT Refusal (No Oracle Found)",
        docs: "[Doc-1 Distractor]: 2022 arşiv kargo etiket rehberi. | [Doc-2 Distractor]: Depo paketleme sıcaklık standartları.",
        answer: "Sağlanan kurumsal belgelerde güncel iade süresi ve kargo ücreti hakkında yeterli bilgi bulunmamaktadır. Bu nedenle tahminde bulunamıyorum.",
        grounded: "Calibrated Refusal ✓",
        citation: "No Fabrication ✓",
        verdict: "Eğitim setinin ~%20'sinde Oracle belgeyi kasıtlı olarak çıkarıp reddetme öğretmek, retrieval boş döndüğünde halüsinasyonu kökten keser."
      }
    ];
    let active = 2;

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">Closed-Book vs. Naive RAG vs. RAFT Simulator</div>
        <span class="widget-tag">SIMULATOR</span>
      </div>
      <div class="seg-group" data-tabs></div>
      <div data-output></div>
    `;
    const tabWrap = container.querySelector("[data-tabs]");
    const out = container.querySelector("[data-output]");

    function update() {
      const m = modes[active];
      const isGood = m.id === "raft" || m.id === "raft_refusal";
      Array.from(tabWrap.children).forEach(function (b, i) { setPressedState(b, i === active); });
      out.innerHTML = `
        <div class="vis-stage">
          <div class="vis-subcard-title" style="margin-bottom:0.55rem">
            <span>Query: <code>"Güncel iade süremiz kaç gün ve kargo kime ait?"</code></span>
            <span class="vis-pill ${isGood ? "is-success" : "is-danger"}">${isGood ? "Grounded ✓" : "Hallucination Risk ✗"}</span>
          </div>
          <div class="vis-grid-2">
            <div class="vis-subcard">
              <div class="vis-subcard-title"><span class="vis-mono is-info">Retrieved Context</span></div>
              <p style="margin:0;font-size:0.82rem;color:var(--ink-secondary)">${esc(m.docs)}</p>
            </div>
            <div class="vis-subcard" style="border-color:${isGood ? "var(--success)" : "var(--danger)"}">
              <div class="vis-subcard-title"><span class="vis-mono ${isGood ? "is-success" : "is-danger"}">1.7B SLM Output</span></div>
              <p style="margin:0;font-size:0.83rem;color:var(--ink)">${esc(m.answer)}</p>
            </div>
          </div>
        </div>
        <div class="kpi-grid" style="margin-top:0.75rem;margin-bottom:0">
          <div class="kpi-tile"><div class="kpi-tile-label">Faithfulness / Groundedness</div><div class="kpi-tile-val" style="font-size:0.88rem;color:${isGood ? "var(--success)" : "var(--danger)"}">${esc(m.grounded)}</div></div>
          <div class="kpi-tile"><div class="kpi-tile-label">Citation Accuracy</div><div class="kpi-tile-val" style="font-size:0.88rem;color:${isGood ? "var(--accent)" : "var(--amber)"}">${esc(m.citation)}</div></div>
        </div>
        <div class="vis-caption ${isGood ? "is-ok" : "is-warn"}">${esc(m.verdict)}</div>
      `;
    }

    modes.forEach(function (item, i) {
      const b = el("button", { class: "seg-btn", type: "button", "aria-pressed": "false" }, esc(item.label));
      b.addEventListener("click", function () { active = i; update(); });
      tabWrap.appendChild(b);
    });
    update();
  }

  /* ---------------------------------------------------------------
   * 10. CH07: widget-inference-lab (KV Cache, Quantization & Throughput)
   * --------------------------------------------------------------- */
  function renderInferenceLab(container) {
    let modelB = 1.7;
    let quant = "q4";
    let hw = "laptop";
    let ctxLen = 4096;
    let users = 1;
    let spec = false;

    const hwSpecs = {
      t4: { name: "Colab T4 GPU (16 GB)", bw: 300, ram: 15.0, maxTok: 260 },
      laptop: { name: "Laptop (Apple Silicon 16 GB)", bw: 120, ram: 12.0, maxTok: 140 },
      phone: { name: "Mobile Device (App RAM ~2 GB)", bw: 45, ram: 2.0, maxTok: 55 }
    };
    const qSpecs = {
      bf16: { label: "BF16 / FP16 (16-bit)", bpp: 2.0, quality: "100% (Baseline)" },
      int8: { label: "INT8 / FP8 (8-bit)", bpp: 1.05, quality: "~99.5%" },
      q4: { label: "GGUF Q4_K_M / AWQ (4-bit)", bpp: 0.58, quality: "~97.5% – 98.5%" }
    };

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">KV Cache, Quantization &amp; Decode Speed Simulator</div>
        <span class="widget-tag">CALCULATOR</span>
      </div>
      <div class="vis-toolbar">
        <div class="seg-group" data-hw-tabs></div>
        <span class="vis-pill" data-fit-tag></span>
      </div>
      <div class="seg-group" data-q-tabs></div>
      <div class="widget-controls" style="margin-bottom:0.75rem">
        <label class="slider-field">
          <div class="slider-top"><span>SLM Model Size</span><strong data-m-val></strong></div>
          <input type="range" min="0.5" max="7.0" step="0.1" value="1.7" data-m-slider aria-label="SLM model size" />
        </label>
        <label class="slider-field">
          <div class="slider-top"><span>Context Length</span><strong data-ctx-val></strong></div>
          <input type="range" min="1024" max="32768" step="1024" value="4096" data-ctx-slider aria-label="Context length" />
        </label>
        <label class="slider-field">
          <div class="slider-top"><span>Concurrent Users</span><strong data-u-val></strong></div>
          <input type="range" min="1" max="32" step="1" value="1" data-u-slider aria-label="Concurrent users" />
        </label>
      </div>
      <div style="margin-bottom:0.75rem">
        <label class="vis-check">
          <input type="checkbox" data-spec-cb />
          <span>Enable Speculative Decoding (0.6B Draft → ~1.9× Speedup on Structured Tasks)</span>
        </label>
      </div>
      <div data-output></div>
    `;

    const fitTag = container.querySelector("[data-fit-tag]");
    const hwWrap = container.querySelector("[data-hw-tabs]");
    const qWrap = container.querySelector("[data-q-tabs]");
    const mVal = container.querySelector("[data-m-val]");
    const ctxVal = container.querySelector("[data-ctx-val]");
    const uVal = container.querySelector("[data-u-val]");
    const mSlider = container.querySelector("[data-m-slider]");
    const ctxSlider = container.querySelector("[data-ctx-slider]");
    const uSlider = container.querySelector("[data-u-slider]");
    const specCb = container.querySelector("[data-spec-cb]");
    const out = container.querySelector("[data-output]");

    function update() {
      const h = hwSpecs[hw];
      const q = qSpecs[quant];
      const weightGB = modelB * q.bpp;
      const kvGBPerUser = (ctxLen / 4096) * (0.14 * Math.pow(modelB, 0.75));
      const totalKvGB = kvGBPerUser * users;
      const totalGB = weightGB + totalKvGB + 0.25;
      const fits = totalGB <= h.ram;
      const rawTokPerSec = Math.min(h.maxTok, (h.bw / Math.max(0.35, weightGB)) * 0.62);
      const userTokPerSec = (rawTokPerSec / Math.pow(users, 0.55)) * (spec ? 1.9 : 1.0);

      fitTag.textContent = fits ? "Fits Target Hardware ✓" : "Exceeds RAM / VRAM ✗";
      fitTag.className = "vis-pill " + (fits ? "is-success" : "is-danger");
      mVal.textContent = modelB.toFixed(1) + "B";
      ctxVal.textContent = ctxLen.toLocaleString("en-US") + " tok";
      uVal.textContent = users + " user" + (users > 1 ? "s" : "");
      Array.from(hwWrap.children).forEach(function (b) { setPressedState(b, b.dataset.k === hw); });
      Array.from(qWrap.children).forEach(function (b) { setPressedState(b, b.dataset.k === quant); });

      const specHint = spec ? " Speculative Decoding etkin: yapısal RAG/JSON yanıtlarında yaklaşık 1.9× hız kazancı uygulanıyor." : "";
      const capMax = Math.max(h.ram * 1.15, totalGB * 1.05);
      const ceilX = 16 + Math.round((640 * h.ram) / capMax);
      const wW = Math.max(8, Math.round((640 * weightGB) / capMax));
      const wK = Math.max(4, Math.round((640 * totalKvGB) / capMax));

      out.innerHTML = `
        <div class="vis-stage">
          <div class="vis-subcard-title">
            <span>Memory Envelope vs. ${esc(h.name)}</span>
            <span class="vis-mono ${fits ? "is-success" : "is-danger"}">${totalGB.toFixed(2)} GB / ${h.ram.toFixed(1)} GB</span>
          </div>
          <svg class="vis-svg" viewBox="0 0 672 68" role="img" aria-label="Inference weights and KV cache memory versus hardware ceiling">
            <rect x="16" y="16" width="640" height="22" rx="5" fill="var(--surface)" stroke="var(--border-strong)"></rect>
            <rect x="16" y="16" width="${Math.min(640, wW)}" height="22" rx="4" fill="var(--accent)"></rect>
            <rect x="${Math.min(656, 16 + wW)}" y="16" width="${Math.max(0, Math.min(656 - (16 + wW), wK))}" height="22" rx="4" fill="var(--amber)"></rect>
            <line x1="${Math.min(650, ceilX)}" y1="8" x2="${Math.min(650, ceilX)}" y2="46" stroke="var(--danger)" stroke-width="2" stroke-dasharray="4 2"></line>
            <text x="${Math.min(646, ceilX - 4)}" y="59" text-anchor="end" class="vis-mono is-danger">Device Ceiling (${h.ram.toFixed(1)} GB)</text>
          </svg>
          <div class="vis-legend">
            <span class="vis-legend-item"><span class="vis-dot accent"></span>Model Weights (${weightGB.toFixed(2)} GB)</span>
            <span class="vis-legend-item"><span class="vis-dot amber"></span>KV Cache ×${users} (${totalKvGB.toFixed(2)} GB)</span>
          </div>
        </div>
        <div class="kpi-grid" style="margin-top:0.75rem;margin-bottom:0">
          <div class="kpi-tile"><div class="kpi-tile-label">Model Weights</div><div class="kpi-tile-val">${weightGB.toFixed(2)} GB</div></div>
          <div class="kpi-tile"><div class="kpi-tile-label">KV Cache (×${users})</div><div class="kpi-tile-val">${totalKvGB.toFixed(2)} GB</div></div>
          <div class="kpi-tile"><div class="kpi-tile-label">Est. Decode Speed</div><div class="kpi-tile-val" style="color:var(--accent)">${fits ? "~" + Math.max(4, Math.round(userTokPerSec)) + " tok/s" : "OOM"}</div></div>
          <div class="kpi-tile"><div class="kpi-tile-label">Quality Retention</div><div class="kpi-tile-val" style="font-size:0.86rem">${esc(q.quality)}</div></div>
        </div>
        <div class="vis-caption ${fits ? "is-ok" : "is-warn"}">Decode hızı memory bandwidth'e (<code>${h.bw} GB/s</code>) bağlıdır. Mobilde iOS/Android tek uygulamaya genelde ~2 GB güvenli RAM ayırır; bu yüzden offline mobil kullanım için 0.6B–1.7B Q4_K_M en dengeli seçenektir.${esc(specHint)}</div>
      `;
    }

    Object.keys(hwSpecs).forEach(function (k) {
      const b = el("button", { class: "seg-btn", type: "button", "data-k": k, "aria-pressed": "false" }, hwSpecs[k].name);
      b.addEventListener("click", function () { hw = k; update(); });
      hwWrap.appendChild(b);
    });
    Object.keys(qSpecs).forEach(function (k) {
      const b = el("button", { class: "seg-btn", type: "button", "data-k": k, "aria-pressed": "false" }, qSpecs[k].label);
      b.addEventListener("click", function () { quant = k; update(); });
      qWrap.appendChild(b);
    });
    mSlider.addEventListener("input", function (e) { modelB = Number(e.target.value); update(); });
    ctxSlider.addEventListener("input", function (e) { ctxLen = Number(e.target.value); update(); });
    uSlider.addEventListener("input", function (e) { users = Number(e.target.value); update(); });
    specCb.addEventListener("change", function (e) { spec = e.target.checked; update(); });
    update();
  }

  /* ---------------------------------------------------------------
   * 11. CH08: widget-deploy-selector (One Model, Four Targets CLI)
   * --------------------------------------------------------------- */
  function renderDeploySelector(container) {
    const targets = [
      {
        label: "1. Cloud / On-Prem API (vLLM)",
        when: "Aynı anda 10–500 ekip üyesine OpenAI-compatible internal API sunarken.",
        stack: "vLLM (>=0.8.5) veya SGLang + Modal (scale-to-zero) / Docker GPU",
        cmd: "vllm serve Qwen/Qwen3-1.7B \\\n  --port 8000 \\\n  --max-model-len 8192 \\\n  --gpu-memory-utilization 0.90 \\\n  --enable-prefix-caching"
      },
      {
        label: "2. Laptop Offline (Ollama / llama.cpp)",
        when: "İnternetsiz ortamda, tek kullanıcı için sıfır API maliyeti ve %100 data privacy gerekirken.",
        stack: "GGUF Q4_K_M + Ollama veya llama-server / Apple MLX",
        cmd: "# Modelfile ile kendi GGUF modelinizi kaydedip çalıştırın\nollama create my-enterprise-slm -f Modelfile\nollama run my-enterprise-slm"
      },
      {
        label: "3. Offline Mobile (iOS / Android)",
        when: "Saha çalışanları, doktorlar veya danışmanlar uçakta ve müşteri ofisinde offline çalışırken.",
        stack: "GGUF Q4_K_M (0.6B–1.7B) + PocketPal AI / ExecuTorch / MLC-LLM",
        cmd: "# 1.7B modeli mobil için ~1.1 GB Q4_K_M GGUF olarak paketleyin\n./llama-quantize my-slm-f16.gguf my-slm-q4_k_m.gguf Q4_K_M"
      },
      {
        label: "4. Hugging Face Hub & Model Card",
        when: "Versiyonlu checkpoint ve Eval Harness skorlarını içeren Model Card'ı ekiple paylaşırken.",
        stack: "huggingface_hub CLI + Private/Public Repo + Model Card",
        cmd: "hf upload kullanici-adiniz/my-enterprise-slm ./merged_model --repo-type model"
      }
    ];
    let active = 0;

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">One Model, Four Targets: Deployment Selector &amp; CLI</div>
        <span class="widget-tag">GENERATOR</span>
      </div>
      <div class="seg-group" data-tabs></div>
      <div data-output></div>
    `;
    const tabWrap = container.querySelector("[data-tabs]");
    const out = container.querySelector("[data-output]");

    function update() {
      const t = targets[active];
      Array.from(tabWrap.children).forEach(function (b, i) { setPressedState(b, i === active); });
      out.innerHTML = `
        <div class="vis-stage">
          <div class="vis-subcard" style="margin-bottom:0.65rem">
            <div class="vis-subcard-title"><span class="vis-mono is-accent">Recommended Stack</span></div>
            <div style="font-size:0.84rem;color:var(--ink)">${esc(t.stack)}</div>
          </div>
          <div class="code-block" style="margin:0">
            <div class="code-header">
              <span class="code-title">Starter CLI Command</span>
              <button type="button" class="copy-btn" data-copy-cmd>Copy</button>
            </div>
            <pre><code>${esc(t.cmd)}</code></pre>
          </div>
        </div>
        <div class="vis-caption is-ok"><strong>Ne zaman seçilir?</strong> ${esc(t.when)}</div>
      `;
      out.querySelector("[data-copy-cmd]").addEventListener("click", function (e) {
        if (window.SLMCopyText) window.SLMCopyText(t.cmd, e.currentTarget, "Command copied ✓");
      });
    }

    targets.forEach(function (item, i) {
      const b = el("button", { class: "seg-btn", type: "button", "aria-pressed": "false" }, esc(item.label));
      b.addEventListener("click", function () { active = i; update(); });
      tabWrap.appendChild(b);
    });
    update();
  }

  /* ---------------------------------------------------------------
   * 12. APPENDIX B: tensor-shape-lab (Visual [B, T, D] Shape Flow)
   * --------------------------------------------------------------- */
  function renderTensorShapeLab(container) {
    let B = 4;
    let T = 512;
    let D = 576;
    let H = 9;
    let dtype = "fp16";

    const dtypes = {
      fp32: { label: "FP32 (4 B)", bytes: 4, py: "torch.float32" },
      fp16: { label: "FP16 / BF16 (2 B)", bytes: 2, py: "torch.float16" }
    };
    const headChoices = [6, 9, 12];

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">PyTorch Tensor Shape [B, T, D] &amp; Activation Memory Lab</div>
        <span class="widget-tag">SIMULATOR</span>
      </div>
      <div class="vis-toolbar">
        <div class="seg-group" data-dtype-tabs></div>
        <span class="vis-pill is-accent" data-head-tag></span>
      </div>
      <div class="seg-group" data-head-tabs></div>
      <div class="widget-controls" style="margin-bottom:0.75rem">
        <label class="slider-field">
          <div class="slider-top"><span>Batch Size (B)</span><strong data-b-val></strong></div>
          <input type="range" min="1" max="32" step="1" value="4" data-b-slider aria-label="Batch size" />
        </label>
        <label class="slider-field">
          <div class="slider-top"><span>Sequence Length (T)</span><strong data-t-val></strong></div>
          <input type="range" min="128" max="4096" step="128" value="512" data-t-slider aria-label="Sequence length" />
        </label>
        <label class="slider-field">
          <div class="slider-top"><span>Model Dim (D)</span><strong data-d-val></strong></div>
          <input type="range" min="288" max="2304" step="288" value="576" data-d-slider aria-label="Model dimension" />
        </label>
      </div>
      <div data-output></div>
    `;

    const headTag = container.querySelector("[data-head-tag]");
    const dtypeWrap = container.querySelector("[data-dtype-tabs]");
    const headWrap = container.querySelector("[data-head-tabs]");
    const bVal = container.querySelector("[data-b-val]");
    const tVal = container.querySelector("[data-t-val]");
    const dVal = container.querySelector("[data-d-val]");
    const bSlider = container.querySelector("[data-b-slider]");
    const tSlider = container.querySelector("[data-t-slider]");
    const dSlider = container.querySelector("[data-d-slider]");
    const out = container.querySelector("[data-output]");

    function fmtMB(bytes) {
      const mb = bytes / (1024 * 1024);
      if (mb >= 1024) return (mb / 1024).toFixed(2) + " GB";
      if (mb >= 10) return mb.toFixed(1) + " MB";
      return mb.toFixed(2) + " MB";
    }

    function update() {
      const dt = dtypes[dtype];
      const headDim = Math.floor(D / H);
      const hiddenBytes = B * T * D * dt.bytes;
      const attnBytes = B * H * T * T * dt.bytes;
      const attnMB = attnBytes / (1024 * 1024);
      const isQuadraticHeavy = attnMB >= 512;

      headTag.textContent = "head_dim = " + headDim;
      bVal.textContent = "B = " + B;
      tVal.textContent = "T = " + T + " tokens";
      dVal.textContent = "D = " + D;

      Array.from(dtypeWrap.children).forEach(function (b) { setPressedState(b, b.dataset.k === dtype); });
      Array.from(headWrap.children).forEach(function (b) { setPressedState(b, Number(b.dataset.h) === H); });

      const pySnippet =
        "x = torch.randn(" + B + ", " + T + ", " + D + ", dtype=" + dt.py + ")  # [B, T, D]\n" +
        "q = x.view(" + B + ", " + T + ", " + H + ", " + headDim + ").transpose(1, 2)  # [B, H, T, head_dim]\n" +
        "k = q  # demo: k tensor'ı da aynı [B, H, T, head_dim] shape'indedir\n" +
        "scores = q @ k.transpose(-2, -1)  # [" + B + ", " + H + ", " + T + ", " + T + "]";

      out.innerHTML = `
        <div class="vis-stage">
          <svg class="vis-svg" viewBox="0 0 688 92" role="img" aria-label="PyTorch tensor shape transformation flow">
            ${arrowDefs("ts")}
            <rect x="14" y="14" width="176" height="62" rx="8" class="vis-node is-info"></rect>
            <text x="102" y="36" text-anchor="middle" class="vis-label">1. Hidden State</text>
            <text x="102" y="53" text-anchor="middle" class="vis-mono is-info">[${B}, ${T}, ${D}]</text>
            <text x="102" y="68" text-anchor="middle" class="vis-sub">${fmtMB(hiddenBytes)}</text>

            <line x1="190" y1="45" x2="236" y2="45" class="vis-edge is-active is-flow" marker-end="url(#ts-arr-accent)"></line>
            <text x="213" y="36" text-anchor="middle" class="vis-sub">view+T</text>

            <rect x="238" y="14" width="194" height="62" rx="8" class="vis-node is-active"></rect>
            <text x="335" y="36" text-anchor="middle" class="vis-label">2. Multi-Head Q / K</text>
            <text x="335" y="53" text-anchor="middle" class="vis-mono is-accent">[${B}, ${H}, ${T}, ${headDim}]</text>
            <text x="335" y="68" text-anchor="middle" class="vis-sub">${fmtMB(hiddenBytes)} each</text>

            <line x1="432" y1="45" x2="478" y2="45" class="vis-edge ${isQuadraticHeavy ? "is-danger" : "is-amber"} is-flow" marker-end="url(#ts-arr-${isQuadraticHeavy ? "danger" : "amber"})"></line>
            <text x="455" y="36" text-anchor="middle" class="vis-sub">Q @ Kᵀ</text>

            <rect x="480" y="14" width="194" height="62" rx="8" class="vis-node ${isQuadraticHeavy ? "is-danger" : "is-amber"}"></rect>
            <text x="577" y="36" text-anchor="middle" class="vis-label">3. Naive Attention (T²)</text>
            <text x="577" y="53" text-anchor="middle" class="vis-mono ${isQuadraticHeavy ? "is-danger" : "is-amber"}">[${B}, ${H}, ${T}, ${T}]</text>
            <text x="577" y="68" text-anchor="middle" class="vis-sub">${fmtMB(attnBytes)}${isQuadraticHeavy ? " — OOM Risk!" : ""}</text>
          </svg>
          <div class="code-block" style="margin:0.65rem 0 0">
            <div class="code-header"><span class="code-title">Live PyTorch Shape Transformation</span></div>
            <pre><code>${esc(pySnippet)}</code></pre>
          </div>
        </div>
        <div class="vis-caption ${isQuadraticHeavy ? "is-warn" : "is-ok"}">Sequence Length (<strong>T</strong>) 2× arttığında hidden state belleği 2× büyürken, naive attention matrisi <code>[B, H, T, T]</code> <strong>4× (T²)</strong> büyür. Bölüm 01 ve 07'deki <strong>FlashAttention / SDPA</strong> tam da bu <code>[B, H, T, T]</code> matrisini VRAM'de oluşturmadan hesaplar.</div>
      `;
    }

    Object.keys(dtypes).forEach(function (k) {
      const b = el("button", { class: "seg-btn", type: "button", "data-k": k, "aria-pressed": "false" }, dtypes[k].label);
      b.addEventListener("click", function () { dtype = k; update(); });
      dtypeWrap.appendChild(b);
    });
    headChoices.forEach(function (h) {
      const b = el("button", { class: "seg-btn", type: "button", "data-h": String(h), "aria-pressed": "false" }, h + " Heads (H=" + h + ")");
      b.addEventListener("click", function () { H = h; update(); });
      headWrap.appendChild(b);
    });
    bSlider.addEventListener("input", function (e) { B = Number(e.target.value); update(); });
    tSlider.addEventListener("input", function (e) { T = Number(e.target.value); update(); });
    dSlider.addEventListener("input", function (e) { D = Number(e.target.value); update(); });
    update();
  }

  const REGISTRY = {
    "widget-math-myth": renderMathMyth,
    "widget-gpu-planner": renderGpuPlanner,
    "widget-arch-blocks": renderArchBlocks,
    "widget-gqa-memory": renderGqaMemory,
    "widget-bpe-playground": renderBpePlayground,
    "widget-scaling-budget": renderScalingBudget,
    "widget-lora-rank": renderLoraRank,
    "widget-dpo-judge": renderDpoJudge,
    "widget-raft-simulator": renderRaftSimulator,
    "widget-inference-lab": renderInferenceLab,
    "widget-deploy-selector": renderDeploySelector,
    "tensor-shape-lab": renderTensorShapeLab
  };

  window.SLMInteractives = {
    has: function (id) { return Boolean(REGISTRY[id]); },
    listIds: function () { return Object.keys(REGISTRY); },
    register: function (id, fn) {
      if (id && typeof fn === "function") REGISTRY[id] = fn;
    },
    mount: function (id, container) {
      const fn = REGISTRY[id];
      if (!fn || !container) return false;
      container.classList.add("widget-shell");
      fn(container);
      return true;
    }
  };

  /* Shared SLM Visual Studio helpers (used across all visual modules for 100% design consistency) */
  function bindSvgButton(node, handler) {
    node.addEventListener("click", handler);
    node.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handler();
      }
    });
  }

  window.SLMVis = {
    esc: esc,
    el: el,
    setPressed: setPressedState,
    arrowDefs: arrowDefs,
    bindSvgButton: bindSvgButton,
    legend: function (items) {
      return '<div class="vis-legend">' + items.map(function (it) {
        return '<span class="vis-legend-item"><span class="vis-dot ' + esc(it.tone) + '"></span>' + esc(it.label) + "</span>";
      }).join("") + "</div>";
    },
    createPlayer: function (container, ms, onTick) {
      let timer = null;
      function stop() {
        if (timer) {
          clearInterval(timer);
          timer = null;
        }
      }
      function start() {
        if (timer) return;
        timer = setInterval(function () {
          if (!container.isConnected) {
            stop();
            return;
          }
          const keepGoing = onTick();
          if (keepGoing === false) stop();
        }, ms);
      }
      return {
        start: start,
        stop: stop,
        isRunning: function () { return Boolean(timer); },
        toggle: function () { if (timer) stop(); else start(); return Boolean(timer); }
      };
    }
  };
})();
