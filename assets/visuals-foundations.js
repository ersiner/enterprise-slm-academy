/* Unified SLM Visual Studio — Track 1: Foundations & Architecture
 * Visuals for Appendix A, Appendix B, Chapter 00, and Chapter 01.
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
   * 1. APP A: vis-appa-lazy-stream (Eager List vs Lazy Generator)
   * --------------------------------------------------------------- */
  function renderLazyStream(container) {
    let mode = "lazy";
    let batchSize = 4;
    let step = 0;
    let secondPass = false;
    const totalDocs = 12;

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">Eager [list] vs. Lazy (yield) Streaming Pipeline</div>
        <span class="widget-tag">ANIMATION</span>
      </div>
      <div class="vis-toolbar">
        <div class="seg-group" data-modes>
          <button type="button" class="seg-btn" data-mode="eager" aria-pressed="false">Eager [list] (All in RAM)</button>
          <button type="button" class="seg-btn active" data-mode="lazy" aria-pressed="true">Lazy (yield) Stream</button>
        </div>
        <div class="vis-play-group">
          <button type="button" class="vis-btn is-primary" data-play>▶ Play</button>
          <button type="button" class="vis-btn" data-step>Step +1</button>
          <button type="button" class="vis-btn" data-pass2>Run 2nd Pass</button>
          <button type="button" class="vis-btn" data-reset>Reset</button>
        </div>
      </div>
      <div class="seg-group" style="margin-bottom:0.75rem" data-batches>
        <button type="button" class="seg-btn" data-b="2" aria-pressed="false">Batch B = 2</button>
        <button type="button" class="seg-btn active" data-b="4" aria-pressed="true">Batch B = 4</button>
        <button type="button" class="seg-btn" data-b="8" aria-pressed="false">Batch B = 8</button>
      </div>
      <div class="vis-stage" data-stage></div>
      <div class="kpi-grid" style="margin-top:0.75rem;margin-bottom:0" data-kpis></div>
      <div class="vis-caption" data-caption></div>
    `;

    const stage = container.querySelector("[data-stage]");
    const kpis = container.querySelector("[data-kpis]");
    const cap = container.querySelector("[data-caption]");
    const playBtn = container.querySelector("[data-play]");

    const player = V.createPlayer(container, 650, function () {
      secondPass = false;
      if (mode === "eager") {
        step = Math.min(totalDocs, step + 3);
        render();
        if (step >= totalDocs) {
          playBtn.textContent = "▶ Play";
          return false;
        }
      } else {
        step = Math.min(totalDocs, step + 1);
        render();
        if (step >= totalDocs) {
          playBtn.textContent = "▶ Play";
          return false;
        }
      }
      return true;
    });

    function render() {
      container.querySelectorAll("[data-mode]").forEach(function (b) {
        setPressed(b, b.dataset.mode === mode);
      });
      container.querySelectorAll("[data-b]").forEach(function (b) {
        setPressed(b, Number(b.dataset.b) === batchSize);
      });

      const isEager = mode === "eager";
      const inRamDocs = isEager ? step : (secondPass ? 0 : (step > 0 ? Math.min(batchSize, ((step - 1) % batchSize) + 1) : 0));
      const ramGB = isEager ? (step * 1.15) : (inRamDocs * 0.002);
      const isOom = isEager && ramGB >= 12.7;
      const batchesDone = (secondPass || isEager) ? 0 : Math.floor(step / batchSize);
      const ramPct = Math.min(100, isEager ? (ramGB / 14.0) * 100 : Math.max(2, inRamDocs * 2));
      const ceilingX = Math.round(16 + (12.7 / 14.0) * 670); // 624

      const activeStage = secondPass ? -1 : (step === 0 ? 0 : (isEager ? 1 : ((step % 3) + 1)));
      const edgeCls = (step > 0 && !secondPass && !isOom) ? "vis-edge is-active is-flow" : "vis-edge";

      stage.innerHTML = `
        <svg class="vis-svg" viewBox="0 0 700 185" role="img" aria-label="Eager list versus Lazy generator streaming diagram">
          ${V.arrowDefs("ls")}
          <rect x="16" y="28" width="145" height="68" rx="8" class="vis-node ${activeStage === 0 ? "is-active" : "is-info"}"></rect>
          <text x="88" y="54" text-anchor="middle" class="vis-label">1. JSONL Corpus</text>
          <text x="88" y="72" text-anchor="middle" class="vis-mono is-muted">12M docs on disk</text>
          <text x="88" y="86" text-anchor="middle" class="vis-sub">Read: ${step}/${totalDocs} chunks</text>

          <line x1="161" y1="62" x2="218" y2="62" class="${edgeCls}" marker-end="url(#ls-arr${step > 0 && !secondPass && !isOom ? "-accent" : ""})"></line>

          <rect x="220" y="28" width="160" height="68" rx="8" class="vis-node ${isOom ? "is-danger" : (activeStage === 1 ? "is-active" : (isEager && step > 0 ? "is-amber" : ""))}"></rect>
          <text x="300" y="52" text-anchor="middle" class="vis-label">${isEager ? "2. Python [list]" : "2. yield Filter"}</text>
          <text x="300" y="70" text-anchor="middle" class="vis-mono ${isOom ? "is-danger" : "is-accent"}">${isEager ? "Buffered: " + step + "M / 12M" : "In flight: " + (step > 0 && !secondPass ? "1 doc" : "0")}</text>
          <text x="300" y="85" text-anchor="middle" class="vis-sub">${isEager ? "Must finish list first" : "1 line → clean → yield"}</text>

          <line x1="380" y1="62" x2="438" y2="62" class="${isOom ? "vis-edge is-danger" : (isEager ? "vis-edge is-muted" : edgeCls)}" marker-end="url(#ls-arr${isOom ? "-danger" : (!isEager && step > 0 && !secondPass ? "-accent" : "")})"></line>

          <rect x="440" y="28" width="118" height="68" rx="8" class="vis-node ${isEager ? "is-muted" : (activeStage === 2 ? "is-active" : "")}"></rect>
          <text x="499" y="54" text-anchor="middle" class="vis-label">3. Batcher</text>
          <text x="499" y="72" text-anchor="middle" class="vis-mono">B = ${batchSize}</text>
          <text x="499" y="86" text-anchor="middle" class="vis-sub">${isEager ? "Waiting for list" : "Slot: " + (secondPass ? 0 : (step % batchSize)) + "/" + batchSize}</text>

          <line x1="558" y1="62" x2="594" y2="62" class="${batchesDone > 0 ? "vis-edge is-active" : "vis-edge is-muted"}" marker-end="url(#ls-arr${batchesDone > 0 ? "-accent" : ""})"></line>

          <rect x="596" y="28" width="90" height="68" rx="8" class="vis-node ${isOom ? "is-danger" : (secondPass ? "is-amber" : (batchesDone > 0 ? "is-success" : "is-muted"))}"></rect>
          <text x="641" y="54" text-anchor="middle" class="vis-label">4. GPU</text>
          <text x="641" y="72" text-anchor="middle" class="vis-mono ${isOom ? "is-danger" : (secondPass ? "is-amber" : (batchesDone > 0 ? "is-success" : "is-muted"))}">${isOom ? "0 (OOM!)" : (secondPass ? "0 batches" : batchesDone + " batches")}</text>
          <text x="641" y="86" text-anchor="middle" class="vis-sub">${isOom ? "Blocked" : (secondPass ? "EOF Exhausted" : (isEager ? "Starved" : "Ready"))}</text>

          <!-- Colab RAM Bar (0..14 GB scale; ceiling at 12.7 GB) -->
          <text x="16" y="128" class="vis-mono is-muted">Colab CPU RAM Footprint (Limit: 12.7 GB)</text>
          <text x="686" y="128" text-anchor="end" class="vis-mono ${isOom ? "is-danger" : (isEager && step > 0 ? "is-amber" : "is-accent")}">${isEager ? ramGB.toFixed(1) + " GB" + (isOom ? " — OOM CRASH!" : "") : (inRamDocs * 18) + " KB (O(1) Flat)"}</text>
          <rect x="16" y="138" width="670" height="18" rx="5" fill="var(--surface)" stroke="var(--border-strong)"></rect>
          <rect x="16" y="138" width="${Math.max(4, Math.round((670 * ramPct) / 100))}" height="18" rx="5" fill="${isOom ? "var(--danger)" : (isEager ? "var(--amber)" : "var(--accent)")}"></rect>
          <line x1="${ceilingX}" y1="133" x2="${ceilingX}" y2="161" stroke="var(--danger)" stroke-width="1.5" stroke-dasharray="3 2"></line>
          <text x="${ceilingX - 4}" y="174" text-anchor="end" class="vis-sub">12.7 GB Colab RAM Ceiling</text>
        </svg>
      `;

      kpis.innerHTML = `
        <div class="kpi-tile"><div class="kpi-tile-label">Execution Mode</div><div class="kpi-tile-val" style="font-size:0.9rem">${isEager ? "Eager List" : "Lazy Generator"}</div></div>
        <div class="kpi-tile"><div class="kpi-tile-label">Peak RAM Usage</div><div class="kpi-tile-val" style="font-size:0.9rem;color:${isOom ? "var(--danger)" : "var(--accent)"}">${isEager ? ramGB.toFixed(1) + " GB" : (inRamDocs * 18) + " KB"}</div></div>
        <div class="kpi-tile"><div class="kpi-tile-label">Batches Emitted</div><div class="kpi-tile-val" style="font-size:0.9rem;color:${isOom ? "var(--danger)" : "var(--ink)"}">${isOom ? "0 (OOM Crash)" : (secondPass ? "0 (Exhausted)" : (isEager ? "0 (Waiting for list)" : batchesDone))}</div></div>
      `;

      cap.className = "vis-caption" + (isOom ? " is-warn" : (secondPass ? " is-amber" : " is-ok"));
      if (secondPass) {
        cap.innerHTML = "<strong>Tek-Geçiş (Exhaustion) Tuzağı:</strong> Bir generator objesi tüketildikten sonra ikinci kez <code>for x in gen</code> yaparsanız <strong>0 öğe</strong> döner! Epoch 2 için generator fonksiyonunu yeniden çağırmanız gerekir.";
      } else if (isOom) {
        cap.innerHTML = "<strong>Colab OOM Crash:</strong> <code>[json.loads(line) for line in f]</code> tüm veri setini tek seferde RAM'e doldurur; ilk batch bile GPU'ya ulaşmadan 12.7 GB sınırı aşılır.";
      } else if (isEager) {
        cap.innerHTML = "<strong>Eager Mode:</strong> Liste tamamlanmadan batcher'a tek satır bile geçemez; her yeni parça RAM'de birikiyor. <code>Play</code> veya <code>Step +1</code> ile 12.7 GB Colab sınırına nasıl çarptığını görün.";
      } else {
        cap.innerHTML = "<strong>Lazy Streaming (<code>yield</code>):</strong> Veri diskten satır satır çekilir, yalnızca <code>B=" + batchSize + "</code> boyutundaki aktif batch bellekte tutulur. 10 GB veya 10 TB FineWeb akışında RAM sabit kalır.";
      }
    }

    container.querySelectorAll("[data-mode]").forEach(function (b) {
      b.addEventListener("click", function () {
        player.stop();
        playBtn.textContent = "▶ Play";
        mode = b.dataset.mode;
        step = 0;
        secondPass = false;
        render();
      });
    });
    container.querySelectorAll("[data-b]").forEach(function (b) {
      b.addEventListener("click", function () {
        batchSize = Number(b.dataset.b);
        secondPass = false;
        render();
      });
    });
    playBtn.addEventListener("click", function () {
      if (step >= totalDocs) step = 0;
      secondPass = false;
      const running = player.toggle();
      playBtn.textContent = running ? "⏸ Pause" : "▶ Play";
    });
    container.querySelector("[data-step]").addEventListener("click", function () {
      player.stop();
      playBtn.textContent = "▶ Play";
      secondPass = false;
      step = Math.min(totalDocs, step + (mode === "eager" ? 3 : 1));
      render();
    });
    container.querySelector("[data-pass2]").addEventListener("click", function () {
      player.stop();
      playBtn.textContent = "▶ Play";
      if (mode === "lazy") {
        step = totalDocs;
        secondPass = true;
      } else {
        step = totalDocs;
        secondPass = false;
      }
      render();
    });
    container.querySelector("[data-reset]").addEventListener("click", function () {
      player.stop();
      playBtn.textContent = "▶ Play";
      step = 0;
      secondPass = false;
      render();
    });
    render();
  }

  /* ---------------------------------------------------------------
   * 2. APP A: vis-appa-broadcast-align (NumPy Broadcasting & keepdims)
   * --------------------------------------------------------------- */
  function renderBroadcastAlign(container) {
    const presets = {
      bias: {
        label: "Linear + Bias",
        expr: "x + bias",
        shapeA: [2, 8, 64],
        shapeB: [64],
        caption: "Sağdan sola hizalamada (64,) şekli (1, 1, 64) gibi davranır ve tüm [B, T] konumlarına kopya oluşturmadan eklenir."
      },
      rmsnorm_ok: {
        label: "RMSNorm (keepdims=True)",
        expr: "x / np.sqrt(mean(x**2, axis=-1, keepdims=True))",
        shapeA: [2, 8, 64],
        shapeB: [2, 8, 1],
        caption: "keepdims=True kullanıldığında son eksen 1 olarak korunur: (2, 8, 1) → (2, 8, 64) yönünde güvenle broadcast edilir."
      },
      rmsnorm_bug: {
        label: "RMSNorm Bug (keepdims=False)",
        expr: "x / np.sqrt(mean(x**2, axis=-1))  # BUG!",
        shapeA: [2, 8, 64],
        shapeB: [2, 8],
        caption: "keepdims=True unutulunca (2, 8) şekli sağa hizalanır: Axis -1'de 64 vs 8 çakışır ve NumPy/PyTorch anında ValueError / RuntimeError fırlatır!"
      },
      gamma: {
        label: "Scale Vector (D,)",
        expr: "normed * gamma",
        shapeA: [4, 16, 128],
        shapeB: [128],
        caption: "RMSNorm sonrası öğrenilebilir gamma vektörü (D,) her tokenın hidden boyutunu tek vektörleştirilmiş çarpımla ölçekler."
      }
    };

    let active = "rmsnorm_ok";

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">NumPy / PyTorch Broadcasting &amp; keepdims Alignment Lab</div>
        <span class="widget-tag">SIMULATOR</span>
      </div>
      <div class="seg-group" data-presets></div>
      <div class="vis-stage" data-stage></div>
      <div class="vis-caption" data-caption></div>
    `;

    const pWrap = container.querySelector("[data-presets]");
    const stage = container.querySelector("[data-stage]");
    const cap = container.querySelector("[data-caption]");

    function render() {
      Array.from(pWrap.children).forEach(function (b) {
        setPressed(b, b.dataset.k === active);
      });
      const p = presets[active];
      const maxLen = Math.max(p.shapeA.length, p.shapeB.length);
      const padA = Array(maxLen - p.shapeA.length).fill(null).concat(p.shapeA);
      const padB = Array(maxLen - p.shapeB.length).fill(null).concat(p.shapeB);
      const axisNames = maxLen === 3 ? ["Axis -3 (B)", "Axis -2 (T)", "Axis -1 (D)"] : ["Axis -2", "Axis -1"];

      let hasError = false;
      const outShape = [];
      const statuses = [];
      for (let i = 0; i < maxLen; i++) {
        const a = padA[i];
        const b = padB[i];
        if (b === null) {
          outShape.push(a);
          statuses.push({ cls: "is-active", badge: "1 → " + a + " (Implicit)" });
        } else if (a === b) {
          outShape.push(a);
          statuses.push({ cls: "is-success", badge: "Exact Match ✓" });
        } else if (b === 1 || a === 1) {
          outShape.push(Math.max(a, b));
          statuses.push({ cls: "is-active", badge: "Stretch 1 → " + Math.max(a, b) });
        } else {
          hasError = true;
          outShape.push("ERR");
          statuses.push({ cls: "is-danger", badge: a + " ≠ " + b + " ValueError!" });
        }
      }

      let colsSvg = "";
      for (let i = 0; i < maxLen; i++) {
        const cx = 195 + i * 165;
        const a = padA[i];
        const b = padB[i];
        const st = statuses[i];
        const isErr = st.cls === "is-danger";
        colsSvg += `
          <text x="${cx}" y="22" text-anchor="middle" class="vis-mono is-muted">${axisNames[i]}</text>
          <rect x="${cx - 58}" y="34" width="116" height="36" rx="7" class="vis-node is-info"></rect>
          <text x="${cx}" y="57" text-anchor="middle" class="vis-mono">${a}</text>

          <rect x="${cx - 58}" y="86" width="116" height="36" rx="7" class="vis-node ${b === null ? "is-muted" : (isErr ? "is-danger" : (b === 1 ? "is-active" : "is-success"))}"></rect>
          <text x="${cx}" y="109" text-anchor="middle" class="vis-mono ${isErr ? "is-danger" : ""}">${b === null ? "— (pad 1)" : b}</text>

          <line x1="${cx}" y1="122" x2="${cx}" y2="146" class="vis-edge ${isErr ? "is-danger" : "is-active"}" marker-end="url(#ba-arr${isErr ? "-danger" : "-accent"})"></line>

          <rect x="${cx - 66}" y="148" width="132" height="40" rx="7" class="vis-node ${st.cls}"></rect>
          <text x="${cx}" y="165" text-anchor="middle" class="vis-mono ${isErr ? "is-danger" : (st.cls === "is-success" ? "is-success" : "is-accent")}">${outShape[i]}</text>
          <text x="${cx}" y="180" text-anchor="middle" class="vis-sub">${esc(st.badge)}</text>
        `;
      }

      stage.innerHTML = `
        <div class="vis-subcard-title" style="margin-bottom:0.5rem">
          <span>Expression: <code>${esc(p.expr)}</code></span>
          <span class="vis-pill ${hasError ? "is-danger" : "is-success"}">${hasError ? "ValueError: operands could not be broadcast" : "Output Shape: (" + outShape.join(", ") + ") ✓"}</span>
        </div>
        <svg class="vis-svg" viewBox="0 0 680 202" role="img" aria-label="Right-to-left NumPy broadcasting alignment diagram">
          ${V.arrowDefs("ba")}
          <text x="16" y="57" class="vis-label">Tensor A</text>
          <text x="16" y="70" class="vis-mono is-muted">(${p.shapeA.join(", ")})</text>
          <text x="16" y="109" class="vis-label">Tensor B</text>
          <text x="16" y="122" class="vis-mono is-muted">(${p.shapeB.join(", ")})</text>
          <text x="16" y="168" class="vis-label">Result</text>
          <text x="16" y="181" class="vis-sub">Right → Left</text>
          ${colsSvg}
        </svg>
      `;

      cap.className = "vis-caption" + (hasError ? " is-warn" : " is-ok");
      cap.textContent = p.caption;
    }

    Object.keys(presets).forEach(function (k) {
      const b = V.el("button", { class: "seg-btn", type: "button", "data-k": k, "aria-pressed": "false" }, presets[k].label);
      b.addEventListener("click", function () { active = k; render(); });
      pWrap.appendChild(b);
    });
    render();
  }

  /* ---------------------------------------------------------------
   * 3. APP B: vis-appb-autograd-graph (Forward / Backward / zero_grad)
   * --------------------------------------------------------------- */
  function renderAutogradGraph(container) {
    let step = 1; // 1=Forward, 2=Backward, 3=2nd Backward No zero_grad, 4=zero_grad + Step
    let infMode = false;
    let w = 2.0;
    const x = 3.0;
    const target = 10.0;
    const lr = 0.05;

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">PyTorch Autograd Tape: Forward, Backward &amp; zero_grad()</div>
        <span class="widget-tag">STEPPER</span>
      </div>
      <div class="vis-toolbar">
        <div class="seg-group" data-steps>
          <button type="button" class="seg-btn active" data-st="1" aria-pressed="true">1. Forward</button>
          <button type="button" class="seg-btn" data-st="2" aria-pressed="false">2. loss.backward()</button>
          <button type="button" class="seg-btn" data-st="3" aria-pressed="false">3. 2nd Backward (Bug!)</button>
          <button type="button" class="seg-btn" data-st="4" aria-pressed="false">4. zero_grad() + Step</button>
        </div>
        <label class="vis-check">
          <input type="checkbox" data-inf />
          <span>torch.inference_mode()</span>
        </label>
      </div>
      <div class="widget-controls" style="margin-bottom:0.75rem">
        <label class="slider-field">
          <div class="slider-top"><span>Weight Parameter w (x = 3.0, target = 10.0)</span><strong data-w-val>w = 2.0</strong></div>
          <input type="range" min="0.5" max="4.0" step="0.1" value="2.0" data-w-slider aria-label="Weight parameter w" />
        </label>
      </div>
      <div class="vis-stage" data-stage></div>
      <div class="vis-caption" data-caption></div>
    `;

    const stage = container.querySelector("[data-stage]");
    const cap = container.querySelector("[data-caption]");
    const wVal = container.querySelector("[data-w-val]");
    const wSlider = container.querySelector("[data-w-slider]");
    const infCb = container.querySelector("[data-inf]");

    function render() {
      if (infMode && step > 1) step = 1;
      container.querySelectorAll("[data-st]").forEach(function (b) {
        setPressed(b, Number(b.dataset.st) === step);
        b.disabled = infMode && Number(b.dataset.st) > 1;
      });
      wVal.textContent = "w = " + w.toFixed(1);

      const yhat = w * x;
      const diff = yhat - target;
      const loss = diff * diff;
      const gradOnce = 2 * diff * x; // dL/dw = 2*(w*x - 10)*x
      const shownGrad = step === 3 ? gradOnce * 2 : gradOnce;
      const gradLabel = (infMode || step === 1 || step === 4) ? "None" : shownGrad.toFixed(1);
      const newW = w - lr * gradOnce;
      const isBug = step === 3;
      const showBack = !infMode && (step === 2 || step === 3);

      stage.innerHTML = `
        <svg class="vis-svg" viewBox="0 0 700 205" role="img" aria-label="PyTorch Autograd computational graph">
          ${V.arrowDefs("ag")}
          <!-- Forward nodes -->
          <rect x="18" y="34" width="128" height="72" rx="8" class="vis-node ${step === 4 ? "is-success" : (isBug ? "is-danger" : "is-active")}"></rect>
          <text x="82" y="56" text-anchor="middle" class="vis-label">Weight w</text>
          <text x="82" y="75" text-anchor="middle" class="vis-mono is-accent">w = ${step === 4 ? newW.toFixed(2) + " (updated)" : w.toFixed(1)}</text>
          <text x="82" y="93" text-anchor="middle" class="vis-mono ${isBug ? "is-danger" : (step === 2 ? "is-amber" : "is-muted")}">w.grad = ${gradLabel}</text>

          <line x1="146" y1="62" x2="218" y2="62" class="vis-edge is-info ${step === 1 ? "is-flow" : ""}" marker-end="url(#ag-arr-info)"></line>
          <text x="182" y="53" text-anchor="middle" class="vis-mono is-info">× x (3.0)</text>

          <rect x="220" y="34" width="160" height="72" rx="8" class="vis-node ${infMode ? "is-muted" : "is-info"}"></rect>
          <text x="300" y="56" text-anchor="middle" class="vis-label">Prediction y_hat</text>
          <text x="300" y="75" text-anchor="middle" class="vis-mono">w · x = ${yhat.toFixed(2)}</text>
          <text x="300" y="93" text-anchor="middle" class="vis-sub">${infMode ? "No grad_fn saved (0 VRAM)" : "Saved activation (VRAM)"}</text>

          <line x1="380" y1="62" x2="458" y2="62" class="vis-edge is-info ${step === 1 ? "is-flow" : ""}" marker-end="url(#ag-arr-info)"></line>
          <text x="419" y="53" text-anchor="middle" class="vis-mono is-info">(y − 10)²</text>

          <rect x="460" y="34" width="218" height="72" rx="8" class="vis-node ${step === 2 ? "is-amber" : (isBug ? "is-danger" : "")}"></rect>
          <text x="569" y="56" text-anchor="middle" class="vis-label">Scalar Loss</text>
          <text x="569" y="75" text-anchor="middle" class="vis-mono ${loss < 1 ? "is-success" : "is-amber"}">loss = ${loss.toFixed(2)}</text>
          <text x="569" y="93" text-anchor="middle" class="vis-sub">${infMode ? "Inference Only" : "loss.item() → safe float"}</text>

          <!-- Backward flow arrow -->
          ${showBack ? `
            <path d="M 569 108 L 569 156 L 82 156 L 82 110" class="vis-edge ${isBug ? "is-danger" : "is-amber"} is-flow" marker-end="url(#ag-arr-${isBug ? "danger" : "amber"})"></path>
            <rect x="215" y="138" width="265" height="34" rx="6" class="vis-node ${isBug ? "is-danger" : "is-amber"}"></rect>
            <text x="347" y="159" text-anchor="middle" class="vis-mono ${isBug ? "is-danger" : "is-amber"}">${isBug ? "ACCUMULATED! " + gradOnce.toFixed(1) + " + " + gradOnce.toFixed(1) + " = " + (gradOnce * 2).toFixed(1) : "dL/dw = 2·(" + diff.toFixed(1) + ")·3 = " + gradOnce.toFixed(1)}</text>
          ` : `
            <rect x="180" y="138" width="340" height="34" rx="6" class="vis-node ${infMode ? "is-success" : (step === 4 ? "is-success" : "")}"></rect>
            <text x="350" y="159" text-anchor="middle" class="vis-mono ${infMode || step === 4 ? "is-success" : "is-muted"}">${infMode ? "inference_mode(): Autograd tape disabled ✓" : (step === 4 ? "w ← w − lr·grad = " + newW.toFixed(2) + ", then w.grad = None ✓" : "Waiting for loss.backward()...")}</text>
          `}
        </svg>
      `;

      cap.className = "vis-caption" + (isBug ? " is-warn" : (infMode || step === 4 ? " is-ok" : ""));
      if (infMode) {
        cap.innerHTML = "<strong><code>torch.inference_mode()</code> Açık:</strong> PyTorch ileri geçişte ara aktivasyonları ve gradyan grafiğini hiç kaydetmez. Eval ve üretim yanıtlarında VRAM tüketimi ciddi ölçüde düşer.";
      } else if (step === 1) {
        cap.innerHTML = "<strong>Adım 1 (Forward):</strong> <code>y_hat = w * x</code> hesaplanırken PyTorch, geri yayılım için gereken ara değerleri dinamik hesaplama grafiğinde (VRAM) saklar. <code>losses.append(loss)</code> yaparsanız bu grafik asla serbest kalmaz!";
      } else if (step === 2) {
        const dirText = gradOnce < -0.05
          ? "Negatif gradyan, loss'u düşürmek için <code>w</code>'nin büyümesi gerektiğini söyler."
          : (gradOnce > 0.05
            ? "Pozitif gradyan (<code>y_hat &gt; 10</code>), loss'u düşürmek için <code>w</code>'nin küçülmesi gerektiğini söyler."
            : "Gradyan sıfıra çok yakın — <code>w</code> hedef değerine neredeyse ulaştı!");
        cap.innerHTML = "<strong>Adım 2 (<code>loss.backward()</code>):</strong> Hata sinyali geriye akar ve <code>w.grad = " + gradOnce.toFixed(1) + "</code> değerini yazar. " + dirText;
      } else if (step === 3) {
        cap.innerHTML = "<strong>Adım 3 (<code>zero_grad()</code> Unutulursa!):</strong> PyTorch gradyanların üzerine yazmaz, <strong>üzerine toplar</strong> (<code>" + gradOnce.toFixed(1) + " → " + (gradOnce * 2).toFixed(1) + "</code>). Bu davranış gradient accumulation için yararlıdır ama unutulursa ağırlıkları bozar.";
      } else {
        cap.innerHTML = "<strong>Adım 4 (Step + <code>zero_grad(set_to_none=True)</code>):</strong> Optimizer <code>w</code>'yi hedefe doğru <code>" + w.toFixed(1) + " → " + newW.toFixed(2) + "</code> günceller ve <code>w.grad = None</code> yaparak bir sonraki adım için temizler.";
      }
    }

    container.querySelectorAll("[data-st]").forEach(function (b) {
      b.addEventListener("click", function () { step = Number(b.dataset.st); render(); });
    });
    wSlider.addEventListener("input", function (e) { w = Number(e.target.value); render(); });
    infCb.addEventListener("change", function (e) { infMode = e.target.checked; render(); });
    render();
  }

  /* ---------------------------------------------------------------
   * 4. APP B: vis-appb-train-loop-accum (5-Step Loop & Grad Accum)
   * --------------------------------------------------------------- */
  function renderTrainLoopAccum(container) {
    let accum = 4;
    let micro = 0; // 0..accum*2
    let phase = 0; // 0=idle, 1=forward, 2=backward, 3=step
    let maskPrompt = true;

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">5-Step Training Loop &amp; Gradient Accumulation Animator</div>
        <span class="widget-tag">ANIMATION</span>
      </div>
      <div class="vis-toolbar">
        <div class="seg-group" data-accums>
          <button type="button" class="seg-btn" data-a="1" aria-pressed="false">accum_steps = 1</button>
          <button type="button" class="seg-btn" data-a="2" aria-pressed="false">accum_steps = 2</button>
          <button type="button" class="seg-btn active" data-a="4" aria-pressed="true">accum_steps = 4</button>
        </div>
        <div class="vis-play-group">
          <button type="button" class="vis-btn is-primary" data-play>▶ Play</button>
          <button type="button" class="vis-btn" data-step>Step</button>
          <button type="button" class="vis-btn" data-reset>Reset</button>
        </div>
      </div>
      <div style="margin-bottom:0.65rem">
        <label class="vis-check"><input type="checkbox" checked data-mask /><span>Prompt Masking (ignore_index = -100 on prompt tokens)</span></label>
      </div>
      <div class="vis-stage" data-stage></div>
      <div class="vis-caption" data-caption></div>
    `;

    const stage = container.querySelector("[data-stage]");
    const cap = container.querySelector("[data-caption]");
    const playBtn = container.querySelector("[data-play]");
    const maskCb = container.querySelector("[data-mask]");

    let optUpdates = 0;
    let bucketFill = 0;

    function tick() {
      if (phase === 0 || phase === 3) {
        if (phase === 3) bucketFill = 0;
        micro += 1;
        phase = 1;
      } else if (phase === 1) {
        phase = 2;
        bucketFill = ((micro - 1) % accum) + 1;
      } else if (phase === 2) {
        if (bucketFill >= accum) {
          phase = 3;
          optUpdates += 1;
        } else {
          micro += 1;
          phase = 1;
        }
      }
      render();
      return true;
    }

    const player = V.createPlayer(container, 850, tick);

    function render() {
      container.querySelectorAll("[data-a]").forEach(function (b) {
        setPressed(b, Number(b.dataset.a) === accum);
      });

      const pct = Math.round((bucketFill / accum) * 100);
      // Full sequence: ["İade", "kaç", "gün?", "30", "gündür", "<eos>"] -> exact 1-step right shift!
      const inputs = ["İade", "kaç", "gün?", "30", "gündür"];
      const targets = maskPrompt
        ? ["-100", "-100", "30", "gündür", "<eos>"]
        : ["kaç", "gün?", "30", "gündür", "<eos>"];

      const stripHtml = `
        <div class="vis-subcard" style="margin-top:0.7rem">
          <div class="vis-subcard-title">
            <span>Next-Token Shift inside Step 2 (CrossEntropyLoss)</span>
            <span>Effective Batch = 1 × ${accum} = ${accum}</span>
          </div>
          <div class="vis-strip" style="margin-bottom:0.35rem">
            <span class="vis-mono is-muted" style="min-width:58px">Input:</span>
            ${inputs.map(function (t) { return '<span class="vis-pill is-info" style="min-width:66px;text-align:center">' + esc(t) + "</span>"; }).join("")}
          </div>
          <div class="vis-strip">
            <span class="vis-mono is-muted" style="min-width:58px">Target:</span>
            ${targets.map(function (t) {
              const masked = t === "-100";
              return '<span class="vis-pill ' + (masked ? "is-masked" : "is-accent") + '" style="min-width:66px;text-align:center">' + esc(t) + "</span>";
            }).join("")}
          </div>
        </div>
      `;

      stage.innerHTML = `
        <svg class="vis-svg" viewBox="0 0 700 150" role="img" aria-label="PyTorch 5-step training loop with gradient accumulation">
          ${V.arrowDefs("tl")}
          <rect x="14" y="24" width="120" height="58" rx="8" class="vis-node ${phase === 1 ? "is-active" : ""}"></rect>
          <text x="74" y="48" text-anchor="middle" class="vis-label">1. Forward</text>
          <text x="74" y="65" text-anchor="middle" class="vis-mono is-muted">micro #${Math.max(1, micro)}</text>

          <line x1="134" y1="53" x2="168" y2="53" class="vis-edge ${phase === 1 ? "is-active is-flow" : ""}" marker-end="url(#tl-arr${phase === 1 ? "-accent" : ""})"></line>

          <rect x="170" y="24" width="144" height="58" rx="8" class="vis-node ${phase === 2 ? "is-amber" : ""}"></rect>
          <text x="242" y="48" text-anchor="middle" class="vis-label">2. loss / ${accum}</text>
          <text x="242" y="65" text-anchor="middle" class="vis-mono is-amber">.backward() (+=)</text>

          <line x1="314" y1="53" x2="348" y2="53" class="vis-edge ${phase === 2 ? "is-amber is-flow" : ""}" marker-end="url(#tl-arr${phase === 2 ? "-amber" : ""})"></line>

          <rect x="350" y="14" width="152" height="78" rx="8" class="vis-node ${bucketFill === accum ? "is-success" : (bucketFill > 0 ? "is-amber" : "")}"></rect>
          <text x="426" y="34" text-anchor="middle" class="vis-label">.grad Bucket</text>
          <rect x="368" y="45" width="116" height="16" rx="4" fill="var(--surface-subtle)" stroke="var(--border-strong)"></rect>
          <rect x="368" y="45" width="${Math.round((116 * pct) / 100)}" height="16" rx="4" fill="${bucketFill === accum ? "var(--success)" : "var(--amber)"}"></rect>
          <text x="426" y="79" text-anchor="middle" class="vis-mono">${bucketFill} / ${accum} micro-batches</text>

          <line x1="502" y1="53" x2="536" y2="53" class="vis-edge ${phase === 3 ? "is-active is-flow" : "is-muted"}" marker-end="url(#tl-arr${phase === 3 ? "-accent" : ""})"></line>

          <rect x="538" y="14" width="148" height="78" rx="8" class="vis-node ${phase === 3 ? "is-success" : "is-muted"}"></rect>
          <text x="612" y="38" text-anchor="middle" class="vis-label">3. clip + step()</text>
          <text x="612" y="57" text-anchor="middle" class="vis-mono is-success">zero_grad()</text>
          <text x="612" y="76" text-anchor="middle" class="vis-sub">Updates: ${optUpdates} ${phase === 3 ? "✓ FIRED!" : "(gated)"}</text>

          <!-- Return loop -->
          <path d="M 426 92 L 426 128 L 74 128 L 74 84" class="vis-edge ${phase === 2 && bucketFill < accum ? "is-amber is-flow" : "is-muted"}" marker-end="url(#tl-arr${phase === 2 && bucketFill < accum ? "-amber" : ""})"></path>
          <text x="250" y="122" text-anchor="middle" class="vis-sub">While bucket &lt; accum_steps, optimizer.step() stays gated</text>
        </svg>
        ${stripHtml}
      `;

      cap.className = "vis-caption" + (phase === 3 ? " is-ok" : (phase === 2 ? " is-amber" : ""));
      if (phase === 3) {
        cap.innerHTML = "<strong>Optimizer Güncellemesi Tetiklendi ✓</strong> " + accum + " micro-batch'in ortalama gradyanı birikti → <code>clip_grad_norm_</code> + <code>optimizer.step()</code> çalıştı → ardından <code>zero_grad(set_to_none=True)</code> kovayı sıfırladı. Aktivasyon VRAM'i <strong>" + accum + "× daha az</strong> kullanıldı!";
      } else if (phase === 2) {
        cap.innerHTML = "<strong>Gradyan Biriktirme (" + bucketFill + "/" + accum + "):</strong> <code>(loss / " + accum + ").backward()</code> çalıştı. <code>zero_grad()</code> henüz çağrılmadığı için gradyanlar kovada toplanıyor.";
      } else if (phase === 1) {
        cap.innerHTML = "<strong>Micro-Batch #" + micro + " Forward:</strong> Model şu an yalnızca tek bir küçük batch'in aktivasyonlarını VRAM'de tutuyor. <code>Play</code> veya <code>Step</code> ile kovanın nasıl dolduğunu izleyin.";
      } else {
        cap.innerHTML = "<strong>Neden Gradient Accumulation?</strong> Colab T4'te büyük batch VRAM'e sığmaz. <code>accum_steps = " + accum + "</code> ile her adımda <strong>1/" + accum + "</strong> aktivasyon belleği harcayarak matematiksel olarak tam <code>" + accum + "×</code> büyük batch güncellemesi elde edersiniz.";
      }
    }

    container.querySelectorAll("[data-a]").forEach(function (b) {
      b.addEventListener("click", function () {
        player.stop();
        playBtn.textContent = "▶ Play";
        accum = Number(b.dataset.a);
        micro = 0; phase = 0; bucketFill = 0; optUpdates = 0;
        render();
      });
    });
    playBtn.addEventListener("click", function () {
      const running = player.toggle();
      playBtn.textContent = running ? "⏸ Pause" : "▶ Play";
    });
    container.querySelector("[data-step]").addEventListener("click", function () {
      player.stop();
      playBtn.textContent = "▶ Play";
      tick();
    });
    container.querySelector("[data-reset]").addEventListener("click", function () {
      player.stop();
      playBtn.textContent = "▶ Play";
      micro = 0; phase = 0; bucketFill = 0; optUpdates = 0;
      render();
    });
    maskCb.addEventListener("change", function (e) { maskPrompt = e.target.checked; render(); });
    render();
  }

  /* ---------------------------------------------------------------
   * 5. CH00: vis-ch00-pipeline-blueprint (8-Stage End-to-End Blueprint)
   * --------------------------------------------------------------- */
  function renderPipelineBlueprint(container) {
    const stages = [
      { id: "appA", code: "App A/B", title: "Python & PyTorch", cat: "prereq", artifact: "[B, T, D] & Loop", x: 16, y: 20, w: 120, desc: "Opsiyonel ön koşul: JSONL lazy streaming, NumPy broadcasting, PyTorch Autograd ve mixed precision temelleri." },
      { id: "ch01", code: "Ch 01", title: "Architecture", cat: "weights", artifact: "MiniSLM nn.Module", x: 154, y: 20, w: 120, desc: "Modern decoder-only SLM omurgası: RMSNorm, Causal Self-Attention, RoPE, GQA, QK-Norm ve SwiGLU." },
      { id: "ch02", code: "Ch 02", title: "Data & BPE", cat: "data", artifact: "slm_bpe_tokenizer.json", x: 292, y: 20, w: 120, desc: "5 aşamalı veri temizliği, KVKK PII masking, MinHash deduplication ve Türkçe fertility dostu özel BPE tokenizer." },
      { id: "ch03", code: "Ch 03", title: "Pretrain / CPT", cat: "weights", artifact: "my-slm-base", x: 430, y: 20, w: 120, desc: "Rastgele ağırlıktan 125M pretraining veya open-weight base model üzerinde replay buffer'lı Continued Pretraining." },
      { id: "ch04", code: "Ch 04", title: "SFT & QLoRA", cat: "weights", artifact: "my-slm-sft (LoRA)", x: 568, y: 20, w: 120, desc: "Base modeli ChatML + assistant-only loss (-100) ve 4-bit QLoRA ile ücretsiz T4'te asistana dönüştürme." },
      { id: "ch05", code: "Ch 05", title: "Alignment", cat: "weights", artifact: "my-slm-aligned", x: 568, y: 124, w: 120, desc: "RLAIF + DPO / SimPO ve doğrulanabilir görevler için GRPO/RLVR ile halüsinasyon azaltma ve guardrails." },
      { id: "ch06", code: "Ch 06", title: "RAG & RAFT", cat: "data", artifact: "my-slm-raft + Eval", x: 430, y: 124, w: 120, desc: "BM25 + Dense Hybrid RAG, RRF füzyonu, distractor elemeyi öğreten RAFT ve otomatik Eval Harness ölçümü." },
      { id: "ch07", code: "Ch 07", title: "Inference Opt.", cat: "serving", artifact: "KV / AWQ / GGUF", x: 292, y: 124, w: 120, desc: "KV Cache, PagedAttention, Continuous Batching, Speculative Decoding ve 4-bit quantization ile 3–10× hızlandırma." },
      { id: "ch08", code: "Ch 08", title: "4-Target Deploy", cat: "serving", artifact: "vLLM · Ollama · Mobile", x: 16, y: 124, w: 258, desc: "FP16 merge_and_unload() sonrası tek checkpoint'ten bulut API (vLLM/Modal), offline laptop (Ollama/MLX), mobil ve HF Hub yayını." }
    ];

    let filter = "all";
    let selectedId = "ch03";

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">End-to-End 8-Stage SLM Pipeline &amp; Checkpoint Lineage</div>
        <span class="widget-tag">DIAGRAM</span>
      </div>
      <div class="seg-group" data-filters>
        <button type="button" class="seg-btn active" data-f="all" aria-pressed="true">All Stages</button>
        <button type="button" class="seg-btn" data-f="weights" aria-pressed="false">Weight-Updating</button>
        <button type="button" class="seg-btn" data-f="data" aria-pressed="false">Data &amp; Grounding</button>
        <button type="button" class="seg-btn" data-f="serving" aria-pressed="false">Serving &amp; Edge</button>
      </div>
      <div class="vis-stage" data-stage></div>
      ${V.legend([
        { tone: "accent", label: "Weight-Updating (Arch / Pretrain / SFT / DPO)" },
        { tone: "info", label: "Data & Grounding (Curation / RAG / RAFT)" },
        { tone: "amber", label: "Serving & Edge (Inference / Deploy)" }
      ])}
      <div class="vis-caption" data-caption></div>
    `;

    const stage = container.querySelector("[data-stage]");
    const cap = container.querySelector("[data-caption]");

    function toneFor(cat) {
      if (cat === "weights") return "is-active";
      if (cat === "data") return "is-info";
      if (cat === "serving") return "is-amber";
      return "";
    }

    function render() {
      container.querySelectorAll("[data-f]").forEach(function (b) {
        setPressed(b, b.dataset.f === filter);
      });

      const nodesSvg = stages.map(function (st) {
        const match = filter === "all" || st.cat === filter;
        const isSel = st.id === selectedId;
        const cls = "vis-node is-clickable " + (match ? toneFor(st.cat) : "is-muted");
        return `
          <g data-node-id="${st.id}" role="button" tabindex="0">
            <rect x="${st.x}" y="${st.y}" width="${st.w}" height="68" rx="8" class="${cls}" style="${isSel ? "stroke-width:2.8" : ""}"></rect>
            <text x="${st.x + st.w / 2}" y="${st.y + 20}" text-anchor="middle" class="vis-mono ${match ? (st.cat === "weights" ? "is-accent" : (st.cat === "data" ? "is-info" : (st.cat === "serving" ? "is-amber" : "is-muted"))) : "is-muted"}">${esc(st.code)}</text>
            <text x="${st.x + st.w / 2}" y="${st.y + 39}" text-anchor="middle" class="vis-label">${esc(st.title)}</text>
            <text x="${st.x + st.w / 2}" y="${st.y + 56}" text-anchor="middle" class="vis-sub">${esc(st.artifact)}</text>
          </g>
        `;
      }).join("");

      stage.innerHTML = `
        <svg class="vis-svg" viewBox="0 0 704 210" role="img" aria-label="End-to-end 8-stage SLM pipeline blueprint">
          ${V.arrowDefs("pb")}
          <line x1="136" y1="54" x2="152" y2="54" class="vis-edge" stroke-dasharray="4 3" marker-end="url(#pb-arr)"></line>
          <line x1="274" y1="54" x2="290" y2="54" class="vis-edge is-active" marker-end="url(#pb-arr-accent)"></line>
          <line x1="412" y1="54" x2="428" y2="54" class="vis-edge is-active" marker-end="url(#pb-arr-accent)"></line>
          <line x1="550" y1="54" x2="566" y2="54" class="vis-edge is-active" marker-end="url(#pb-arr-accent)"></line>
          <path d="M 628 88 L 628 122" class="vis-edge is-active is-flow" marker-end="url(#pb-arr-accent)"></path>
          <line x1="568" y1="158" x2="552" y2="158" class="vis-edge is-active" marker-end="url(#pb-arr-accent)"></line>
          <line x1="430" y1="158" x2="414" y2="158" class="vis-edge is-info" marker-end="url(#pb-arr-info)"></line>
          <line x1="292" y1="158" x2="276" y2="158" class="vis-edge is-amber" marker-end="url(#pb-arr-amber)"></line>
          ${nodesSvg}
        </svg>
      `;

      stage.querySelectorAll("[data-node-id]").forEach(function (g) {
        V.bindSvgButton(g, function () {
          selectedId = g.getAttribute("data-node-id");
          render();
        });
      });

      const cur = stages.find(function (s) { return s.id === selectedId; }) || stages[0];
      cap.innerHTML = `<strong>${esc(cur.code)} — ${esc(cur.title)}</strong> (<code>${esc(cur.artifact)}</code>): ${esc(cur.desc)} <a href="#${esc(cur.id)}" style="font-weight:700;margin-left:0.35rem">Open Module →</a>`;
    }

    container.querySelectorAll("[data-f]").forEach(function (b) {
      b.addEventListener("click", function () { filter = b.dataset.f; render(); });
    });
    render();
  }

  /* ---------------------------------------------------------------
   * 6. CH01: vis-ch01-causal-attention (Causal Mask & Leakage Test)
   * --------------------------------------------------------------- */
  function renderCausalAttention(container) {
    const presets = {
      bank: {
        label: "Sample 1: Finance ('yüz' = 100)",
        tokens: ["Hesapta", "yüz", "lira", "eksik"],
        mutatedLast: "eklendi",
        causalW: [
          [1.00, 0, 0, 0],
          [0.64, 0.36, 0, 0],
          [0.21, 0.57, 0.22, 0],
          [0.34, 0.18, 0.36, 0.12]
        ],
        leakW: [
          [0.42, 0.25, 0.19, 0.14],
          [0.28, 0.16, 0.41, 0.15],
          [0.14, 0.38, 0.22, 0.26],
          [0.30, 0.16, 0.34, 0.20]
        ]
      },
      face: {
        label: "Sample 2: Meeting ('yüz' = face)",
        tokens: ["Müşteri", "yüz", "yüze", "geldi"],
        mutatedLast: "gitti",
        causalW: [
          [1.00, 0, 0, 0],
          [0.58, 0.42, 0, 0],
          [0.18, 0.62, 0.20, 0],
          [0.31, 0.24, 0.35, 0.10]
        ],
        leakW: [
          [0.44, 0.21, 0.21, 0.14],
          [0.22, 0.18, 0.46, 0.14],
          [0.16, 0.42, 0.20, 0.22],
          [0.29, 0.20, 0.34, 0.17]
        ]
      }
    };

    let presetKey = "bank";
    let isCausal = true;
    let queryIdx = 1; // "yüz"
    let mutated = false;

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">Causal Self-Attention Matrix &amp; Leakage Detector</div>
        <span class="widget-tag">SIMULATOR</span>
      </div>
      <div class="vis-toolbar">
        <div class="seg-group" data-presets></div>
        <div class="vis-play-group">
          <button type="button" class="vis-btn is-primary" data-causal="1" aria-pressed="true">Causal Mask: ON</button>
          <button type="button" class="vis-btn" data-causal="0" aria-pressed="false">Mask: OFF (Bug!)</button>
          <button type="button" class="vis-btn" data-mutate aria-pressed="false">Mutate Last Token</button>
        </div>
      </div>
      <div class="vis-stage" data-stage></div>
      <div class="vis-caption" data-caption></div>
    `;

    const pWrap = container.querySelector("[data-presets]");
    const stage = container.querySelector("[data-stage]");
    const cap = container.querySelector("[data-caption]");
    const mutBtn = container.querySelector("[data-mutate]");

    function render() {
      Array.from(pWrap.children).forEach(function (b) {
        setPressed(b, b.dataset.k === presetKey);
      });
      container.querySelectorAll("[data-causal]").forEach(function (b) {
        const on = b.dataset.causal === "1";
        b.classList.toggle("is-primary", on === isCausal);
        b.setAttribute("aria-pressed", String(on === isCausal));
      });
      mutBtn.classList.toggle("is-primary", mutated);
      mutBtn.setAttribute("aria-pressed", String(mutated));
      mutBtn.textContent = mutated ? "Last Token Mutated ✓" : "Mutate Last Token";

      const p = presets[presetKey];
      const toks = p.tokens.slice();
      if (mutated) toks[3] = p.mutatedLast;
      const mat = isCausal ? p.causalW : p.leakW;

      const deltaVal = !mutated ? "0.0000 (Baseline)" : (isCausal ? "0.0000 ✓ (Zero Leak)" : "0.4182 ✗ FUTURE LEAK!");
      const row = mat[queryIdx];

      // Build attention arcs SVG for selected query token (with true cubic self-loop when j === queryIdx)
      const xs = [110, 270, 430, 590];
      let arcs = "";
      for (let j = 0; j < 4; j++) {
        const w = row[j];
        const future = j > queryIdx;
        if (future && isCausal) continue;
        const x1 = xs[queryIdx];
        const x2 = xs[j];
        const cls = future ? "vis-edge is-danger is-flow" : "vis-edge is-active";
        const styleAttr = `stroke-width:${(1.2 + w * 4.2).toFixed(1)};opacity:${(0.35 + w * 0.65).toFixed(2)}`;
        if (j === queryIdx) {
          arcs += `<path d="M ${x1 - 12} 65 C ${x1 - 30} 14, ${x1 + 30} 14, ${x1 + 12} 65" class="${cls}" style="${styleAttr}"></path>`;
        } else {
          const midX = (x1 + x2) / 2;
          const archY = Math.max(8, 56 - Math.abs(j - queryIdx) * 18);
          arcs += `<path d="M ${x1} 64 Q ${midX} ${archY} ${x2} 64" class="${cls}" style="${styleAttr}"></path>`;
        }
      }
      const tokenNodes = toks.map(function (tok, i) {
        const isQ = i === queryIdx;
        const isMut = mutated && i === 3;
        return `
          <g data-q="${i}" role="button" tabindex="0">
            <rect x="${xs[i] - 58}" y="66" width="116" height="36" rx="7" class="vis-node is-clickable ${isQ ? "is-active" : (isMut ? "is-amber" : "")}"></rect>
            <text x="${xs[i]}" y="88" text-anchor="middle" class="vis-mono">${esc(tok)} (t${i})</text>
          </g>
        `;
      }).join("");

      const rowsHtml = mat.map(function (r, i) {
        const cells = r.map(function (v, j) {
          const isFuture = j > i;
          const focusCls = i === queryIdx ? " is-row-focus" : "";
          if (isFuture && isCausal) {
            return `<td class="vis-matrix-cell is-mask${focusCls}">−∞</td>`;
          }
          const bg = isFuture && !isCausal
            ? `background:hsla(4,78%,52%,${(0.14 + v * 0.65).toFixed(2)});color:var(--danger);border-color:var(--danger)`
            : `background:hsla(174,72%,36%,${(0.1 + v * 0.55).toFixed(2)});color:var(--ink)`;
          return `<td class="vis-matrix-cell${focusCls}" style="${bg}">${Math.round(v * 100)}%</td>`;
        }).join("");
        return `<tr><th>Q: ${esc(toks[i])}</th>${cells}</tr>`;
      }).join("");

      stage.innerHTML = `
        <div class="vis-subcard-title">
          <span>Click any Query token (t0..t3) to inspect its attention weights</span>
          <span class="vis-pill ${mutated && !isCausal ? "is-danger" : "is-success"}">Δlogit(t1) after t3 edit: ${esc(deltaVal)}</span>
        </div>
        <svg class="vis-svg" viewBox="0 0 700 112" role="img" aria-label="Attention arcs between tokens">
          ${arcs}
          ${tokenNodes}
        </svg>
        <div style="overflow-x:auto;margin-top:0.45rem">
          <table class="vis-matrix-table">
            <thead>
              <tr><th>Query ↓ / Key →</th>${toks.map(function (t) { return "<th>K: " + esc(t) + "</th>"; }).join("")}</tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      `;

      stage.querySelectorAll("[data-q]").forEach(function (g) {
        V.bindSvgButton(g, function () {
          queryIdx = Number(g.getAttribute("data-q"));
          render();
        });
      });

      cap.className = "vis-caption" + (!isCausal ? " is-warn" : " is-ok");
      if (!isCausal) {
        if (queryIdx === 3) {
          cap.innerHTML = "<strong>Causal Leakage (Mask OFF)!</strong> Son token <code>t3</code>'ün sağında gelecek token olmadığı için sızıntı üst satırlarda (<code>t0..t2</code>) gerçekleşir; <code>t1</code>'e tıklayıp <code>Mutate Last Token</code> ile geçmiş logit'in nasıl bozulduğunu (<code>Δlogit = 0.4182</code>) görebilirsiniz!";
        } else {
          cap.innerHTML = "<strong>Causal Leakage (Mask OFF)!</strong> Üst üçgendeki kırmızı hücrelerde <code>t" + queryIdx + " (" + esc(toks[queryIdx]) + ")</code> gelecekteki token'lara kopya çekiyor. <code>Mutate Last Token</code>'a bastığınızda geçmiş token <code>t1</code>'in logit'i bile değişir (<code>Δlogit = 0.4182</code>)!";
        }
      } else {
        cap.innerHTML = "<strong>Causal Mask Aktif (<code>is_causal=True</code>):</strong> <code>t" + queryIdx + " (" + esc(toks[queryIdx]) + ")</code> yalnızca kendisi ve geçmişindeki token'lara (<code>j ≤ i</code>) bakabilir; gelecekteki tüm hücreler <code>−∞ → %0</code> ile maskelenir. Son token değişse bile geçmiş logit'ler <code>0.0000</code> farkla korunur.";
      }
    }

    Object.keys(presets).forEach(function (k) {
      const b = V.el("button", { class: "seg-btn", type: "button", "data-k": k, "aria-pressed": "false" }, presets[k].label);
      b.addEventListener("click", function () { presetKey = k; mutated = false; render(); });
      pWrap.appendChild(b);
    });
    container.querySelectorAll("[data-causal]").forEach(function (b) {
      b.addEventListener("click", function () { isCausal = b.dataset.causal === "1"; render(); });
    });
    mutBtn.addEventListener("click", function () {
      mutated = !mutated;
      render();
    });
    render();
  }

  /* ---------------------------------------------------------------
   * 7. CH01: vis-ch01-rope-rotation (RoPE Relative Rotation Dials)
   * --------------------------------------------------------------- */
  function renderRopeRotation(container) {
    let posA = 5;
    let posB = 8;
    let shiftK = 0;
    let mode = "rope"; // rope vs abs

    container.innerHTML = `
      <div class="widget-header">
        <div class="widget-title">RoPE (Rotary Positional Embedding) Shift-Invariance Lab</div>
        <span class="widget-tag">SIMULATOR</span>
      </div>
      <div class="seg-group" data-modes>
        <button type="button" class="seg-btn active" data-m="rope" aria-pressed="true">RoPE (Modern SLM)</button>
        <button type="button" class="seg-btn" data-m="abs" aria-pressed="false">Absolute Pos (GPT-2)</button>
      </div>
      <div class="widget-controls">
        <label class="slider-field">
          <div class="slider-top"><span>Token A Base Pos (m)</span><strong data-a-val></strong></div>
          <input type="range" min="1" max="20" step="1" value="5" data-a-sl aria-label="Token A position" />
        </label>
        <label class="slider-field">
          <div class="slider-top"><span>Token B Base Pos (n)</span><strong data-b-val></strong></div>
          <input type="range" min="1" max="20" step="1" value="8" data-b-sl aria-label="Token B position" />
        </label>
        <label class="slider-field">
          <div class="slider-top"><span>Shift Both Forward (+k)</span><strong data-k-val></strong></div>
          <input type="range" min="0" max="4000" step="50" value="0" data-k-sl aria-label="Shift both positions" />
        </label>
      </div>
      <div class="vis-stage" data-stage></div>
      <div class="kpi-grid" style="margin-top:0.75rem;margin-bottom:0" data-kpis></div>
      <div class="vis-caption" data-caption></div>
    `;

    const stage = container.querySelector("[data-stage]");
    const kpis = container.querySelector("[data-kpis]");
    const cap = container.querySelector("[data-caption]");

    function drawDial(cx, cy, r, angA, angB, title, sub) {
      const ax = cx + r * Math.cos(angA);
      const ay = cy - r * Math.sin(angA);
      const bx = cx + r * Math.cos(angB);
      const by = cy - r * Math.sin(angB);
      return `
        <text x="${cx}" y="22" text-anchor="middle" class="vis-label">${esc(title)}</text>
        <text x="${cx}" y="36" text-anchor="middle" class="vis-sub">${esc(sub)}</text>
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.5"></circle>
        <line x1="${cx - r}" y1="${cy}" x2="${cx + r}" y2="${cy}" stroke="var(--border)" stroke-dasharray="3 3"></line>
        <line x1="${cx}" y1="${cy - r}" x2="${cx}" y2="${cy + r}" stroke="var(--border)" stroke-dasharray="3 3"></line>
        <line x1="${cx}" y1="${cy}" x2="${ax.toFixed(1)}" y2="${ay.toFixed(1)}" stroke="var(--accent)" stroke-width="3" stroke-linecap="round"></line>
        <circle cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="4.5" fill="var(--accent)"></circle>
        <line x1="${cx}" y1="${cy}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="var(--amber)" stroke-width="3" stroke-linecap="round"></line>
        <circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="4.5" fill="var(--amber)"></circle>
        <circle cx="${cx}" cy="${cy}" r="3" fill="var(--ink)"></circle>
      `;
    }

    function render() {
      container.querySelectorAll("[data-m]").forEach(function (b) {
        setPressed(b, b.dataset.m === mode);
      });
      const m = posA + shiftK;
      const n = posB + shiftK;
      const dist = n - m;

      container.querySelector("[data-a-val]").textContent = "m = " + m;
      container.querySelector("[data-b-val]").textContent = "n = " + n;
      container.querySelector("[data-k-val]").textContent = "+" + shiftK + " tokens";

      const isRope = mode === "rope";
      const fFast = 0.28;
      const fSlow = 0.045;
      // Under RoPE both rotate proportionally so angle difference stays locked; under Absolute Pos >1024 drifts/breaks
      const drift = isRope ? 0 : (shiftK > 1024 ? ((shiftK - 1024) / 1400) : (shiftK * 0.00055));
      const angA1 = m * fFast;
      const angB1 = n * fFast + drift * 1.9;
      const angA2 = m * fSlow;
      const angB2 = n * fSlow + drift * 0.85;

      const relDot = Math.cos(angB1 - angA1);
      const degDiff = Math.abs(((angB1 - angA1) * 180) / Math.PI) % 360;
      const clampedDeg = degDiff > 180 ? 360 - degDiff : degDiff;
      const oob = !isRope && n > 1024;

      stage.innerHTML = `
        <svg class="vis-svg" viewBox="0 0 660 218" role="img" aria-label="RoPE dual frequency rotary dials">
          ${drawDial(165, 128, 66, angA1, angB1, "Fast Frequency Pair (d0, d1)", "Local neighbor distance")}
          ${drawDial(495, 128, 66, angA2, angB2, "Slow Frequency Pair (d2, d3)", "Long-range context")}
          <rect x="262" y="92" width="136" height="72" rx="8" class="vis-node ${oob ? "is-danger" : (isRope ? "is-success" : "is-amber")}"></rect>
          <text x="330" y="114" text-anchor="middle" class="vis-sub">Relative Distance (n − m)</text>
          <text x="330" y="134" text-anchor="middle" class="vis-mono ${oob ? "is-danger" : "is-success"}">Δpos = ${dist}</text>
          <text x="330" y="152" text-anchor="middle" class="vis-mono ${oob ? "is-danger" : "is-accent"}">${oob ? "OOB &gt; 1024!" : "Δθ = " + clampedDeg.toFixed(1) + "°"}</text>
        </svg>
        ${V.legend([
          { tone: "accent", label: "Token A Query Vector (pos m)" },
          { tone: "amber", label: "Token B Key Vector (pos n)" }
        ])}
      `;

      kpis.innerHTML = `
        <div class="kpi-tile"><div class="kpi-tile-label">Positions (m, n)</div><div class="kpi-tile-val" style="font-size:0.9rem">(${m}, ${n})</div></div>
        <div class="kpi-tile"><div class="kpi-tile-label">Relative Gap (n − m)</div><div class="kpi-tile-val" style="font-size:0.9rem">${dist} tokens</div></div>
        <div class="kpi-tile"><div class="kpi-tile-label">Dot-Product Score (cos Δθ)</div><div class="kpi-tile-val" style="font-size:0.9rem;color:${oob ? "var(--danger)" : (isRope ? "var(--success)" : "var(--amber)")}">${oob ? "Undefined (Crash)" : relDot.toFixed(4)}</div></div>
      `;

      cap.className = "vis-caption" + (oob ? " is-warn" : (isRope ? " is-ok" : " is-amber"));
      if (isRope) {
        cap.innerHTML = "<strong>RoPE Göreceli Değişmezlik (Shift-Invariance) ✓</strong> <code>Shift Both (+k)</code> sürgüsünü +4000'e çekseniz bile her iki ok saat gibi birlikte döner; aralarındaki açı (<code>Δθ = " + clampedDeg.toFixed(1) + "°</code>) ve <code>Q·K</code> skoru (<code>" + relDot.toFixed(4) + "</code>) tek ondalık bile oynamaz!";
      } else if (oob) {
        cap.innerHTML = "<strong>Absolute Positional Table Taşması!</strong> GPT-2 tarzı sabit konum tabloları <code>max_pos = 1024</code> sonrasında hiç eğitilmemiş satırlara düşer ve uzun bağlamda çöker.";
      } else {
        cap.innerHTML = "<strong>Absolute Positional Embedding:</strong> Konumlar toplama ile gömüldüğünden metin ilerledikçe (<code>+k</code>) iki token arasındaki mesafe sabit kalsa bile vektör etkileşimi kaymaya başlar. +1024'ü geçince tablo sınırı aşılır.";
      }
    }

    container.querySelectorAll("[data-m]").forEach(function (b) {
      b.addEventListener("click", function () { mode = b.dataset.m; render(); });
    });
    container.querySelector("[data-a-sl]").addEventListener("input", function (e) { posA = Number(e.target.value); render(); });
    container.querySelector("[data-b-sl]").addEventListener("input", function (e) { posB = Number(e.target.value); render(); });
    container.querySelector("[data-k-sl]").addEventListener("input", function (e) { shiftK = Number(e.target.value); render(); });
    render();
  }

  reg("vis-appa-lazy-stream", renderLazyStream);
  reg("vis-appa-broadcast-align", renderBroadcastAlign);
  reg("vis-appb-autograd-graph", renderAutogradGraph);
  reg("vis-appb-train-loop-accum", renderTrainLoopAccum);
  reg("vis-ch00-pipeline-blueprint", renderPipelineBlueprint);
  reg("vis-ch01-causal-attention", renderCausalAttention);
  reg("vis-ch01-rope-rotation", renderRopeRotation);
})();
