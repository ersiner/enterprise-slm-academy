/* Enterprise SLM Academy — 12 Interactive Widgets (Natural Turkish prose, English technical terms)
 * All stateful controls (sliders, inputs, checkboxes) stay mounted in the DOM so dragging
 * and IME typing remain smooth without losing pointer capture or focus.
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

  /* ---------------------------------------------------------------
   * 1. CH00: widget-math-myth ("Matematik Ne Kadar Gerekli?")
   * --------------------------------------------------------------- */
  function renderMathMyth(container) {
    const roles = [
      {
        label: "Practical SLM Engineer (Bu Kurs)",
        mathPct: 15,
        toolingPct: 85,
        needed: "Pratik okuma becerisi: Loss curve düşüyor mu? VRAM bütçem (parametre × byte) GPU'ya sığıyor mu? LoRA rank artarsa ne değişir?",
        tipTitle: "Dert Etmenize Gerek Olmayanlar",
        notNeeded: "Matris türevleri, elle backpropagation ispatları, measure theory veya olasılık ispatları.",
        verdict: "Modern kütüphaneler (PyTorch, TRL, Unsloth, vLLM) matematiği sizin yerinize hatasız çalıştırır. Sizin işiniz doğru data, doğru tooling ve doğru debugging!"
      },
      {
        label: "Enterprise AI / Product Architect",
        mathPct: 10,
        toolingPct: 90,
        needed: "Unit economics: Token maliyeti, KV Cache bellek hesabı, RAG vs Fine-Tuning kararı, Eval metrikleri (Recall & Faithfulness).",
        tipTitle: "Dert Etmenize Gerek Olmayanlar",
        notNeeded: "Optimizer iç matematiği, CUDA kernel yazımı veya RoPE complex-number cebiri.",
        verdict: "Doğru mimari kararları (1.7B SLM + RAFT vs closed API) vermek için temel oran-orantı ve mühendislik mantığı fazlasıyla yeterlidir."
      },
      {
        label: "ML Architecture Researcher (PhD / Lab)",
        mathPct: 75,
        toolingPct: 25,
        needed: "Linear algebra, optimization theory, numerical stability, custom Triton/CUDA kernel tasarımı.",
        tipTitle: "Bu Seviye Ne Zaman Gerekir?",
        notNeeded: "Sıfırdan yeni bir attention mekanizması veya yeni optimizer algoritması icat ederken gerekir.",
        verdict: "Enterprise SLM train edip production'a almak için bu araştırma katmanına inmek zorunda değilsiniz."
      }
    ];
    let active = 0;

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">Role Explorer: SLM İçin Ne Kadar Matematik Gerekir?</div>
        <span class="widget-tag">Math vs Tooling</span>
      </div>
      <div class="seg-group" data-tabs></div>
      <div data-output></div>
    `;
    const tabWrap = container.querySelector("[data-tabs]");
    const out = container.querySelector("[data-output]");

    function update() {
      const r = roles[active];
      Array.from(tabWrap.children).forEach(function (b, i) { setPressedState(b, i === active); });
      out.innerHTML = `
        <div class="kpi-grid">
          <div class="kpi-tile">
            <div class="kpi-tile-label">Gerekli Matematik Derinliği</div>
            <div class="kpi-tile-val">%${r.mathPct}</div>
            <div class="bar-meter"><div class="bar-meter-fill warn" style="width:${r.mathPct}%"></div></div>
          </div>
          <div class="kpi-tile">
            <div class="kpi-tile-label">Tooling, Data &amp; Engineering</div>
            <div class="kpi-tile-val">%${r.toolingPct}</div>
            <div class="bar-meter"><div class="bar-meter-fill" style="width:${r.toolingPct}%"></div></div>
          </div>
        </div>
        <div class="callout intuition">
          <div class="callout-title">Bilmeniz Gerekenler</div>
          <p>${esc(r.needed)}</p>
        </div>
        <div class="callout tip">
          <div class="callout-title">${esc(r.tipTitle)}</div>
          <p>${esc(r.notNeeded)} — <strong>Sonuç:</strong> ${esc(r.verdict)}</p>
        </div>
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
      { label: "Kurs Lab'ları & 0.6B–1.7B QLoRA", vram: "6–12 GB", rec: "Ücretsiz Google Colab T4 (16 GB)", cost: "$0 (Free Tier)", note: "Bu kurstaki tüm Colab lab'ları (Ch00 smoke test, Appendix A–B ve 8 uygulamalı notebook) ücretsiz Colab T4 GPU üzerinde çalışacak şekilde tasarlandı." },
      { label: "From-Scratch 125M Pretraining (2.5B tok)", vram: "24–40 GB", rec: "Modal / RunPod L40S veya A100", cost: "~$12 – $28 (tek seferlik)", note: "Önce Colab T4'te TinyStories ile 10 dk test edin, ardından tam ölçekli run'ı cloud GPU'da başlatın." },
      { label: "3B–8B Enterprise QLoRA + DPO", vram: "16–24 GB", rec: "Colab Pro L4 (24 GB) veya Modal A10G", cost: "~$2 – $8 / deney", note: "Unsloth + 4-bit QLoRA ile 1–2 saatte yüksek kaliteli production model elde edebilirsiniz." },
      { label: "Offline Inference (Edge)", vram: "1–2 GB RAM", rec: "Kendi Laptop'unuz / Telefonunuz", cost: "$0 / ay", note: "Q4_K_M GGUF formatındaki 1.7B model yalnızca ~1.1 GB RAM ile internetsiz çalışır." }
    ];
    let active = 0;

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">GPU &amp; Compute Budget Planner</div>
        <span class="widget-tag">Colab · Modal · Local</span>
      </div>
      <div class="seg-group" data-tabs></div>
      <div data-output></div>
    `;
    const tabWrap = container.querySelector("[data-tabs]");
    const out = container.querySelector("[data-output]");

    function update() {
      const t = tasks[active];
      Array.from(tabWrap.children).forEach(function (b, i) { setPressedState(b, i === active); });
      out.innerHTML = `
        <div class="kpi-grid">
          <div class="kpi-tile"><div class="kpi-tile-label">Önerilen Ortam</div><div class="kpi-tile-val" style="font-size:0.9rem">${esc(t.rec)}</div></div>
          <div class="kpi-tile"><div class="kpi-tile-label">Gerekli VRAM / RAM</div><div class="kpi-tile-val">${esc(t.vram)}</div></div>
          <div class="kpi-tile"><div class="kpi-tile-label">Tahmini Maliyet</div><div class="kpi-tile-val">${esc(t.cost)}</div></div>
        </div>
        <p style="margin:0;font-size:0.87rem;color:var(--ink-secondary)">${esc(t.note)}</p>
      `;
    }

    tasks.forEach(function (item, idx) {
      const b = el("button", { class: "seg-btn", type: "button", "aria-pressed": "false" }, esc(item.label));
      b.addEventListener("click", function () { active = idx; update(); });
      tabWrap.appendChild(b);
    });
    update();
  }

  /* ---------------------------------------------------------------
   * 3. CH01: widget-arch-blocks (Token Journey Explorer)
   * --------------------------------------------------------------- */
  function renderArchBlocks(container) {
    const blocks = [
      { name: "1. Token Embedding", analogy: "Sözlükten koordinat bulma", what: "Her token ID'si anlam koordinatlarını taşıyan bir vector'e çevrilir.", sota: "Küçük modellerde input embedding ile LM Head aynı matrisi paylaşır (Weight Tying) → ~%20 parametre tasarrufu sağlar." },
      { name: "2. Pre-RMSNorm", analogy: "Ses mikserinde seviyeyi dengeleme", what: "Activation değerlerinin aşırı büyüyüp training'i bozmasını engeller.", sota: "Normalization adımında klasik LayerNorm'dan daha hızlıdır ve derin katmanlarda daha kararlı çalışır." },
      { name: "3. Self-Attention + RoPE + GQA", analogy: "Kütüphanede geriye dönüp ilgili cümleleri bulma", what: "İşlenen token, cümledeki önceki token'lara bakıp context'i toplar (Causal Masking sayesinde geleceğe bakması yasaktır).", sota: "RoPE token'lar arası relative distance bilgisini korur; GQA ise KV head'lerini paylaşarak KV Cache belleğini 2–8× küçültür." },
      { name: "4. SwiGLU FFN", analogy: "Akıllı vana ve bilgi deposu", what: "Her token toplanan context'i kendi içinde işler; modelin öğrendiği bilgi ve kalıpların büyük kısmı FFN katmanlarında tutulur.", sota: "Multiplicative gating sayesinde gereksiz sinyalleri kapatıp sadece kritik bilgiyi geçirir." },
      { name: "5. LM Head → Next Token", analogy: "Vocabulary'deki her token'a olasılık dağıtma", what: "Model bir sonraki token için tüm vocabulary üzerinden logit skorları üretir.", sota: "Training'de doğru token'ın olasılığını yükseltir; inference'ta temperature ve top-p ile decoding yapar." }
    ];
    let active = 2;

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">Bir Token'ın Modern SLM İçindeki Yolculuğu</div>
        <span class="widget-tag">Adım Adım Akış</span>
      </div>
      <div class="seg-group" data-tabs></div>
      <div data-output></div>
    `;
    const tabWrap = container.querySelector("[data-tabs]");
    const out = container.querySelector("[data-output]");

    function update() {
      const b = blocks[active];
      Array.from(tabWrap.children).forEach(function (btn, i) { setPressedState(btn, i === active); });
      out.innerHTML = `
        <div class="kpi-grid">
          <div class="kpi-tile"><div class="kpi-tile-label">Günlük Hayat Analojisi</div><div class="kpi-tile-val" style="font-size:0.92rem">${esc(b.analogy)}</div></div>
        </div>
        <p style="margin:0 0 0.65rem;font-size:0.9rem;color:var(--ink-secondary)"><strong>Ne yapar?</strong> ${esc(b.what)}</p>
        <div class="callout intuition"><div class="callout-title">Modern Mimari Farkı</div><p>${esc(b.sota)}</p></div>
      `;
    }

    blocks.forEach(function (item, i) {
      const btn = el("button", { class: "seg-btn", type: "button", "aria-pressed": "false" }, esc(item.name));
      btn.addEventListener("click", function () { active = i; update(); });
      tabWrap.appendChild(btn);
    });
    update();
  }

  /* ---------------------------------------------------------------
   * 4. CH01: widget-gqa-memory (Persistent Slider DOM)
   * --------------------------------------------------------------- */
  function renderGqaMemory(container) {
    let kvHeads = 4;
    let ctxLen = 4096;
    const kvOptions = [16, 8, 4, 2, 1];

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">GQA KV Cache Bellek Simülatörü (0.5B–0.6B Sınıfı)</div>
        <span class="widget-tag" data-mode-tag></span>
      </div>
      <div class="seg-group" data-kv-btns></div>
      <div class="widget-controls">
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
      const mode = kvHeads === 16 ? "MHA (Klasik)" : kvHeads === 1 ? "MQA (16:1)" : "GQA (" + ratio + "Q : 1KV)";
      const gainLabel = ratio === 1 ? "Baseline (Referans)" : ratio.toFixed(0) + "× daha hafif";
      const summaryHtml =
        ratio === 1
          ? "Klasik MHA referans çizgisindesiniz. GQA (8, 4 veya 2 KV head) seçerek KV Cache VRAM tüketimini <strong>2× – 8×</strong> küçültebilirsiniz."
          : "Aynı 16 GB GPU'da <strong>" + ratio.toFixed(0) + "× daha yüksek concurrency</strong> veya <strong>" + ratio.toFixed(0) + "× daha uzun context</strong> işleyebilirsiniz.";

      modeTag.textContent = mode;
      ctxValEl.textContent = ctxLen.toLocaleString("tr-TR") + " token";
      Array.from(kvWrap.children).forEach(function (b, i) { setPressedState(b, kvOptions[i] === kvHeads); });

      out.innerHTML = `
        <div class="kpi-grid">
          <div class="kpi-tile"><div class="kpi-tile-label">Bu Ayarla KV Cache</div><div class="kpi-tile-val">${kvMB.toFixed(0)} MB</div></div>
          <div class="kpi-tile"><div class="kpi-tile-label">Klasik MHA Olsaydı</div><div class="kpi-tile-val">${mhaMB.toFixed(0)} MB</div></div>
          <div class="kpi-tile"><div class="kpi-tile-label">VRAM Kazancı</div><div class="kpi-tile-val">${gainLabel}</div></div>
        </div>
        <p style="margin:0 0 0.35rem;font-size:0.84rem;color:var(--ink-secondary)">${summaryHtml}</p>
        <p style="margin:0;font-size:0.76rem;color:var(--ink-muted)">Varsayım: 24 layer, 16 Q-head, head_dim = 64, FP16/BF16 (2 byte), 1 eşzamanlı kullanıcı.</p>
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
          // Unknown / non-English ASCII word fragments into short subwords in an English-centric BPE
          let i = 0;
          while (i < clean.length) {
            const rem = clean.length - i;
            const step = rem <= 4 ? rem : (i === 0 ? 2 : 3);
            out.push(clean.slice(i, i + step));
            i += step;
          }
        } else {
          // Non-ASCII Turkish diacritics split at byte boundaries without swallowing diacritics into ASCII chunks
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
        <span class="widget-tag">Eğitim Simülasyonu</span>
      </div>
      <div style="margin-bottom:0.85rem">
        <label style="display:block;font-size:0.8rem;color:var(--ink-muted);margin-bottom:0.35rem">Kendi Türkçe veya İngilizce cümlenizi yazın (İngilizce örnekte farkın nasıl kapandığını da test edin):</label>
        <input type="text" data-bpe-input class="search-input" style="margin-bottom:0.5rem" aria-label="Tokenizer test cümlesi" />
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
          <div class="kpi-grid">
            <div class="kpi-tile"><div class="kpi-tile-label">English-Centric BPE</div><div class="kpi-tile-val">0 token (—)</div></div>
            <div class="kpi-tile"><div class="kpi-tile-label">Turkish-Optimized BPE</div><div class="kpi-tile-val">0 token (—)</div></div>
            <div class="kpi-tile"><div class="kpi-tile-label">Fertility Farkı</div><div class="kpi-tile-val" style="font-size:0.86rem">Cümle yazın</div></div>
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
          ? ratioNum.toFixed(2) + "× daha az token (Türkçe BPE avantajı)"
          : ratioNum <= 0.92
          ? "English BPE bu metinde daha kısa"
          : "Neredeyse eşit";

      out.innerHTML = `
        <div class="kpi-grid">
          <div class="kpi-tile"><div class="kpi-tile-label">English-Centric BPE</div><div class="kpi-tile-val">${enToks.length} token (${enFert}×)</div></div>
          <div class="kpi-tile"><div class="kpi-tile-label">Turkish-Optimized BPE</div><div class="kpi-tile-val">${trToks.length} token (${trFert}×)</div></div>
          <div class="kpi-tile"><div class="kpi-tile-label">Fertility Farkı</div><div class="kpi-tile-val" style="font-size:0.86rem">${esc(summaryLabel)}</div></div>
        </div>
        <div style="margin-bottom:0.75rem">
          <div style="font-size:0.77rem;font-weight:700;color:var(--amber);margin-bottom:0.3rem">English-Centric Tokenizer (GPT-2 tarzı simülasyon):</div>
          <div class="token-chips">${enToks.map(function (t) { return '<span class="tok-chip split-bad">' + esc(t) + "</span>"; }).join("")}</div>
        </div>
        <div>
          <div style="font-size:0.77rem;font-weight:700;color:var(--accent);margin-bottom:0.3rem">Turkish + Domain BPE (Kök + Ek dengeli simülasyon):</div>
          <div class="token-chips">${trToks.map(function (t) { return '<span class="tok-chip split-good">' + esc(t) + "</span>"; }).join("")}</div>
        </div>
        <p style="margin:0.55rem 0 0;font-size:0.76rem;color:var(--ink-muted)">Not: Bu widget, kök/ek parçalanmasını tarayıcıda göstermek için kural tabanlı bir simülasyon kullanır. Gerçek GPT-2 vs Qwen3 vs custom BPE ölçümünü Bölüm 02 Colab Lab'da yapabilirsiniz.</p>
      `;
    }

    inp.addEventListener("input", function (e) { text = e.target.value; update(); });
    presets.forEach(function (p, i) {
      const btn = el("button", { class: "seg-btn", type: "button", "aria-pressed": "false" }, i === 2 ? "İngilizce Örnek" : "Türkçe Örnek " + (i + 1));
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
        <span class="widget-tag">Token Budget</span>
      </div>
      <div class="widget-controls">
        <label class="slider-field">
          <div class="slider-top"><span>Hedef Model Boyutu</span><strong data-m-val></strong></div>
          <input type="range" min="50" max="1500" step="25" value="125" data-m-slider aria-label="Hedef model boyutu" />
        </label>
        <label class="slider-field">
          <div class="slider-top"><span>Temiz Corpus Boyutu (Log Ölçek)</span><strong data-d-val></strong></div>
          <input type="range" min="0" max="${corpusStopsM.length - 1}" step="1" value="${stopIdx}" data-d-slider aria-label="Temiz corpus boyutu" />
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
      const corpusLabel = corpusM >= 1000 ? (corpusM / 1000).toFixed(corpusM >= 10000 ? 0 : 1) + "B token" : corpusM + "M token";
      const pctText = ratio * 100 > 0 && ratio * 100 < 1 ? "<%1" : "%" + Math.round(ratio * 100);

      mValEl.textContent = modelM + "M param";
      dValEl.textContent = corpusLabel;

      let strategy = "";
      let verdict = "";
      let barCls = "";
      if (ratio < 0.85) {
        strategy = "Continued Pretraining (CPT) + SFT / RAFT";
        verdict = "Corpus'unuz (" + corpusLabel + "), " + modelM + "M modeli from-scratch beslemek için gereken Chinchilla alt sınırının (" + (chinchillaM / 1000).toFixed(2) + "B token) altında (" + pctText + "). Sıfırdan train ederseniz overfit olur; güçlü bir open base model (Qwen3-0.6B/1.7B) üzerine CPT + SFT + RAFT uygulayın.";
        barCls = "warn";
      } else if (corpusM < overtrainM) {
        strategy = "From-Scratch Prototype veya Open Data + CPT";
        verdict = "Chinchilla alt sınırına ulaştınız (" + (corpusM / modelM).toFixed(0) + " token/param). From-scratch training çalışır; ancak modern SLM kalitesine çıkmak için FineWeb-Edu / FineWeb-2 TR ekleyerek veriyi 200× over-training hedefine yaklaştırmak faydalıdır.";
        barCls = "";
      } else {
        strategy = "From-Scratch Modern SLM Pretraining Uygun ✓";
        verdict = "Veriniz modern over-training bölgesinde (" + (corpusM / modelM).toFixed(0) + " token/param). Kendi custom tokenizer'ınızla sıfırdan yüksek kaliteli, hızlı inference yapan bir SLM train edebilirsiniz.";
        barCls = "";
      }

      const barPct = Math.min(100, Math.max(1, Math.round(overRatio * 100)));
      const barLabel = "200× Over-Training Hedefine Göre Doluluk: " + (overRatio * 100 < 1 ? "<%1" : "%" + Math.min(100, Math.round(overRatio * 100)));

      out.innerHTML = `
        <div class="kpi-grid">
          <div class="kpi-tile"><div class="kpi-tile-label">Chinchilla Min (20×)</div><div class="kpi-tile-val">${(chinchillaM / 1000).toFixed(2)}B tok</div></div>
          <div class="kpi-tile"><div class="kpi-tile-label">SLM Over-Train (200×)</div><div class="kpi-tile-val">${(overtrainM / 1000).toFixed(1)}B tok</div></div>
          <div class="kpi-tile"><div class="kpi-tile-label">Önerilen Strateji</div><div class="kpi-tile-val" style="font-size:0.84rem">${esc(strategy)}</div></div>
        </div>
        <div style="font-size:0.76rem;color:var(--ink-muted);margin-bottom:0.25rem">${esc(barLabel)}</div>
        <div class="bar-meter"><div class="bar-meter-fill ${barCls}" style="width:${barPct}%"></div></div>
        <p style="margin:0.5rem 0 0;font-size:0.86rem;color:var(--ink-secondary)">${esc(verdict)}</p>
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
        <span class="widget-tag" data-fit-tag></span>
      </div>
      <div class="seg-group" data-lora-modes></div>
      <div class="widget-controls">
        <label class="slider-field">
          <div class="slider-top"><span>Base Model Boyutu</span><strong data-mb-val></strong></div>
          <input type="range" min="0.5" max="8.0" step="0.1" value="1.7" data-mb-slider aria-label="Base model boyutu" />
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

      fitTag.textContent = fitsT4 ? "Free T4'e Sığar ✓" : "L4 / A100 Gerekir";
      mbVal.textContent = modelB.toFixed(1) + "B param";
      rVal.textContent = mode === "full" ? "Kapalı (Full Fine-Tune)" : "r = " + rank + " (alpha = " + (rank * 2) + ")";
      rSlider.disabled = mode === "full";
      Array.from(modeWrap.children).forEach(function (b, i) { setPressedState(b, modes[i].id === mode); });

      out.innerHTML = `
        <div class="kpi-grid">
          <div class="kpi-tile"><div class="kpi-tile-label">Trainable Params</div><div class="kpi-tile-val">%${trainablePct.toFixed(2)}</div></div>
          <div class="kpi-tile"><div class="kpi-tile-label">Tahmini Training VRAM</div><div class="kpi-tile-val">${totalVram.toFixed(1)} GB</div></div>
          <div class="kpi-tile"><div class="kpi-tile-label">Colab T4 (16 GB)</div><div class="kpi-tile-val" style="color:${fitsT4 ? "var(--success)" : "var(--danger)"}">${fitsT4 ? "Rahat Sığar" : "OOM Riski"}</div></div>
        </div>
        <div class="bar-meter"><div class="bar-meter-fill ${fitsT4 ? "" : "danger"}" style="width:${Math.min(100, (totalVram / 16) * 100)}%"></div></div>
        <p style="margin:0.45rem 0 0;font-size:0.84rem;color:var(--ink-muted)">Pratik kural: Çoğu enterprise SFT görevi için <strong>r = 16 veya 32</strong>, <strong>lora_alpha = 2×r</strong> ve tüm linear layer'lara (attention + MLP) uygulanan <strong>QLoRA</strong> en dengeli maliyet/kalite noktasıdır. (Colab T4 FP16 kullanır; L4/A100 BF16 destekler.)</p>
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
        <span class="widget-tag">Chosen vs Rejected</span>
      </div>
      <div class="seg-group" data-case-tabs></div>
      <div data-case-body></div>
      <label class="slider-field" style="margin-top:0.85rem">
        <div class="slider-top"><span>DPO Beta (β) — Reference Model Bağlılığı</span><strong data-beta-val></strong></div>
        <input type="range" min="0.05" max="0.50" step="0.05" value="0.10" data-beta-slider aria-label="DPO beta" />
      </label>
      <p data-beta-note style="margin:0.35rem 0 0;font-size:0.82rem;color:var(--ink-muted)"></p>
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
      const feedbackTitle = pickedGood ? "Doğru seçim! ✓ (Chosen)" : "Bu yanıt Rejected olmalıydı";

      body.innerHTML = `
        <div class="callout"><div class="callout-title">Prompt</div><p>${esc(c.prompt)}</p></div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:0.75rem;margin-bottom:0.85rem">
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
          ? '<div class="callout ' + (pickedGood ? "tip" : "warning") + '"><div class="callout-title">' + esc(feedbackTitle) + '</div><p>' + esc(c.why) + "</p></div>"
          : '<p style="font-size:0.83rem;color:var(--ink-muted);margin:0">İki yanıtı okuyun ve hangisinin <strong>Chosen</strong> olarak işaretlenmesi gerektiğini seçin.</p>'}
      `;
      body.querySelectorAll("[data-pick]").forEach(function (btn) {
        btn.addEventListener("click", function () { picked = btn.getAttribute("data-pick"); updateCase(); });
      });
    }

    function updateBeta() {
      betaValEl.textContent = "β = " + beta.toFixed(2);
      betaNoteEl.textContent =
        beta < 0.1
          ? "Agresif (<0.10): Chosen yanıta çok hızlı kayar ama fazla step'te dil kalitesi bozulabilir."
          : beta <= 0.3
          ? "Dengeli sweet spot (0.10 – 0.30): Önerilen default aralık; hem preference öğrenir hem base fluency'yi korur."
          : "Çok temkinli (>0.30): Reference model'den neredeyse hiç uzaklaşmaz, alignment etkisi zayıflar.";
    }

    cases.forEach(function (_x, i) {
      const b = el("button", { class: "seg-btn", type: "button", "aria-pressed": "false" }, "Senaryo " + (i + 1));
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
        label: "1. Closed-Book (Sadece SFT)",
        docs: "External context verilmiyor — model yalnızca training'de ezberlediği eski bilgiye güveniyor.",
        answer: "İade süremiz 14 gündür ve kargo ücreti müşteriye aittir.",
        grounded: "Hayır (Stale / Hallucination)",
        citation: "Yok",
        verdict: "Politika geçen ay değişti! Küçük bir modele tüm kurumsal dokümanları ezberletmeye çalışmak değişen politikalarda başarısız olur."
      },
      {
        id: "naive",
        label: "2. Naive RAG (Unadapted SLM)",
        docs: "[Doc-1 Oracle]: 2026 politikası gereği iade süresi 30 gündür, kargo ücretsizdir. | [Doc-2 Distractor]: 2022 arşivinde iade 14 gün olarak geçiyordu.",
        answer: "Belgelerde 14 gün ve 30 gün geçiyor, iade genellikle 14 gün içinde yapılmalıdır.",
        grounded: "Kısmen (Distractor'a kandı)",
        citation: "Eksik / Karışık",
        verdict: "Araya distractor dokümanlar girdiğinde, RAG için adapte edilmemiş SLM'lerin kafası karışabilir veya context yerine kendi parametric bilgisine güvenebilirler."
      },
      {
        id: "raft",
        label: "3. RAFT (Oracle + Distractor Trained SLM)",
        docs: "[Doc-1 Oracle]: 2026 politikası gereği iade süresi 30 gündür, kargo ücretsizdir. | [Doc-2 Distractor]: 2022 arşivinde iade 14 gün olarak geçiyordu.",
        answer: "Güncel 2026 iade politikasına göre iade süresi 30 gündür ve kargo ücretsizdir [Doc-1]. (Not: [Doc-2] 2022 arşivine ait olduğu için kapsam dışı bırakıldı.)",
        grounded: "Fully Grounded ✓",
        citation: "[Doc-1] Doğru Citation ✓",
        verdict: "RAFT ile fine-tune edilen SLM, distractor dokümanları eleyip Oracle pasaja doğru citation vermeyi bir beceri olarak öğrenir."
      }
    ];
    let active = 2;

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">Closed-Book vs. Naive RAG vs. RAFT Simulator</div>
        <span class="widget-tag">Grounding Lab</span>
      </div>
      <div class="seg-group" data-tabs></div>
      <div data-output></div>
    `;
    const tabWrap = container.querySelector("[data-tabs]");
    const out = container.querySelector("[data-output]");

    function update() {
      const m = modes[active];
      Array.from(tabWrap.children).forEach(function (b, i) { setPressedState(b, i === active); });
      out.innerHTML = `
        <p style="font-size:0.84rem;color:var(--ink-muted);margin:0 0 0.65rem"><strong>Soru:</strong> "Güncel iade süremiz kaç gün ve kargo kime ait?"</p>
        <div class="callout tooling"><div class="callout-title">Retrieved Context</div><p>${esc(m.docs)}</p></div>
        <div class="callout ${m.id === "raft" ? "tip" : "warning"}"><div class="callout-title">1.7B SLM Output</div><p>${esc(m.answer)}</p></div>
        <div class="kpi-grid">
          <div class="kpi-tile"><div class="kpi-tile-label">Faithfulness / Groundedness</div><div class="kpi-tile-val" style="font-size:0.88rem">${esc(m.grounded)}</div></div>
          <div class="kpi-tile"><div class="kpi-tile-label">Citation Accuracy</div><div class="kpi-tile-val" style="font-size:0.88rem">${esc(m.citation)}</div></div>
        </div>
        <p style="margin:0;font-size:0.84rem;color:var(--ink-secondary)">${esc(m.verdict)}</p>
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
      phone: { name: "Mobil Cihaz (Uygulama RAM ~2 GB)", bw: 45, ram: 2.0, maxTok: 55 }
    };
    const qSpecs = {
      bf16: { label: "BF16 / FP16 (16-bit)", bpp: 2.0, quality: "%100 (Baseline)" },
      int8: { label: "INT8 / FP8 (8-bit)", bpp: 1.05, quality: "~%99.5" },
      q4: { label: "GGUF Q4_K_M / AWQ (4-bit)", bpp: 0.58, quality: "~%97.5 – %98.5" }
    };

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">KV Cache, Quantization &amp; Decode Speed Simulator</div>
        <span class="widget-tag" data-fit-tag></span>
      </div>
      <div class="seg-group" data-hw-tabs></div>
      <div class="seg-group" data-q-tabs></div>
      <div class="widget-controls">
        <label class="slider-field">
          <div class="slider-top"><span>SLM Model Boyutu</span><strong data-m-val></strong></div>
          <input type="range" min="0.5" max="7.0" step="0.1" value="1.7" data-m-slider aria-label="SLM model boyutu" />
        </label>
        <label class="slider-field">
          <div class="slider-top"><span>Context Length</span><strong data-ctx-val></strong></div>
          <input type="range" min="1024" max="32768" step="1024" value="4096" data-ctx-slider aria-label="Context length" />
        </label>
        <label class="slider-field">
          <div class="slider-top"><span>Eşzamanlı Kullanıcı (Batch)</span><strong data-u-val></strong></div>
          <input type="range" min="1" max="16" step="1" value="1" data-u-slider aria-label="Eşzamanlı kullanıcı" />
        </label>
        <label class="check-row" style="align-items:center;padding-top:0.85rem">
          <input type="checkbox" data-spec-cb />
          <span>Speculative Decoding Açık (+0.35 GB draft model)</span>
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
      const weightsGB = modelB * q.bpp;
      const kvGB = (0.00004 * Math.sqrt(modelB) * ctxLen * users);
      const specEffective = spec && modelB >= 1.5;
      const draftGB = spec ? 0.35 : 0;
      const totalGB = weightsGB + kvGB + draftGB + 0.15;
      const fits = totalGB <= h.ram;

      const rawPerUser = (h.bw * 0.62) / Math.max(0.35, weightsGB + kvGB * 0.25);
      const batchPenalty = 1 + (users - 1) * 0.18;
      const specBoost = specEffective ? (modelB >= 3.0 ? 2.0 : 1.45) : 1.0;
      const tokPerSec = Math.min(h.maxTok, (rawPerUser / batchPenalty) * specBoost);

      fitTag.textContent = fits ? h.name.split(" (")[0] + " Uyumlu ✓" : "RAM/VRAM Yetersiz!";
      mVal.textContent = modelB.toFixed(1) + "B param";
      ctxVal.textContent = ctxLen.toLocaleString("tr-TR") + " token";
      uVal.textContent = users + " kullanıcı";

      Array.from(hwWrap.children).forEach(function (b) { setPressedState(b, b.dataset.k === hw); });
      Array.from(qWrap.children).forEach(function (b) { setPressedState(b, b.dataset.k === quant); });

      const specHint =
        spec && modelB < 1.5
          ? " Not: 0.5B–1.4B modeller zaten draft boyutundadır; Speculative Decoding 1.7B+ target modellerde anlamlı hız kazandırır."
          : "";

      out.innerHTML = `
        <div class="kpi-grid">
          <div class="kpi-tile"><div class="kpi-tile-label">Toplam RAM / VRAM</div><div class="kpi-tile-val">${totalGB.toFixed(2)} GB</div></div>
          <div class="kpi-tile"><div class="kpi-tile-label">KV Cache (${users} kullanıcı)</div><div class="kpi-tile-val">${(kvGB * 1024).toFixed(0)} MB</div></div>
          <div class="kpi-tile"><div class="kpi-tile-label">Decode Hızı / Kullanıcı</div><div class="kpi-tile-val">${fits ? tokPerSec.toFixed(0) + " tok/s" : "OOM"}</div></div>
          <div class="kpi-tile"><div class="kpi-tile-label">Quality Retention</div><div class="kpi-tile-val" style="font-size:0.86rem">${esc(q.quality)}</div></div>
        </div>
        <div class="bar-meter"><div class="bar-meter-fill ${fits ? "" : "danger"}" style="width:${Math.min(100, (totalGB / h.ram) * 100)}%"></div></div>
        <p style="margin:0.45rem 0 0;font-size:0.83rem;color:var(--ink-muted)">Decode hızı memory bandwidth'e (${h.bw} GB/s) bağlıdır. Mobilde iOS/Android tek uygulamaya genelde ~2 GB güvenli RAM ayırır; bu yüzden offline mobil kullanım için 0.6B–1.7B Q4_K_M en dengeli seçenektir.${esc(specHint)}</p>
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
   * 11. CH08: widget-deploy-selector (One Model, Four Targets)
   * --------------------------------------------------------------- */
  function renderDeploySelector(container) {
    const targets = [
      {
        label: "1. Cloud / On-Prem API (vLLM)",
        when: "Aynı anda 10–500 ekip üyesine OpenAI-compatible internal API sunarken.",
        stack: "vLLM (>=0.8.5) veya SGLang + Modal (scale-to-zero) / Docker GPU",
        cmd: "vllm serve Qwen/Qwen3-1.7B \\\n  --port 8000 \\\n  --max-model-len 8192 \\\n  --gpu-memory-utilization 0.90"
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
        <span class="widget-tag">Production Guide</span>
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
        <p style="margin:0 0 0.45rem;font-size:0.88rem"><strong>Ne zaman seçilir?</strong> ${esc(t.when)}</p>
        <p style="margin:0 0 0.75rem;font-size:0.84rem;color:var(--ink-muted)"><strong>Önerilen Stack:</strong> ${esc(t.stack)}</p>
        <div class="code-block" style="margin:0">
          <div class="code-header">
            <span class="code-title">Başlangıç Komutu</span>
            <button type="button" class="copy-btn" data-copy-cmd>Kopyala</button>
          </div>
          <pre><code>${esc(t.cmd)}</code></pre>
        </div>
      `;
      out.querySelector("[data-copy-cmd]").addEventListener("click", function (e) {
        if (window.SLMCopyText) window.SLMCopyText(t.cmd, e.currentTarget, "Komut panoya kopyalandı ✓");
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
   * 12. APPB: tensor-shape-lab (PyTorch [B, T, D] & Attention Memory Lab)
   * --------------------------------------------------------------- */
  function renderTensorShapeLab(container) {
    let B = 4;
    let T = 512;
    let D = 1024;
    let H = 8;
    let dtype = "fp16";

    const dtypes = {
      fp32: { label: "FP32 (4 byte)", bytes: 4, py: "torch.float32" },
      bf16: { label: "BF16 (2 byte · L4/A100)", bytes: 2, py: "torch.bfloat16" },
      fp16: { label: "FP16 (2 byte · Colab T4)", bytes: 2, py: "torch.float16" }
    };
    const headChoices = [4, 8, 16];

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">PyTorch Tensor Shape [B, T, D] &amp; Activation Memory Lab</div>
        <span class="widget-tag" data-head-tag></span>
      </div>
      <div class="seg-group" data-dtype-tabs></div>
      <div class="seg-group" data-head-tabs></div>
      <div class="widget-controls">
        <label class="slider-field">
          <div class="slider-top"><span>Batch Size (B)</span><strong data-b-val></strong></div>
          <input type="range" min="1" max="16" step="1" value="4" data-b-slider aria-label="Batch size" />
        </label>
        <label class="slider-field">
          <div class="slider-top"><span>Sequence Length (T)</span><strong data-t-val></strong></div>
          <input type="range" min="128" max="4096" step="128" value="512" data-t-slider aria-label="Sequence length" />
        </label>
        <label class="slider-field">
          <div class="slider-top"><span>Hidden Dim (D)</span><strong data-d-val></strong></div>
          <input type="range" min="256" max="2048" step="256" value="1024" data-d-slider aria-label="Hidden dimension" />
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
      if (mb < 1) return (bytes / 1024).toFixed(0) + " KB";
      return mb >= 1024 ? (mb / 1024).toFixed(2) + " GB" : mb.toFixed(1) + " MB";
    }

    function update() {
      const dt = dtypes[dtype];
      const headDim = D / H;
      const hiddenBytes = B * T * D * dt.bytes;
      const attnBytes = B * H * T * T * dt.bytes;
      const attnMB = attnBytes / (1024 * 1024);
      const isQuadraticHeavy = attnMB >= 512;

      headTag.textContent = "head_dim = " + headDim;
      bVal.textContent = "B = " + B;
      tVal.textContent = "T = " + T + " token";
      dVal.textContent = "D = " + D;

      Array.from(dtypeWrap.children).forEach(function (b) { setPressedState(b, b.dataset.k === dtype); });
      Array.from(headWrap.children).forEach(function (b) { setPressedState(b, Number(b.dataset.h) === H); });

      const pySnippet =
        "x = torch.randn(" + B + ", " + T + ", " + D + ", dtype=" + dt.py + ")  # [B, T, D]\n" +
        "q = x.view(" + B + ", " + T + ", " + H + ", " + headDim + ").transpose(1, 2)  # [B, H, T, head_dim]\n" +
        "k = q  # demo: k tensor'ı da aynı [B, H, T, head_dim] shape'indedir\n" +
        "scores = q @ k.transpose(-2, -1)  # [" + B + ", " + H + ", " + T + ", " + T + "]";

      out.innerHTML = `
        <div class="kpi-grid">
          <div class="kpi-tile"><div class="kpi-tile-label">Hidden State [B, T, D]</div><div class="kpi-tile-val" style="font-size:0.9rem">[${B}, ${T}, ${D}] · ${fmtMB(hiddenBytes)}</div></div>
          <div class="kpi-tile"><div class="kpi-tile-label">Q, K veya V (Tek Tensor)</div><div class="kpi-tile-val" style="font-size:0.9rem">[${B}, ${H}, ${T}, ${headDim}] · ${fmtMB(hiddenBytes)}</div></div>
          <div class="kpi-tile"><div class="kpi-tile-label">Naive Attention [B, H, T, T]</div><div class="kpi-tile-val" style="font-size:0.9rem;color:${isQuadraticHeavy ? "var(--danger)" : "var(--ink)"}">[${B}, ${H}, ${T}, ${T}] · ${fmtMB(attnBytes)}</div></div>
        </div>
        <div class="code-block" style="margin:0 0 0.55rem">
          <div class="code-header"><span class="code-title">Canlı PyTorch Shape Dönüşümü</span></div>
          <pre><code>${esc(pySnippet)}</code></pre>
        </div>
        <p style="margin:0;font-size:0.83rem;color:var(--ink-muted)">Sequence Length (<strong>T</strong>) 2× arttığında hidden state belleği 2× büyürken, naive attention matrisi <code>[B, H, T, T]</code> <strong>4× (T²)</strong> büyür. Bölüm 01 ve 07'deki <strong>FlashAttention / SDPA</strong> tam da bu <code>[B, H, T, T]</code> matrisini VRAM'de oluşturmadan hesaplar.</p>
      `;
    }

    Object.keys(dtypes).forEach(function (k) {
      const b = el("button", { class: "seg-btn", type: "button", "data-k": k, "aria-pressed": "false" }, dtypes[k].label);
      b.addEventListener("click", function () { dtype = k; update(); });
      dtypeWrap.appendChild(b);
    });
    headChoices.forEach(function (h) {
      const b = el("button", { class: "seg-btn", type: "button", "data-h": String(h), "aria-pressed": "false" }, h + " Head (H=" + h + ")");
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
    mount: function (id, container) {
      const fn = REGISTRY[id];
      if (!fn || !container) return false;
      container.classList.add("widget-shell");
      fn(container);
      return true;
    }
  };
})();
