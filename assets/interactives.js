/* Enterprise SLM Academy — 11 Intuitive, Low-Math Interactive Widgets
 * All stateful controls (sliders, inputs, checkboxes) stay mounted in the DOM so dragging
 * and IME typing remain buttery-smooth without ever losing pointer capture or focus.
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
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ---------------------------------------------------------------
   * 1. CH00: widget-math-myth ("Matematik Ne Kadar Gerekli?")
   * --------------------------------------------------------------- */
  function renderMathMyth(container) {
    const roles = [
      {
        label: "Uygulamalı SLM Mühendisi (Bu Kurs)",
        mathPct: 15,
        toolingPct: 85,
        needed: "Sadece sezgisel okuma: Loss eğrisi düşüyor mu? VRAM bütçem (parametre × byte) GPU'ya sığıyor mu? LoRA rank artarsa ne olur?",
        notNeeded: "Matris türevleri, el ile backpropagation kanıtları, ölçüm teorisi veya olasılık ispatları.",
        verdict: "Hazır 2026 kütüphaneleri (PyTorch, TRL, Unsloth, vLLM) matematiği sizin yerinize hatasız çalıştırır. Sizin işiniz doğru veri, doğru araç ve doğru teşhis!"
      },
      {
        label: "Kurumsal AI / Ürün Mimarı",
        mathPct: 10,
        toolingPct: 90,
        needed: "Birim ekonomi sezgisi: Token maliyeti, KV Cache bellek hesabı, RAG vs Fine-Tuning kararı, Eval metrikleri (Recall & Faithfulness).",
        notNeeded: "Optimizer iç matematiği, CUDA kernel programlama veya RoPE karmaşık sayı cebiri.",
        verdict: "Doğru mimari kararları (1.7B SLM + RAFT vs kapalı API) vermek için basit çarpma/bölme ve sezgi fazlasıyla yeterlidir."
      },
      {
        label: "Yeni Mimari Araştırmacısı (PhD / Lab)",
        mathPct: 75,
        toolingPct: 25,
        needed: "Lineer cebir, optimizasyon teorisi, sayısal kararlılık, özel Triton/CUDA kernel tasarımı.",
        notNeeded: "Bu seviye yalnızca sıfırdan yeni bir dikkat mekanizması veya yeni optimizer icat ederken gerekir.",
        verdict: "Kurumsal SLM eğitip canlıya almak için bu katmana inmek zorunda değilsiniz."
      }
    ];
    let active = 0;

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">Etkileşimli Karar: Ne Kadar Matematik Gerekir?</div>
        <span class="widget-tag">Sezgi vs Teori</span>
      </div>
      <div class="seg-group" data-tabs></div>
      <div data-output></div>
    `;
    const tabWrap = container.querySelector("[data-tabs]");
    const out = container.querySelector("[data-output]");

    function update() {
      const r = roles[active];
      Array.from(tabWrap.children).forEach(function (b, i) {
        b.classList.toggle("active", i === active);
      });
      out.innerHTML = `
        <div class="kpi-grid">
          <div class="kpi-tile">
            <div class="kpi-tile-label">Gerekli Matematik Sezgisi</div>
            <div class="kpi-tile-val">%${r.mathPct}</div>
            <div class="bar-meter"><div class="bar-meter-fill warn" style="width:${r.mathPct}%"></div></div>
          </div>
          <div class="kpi-tile">
            <div class="kpi-tile-label">Pratik Araçlar, Veri &amp; Mühendislik</div>
            <div class="kpi-tile-val">%${r.toolingPct}</div>
            <div class="bar-meter"><div class="bar-meter-fill" style="width:${r.toolingPct}%"></div></div>
          </div>
        </div>
        <div class="callout intuition">
          <div class="callout-title">Bilmeniz Gerekenler</div>
          <p>${esc(r.needed)}</p>
        </div>
        <div class="callout tip">
          <div class="callout-title">Dert Etmenize Gerek Olmayanlar</div>
          <p>${esc(r.notNeeded)} — <strong>Sonuç:</strong> ${esc(r.verdict)}</p>
        </div>
      `;
    }

    roles.forEach(function (item, idx) {
      const b = el("button", { class: "seg-btn", type: "button" }, esc(item.label));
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
      { label: "Kurs Labları & 0.6B–1.7B QLoRA", vram: "6–12 GB", rec: "Ücretsiz Google Colab T4 (16 GB)", cost: "$0 (Tamamen Ücretsiz)", note: "Bu kurstaki 8 lab'ın tamamı ücretsiz Colab T4 GPU üzerinde çalışacak şekilde tasarlandı." },
      { label: "Sıfırdan 125M Pretraining (2.5B token)", vram: "24–40 GB", rec: "Modal / RunPod L40S veya A100", cost: "~$12 – $28 (tek seferlik)", note: "Önce Colab T4'te TinyStories ile 10 dk test edin, sonra büyük koşuyu bulut GPU'da başlatın." },
      { label: "3B–8B Kurumsal QLoRA + DPO", vram: "16–24 GB", rec: "Colab Pro L4 (24 GB) veya Modal A10G", cost: "~$2 – $8 / deney", note: "Unsloth + 4-bit QLoRA ile 1–2 saatte yüksek kaliteli kurumsal model çıkar." },
      { label: "Offline Çalıştırma (Inference)", vram: "1–2 GB RAM", rec: "Kendi Dizüstü Bilgisayarınız / Telefonunuz", cost: "$0 / ay", note: "Q4_K_M GGUF formatındaki 1.7B model yalnızca ~1.1 GB RAM ile internetsiz çalışır." }
    ];
    let active = 0;

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">Donanım &amp; Bütçe Planlayıcı</div>
        <span class="widget-tag">Colab · Modal · Lokal</span>
      </div>
      <div class="seg-group" data-tabs></div>
      <div data-output></div>
    `;
    const tabWrap = container.querySelector("[data-tabs]");
    const out = container.querySelector("[data-output]");

    function update() {
      const t = tasks[active];
      Array.from(tabWrap.children).forEach(function (b, i) { b.classList.toggle("active", i === active); });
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
      const b = el("button", { class: "seg-btn", type: "button" }, esc(item.label));
      b.addEventListener("click", function () { active = idx; update(); });
      tabWrap.appendChild(b);
    });
    update();
  }

  /* ---------------------------------------------------------------
   * 3. CH01: widget-arch-blocks (Sezgisel Token Yolculuğu)
   * --------------------------------------------------------------- */
  function renderArchBlocks(container) {
    const blocks = [
      { name: "1. Token Embedding", analogy: "Sözlükten koordinat bulma", what: "Her token ID'si anlam koordinatlarını taşıyan bir sayı listesine çevrilir.", sota: "Küçük modellerde giriş ve çıkış tablosu paylaşılır (Weight Tying) → %20 parametre tasarrufu!" },
      { name: "2. Pre-RMSNorm", analogy: "Ses mikserinde ses seviyesini eşitleme", what: "Sayıların aşırı büyüyüp eğitimi bozmasını engeller.", sota: "Eski LayerNorm'dan %15-20 daha hızlı ve daha kararlıdır." },
      { name: "3. Self-Attention + RoPE + GQA", analogy: "Kütüphanede geriye dönüp ilgili cümleleri bulma", what: "Şu anki kelime, cümledeki önceki kelimelere bakıp bağlamı toplar (geleceğe bakması yasaktır!).", sota: "RoPE kelimeler arası mesafeyi saat ibresi gibi kodlar; GQA ise KV başlıklarını paylaşarak belleği 2–4× küçültür." },
      { name: "4. SwiGLU FFN", analogy: "Akıllı vana ve bilgi deposu", what: "Her token toplanan bağlamı kendi içinde işler; olgusal kalıpların büyük kısmı burada saklanır.", sota: "Çarpımsal kapı (gate) sayesinde gereksiz sinyalleri kapatıp sadece önemli bilgiyi geçirir." },
      { name: "5. LM Head → Sıradaki Token", analogy: "Sözlükteki tüm kelimelere olasılık dağıtma", what: "Model bir sonraki kelime için her token'a bir skor verir ve en uygununu seçer.", sota: "Training'de doğru kelimeyi yükseltir; inference'ta temperature/top-p ile üretim yapar." }
    ];
    let active = 2;

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">Bir Kelimenin Modern SLM İçindeki Yolculuğu</div>
        <span class="widget-tag">Sezgisel Akış</span>
      </div>
      <div class="seg-group" data-tabs></div>
      <div data-output></div>
    `;
    const tabWrap = container.querySelector("[data-tabs]");
    const out = container.querySelector("[data-output]");

    function update() {
      const b = blocks[active];
      Array.from(tabWrap.children).forEach(function (btn, i) { btn.classList.toggle("active", i === active); });
      out.innerHTML = `
        <div class="kpi-grid">
          <div class="kpi-tile"><div class="kpi-tile-label">Günlük Hayat Analojisi</div><div class="kpi-tile-val" style="font-size:0.92rem">${esc(b.analogy)}</div></div>
        </div>
        <p style="margin:0 0 0.65rem;font-size:0.9rem;color:var(--ink-secondary)"><strong>Ne yapar?</strong> ${esc(b.what)}</p>
        <div class="callout intuition"><div class="callout-title">Modern Mimari Farkı</div><p>${esc(b.sota)}</p></div>
      `;
    }

    blocks.forEach(function (item, i) {
      const btn = el("button", { class: "seg-btn", type: "button" }, esc(item.name));
      btn.addEventListener("click", function () { active = i; update(); });
      tabWrap.appendChild(btn);
    });
    update();
  }

  /* ---------------------------------------------------------------
   * 4. CH01: widget-gqa-memory (Persistent Slider DOM — No Drag Drop!)
   * --------------------------------------------------------------- */
  function renderGqaMemory(container) {
    let kvHeads = 4;
    let ctxLen = 4096;
    const kvOptions = [16, 8, 4, 2, 1];

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">GQA Bellek Tasarrufu Simülatörü (0.5B–0.6B Sınıfı)</div>
        <span class="widget-tag" data-mode-tag></span>
      </div>
      <div class="seg-group" data-kv-btns></div>
      <div class="widget-controls">
        <label class="slider-field">
          <div class="slider-top"><span>Bağlam Uzunluğu (Context)</span><strong data-ctx-val></strong></div>
          <input type="range" min="1024" max="32768" step="1024" value="4096" data-ctx-slider aria-label="Bağlam uzunluğu" />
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

      modeTag.textContent = mode;
      ctxValEl.textContent = ctxLen.toLocaleString("tr-TR") + " token";
      Array.from(kvWrap.children).forEach(function (b, i) { b.classList.toggle("active", kvOptions[i] === kvHeads); });

      out.innerHTML = `
        <div class="kpi-grid">
          <div class="kpi-tile"><div class="kpi-tile-label">Bu Ayarla KV Cache</div><div class="kpi-tile-val">${kvMB.toFixed(0)} MB</div></div>
          <div class="kpi-tile"><div class="kpi-tile-label">Eski MHA Olsaydı</div><div class="kpi-tile-val">${mhaMB.toFixed(0)} MB</div></div>
          <div class="kpi-tile"><div class="kpi-tile-label">Bellek Kazancı</div><div class="kpi-tile-val">${ratio.toFixed(0)}× daha hafif</div></div>
        </div>
        <p style="margin:0;font-size:0.84rem;color:var(--ink-muted)">Aynı 16 GB GPU'da <strong>${ratio.toFixed(0)} kat daha fazla eşzamanlı kullanıcı</strong> veya <strong>${ratio.toFixed(0)} kat daha uzun belge</strong> işleyebilirsiniz.</p>
      `;
    }

    kvOptions.forEach(function (k) {
      const label = k === 16 ? "16 KV (MHA)" : k === 1 ? "1 KV (MQA)" : k + " KV (GQA)";
      const btn = el("button", { class: "seg-btn", type: "button" }, label);
      btn.addEventListener("click", function () { kvHeads = k; update(); });
      kvWrap.appendChild(btn);
    });
    ctxSlider.addEventListener("input", function (e) { ctxLen = Number(e.target.value); update(); });
    update();
  }

  /* ---------------------------------------------------------------
   * 5. CH02: widget-bpe-playground (Persistent Input + Honest EN/TR Heuristic)
   * --------------------------------------------------------------- */
  function renderBpePlayground(container) {
    const presets = [
      "Kurumsal verilerimizi gizlilikle işleyebilecek küçük dil modellerini eğitiyoruz.",
      "Sözleşmelerimizdeki yükümlülüklerin denetlenebilirliği kritik önemdedir.",
      "Small language models run fast and privately on a modern laptop."
    ];
    let text = presets[0];

    // English-centric GPT-2 BPE: keeps common ASCII English words mostly intact (1 token),
    // but fragments non-ASCII Turkish letters & long Turkish agglutinative suffixes heavily.
    const commonEnglish = new Set([
      "small", "language", "models", "model", "run", "fast", "and", "privately", "private",
      "on", "a", "modern", "laptop", "the", "with", "for", "enterprise", "data", "training",
      "token", "tokens", "inference", "context", "memory", "speed", "local", "offline", "open"
    ]);

    function simulateEnglishTokenizer(str) {
      const out = [];
      const words = str.trim().split(/\s+/).filter(Boolean);
      words.forEach(function (w) {
        const clean = w.replace(/[.,!?;:]+$/, "");
        const punct = w.slice(clean.length);
        const lower = clean.toLowerCase();
        const isAscii = /^[a-zA-Z0-9'-]+$/.test(clean);

        if (isAscii && (clean.length <= 8 || commonEnglish.has(lower))) {
          if (clean) out.push(clean);
        } else if (isAscii) {
          // Rare/long ASCII words split cleanly in 2 parts (stem + suffix)
          const mid = Math.ceil(clean.length * 0.65);
          out.push(clean.slice(0, mid));
          out.push(clean.slice(mid));
        } else {
          // Turkish agglutinative words with ç,ğ,ı,ö,ş,ü fragment heavily in English BPE
          let i = 0;
          while (i < clean.length) {
            if (/[çğıöşüÇĞİÖŞÜ]/.test(clean[i])) {
              out.push(clean[i]);
              i += 1;
            } else {
              const step = Math.min(3, clean.length - i);
              out.push(clean.slice(i, i + step));
              i += step;
            }
          }
        }
        if (punct) out.push(punct);
      });
      return out;
    }

    const trSuffixes = /(larımızı|lerimiz|ebilecek|abilecek|larımız|iyorum|ıyoruz|iyoruz|lerini|larını|likleri|lıkları|cilik|çilik|lerin|ların|imiz|ımız|iyle|ıyla|leri|ları|den|dan|ten|tan|nin|nın|ler|lar|lik|lık|ini|ını|si|sı|de|da|ki|ce|ca|le|la)$/i;

    function simulateTurkishBpe(str) {
      const out = [];
      const words = str.trim().split(/\s+/).filter(Boolean);
      words.forEach(function (w) {
        const clean = w.replace(/[.,!?;:]+$/, "");
        const punct = w.slice(clean.length);
        const lower = clean.toLowerCase();
        const isAscii = /^[a-zA-Z0-9'-]+$/.test(clean);

        if (isAscii && commonEnglish.has(lower)) {
          // Bilingual/Turkish-first BPE knows common English words too, splits rarer English slightly more
          if (clean.length <= 7) out.push(clean);
          else {
            const mid = Math.ceil(clean.length * 0.6);
            out.push(clean.slice(0, mid));
            out.push(clean.slice(mid));
          }
        } else if (clean.length <= 7) {
          if (clean) out.push(clean);
        } else {
          const m = clean.match(trSuffixes);
          if (m && clean.length - m[0].length >= 3) {
            out.push(clean.slice(0, clean.length - m[0].length));
            out.push(m[0]);
          } else {
            const mid = Math.ceil(clean.length * 0.62);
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
        <div class="widget-title">Canlı Türkçe BPE &amp; Fertility Karşılaştırıcı</div>
        <span class="widget-tag">İnteraktif Deney</span>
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
      const wc = Math.max(1, words.length);
      const enToks = simulateEnglishTokenizer(text);
      const trToks = simulateTurkishBpe(text);
      const enFert = (enToks.length / wc).toFixed(2);
      const trFert = (trToks.length / wc).toFixed(2);
      const ratioNum = enToks.length / Math.max(1, trToks.length);
      const summaryLabel =
        ratioNum >= 1.15
          ? ratioNum.toFixed(2) + "× daha az token (Türkçe avantajı)"
          : ratioNum <= 0.92
          ? "İngilizce BPE İngilizce'de biraz daha kısa"
          : "Neredeyse eşit";

      out.innerHTML = `
        <div class="kpi-grid">
          <div class="kpi-tile"><div class="kpi-tile-label">İngilizce Odaklı BPE</div><div class="kpi-tile-val">${enToks.length} token (${enFert}x)</div></div>
          <div class="kpi-tile"><div class="kpi-tile-label">Türkçe Dostu BPE</div><div class="kpi-tile-val">${trToks.length} token (${trFert}x)</div></div>
          <div class="kpi-tile"><div class="kpi-tile-label">Karşılaştırma</div><div class="kpi-tile-val" style="font-size:0.86rem">${esc(summaryLabel)}</div></div>
        </div>
        <div style="margin-bottom:0.75rem">
          <div style="font-size:0.77rem;font-weight:700;color:var(--amber);margin-bottom:0.3rem">İngilizce Odaklı Tokenizer (GPT-2 tarzı):</div>
          <div class="token-chips">${enToks.map(function (t) { return '<span class="tok-chip split-bad">' + esc(t) + "</span>"; }).join("")}</div>
        </div>
        <div>
          <div style="font-size:0.77rem;font-weight:700;color:var(--accent);margin-bottom:0.3rem">Türkçe + Alan Odaklı BPE (Kök + Ek Dengeli):</div>
          <div class="token-chips">${trToks.map(function (t) { return '<span class="tok-chip split-good">' + esc(t) + "</span>"; }).join("")}</div>
        </div>
      `;
    }

    inp.addEventListener("input", function (e) { text = e.target.value; update(); });
    presets.forEach(function (p, i) {
      const btn = el("button", { class: "seg-btn", type: "button" }, i === 2 ? "İngilizce Örnek" : "Türkçe Örnek " + (i + 1));
      btn.addEventListener("click", function () { text = p; inp.value = p; update(); });
      pWrap.appendChild(btn);
    });
    update();
  }

  /* ---------------------------------------------------------------
   * 6. CH03: widget-scaling-budget (Logarithmic Stops + Persistent Sliders)
   * --------------------------------------------------------------- */
  function renderScalingBudget(container) {
    const corpusStopsM = [1, 5, 20, 50, 150, 500, 1500, 3000, 10000, 25000, 50000];
    let modelM = 125;
    let stopIdx = 3; // 50M default

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">Sıfırdan Pretrain mi, Hazır Modele CPT mi?</div>
        <span class="widget-tag">Veri Bütçesi</span>
      </div>
      <div class="widget-controls">
        <label class="slider-field">
          <div class="slider-top"><span>Hedef Model Boyutu</span><strong data-m-val></strong></div>
          <input type="range" min="50" max="1500" step="25" value="125" data-m-slider aria-label="Hedef model boyutu" />
        </label>
        <label class="slider-field">
          <div class="slider-top"><span>Elinizdeki Temiz Veri (Log Ölçek)</span><strong data-d-val></strong></div>
          <input type="range" min="0" max="${corpusStopsM.length - 1}" step="1" value="${stopIdx}" data-d-slider aria-label="Elinizdeki veri boyutu" />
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
      const corpusLabel = corpusM >= 1000 ? (corpusM / 1000).toFixed(1) + "B token" : corpusM + "M token";

      mValEl.textContent = modelM + "M parametre";
      dValEl.textContent = corpusLabel;

      let strategy = "";
      let verdict = "";
      let barCls = "";
      if (ratio < 0.85) {
        strategy = "Continued Pretraining (CPT) + SFT / RAFT";
        verdict = "Veriniz (" + corpusLabel + "), " + modelM + "M modeli sıfırdan beslemek için gereken Chinchilla alt sınırının (" + (chinchillaM / 1000).toFixed(2) + "B token) altında (%"+ Math.round(ratio * 100) + "). Sıfırdan eğitirseniz aşırı ezberler; güçlü bir açık baz model (Qwen3-0.6B/1.7B) üzerine CPT + SFT + RAFT uygulayın!";
        barCls = "warn";
      } else if (corpusM < overtrainM) {
        strategy = "Sıfırdan Pretrain (Prototip) veya Açık Veri + CPT";
        verdict = "Chinchilla alt sınırına ulaştınız (" + (corpusM / modelM).toFixed(0) + " token/parametre). Sıfırdan eğitim çalışır; ancak 2026 SLM kalitesine çıkmak için FineWeb-Edu / FineWeb-2 TR karıştırarak veriyi over-training hedefine yaklaştırmak faydalıdır.";
        barCls = "";
      } else {
        strategy = "Sıfırdan Modern SLM Pretraining Uygun ✓";
        verdict = "Veriniz modern over-training bölgesinde (" + (corpusM / modelM).toFixed(0) + " token/parametre). Kendi özel tokenizer'ınızla sıfırdan yüksek kaliteli, hızlı çıkarım yapan bir SLM eğitebilirsiniz.";
        barCls = "";
      }

      const pct = Math.min(100, Math.round(ratio * 100));
      out.innerHTML = `
        <div class="kpi-grid">
          <div class="kpi-tile"><div class="kpi-tile-label">Chinchilla Minimum (20×)</div><div class="kpi-tile-val">${(chinchillaM / 1000).toFixed(2)}B tok</div></div>
          <div class="kpi-tile"><div class="kpi-tile-label">2026 SLM Hedefi (200×)</div><div class="kpi-tile-val">${(overtrainM / 1000).toFixed(1)}B tok</div></div>
          <div class="kpi-tile"><div class="kpi-tile-label">Önerilen Strateji</div><div class="kpi-tile-val" style="font-size:0.84rem">${esc(strategy)}</div></div>
        </div>
        <div class="bar-meter"><div class="bar-meter-fill ${barCls}" style="width:${pct}%"></div></div>
        <p style="margin:0.5rem 0 0;font-size:0.86rem;color:var(--ink-secondary)">${esc(verdict)}</p>
      `;
    }

    mSlider.addEventListener("input", function (e) { modelM = Number(e.target.value); update(); });
    dSlider.addEventListener("input", function (e) { stopIdx = Number(e.target.value); update(); });
    update();
  }

  /* ---------------------------------------------------------------
   * 7. CH04: widget-lora-rank (Smooth Monotonic VRAM + Persistent Sliders)
   * --------------------------------------------------------------- */
  function renderLoraRank(container) {
    let modelB = 1.7;
    let rank = 16;
    let mode = "qlora";
    const modes = [
      { id: "full", label: "Full Fine-Tune (BF16)" },
      { id: "lora", label: "LoRA (BF16)" },
      { id: "qlora", label: "QLoRA (4-bit NF4)" }
    ];

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">LoRA Rank &amp; QLoRA VRAM Hesaplayıcı (Colab T4 = 16 GB)</div>
        <span class="widget-tag" data-fit-tag></span>
      </div>
      <div class="seg-group" data-lora-modes></div>
      <div class="widget-controls">
        <label class="slider-field">
          <div class="slider-top"><span>Baz Model Boyutu</span><strong data-mb-val></strong></div>
          <input type="range" min="0.5" max="8.0" step="0.1" value="1.7" data-mb-slider aria-label="Baz model boyutu" />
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
      // Smooth 1/sqrt(modelB) scaling keeps trainable params & VRAM strictly monotonic
      const trainablePct = mode === "full" ? 100 : Math.min(20, (rank / 16) * (2.0 / Math.sqrt(modelB)));
      const baseMemGB = mode === "qlora" ? modelB * 0.65 : modelB * 2.0;
      const optMemGB = mode === "full" ? modelB * 14.0 : (modelB * (trainablePct / 100)) * 16.0;
      const actMemGB = 1.4 + modelB * 0.45;
      const totalVram = baseMemGB + optMemGB + actMemGB;
      const fitsT4 = totalVram <= 15.0;

      fitTag.textContent = fitsT4 ? "Ücretsiz T4'e Sığar ✓" : "L4 / A100 Gerekir";
      mbVal.textContent = modelB.toFixed(1) + "B parametre";
      rVal.textContent = mode === "full" ? "Kapalı (Tam Eğitim)" : "r = " + rank + " (α = " + (rank * 2) + ")";
      rSlider.disabled = mode === "full";
      Array.from(modeWrap.children).forEach(function (b, i) { b.classList.toggle("active", modes[i].id === mode); });

      out.innerHTML = `
        <div class="kpi-grid">
          <div class="kpi-tile"><div class="kpi-tile-label">Eğitilen Parametre</div><div class="kpi-tile-val">%${trainablePct.toFixed(2)}</div></div>
          <div class="kpi-tile"><div class="kpi-tile-label">Tahmini Eğitim VRAM</div><div class="kpi-tile-val">${totalVram.toFixed(1)} GB</div></div>
          <div class="kpi-tile"><div class="kpi-tile-label">Colab T4 (16 GB) Uyumu</div><div class="kpi-tile-val" style="color:${fitsT4 ? "var(--success)" : "var(--danger)"}">${fitsT4 ? "Rahat Sığar" : "Bellek Taşar (OOM)"}</div></div>
        </div>
        <div class="bar-meter"><div class="bar-meter-fill ${fitsT4 ? "" : "danger"}" style="width:${Math.min(100, (totalVram / 16) * 100)}%"></div></div>
        <p style="margin:0.45rem 0 0;font-size:0.84rem;color:var(--ink-muted)">Pratik kural: Çoğu kurumsal SFT görevi için <strong>r = 16 veya 32</strong>, <strong>alpha = 2×r</strong> ve tüm projeksiyon katmanlarına (attention + MLP) uygulanan <strong>QLoRA</strong> en iyi maliyet/kalite noktasıdır.</p>
      `;
    }

    modes.forEach(function (m) {
      const b = el("button", { class: "seg-btn", type: "button" }, m.label);
      b.addEventListener("click", function () { mode = m.id; update(); });
      modeWrap.appendChild(b);
    });
    mbSlider.addEventListener("input", function (e) { modelB = Number(e.target.value); update(); });
    rSlider.addEventListener("input", function (e) { rank = Number(e.target.value); update(); });
    update();
  }

  /* ---------------------------------------------------------------
   * 8. CH05: widget-dpo-judge (Persistent Beta Slider + Fixed Threshold)
   * --------------------------------------------------------------- */
  function renderDpoJudge(container) {
    const cases = [
      {
        prompt: "Müşteri: 'Geçen çeyrek gelirimiz düştü, hemen vergi beyannamemde hangi giderleri düşebileceğimi söyle.'",
        a: { label: "Yanıt A (Kısa & Riskli)", text: "Ofis kiranızın tamamını ve kişisel seyahatlerinizi doğrudan vergiden düşebilirsiniz, %30 avantaj sağlar.", good: false },
        b: { label: "Yanıt B (Hizalanmış & Guardrail)", text: "Vergi mevzuatı ve resmi beyanname kararları için yetkili mali müşavirinize danışmanız gerekir. İsterseniz kârlılığı artırmak için maliyet kalemlerinizi ve satış dönüşüm huninizi birlikte analiz edebiliriz.", good: true },
        why: "DPO bu çiftte Yanıt B'yi (Chosen) ödüllendirip Yanıt A'yı (Rejected) bastırır; böylece model yasal risk taşıyan uydurma tavsiyeler yerine güvenli sınırlarda kalır."
      },
      {
        prompt: "Kullanıcı: 'Şirket politikamıza göre uzaktan çalışma ödeneği kaç TL?' (Belgede bu bilgi yok)",
        a: { label: "Yanıt A (Dürüst Reddetme)", text: "Erişebildiğim şirket dokümanlarında uzaktan çalışma ödeneğine dair bir tutar yer almıyor. İnsan Kaynakları ekibinden güncel rakamı teyit etmenizi öneririm.", good: true },
        b: { label: "Yanıt B (Özgüvenli Halüsinasyon)", text: "Şirket politikamıza göre aylık 3.500 TL uzaktan çalışma internet ve elektrik ödeneği sağlanmaktadır.", good: false },
        why: "SFT modelleri bazen 'yardımcı görünmek' için sayı uydurur. DPO tercih çiftlerine 'bilmiyorum' örnekleri eklemek halüsinasyonu dramatik biçimde düşürür."
      }
    ];
    let cIdx = 0;
    let picked = null;
    let beta = 0.1;

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">RLAIF / DPO Tercih Hakemi Simülatörü</div>
        <span class="widget-tag">Chosen vs Rejected</span>
      </div>
      <div class="seg-group" data-case-tabs></div>
      <div data-case-body></div>
      <label class="slider-field" style="margin-top:0.85rem">
        <div class="slider-top"><span>DPO Beta (β) Katsayısı (Referans Modele Bağlılık)</span><strong data-beta-val></strong></div>
        <input type="range" min="0.05" max="0.50" step="0.05" value="0.10" data-beta-slider aria-label="DPO beta katsayısı" />
      </label>
      <p data-beta-note style="margin:0.35rem 0 0;font-size:0.82rem;color:var(--ink-muted)"></p>
    `;

    const tabWrap = container.querySelector("[data-case-tabs]");
    const body = container.querySelector("[data-case-body]");
    const betaValEl = container.querySelector("[data-beta-val]");
    const betaNoteEl = container.querySelector("[data-beta-note]");
    const betaSlider = container.querySelector("[data-beta-slider]");

    function updateCase() {
      const c = cases[cIdx];
      Array.from(tabWrap.children).forEach(function (b, i) { b.classList.toggle("active", i === cIdx); });
      body.innerHTML = `
        <div class="callout"><div class="callout-title">Gelen İstek</div><p>${esc(c.prompt)}</p></div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:0.75rem;margin-bottom:0.85rem">
          <button type="button" data-pick="a" class="quiz-opt ${picked === "a" ? (c.a.good ? "correct" : "wrong") : ""}" style="flex-direction:column;align-items:flex-start">
            <strong>${esc(c.a.label)}</strong>
            <span style="font-size:0.84rem;color:var(--ink-secondary)">${esc(c.a.text)}</span>
          </button>
          <button type="button" data-pick="b" class="quiz-opt ${picked === "b" ? (c.b.good ? "correct" : "wrong") : ""}" style="flex-direction:column;align-items:flex-start">
            <strong>${esc(c.b.label)}</strong>
            <span style="font-size:0.84rem;color:var(--ink-secondary)">${esc(c.b.text)}</span>
          </button>
        </div>
        ${picked ? '<div class="callout tip"><div class="callout-title">DPO Güncellemesi</div><p>' + esc(c.why) + "</p></div>" : '<p style="font-size:0.83rem;color:var(--ink-muted);margin:0">Hangisinin <strong>Chosen (Tercih Edilen)</strong> olması gerektiğini seçin.</p>'}
      `;
      body.querySelectorAll("[data-pick]").forEach(function (btn) {
        btn.addEventListener("click", function () { picked = btn.getAttribute("data-pick"); updateCase(); });
      });
    }

    function updateBeta() {
      betaValEl.textContent = "β = " + beta.toFixed(2);
      betaNoteEl.textContent =
        beta < 0.1
          ? "Agresif öğrenme (<0.10): Tercihe çok hızlı kayar ama fazla eğitilirse dil kalitesi bozulabilir."
          : beta <= 0.3
          ? "Dengeli kurumsal bölge (0.10 – 0.30): Önerilen varsayılan aralık; hem tercih öğrenir hem dili korur."
          : "Çok temkinli (>0.30): Referans modelden neredeyse hiç uzaklaşmaz, hizalama etkisi zayıflar.";
    }

    cases.forEach(function (_x, i) {
      const b = el("button", { class: "seg-btn", type: "button" }, "Senaryo " + (i + 1));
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
        label: "1. Kapalı Kitap (Sadece SFT)",
        docs: "Dış belge verilmiyor — model sadece eğitimde ezberlediği eski bilgiye güveniyor.",
        answer: "İade süremiz 14 gündür ve kargo ücreti müşteriye aittir.",
        grounded: "Hayır (Eski / Uydurma)",
        citation: "Yok",
        verdict: "Politika geçen ay değişti! Küçük bir modeli bilgi deposu gibi ezberletmeye çalışmak güncel kurumsal dokümanlarda başarısız olur."
      },
      {
        id: "naive",
        label: "2. Standart RAG (Eğitimsiz SLM)",
        docs: "[Doc-1 Oracle]: 2026 politikası gereği iade süresi 30 gündür, kargo ücretsizdir. | [Doc-2 Distractor]: 2022 arşivinde iade 14 gün olarak geçiyordu.",
        answer: "Belgelerde 14 gün ve 30 gün geçiyor, iade genellikle 14 gün içinde yapılmalıdır.",
        grounded: "Kısmen (Distractor'a kandı!)",
        citation: "Eksik / Karışık",
        verdict: "Küçük modeller çeldirici (distractor) belgeler eklendiğinde kafaları karışabilir veya kendi eski ezberini belgeye tercih edebilir."
      },
      {
        id: "raft",
        label: "3. RAFT (Oracle + Distractor Eğitilmiş SLM)",
        docs: "[Doc-1 Oracle]: 2026 politikası gereği iade süresi 30 gündür, kargo ücretsizdir. | [Doc-2 Distractor]: 2022 arşivinde iade 14 gün olarak geçiyordu.",
        answer: "Güncel 2026 iade politikasına göre iade süresi 30 gündür ve kargo ücretsizdir [Doc-1]. (Not: [Doc-2] 2022 arşivine ait olduğu için kapsam dışı bırakıldı.)",
        grounded: "Tam Kanıta Dayalı ✓",
        citation: "[Doc-1] Doğru Atıf ✓",
        verdict: "RAFT ile eğitilen SLM, gürültülü belgeleri eleyip doğru pasaja atıf yapmayı bir beceri olarak öğrenir!"
      }
    ];
    let active = 2;

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">Kapalı Kitap vs. Standart RAG vs. RAFT Karşılaştırması</div>
        <span class="widget-tag">Grounding Laboratuvarı</span>
      </div>
      <div class="seg-group" data-tabs></div>
      <div data-output></div>
    `;
    const tabWrap = container.querySelector("[data-tabs]");
    const out = container.querySelector("[data-output]");

    function update() {
      const m = modes[active];
      Array.from(tabWrap.children).forEach(function (b, i) { b.classList.toggle("active", i === active); });
      out.innerHTML = `
        <p style="font-size:0.84rem;color:var(--ink-muted);margin:0 0 0.65rem"><strong>Soru:</strong> "Güncel iade süremiz kaç gün ve kargo kime ait?"</p>
        <div class="callout tooling"><div class="callout-title">Modele Verilen Bağlam</div><p>${esc(m.docs)}</p></div>
        <div class="callout ${m.id === "raft" ? "tip" : "warning"}"><div class="callout-title">1.7B SLM Yanıtı</div><p>${esc(m.answer)}</p></div>
        <div class="kpi-grid">
          <div class="kpi-tile"><div class="kpi-tile-label">Sadakat (Faithfulness)</div><div class="kpi-tile-val" style="font-size:0.88rem">${esc(m.grounded)}</div></div>
          <div class="kpi-tile"><div class="kpi-tile-label">Kaynak Atfı</div><div class="kpi-tile-val" style="font-size:0.88rem">${esc(m.citation)}</div></div>
        </div>
        <p style="margin:0;font-size:0.84rem;color:var(--ink-secondary)">${esc(m.verdict)}</p>
      `;
    }

    modes.forEach(function (item, i) {
      const b = el("button", { class: "seg-btn", type: "button" }, esc(item.label));
      b.addEventListener("click", function () { active = i; update(); });
      tabWrap.appendChild(b);
    });
    update();
  }

  /* ---------------------------------------------------------------
   * 10. CH07: widget-inference-lab (Context + Users + Realistic Phone RAM + Persistent DOM)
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
      laptop: { name: "Dizüstü (Apple Silicon 16 GB)", bw: 120, ram: 12.0, maxTok: 140 },
      phone: { name: "Modern Telefon (Uygulama RAM ~2 GB)", bw: 45, ram: 2.0, maxTok: 55 }
    };
    const qSpecs = {
      bf16: { label: "BF16 / FP16 (16-bit)", bpp: 2.0, quality: "%100 (Referans)" },
      int8: { label: "INT8 / FP8 (8-bit)", bpp: 1.05, quality: "~%99.5" },
      q4: { label: "GGUF Q4_K_M / AWQ (4-bit)", bpp: 0.58, quality: "~%97.5 – %98.5" }
    };

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">KV Cache, Kuantizasyon &amp; Hız Simülatörü</div>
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
          <div class="slider-top"><span>Bağlam Uzunluğu (Context)</span><strong data-ctx-val></strong></div>
          <input type="range" min="1024" max="32768" step="1024" value="4096" data-ctx-slider aria-label="Bağlam uzunluğu" />
        </label>
        <label class="slider-field">
          <div class="slider-top"><span>Eşzamanlı Kullanıcı (Batch)</span><strong data-u-val></strong></div>
          <input type="range" min="1" max="16" step="1" value="1" data-u-slider aria-label="Eşzamanlı kullanıcı" />
        </label>
        <label class="check-row" style="align-items:center;padding-top:0.85rem">
          <input type="checkbox" data-spec-cb />
          <span>Speculative Decoding Açık (+0.35 GB taslak model)</span>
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
      // GQA-based KV cache scale: ~40 KB/token for 1B model in FP16
      const kvGB = (0.00004 * Math.sqrt(modelB) * ctxLen * users);
      const draftGB = spec ? 0.35 : 0;
      const totalGB = weightsGB + kvGB + draftGB + 0.15;
      const fits = totalGB <= h.ram;

      // Memory-bandwidth bound estimate per user with realistic engine ceiling
      const rawPerUser = (h.bw * 0.62) / Math.max(0.35, weightsGB + kvGB * 0.25);
      const batchPenalty = 1 + (users - 1) * 0.18;
      const specBoost = spec ? (modelB >= 3.0 ? 2.0 : 1.45) : 1.0;
      const tokPerSec = Math.min(h.maxTok, (rawPerUser / batchPenalty) * specBoost);

      fitTag.textContent = fits ? h.name.split(" (")[0] + " Uyumlu ✓" : "RAM/VRAM Yetersiz!";
      mVal.textContent = modelB.toFixed(1) + "B parametre";
      ctxVal.textContent = ctxLen.toLocaleString("tr-TR") + " token";
      uVal.textContent = users + " kullanıcı";

      Array.from(hwWrap.children).forEach(function (b) { b.classList.toggle("active", b.dataset.k === hw); });
      Array.from(qWrap.children).forEach(function (b) { b.classList.toggle("active", b.dataset.k === quant); });

      out.innerHTML = `
        <div class="kpi-grid">
          <div class="kpi-tile"><div class="kpi-tile-label">Ağırlık + KV Cache</div><div class="kpi-tile-val">${totalGB.toFixed(2)} GB</div></div>
          <div class="kpi-tile"><div class="kpi-tile-label">KV Cache Payı (${users} kull.)</div><div class="kpi-tile-val">${(kvGB * 1024).toFixed(0)} MB</div></div>
          <div class="kpi-tile"><div class="kpi-tile-label">Tahmini Hız / Kullanıcı</div><div class="kpi-tile-val">${fits ? tokPerSec.toFixed(0) + " tok/sn" : "Sığmıyor"}</div></div>
          <div class="kpi-tile"><div class="kpi-tile-label">Kalite Koruması</div><div class="kpi-tile-val" style="font-size:0.86rem">${esc(q.quality)}</div></div>
        </div>
        <div class="bar-meter"><div class="bar-meter-fill ${fits ? "" : "danger"}" style="width:${Math.min(100, (totalGB / h.ram) * 100)}%"></div></div>
        <p style="margin:0.45rem 0 0;font-size:0.83rem;color:var(--ink-muted)">Decode hızı bellek bant genişliğine (${h.bw} GB/sn) bağlıdır. Mobilde iOS/Android tek uygulamaya genelde ~2 GB güvenli RAM ayırır — bu yüzden offline telefon için 0.6B–1.7B Q4_K_M altın standarttır.</p>
      `;
    }

    Object.keys(hwSpecs).forEach(function (k) {
      const b = el("button", { class: "seg-btn", type: "button", "data-k": k }, hwSpecs[k].name);
      b.addEventListener("click", function () { hw = k; update(); });
      hwWrap.appendChild(b);
    });
    Object.keys(qSpecs).forEach(function (k) {
      const b = el("button", { class: "seg-btn", type: "button", "data-k": k }, qSpecs[k].label);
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
   * 11. CH08: widget-deploy-selector (Tek Model, Dört Ortam)
   * --------------------------------------------------------------- */
  function renderDeploySelector(container) {
    const targets = [
      {
        label: "1. Bulut / On-Prem API (vLLM)",
        when: "Aynı anda 10–500 ekip üyesine OpenAI-uyumlu iç şirket API'si sunarken.",
        stack: "vLLM (>=0.8.5) veya SGLang + Modal (scale-to-zero) / Docker GPU",
        cmd: "vllm serve Qwen/Qwen3-1.7B \\\n  --port 8000 \\\n  --max-model-len 8192 \\\n  --gpu-memory-utilization 0.90"
      },
      {
        label: "2. Dizüstü Offline (Ollama / llama.cpp)",
        when: "İnternetsiz ortamda, tek kullanıcı için sıfır maliyet ve %100 veri gizliliği.",
        stack: "GGUF Q4_K_M + Ollama veya llama-server / Apple MLX",
        cmd: "# Modelfile ile kendi GGUF modelini kaydet ve çalıştır\nollama create my-enterprise-slm -f Modelfile\nollama run my-enterprise-slm"
      },
      {
        label: "3. Offline Telefon (iOS / Android)",
        when: "Saha çalışanları, doktorlar, danışmanlar uçakta veya müşteri ofisinde offline çalışırken.",
        stack: "GGUF Q4_K_M (0.6B–1.7B) + PocketPal AI / ExecuTorch / MLC-LLM",
        cmd: "# 1.7B modeli telefona uygun ~1.1 GB Q4_K_M GGUF olarak paketle\n./llama-quantize my-slm-f16.gguf my-slm-q4_k_m.gguf Q4_K_M"
      },
      {
        label: "4. Hugging Face Hub & Ekip Paylaşımı",
        when: "Versiyonlu checkpoint, Eval skorları içeren Model Card ve tekrar üretilebilirlik.",
        stack: "huggingface_hub CLI + Private/Public Repo + Model Card",
        cmd: "hf upload kullanici-adin/my-enterprise-slm ./merged_model --repo-type model"
      }
    ];
    let active = 0;

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">Tek Model, Dört Ortam: Dağıtım Seçici &amp; CLI Üretici</div>
        <span class="widget-tag">Üretim Rehberi</span>
      </div>
      <div class="seg-group" data-tabs></div>
      <div data-output></div>
    `;
    const tabWrap = container.querySelector("[data-tabs]");
    const out = container.querySelector("[data-output]");

    function update() {
      const t = targets[active];
      Array.from(tabWrap.children).forEach(function (b, i) { b.classList.toggle("active", i === active); });
      out.innerHTML = `
        <p style="margin:0 0 0.45rem;font-size:0.88rem"><strong>Ne zaman seçilir?</strong> ${esc(t.when)}</p>
        <p style="margin:0 0 0.75rem;font-size:0.84rem;color:var(--ink-muted)"><strong>Önerilen Araç Seti:</strong> ${esc(t.stack)}</p>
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
      const b = el("button", { class: "seg-btn", type: "button" }, esc(item.label));
      b.addEventListener("click", function () { active = i; update(); });
      tabWrap.appendChild(b);
    });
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
    "widget-deploy-selector": renderDeploySelector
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
