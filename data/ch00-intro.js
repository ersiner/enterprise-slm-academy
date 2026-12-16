window.SLM_CHAPTERS = window.SLM_CHAPTERS || {};

window.SLM_CHAPTERS["ch00"] = {
  id: "ch00",
  number: 0,
  slug: "intro",
  title: "Kurumsal SLM Dünyası, Matematik Miti ve Araç Setimiz",
  subtitle: "Neden devasa bulut modelleri yerine kendi Küçük Dil Modelinizi (SLM) eğitmelisiniz, bunun için gerçekten derin matematik gerekir mi ve Google Colab ile ilk adımı nasıl atarsınız?",
  duration: "20 dk okuma + 5 dk Colab Testi",
  difficulty: "Başlangıç",
  tags: ["Enterprise SLM", "Yol Haritası", "Matematik Sezgisi", "Google Colab", "2026 Araç Seti"],
  prevChapterId: null,
  nextChapterId: "ch01",
  bridgeFromPrev: null,
  bridgeToNext: "Büyük resmi netleştirdik ve Colab GPU ortamımızı test ettik. Bir sonraki bölümde bir SLM'nin kaputunu açacağız: Tek bir kelimenin modelin içine girip modern 2026 Transformer bloklarından nasıl geçtiğini sıfır korkutucu formülle, tamamen görsel sezgiyle keşfedeceğiz.",
  objectives: [
    "Kurumsal senaryolarda 0.5B–3B arası Küçük Dil Modellerinin (SLM) neden dev API modellerine göre stratejik avantaj sağladığını kavrayacaksınız.",
    "SLM eğitmek için 'temel araştırmacı' ile 'pratik SLM mühendisi' arasındaki farkı netleştirip gerçekten ne kadar matematik gerektiğini göreceksiniz.",
    "8 aşamalı uçtan uca üretim yol haritasını, kullanacağımız açık veri setlerini ve kendi şirket belgelerinizi ekleme stratejisini öğreneceksiniz.",
    "Ücretsiz Google Colab T4, Colab Pro, Modal ve yerel bilgisayar arasındaki farkları kıyaslayıp ilk gerçek SLM'nizi 5 dakikada çalıştıracaksınız."
  ],
  whyItMatters: {
    title: "Pratikte Ne İşe Yarar?",
    body: "2026'da şirketlerin çoğu artık her iş için pahalı ve veriyi dışarı gönderen dev bulut API'lerine bağımlı kalmak istemiyor. Kendi verisiyle özelleştirilmiş, tek bir orta seviye GPU'da hatta çevrimdışı bir dizüstünde çalışan bir SLM kurabilmek; hem KVKK/GDPR gizliliğini garanti altına alır hem de operasyonel yapay zeka maliyetlerini %80'e varan oranlarda düşürür."
  },
  sections: [
    {
      id: "sec-1",
      title: "1. Neden 2026'da Kurumsal SLM (Small Language Model)?",
      paragraphs: [
        "Şehir içinde 200 metre öteye tek bir dosya götürmek için 40 tonluk bir TIR kiralamazsınız; o rotayı avucunun içi gibi bilen çevik bir elektrikli kurye aracı kullanırsınız. Yapay zeka dünyasında 100 milyar+ parametreli dev bulut modelleri o 40 tonluk TIR gibidir: Her konuda genel kültürü vardır ama ağırdır, maliyetlidir ve verinizi şirket dışına çıkarır.",
        "<strong>Küçük Dil Modelleri (SLM)</strong> ise genellikle <strong>135M ile 3B parametre</strong> arasında yer alan, belirli iş akışlarına (belge özetleme, müşteri talebi yönlendirme, kurumsal RAG, kod/SQL üretimi, sözleşme kontrolü) odaklanan çevik uzmanlardır. 2025–2026 dönemindeki mimari ve veri kürasyonu atılımları sayesinde <code>Qwen3-1.7B</code> gibi küçük bir model, birkaç yıl öncesinin 10 kat büyük modellerini pek çok görevde geride bırakabiliyor."
      ],
      bullets: [
        {
          label: "Veri Gizliliği (Zero Data Leakage):",
          text: "Müşteri sözleşmeleri, İK kayıtları, finansal tablolar ve destek talepleri şirket ağınızdan veya kendi VPC'nizden asla dışarı çıkmaz; KVKK ve GDPR uyumluluğu doğal olarak sağlanır."
        },
        {
          label: "Öngörülebilir ve Düşük Maliyet:",
          text: "Token başına ödenen bulut API faturaları kullanım arttıkça katlanır. Tek bir orta seviye GPU üzerinde barındırılan 1.7B'lik bir SLM, ayda milyonlarca isteği sabit ve çok düşük bir maliyetle karşılar."
        },
        {
          label: "Milisaniyelik Gecikme (Ultra-Low Latency):",
          text: "Küçük modeller çok daha az hesaplama yaptığı için ilk yanıtı (TTFT) göz açıp kapayıncaya kadar üretir; canlı çağrı merkezi asistanları ve anlık sınıflandırma sistemleri için idealdir."
        },
        {
          label: "Çevrimdışı ve Uç Cihaz (Edge) Özgürlüğü:",
          text: "4-bit kuantizasyon sonrası 1 GB'ın altına inen bir SLM, internet bağlantısı olmadan çalışanların dizüstü bilgisayarında (Ollama / llama.cpp) veya mobil cihazlarda güvenle çalışabilir."
        }
      ],
      comparisonTable: {
        headers: ["Kriter", "Dev Bulut LLM API", "Kurumsal SLM (0.5B – 3B)"],
        rows: [
          ["Veri Gizliliği", "Veri üçüncü parti sunuculara gider", "%100 şirket içi (On-Prem / VPC / Offline)"],
          ["10M İstek Maliyeti", "Değişken, yüksek token faturası", "Sabit, genellikle 5× – 15× daha düşük"],
          ["Yanıt Hızı (Gecikme)", "Ağ gecikmesi + yoğunluk dalgalanması", "Milisaniyeler içinde kararlı ve hızlı"],
          ["Kurumsal Özelleştirme", "Sadece prompt veya kısıtlı fine-tune", "Tokenizer'dan ağırlıklara kadar tam kontrol"],
          ["Çevrimdışı Çalışma", "Mümkün değil", "Laptop ve akıllı telefonda sorunsuz"]
        ]
      },
      callout: {
        type: "intuition",
        title: "Altın Kural: Genel Kültür vs. Kurumsal Uzmanlık",
        text: "Bir SLM'nin Antik Roma tarihini ezbere bilmesine gerek yoktur. Şirketinizin ürün kataloğunu, iade politikalarını ve Türkçe kurumsal üslubunu hatasız bilmesi ve emin olmadığında uydurmaması yeterlidir."
      },
      interactiveWidgetId: null
    },
    {
      id: "sec-2",
      title: "2. Dürüst Cevap: SLM Eğitmek İçin İleri Matematik Gerçekten Gerekli mi?",
      paragraphs: [
        "Birçok yazılım mühendisi, veri analisti ve ürün geliştirici yapay zeka dünyasına girmekten sırf üniversite yıllarındaki karmaşık matris türevleri ve çok değişkenli kalkülüs korkusu yüzünden çekinir. Size en başından tamamen dürüst bir cevap verelim: <strong>Pratikte kurumsal SLM eğitmek, ince ayar yapmak ve üretime almak için ileri matematik bilmeniz GEREKMİYOR!</strong>",
        "Burada iki farklı rolü birbirinden net biçimde ayırmak gerekir. Yeni bir dikkat mekanizması veya optimizasyon teorisi icat eden <em>Temel Model Araştırmacısı</em> ileri matematik kullanır. Ancak 2026'nın olgun açık kaynak araçlarıyla (<code>PyTorch</code>, <code>Hugging Face TRL</code>, <code>Unsloth</code>, <code>vLLM</code>, <code>llama.cpp</code>) çalışan <em>Pratik SLM Mühendisi</em> için türev hesaplamak yerine <strong>sağlam sezgi, doğru deney tasarımı ve dört işlem seviyesinde bellek/maliyet hesabı</strong> çok daha değerlidir."
      ],
      bullets: [
        {
          label: "Bellek ve Maliyet Çarpımı (Dört İşlem):",
          text: "1 milyar parametreli bir modelin 16-bit hassasiyette yaklaşık <code>1B × 2 byte = 2 GB</code>, 4-bit'te ise yaklaşık <code>0.5 GB</code> bellek kapladığını bilmek hangi GPU'yu seçeceğinizi anında belirler."
        },
        {
          label: "Grafik ve Hata Eğrisi Okuma:",
          text: "Eğitim kaybı (loss) düşerken doğrulama kaybı yükseliyorsa modelin veriyi ezberlediğini (overfitting) görmek için kalkülüs değil, tıpkı bir otomobil gösterge panelini okur gibi sezgi gerekir."
        },
        {
          label: "Olasılık ve Temperature Sezgisi:",
          text: "Modelin sıradaki kelimeyi seçerken olasılık dağılımından örnekleme yaptığını ve <code>temperature = 0</code> ayarının kurumsal RAG'da neden daha tutarlı yanıt verdiğini kavramak yeterlidir."
        },
        {
          label: "Doğru Kaldıraçları Seçmek:",
          text: "LoRA rank'ini ne zaman 16 yerine 32 yapacağınızı, öğrenme oranını (learning rate) neden düşüreceğinizi veya Türkçe metinlerde tokenizer'ın neden kritik olduğunu bilmek pratik ustalığın özüdür."
        }
      ],
      callout: {
        type: "tip",
        title: "Bu Akademinin Pedagoji Sözü",
        text: "Kurs boyunca tek bir korkutucu formül duvarıyla bile karşılaşmayacaksınız. Her kavramı günlük hayat analojileri, küçük somut sayılar, interaktif simülatörler ve doğrudan Google Colab'de çalışan gerçek Python kodlarıyla öğreneceksiniz."
      },
      interactiveWidgetId: "widget-math-myth"
    },
    {
      id: "sec-3",
      title: "3. Uçtan Uca 8 Aşamalı Kurumsal SLM Yol Haritamız",
      paragraphs: [
        "Çoğu eğitim ya yalnızca teoride kalır ya da tek bir ince ayar (fine-tuning) betiği gösterip sizi ortada bırakır. Bu akademide ise tüm bölümler birbirine <strong>tek bir kesintisiz üretim hattı (continuity spine)</strong> ile bağlıdır: Bir bölümde ürettiğiniz dosya veya model checkpoint'i, doğrudan bir sonraki bölümün girdisi olur.",
        "Yolculuğun sonunda ham metinden başlayıp önce kendi küçük temel modelini, ardından talimat dinleyen, kurumsal ilkelere hizalanmış, belgelerden kaynak gösteren ve hem bulutta hem çevrimdışı cihazda çalışan uçtan uca bir sistemin her dişlisine hakim olacaksınız."
      ],
      bullets: [
        {
          label: "Bölüm 1 — Modern SLM Mimarisi:",
          text: "RMSNorm, RoPE, GQA, QK-Norm ve SwiGLU ile 2026 SOTA <code>ModernSLM</code> iskeletini kurup gerçek <code>SmolLM2-135M</code> ve <code>Qwen3-0.6B</code> modellerinin röntgenini çekeceğiz."
        },
        {
          label: "Bölüm 2 — Veri Kürasyonu & Türkçe BPE Tokenizer:",
          text: "Ham veriyi temizleyecek, KVKK için PII maskeleme ve MinHash kopya temizliği yapacak ve Türkçe dostu özel <code>slm_bpe_tokenizer.json</code> dosyamızı eğiteceğiz."
        },
        {
          label: "Bölüm 3 — Sıfırdan 125M Pretraining & CPT:",
          text: "Temiz veri ve tokenizer ile sıfırdan küçük bir temel model eğitecek, ayrıca hazır bir açık modeli alan verisiyle güçlendirerek (Continued Pretraining) <code>my-slm-base</code> checkpoint'ini üreteceğiz."
        },
        {
          label: "Bölüm 4 — SFT, LoRA, QLoRA & Unsloth:",
          text: "Temel modeli soru-cevap ve kurumsal talimatları anlayan bir asistana (<code>my-slm-sft</code>) dönüştüreceğiz."
        },
        {
          label: "Bölüm 5 — Tercih Hizalama (DPO, SimPO, GRPO):",
          text: "İyi ve kötü cevap çiftleriyle modelin üslubunu, dürüstlüğünü ve adım adım akıl yürütmesini hizalayarak <code>my-slm-aligned</code> sürümüne geçeceğiz."
        },
        {
          label: "Bölüm 6 — Grounding (Hybrid RAG, RAFT & Evals):",
          text: "Modeli şirket belgelerine bağlayacak, kaynak göstermeyi öğretecek ve otomatik değerlendirme testleriyle <code>my-slm-raft</code> kalitesini ölçeceğiz."
        },
        {
          label: "Bölüm 7 & 8 — Inference, Kuantizasyon ve 4 Ortamda Dağıtım:",
          text: "KV Cache, Speculative Decoding ve GGUF/AWQ kuantizasyonu ile modeli hızlandırıp <strong>vLLM/Modal bulut</strong>, <strong>Ollama/llama.cpp laptop</strong> ve <strong>çevrimdışı mobil</strong> hedeflerine göndereceğiz."
        }
      ],
      callout: {
        type: "tooling",
        title: "2026'nın Gerçek Üretim Araç Seti",
        text: "Kurs boyunca endüstride aktif kullanılan modern kütüphanelerle çalışacağız: PyTorch (SDPA), Hugging Face (datasets, tokenizers, transformers, TRL, PEFT), Unsloth, datasketch, vLLM, llama.cpp, Ollama ve Modal."
      },
      interactiveWidgetId: null
    },
    {
      id: "sec-4",
      title: "4. Açık Veri Setleri mi, Kendi Şirket Belgeleriniz mi?",
      paragraphs: [
        "Kurumsal yapay zeka öğrenirken en sık yaşanan tıkanıklık şudur: 'Örnek kodu çalıştırmak istiyorum ama elimde hemen kullanabileceğim temiz bir veri seti yok.' Bu engeli tamamen kaldırmak için her laboratuvarda Hugging Face üzerinde <strong>gerçek, doğrulanmış ve ücretsiz açık veri setleri</strong> kullanıyoruz.",
        "Örneğin Türkçe akış için <code>wikimedia/wikipedia</code> (<code>20231101.tr</code>) ve <code>HuggingFaceFW/fineweb-2</code> (<code>tur_Latn</code>), hızlı sıfırdan eğitim testleri için <code>roneneldan/TinyStories</code>, Türkçe asistan eğitimi için <code>merve/turkish_instructions</code> ve <code>HuggingFaceTB/smol-smoltalk</code>, hizalama için <code>trl-lib/ultrafeedback_binarized</code> ve RAG için <code>rag-datasets/rag-mini-wikipedia</code> hazır gelecek.",
        "Bununla birlikte, açık veri setleriyle akışı öğrendiğiniz an <strong>sadece 3 satır değiştirerek kendi şirket PDF'lerinizi, Word/Markdown belgelerinizi veya müşteri destek kayıtlarınızı</strong> sisteme takabileceksiniz. Her ilgili bölümde bunun için hazır 'Şirket Verisi Plug-in' tarifini veriyoruz."
      ],
      codeSnippet: {
        title: "Açık Veri Setinden Kendi Şirket Dosyanıza Geçiş (Önizleme)",
        language: "python",
        code: "from datasets import load_dataset\n\n# 1) Lab'da tek satırla doğrulanmış açık Türkçe veri seti (streaming = 0 disk maliyeti):\nds_open = load_dataset(\"wikimedia/wikipedia\", \"20231101.tr\", split=\"train\", streaming=True)\n\n# 2) Kendi şirket belgeleriniz hazır olduğunda sadece kaynağı değiştirmeniz yeterli:\n# ds_company = load_dataset(\"json\", data_files=\"sirket_belgeleri_temiz.jsonl\", split=\"train\")"
      },
      callout: {
        type: "tip",
        title: "Referans Açık Ağırlıklı SLM Modellerimiz",
        text: "Laboratuvarlarda açık lisanslı ve kolay erişilebilen 2026 referans modelleri kullanacağız: <code>HuggingFaceTB/SmolLM2-135M</code>, <code>Qwen/Qwen2.5-0.5B-Instruct</code>, <code>Qwen/Qwen3-0.6B</code> ve <code>Qwen/Qwen3-1.7B</code>. Hiçbiri için ücretli API anahtarı gerekmez."
      },
      interactiveWidgetId: null
    },
    {
      id: "sec-5",
      title: "5. Donanım ve GPU Rehberi: Ücretsiz Colab'den Bulut ve Yerel Cihaza",
      paragraphs: [
        "SLM eğitmek için pahalı sunucu çiftliklerine veya kendi bilgisayarınızda dev bir ekran kartına ihtiyacınız yok. Bu kurstaki <strong>tüm laboratuvarlar ücretsiz Google Colab T4 GPU (16 GB VRAM)</strong> üzerinde rahatça çalışacak şekilde tasarlandı.",
        "Projeniz büyüdüğünde veya milyonlarca token üzerinde daha hızlı eğitim yapmak istediğinizde ise bütçenize en uygun basamağa kolayca geçebilirsiniz. Aşağıdaki karşılaştırma tablosu ve interaktif GPU planlayıcı, her aşama için en akıllı donanım tercihini saniyeler içinde seçmenize yardımcı olur."
      ],
      comparisonTable: {
        headers: ["Ortam", "GPU & VRAM", "Maliyet", "BF16 Desteği", "En Uygun Kullanım"],
        rows: [
          ["Google Colab Free", "NVIDIA T4 (16 GB)", "Ücretsiz", "Hayır (FP16 kullanır)", "Tüm kurs lab'ları, 0.6B–1.7B QLoRA, RAG, GGUF"],
          ["Google Colab Pro", "L4 (24 GB) / A100 (40 GB)", "~$10/ay", "Evet (Hızlı + FlashAttn)", "Uzun SFT/DPO koşuları, 3B–7B QLoRA, CPT"],
          ["Modal (Serverless)", "L4 / A10G / A100 / H100", "Saniye başı (~$0.15/deney)", "Evet", "Otomatik eğitim işleri ve ölçeklenen vLLM sunumu"],
          ["Yerel Mac / PC", "Apple M1–M4 / RTX GPU", "Mevcut cihazınız", "Cihaza bağlı", "Ollama & llama.cpp ile çevrimdışı test ve kullanım"]
        ]
      },
      callout: {
        type: "warning",
        title: "T4 GPU İçin Kritik 2026 Pratik İpucu",
        text: "Ücretsiz Colab'deki NVIDIA T4 kartı güvenilirdir ancak yeni nesil <code>bfloat16</code> (BF16) formatını donanımsal olarak hızlandırmaz. Bu yüzden tüm lab kodlarımız çalışma ortamını otomatik kontrol edip L4/A100'de <code>bfloat16</code>, T4'te ise <code>float16</code> seçecek şekilde güvenli yazılmıştır."
      },
      interactiveWidgetId: "widget-gpu-planner"
    }
  ],
  colabLab: {
    title: "Colab 5 Dakikalık Duman Testi (Smoke Test)",
    summary: "Tarayıcınızdan ücretsiz bir NVIDIA T4 GPU açın, PyTorch ve Hugging Face kurulumunu doğrulayın ve ilk gerçek SLM'nizi (Qwen3-0.6B veya SmolLM2-135M-Instruct) birkaç saniyede indirip Türkçe bir kurumsal soruya yanıt üretin.",
    notebookFile: null,
    gpuRecommendation: "Ücretsiz Google Colab T4 (16 GB VRAM) — ~3 dk",
    estimatedCost: "Ücretsiz (Colab Free)",
    datasetsUsed: [
      {
        name: "Qwen/Qwen3-0.6B",
        url: "https://huggingface.co/Qwen/Qwen3-0.6B",
        role: "İlk 2026 SOTA Türkçe-uyumlu SLM duman testi"
      },
      {
        name: "HuggingFaceTB/SmolLM2-135M-Instruct",
        url: "https://huggingface.co/HuggingFaceTB/SmolLM2-135M-Instruct",
        role: "Ultra hafif 135M sohbet uyumlu alternatif referans SLM"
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
        title: "Adım 1: Güncel Kütüphaneleri Kur ve GPU Yeteneklerini Doğrula",
        explanation: "Qwen3 gibi 2025/2026 SLM'leri için transformers>=4.51.0 sürümünü kurar, aktif GPU adını, VRAM kapasitesini ve bu GPU için en sağlıklı veri tipini (bfloat16 vs float16) ekrana yazar.",
        code: "!pip install -q \"transformers>=4.51.0\" accelerate\n\nimport torch\nimport transformers\n\nhas_gpu = torch.cuda.is_available()\nprint(f\"PyTorch: {torch.__version__} | Transformers: {transformers.__version__}\")\n\nif has_gpu:\n    gpu_name = torch.cuda.get_device_name(0)\n    vram_gb = torch.cuda.get_device_properties(0).total_memory / (1024 ** 3)\n    bf16_ok = torch.cuda.is_available() and (torch.cuda.get_device_capability()[0] >= 8)\n    best_dtype = torch.bfloat16 if bf16_ok else torch.float16\n    print(f\"Aktif GPU: {gpu_name} ({vram_gb:.1f} GB VRAM)\")\n    print(f\"Doğal BF16 Desteği (Ampere+): {bf16_ok} -> Önerilen dtype: {best_dtype}\")\nelse:\n    best_dtype = torch.float32\n    print(\"Uyarı: GPU aktif değil, CPU modundasınız (Runtime -> T4 GPU seçebilirsiniz).\")"
      },
      {
        id: "cell-2",
        title: "Adım 2: İlk Gerçek SLM'yi Yükle ve Konuştur (Qwen3-0.6B)",
        explanation: "Açık ağırlıklı Qwen/Qwen3-0.6B modelini (isterseniz HuggingFaceTB/SmolLM2-135M-Instruct ile de deneyebilirsiniz) yükler, parametre sayısını ve yaklaşık bellek boyutunu hesaplar, ardından Türkçe bir kurumsal soruya kısa yanıt üretir.",
        code: "import torch\nfrom transformers import AutoModelForCausalLM, AutoTokenizer\n\nMODEL_ID = \"Qwen/Qwen3-0.6B\"  # Ultra hafif test için: \"HuggingFaceTB/SmolLM2-135M-Instruct\"\nbf16_ok = torch.cuda.is_available() and (torch.cuda.get_device_capability()[0] >= 8)\ndtype = torch.bfloat16 if bf16_ok else (\n    torch.float16 if torch.cuda.is_available() else torch.float32\n)\n\ntokenizer = AutoTokenizer.from_pretrained(MODEL_ID)\nmodel = AutoModelForCausalLM.from_pretrained(\n    MODEL_ID,\n    torch_dtype=dtype,\n    device_map=\"auto\",\n)\n\ntotal_params = sum(p.numel() for p in model.parameters())\nmem_mb = sum(p.numel() * p.element_size() for p in model.parameters()) / (1024 ** 2)\nprint(f\"Model: {MODEL_ID}\")\nprint(f\"Toplam Parametre: {total_params / 1e6:.1f}M | Yaklaşık Ağırlık Belleği: {mem_mb:.0f} MB\")\n\nmessages = [\n    {\"role\": \"system\", \"content\": \"Kısa, net ve profesyonel Türkçe yanıt veren kurumsal bir asistansın.\"},\n    {\"role\": \"user\", \"content\": \"Küçük Dil Modellerinin (SLM) şirketler için en önemli 2 avantajı nedir?\"}\n]\nif getattr(tokenizer, \"chat_template\", None):\n    try:\n        text = tokenizer.apply_chat_template(\n            messages,\n            tokenize=False,\n            add_generation_prompt=True,\n            enable_thinking=False,\n        )\n    except TypeError:\n        text = tokenizer.apply_chat_template(\n            messages,\n            tokenize=False,\n            add_generation_prompt=True,\n        )\nelse:\n    text = f\"Sistem: {messages[0]['content']}\\nKullanıcı: {messages[1]['content']}\\nAsistan:\"\n\ninputs = tokenizer(text, return_tensors=\"pt\").to(model.device)\n\nwith torch.no_grad():\n    out_ids = model.generate(**inputs, max_new_tokens=90, do_sample=False)\n\nreply = tokenizer.decode(out_ids[0][inputs[\"input_ids\"].shape[1]:], skip_special_tokens=True)\nprint(\"\\n--- Model Yanıtı ---\")\nprint(reply.strip())"
      }
    ],
    checklist: [
      { id: "lab-1", text: "Google Colab'de T4 GPU çalışma zamanını başarıyla açtım" },
      { id: "lab-2", text: "GPU adını, VRAM boyutunu ve önerilen dtype çıktısını gördüm" },
      { id: "lab-3", text: "İlk açık SLM modelimi yükleyip Türkçe yanıt ürettim" }
    ]
  },
  exercises: [
    {
      id: "ex-1",
      type: "mcq",
      difficulty: "Temel",
      question: "Pratikte bir şirkete özel SLM eğitmek ve üretime almak isteyen bir mühendisin günlük iş akışında en çok hangisine ihtiyacı vardır?",
      hint: "Temel model araştırmacısı ile pratik SLM mühendisi arasındaki ayrımı düşünün.",
      options: [
        "Her katmanın kısmi türevlerini ve geri yayılım (backpropagation) matrislerini elle çözebilmeye",
        "Sağlam sezgisel zihinsel modellere, basit bellek/maliyet çarpımlarına, grafik yorumlamaya ve modern araçları (TRL, Unsloth, vLLM) yönetmeye",
        "Kendi özel CUDA çekirdeklerini (kernel) Assembly ve C++ ile sıfırdan yazabilmeye",
        "En az 64 adet H100 GPU'dan oluşan fiziksel bir sunucu kümesine sahip olmaya"
      ],
      correctIndex: 1,
      explanation: "Pratik SLM mühendisliğinde türevleri PyTorch otomatik hesaplar. Sizi başarılı kılan şey; bellek ve token bütçesini dört işlemle kestirebilmek, eğitim grafiklerini okuyabilmek ve modern 2026 araç zincirini doğru veriyle birleştirebilmektir."
    },
    {
      id: "ex-2",
      type: "mcq",
      difficulty: "Senaryo",
      question: "Bir finans şirketi günde 80.000 adet hassas müşteri talep formunu KVKK gereği şirket ağından dışarı çıkarmadan özetlemek ve 12 kategoriye ayırmak istiyor. En mantıklı 2026 mimari yaklaşımı hangisidir?",
      hint: "Veri gizliliği, sabit maliyet ve görevin dar kapsamını birlikte değerlendirin.",
      options: [
        "Tüm belgeleri genel bir bulut LLM API'sine göndermek",
        "Sıfırdan 70 milyar parametreli yeni bir dev model eğitmek",
        "0.6B–1.7B aralığında açık ağırlıklı bir SLM'yi şirket verisiyle özelleştirip kendi sunucularında (VPC/On-Prem) barındırmak",
        "Sadece kural tabanlı if-else anahtar kelime filtresi kullanmak"
      ],
      correctIndex: 2,
      explanation: "Sınıflandırma ve özetleme gibi iyi tanımlanmış kurumsal görevlerde 0.6B–1.7B aralığında özelleştirilmiş bir SLM yüksek doğruluk sunar, veriyi %100 şirket içinde tutar ve günde 80.000 isteği tek bir GPU'da çok düşük maliyetle işler."
    },
    {
      id: "ex-3",
      type: "mcq",
      difficulty: "Hata Ayıklama",
      question: "Ücretsiz Google Colab T4 GPU üzerinde bir eğitim betiği çalıştırırken bfloat16 (BF16) zorlandığı için hata veya ciddi yavaşlama aldınız. Bunun sebebi ve en temiz çözümü nedir?",
      hint: "T4 GPU'nun donanım neslini ve lab kodlarımızdaki otomatik kontrol desenini hatırlayın.",
      options: [
        "T4 GPU'da VRAM 16 GB olduğu için hiçbir model eğitilemez; mutlaka H100 kiralanmalıdır",
        "NVIDIA T4 donanımsal BF16 hızlandırmasını desteklemez; torch.cuda.get_device_capability()[0] >= 8 (veya is_bf16_supported(including_emulation=False)) kontrolü ile T4'te otomatik olarak float16 (FP16) seçilmelidir",
        "PyTorch artık T4 GPU'ları desteklememektedir; CPU moduna geçmek daha hızlıdır",
        "Sorun transformers kütüphanesinin güncel olmasından kaynaklanır; eski sürüme dönülmelidir"
      ],
      correctIndex: 1,
      explanation: "Colab Free'deki T4 (Turing mimarisi, compute capability 7.5) donanımsal bfloat16 hızlandırmasına sahip değildir; doğal BF16 için Ampere ve sonrası (L4, A100, H100 — compute capability >= 8) gerekir. PyTorch'ta düz is_bf16_supported() emülasyon nedeniyle T4'te True dönebildiğinden, torch.cuda.get_device_capability()[0] >= 8 (veya is_bf16_supported(including_emulation=False)) kontrolüyle T4'te float16 seçmek tüm uyumluluk ve hız sorunlarını çözer."
    }
  ],
  keyTakeaways: [
    "Kurumsal SLM'ler (135M–3B); veri gizliliği, öngörülebilir düşük maliyet, milisaniyelik hız ve çevrimdışı çalışma avantajlarıyla 2026'nın en akılcı üretim tercihidir.",
    "Pratik SLM mühendisliği ağır kalkülüs değil; güçlü sezgi, basit bellek/maliyet çarpımı, temiz veri refleksi ve modern araç ustalığı gerektirir.",
    "Bu kurstaki 8 bölüm tek bir üretim hattıdır: Doğrulanmış açık veri setleriyle hızla pratik yapıp aynı tarife kendi şirket belgelerinizi kolayca takabilirsiniz.",
    "Ücretsiz Google Colab T4 GPU (16 GB VRAM) neredeyse tüm laboratuvarlar için yeterlidir; T4'te BF16 yerine FP16 seçmek kritik pratik kuraldır."
  ]
};
