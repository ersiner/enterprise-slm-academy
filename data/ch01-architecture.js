window.SLM_CHAPTERS = window.SLM_CHAPTERS || {};

window.SLM_CHAPTERS["ch01"] = {
  id: "ch01",
  number: 1,
  slug: "architecture",
  title: "Transformer Internals & Modern SLM Architecture",
  subtitle: "Tek bir token'ın modern bir SLM içinde çıktığı yolculuk: RMSNorm, Self-Attention, Causal Masking, RoPE, GQA, QK-Norm ve SwiGLU — sıfır korkutucu formül, derinlemesine ama sade bir mühendislik anlatımı.",
  duration: "35 min read + 25 min Colab",
  difficulty: "Beginner",
  tags: ["Transformer", "RMSNorm", "RoPE", "GQA", "QK-Norm", "SwiGLU", "PyTorch"],
  prevChapterId: "ch00",
  nextChapterId: "ch02",
  bridgeFromPrev: "Bölüm 0'da enterprise SLM'lerin stratejik avantajlarını, ileri matematik olmadan sağlam mühendislik kavrayışıyla ilerleyebileceğimizi gördük ve Colab GPU'muzu doğruladık. Şimdi iç yapısına inip modern bir SLM'nin motor bloklarını yakından inceliyoruz.",
  bridgeToNext: "Artık modern bir SLM'nin mimari bileşenlerini (RMSNorm, RoPE, GQA, QK-Norm, SwiGLU) ve bellek karakteristiğini tanıyoruz. Bir sonraki bölümde bu motoru besleyecek en kritik yakıta geçeceğiz: data curation, PII masking/redaction, MinHash deduplication ve Türkçe dostu özel BPE tokenizer (slm_bpe_tokenizer.json) eğitimi!",
  objectives: [
    "Bir token'ın girişten tahmine kadar modern bir Decoder-Only Transformer katmanından nasıl geçtiğini günlük analojilerle kavrayacaksınız.",
    "2019 GPT-2 ile modern SLM'ler (SmolLM2, Qwen3) arasındaki 6 kritik architecture farkını (RMSNorm, RoPE, GQA, QK-Norm, SwiGLU, deep-and-thin) netleştireceksiniz.",
    "GQA'nın uzun context'te KV Cache bellek tüketimini nasıl 2×–4× azalttığını ve weight tying'in küçük modellerde neden hayati olduğunu hesaplayabileceksiniz.",
    "Colab'de PyTorch ile kendi temiz ModernSLM bloğunuzu yazıp causal masking ile KV Cache testlerini çalıştıracak, ardından gerçek SmolLM2-135M ve Qwen3-0.6B katmanlarını inceleyeceksiniz."
  ],
  whyItMatters: {
    title: "Why This Matters in Practice",
    body: "Production ortamında her gün sıfırdan Transformer yazmasanız bile, architecture'ın çalışma mantığını bilmek en önemli mühendislik kararlarınızı belirler: Bir modelin neden 16 GB GPU'ya sığmadığını (KV Cache & GQA), neden 32K context length'te yavaşladığını, hangi katmanlara LoRA takmanız gerektiğini ve neden Qwen3-0.6B gibi deep-and-thin modellerin eski modellere fark attığını ancak arka planda nasıl çalıştığını görerek anlayabilirsiniz."
  },
  sections: [
    {
      id: "sec-1",
      title: "1. A Token's Journey Inside the Model: The Multi-Story Building Analogy",
      paragraphs: [
        "Modern bir SLM'yi (<code>SmolLM2</code>, <code>Qwen3</code>, <code>Llama 3</code>) 28–30 katlı bir kurumsal ofis binası gibi düşünün. Kullanıcı <code>\"Fatura itirazı\"</code> yazdığında kelimeler önce birer sayı kimliğine (Token ID), ardından <strong>Token Embedding</strong> tablosundan çekilen anlam koordinatlarına (örneğin 1024 sayılık bir profil kartına) dönüşür.",
        "Bu profil kartı zemin kattan çatıya kadar her kattan (Transformer Block) sırayla geçer. Her katta iki temel oda vardır: Önce <strong>İletişim Odası (Self-Attention)</strong> — token burada cümledeki önceki token'larla konuşup context'i anlar; ardından <strong>Düşünme Odası (SwiGLU MLP)</strong> — topladığı context'i kendi öğrendiği kurumsal bilgiyle harmanlayıp profilini zenginleştirir.",
        "Binanın ortasından geçen bir de ekspres asansör vardır: <strong>Residual Connection</strong>. Her kat mevcut profili silip baştan yazmak yerine, orijinal sinyalin üzerine yalnızca küçük bir iyileştirme ekler. Bu sayede 30 kat boyunca bilgi bozulmadan taşınır. Her odaya girmeden önce ise <strong>Pre-RMSNorm</strong> adlı akıllı ses mikseri devreye girer; sinyallerin ne çok sönük kalmasına ne de patlamasına izin verir."
      ],
      bullets: [
        {
          label: "Token Embedding:",
          text: "Her token ID'sini zengin bir anlam vector'ına çeviren dev lookup tablosu. 'Fatura' ile 'ödeme' bu uzayda birbirine yakın durur."
        },
        {
          label: "Pre-RMSNorm:",
          text: "Eski LayerNorm'dan farklı olarak ortalamayı çıkarmaz, yalnızca sinyal şiddetini ölçekler. Daha hızlıdır, daha az hesaplama yapar ve modern SLM'lerin en yaygın standardıdır."
        },
        {
          label: "Residual Connection:",
          text: "<code>y = x + Layer(RMSNorm(x))</code> mantığıyla sinyali koruyan otoyol. Derin 30 katmanlı modellerin kararlı eğitilmesini sağlar."
        },
        {
          label: "LM Head:",
          text: "En üst kata ulaşan son vector, vocabulary'deki her token'a bir olasılık puanı verir ve bir sonraki en mantıklı token seçilir."
        }
      ],
      callout: {
        type: "intuition",
        title: "Why Pre-RMSNorm Instead of Post-Norm?",
        text: "Eski 2017 Transformer'larında normalization odanın çıkışına konurdu (Post-Norm) ve derin modeller eğitimde sık sık çöküyordu. Normalization'ı odanın girişine almak (Pre-RMSNorm), otoyoldaki (residual) ana akışı hiç kesintiye uğratmadığı için eğitimi kaya gibi sağlamlaştırır."
      },
      interactiveWidgetId: "widget-arch-blocks"
    },
    {
      id: "sec-2",
      title: "2. Self-Attention & Causal Masking: The Smart Library Search Engine",
      paragraphs: [
        "Türkçede <em>\"Hesapta yüz lira eksik\"</em> ile <em>\"Müşteri yüz yüze görüşmek istedi\"</em> cümlelerindeki <strong>\"yüz\"</strong> kelimesi aynı harflerden oluşur ama anlamı tamamen çevresindeki kelimelere bağlıdır. <strong>Self-Attention</strong>, her token'ın cümledeki diğer token'lara bakıp <em>\"Hanginiz benim anlamımı netleştiriyor?\"</em> diye sorduğu akıllı bir kütüphane arama motorudur.",
        "Bu mekanizmada her token üç küçük rol üstlenir: <strong>Query (Q)</strong> — 'Ben ne arıyorum?'; <strong>Key (K)</strong> — 'Benim sırtımdaki konu etiketi ne?'; <strong>Value (V)</strong> — 'Eğer beni seçersen sana vereceğim bilgi'. Aynı işlemi tek bir bakış açısıyla değil, <strong>Multi-Head Attention</strong> ile paralel yaparız: Bir head özne-yüklem ilişkisini, bir diğeri tarih ve tutarları, bir başkası da olumsuzluk eklerini takip eder.",
        "Peki eğitim sırasında model bir cümleyi tek seferde görürken sıradaki token'ı tahmin ederken kopya çekmesini nasıl engelleriz? İşte burada <strong>Causal Masking</strong> devreye girer: Tıpkı sınavda yan sıradakinin kağıdına bakmayı engelleyen paravan gibi, 4. token yalnızca 1., 2., 3. ve 4. token'ları görebilir; 5. ve sonrası görünmez yapılır."
      ],
      bullets: [
        {
          label: "Query (Q):",
          text: "Mevcut token'ın context aramak için gönderdiği soru kartı."
        },
        {
          label: "Key (K):",
          text: "Geçmişteki her token'ın 'ben neyle ilgiliyim?' sorusuna verdiği özet etiket. Q ile K ne kadar uyuşursa o token'a o kadar yüksek attention score verilir."
        },
        {
          label: "Value (V):",
          text: "Yüksek score alan token'lardan toplanıp harmanlanan gerçek anlam içeriği."
        },
        {
          label: "PyTorch SDPA (Tek Satır Modern Attention):",
          text: "Pratikte bu arama ve causal masking işlemini elle döngüyle yazmayız; <code>F.scaled_dot_product_attention(q, k, v, is_causal=True)</code> çağrısı GPU'da FlashAttention hızıyla otomatik çalışır. (Not: KV Cache ile tek yeni token üretirken <code>t == 1</code> olduğu için <code>q</code> zaten tüm geçmiş anahtarlara bakabilir — Colab Lab'da göreceğiniz gibi cached decode adımında <code>is_causal=False</code> verilmesinin sebebi budur!)"
        }
      ],
      callout: {
        type: "warning",
        title: "Practical Verification Test: Causal Leakage Check",
        text: "Kendi modelinizi yazarken yapacağınız en değerli 5 satırlık test şudur: Bir cümlenin son token'ını değiştirin. Önceki tüm token'ların tahmin puanları (logit) birebir aynı kalmalıdır! Değişiyorsa maskenizde leakage var demektir."
      },
      visualId: "vis-ch01-causal-attention",
      interactiveWidgetId: null
    },
    {
      id: "sec-3",
      title: "3. RoPE & GQA: The Unsung Heroes of Long Context & Memory Savings",
      paragraphs: [
        "Self-Attention token'ları bir torba gibi görür; sırayı bilmez. Eski GPT-2 (2019), her konuma sabit bir koltuk numarası etiketi yapıştırırdı (Absolute Positional Encoding) — bu yüzden 1024 token'dan uzun metinlerde tıkanırdı. Modern standart olan <strong>RoPE (Rotary Position Embeddings)</strong> ise her token'ın Q ve K vector'larını bir <strong>saat ibresi gibi</strong> sırasına göre hafifçe döndürür. İki token arasındaki açı farkı yalnızca aralarındaki <strong>göreli mesafeye</strong> bağlı kalır; 5. ile 8. token arasındaki mesafe ilişkisi, 5005. ile 5008. token arasında da birebir korunur!",
        "İkinci belirgin iyileştirme ise <strong>GQA (Grouped-Query Attention)</strong>. Model decoding sırasında her yeni token için geçmiş token'ların K ve V değerlerini baştan hesaplamak yerine <strong>KV Cache</strong> adı verilen hızlı bir hafızada tutar. Klasik Multi-Head Attention'da (MHA) 16 Query head için 16 ayrı Key ve 16 ayrı Value saklanırdı; bu da uzun belgelerde GPU belleğini hızla tüketirdi.",
        "GQA son derece pratik bir çözüm getirir: <strong>Query head'lerini gruplara ayır ve ortak bir KV head deposunu paylaştır!</strong> Örneğin <code>Qwen3-0.6B</code> 16 Query head'ine karşılık 8 KV head kullanarak KV Cache belleğinden <strong>%50</strong> tasarruf eder. <code>SmolLM2-135M</code> ise 9 Query head'ine yalnızca 3 KV head vererek KV Cache belleğini tam <strong>3 kat (%67)</strong> küçültür — üstelik kalite neredeyse hiç düşmeden!"
      ],
      callout: {
        type: "intuition",
        title: "GQA Memory Math with Small Numbers",
        text: "Eski MHA ile 16 KV head yerine GQA ile 4 KV head kullandığınızda, aynı GPU VRAM'ine tam 4 kat daha uzun belge sığdırabilir veya aynı anda 4 kat daha fazla kullanıcıya yanıt verebilirsiniz. Bu bölümün Colab Lab'ında tek kullanıcı için temel KV Cache MB hesabını yapacak, Bölüm 7'de ise batching ve quantization ile üretim ölçeğindeki KV Cache optimizasyonlarını inceleyeceğiz."
      },
      visualId: "vis-ch01-rope-rotation",
      interactiveWidgetId: "widget-gqa-memory"
    },
    {
      id: "sec-4",
      title: "4. QK-Norm, SwiGLU, Weight Tying & Deep-and-Thin SLM Design",
      paragraphs: [
        "Güncel küçük modeller (<code>Qwen3</code>, <code>SmolLM2</code>, <code>Gemma 3</code>) yalnızca RoPE ve GQA ile yetinmedi; küçük parametre bütçesinden maksimum zeka çıkarmak için dört akıllı mühendislik iyileştirmesini standart hale getirdi.",
        "Bunlardan ilki <strong>QK-Norm</strong>: Q ve K vector'ları birbirleriyle eşleştirilmeden hemen önce küçük bir RMSNorm'dan geçirilir. Bu basit 'elektrik sigortası', uzun eğitimlerde attention score'larının aniden patlayıp eğitimi <code>NaN</code> ile çökertmesini engeller. İkincisi <strong>SwiGLU</strong>: Eski ReLU'nun sinyali sertçe kesmesi yerine, çift yollu akıllı bir su vanası gibi hangi bilginin ne oranda geçeceğini yumuşakça kontrol eder."
      ],
      bullets: [
        {
          label: "QK-Norm (Eğitim Sigortası):",
          text: "<code>Qwen3-0.6B</code> ve <code>Qwen3-1.7B</code> mimarisinde standarttır. Özellikle BF16/FP16 düşük precision eğitimde istikrarsızlığı kökünden önler."
        },
        {
          label: "SwiGLU (Akıllı Vana MLP):",
          text: "Üç küçük linear katmandan (<code>gate_proj</code>, <code>up_proj</code>, <code>down_proj</code>) oluşur. Aynı parametre bütçesiyle klasik GELU/ReLU'ya göre ölçülebilir düzeyde daha güçlü reasoning sağlar."
        },
        {
          label: "Weight Tying:",
          text: "<code>Qwen3-0.6B</code>'nin 151.936 token'lık çok dilli vocabulary'si × 1024 genişlik ≈ <strong>155 milyon parametre</strong> eder! Giriş embedding tablosu ile çıkış <code>lm_head</code> katmanının ağırlıklarını paylaşmak küçük modellerde ~155 milyon parametreyi (<code>Qwen3-1.7B</code>'de ~311M) boşa harcamaktan kurtarır."
        },
        {
          label: "Deep-and-Thin (Derin ve İnce Kuralı):",
          text: "Aynı ~135M parametre bütçesinde 12 kalın katman yerine <strong>30 ince katman</strong> (ör. <code>SmolLM2-135M</code>: 30 katman × 576 boyut) kullanmak, modelin çok adımlı ilişkileri ve dil bilgisini çok daha derin işlemesini sağlar."
        }
      ],
      callout: {
        type: "tip",
        title: "Quick PyTorch Refresher: Appendix B",
        text: "Aşağıdaki <code>RMSNorm</code> ve <code>SwiGLU</code> blokları standart PyTorch <code>nn.Module</code> sınıflarıdır. <code>nn.Module</code>, <code>nn.Parameter</code>, tensor shape veya temel Python kalıplarını hızlıca tazelemek isterseniz yan menüden <strong>Appendix A (Essential Python)</strong> ve <strong>Appendix B (PyTorch Essentials)</strong> bölümlerine göz atıp doğrudan buraya dönebilirsiniz."
      },
      codeSnippet: {
        title: "Modern RMSNorm & SwiGLU Are Really This Clean",
        language: "python",
        code: "import torch\nimport torch.nn as nn\nimport torch.nn.functional as F\n\nclass RMSNorm(nn.Module):\n    def __init__(self, dim: int, eps: float = 1e-6):\n        super().__init__()\n        self.eps = eps\n        self.weight = nn.Parameter(torch.ones(dim))\n\n    def forward(self, x: torch.Tensor) -> torch.Tensor:\n        norm_x = x.float()\n        rms = torch.rsqrt(norm_x.pow(2).mean(-1, keepdim=True) + self.eps)\n        return (norm_x * rms).type_as(x) * self.weight\n\nclass SwiGLU(nn.Module):\n    def __init__(self, dim: int, hidden_dim: int):\n        super().__init__()\n        self.gate_proj = nn.Linear(dim, hidden_dim, bias=False)\n        self.up_proj = nn.Linear(dim, hidden_dim, bias=False)\n        self.down_proj = nn.Linear(hidden_dim, dim, bias=False)\n\n    def forward(self, x: torch.Tensor) -> torch.Tensor:\n        return self.down_proj(F.silu(self.gate_proj(x)) * self.up_proj(x))"
      },
      interactiveWidgetId: null
    },
    {
      id: "sec-5",
      title: "5. Architecture Showdown: Classic GPT-2 (2019) vs. Modern SLMs",
      paragraphs: [
        "Teoriyi tek bir tabloda birleştirelim. Aşağıdaki tablo, klasik 2019 dönemi <code>GPT-2 Small</code> ile bugün Google Colab'de saniyeler içinde çalıştırabileceğimiz modern open-weight SLM'ler arasındaki architecture evrimini net biçimde gösteriyor.",
        "Not: <code>SmolLM2-135M</code> ile <code>GPT-2 Small (124M)</code> neredeyse aynı parametre sayısına sahip olmasına rağmen, 30 katmanlı deep-and-thin tasarımı, 3:1 GQA bellek tasarrufu, RoPE ile 8× daha uzun context window'u ve yüksek kaliteli eğitim verisiyle bambaşka bir ligde oynar."
      ],
      comparisonTable: {
        headers: ["Feature", "GPT-2 Small (2019)", "SmolLM2-135M", "Qwen3-0.6B", "Qwen3-1.7B"],
        rows: [
          ["Normalization", "LayerNorm", "Pre-RMSNorm", "Pre-RMSNorm", "Pre-RMSNorm"],
          ["Positional Encoding", "Absolute (Sabit)", "RoPE", "RoPE", "RoPE"],
          ["Attention (Q / KV Head)", "MHA (12 / 12)", "GQA (9 / 3 → 3× tasarruf)", "GQA (16 / 8 → 2× tasarruf)", "GQA (16 / 8 → 2× tasarruf)"],
          ["QK-Norm", "Yok", "Yok", "Var (q_norm & k_norm)", "Var (q_norm & k_norm)"],
          ["MLP Activation", "GELU", "SwiGLU", "SwiGLU", "SwiGLU"],
          ["Derinlik × Genişlik", "12 × 768 (Kısa-Kalın)", "30 × 576 (Deep-and-Thin)", "28 × 1024 (Deep-and-Thin)", "28 × 2048 (Deep-and-Thin)"],
          ["Context Window", "1.024 token", "8.192 token", "40.960 token", "40.960 token"],
          ["Vocab Size & Weight Tying", "50.257 (Tied)", "49.152 (Tied)", "151.936 (Tied)", "151.936 (Tied)"]
        ]
      },
      callout: {
        type: "tooling",
        title: "What We Will Build in the Colab Lab",
        text: "Şimdi tüm bu blokları temiz PyTorch koduyla birleştirip kendi <code>ModernSLM</code> modelimizi inşa edeceğiz, Causal Leakage ve KV Cache doğrulama testlerini çalıştıracağız, ardından gerçek <code>SmolLM2-135M</code> ve <code>Qwen3-0.6B</code> modellerinin iç katmanlarını canlı olarak açıp inceleyeceğiz!"
      },
      interactiveWidgetId: null
    }
  ],
  colabLab: {
    title: "Colab Lab 01: Build ModernSLM from Scratch & X-Ray Real SLMs",
    summary: "RMSNorm, RoPE, GQA, QK-Norm ve SwiGLU kullanarak temiz bir PyTorch ModernSLM inşa edin; causal masking ve KV Cache testlerini doğrulayın; ardından Hugging Face'ten SmolLM2-135M, Qwen3-0.6B ve Qwen3-1.7B modellerinin gerçek katman ve parametre dağılımını inceleyin.",
    notebookFile: "notebooks/01_modern_slm_architecture.ipynb",
    gpuRecommendation: "Free Google Colab T4 (16 GB VRAM) or CPU — ~5 min",
    estimatedCost: "$0 (Colab Free)",
    datasetsUsed: [
      {
        name: "HuggingFaceTB/SmolLM2-135M",
        url: "https://huggingface.co/HuggingFaceTB/SmolLM2-135M",
        role: "Gerçek 135M deep-and-thin GQA architecture röntgeni ve canlı forward pass"
      },
      {
        name: "Qwen/Qwen3-0.6B",
        url: "https://huggingface.co/Qwen/Qwen3-0.6B",
        role: "Güncel QK-Norm + GQA + 152K vocab size incelemesi"
      },
      {
        name: "Qwen/Qwen3-1.7B",
        url: "https://huggingface.co/Qwen/Qwen3-1.7B",
        role: "Config ölçekleme kıyası"
      }
    ],
    setupSteps: [
      "Yukarıdaki '⬇ Hazır .ipynb Dosyasını İndir' butonuyla 01_modern_slm_architecture.ipynb dosyasını indirin veya Google Colab'de yeni bir defter açın.",
      "PyTorch <code>nn.Module</code>, tensor shape ve Python <code>dataclass</code> kalıplarını tazelemek isterseniz başlamadan önce <strong>Appendix A (Essential Python)</strong> ve <strong>Appendix B (PyTorch Essentials)</strong> ek bölümlerine göz atabilirsiniz.",
      "Runtime → Change runtime type → T4 GPU seçin (bu lab CPU'da da sorunsuz çalışır, GPU ile çok daha hızlıdır).",
      "Hücreleri sırayla çalıştırarak hem kendi ModernSLM bloğunuzu hem de gerçek open-weight SLM'lerin iç yapısını doğrulayın."
    ],
    cells: [
      {
        id: "cell-1",
        title: "Step 1: Set Up Environment & Verify Hardware",
        explanation: "Qwen3 ve SmolLM2 mimarilerini tanımak için güncel transformers paketini kurar, aktif cihazı (CUDA GPU veya CPU) ve reproducible random seed değerini ayarlar.",
        code: "!pip install -q \"transformers>=4.51.0\" accelerate\n\nimport math\nfrom dataclasses import dataclass\nfrom typing import Optional, Tuple, List\n\nimport torch\nimport torch.nn as nn\nimport torch.nn.functional as F\n\ntorch.manual_seed(42)\ndevice = torch.device(\"cuda\" if torch.cuda.is_available() else \"cpu\")\nprint(f\"PyTorch: {torch.__version__} | Cihaz: {device}\")\nif device.type == \"cuda\":\n    print(f\"GPU: {torch.cuda.get_device_name(0)}\")"
      },
      {
        id: "cell-2",
        title: "Step 2: Modern Building Blocks — RMSNorm, RoPE & SwiGLU",
        explanation: "Modern bir SLM'nin temel üç yapı taşını (Pre-RMSNorm, saat ibresi mantığıyla çalışan RoPE ve akıllı vana SwiGLU) temiz PyTorch modülleri olarak yazar ve tensor shape'lerini doğrular.",
        code: "class RMSNorm(nn.Module):\n    def __init__(self, dim: int, eps: float = 1e-6):\n        super().__init__()\n        self.eps = eps\n        self.weight = nn.Parameter(torch.ones(dim))\n\n    def forward(self, x: torch.Tensor) -> torch.Tensor:\n        norm_x = x.float()\n        rms = torch.rsqrt(norm_x.pow(2).mean(-1, keepdim=True) + self.eps)\n        return (norm_x * rms).type_as(x) * self.weight\n\n\ndef precompute_rope_freqs(head_dim: int, max_seq_len: int, theta: float = 10000.0):\n    inv_freq = 1.0 / (theta ** (torch.arange(0, head_dim, 2).float() / head_dim))\n    positions = torch.arange(max_seq_len).float()\n    freqs = torch.outer(positions, inv_freq)\n    emb = torch.cat((freqs, freqs), dim=-1)\n    return emb.cos(), emb.sin()\n\n\ndef rotate_half(x: torch.Tensor) -> torch.Tensor:\n    half = x.shape[-1] // 2\n    return torch.cat((-x[..., half:], x[..., :half]), dim=-1)\n\n\ndef apply_rope(x: torch.Tensor, cos: torch.Tensor, sin: torch.Tensor) -> torch.Tensor:\n    # x: (batch, heads, seq_len, head_dim) | cos, sin: (seq_len, head_dim)\n    cos = cos.unsqueeze(0).unsqueeze(0).type_as(x)\n    sin = sin.unsqueeze(0).unsqueeze(0).type_as(x)\n    return (x * cos) + (rotate_half(x) * sin)\n\n\nclass SwiGLU(nn.Module):\n    def __init__(self, dim: int, hidden_dim: int):\n        super().__init__()\n        self.gate_proj = nn.Linear(dim, hidden_dim, bias=False)\n        self.up_proj = nn.Linear(dim, hidden_dim, bias=False)\n        self.down_proj = nn.Linear(hidden_dim, dim, bias=False)\n\n    def forward(self, x: torch.Tensor) -> torch.Tensor:\n        return self.down_proj(F.silu(self.gate_proj(x)) * self.up_proj(x))\n\n\n# Hızlı boyut kontrolü\nsample_x = torch.randn(2, 16, 256)\nprint(\"RMSNorm çıktı boyutu:\", RMSNorm(256)(sample_x).shape)\nprint(\"SwiGLU çıktı boyutu :\", SwiGLU(256, 768)(sample_x).shape)\ncos, sin = precompute_rope_freqs(head_dim=64, max_seq_len=128)\nprint(\"RoPE cos/sin boyutu :\", cos.shape)"
      },
      {
        id: "cell-3",
        title: "Step 3: Full ModernSLM with GQA + QK-Norm + KV Cache + Weight Tying",
        explanation: "Grouped-Query Attention, QK-Norm, PyTorch SDPA, KV Cache ve weight tying özelliklerinin tamamını içeren okunabilir bir ModernSLM sınıfı kurar; ~24.7M parametreli Mini ModernSLM modelini başlatıp toplam parametre sayısını ve embedding tablosunun payını hesaplar.",
        code: "@dataclass\nclass ModernSLMConfig:\n    vocab_size: int = 32000\n    dim: int = 384\n    n_layers: int = 8\n    n_heads: int = 8\n    n_kv_heads: int = 2       # 4:1 GQA -> %75 KV Cache tasarrufu!\n    hidden_dim: int = 1024\n    max_seq_len: int = 1024\n    qk_norm: bool = True      # Qwen3 tarzı eğitim sigortası\n    tie_word_embeddings: bool = True\n\n\ndef repeat_kv(x: torch.Tensor, n_rep: int) -> torch.Tensor:\n    if n_rep == 1:\n        return x\n    b, kv_h, t, d = x.shape\n    return x[:, :, None, :, :].expand(b, kv_h, n_rep, t, d).reshape(b, kv_h * n_rep, t, d)\n\n\nclass GroupedQueryAttention(nn.Module):\n    def __init__(self, cfg: ModernSLMConfig):\n        super().__init__()\n        assert cfg.dim % cfg.n_heads == 0\n        assert cfg.n_heads % cfg.n_kv_heads == 0\n        self.n_heads = cfg.n_heads\n        self.n_kv_heads = cfg.n_kv_heads\n        self.n_rep = cfg.n_heads // cfg.n_kv_heads\n        self.head_dim = cfg.dim // cfg.n_heads\n\n        self.q_proj = nn.Linear(cfg.dim, cfg.n_heads * self.head_dim, bias=False)\n        self.k_proj = nn.Linear(cfg.dim, cfg.n_kv_heads * self.head_dim, bias=False)\n        self.v_proj = nn.Linear(cfg.dim, cfg.n_kv_heads * self.head_dim, bias=False)\n        self.o_proj = nn.Linear(cfg.n_heads * self.head_dim, cfg.dim, bias=False)\n\n        self.q_norm = RMSNorm(self.head_dim) if cfg.qk_norm else nn.Identity()\n        self.k_norm = RMSNorm(self.head_dim) if cfg.qk_norm else nn.Identity()\n\n    def forward(self, x, cos, sin, past_kv=None, use_cache=False):\n        b, t, _ = x.shape\n        q = self.q_proj(x).view(b, t, self.n_heads, self.head_dim).transpose(1, 2)\n        k = self.k_proj(x).view(b, t, self.n_kv_heads, self.head_dim).transpose(1, 2)\n        v = self.v_proj(x).view(b, t, self.n_kv_heads, self.head_dim).transpose(1, 2)\n\n        q = apply_rope(self.q_norm(q), cos, sin)\n        k = apply_rope(self.k_norm(k), cos, sin)\n\n        start_pos = 0\n        if past_kv is not None:\n            past_k, past_v = past_kv\n            start_pos = past_k.shape[2]\n            k = torch.cat([past_k, k], dim=2)\n            v = torch.cat([past_v, v], dim=2)\n\n        new_kv = (k, v) if use_cache else None\n        k_exp = repeat_kv(k, self.n_rep)\n        v_exp = repeat_kv(v, self.n_rep)\n\n        if past_kv is None:\n            out = F.scaled_dot_product_attention(q, k_exp, v_exp, is_causal=True)\n        elif t == 1:\n            out = F.scaled_dot_product_attention(q, k_exp, v_exp, is_causal=False)\n        else:\n            q_pos = torch.arange(start_pos, start_pos + t, device=x.device)[:, None]\n            k_pos = torch.arange(0, k.shape[2], device=x.device)[None, :]\n            out = F.scaled_dot_product_attention(q, k_exp, v_exp, attn_mask=(k_pos <= q_pos))\n\n        out = out.transpose(1, 2).contiguous().view(b, t, -1)\n        return self.o_proj(out), new_kv\n\n\nclass ModernSLMBlock(nn.Module):\n    def __init__(self, cfg: ModernSLMConfig):\n        super().__init__()\n        self.attn_norm = RMSNorm(cfg.dim)\n        self.attn = GroupedQueryAttention(cfg)\n        self.mlp_norm = RMSNorm(cfg.dim)\n        self.mlp = SwiGLU(cfg.dim, cfg.hidden_dim)\n\n    def forward(self, x, cos, sin, past_kv=None, use_cache=False):\n        attn_out, new_kv = self.attn(self.attn_norm(x), cos, sin, past_kv=past_kv, use_cache=use_cache)\n        x = x + attn_out\n        x = x + self.mlp(self.mlp_norm(x))\n        return x, new_kv\n\n\nclass ModernSLM(nn.Module):\n    def __init__(self, cfg: ModernSLMConfig):\n        super().__init__()\n        self.cfg = cfg\n        self.tok_emb = nn.Embedding(cfg.vocab_size, cfg.dim)\n        self.layers = nn.ModuleList([ModernSLMBlock(cfg) for _ in range(cfg.n_layers)])\n        self.final_norm = RMSNorm(cfg.dim)\n        self.lm_head = nn.Linear(cfg.dim, cfg.vocab_size, bias=False)\n        if cfg.tie_word_embeddings:\n            self.lm_head.weight = self.tok_emb.weight\n\n        cos, sin = precompute_rope_freqs(cfg.dim // cfg.n_heads, cfg.max_seq_len)\n        self.register_buffer(\"rope_cos\", cos, persistent=False)\n        self.register_buffer(\"rope_sin\", sin, persistent=False)\n\n    def forward(self, input_ids, past_kvs=None, use_cache=False):\n        b, t = input_ids.shape\n        start_pos = 0 if past_kvs is None else past_kvs[0][0].shape[2]\n        cos = self.rope_cos[start_pos : start_pos + t]\n        sin = self.rope_sin[start_pos : start_pos + t]\n\n        x = self.tok_emb(input_ids)\n        new_kvs = [] if use_cache else None\n        for i, layer in enumerate(self.layers):\n            past_kv = None if past_kvs is None else past_kvs[i]\n            x, layer_kv = layer(x, cos, sin, past_kv=past_kv, use_cache=use_cache)\n            if use_cache:\n                new_kvs.append(layer_kv)\n\n        logits = self.lm_head(self.final_norm(x))\n        return (logits, new_kvs) if use_cache else logits\n\n\ncfg = ModernSLMConfig()\nslm = ModernSLM(cfg).to(device).eval()\ntotal_params = sum(p.numel() for p in slm.parameters())\nemb_params = slm.tok_emb.weight.numel()\nprint(f\"Mini ModernSLM -> Toplam: {total_params/1e6:.2f}M | Embedding Payı: {100*emb_params/total_params:.1f}%\")"
      },
      {
        id: "cell-4",
        title: "Step 4: Causal Leakage & KV Cache Consistency Verification Tests",
        explanation: "Her SLM mühendisinin güven testi: (1) Son token değiştiğinde önceki token'ların tahminleri 0.0 farkla aynı kalmalı; (2) KV Cache ile adım adım decoding, tüm diziyi tek seferde işlemekle aynı sonucu vermeli; (3) GQA'nın KV Cache belleğini nasıl küçülttüğünü somut MB cinsinden görürüz.",
        code: "with torch.no_grad():\n    # TEST 1: Causal Masking (Geleceğe Bakmama) Testi\n    x1 = torch.randint(0, cfg.vocab_size, (1, 10), device=device)\n    x2 = x1.clone()\n    x2[0, -1] = (x2[0, -1] + 7) % cfg.vocab_size  # Sadece son token'ı değiştir\n\n    logits1 = slm(x1)\n    logits2 = slm(x2)\n    leakage = (logits1[:, :-1, :] - logits2[:, :-1, :]).abs().max().item()\n    print(f\"[Test 1] Causal Leakage max fark (0.0 olmalı): {leakage:.8f}\")\n    assert leakage < 1e-5, \"HATA: Gelecekteki token geçmişi etkiliyor!\"\n\n    # TEST 2: KV Cache Tutarlılık Testi (Tek seferde vs KV Cache ile Adım Adım)\n    full_logits = slm(x1[:, :8])\n    prefill_logits, past_kvs = slm(x1[:, :5], use_cache=True)\n    step_logits = [prefill_logits]\n    for pos in range(5, 8):\n        next_logits, past_kvs = slm(x1[:, pos:pos+1], past_kvs=past_kvs, use_cache=True)\n        step_logits.append(next_logits)\n    cached_logits = torch.cat(step_logits, dim=1)\n    cache_diff = (full_logits - cached_logits).abs().max().item()\n    print(f\"[Test 2] KV Cache tutarlılık max fark: {cache_diff:.8f}\")\n    assert cache_diff < 1e-4, \"HATA: KV Cache çıktısı tam geçişle uyuşmuyor!\"\n    print(f\"         KV Cache'teki 1 katman K tensor shape'i: {tuple(past_kvs[0][0].shape)} (B, n_kv_heads, T, head_dim)\")\n\n# TEST 3: GQA vs MHA Bellek Tasarrufu Kıyaslaması (28 katman, head_dim=128, BF16=2 byte)\ndef kv_cache_mb(n_layers, n_kv_heads, head_dim, seq_len, bytes_per_val=2):\n    # 2 -> hem Key hem Value\n    return (2 * n_layers * n_kv_heads * head_dim * seq_len * bytes_per_val) / (1024 ** 2)\n\nprint(\"\\n[Test 3] 28 Katmanlı Modelde 8.192 Token Context Length İçin KV Cache Boyutu (Tek Kullanıcı, BF16):\")\nfor name, kv_h in [(\"Klasik MHA (16 KV)\", 16), (\"GQA 2:1 (8 KV - Qwen3)\", 8), (\"GQA 4:1 (4 KV)\", 4), (\"GQA 8:1 (2 KV)\", 2)]:\n    mb = kv_cache_mb(n_layers=28, n_kv_heads=kv_h, head_dim=128, seq_len=8192)\n    print(f\"  - {name:24s}: {mb:6.1f} MB\")"
      },
      {
        id: "cell-5",
        title: "Step 5: Real SLM X-Ray — SmolLM2-135M, Qwen3-0.6B & Qwen3-1.7B",
        explanation: "Hugging Face'ten gerçek SmolLM2-135M, Qwen3-0.6B ve Qwen3-1.7B mimari config'lerini çeker, GQA oranlarını kıyaslar, ardından canlı ağırlıkları yükleyerek Qwen3'teki gerçek q_norm/k_norm (QK-Norm) ve SmolLM2'deki SwiGLU katmanlarını gözünüzle görmenizi sağlar.",
        code: "from transformers import AutoConfig, AutoModelForCausalLM\n\nmodel_ids = [\n    \"HuggingFaceTB/SmolLM2-135M\",\n    \"Qwen/Qwen3-0.6B\",\n    \"Qwen/Qwen3-1.7B\",\n]\n\nprint(f\"{'Model':30s} | {'Layer':>6s} | {'Dim':>5s} | {'Q/KV':>7s} | {'GQA':>4s} | {'Vocab':>7s} | {'Tied':>5s} | {'Ctx':>6s}\")\nprint(\"-\" * 92)\nfor mid in model_ids:\n    c = AutoConfig.from_pretrained(mid)\n    gqa_ratio = c.num_attention_heads // c.num_key_value_heads\n    print(\n        f\"{mid:30s} | {c.num_hidden_layers:6d} | {c.hidden_size:5d} | \"\n        f\"{c.num_attention_heads:2d}/{c.num_key_value_heads:<4d} | {gqa_ratio:2d}:1 | \"\n        f\"{c.vocab_size:7d} | {str(c.tie_word_embeddings):>5s} | {c.max_position_embeddings:6d}\"\n    )\n\n# Gerçek SmolLM2-135M ağırlıklarını yükleyip katman yapısını ve embedding payını inceleyelim\nsmol = AutoModelForCausalLM.from_pretrained(\"HuggingFaceTB/SmolLM2-135M\")\nsmol_total = sum(p.numel() for p in smol.parameters())\nsmol_emb = smol.model.embed_tokens.weight.numel()\nprint(f\"\\nSmolLM2-135M Gerçek Parametre: {smol_total/1e6:.2f}M (Embedding payı: %{100*smol_emb/smol_total:.1f})\")\nprint(\"--- SmolLM2-135M 0. Katman Yapısı ---\")\nprint(smol.model.layers[0])\ndel smol\n\n# Gerçek Qwen3-0.6B katman 0 yapısına bakıp QK-Norm (q_norm / k_norm) bileşenini görelim\nbf16_ok = torch.cuda.is_available() and (torch.cuda.get_device_capability()[0] >= 8)\ndtype = torch.bfloat16 if bf16_ok else (\n    torch.float16 if torch.cuda.is_available() else torch.float32\n)\nqwen = AutoModelForCausalLM.from_pretrained(\"Qwen/Qwen3-0.6B\", torch_dtype=dtype)\nqwen_total = sum(p.numel() for p in qwen.parameters())\nqwen_emb = qwen.model.embed_tokens.weight.numel()\nprint(f\"\\nQwen3-0.6B Gerçek Parametre: {qwen_total/1e6:.2f}M (Embedding payı: %{100*qwen_emb/qwen_total:.1f})\")\nprint(\"--- Qwen3-0.6B 0. Katman Self-Attention (q_norm & k_norm katmanlarını inceleyin!) ---\")\nprint(qwen.model.layers[0].self_attn)"
      }
    ],
    checklist: [
      { id: "lab-1", text: "RMSNorm, RoPE, SwiGLU ve GQA tabanlı ModernSLM bloğunu hatasız çalıştırdım" },
      { id: "lab-2", text: "Causal Leakage testinde 0.00000000 farkı ve KV Cache tutarlılığını doğruladım" },
      { id: "lab-3", text: "SmolLM2-135M ve Qwen3-0.6B modellerinde GQA, Deep-and-Thin ve QK-Norm yapısını canlı inceledim" }
    ]
  },
  exercises: [
    {
      id: "ex-1",
      type: "mcq",
      difficulty: "Core",
      question: "Grouped-Query Attention (GQA) kullanmanın modern SLM'lerdeki en temel mühendislik faydası nedir?",
      hint: "Inference sırasında geçmiş token'ların Key ve Value tensor'larının nerede saklandığını düşünün.",
      options: [
        "Query head'lerinin ortak KV head'lerini paylaşmasını sağlayarak özellikle uzun context'te KV Cache bellek tüketimini 2×–4× azaltması",
        "Tokenizer vocab size değerini otomatik olarak yarıya indirmesi",
        "Causal masking gereksinimini tamamen ortadan kaldırması",
        "Modelin eğitim sırasında hiç GPU belleği kullanmamasını sağlaması"
      ],
      correctIndex: 0,
      explanation: "GQA, birden fazla Query head'inin aynı Key/Value head'ini paylaşmasını sağlar. Böylece inference sırasında KV Cache'te tutulan bellek boyutu ciddi oranda küçülür ve aynı GPU'da çok daha uzun belgeler veya daha fazla eşzamanlı kullanıcı desteklenir."
    },
    {
      id: "ex-2",
      type: "mcq",
      difficulty: "Core",
      question: "RoPE (Rotary Position Embeddings) klasik GPT-2'nin Absolute Positional Encoding yaklaşımına göre neden üstündür?",
      hint: "Saat ibresi benzetmesini ve token'lar arasındaki mesafeyi hatırlayın.",
      options: [
        "Kelimeleri alfabetik sıraya dizdiği için aramayı hızlandırır",
        "Q ve K vector'larını konuma göre döndürerek token'lar arası göreli mesafeyi korur ve çok daha uzun context window'lara daha iyi genellenir",
        "Embedding tablosunu tamamen sildiği için model boyutunu %50 azaltır",
        "Yalnızca İngilizce metinlerde çalıştığı için eğitim süresini kısaltır"
      ],
      correctIndex: 1,
      explanation: "RoPE, konum bilgisini vector'a eklemek yerine vector'ı döndürerek kodlar. İki token arasındaki açı farkı / benzerlik puanı yalnızca aralarındaki göreli mesafeye bağlı kaldığı için model hem uzun mesafeli ilişkileri daha iyi kavrar hem de context length çok daha rahat genişletilebilir."
    },
    {
      id: "ex-3",
      type: "mcq",
      difficulty: "Debugging",
      question: "Kendi yazdığınız SLM üzerinde Causal Leakage Testi yaptınız: 10 token'lık girdinin sadece 10. token'ını değiştirdiğinizde, 3. token'ın çıktı logit'leri de değişti! Büyük olasılıkla nerede hata yaptınız?",
      hint: "3. token neden 10. token'daki değişiklikten etkileniyor olabilir?",
      options: [
        "RMSNorm yerine LayerNorm kullanmışsınızdır",
        "SwiGLU yerine ReLU seçmişsinizdir",
        "Attention adımında causal masking (is_causal=True) unutulmuş veya maske yanlış uygulanmıştır; model gelecekteki token'lara bakıyordur",
        "Weight tying açık bırakıldığı için giriş ve çıkış karışmıştır"
      ],
      correctIndex: 2,
      explanation: "Causal bir dil modelinde 3. konum yalnızca 1, 2 ve 3. token'ları görebilir. 10. token değiştiğinde 3. konumun çıktısı değişiyorsa, gelecekteki token'ların attention score'ları maskelenmemiştir (data/causal leakage) ve bu model production'da çalışamaz."
    },
    {
      id: "ex-4",
      type: "mcq",
      difficulty: "Scenario",
      question: "150M parametrelik bir enterprise SLM tasarlarken 150.000 token'lık büyük bir çok dilli vocabulary ve 1024 hidden size seçtiniz, ancak weight tying (tie_word_embeddings) özelliğini kapattınız. Karşınıza çıkacak en büyük sorun nedir?",
      hint: "150.000 × 1024 çarpımını hem giriş hem de çıkış katmanı için ayrı ayrı hesaplayın!",
      options: [
        "Model Türkçe karakterleri hiç okuyamaz",
        "Yalnızca giriş embedding (~154M) ve çıkış lm_head (~154M) tabloları tek başına ~307M parametreye ulaşarak küçük model bütçenizi tamamen yutar",
        "RoPE açıları 150.000'den büyük sayılarda çalışmaz",
        "PyTorch SDPA fonksiyonu weight tying kapalıyken hata verir"
      ],
      correctIndex: 1,
      explanation: "Küçük modellerde büyük vocab size, parametre bütçesinin çok büyük bölümünü kaplar. Giriş embedding ile çıkış lm_head ağırlıklarını paylaşmak (weight tying) veya 150M ölçeğinde 16K–49K arası daha dengeli bir vocab size seçmek küçük SLM tasarımının temel kuralıdır."
    }
  ],
  keyTakeaways: [
    "Modern SLM'ler (SmolLM2, Qwen3) beş temel iyileştirme üzerine kuruludur: Pre-RMSNorm, RoPE, GQA, SwiGLU ve derin eğitim kararlılığı için QK-Norm.",
    "GQA, Query head'lerine ortak KV head'leri kullandırarak uzun context'te KV Cache bellek tüketimini 2×–4× düşürür.",
    "Küçük modellerde weight tying ve 'deep-and-thin' (az kalın katman yerine daha çok ince katman) tasarımı parametre başına zekayı ciddi oranda artırır.",
    "Causal Leakage testi ve KV Cache tutarlılık testi, kendi SLM mimarinizi veya özel katmanlarınızı doğrulamanın en hızlı mühendislik yöntemidir."
  ]
};
