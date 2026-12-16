/* Unified SLM Visual Studio — Track 2: Data, Pretraining & Post-Training
 * Visuals for Chapters 02, 03, 04, and 05.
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
   * 8. CH02: vis-ch02-curation-funnel (5-Stage Curation & PII Order)
   * --------------------------------------------------------------- */
  function renderCurationFunnel(container) {
    const stages = [
      {
        num: 1, title: "1. Extract", docs: "100.0K", pct: 100,
        before: "<html><div class='nav'>Ana Sayfa</div><p>TR33 0006 1005 1978 6457 8413 26 | TCKN: 12345678901 | Tel: 0532 555 12 34 — İade 30 gün.</p></html>",
        after: "TR33 0006 1005 1978 6457 8413 26 | TCKN: 12345678901 | Tel: 0532 555 12 34 — İade 30 gün.",
        note: "HTML/PDF çöpü (navigasyon, footer, bozuk kırılımlar) temizlenir; yalnızca gerçek gövde metni kalır."
      },
      {
        num: 2, title: "2. Quality / Lang", docs: "82.4K", pct: 82,
        before: "TR33 0006 ... — İade 30 gün.\n[404 Page Not Found — lorem ipsum click here]",
        after: "TR33 0006 1005 1978 6457 8413 26 | TCKN: 12345678901 | Tel: 0532 555 12 34 — İade 30 gün.",
        note: "Kısa çöp satırlar, 404 hata sayfaları ve hedef dil dışı (FastText lid < 0.65) belgeler elenir (-%17.6)."
      },
      {
        num: 3, title: "3. PII Redact", docs: "71.0K", pct: 71,
        before: "IBAN: TR330006100519786457841326 | TCKN: 12345678901 | Tel: 05325551234",
        afterSafe: "IBAN: <IBAN> | TCKN: <TCKN> | Tel: <TEL>",
        afterBug: "IBAN: TR<TCKN><TCKN>26 | TCKN: <TCKN> | Tel: <TCKN>",
        noteSafe: "Güvenli Regex Sırası (IBAN → TEL → TCKN): Önce 26 haneli IBAN ve telefon maskelenir, sonra 11 haneli TCKN temizlenir ✓",
        noteBug: "Hatalı Sıra (Önce TCKN)! 11 haneli \\d{11} kuralı 24 rakamlık IBAN'ı iki kez 11'erli parçalayıp (TR<TCKN><TCKN>26) ve telefonu da <TCKN> yaparak veriyi bozar!"
      },
      {
        num: 4, title: "4. Exact SHA-256", docs: "54.1K", pct: 54,
        before: "3× birebir kopya otomatik yanıt + 2× sadece tarih/bilet no değişen şablon ticket",
        after: "1× tekil kayıt + 2× şablon kopya hâlâ duruyor (hash farklı!)",
        note: "SHA-256 yalnızca byte-byte özdeş kopyaları yakalar; tek bir tarih veya bilet numarası değişince hash tamamen değişir."
      },
      {
        num: 5, title: "5. MinHash LSH", docs: "38.2K", pct: 38,
        before: "Bilet #401: 'Sayın Müşteri, iade süreniz 30 gündür.' vs Bilet #402: 'Sayın Müşteri, iade süreniz 30 gündür.'",
        after: "Tekil yüksek kaliteli kayıt (Jaccard > 0.80 yakın kopyalar elendi ✓)",
        note: "MinHash 3-gram/5-gram shingles ile %80+ örtüşen şablon near-duplicate kayıtlar ayıklanır; veri küçülür ama model kalitesi sıçrar!"
      }
    ];

    let cur = 0;
    let safeOrder = true;

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">5-Stage Data Curation Funnel &amp; PII Regex Order Lab</div>
        <span class="widget-tag">STEPPER</span>
      </div>
      <div class="vis-toolbar">
        <div class="seg-group" data-steps></div>
        <div class="vis-play-group">
          <button type="button" class="vis-btn is-primary" data-play>▶ Auto-Play</button>
          <button type="button" class="vis-btn" data-next>Next →</button>
        </div>
      </div>
      <div class="seg-group" style="margin-bottom:0.75rem" data-regex-wrap>
        <button type="button" class="seg-btn active" data-safe="1" aria-pressed="true">Stage 3 Regex: Safe (IBAN → TEL → TCKN)</button>
        <button type="button" class="seg-btn" data-safe="0" aria-pressed="false">Buggy (TCKN First!)</button>
      </div>
      <div class="vis-stage" data-stage></div>
      <div class="vis-caption" data-caption></div>
    `;

    const stepWrap = container.querySelector("[data-steps]");
    const stage = container.querySelector("[data-stage]");
    const cap = container.querySelector("[data-caption]");
    const playBtn = container.querySelector("[data-play]");

    const player = V.createPlayer(container, 1300, function () {
      cur = (cur + 1) % stages.length;
      render();
      return true;
    });

    function render() {
      Array.from(stepWrap.children).forEach(function (b, i) { setPressed(b, i === cur); });
      container.querySelectorAll("[data-safe]").forEach(function (b) {
        setPressed(b, (b.dataset.safe === "1") === safeOrder);
      });

      const st = stages[cur];
      const isBug = cur === 2 && !safeOrder;
      const afterText = cur === 2 ? (safeOrder ? st.afterSafe : st.afterBug) : st.after;
      const noteText = cur === 2 ? (safeOrder ? st.noteSafe : st.noteBug) : st.note;

      const barsSvg = stages.map(function (s, idx) {
        const x = 18 + idx * 134;
        const h = Math.round((s.pct / 100) * 84);
        const y = 104 - h;
        const isActive = idx === cur;
        const tone = isActive ? (idx === 2 && !safeOrder ? "is-danger" : "is-active") : (idx < cur ? "is-info" : "");
        return `
          <g data-bar="${idx}" role="button" tabindex="0">
            <rect x="${x}" y="${y}" width="114" height="${h}" rx="7" class="vis-node is-clickable ${tone}"></rect>
            <text x="${x + 57}" y="${y - 6}" text-anchor="middle" class="vis-mono ${isActive ? (isBug ? "is-danger" : "is-accent") : "is-muted"}">${s.docs}</text>
            <text x="${x + 57}" y="122" text-anchor="middle" class="vis-sub">${esc(s.title)}</text>
          </g>
        `;
      }).join("");

      stage.innerHTML = `
        <svg class="vis-svg" viewBox="0 0 694 132" role="img" aria-label="5-stage corpus shrinkage funnel">
          ${barsSvg}
        </svg>
        <div class="vis-grid-2" style="margin-top:0.65rem">
          <div class="vis-subcard">
            <div class="vis-subcard-title"><span>Input Sample</span><span class="vis-mono is-muted">Raw / Previous</span></div>
            <div style="font-family:var(--font-mono);font-size:0.75rem;word-break:break-word;color:var(--ink-secondary)">${esc(st.before)}</div>
          </div>
          <div class="vis-subcard" style="${isBug ? "border-color:var(--danger)" : "border-color:var(--accent)"}">
            <div class="vis-subcard-title"><span>Output After ${esc(st.title)}</span><span class="vis-mono ${isBug ? "is-danger" : "is-success"}">${isBug ? "CORRUPTED!" : st.docs + " docs left"}</span></div>
            <div style="font-family:var(--font-mono);font-size:0.75rem;word-break:break-word;color:${isBug ? "var(--danger)" : "var(--ink)"}">${esc(afterText)}</div>
          </div>
        </div>
      `;

      stage.querySelectorAll("[data-bar]").forEach(function (g) {
        V.bindSvgButton(g, function () {
          player.stop();
          playBtn.textContent = "▶ Auto-Play";
          cur = Number(g.getAttribute("data-bar"));
          render();
        });
      });

      cap.className = "vis-caption" + (isBug ? " is-warn" : (cur === 4 ? " is-ok" : ""));
      cap.textContent = noteText;
    }

    stages.forEach(function (s, i) {
      const b = V.el("button", { class: "seg-btn", type: "button", "aria-pressed": "false" }, s.title);
      b.addEventListener("click", function () { player.stop(); playBtn.textContent = "▶ Auto-Play"; cur = i; render(); });
      stepWrap.appendChild(b);
    });
    container.querySelectorAll("[data-safe]").forEach(function (b) {
      b.addEventListener("click", function () {
        player.stop();
        playBtn.textContent = "▶ Auto-Play";
        safeOrder = b.dataset.safe === "1";
        cur = 2;
        render();
      });
    });
    playBtn.addEventListener("click", function () {
      const running = player.toggle();
      playBtn.textContent = running ? "⏸ Pause" : "▶ Auto-Play";
    });
    container.querySelector("[data-next]").addEventListener("click", function () {
      player.stop();
      playBtn.textContent = "▶ Auto-Play";
      cur = (cur + 1) % stages.length;
      render();
    });
    render();
  }

  /* ---------------------------------------------------------------
   * 9. CH02: vis-ch02-bpe-merges (Training-Time BPE Pair Merging)
   * --------------------------------------------------------------- */
  function renderBpeMerges(container) {
    const presets = {
      tr_suffix: {
        label: "Turkish Suffixes (geliyor / gidiyor / biliyor)",
        steps: [
          {
            pair: "Initial UTF-8 Characters (0 merges)", freq: "—",
            words: [
              ["g", "e", "l", "i", "y", "o", "r"],
              ["g", "i", "d", "i", "y", "o", "r"],
              ["b", "i", "l", "i", "y", "o", "r"]
            ],
            merged: null,
            note: "Başlangıçta her karakter/byte tekil bir tokendır (21 token). BPE tüm korpustaki en sık yan yana gelen çifti sayar."
          },
          {
            pair: "('y', 'o') → 'yo'", freq: "3×",
            words: [
              ["g", "e", "l", "i", "yo", "r"],
              ["g", "i", "d", "i", "yo", "r"],
              ["b", "i", "l", "i", "yo", "r"]
            ],
            merged: "yo",
            note: "Adım 1: ('y', 'o') çifti 3 kez geçiyor — birleştirilip sözlüğe yeni tek token 'yo' olarak ekleniyor (18 token)."
          },
          {
            pair: "('yo', 'r') → 'yor'", freq: "3×",
            words: [
              ["g", "e", "l", "i", "yor"],
              ["g", "i", "d", "i", "yor"],
              ["b", "i", "l", "i", "yor"]
            ],
            merged: "yor",
            note: "Adım 2: ('yo', 'r') birleşip 'yor' oluyor (15 token). Türkçe şimdiki zaman eki istatistiksel olarak kendiliğinden ortaya çıkıyor!"
          },
          {
            pair: "('i', 'yor') → 'iyor'", freq: "3×",
            words: [
              ["g", "e", "l", "iyor"],
              ["g", "i", "d", "iyor"],
              ["b", "i", "l", "iyor"]
            ],
            merged: "iyor",
            note: "Adım 3: ('i', 'yor') → 'iyor' tek token! 21 token'dan 12 token'a düştük — Türkçe fertility yarı yarıya iyileşmeye başladı."
          },
          {
            pair: "Root merges: 'gel', 'gid', 'bil'", freq: "high",
            words: [
              ["gel", "iyor"],
              ["gid", "iyor"],
              ["bil", "iyor"]
            ],
            merged: "iyor",
            note: "Sonuç: Kök + ek ayrımı 6 temiz tokenda tamamlandı! Özel Türkçe BPE tokenizer eğitmenin sırrı, sık ekleri tek tokenda toplamasıdır."
          }
        ]
      },
      utf8_bytes: {
        label: "UTF-8 Lossless Bytes (ğ / ş / ₺)",
        steps: [
          {
            pair: "Raw UTF-8 Bytes (256 Base Vocab)", freq: "—",
            words: [
              ["0xC4", "0x9F", " (ğ)"],
              ["0xC5", "0x9F", " (ş)"],
              ["0xE2", "0x82", "0xBA", " (₺)"]
            ],
            merged: null,
            note: "Byte-Level BPE'nin temel alfabesi 256 ham byte'tır. 'ğ', 'ş' veya '₺' eğitimde hiç görülmemiş olsa bile ASLA <UNK> olmaz!"
          },
          {
            pair: "(0xC4, 0x9F) → 'ğ'", freq: "high in TR",
            words: [
              ["ğ"],
              ["0xC5", "0x9F", " (ş)"],
              ["0xE2", "0x82", "0xBA", " (₺)"]
            ],
            merged: "ğ",
            note: "Türkçe korpusta 2 byte'lık 0xC4+0x9F sıkça yan yana geldiği için ilk birleşmelerde tekil 'ğ' token'ına dönüşür."
          },
          {
            pair: "(0xC5, 0x9F) → 'ş'", freq: "high in TR",
            words: [
              ["ğ"],
              ["ş"],
              ["0xE2", "0x82", "0xBA", " (₺)"]
            ],
            merged: "ş",
            note: "'ş' harfi de tek token olur. Nadir bir sembol (₺) ise 3 byte olarak kalsa bile kayıpsız encode/decode edilir."
          },
          {
            pair: "(0xE2, 0x82, 0xBA) → '₺'", freq: "finance TR",
            words: [
              ["ğ"],
              ["ş"],
              ["₺"]
            ],
            merged: "₺",
            note: "Finans/e-ticaret korpusu eklendiğinde '₺' simgesi de 3 byte'tan 1 tokene iner — sıfır <UNK>, sıfır bilgi kaybı ✓"
          }
        ]
      }
    };

    let pKey = "tr_suffix";
    let step = 0;

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">Byte-Level BPE Training: Bottom-Up Pair Merge Stepper</div>
        <span class="widget-tag">ANIMATION</span>
      </div>
      <div class="vis-toolbar">
        <div class="seg-group" data-presets></div>
        <div class="vis-play-group">
          <button type="button" class="vis-btn is-primary" data-play>▶ Play</button>
          <button type="button" class="vis-btn" data-step>Step +1</button>
          <button type="button" class="vis-btn" data-reset>Reset</button>
        </div>
      </div>
      <div class="vis-stage" data-stage></div>
      <div class="vis-caption" data-caption></div>
    `;

    const pWrap = container.querySelector("[data-presets]");
    const stage = container.querySelector("[data-stage]");
    const cap = container.querySelector("[data-caption]");
    const playBtn = container.querySelector("[data-play]");

    const player = V.createPlayer(container, 1000, function () {
      const maxS = presets[pKey].steps.length - 1;
      if (step >= maxS) {
        playBtn.textContent = "▶ Play";
        return false;
      }
      step += 1;
      render();
      if (step >= maxS) {
        playBtn.textContent = "▶ Play";
        return false;
      }
      return true;
    });

    function render() {
      Array.from(pWrap.children).forEach(function (b) { setPressed(b, b.dataset.k === pKey); });
      const steps = presets[pKey].steps;
      const st = steps[Math.min(step, steps.length - 1)];
      const totalToks = st.words.reduce(function (acc, w) {
        return acc + w.filter(function (x) { return !x.startsWith(" ("); }).length;
      }, 0);

      const rows = st.words.map(function (w, wi) {
        return `
          <div class="vis-strip" style="margin-bottom:0.45rem">
            <span class="vis-mono is-muted" style="min-width:64px">Sample ${wi + 1}:</span>
            ${w.map(function (tok) {
              if (tok.startsWith(" (")) return '<span class="vis-sub" style="margin-left:0.2rem">' + esc(tok) + "</span>";
              const isNew = st.merged && tok === st.merged;
              const isMulti = tok.length > 1 && !tok.startsWith("0x");
              return '<span class="vis-pill ' + (isNew ? "is-accent" : (isMulti ? "is-info" : "")) + '">' + esc(tok) + "</span>";
            }).join("")}
          </div>
        `;
      }).join("");

      stage.innerHTML = `
        <div class="vis-subcard-title" style="margin-bottom:0.6rem">
          <span>Merge Step ${step} / ${steps.length - 1} · Winning Rule: <code>${esc(st.pair)}</code></span>
          <span class="vis-pill is-accent">Total Tokens: ${totalToks}</span>
        </div>
        ${rows}
      `;

      cap.className = "vis-caption" + (step === steps.length - 1 ? " is-ok" : "");
      cap.textContent = st.note;
    }

    Object.keys(presets).forEach(function (k) {
      const b = V.el("button", { class: "seg-btn", type: "button", "data-k": k, "aria-pressed": "false" }, presets[k].label);
      b.addEventListener("click", function () {
        player.stop(); playBtn.textContent = "▶ Play";
        pKey = k; step = 0; render();
      });
      pWrap.appendChild(b);
    });
    playBtn.addEventListener("click", function () {
      if (step >= presets[pKey].steps.length - 1) step = 0;
      const running = player.toggle();
      playBtn.textContent = running ? "⏸ Pause" : "▶ Play";
    });
    container.querySelector("[data-step]").addEventListener("click", function () {
      player.stop(); playBtn.textContent = "▶ Play";
      step = Math.min(presets[pKey].steps.length - 1, step + 1);
      render();
    });
    container.querySelector("[data-reset]").addEventListener("click", function () {
      player.stop(); playBtn.textContent = "▶ Play";
      step = 0; render();
    });
    render();
  }

  /* ---------------------------------------------------------------
   * 10. CH03: vis-ch03-data-packing (Naive Padding vs Sequence Packing)
   * --------------------------------------------------------------- */
  function renderDataPacking(container) {
    let packed = true;
    let blockSize = 512;
    const docs = [
      { id: "Doc A", len: 140, tone: "is-accent" },
      { id: "Doc B", len: 210, tone: "is-info" },
      { id: "Doc C", len: 95, tone: "is-amber" },
      { id: "Doc D", len: 280, tone: "is-success" }
    ];

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">Naive Padding (&lt;pad&gt;) vs. Sequence Data Packing (&lt;eos&gt;)</div>
        <span class="widget-tag">SIMULATOR</span>
      </div>
      <div class="vis-toolbar">
        <div class="seg-group" data-modes>
          <button type="button" class="seg-btn" data-m="pad" aria-pressed="false">Naive Padding (&lt;pad&gt;)</button>
          <button type="button" class="seg-btn active" data-m="pack" aria-pressed="true">Data Packing (&lt;eos&gt;)</button>
        </div>
        <div class="seg-group" data-bs>
          <button type="button" class="seg-btn" data-b="256" aria-pressed="false">Block = 256</button>
          <button type="button" class="seg-btn active" data-b="512" aria-pressed="true">Block = 512</button>
          <button type="button" class="seg-btn" data-b="1024" aria-pressed="false">Block = 1024</button>
        </div>
      </div>
      <div class="vis-stage" data-stage></div>
      <div class="kpi-grid" style="margin-top:0.75rem;margin-bottom:0" data-kpis></div>
      <div class="vis-caption" data-caption></div>
    `;

    const stage = container.querySelector("[data-stage]");
    const kpis = container.querySelector("[data-kpis]");
    const cap = container.querySelector("[data-caption]");

    function render() {
      container.querySelectorAll("[data-m]").forEach(function (b) { setPressed(b, (b.dataset.m === "pack") === packed); });
      container.querySelectorAll("[data-b]").forEach(function (b) { setPressed(b, Number(b.dataset.b) === blockSize); });

      const usefulTokens = docs.reduce(function (s, d) { return s + Math.min(d.len, blockSize); }, 0);
      let rows = [];
      let totalSlots = 0;

      if (!packed) {
        rows = docs.map(function (d) {
          const used = Math.min(d.len, blockSize);
          const pad = blockSize - used;
          totalSlots += blockSize;
          const segs = [{ label: d.id + " (" + used + ")", w: (used / blockSize) * 100, tone: d.tone, eos: false }];
          if (pad > 0) segs.push({ label: "<pad> ×" + pad, w: (pad / blockSize) * 100, tone: "is-danger", eos: false });
          return segs;
        });
      } else {
        // Pack continuously across blockSize rows separated by exact 1-token <eos> markers
        let curRow = [];
        let rem = blockSize;
        docs.forEach(function (d) {
          let left = d.len;
          while (left > 0) {
            const take = Math.min(left, rem);
            curRow.push({ label: d.id + " (" + take + ")", w: (take / blockSize) * 100, tone: d.tone, eos: false });
            rem -= take;
            left -= take;
            if (rem === 0) {
              rows.push(curRow);
              curRow = [];
              rem = blockSize;
            }
            if (left === 0) {
              curRow.push({ label: "<eos>", w: 0, tone: "is-amber", eos: true });
              rem -= 1;
              if (rem === 0) {
                rows.push(curRow);
                curRow = [];
                rem = blockSize;
              }
            }
          }
        });
        if (curRow.length) {
          if (rem > 0) curRow.push({ label: "Next doc stream (" + rem + ")", w: (rem / blockSize) * 100, tone: "is-masked", eos: false });
          rows.push(curRow);
        }
        totalSlots = rows.length * blockSize;
      }

      const efficiency = packed ? 100 : Math.round((usefulTokens / totalSlots) * 100);
      const wasted = packed ? 0 : (totalSlots - usefulTokens);

      stage.innerHTML = rows.map(function (segs, ri) {
        return `
          <div style="display:flex;align-items:center;gap:0.5rem;margin-bottom:0.45rem">
            <span class="vis-mono is-muted" style="min-width:54px">Row ${ri + 1}</span>
            <div style="flex:1;display:flex;gap:3px;min-height:30px;background:var(--surface);border:1px solid var(--border);border-radius:6px;padding:3px">
              ${segs.map(function (sg) {
                const st = sg.eos
                  ? "flex:0 0 auto;min-width:44px;text-align:center;padding:0.22rem 0.28rem"
                  : `flex:${Math.max(1, sg.w).toFixed(1)} 1 0;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:0.22rem 0.25rem`;
                return `<div class="vis-pill ${sg.tone}" style="${st}">${esc(sg.label)}</div>`;
              }).join("")}
            </div>
          </div>
        `;
      }).join("");

      kpis.innerHTML = `
        <div class="kpi-tile"><div class="kpi-tile-label">GPU Rows Needed</div><div class="kpi-tile-val" style="font-size:0.95rem">${rows.length} rows</div></div>
        <div class="kpi-tile"><div class="kpi-tile-label">Useful GPU FLOPs</div><div class="kpi-tile-val" style="font-size:0.95rem;color:${efficiency >= 95 ? "var(--success)" : "var(--danger)"}">${efficiency}%</div></div>
        <div class="kpi-tile"><div class="kpi-tile-label">Wasted &lt;pad&gt; Tokens</div><div class="kpi-tile-val" style="font-size:0.95rem;color:${wasted > 0 ? "var(--danger)" : "var(--success)"}">${wasted} tokens</div></div>
      `;

      cap.className = "vis-caption" + (packed ? " is-ok" : " is-warn");
      cap.innerHTML = packed
        ? "<strong>Data Packing Aktif ✓</strong> Belgeler 1 token'lık <code>&lt;eos&gt;</code> ayırıcısıyla uç uca dizilip tam <code>" + blockSize + "</code> token'lık bloklara dilimlenir (" + rows.length + " satır vs padding'de 4 satır). GPU hiçbir <code>&lt;pad&gt;</code> hücresinde matris çarpımı harcamaz!"
        : "<strong>Naive Padding İsrafı!</strong> Her belgeyi sabit <code>" + blockSize + "</code> uzunluğuna tamamlamak için eklenen <strong>" + wasted + " adet <code>&lt;pad&gt;</code> token'ı</strong> GPU hesaplamasının %" + (100 - efficiency) + "'ini çöpe atıyor.";
    }

    container.querySelectorAll("[data-m]").forEach(function (b) {
      b.addEventListener("click", function () { packed = b.dataset.m === "pack"; render(); });
    });
    container.querySelectorAll("[data-b]").forEach(function (b) {
      b.addEventListener("click", function () { blockSize = Number(b.dataset.b); render(); });
    });
    render();
  }

  /* ---------------------------------------------------------------
   * 11. CH03: vis-ch03-wsd-loss-lab (WSD vs Cosine & Loss Diagnostics)
   * --------------------------------------------------------------- */
  function renderWsdLossLab(container) {
    let sched = "wsd";
    let extended = false;
    let diag = "healthy";

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">WSD vs. Cosine LR Schedule &amp; Loss Curve Diagnostics</div>
        <span class="widget-tag">SIMULATOR</span>
      </div>
      <div class="vis-toolbar">
        <div class="seg-group" data-scheds>
          <button type="button" class="seg-btn active" data-s="wsd" aria-pressed="true">WSD (Warmup–Stable–Decay)</button>
          <button type="button" class="seg-btn" data-s="cosine" aria-pressed="false">Cosine Decay</button>
        </div>
        <label class="vis-check"><input type="checkbox" data-ext /><span>+50% Extend Training Budget</span></label>
      </div>
      <div class="seg-group" style="margin-bottom:0.75rem" data-diags>
        <button type="button" class="seg-btn active" data-d="healthy" aria-pressed="true">Healthy Run</button>
        <button type="button" class="seg-btn" data-d="spike" aria-pressed="false">Loss Spike (Bad Batch / High LR)</button>
        <button type="button" class="seg-btn" data-d="nan" aria-pressed="false">NaN Wall (FP16 Overflow)</button>
      </div>
      <div class="vis-stage" data-stage></div>
      <div class="vis-caption" data-caption></div>
    `;

    const stage = container.querySelector("[data-stage]");
    const cap = container.querySelector("[data-caption]");

    function render() {
      container.querySelectorAll("[data-s]").forEach(function (b) { setPressed(b, b.dataset.s === sched); });
      container.querySelectorAll("[data-d]").forEach(function (b) { setPressed(b, b.dataset.d === diag); });

      const maxX = extended ? 640 : 450;
      const lrPts = [];
      const steps = 60;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = 48 + t * (maxX - 48);
        let lr = 0;
        if (sched === "wsd") {
          const warmEnd = extended ? 0.06 : 0.1;
          const decayStart = extended ? 0.85 : 0.8;
          if (t < warmEnd) lr = t / warmEnd;
          else if (t < decayStart) lr = 1.0;
          else lr = Math.max(0.05, 1.0 - ((t - decayStart) / (1 - decayStart)) * 0.95);
        } else {
          const origT = (x - 48) / (450 - 48);
          if (origT < 0.1) lr = origT / 0.1;
          else if (origT <= 1.0) lr = 0.05 + 0.95 * 0.5 * (1 + Math.cos(Math.PI * ((origT - 0.1) / 0.9)));
          else lr = 0.05;
        }
        const y = 98 - lr * 72;
        lrPts.push(x.toFixed(1) + "," + y.toFixed(1));
      }

      // Loss curve (capture exact spike peak coordinates so marker sits right on the curve!)
      const lossPts = [];
      let spikeX = 356;
      let spikeY = 166;
      let markerSvg = "";
      for (let i = 0; i <= 50; i++) {
        const t = i / 50;
        const x = 48 + t * 592;
        let v = 9.5 * Math.exp(-3.4 * t) + 2.35;
        if (diag === "healthy") {
          v += Math.sin(i * 0.9) * 0.12;
        } else if (diag === "spike") {
          if (i >= 24 && i <= 29) v += (i === 26 ? 3.2 : 1.7);
          else v += Math.sin(i * 0.9) * 0.14;
        } else if (diag === "nan") {
          if (i >= 28) break;
          if (i === 27) v = 10.6;
        }
        const y = Math.max(122, Math.min(218, 216 - ((v - 1.8) / 9.2) * 86));
        if (diag === "spike" && i === 26) {
          spikeX = x;
          spikeY = y;
        }
        lossPts.push(x.toFixed(1) + "," + y.toFixed(1));
      }

      if (diag === "spike") {
        markerSvg = `
          <circle cx="${spikeX.toFixed(1)}" cy="${spikeY.toFixed(1)}" r="5.5" fill="var(--amber)" stroke="var(--surface)" stroke-width="2"></circle>
          <text x="${(spikeX + 12).toFixed(1)}" y="${(spikeY - 6).toFixed(1)}" class="vis-mono is-amber">Spike! Rollback chkpt + LR × 0.5</text>
        `;
      } else if (diag === "nan") {
        markerSvg = `
          <line x1="368" y1="124" x2="368" y2="218" stroke="var(--danger)" stroke-width="2" stroke-dasharray="4 3"></line>
          <text x="378" y="150" class="vis-mono is-danger">loss = NaN (Crash!)</text>
          <text x="378" y="166" class="vis-sub">Fix: fp16 + GradScaler / clip_grad_norm(1.0)</text>
        `;
      }

      stage.innerHTML = `
        <svg class="vis-svg" viewBox="0 0 670 236" role="img" aria-label="WSD vs Cosine learning rate schedule and training loss curve">
          <!-- Top: LR Chart -->
          <text x="48" y="16" class="vis-label">1. Learning Rate Schedule (${sched === "wsd" ? "WSD" : "Cosine"}${extended ? " +50% Extended" : ""})</text>
          <line x1="48" y1="24" x2="48" y2="100" stroke="var(--border-strong)"></line>
          <line x1="48" y1="100" x2="646" y2="100" stroke="var(--border-strong)"></line>
          <line x1="450" y1="24" x2="450" y2="100" stroke="var(--border-strong)" stroke-dasharray="3 3"></line>
          <text x="446" y="34" text-anchor="end" class="vis-sub">Planned End</text>
          ${extended && sched === "cosine" ? `<rect x="450" y="24" width="190" height="76" fill="var(--danger-soft)" opacity="0.65"></rect><text x="545" y="64" text-anchor="middle" class="vis-mono is-danger">LR ≈ 0 (Stalled!)</text>` : ""}
          ${extended && sched === "wsd" ? `<rect x="450" y="24" width="190" height="76" fill="var(--success-soft)" opacity="0.55"></rect><text x="545" y="64" text-anchor="middle" class="vis-mono is-success">Clean Stable Extend ✓</text>` : ""}
          <polyline points="${lrPts.join(" ")}" fill="none" stroke="${sched === "wsd" ? "var(--accent)" : "var(--info)"}" stroke-width="2.6"></polyline>

          <!-- Bottom: Loss Chart -->
          <text x="48" y="120" class="vis-label">2. Training Loss Curve (${diag === "healthy" ? "Healthy" : (diag === "spike" ? "Loss Spike" : "NaN Crash")})</text>
          <line x1="48" y1="126" x2="48" y2="218" stroke="var(--border-strong)"></line>
          <line x1="48" y1="218" x2="646" y2="218" stroke="var(--border-strong)"></line>
          <text x="42" y="136" text-anchor="end" class="vis-mono is-muted">10</text>
          <text x="42" y="216" text-anchor="end" class="vis-mono is-muted">2.2</text>
          <polyline points="${lossPts.join(" ")}" fill="none" stroke="${diag === "nan" ? "var(--danger)" : (diag === "spike" ? "var(--amber)" : "var(--success)")}" stroke-width="2.6"></polyline>
          ${markerSvg}
        </svg>
      `;

      cap.className = "vis-caption" + (diag === "nan" || (extended && sched === "cosine") ? " is-warn" : (diag === "spike" ? " is-amber" : " is-ok"));
      if (extended && sched === "cosine") {
        cap.innerHTML = "<strong>Cosine Decay Uzatma Tuzağı:</strong> Cosine takvimi başta verilen toplam adıma göre LR'yi sıfıra indirdiği için bütçe +50% uzatıldığında model LR≈0 duvarına takılır. <strong>WSD</strong>'ye geçip aynı kutucuğu deneyin!";
      } else if (diag === "nan") {
        cap.innerHTML = "<strong>NaN Duvarı:</strong> T4 GPU'da <code>fp16</code> ile <code>GradScaler</code> kullanmamak veya gradient clipping (<code>max_norm=1.0</code>) koymamak aniden <code>NaN</code> patlamasına yol açar.";
      } else if (diag === "spike") {
        cap.innerHTML = "<strong>Loss Spike Kurtarma Reçetesi:</strong> Bozuk bir veri batch'i veya yüksek LR ani sıçrama yaptığında son sağlıklı checkpoint'e dönün, sorunlu batch'i atlayın ve LR'yi yarıya düşürerek devam edin.";
      } else if (sched === "cosine") {
        cap.innerHTML = "<strong>Cosine Decay + Sağlıklı Loss ✓</strong> Sabit adım bütçesi baştan belliyse Cosine düzgün çalışır; ancak <code>+50% Extend Training Budget</code> kutucuğunu işaretlediğinizde neden modern SLM'lerde WSD'nin tercih edildiğini anında göreceksiniz.";
      } else {
        cap.innerHTML = "<strong>WSD + Sağlıklı Loss ✓</strong> Warmup sonrası uzun Stable plato sayesinde yeni veri/GPU geldiğinde eğitimi baştan başlatmadan uzatabilir, son %10–%20 Decay (annealing) fazında yüksek kaliteli ders kitabı verisiyle modeli parlatabilirsiniz.";
      }
    }

    container.querySelectorAll("[data-s]").forEach(function (b) {
      b.addEventListener("click", function () { sched = b.dataset.s; render(); });
    });
    container.querySelectorAll("[data-d]").forEach(function (b) {
      b.addEventListener("click", function () { diag = b.dataset.d; render(); });
    });
    container.querySelector("[data-ext]").addEventListener("change", function (e) { extended = e.target.checked; render(); });
    render();
  }

  /* ---------------------------------------------------------------
   * 12. CH04: vis-ch04-chatml-loss-mask (ChatML & -100 Masking Lab)
   * --------------------------------------------------------------- */
  function renderChatmlLossMask(container) {
    let assistantOnly = true;
    let dropEos = false;
    let selectedIdx = 7;

    const baseTokens = [
      { tok: "<|im_start|>system", role: "sys" },
      { tok: "Kısa", role: "sys" },
      { tok: "yanıtla", role: "sys" },
      { tok: "<|im_end|>", role: "sys" },
      { tok: "<|im_start|>user", role: "usr" },
      { tok: "İade", role: "usr" },
      { tok: "kaç gün?", role: "usr" },
      { tok: "<|im_end|>", role: "usr" },
      { tok: "<|im_start|>assistant", role: "asst_hdr" },
      { tok: "30", role: "asst" },
      { tok: "gündür.", role: "asst" },
      { tok: "<|im_end|>", role: "eos" }
    ];

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">ChatML Token Stream &amp; Assistant-Only Loss Masking (-100)</div>
        <span class="widget-tag">SIMULATOR</span>
      </div>
      <div class="vis-toolbar">
        <div class="seg-group" data-modes>
          <button type="button" class="seg-btn active" data-m="masked" aria-pressed="true">Assistant-Only Loss (-100)</button>
          <button type="button" class="seg-btn" data-m="full" aria-pressed="false">Unmasked Full Loss</button>
        </div>
        <label class="vis-check"><input type="checkbox" data-eos /><span>Bug Trap: Remove &lt;|im_end|&gt; EOS</span></label>
      </div>
      <div class="vis-stage" data-stage></div>
      <div class="kpi-grid" style="margin-top:0.75rem;margin-bottom:0" data-kpis></div>
      <div class="vis-caption" data-caption></div>
    `;

    const stage = container.querySelector("[data-stage]");
    const kpis = container.querySelector("[data-kpis]");
    const cap = container.querySelector("[data-caption]");

    function render() {
      container.querySelectorAll("[data-m]").forEach(function (b) {
        setPressed(b, (b.dataset.m === "masked") === assistantOnly);
      });

      const toks = dropEos ? baseTokens.slice(0, -1) : baseTokens;
      if (selectedIdx >= toks.length) selectedIdx = toks.length - 1;

      let activeCount = 0;
      let asstActive = 0;
      const pillsHtml = toks.map(function (t, i) {
        const isAnswer = t.role === "asst" || t.role === "eos";
        const contributes = assistantOnly ? isAnswer : true;
        if (contributes) {
          activeCount += 1;
          if (isAnswer) asstActive += 1;
        }
        const tone = !contributes
          ? "is-masked"
          : (t.role === "eos" ? "is-success" : (isAnswer ? "is-accent" : "is-amber"));
        return `<button type="button" class="vis-pill is-clickable ${tone}" data-ti="${i}" aria-pressed="${i === selectedIdx}" style="${i === selectedIdx ? "outline:2px solid var(--ink)" : ""}">${esc(t.tok)}<span style="opacity:0.7;margin-left:0.3rem;font-size:0.68rem">${contributes ? "loss✓" : "-100"}</span></button>`;
      }).join("");

      const sel = toks[selectedIdx];
      const selActive = assistantOnly ? (sel.role === "asst" || sel.role === "eos") : true;
      const ansShare = Math.round((asstActive / Math.max(1, activeCount)) * 100);

      stage.innerHTML = `
        <div class="vis-subcard-title" style="margin-bottom:0.55rem">
          <span>Click any token to inspect its CrossEntropyLoss label</span>
          <span class="vis-mono ${selActive ? "is-accent" : "is-muted"}">Selected: ${esc(sel.tok)} → label = ${selActive ? "token_id (active gradient)" : "-100 (ignored)"}</span>
        </div>
        <div class="vis-strip">${pillsHtml}</div>
        ${dropEos ? `<div class="vis-subcard" style="margin-top:0.65rem;border-color:var(--danger)"><div class="vis-subcard-title"><span class="vis-mono is-danger">Simulated Inference Output (Missing EOS!)</span></div><div style="font-family:var(--font-mono);font-size:0.78rem;color:var(--danger)">30 gündür. User: Kargo ücreti ne kadar? Assistant: Ücretsizdir. User: Peki değişim... [runs until max_new_tokens!]</div></div>` : ""}
      `;

      stage.querySelectorAll("[data-ti]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          selectedIdx = Number(btn.dataset.ti);
          render();
        });
      });

      kpis.innerHTML = `
        <div class="kpi-tile"><div class="kpi-tile-label">Tokens With Gradient</div><div class="kpi-tile-val" style="font-size:0.95rem">${activeCount} / ${toks.length}</div></div>
        <div class="kpi-tile"><div class="kpi-tile-label">Gradient Budget on Answer</div><div class="kpi-tile-val" style="font-size:0.95rem;color:${ansShare === 100 ? "var(--success)" : "var(--amber)"}">${ansShare}%</div></div>
        <div class="kpi-tile"><div class="kpi-tile-label">Stop Signal (&lt;|im_end|&gt;)</div><div class="kpi-tile-val" style="font-size:0.95rem;color:${dropEos ? "var(--danger)" : "var(--success)"}">${dropEos ? "MISSING ✗" : "Trained ✓"}</div></div>
      `;

      cap.className = "vis-caption" + (dropEos ? " is-warn" : (assistantOnly ? " is-ok" : " is-amber"));
      if (dropEos) {
        cap.innerHTML = "<strong>EOS Kapanış Tuzağı!</strong> Asistan cevabının sonunda <code>&lt;|im_end|&gt;</code> token'ı eğitilmezse model nerede duracağını bilemez; kendi kendine <code>User: ... Assistant: ...</code> diyaloğu uydurarak <code>max_new_tokens</code> sınırına kadar akar.";
      } else if (assistantOnly) {
        cap.innerHTML = "<strong>Assistant-Only Loss (<code>completion_only_loss=True</code>) ✓</strong> System ve User prompt token'larına <code>label = -100</code> atanır; gradyan bütçesinin <strong>%100'ü</strong> yalnızca asistan yanıtı ile <code>&lt;|im_end|&gt;</code> durma sinyaline harcanır.";
      } else {
        cap.innerHTML = "<strong>Maskesiz Tam Loss:</strong> Model gradyan gücünün %" + (100 - ansShare) + "'ini zaten sabit gelen System ve User metinlerini ezberlemeye harcar; kısa cevaplı SFT setlerinde öğrenme verimi sert düşer.";
      }
    }

    container.querySelectorAll("[data-m]").forEach(function (b) {
      b.addEventListener("click", function () { assistantOnly = b.dataset.m === "masked"; render(); });
    });
    container.querySelector("[data-eos]").addEventListener("change", function (e) { dropEos = e.target.checked; render(); });
    render();
  }

  /* ---------------------------------------------------------------
   * 13. CH04: vis-ch04-lora-matrix (Low-Rank W + B*A Geometry)
   * --------------------------------------------------------------- */
  function renderLoraMatrix(container) {
    let rank = 16;
    let mode = "train"; // train | merge | multi
    const d = 2048;

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">LoRA Low-Rank Decomposition (W + α/r · B·A) &amp; Merge Lifecycle</div>
        <span class="widget-tag">SIMULATOR</span>
      </div>
      <div class="vis-toolbar">
        <div class="seg-group" data-modes>
          <button type="button" class="seg-btn active" data-m="train" aria-pressed="true">1. Training (Frozen W + B·A)</button>
          <button type="button" class="seg-btn" data-m="merge" aria-pressed="false">2. Merged (0ms Overhead)</button>
          <button type="button" class="seg-btn" data-m="multi" aria-pressed="false">3. Multi-LoRA Hot-Swap</button>
        </div>
        <div class="seg-group" data-ranks>
          <button type="button" class="seg-btn" data-r="4" aria-pressed="false">r = 4</button>
          <button type="button" class="seg-btn active" data-r="16" aria-pressed="true">r = 16</button>
          <button type="button" class="seg-btn" data-r="32" aria-pressed="false">r = 32</button>
          <button type="button" class="seg-btn" data-r="64" aria-pressed="false">r = 64</button>
        </div>
      </div>
      <div class="vis-stage" data-stage></div>
      <div class="kpi-grid" style="margin-top:0.75rem;margin-bottom:0" data-kpis></div>
      <div class="vis-caption" data-caption></div>
    `;

    const stage = container.querySelector("[data-stage]");
    const kpis = container.querySelector("[data-kpis]");
    const cap = container.querySelector("[data-caption]");

    function render() {
      container.querySelectorAll("[data-m]").forEach(function (b) { setPressed(b, b.dataset.m === mode); });
      container.querySelectorAll("[data-r]").forEach(function (b) { setPressed(b, Number(b.dataset.r) === rank); });

      const baseParams = d * d; // 4,194,304
      const loraParams = 2 * d * rank;
      const pct = (loraParams / baseParams) * 100;
      const thin = Math.max(14, Math.min(48, Math.round(rank * 0.72 + 10)));

      let svgBody = "";
      if (mode === "train") {
        // Standard LoRA: B is [d x r] (zero-init), A is [r x d] (Gaussian-init) => B @ A is [d x d] matching W!
        svgBody = `
          <rect x="24" y="28" width="142" height="142" rx="8" class="vis-node is-muted"></rect>
          <text x="95" y="88" text-anchor="middle" class="vis-label">Frozen Base W</text>
          <text x="95" y="108" text-anchor="middle" class="vis-mono is-muted">2048 × 2048</text>
          <text x="95" y="126" text-anchor="middle" class="vis-sub">4.19M params (Locked)</text>

          <text x="200" y="106" text-anchor="middle" class="vis-label" style="font-size:20px">+</text>

          <rect x="234" y="28" width="${thin}" height="142" rx="6" class="vis-node is-active"></rect>
          <text x="${234 + thin / 2}" y="186" text-anchor="middle" class="vis-mono is-accent">B [2048×${rank}]</text>

          <text x="${254 + thin}" y="106" text-anchor="middle" class="vis-label" style="font-size:18px">×</text>

          <rect x="${274 + thin}" y="${99 - thin / 2}" width="142" height="${thin}" rx="6" class="vis-node is-info"></rect>
          <text x="${345 + thin}" y="${118 + thin / 2}" text-anchor="middle" class="vis-mono is-info">A [${rank}×2048]</text>
          <text x="${345 + thin}" y="42" text-anchor="middle" class="vis-sub">B=0, A~N(0,σ²) → B·A = 0 at step 0</text>

          <line x1="${426 + thin}" y1="99" x2="${478 + thin}" y2="99" class="vis-edge is-active is-flow" marker-end="url(#lm-arr-accent)"></line>

          <rect x="${480 + thin}" y="54" width="136" height="90" rx="8" class="vis-node is-success"></rect>
          <text x="${548 + thin}" y="86" text-anchor="middle" class="vis-label">Output y</text>
          <text x="${548 + thin}" y="106" text-anchor="middle" class="vis-mono is-success">W·x + (α/r)B·A·x</text>
          <text x="${548 + thin}" y="124" text-anchor="middle" class="vis-sub">Trainable: ${pct.toFixed(2)}%</text>
        `;
      } else if (mode === "merge") {
        svgBody = `
          <rect x="46" y="42" width="130" height="114" rx="8" class="vis-node is-muted"></rect>
          <text x="111" y="96" text-anchor="middle" class="vis-label">Base W (FP16)</text>
          <text x="111" y="114" text-anchor="middle" class="vis-mono is-muted">2048 × 2048</text>

          <text x="206" y="106" text-anchor="middle" class="vis-label" style="font-size:20px">+</text>

          <rect x="234" y="64" width="128" height="70" rx="8" class="vis-node is-active"></rect>
          <text x="298" y="96" text-anchor="middle" class="vis-label">(α/r) · B · A</text>
          <text x="298" y="114" text-anchor="middle" class="vis-mono is-accent">r = ${rank}</text>

          <line x1="362" y1="99" x2="438" y2="99" class="vis-edge is-active is-flow" marker-end="url(#lm-arr-accent)"></line>
          <text x="400" y="88" text-anchor="middle" class="vis-mono is-accent">merge()</text>

          <rect x="440" y="28" width="194" height="142" rx="8" class="vis-node is-success"></rect>
          <text x="537" y="82" text-anchor="middle" class="vis-label">Single Matrix W'</text>
          <text x="537" y="104" text-anchor="middle" class="vis-mono is-success">2048 × 2048</text>
          <text x="537" y="126" text-anchor="middle" class="vis-sub">Zero Extra Latency (0ms) ✓</text>
          <text x="537" y="144" text-anchor="middle" class="vis-sub">Ready for vLLM / GGUF</text>
        `;
      } else {
        svgBody = `
          <rect x="36" y="34" width="176" height="132" rx="8" class="vis-node is-muted"></rect>
          <text x="124" y="92" text-anchor="middle" class="vis-label">1 Shared Base SLM</text>
          <text x="124" y="112" text-anchor="middle" class="vis-mono is-muted">Qwen3-1.7B in VRAM</text>
          <text x="124" y="130" text-anchor="middle" class="vis-sub">Loaded Once (~3.4 GB)</text>

          <line x1="212" y1="62" x2="318" y2="44" class="vis-edge is-active is-flow" marker-end="url(#lm-arr-accent)"></line>
          <line x1="212" y1="100" x2="318" y2="100" class="vis-edge is-info is-flow" marker-end="url(#lm-arr-info)"></line>
          <line x1="212" y1="138" x2="318" y2="156" class="vis-edge is-amber is-flow" marker-end="url(#lm-arr-amber)"></line>

          <rect x="320" y="20" width="320" height="44" rx="7" class="vis-node is-active"></rect>
          <text x="480" y="40" text-anchor="middle" class="vis-label">Adapter #1: HR Policy (r=${rank})</text>
          <text x="480" y="55" text-anchor="middle" class="vis-mono is-accent">~${Math.round(rank * 1.1)} MB · Active for /hr</text>

          <rect x="320" y="78" width="320" height="44" rx="7" class="vis-node is-info"></rect>
          <text x="480" y="98" text-anchor="middle" class="vis-label">Adapter #2: Legal Contracts (r=${rank})</text>
          <text x="480" y="113" text-anchor="middle" class="vis-mono is-info">~${Math.round(rank * 1.1)} MB · Active for /legal</text>

          <rect x="320" y="136" width="320" height="44" rx="7" class="vis-node is-amber"></rect>
          <text x="480" y="156" text-anchor="middle" class="vis-label">Adapter #3: Support Tickets (r=${rank})</text>
          <text x="480" y="171" text-anchor="middle" class="vis-mono is-amber">~${Math.round(rank * 1.1)} MB · Active for /support</text>
        `;
      }

      stage.innerHTML = `
        <svg class="vis-svg" viewBox="0 0 680 198" role="img" aria-label="LoRA low-rank matrix decomposition diagram">
          ${V.arrowDefs("lm")}
          ${svgBody}
        </svg>
      `;

      kpis.innerHTML = `
        <div class="kpi-tile"><div class="kpi-tile-label">Full Layer Params (W)</div><div class="kpi-tile-val" style="font-size:0.92rem">4,194,304</div></div>
        <div class="kpi-tile"><div class="kpi-tile-label">LoRA Params (B + A, r=${rank})</div><div class="kpi-tile-val" style="font-size:0.92rem;color:var(--accent)">${loraParams.toLocaleString("en-US")} (${pct.toFixed(2)}%)</div></div>
        <div class="kpi-tile"><div class="kpi-tile-label">Serving Extra Latency</div><div class="kpi-tile-val" style="font-size:0.92rem;color:var(--success)">${mode === "merge" ? "0 ms (Merged ✓)" : (mode === "multi" ? "~1–2 ms hot-swap" : "Training only")}</div></div>
      `;

      cap.className = "vis-caption is-ok";
      if (mode === "train") {
        cap.innerHTML = "<strong>Düşük Rank Bottleneck (<code>r=" + rank + "</code>):</strong> 4.19M parametrelik ana matrisi dondurup yanına <code>B [2048×" + rank + "]</code> ve <code>A [" + rank + "×2048]</code> olmak üzere yalnızca <strong>%" + pct.toFixed(2) + "</strong> boyutunda iki ince matris ekliyoruz. <code>B</code> sıfırla başladığı için 0. adımda <code>B·A = 0</code> olur ve mevcut bilgi hiç bozulmaz.";
      } else if (mode === "merge") {
        cap.innerHTML = "<strong><code>merge_and_unload()</code>:</strong> Eğitim bitince <code>W' = W + (α/r)·B·A</code> toplama işlemi tek seferde yapılır (FP16 taban üzerinde!). Canlıda tek bir matris kalır, <strong>0 ms ek gecikme</strong> ile çalışır.";
      } else {
        cap.innerHTML = "<strong>Multi-LoRA Serving (vLLM):</strong> 3 farklı departman için 3 ayrı koca model barındırmak yerine tek bir base SLM VRAM'de tutulur; her departmanın yalnızca <strong>~" + Math.round(rank * 1.1) + " MB</strong>'lık adaptörü istek bazında anında takılıp çıkarılır.";
      }
    }

    container.querySelectorAll("[data-m]").forEach(function (b) {
      b.addEventListener("click", function () { mode = b.dataset.m; render(); });
    });
    container.querySelectorAll("[data-r]").forEach(function (b) {
      b.addEventListener("click", function () { rank = Number(b.dataset.r); render(); });
    });
    render();
  }

  /* ---------------------------------------------------------------
   * 14. CH05: vis-ch05-dpo-vs-grpo (DPO vs SimPO vs GRPO/RLVR Flow)
   * --------------------------------------------------------------- */
  function renderDpoVsGrpo(container) {
    let method = "dpo";
    let step = 0;

    const specs = {
      dpo: {
        label: "DPO (LoRA Ref Toggle)",
        steps: [
          "Offline Tercih Çifti (x, y_chosen, y_rejected) batch olarak yüklenir.",
          "LoRA Adaptörü AÇIK iken policy olasılıkları log π_θ(y_w), log π_θ(y_l) hesaplanır.",
          "PEFT disable_adapter() ile aynı GPU bellek kopyasında 0 EK VRAM ile referans olasılıkları okunur!",
          "DPO loss, β kısıtı altında chosen olasılığını yukarı, rejected olasılığını aşağı iter ✓"
        ]
      },
      simpo: {
        label: "SimPO (Ref-Free, ÷ Len)",
        steps: [
          "Offline Tercih Çifti yüklenir — harici veya adaptörsüz Reference Model adımına hiç ihtiyaç yoktur!",
          "Her yanıtın ortalama log-olasılığı token uzunluğuna bölünür (÷ |y| length normalization).",
          "Hedef marj γ (margin) sayesinde uzun ama boş yanıtların bedava ödül kazanması (verbosity bias) engellenir.",
          "Referans geçişi kalktığı için DPO'ya kıyasla ~%20–%25 daha hızlı ve düşük VRAM ile eğitilir ✓"
        ]
      },
      grpo: {
        label: "GRPO / RLVR (Group + Verifier)",
        steps: [
          "Online Prompt ('KDV %20 ile 1.000 TL fatura JSON üret') için model anlık G=4 farklı yanıt (rollout) üretir.",
          "Her yanıt deterministik Python doğrulayıcılarından geçer: json_valid() ve kdv_20_check().",
          "Ödüller r = [+2.5, +1.0, −0.5, +2.5] hesaplanır; grup ortalaması μ = +1.38 bulunur (ayrı Critic modeli yok!).",
          "Grup-içi avantaj A_i = (r_i − μ) / σ ile doğru JSON/hesap üreten yollar güçlendirilir, hatalılar bastırılır ✓"
        ]
      }
    };

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">Alignment Architecture Flow: DPO vs. SimPO vs. GRPO (RLVR)</div>
        <span class="widget-tag">STEPPER</span>
      </div>
      <div class="vis-toolbar">
        <div class="seg-group" data-methods></div>
        <div class="vis-play-group">
          <button type="button" class="vis-btn is-primary" data-play>▶ Auto-Play</button>
          <button type="button" class="vis-btn" data-next>Step +1</button>
        </div>
      </div>
      <div class="vis-stage" data-stage></div>
      <div class="vis-caption" data-caption></div>
    `;

    const mWrap = container.querySelector("[data-methods]");
    const stage = container.querySelector("[data-stage]");
    const cap = container.querySelector("[data-caption]");
    const playBtn = container.querySelector("[data-play]");

    const player = V.createPlayer(container, 1400, function () {
      step = (step + 1) % 4;
      render();
      return true;
    });

    function render() {
      Array.from(mWrap.children).forEach(function (b) { setPressed(b, b.dataset.k === method); });

      let svg = "";
      if (method === "dpo") {
        svg = `
          <rect x="16" y="56" width="132" height="72" rx="8" class="vis-node ${step === 0 ? "is-active" : "is-info"}"></rect>
          <text x="82" y="80" text-anchor="middle" class="vis-label">1. Pref Pair</text>
          <text x="82" y="98" text-anchor="middle" class="vis-mono is-success">y_chosen ✓</text>
          <text x="82" y="114" text-anchor="middle" class="vis-mono is-danger">y_rejected ✗</text>

          <line x1="148" y1="74" x2="216" y2="54" class="vis-edge ${step === 1 ? "is-active is-flow" : ""}" marker-end="url(#dg-arr${step === 1 ? "-accent" : ""})"></line>
          <line x1="148" y1="110" x2="216" y2="132" class="vis-edge ${step === 2 ? "is-amber is-flow" : ""}" marker-end="url(#dg-arr${step === 2 ? "-amber" : ""})"></line>

          <rect x="218" y="20" width="198" height="62" rx="8" class="vis-node ${step === 1 ? "is-active" : ""}"></rect>
          <text x="317" y="44" text-anchor="middle" class="vis-label">2. Policy π_θ (LoRA ON)</text>
          <text x="317" y="64" text-anchor="middle" class="vis-mono is-accent">Active Adapter Weights</text>

          <rect x="218" y="102" width="198" height="62" rx="8" class="vis-node ${step === 2 ? "is-amber" : ""}"></rect>
          <text x="317" y="126" text-anchor="middle" class="vis-label">3. Ref π_ref (LoRA OFF)</text>
          <text x="317" y="146" text-anchor="middle" class="vis-mono is-amber">disable_adapter() → 0 VRAM!</text>

          <line x1="416" y1="54" x2="482" y2="82" class="vis-edge ${step === 3 ? "is-active is-flow" : ""}" marker-end="url(#dg-arr${step === 3 ? "-accent" : ""})"></line>
          <line x1="416" y1="132" x2="482" y2="104" class="vis-edge ${step === 3 ? "is-amber is-flow" : ""}" marker-end="url(#dg-arr${step === 3 ? "-amber" : ""})"></line>

          <rect x="484" y="54" width="194" height="76" rx="8" class="vis-node ${step === 3 ? "is-success" : ""}"></rect>
          <text x="581" y="79" text-anchor="middle" class="vis-label">4. DPO Loss (β)</text>
          <text x="581" y="99" text-anchor="middle" class="vis-mono is-success">Push Chosen ↑</text>
          <text x="581" y="116" text-anchor="middle" class="vis-mono is-danger">Push Rejected ↓</text>
        `;
      } else if (method === "simpo") {
        svg = `
          <rect x="16" y="56" width="136" height="72" rx="8" class="vis-node ${step === 0 ? "is-active" : "is-info"}"></rect>
          <text x="84" y="80" text-anchor="middle" class="vis-label">1. Pref Pair</text>
          <text x="84" y="99" text-anchor="middle" class="vis-mono is-success">y_chosen</text>
          <text x="84" y="115" text-anchor="middle" class="vis-mono is-danger">y_rejected</text>

          <line x1="152" y1="92" x2="206" y2="92" class="vis-edge ${step >= 1 ? "is-active is-flow" : ""}" marker-end="url(#dg-arr-accent)"></line>

          <rect x="208" y="48" width="176" height="88" rx="8" class="vis-node ${step === 1 ? "is-active" : ""}"></rect>
          <text x="296" y="74" text-anchor="middle" class="vis-label">2. Policy Only</text>
          <text x="296" y="94" text-anchor="middle" class="vis-mono is-accent">No Ref Model!</text>
          <text x="296" y="114" text-anchor="middle" class="vis-mono is-info">Avg LogProb ÷ |y|</text>

          <line x1="384" y1="92" x2="438" y2="92" class="vis-edge ${step >= 2 ? "is-active is-flow" : ""}" marker-end="url(#dg-arr-accent)"></line>

          <rect x="440" y="48" width="236" height="88" rx="8" class="vis-node ${step >= 2 ? "is-success" : ""}"></rect>
          <text x="558" y="74" text-anchor="middle" class="vis-label">3–4. Margin γ Update</text>
          <text x="558" y="94" text-anchor="middle" class="vis-mono is-success">Anti-Verbosity Bias ✓</text>
          <text x="558" y="114" text-anchor="middle" class="vis-sub">~25% Faster &amp; Lower VRAM</text>
        `;
      } else {
        svg = `
          <rect x="14" y="54" width="126" height="76" rx="8" class="vis-node ${step === 0 ? "is-active" : "is-info"}"></rect>
          <text x="77" y="78" text-anchor="middle" class="vis-label">1. Prompt x</text>
          <text x="77" y="96" text-anchor="middle" class="vis-sub">20% VAT JSON</text>
          <text x="77" y="114" text-anchor="middle" class="vis-mono is-accent">G = 4 rollouts</text>

          <line x1="140" y1="92" x2="178" y2="92" class="vis-edge ${step >= 1 ? "is-active is-flow" : ""}" marker-end="url(#dg-arr-accent)"></line>

          <rect x="180" y="18" width="166" height="148" rx="8" class="vis-node ${step === 1 ? "is-active" : ""}"></rect>
          <text x="263" y="38" text-anchor="middle" class="vis-label">2. Python Verifiers</text>
          <text x="263" y="62" text-anchor="middle" class="vis-mono is-success">o1: Valid + VAT → +2.5</text>
          <text x="263" y="88" text-anchor="middle" class="vis-mono is-amber">o2: JSON only   → +1.0</text>
          <text x="263" y="114" text-anchor="middle" class="vis-mono is-danger">o3: Broken      → -0.5</text>
          <text x="263" y="140" text-anchor="middle" class="vis-mono is-success">o4: Valid + VAT → +2.5</text>

          <line x1="346" y1="92" x2="386" y2="92" class="vis-edge ${step >= 2 ? "is-amber is-flow" : ""}" marker-end="url(#dg-arr-amber)"></line>

          <rect x="388" y="36" width="136" height="112" rx="8" class="vis-node ${step === 2 ? "is-amber" : ""}"></rect>
          <text x="456" y="64" text-anchor="middle" class="vis-label">3. Group Mean</text>
          <text x="456" y="86" text-anchor="middle" class="vis-mono is-amber">μ = +1.38</text>
          <text x="456" y="106" text-anchor="middle" class="vis-mono">A_i = (r_i − μ)/σ</text>
          <text x="456" y="128" text-anchor="middle" class="vis-sub">No Critic Model!</text>

          <line x1="524" y1="92" x2="554" y2="92" class="vis-edge ${step === 3 ? "is-active is-flow" : ""}" marker-end="url(#dg-arr-accent)"></line>

          <rect x="556" y="46" width="128" height="92" rx="8" class="vis-node ${step === 3 ? "is-success" : ""}"></rect>
          <text x="620" y="78" text-anchor="middle" class="vis-label">4. Policy Step</text>
          <text x="620" y="98" text-anchor="middle" class="vis-mono is-success">o1, o4 ↑</text>
          <text x="620" y="116" text-anchor="middle" class="vis-mono is-danger">o2, o3 ↓</text>
        `;
      }

      stage.innerHTML = `
        <svg class="vis-svg" viewBox="0 0 694 184" role="img" aria-label="DPO versus SimPO versus GRPO architecture diagram">
          ${V.arrowDefs("dg")}
          ${svg}
        </svg>
      `;

      cap.className = "vis-caption" + (step === 3 ? " is-ok" : "");
      cap.innerHTML = `<strong>Adım ${step + 1} / 4:</strong> ${esc(specs[method].steps[step])}`;
    }

    Object.keys(specs).forEach(function (k) {
      const b = V.el("button", { class: "seg-btn", type: "button", "data-k": k, "aria-pressed": "false" }, specs[k].label);
      b.addEventListener("click", function () {
        player.stop(); playBtn.textContent = "▶ Auto-Play";
        method = k; step = 0; render();
      });
      mWrap.appendChild(b);
    });
    playBtn.addEventListener("click", function () {
      const running = player.toggle();
      playBtn.textContent = running ? "⏸ Pause" : "▶ Auto-Play";
    });
    container.querySelector("[data-next]").addEventListener("click", function () {
      player.stop(); playBtn.textContent = "▶ Auto-Play";
      step = (step + 1) % 4; render();
    });
    render();
  }

  /* ---------------------------------------------------------------
   * 15. CH05: vis-ch05-dpo-diagnostics (3-Curve Telemetry Lab)
   * --------------------------------------------------------------- */
  function renderDpoDiagnostics(container) {
    const scenarios = {
      healthy: {
        label: "Healthy DPO Run",
        margins: [0.0, 0.3, 0.7, 1.1, 1.5, 1.8, 2.0],
        acc: [52, 62, 71, 78, 83, 86, 88],
        chosen: [0.0, 0.12, 0.25, 0.34, 0.42, 0.48, 0.52],
        tone: "is-ok",
        fix: "Sağlıklı DPO ✓ rewards/margins kademeli yükseliyor, accuracies %80–%90 bandında oturuyor ve rewards/chosen pozitif bölgede kalarak iyi yanıtların olasılığını koruyor."
      },
      collapse: {
        label: "Probability Collapse (High LR)",
        margins: [0.0, 0.5, 1.2, 2.0, 2.8, 3.5, 4.1],
        acc: [55, 74, 86, 92, 95, 96, 97],
        chosen: [0.0, -0.3, -0.9, -1.7, -2.5, -3.2, -3.9],
        tone: "is-warn",
        fix: "ALDATICI ÇÖKÜŞ (Probability Collapse)! Acc %97 ve margins +4.1 gibi harika görünse de rewards/chosen -3.9'a çakılmış! Model hem chosen hem rejected olasılıklarını düşürüp saçmalamaya başlar. Çözüm: LR'yi 3–5× düşürün, β'yı yükseltin veya rpo_alpha=0.5 ekleyin."
      },
      shortcut: {
        label: "Length Shortcut (Step-5 100% Acc)",
        margins: [0.0, 2.4, 4.2, 4.8, 5.0, 5.1, 5.2],
        acc: [60, 96, 100, 100, 100, 100, 100],
        chosen: [0.0, 0.8, 1.1, 1.2, 1.2, 1.2, 1.2],
        tone: "is-amber",
        fix: "KESTİRME (Shortcut / Length Bias) UYARISI! Daha ilk 5–10 adımda accuracy %100'e sıçradıysa model kaliteyi değil 'uzun cümle = chosen' gibi yüzeysel bir ipucunu ezberlemiştir. Çözüm: chosen/rejected uzunluklarını dengeleyin veya SimPO length normalization kullanın."
      }
    };

    let active = "healthy";

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">DPO Telemetry Diagnostics: Margins, Accuracies &amp; Chosen Reward</div>
        <span class="widget-tag">SIMULATOR</span>
      </div>
      <div class="seg-group" data-scens></div>
      <div class="vis-stage" data-stage></div>
      <div class="kpi-grid" style="margin-top:0.75rem;margin-bottom:0" data-kpis></div>
      ${V.legend([
        { tone: "accent", label: "rewards/margins (should rise steadily)" },
        { tone: "success", label: "rewards/accuracies (target 75%–90%)" },
        { tone: "amber", label: "rewards/chosen (amber = OK, red = collapse!)" }
      ])}
      <div class="vis-caption" data-caption></div>
    `;

    const sWrap = container.querySelector("[data-scens]");
    const stage = container.querySelector("[data-stage]");
    const kpis = container.querySelector("[data-kpis]");
    const cap = container.querySelector("[data-caption]");

    function poly(arr, minV, maxV) {
      return arr.map(function (v, i) {
        const x = 56 + (i / (arr.length - 1)) * 580;
        const norm = (v - minV) / (maxV - minV);
        const y = 164 - Math.max(0, Math.min(1, norm)) * 134;
        return x.toFixed(1) + "," + y.toFixed(1);
      }).join(" ");
    }

    function render() {
      Array.from(sWrap.children).forEach(function (b) { setPressed(b, b.dataset.k === active); });
      const sc = scenarios[active];
      const zeroY = (164 - ((0 - (-4.2)) / (5.5 - (-4.2))) * 134).toFixed(1);
      const isCollapse = active === "collapse";

      stage.innerHTML = `
        <svg class="vis-svg" viewBox="0 0 676 190" role="img" aria-label="DPO multi-curve training telemetry chart">
          <line x1="56" y1="26" x2="56" y2="168" stroke="var(--border-strong)"></line>
          <line x1="56" y1="168" x2="646" y2="168" stroke="var(--border-strong)"></line>
          <line x1="56" y1="${zeroY}" x2="646" y2="${zeroY}" stroke="var(--border-strong)" stroke-dasharray="4 3"></line>
          <text x="50" y="${Number(zeroY) + 4}" text-anchor="end" class="vis-mono is-muted">0.0</text>
          <text x="50" y="34" text-anchor="end" class="vis-mono is-muted">+5</text>
          <text x="50" y="166" text-anchor="end" class="vis-mono is-muted">-4</text>

          <polyline points="${poly(sc.margins, -4.2, 5.5)}" fill="none" stroke="var(--accent)" stroke-width="2.6"></polyline>
          <polyline points="${poly(sc.acc.map(function (a) { return (a / 100) * 5.0; }), -4.2, 5.5)}" fill="none" stroke="var(--success)" stroke-width="2.2" stroke-dasharray="5 3"></polyline>
          <polyline points="${poly(sc.chosen, -4.2, 5.5)}" fill="none" stroke="${isCollapse ? "var(--danger)" : "var(--amber)"}" stroke-width="3"></polyline>

          <text x="350" y="184" text-anchor="middle" class="vis-sub">Training Steps →</text>
        </svg>
      `;

      kpis.innerHTML = `
        <div class="kpi-tile"><div class="kpi-tile-label">Final rewards/margins</div><div class="kpi-tile-val" style="color:var(--accent)">+${sc.margins[6].toFixed(1)}</div></div>
        <div class="kpi-tile"><div class="kpi-tile-label">Final rewards/accuracies</div><div class="kpi-tile-val" style="color:var(--success)">${sc.acc[6]}%</div></div>
        <div class="kpi-tile"><div class="kpi-tile-label">Final rewards/chosen</div><div class="kpi-tile-val" style="color:${isCollapse ? "var(--danger)" : "var(--amber)"}">${sc.chosen[6] >= 0 ? "+" : ""}${sc.chosen[6].toFixed(2)}</div></div>
      `;

      cap.className = "vis-caption " + sc.tone;
      cap.textContent = sc.fix;
    }

    Object.keys(scenarios).forEach(function (k) {
      const b = V.el("button", { class: "seg-btn", type: "button", "data-k": k, "aria-pressed": "false" }, scenarios[k].label);
      b.addEventListener("click", function () { active = k; render(); });
      sWrap.appendChild(b);
    });
    render();
  }

  reg("vis-ch02-curation-funnel", renderCurationFunnel);
  reg("vis-ch02-bpe-merges", renderBpeMerges);
  reg("vis-ch03-data-packing", renderDataPacking);
  reg("vis-ch03-wsd-loss-lab", renderWsdLossLab);
  reg("vis-ch04-chatml-loss-mask", renderChatmlLossMask);
  reg("vis-ch04-lora-matrix", renderLoraMatrix);
  reg("vis-ch05-dpo-vs-grpo", renderDpoVsGrpo);
  reg("vis-ch05-dpo-diagnostics", renderDpoDiagnostics);
})();
