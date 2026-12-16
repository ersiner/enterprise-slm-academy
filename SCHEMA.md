# Enterprise SLM Academy — Frozen Architecture & Content Schema Contract

This file is the single source of truth for all author and auditor agents. Every chapter JS module and Colab `.ipynb` notebook MUST strictly obey this contract.

## 1. Site Architecture (Static-First for `here.now` & Local `file://`)
- Root directory: `/home/antigravity/enterprise-slm-academy/`
- Loading pattern: Plain classic `<script>` tags (NO ES modules, NO build step, NO Tailwind CDN) so the site works identically on `here.now`, GitHub Pages, `localhost`, and `file://`.
- Global registries initialized by `data/course-meta.js`:
  - `window.SLM_COURSE_META` — Course title, subtitle, glossary, dataset catalog, open model catalog, Colab setup instructions.
  - `window.SLM_CHAPTERS = {}` — Dictionary keyed by chapter ID (`"ch00"` through `"ch08"`).
- Each chapter file `data/chXX-<slug>.js` registers itself via:
  ```js
  window.SLM_CHAPTERS = window.SLM_CHAPTERS || {};
  window.SLM_CHAPTERS["chXX"] = { ... };
  ```

## 2. Pedagogical Rules (NON-NEGOTIABLE)
1. **Language:** Natural, crisp, modern Turkish technical prose (standard ML terms like *tokenizer, pretraining, fine-tuning, KV cache, quantization, LoRA, RAG, RAFT, DPO, vLLM, GGUF* stay in English with intuitive Turkish explanations on first use).
2. **Low-Math, High-Intuition:** NO scary multi-line LaTeX derivations or heavy matrix calculus! Use everyday analogies, concrete small-number examples (e.g., "125M model × 2 byte = ~250 MB"), visual flow diagrams (HTML/SVG or interactive widgets), and honest engineering guidance on what you actually need to know to train SLMs in practice.
3. **Tooling & Practice First:** Focus heavily on real 2026 tools (`PyTorch`, `Hugging Face datasets/tokenizers/transformers`, `TRL`, `PEFT`, `Unsloth`, `Modal`, `vLLM`, `llama.cpp`, `Ollama`, `ExecuTorch`/`MLC-LLM`, Google Colab).
4. **Verified Real Datasets & Models ONLY (DO NOT invent HF URLs!):**
   - Pretraining / Tokenizer: `roneneldan/TinyStories`, `HuggingFaceFW/fineweb-edu`, `HuggingFaceFW/fineweb-2` (subset `tur_Latn`), `HuggingFaceTB/cosmopedia-100k`, `wikimedia/wikipedia` (`20231101.tr`), `crudfab/fineweb-edu-tr`
   - SFT / Instruction: `HuggingFaceTB/smol-smoltalk`, `HuggingFaceTB/smoltalk`, `merve/turkish_instructions` (columns: `talimat`, `giriş`, `çıktı` — inspect dynamically in code to be safe!)
   - Preference / Alignment: `trl-lib/ultrafeedback_binarized`, `HuggingFaceH4/ultrafeedback_binarized`
   - RAG / RAFT: `rag-datasets/rag-mini-wikipedia` (+ plug-in recipe for user's own PDFs/company docs!)
   - Open Reference SLMs: `HuggingFaceTB/SmolLM2-135M`, `Qwen/Qwen2.5-0.5B-Instruct`, `Qwen/Qwen3-0.6B-Base`, `Qwen/Qwen3-0.6B`, `Qwen/Qwen3-1.7B`
5. **Cross-Chapter Continuity Spine:**
   - `ch00` (Giriş: SLM Dünyası, Matematik Gerçekten Gerekli mi?, Colab & Araç Kurulumu) → hands off to `ch01`
   - `ch01` (Sezgisel Transformer & Modern SLM Mimarisi) → produces mental model & `ModernSLM` blueprint (`RMSNorm, RoPE, GQA, SwiGLU`) → hands off to `ch02`
   - `ch02` (Veri Kürasyonu, Açık Veri Setleri & BPE Tokenizer) → produces cleaned corpus + custom Turkish/bilingual BPE tokenizer (`slm_bpe_tokenizer.json`) → hands off to `ch03`
   - `ch03` (Sıfırdan 125M Pretraining & Continued Pretraining - CPT) → produces pretrained/CPT base checkpoint (`my-slm-base`) → hands off to `ch04`
   - `ch04` (SFT, LoRA, QLoRA & Unsloth ile Asistan Eğitimi) → turns base checkpoint into instruction-following assistant (`my-slm-sft`) → hands off to `ch05`
   - `ch05` (Tercih Hizalama: RLAIF, DPO, SimPO, GRPO & Guardrails) → aligns assistant tone/honesty/reasoning (`my-slm-aligned`) → hands off to `ch06`
   - `ch06` (Grounding: Hybrid RAG, RAFT & Kurumsal Eval Harness) → grounds aligned SLM in external documents with citations & automated evals (`my-slm-raft`) → hands off to `ch07`
   - `ch07` (Inference Mühendisliği: KV Cache, PagedAttention, Speculative Decoding & Kuantizasyon) → shrinks & accelerates `my-slm-raft` into GGUF/AWQ quantized artifacts → hands off to `ch08`
   - `ch08` (Üretim Dağıtımı: vLLM/Modal Bulut, Ollama/llama.cpp Laptop, Offline Mobil & Bitirme Projesi) → ships quantized model to 4 targets + capstone checklist!

## 3. Exact Chapter Object Schema (`window.SLM_CHAPTERS["chXX"]`)

```js
{
  id: "ch01",                          // "ch00" .. "ch08"
  number: 1,                           // 0 .. 8
  slug: "architecture",                // short URL hash slug
  title: "Kısa ve Net Bölüm Başlığı",
  subtitle: "Tek cümlelik pratik özet",
  duration: "35 dk okuma + 25 dk Colab Lab",
  difficulty: "Başlangıç",             // "Başlangıç" | "Orta" | "İleri"
  tags: ["PyTorch", "GQA", "RoPE"],
  prevChapterId: "ch00",               // null for ch00
  nextChapterId: "ch02",               // null for ch08

  // Explicit cross-chapter connection banners
  bridgeFromPrev: "Önceki bölümde ... öğrendik. Şimdi ...", // null for ch00
  bridgeToNext: "Bir sonraki bölümde bu mimariyi besleyecek ...", // null for ch08

  objectives: [
    "Hedef 1 (somut ve pratik)",
    "Hedef 2",
    "Hedef 3"
  ],

  whyItMatters: {
    title: "Pratikte Ne İşe Yarar?",
    body: "2-3 cümle gerçek kurumsal fayda açıklaması."
  },

  // Main lesson sections (4 to 6 crisp, scannable sections per chapter)
  sections: [
    {
      id: "sec-1",
      title: "Bölüm Alt Başlığı",
      paragraphs: [
        "Temiz HTML içermeyen veya sadece <strong>, <code>, <em> kullanan kısa, akıcı paragraflar (3-4 cümleyi geçmesin)."
      ],
      bullets: [                       // optional
        { label: "Kavram:", text: "Sezgisel açıklama" }
      ],
      comparisonTable: {               // optional
        headers: ["Özellik", "Eski Yöntem", "2026 SOTA"],
        rows: [["...", "...", "..."]]
      },
      callout: {                       // optional: type = "tip" | "warning" | "intuition" | "tooling"
        type: "intuition",
        title: "Matematik Olmadan Sezgi",
        text: "Kısa ve akılda kalıcı analoji."
      },
      codeSnippet: {                   // optional short illustrative snippet in lesson prose
        title: "Hızlı Örnek",
        language: "python",
        code: "..."
      },
      interactiveWidgetId: null        // optional: ONE of the registered widget IDs below!
    }
  ],

  // Hands-on Colab & Tooling Lab (null ONLY if ch00 has setup checklist instead, or give ch00 a Colab 5-Min Smoke Test lab!)
  colabLab: {
    title: "Colab Lab: ...",
    summary: "Bu lab'da ne inşa edip çalıştıracaksınız?",
    notebookFile: "notebooks/01_modern_slm_architecture.ipynb", // null only if no notebook (prefer ALL ch01-ch08 have real .ipynb!)
    gpuRecommendation: "Ücretsiz Google Colab T4 (16 GB VRAM) — ~5 dk",
    estimatedCost: "Ücretsiz (Colab Free) / Alternatif: Modal ~$0.15",
    datasetsUsed: [
      {
        name: "roneneldan/TinyStories",
        url: "https://huggingface.co/datasets/roneneldan/TinyStories",
        role: "Hızlı eğitim ve test metinleri"
      }
    ],
    setupSteps: [
      "Google Colab'e (colab.research.google.com) gidin ve 'New Notebook' açın (veya aşağıdaki .ipynb dosyasını indirip File → Upload notebook yapın).",
      "Menüden Runtime → Change runtime type → T4 GPU seçin.",
      "Aşağıdaki hücreleri sırayla kopyalayıp çalıştırın."
    ],
    cells: [
      {
        id: "cell-1",
        title: "Adım 1: Kütüphaneleri Kur ve GPU'yu Doğrula",
        explanation: "Bu hücre ne yapar ve çıktıda ne görmelisiniz?",
        code: "!pip install -q torch transformers datasets\nimport torch\nprint('GPU:', torch.cuda.get_device_name(0) if torch.cuda.is_available() else 'CPU')"
      }
    ],
    checklist: [
      { id: "lab-1", text: "GPU çalışma zamanını etkinleştirdim ve ortamı doğruladım" },
      { id: "lab-2", text: "Model/veri çıktısını başarıyla inceledim" }
    ]
  },

  // Interactive Quiz / Exercises (3 to 4 practical questions per chapter)
  exercises: [
    {
      id: "ex-1",
      type: "mcq",                     // "mcq" (multiple choice)
      difficulty: "Temel",             // "Temel" | "Senaryo" | "Hata Ayıklama"
      question: "Net, pratik, ezber yerine sezgi ölçen soru?",
      hint: "İsteğe bağlı ipucu (öğrenci isterse açar).",
      options: [
        "Seçenek A",
        "Seçenek B",
        "Seçenek C",
        "Seçenek D"
      ],
      correctIndex: 1,                 // 0-based index
      explanation: "Doğru cevabın neden doğru, diğerlerinin neden eksik olduğunu anlatan 2-3 cümle."
    }
  ],

  // Key takeaways (3-4 crisp bullets at bottom)
  keyTakeaways: [
    "Özet 1",
    "Özet 2",
    "Özet 3"
  ]
}
```

## 4. Registered Interactive Widget IDs (`assets/interactives.js`)
Each chapter may embed ONE OR TWO of these exact widget IDs inside a section's `interactiveWidgetId` field:
- `ch00`: `"widget-math-myth"` (Interactive "SLM için Ne Kadar Matematik Gerekir?" Role & Depth Explorer) & `"widget-gpu-planner"` (Interactive GPU & Budget Chooser: Colab Free vs Pro vs Modal vs Local Mac/PC)
- `ch01`: `"widget-arch-blocks"` (Clickable Modern SLM Pipeline Explorer — Token Journey & Classic vs SOTA diff) & `"widget-gqa-memory"` (Intuitive GQA Head-Sharing & KV Cache visual simulator without scary formulas)
- `ch02`: `"widget-bpe-playground"` (Live Interactive BPE & Turkish-vs-English Fertility Tokenization Playground — type Turkish/English text and watch tokenization & cost impact!)
- `ch03`: `"widget-scaling-budget"` (Interactive Pretrain vs CPT Decision & Token/Cost Estimator — plug in your dataset size & model size, get instant SOTA recommendation!)
- `ch04`: `"widget-lora-rank"` (Interactive LoRA Rank & QLoRA VRAM Savings Visual Slider — see trainable % and exact GPU fit for 0.6B / 1.7B / 3B / 7B models!)
- `ch05`: `"widget-dpo-judge"` (Interactive Preference Alignment Sandbox — pick Chosen vs Rejected coaching/enterprise outputs and see how DPO/GRPO shifts probabilities!)
- `ch06`: `"widget-raft-simulator"` (Interactive Closed-Book vs Naive RAG vs RAFT Comparison Simulator with Oracle + Distractor documents & Citation Check!)
- `ch07`: `"widget-inference-lab"` (Interactive KV Cache, Speculative Decoding & Quantization Speed/VRAM Calculator across T4, Laptop, and iPhone/Android!)
- `ch08`: `"widget-deploy-selector"` (Interactive "4 Ortamda Dağıtım" Decision Matrix & CLI Command Generator: vLLM / Modal / Ollama / llama.cpp / Mobile!)

## 5. Colab Notebook (`.ipynb`) Contract
- Stored in `/home/antigravity/enterprise-slm-academy/notebooks/` with exact filenames:
  - `01_modern_slm_architecture.ipynb`
  - `02_data_curation_bpe_tokenizer.ipynb`
  - `03_pretraining_125m_and_cpt.ipynb`
  - `04_sft_lora_qlora_unsloth.ipynb`
  - `05_alignment_dpo_rlaif_grpo.ipynb`
  - `06_hybrid_rag_raft_evals.ipynb`
  - `07_inference_kvcache_quantization.ipynb`
  - `08_deploy_vllm_gguf_edge.ipynb`
- Must be valid `nbformat: 4`, `nbformat_minor: 5` JSON with Colab metadata (`"colab": {"provenance": []}`, `"accelerator": "GPU"` where applicable).
- Must contain alternating Turkish Markdown explanation cells and clean, runnable Python code cells matching the chapter's `colabLab.cells`.
- Every Python cell MUST be syntactically valid Python (lines starting with `!` or `%` are allowed for Colab shell/magic commands; all other code must pass `ast.parse()`).
- Code MUST use modern 2025/2026 APIs (e.g., `trl` `SFTConfig` / `DPOConfig` / `GRPOConfig` instead of removed deprecated args; `dtype=torch.bfloat16` or `torch_dtype`, `processing_class=tokenizer`, safe CPU/GPU fallback where appropriate).
