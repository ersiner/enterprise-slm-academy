window.SLM_CHAPTERS = window.SLM_CHAPTERS || {};

window.SLM_CHAPTERS["ch00"] = {
  id: "ch00",
  number: 0,
  slug: "intro",
  title: "Introduction: The SLM Landscape, Math Reality & Tooling Stack",
  subtitle: "Neden dev bulut LLM'leri yerine kendi Small Language Model'inizi (SLM) eğitmelisiniz, bunun için gerçekten derin matematik gerekir mi ve Google Colab ile ilk adımı nasıl atarsınız?",
  duration: "20 min read + 5 min Colab",
  difficulty: "Beginner",
  tags: ["SLM", "Roadmap", "Practical Engineering", "Google Colab", "Modern Tooling"],
  prevChapterId: null,
  nextChapterId: "ch01",
  bridgeFromPrev: null,
  bridgeToNext: "Büyük resmi netleştirdik ve Colab GPU ortamımızı doğruladık. Python veya PyTorch tarafında kısa bir tazeleme yapmak isterseniz önce Appendix A (Essential Python) ve Appendix B (PyTorch Essentials) ek bölümlerine göz atabilirsiniz. Hazır hissettiğinizde bir sonraki bölümde bir SLM'nin iç yapısına ineceğiz: Tek bir token'ın modelin içine girip modern Transformer bloklarından nasıl geçtiğini korkutucu formüller olmadan, adım adım görsel bir akışla keşfedeceğiz.",
  objectives: [
    "Kurumsal senaryolarda 0.5B–3B arası Small Language Model'lerin (SLM) neden dev bulut LLM API'lerine göre stratejik avantaj sağladığını kavrayacaksınız.",
    "SLM eğitmek için \"Foundation Model araştırmacısı\" ile \"pratik SLM mühendisi\" arasındaki farkı netleştirip gerçekten ne kadar matematik gerektiğini göreceksiniz.",
    "8 aşamalı uçtan uca enterprise SLM pipeline yol haritasını, kullanacağımız open dataset'leri ve kendi şirket belgelerinizi ekleme stratejisini öğreneceksiniz.",
    "Ücretsiz Google Colab T4, Colab Pro, Modal ve yerel bilgisayar arasındaki farkları kıyaslayıp ilk gerçek SLM'nizi 5 dakikada çalıştıracaksınız."
  ],
  whyItMatters: {
    title: "Why This Matters in Practice",
    body: "Günümüzde şirketlerin çoğu artık her iş için pahalı ve veriyi dışarı gönderen dev bulut LLM API'lerine bağımlı kalmak istemiyor. Kendi verisiyle özelleştirilmiş, tek bir orta seviye GPU'da hatta offline bir laptop'ta çalışan bir SLM kurabilmek; dışa veri aktarımı riskini ortadan kaldırarak KVKK/GDPR uyum süreçlerini ciddi ölçüde kolaylaştırır ve operasyonel AI maliyetlerini %80'e varan oranlarda düşürür."
  },
  sections: [
    {
      id: "sec-1",
      title: "1. Why Small Language Models (SLMs)?",
      paragraphs: [
        "Şehir içinde 200 metre öteye tek bir dosya götürmek için 40 tonluk bir TIR kiralamazsınız; o rotayı avucunun içi gibi bilen çevik bir elektrikli kurye aracı kullanırsınız. Yapay zeka dünyasında 100 milyar+ parametreli dev bulut LLM'leri o 40 tonluk TIR gibidir: Her konuda genel kültürü vardır ama ağırdır, maliyetlidir ve verinizi şirket dışına çıkarır.",
        "<strong>Small Language Model'ler (SLM)</strong> ise genellikle <strong>135M ile 3B parametre</strong> arasında yer alan, belirli iş akışlarına (belge özetleme, müşteri talebi yönlendirme, kurumsal RAG, kod/SQL generation, sözleşme kontrolü) odaklanan çevik uzmanlardır. Güncel architecture ve data curation atılımları sayesinde <code>Qwen3-1.7B</code> gibi küçük bir model, birkaç yıl öncesinin 10 kat büyük modellerini pek çok görevde geride bırakabiliyor."
      ],
      bullets: [
        {
          label: "Veri Gizliliği (Zero Data Leakage):",
          text: "Müşteri sözleşmeleri, İK kayıtları, finansal tablolar ve destek talepleri şirket ağınızdan veya kendi VPC'nizden dışarı çıkmaz; bu da dışa veri aktarımı riskini ortadan kaldırarak KVKK/GDPR uyum süreçlerini ciddi ölçüde kolaylaştırır."
        },
        {
          label: "Öngörülebilir ve Düşük Maliyet:",
          text: "Token başına ödenen bulut API faturaları kullanım arttıkça katlanır. Tek bir orta seviye GPU üzerinde barındırılan 1.7B'lik bir SLM, ayda milyonlarca isteği sabit ve çok düşük bir maliyetle karşılar."
        },
        {
          label: "Milisaniyelik Latency (Ultra-Low Latency):",
          text: "Küçük modeller çok daha az hesaplama yaptığı için ilk token'ı (TTFT — Time to First Token) milisaniyeler içinde döner; canlı çağrı merkezi asistanları ve anlık sınıflandırma sistemleri için idealdir."
        },
        {
          label: "Offline ve Edge Özgürlüğü:",
          text: "4-bit quantization sonrası 1 GB'ın altına inen bir SLM, internet bağlantısı olmadan çalışanların laptop'ında (Ollama / llama.cpp) veya mobil cihazlarda güvenle çalışabilir."
        }
      ],
      comparisonTable: {
        headers: ["Criterion", "Frontier Cloud LLM API", "Small Language Model (0.5B – 3B)"],
        rows: [
          ["Veri Gizliliği", "Veri üçüncü parti sunuculara gider", "%100 şirket içi (On-Prem / VPC / Offline)"],
          ["10M İstek Maliyeti", "Değişken, yüksek token faturası", "Sabit, genellikle 5× – 15× daha düşük"],
          ["Yanıt Hızı (Latency)", "Ağ gecikmesi + yoğunluk dalgalanması", "Milisaniyeler içinde kararlı ve hızlı"],
          ["Kurumsal Özelleştirme", "Sadece prompt veya kısıtlı fine-tuning", "Tokenizer'dan ağırlıklara kadar tam kontrol"],
          ["Offline Çalışma", "Mümkün değil", "Laptop ve akıllı telefonda sorunsuz"]
        ]
      },
      callout: {
        type: "intuition",
        title: "Golden Rule: General World Knowledge vs. Domain Specialization",
        text: "Bir SLM'nin Antik Roma tarihini ezbere bilmesine gerek yoktur. Şirketinizin ürün kataloğunu, iade politikalarını ve Türkçe kurumsal üslubunu hatasız bilmesi ve emin olmadığında uydurmaması yeterlidir."
      },
      interactiveWidgetId: null
    },
    {
      id: "sec-2",
      title: "2. Honest Answer: Do You Really Need Advanced Math to Train SLMs?",
      paragraphs: [
        "Birçok yazılım mühendisi, veri analisti ve ürün geliştirici yapay zeka dünyasına girmekten sırf üniversite yıllarındaki karmaşık matris türevleri ve çok değişkenli kalkülüs korkusu yüzünden çekinir. Size en başından tamamen dürüst bir cevap verelim: <strong>Pratikte enterprise SLM eğitmek, fine-tuning yapmak ve production'a almak için ileri matematik bilmeniz GEREKMİYOR!</strong>",
        "Burada iki farklı rolü birbirinden net biçimde ayırmak gerekir. Yeni bir attention mekanizması veya optimizasyon teorisi icat eden <em>Foundation Model araştırmacısı</em> ileri matematik kullanır. Ancak günümüzün olgun açık kaynak araçlarıyla (<code>PyTorch</code>, <code>Hugging Face TRL</code>, <code>Unsloth</code>, <code>vLLM</code>, <code>llama.cpp</code>) çalışan <em>Pratik SLM Mühendisi</em> için türev hesaplamak yerine <strong>sağlam mühendislik kavrayışı, doğru deney tasarımı ve dört işlem seviyesinde bellek/maliyet hesabı</strong> çok daha değerlidir.",
        "Aynı şey Python ve PyTorch pratiği için de geçerlidir: Kod bloklarını okurken veya kendi deneyinizi kurarken temel Python kalıplarını ya da tensor/<code>nn.Module</code> yapısını hızlıca tazelemek isterseniz, istediğiniz an yan menüden <strong>Appendix A (Essential Python)</strong> ve <strong>Appendix B (PyTorch Essentials)</strong> ek bölümlerine göz atabilirsiniz."
      ],
      bullets: [
        {
          label: "Bellek ve Maliyet Çarpımı (Dört İşlem):",
          text: "1 milyar parametreli bir modelin 16-bit precision'da yaklaşık <code>1B × 2 byte = 2 GB</code>, 4-bit'te ise yaklaşık <code>0.5 GB</code> bellek kapladığını bilmek hangi GPU'yu seçeceğinizi anında belirler."
        },
        {
          label: "Loss Curve ve Hata Grafiği Okuma:",
          text: "Train loss düşerken validation loss yükseliyorsa modelin veriyi ezberlediğini (overfitting) görmek için kalkülüs değil, tıpkı bir otomobil gösterge panelini okur gibi pratik bir okuma refleksi gerekir."
        },
        {
          label: "Olasılık ve Temperature Mantığı:",
          text: "Modelin sıradaki token'ı seçerken olasılık dağılımından sampling yaptığını ve <code>temperature = 0</code> ayarının kurumsal RAG'da neden daha tutarlı yanıt verdiğini kavramak yeterlidir."
        },
        {
          label: "Doğru Hyperparameter Kararlarını Vermek:",
          text: "LoRA rank'ini ne zaman 16 yerine 32 yapacağınızı, learning rate'i (LR) neden düşüreceğinizi veya Türkçe metinlerde tokenizer'ın neden kritik olduğunu bilmek pratik ustalığın özüdür."
        }
      ],
      callout: {
        type: "tip",
        title: "Our Pedagogy Promise",
        text: "Kurs boyunca tek bir korkutucu formül duvarıyla bile karşılaşmayacaksınız. Her kavramı günlük hayat analojileri, küçük somut sayılar, interaktif simülatörler ve doğrudan Google Colab'de çalışan gerçek Python kodlarıyla öğreneceksiniz."
      },
      interactiveWidgetId: "widget-math-myth"
    },
    {
      id: "sec-3",
      title: "3. End-to-End 8-Stage SLM Engineering Roadmap",
      paragraphs: [
        "Çoğu eğitim ya yalnızca teoride kalır ya da tek bir fine-tuning script'i gösterip sizi ortada bırakır. Bu akademide ise tüm bölümler birbirine <strong>tek bir kesintisiz pipeline</strong> ile bağlıdır: Bir bölümde ürettiğiniz dosya veya model checkpoint'i, doğrudan bir sonraki bölümün girdisi olur.",
        "Yolculuğun sonunda ham metinden başlayıp önce kendi küçük base modelini, ardından talimat dinleyen, kurumsal ilkelere align edilmiş, belgelerden kaynak gösteren ve hem bulutta hem offline cihazda çalışan uçtan uca bir sistemin her dişlisine hakim olacaksınız."
      ],
      bullets: [
        {
          label: "Bölüm 1 — Transformer Internals ve Modern SLM Architecture:",
          text: "RMSNorm, RoPE, GQA, QK-Norm ve SwiGLU ile modern <code>ModernSLM</code> iskeletini kurup gerçek <code>SmolLM2-135M</code> ve <code>Qwen3-0.6B</code> modellerinin röntgenini çekeceğiz."
        },
        {
          label: "Bölüm 2 — Data Curation & Türkçe BPE Tokenizer:",
          text: "Ham veriyi temizleyecek, KVKK için PII masking/redaction ve MinHash deduplication yapacak ve Türkçe dostu özel <code>slm_bpe_tokenizer.json</code> dosyamızı eğiteceğiz."
        },
        {
          label: "Bölüm 3 — From-Scratch Pretraining (125M) & CPT:",
          text: "Temiz veri ve tokenizer ile sıfırdan küçük bir base model eğitecek, ayrıca hazır bir open-weight modeli alan verisiyle güçlendirerek (continued pretraining - CPT) <code>my-slm-base</code> checkpoint'ini oluşturacağız."
        },
        {
          label: "Bölüm 4 — SFT, LoRA, QLoRA & Unsloth:",
          text: "Base modeli soru-cevap ve kurumsal talimatları anlayan bir asistana (<code>my-slm-sft</code>) dönüştüreceğiz."
        },
        {
          label: "Bölüm 5 — Preference Alignment (DPO, SimPO, GRPO):",
          text: "İyi ve kötü cevap çiftleriyle modelin üslubunu, dürüstlüğünü ve adım adım reasoning becerisini align ederek <code>my-slm-aligned</code> sürümüne geçeceğiz."
        },
        {
          label: "Bölüm 6 — Grounding (Hybrid RAG, RAFT & Evals):",
          text: "Modeli şirket belgelerine bağlayacak, kaynak göstermeyi öğretecek ve otomatik eval testleriyle <code>my-slm-raft</code> kalitesini ölçeceğiz."
        },
        {
          label: "Bölüm 7 & 8 — Inference Engineering, Quantization ve 4 Ortamda Deployment:",
          text: "KV Cache, speculative decoding ve GGUF/AWQ quantization ile modeli hızlandırıp 4 farklı hedefe deploy edeceğiz: <strong>vLLM (On-Prem/VPC)</strong>, <strong>Modal (Serverless Bulut)</strong>, <strong>Ollama / llama.cpp (Laptop)</strong> ve <strong>Offline Mobil</strong>."
        }
      ],
      callout: {
        type: "tooling",
        title: "Modern Production Tooling Stack",
        text: "Kurs boyunca endüstride aktif kullanılan modern kütüphanelerle çalışacağız: PyTorch (SDPA), Hugging Face (datasets, tokenizers, transformers, TRL, PEFT), Unsloth, datasketch, vLLM, llama.cpp, Ollama ve Modal."
      },
      visualId: "vis-ch00-pipeline-blueprint",
      interactiveWidgetId: null
    },
    {
      id: "sec-4",
      title: "4. Open Datasets vs. Your Own Company Documents",
      paragraphs: [
        "Kurumsal yapay zeka öğrenirken en sık yaşanan tıkanıklık şudur: 'Örnek kodu çalıştırmak istiyorum ama elimde hemen kullanabileceğim temiz bir dataset yok.' Bu engeli tamamen kaldırmak için her laboratuvarda Hugging Face üzerinde <strong>gerçek, doğrulanmış ve ücretsiz open dataset'ler</strong> kullanıyoruz.",
        "Örneğin Türkçe akış için <code>wikimedia/wikipedia</code> (<code>20231101.tr</code>) ve <code>HuggingFaceFW/fineweb-2</code> (<code>tur_Latn</code>), hızlı from-scratch pretraining testleri için <code>roneneldan/TinyStories</code>, Türkçe SFT eğitimi için <code>merve/turkish_instructions</code> ve <code>HuggingFaceTB/smol-smoltalk</code>, preference alignment için <code>trl-lib/ultrafeedback_binarized</code> ve RAG için <code>rag-datasets/rag-mini-wikipedia</code> hazır gelecek.",
        "Bununla birlikte, open dataset'lerle akışı öğrendiğiniz an <strong>sadece 3 satır değiştirerek kendi şirket PDF'lerinizi, Word/Markdown belgelerinizi veya müşteri destek kayıtlarınızı</strong> sisteme takabileceksiniz. Her ilgili bölümde bunun için hazır 'Şirket Verisi Plug-in' tarifini veriyoruz."
      ],
      codeSnippet: {
        title: "Switching from an Open Dataset to Your Own Files (Preview)",
        language: "python",
        code: "from datasets import load_dataset\n\n# 1) Lab'da tek satırla doğrulanmış açık Türkçe dataset (streaming = 0 disk maliyeti):\nds_open = load_dataset(\"wikimedia/wikipedia\", \"20231101.tr\", split=\"train\", streaming=True)\n\n# 2) Kendi şirket belgeleriniz hazır olduğunda sadece kaynağı değiştirmeniz yeterli:\n# ds_company = load_dataset(\"json\", data_files=\"sirket_belgeleri_temiz.jsonl\", split=\"train\")"
      },
      callout: {
        type: "tip",
        title: "Our Reference Open-Weight SLM Models",
        text: "Laboratuvarlarda açık lisanslı ve kolay erişilebilen güncel referans modelleri kullanacağız: <code>HuggingFaceTB/SmolLM2-135M</code>, <code>Qwen/Qwen2.5-0.5B-Instruct</code>, <code>Qwen/Qwen3-0.6B</code> ve <code>Qwen/Qwen3-1.7B</code>. Hiçbiri için ücretli API key gerekmez."
      },
      interactiveWidgetId: null
    },
    {
      id: "sec-5",
      title: "5. Hardware & GPU Guide: From Free Colab to Cloud & Local Devices",
      paragraphs: [
        "SLM eğitmek için pahalı sunucu çiftliklerine veya kendi bilgisayarınızda dev bir ekran kartına ihtiyacınız yok. Bu kurstaki <strong>tüm laboratuvarlar ücretsiz Google Colab T4 GPU (16 GB VRAM)</strong> üzerinde rahatça çalışacak şekilde tasarlandı.",
        "Projeniz büyüdüğünde veya milyonlarca token üzerinde daha hızlı eğitim yapmak istediğinizde ise bütçenize en uygun basamağa kolayca geçebilirsiniz. Aşağıdaki karşılaştırma tablosu ve interaktif GPU planlayıcı, her aşama için en akıllı donanım tercihini saniyeler içinde seçmenize yardımcı olur."
      ],
      comparisonTable: {
        headers: ["Environment", "GPU & VRAM", "Cost", "BF16 Support", "Best Use Case"],
        rows: [
          ["Google Colab Free", "NVIDIA T4 (16 GB)", "Ücretsiz", "Hayır (FP16 kullanır)", "Tüm kurs lab'ları, 0.6B–1.7B QLoRA, RAG, GGUF"],
          ["Google Colab Pro", "L4 (24 GB) / A100 (40 GB)", "~$10/ay", "Evet (Hızlı + FlashAttn)", "Uzun SFT/DPO koşuları, 3B–7B QLoRA, CPT"],
          ["Modal (Serverless)", "L4 / A10G / A100 / H100", "Saniye başı (~$0.15/deney)", "Evet", "Otomatik eğitim işleri ve ölçeklenen vLLM serving"],
          ["Yerel Mac / PC", "Apple M1–M4 / RTX GPU", "Mevcut cihazınız", "Cihaza bağlı", "Ollama & llama.cpp ile offline test ve kullanım"]
        ]
      },
      callout: {
        type: "warning",
        title: "Critical Practical Tip for T4 GPUs",
        text: "Ücretsiz Colab'deki NVIDIA T4 kartı güvenilirdir ancak yeni nesil <code>bfloat16</code> (BF16) formatını donanımsal olarak hızlandırmaz. Bu yüzden tüm lab kodlarımız çalışma ortamını otomatik kontrol edip L4/A100'de <code>bfloat16</code>, T4'te ise <code>float16</code> seçecek şekilde güvenli yazılmıştır."
      },
      interactiveWidgetId: "widget-gpu-planner"
    }
  ],
  colabLab: {
    title: "Colab 5-Minute Smoke Test",
    summary: "Tarayıcınızdan ücretsiz bir NVIDIA T4 GPU açın, PyTorch ve Hugging Face kurulumunu doğrulayın ve ilk gerçek SLM'nizi (Qwen3-0.6B veya SmolLM2-135M-Instruct) birkaç saniyede indirip Türkçe bir kurumsal soruya yanıt alın.",
    notebookFile: null,
    gpuRecommendation: "Free Google Colab T4 (16 GB VRAM) — ~3 min",
    estimatedCost: "$0 (Colab Free)",
    datasetsUsed: [
      {
        name: "Qwen/Qwen3-0.6B",
        url: "https://huggingface.co/Qwen/Qwen3-0.6B",
        role: "İlk modern Türkçe-uyumlu SLM smoke test"
      },
      {
        name: "HuggingFaceTB/SmolLM2-135M-Instruct",
        url: "https://huggingface.co/HuggingFaceTB/SmolLM2-135M-Instruct",
        role: "Ultra hafif 135M chat-ready alternatif referans SLM"
      }
    ],
    setupSteps: [
      "Tarayıcınızda colab.research.google.com adresine gidin ve 'New Notebook' (Yeni Not Defteri) oluşturun.",
      "Üst menüden Runtime → Change runtime type (Çalışma zamanı → Çalışma zamanı türünü değiştir) yolunu izleyip T4 GPU seçin ve kaydedin.",
      "Aşağıdaki 2 kısa hücreyi sırayla kopyalayıp çalıştırın (Shift + Enter)."
    ],
    cells: [
      {
        id: "cell-1",
        title: "Step 1: Install Up-to-Date Libraries & Verify GPU Capabilities",
        explanation: "Qwen3 gibi yeni nesil SLM'ler için transformers>=4.51.0 sürümünü kurar, aktif GPU adını, VRAM kapasitesini ve bu GPU için en sağlıklı dtype'ı (bfloat16 vs float16) ekrana yazar.",
        code: "!pip install -q \"transformers>=4.51.0\" accelerate\n\nimport torch\nimport transformers\n\nhas_gpu = torch.cuda.is_available()\nprint(f\"PyTorch: {torch.__version__} | Transformers: {transformers.__version__}\")\n\nif has_gpu:\n    gpu_name = torch.cuda.get_device_name(0)\n    vram_gb = torch.cuda.get_device_properties(0).total_memory / (1024 ** 3)\n    bf16_ok = torch.cuda.is_available() and (torch.cuda.get_device_capability()[0] >= 8)\n    best_dtype = torch.bfloat16 if bf16_ok else torch.float16\n    print(f\"Aktif GPU: {gpu_name} ({vram_gb:.1f} GB VRAM)\")\n    print(f\"Doğal BF16 Desteği (Ampere+): {bf16_ok} -> Önerilen dtype: {best_dtype}\")\nelse:\n    best_dtype = torch.float32\n    print(\"Uyarı: GPU aktif değil, CPU modundasınız (Runtime -> T4 GPU seçebilirsiniz).\")"
      },
      {
        id: "cell-2",
        title: "Step 2: Load & Chat with Your First Real SLM (Qwen3-0.6B)",
        explanation: "Open-weight Qwen/Qwen3-0.6B modelini (isterseniz HuggingFaceTB/SmolLM2-135M-Instruct ile de deneyebilirsiniz) yükler, parametre sayısını ve yaklaşık bellek boyutunu hesaplar, ardından Türkçe bir kurumsal soruya kısa yanıt üretir.",
        code: "import torch\nfrom transformers import AutoModelForCausalLM, AutoTokenizer\n\nMODEL_ID = \"Qwen/Qwen3-0.6B\"  # Ultra hafif test için: \"HuggingFaceTB/SmolLM2-135M-Instruct\"\nbf16_ok = torch.cuda.is_available() and (torch.cuda.get_device_capability()[0] >= 8)\ndtype = torch.bfloat16 if bf16_ok else (\n    torch.float16 if torch.cuda.is_available() else torch.float32\n)\n\ntokenizer = AutoTokenizer.from_pretrained(MODEL_ID)\nmodel = AutoModelForCausalLM.from_pretrained(\n    MODEL_ID,\n    torch_dtype=dtype,\n    device_map=\"auto\",\n)\n\ntotal_params = sum(p.numel() for p in model.parameters())\nmem_mb = sum(p.numel() * p.element_size() for p in model.parameters()) / (1024 ** 2)\nprint(f\"Model: {MODEL_ID}\")\nprint(f\"Toplam Parametre: {total_params / 1e6:.1f}M | Yaklaşık Ağırlık Belleği: {mem_mb:.0f} MB\")\n\nmessages = [\n    {\"role\": \"system\", \"content\": \"Kısa, net ve profesyonel Türkçe yanıt veren kurumsal bir asistansın.\"},\n    {\"role\": \"user\", \"content\": \"Small Language Model'lerin (SLM) şirketler için en önemli 2 avantajı nedir?\"}\n]\nif getattr(tokenizer, \"chat_template\", None):\n    try:\n        text = tokenizer.apply_chat_template(\n            messages,\n            tokenize=False,\n            add_generation_prompt=True,\n            enable_thinking=False,\n        )\n    except TypeError:\n        text = tokenizer.apply_chat_template(\n            messages,\n            tokenize=False,\n            add_generation_prompt=True,\n        )\nelse:\n    text = f\"Sistem: {messages[0]['content']}\\nKullanıcı: {messages[1]['content']}\\nAsistan:\"\n\ninputs = tokenizer(text, return_tensors=\"pt\").to(model.device)\n\nwith torch.no_grad():\n    out_ids = model.generate(**inputs, max_new_tokens=90, do_sample=False)\n\nreply = tokenizer.decode(out_ids[0][inputs[\"input_ids\"].shape[1]:], skip_special_tokens=True)\nprint(\"\\n--- Model Yanıtı ---\")\nprint(reply.strip())"
      }
    ],
    checklist: [
      { id: "lab-1", text: "Google Colab'de T4 GPU çalışma zamanını başarıyla açtım" },
      { id: "lab-2", text: "GPU adını, VRAM boyutunu ve önerilen dtype çıktısını gördüm" },
      { id: "lab-3", text: "İlk open-weight SLM modelimi yükleyip Türkçe yanıt aldım" }
    ]
  },
  exercises: [
    {
      id: "ex-1",
      type: "mcq",
      difficulty: "Core",
      question: "Pratikte bir şirkete özel SLM eğitmek ve production'a almak isteyen bir mühendisin günlük iş akışında en çok hangisine ihtiyacı vardır?",
      hint: "Foundation Model araştırmacısı ile pratik SLM mühendisi arasındaki ayrımı düşünün.",
      options: [
        "Her katmanın kısmi türevlerini ve backpropagation gradient formüllerini elle türetebilmeye",
        "Sağlam mühendislik kavrayışı ve pratik çalışma mantığına, basit bellek/maliyet çarpımlarına, loss curve yorumlamaya ve modern tooling'i (TRL, Unsloth, vLLM) yönetmeye",
        "Tüm eğitim ve inference operasyonları için özel CUDA kernel'larını sıfırdan C++ ile yazabilmeye",
        "Fine-tuning yapmadan önce mutlaka çok düğümlü (multi-node) bir dağıtık eğitim kümesi kurmaya"
      ],
      correctIndex: 1,
      explanation: "Pratik SLM mühendisliğinde türevleri PyTorch otomatik hesaplar. Sizi başarılı kılan şey; bellek ve token bütçesini dört işlemle kestirebilmek, loss curve'leri okuyabilmek ve modern tooling zincirini doğru veriyle birleştirebilmektir."
    },
    {
      id: "ex-2",
      type: "mcq",
      difficulty: "Scenario",
      question: "Bir finans şirketi günde 80.000 adet hassas müşteri talep formunu KVKK gereği şirket ağından dışarı çıkarmadan özetlemek ve 12 kategoriye ayırmak istiyor. En mantıklı mimari yaklaşım hangisidir?",
      hint: "Veri gizliliği, sabit maliyet ve görevin dar kapsamını birlikte değerlendirin.",
      options: [
        "Tüm belgeleri genel bir bulut LLM API'sine göndermek",
        "Sıfırdan 70 milyar parametreli yeni bir dev LLM eğitmek",
        "0.6B–1.7B aralığında open-weight bir SLM'yi şirket verisiyle özelleştirip kendi sunucularında (VPC/On-Prem) barındırmak",
        "Sadece kural tabanlı if-else keyword filtresi kullanmak"
      ],
      correctIndex: 2,
      explanation: "Sınıflandırma ve özetleme gibi iyi tanımlanmış kurumsal görevlerde 0.6B–1.7B aralığında özelleştirilmiş bir SLM yüksek doğruluk sunar, veriyi %100 şirket içinde tutar ve günde 80.000 isteği tek bir GPU'da çok düşük maliyetle işler."
    },
    {
      id: "ex-3",
      type: "mcq",
      difficulty: "Debugging",
      question: "Ücretsiz Google Colab T4 GPU üzerinde bir eğitim script'i çalıştırırken bfloat16 (BF16) zorlandığı için hata veya ciddi yavaşlama aldınız. Bunun sebebi ve en temiz çözümü nedir?",
      hint: "T4 GPU'nun donanım neslini ve lab kodlarımızdaki otomatik kontrol desenini hatırlayın.",
      options: [
        "T4'ün 16 GB VRAM kapasitesi bfloat16 tensor'larını saklamak için yetersizdir; minimum 24 GB VRAM gerekir",
        "NVIDIA T4 donanımsal BF16 hızlandırmasını desteklemez; torch.cuda.get_device_capability()[0] >= 8 (veya is_bf16_supported(including_emulation=False)) kontrolü ile T4'te otomatik olarak float16 (FP16) seçilmelidir",
        "T4 GPU'da mixed-precision kapalı bırakılıp tüm eğitim yalnızca float32 (FP32) ile çalıştırılmalıdır",
        "Sorun transformers kütüphanesinin güncel olmasından kaynaklanır; eski bir sürüme dönüp bfloat16 zorlanmalıdır"
      ],
      correctIndex: 1,
      explanation: "Colab Free'deki T4 (Turing mimarisi, compute capability 7.5) donanımsal bfloat16 hızlandırmasına sahip değildir; doğal BF16 için Ampere ve sonrası (L4, A100, H100 — compute capability >= 8) gerekir. PyTorch'ta düz is_bf16_supported() emülasyon nedeniyle T4'te True dönebildiğinden, torch.cuda.get_device_capability()[0] >= 8 (veya is_bf16_supported(including_emulation=False)) kontrolüyle T4'te float16 seçmek tüm uyumluluk ve hız sorunlarını çözer."
    }
  ],
  keyTakeaways: [
    "Enterprise SLM'ler (135M–3B); veri gizliliği, öngörülebilir düşük maliyet, milisaniyelik latency ve offline çalışma avantajlarıyla modern kurumsal ekipler için en akılcı production tercihidir.",
    "Pratik SLM mühendisliği ağır kalkülüs değil; sağlam mühendislik kavrayışı, basit bellek/maliyet çarpımı, temiz veri refleksi ve modern tooling ustalığı gerektirir.",
    "Bu kurstaki 8 bölüm tek bir kesintisiz pipeline'dır: Doğrulanmış open dataset'lerle hızla pratik yapıp aynı tarife kendi şirket belgelerinizi kolayca takabilirsiniz.",
    "Ücretsiz Google Colab T4 GPU (16 GB VRAM) neredeyse tüm laboratuvarlar için yeterlidir; T4'te BF16 yerine FP16 seçmek kritik pratik kuraldır."
  ]
};
