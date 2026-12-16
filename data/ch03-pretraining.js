window.SLM_CHAPTERS = window.SLM_CHAPTERS || {};

window.SLM_CHAPTERS["ch03"] = {
  id: "ch03",
  number: 3,
  slug: "pretraining",
  title: "From-Scratch Pretraining (125M) & Continued Pretraining (CPT)",
  subtitle: "Turn random weights into a language-capable base model from scratch, and adapt open-weight SLMs to enterprise data via Continued Pretraining (CPT) without catastrophic forgetting.",
  duration: "40 min read + 30 min Colab",
  difficulty: "Intermediate",
  tags: ["Pretraining", "CPT", "Data Packing", "WSD", "BF16/FP16", "Modal"],
  prevChapterId: "ch02",
  nextChapterId: "ch04",

  bridgeFromPrev: "Önceki bölümde (Chapter 02) ham internet ve kurumsal metinleri temizledik, duplicate'leri ayıkladık ve Türkçe odaklı özel BPE tokenizer'ımızı (slm_bpe_tokenizer.json) oluşturduk. Şimdi elimizdeki architecture'ı (Chapter 01) temiz bir token akışıyla besleyip sıfırdan (hızlı Colab denemesi için TinyStories) veya open-weight bir base model üzerinden Türkçe continued pretraining (CPT) ile gerçek dil anlayan bir base checkpoint (my-slm-base) oluşturacağız.",
  bridgeToNext: "Bu bölümün sonunda metin akışını tutarlı biçimde tamamlayabilen bir base model checkpoint'i (my-slm-base) elde etmiş olacağız; ancak base modeller henüz soru-cevap yapan bir asistan değildir. Bir sonraki bölümde (Chapter 04) SFT, LoRA, QLoRA ve Unsloth kullanarak bu base modeli kurumsal talimatları takip eden akıllı bir asistana (my-slm-sft) dönüştüreceğiz.",

  objectives: [
    "Pretraining döngüsünü (next-token prediction ve cross-entropy loss) korkutucu formüller olmadan anlaşılır ve pratik bir mühendislik perspektifiyle kavramak",
    "Chinchilla kuralı ile modern 'over-trained' SLM yaklaşımı arasındaki maliyet ve hız farkını hesaplayabilmek",
    "Data packing, mixed precision (BF16 / FP16), gradient accumulation ve WSD learning rate (LR) schedule'ını pratikte uygulamak",
    "Loss curve'ü okuyup ani sıçramaları (loss spike) ayıklayabilmek ve güvenli checkpoint stratejisi kurmak",
    "Kurumsal bir projede from-scratch 125M pretraining yerine ne zaman continued pretraining (CPT) + replay buffer seçileceğine karar vermek"
  ],

  whyItMatters: {
    title: "Why This Matters in Practice",
    body: "Şirket içi teknik kılavuzlar, Türkçe hukuk/finans mevzuatı veya özel ürün terminolojisi gibi alanlarda yalnızca prompt yazmak yetersiz kalabilir. Pretraining ve özellikle Continued Pretraining (CPT) mekanizmasını bilmek, milyonlarca dolarlık GPU faturası yakmadan modelin alan bilgisini derinleştirmenizi ve 'hangi aşamaya ne kadar bütçe ayırmalıyım?' sorusuna veriye dayalı cevap vermenizi sağlar."
  },

  sections: [
    {
      id: "sec-1",
      title: "1. What Is Pretraining Really? (Next-Token Prediction Without Heavy Math)",
      paragraphs: [
        "Pretraining kulağa gizemli gelse de temelde tek bir oyunun milyarlarca kez tekrarlanmasıdır: <strong>bir sonraki token'ı tahmin etme (next-token prediction)</strong>. Model, bir cümlenin ilk kısmını okur ve vocabulary'sindeki tüm token'lar arasından sıradakini tahmin etmeye çalışır.",
        "Başlangıçta modelin tüm ağırlıkları rastgele sayılardan oluşur; yani elimizde henüz alfabeyi bile bilmeyen bir bebek vardır. Model her yanlış tahmin yaptığında, hata skoru (<strong>Cross-Entropy Loss</strong>) bize o hatanın ne kadar büyük olduğunu söyler ve optimizer, modelin içindeki milyonlarca küçük ayar düğmesini doğru token yönünde milimetrik kaydırır.",
        "Buradaki en güzel mühendislik verimliliği şudur: Tek bir 512 token'lık metin bloğu, modele tek bir soru değil, aynı anda <strong>511 ayrı tahmin egzersizi</strong> yaptırır. Girdi dizisini bir token sağa kaydırarak hedef (<code>labels</code>) dizisini oluşturduğumuzda GPU, 511 tahmini paralel olarak tek geçişte değerlendirir."
      ],
      bullets: [
        {
          label: "Next-Token Shift Example:",
          text: "Girdi: ['Türkiye', \"'nin\", ' başkenti', ' Ankara'] → Hedef: [\"'nin\", ' başkenti', ' Ankara', \"'dır\"]. Model 1. konumdan 2.'yi, ilk 2 konumdan 3.'yü aynı anda öğrenir."
        },
        {
          label: "What Does the Loss Value Tell Us?:",
          text: "Loss'u modelin 'şaşkınlık skoru' gibi düşünün. 32.000 token'lık bir vocabulary'de tamamen kör atış yapıldığında loss yaklaşık 10.37 başlar; dilbilgisi oturdukça 3.5'e, akıcı metin üretmeye başladıkça 2.2 ve altına iner."
        },
        {
          label: "Why Does Intelligence Emerge?:",
          text: "'KDV iadesi başvurusu için gereken güncel belgeler...' cümlesini doğru devam ettirebilmek için model yalnızca dilbilgisini değil, arka plandaki dünya ve alan bilgisini de sıkıştırmak zorundadır."
        }
      ],
      callout: {
        type: "intuition",
        title: "The Apprentice & Encyclopedia Analogy",
        text: "Bir çırağa her gün 10.000 sayfa teknik doküman okutup her satırın son kelimesini eliyle kapatıp tahmin ettirdiğinizi düşünün. İlk gün tamamen sallayacaktır (loss ~ 10); birkaç hafta sonra cümle kurmayı, aylar sonra ise sektördeki neden-sonuç ilişkilerini tutarlı biçimde tamamlamayı öğrenir. İşte pretraining tam olarak budur!"
      }
    },
    {
      id: "sec-2",
      title: "2. Chinchilla Scaling Laws vs. Modern Over-Trained SLMs",
      paragraphs: [
        "2022'de DeepMind'ın ünlü <strong>Chinchilla</strong> çalışması sade bir altın oran buldu: Eğitim bütçesini (GPU saatini) en verimli harcamak için her parametre başına yaklaşık <strong>20 token</strong> veriyle eğitim yapmalısınız. Örneğin 125M parametreli bir model için Chinchilla hedefi <code>125M × 20 = 2.5 milyar token</code> civarındadır.",
        "Ancak modern SLM dünyasında bu kural bilinçli olarak bozuluyor! Çünkü Chinchilla sadece <em>eğitim maliyetini</em> optimize eder; oysa kurumsal hayatta asıl fatura modeli production'da milyonlarca kullanıcıya servis ederken (<strong>inference</strong>) ödenir.",
        "Bu yüzden <code>HuggingFaceTB/SmolLM2-135M</code> veya <code>Qwen/Qwen3-0.6B-Base</code> gibi modern SLM'ler Chinchilla sınırının <strong>10× ila 100× ötesine</strong> geçerek parametre başına 200–1000+ tokenla (hatta trilyonlarca tokenla) 'over-train' edilir. Eğitimde tek seferlik biraz daha fazla GPU harcanır, ama karşılığında laptopta ve mobilde son derece hızlı çalışan çok daha zeki bir küçük model elde edilir."
      ],
      comparisonTable: {
        headers: ["Feature", "Chinchilla Optimal (2022)", "Modern Over-Trained SLM"],
        rows: [
          ["Temel Hedef", "Minimum tek seferlik eğitim maliyeti", "Minimum inference maliyeti ve latency"],
          ["Token / Parameter Ratio", "~20 token / parametre", "200 – 2.000+ token / parametre"],
          ["Data for 125M Model", "~2.5 milyar token", "50 milyar – 2 trilyon token (SmolLM2 tarzı)"],
          ["Training Duration", "Kısa (saatler)", "Uzun (günler, tek seferlik yatırım)"],
          ["Production Quality / Speed", "Aynı boyutta daha zayıf", "Aynı boyutta çok daha akıllı ve hızlı"]
        ]
      },
      interactiveWidgetId: "widget-scaling-budget"
    },
    {
      id: "sec-3",
      title: "3. Practical Training Engineering: Data Packing, Mixed Precision & Gradient Accumulation",
      paragraphs: [
        "Gerçek dünyada pretraining başarısını karmaşık denklemler değil, GPU belleğini ve işlem gücünü boşa harcamayan üç temel mühendislik tekniği belirler: <strong>Data Packing</strong>, <strong>Mixed Precision (BF16 / FP16)</strong> ve <strong>Gradient Accumulation</strong>.",
        "Standart bir veri yükleyicide kısa cümlelerin sonuna <code><pad></code> (dolgu) token'ı eklenir. Ortalama 150 token'lık belgeleri 512 uzunluğa pad'lerseniz GPU hesaplamasının <strong>%70'ini boş sıfırları işleyerek</strong> yakarsınız! <strong>Data Packing</strong> ise tüm belgeleri aralarına <code><eos></code> (belge sonu) koyarak tek bir uzun şerit halinde birleştirir ve tam 512/1024'lük %100 dolu bloklara böler.",
        "İkinci kural sayısal precision seçimidir: 125M parametreli bir model standart <code>fp32</code> (4 byte) ile 500 MB tutarken, <code>bfloat16</code> (2 byte) ile 250 MB'a iner ve modern GPU'larda 2× daha hızlı akar. <strong>Önemli donanım notu:</strong> A100, H100 ve L4 GPU'ları <code>bfloat16</code> destekler (taşma/NaN yapmaz); ancak ücretsiz <strong>Colab T4</strong> GPU'su daha eski Turing mimarisi olduğu için donanımsal <code>bf16</code> desteklemez — T4'te otomatik <code>fp16 + GradScaler</code> kullanırız."
      ],
      bullets: [
        {
          label: "Gradient Accumulation (Large Batch on Small GPU):",
          text: "Pretraining büyük batch'leri (ör. 64 veya 256 blok) sever. T4'e tek seferde 16 blok sığıyorsa gradient'ları 4 adım boyunca biriktirip ağırlıkları 4. adımda bir kez güncellersiniz; efektif batch = 16 × 4 = 64 olur."
        },
        {
          label: "Activation Checkpointing:",
          text: "VRAM sınırına dayandığınızda ara katman çıktılarını bellekte tutmak yerine backward pass sırasında yeniden hesaplar (~%25–30 daha yavaş, ama ~%50–60 daha az VRAM)."
        },
        {
          label: "Fused AdamW + PyTorch SDPA:",
          text: "PyTorch 2.x'te <code>attn_implementation='sdpa'</code> (FlashAttention backend'i) ve <code>AdamW(..., fused=True)</code> açmak tek satırla %20–40 ücretsiz hız kazandırır."
        }
      ],
      codeSnippet: {
        title: "GPU-Aware Automatic Mixed Precision (BF16/FP16) + Gradient Accumulation Pattern",
        language: "python",
        code: [
          "import torch",
          "",
          "# A100/L4/H100 -> bfloat16 | Ücretsiz Colab T4 -> float16 + GradScaler",
          "use_bf16 = torch.cuda.is_available() and (torch.cuda.get_device_capability()[0] >= 8)",
          "amp_dtype = torch.bfloat16 if use_bf16 else torch.float16",
          "scaler = torch.amp.GradScaler('cuda', enabled=(amp_dtype == torch.float16))",
          "",
          "grad_accum_steps = 4  # micro_batch=16 x 4 = efektif batch 64",
          "optimizer.zero_grad(set_to_none=True)",
          "for micro_step in range(grad_accum_steps):",
          "    with torch.amp.autocast('cuda', dtype=amp_dtype):",
          "        loss = model(input_ids=x, labels=x).loss / grad_accum_steps",
          "    scaler.scale(loss).backward()",
          "",
          "scaler.unscale_(optimizer)",
          "torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)",
          "scaler.step(optimizer)",
          "scaler.update()"
        ].join("\n")
      },
      visualId: "vis-ch03-data-packing"
    },
    {
      id: "sec-4",
      title: "4. WSD LR Schedule, Optimizer Choice (AdamW vs. Muon) & Reading Loss Curves",
      paragraphs: [
        "Klasik pretraining rehberlerinde hemen her yerde <strong>Cosine Decay</strong> learning rate (LR) schedule'ı görürsünüz. Cosine'ın can sıkıcı bir sorunu vardır: Eğitimin toplam kaç adım süreceğini baştan kesin olarak bilmeniz gerekir; 10.000. adımda 'biraz daha veri buldum, devam edeyim' derseniz learning rate çoktan sıfıra yaklaşmıştır.",
        "Modern SLM standardı olan <strong>WSD (Warmup–Stable–Decay)</strong> bu sorunu zarifçe çözer: Kısa bir ısınma (Warmup) ile başlanır, sabit ve yüksek bir learning rate ile istediğiniz kadar uzun süre koşulur (Stable — bu aşamada aldığınız her checkpoint'ten devam edebilirsiniz!) ve sadece son %10–15'lik kısımda learning rate hızla düşürülür (Decay / Annealing). Genellikle bu son soğuma (annealing) aşamasında <code>HuggingFaceTB/cosmopedia-100k</code> gibi yüksek kaliteli ders kitabı tarzı sentetik veri karışımları verilerek küçük modelin reasoning kalitesi parlatılır.",
        "Optimizer tarafında <code>AdamW</code> hâlâ en güvenilir varsayılan tercihtir. Ancak son dönemde özellikle küçük ve orta ölçekli modellerde öne çıkan <strong>Muon</strong> optimizer'ı da bilmekte fayda var: Muon, ağırlık matrislerindeki güncelleme adımlarını birbirine dik (orthogonal) hale getirerek aynı kalitede eğitime %30–50 daha az adımda ulaşabilir. Pratikte 2-boyutlu (2D) ağırlık matrislerinde Muon, embedding ve norm katmanlarında AdamW hibrit kullanılır."
      ],
      bullets: [
        {
          label: "Healthy Loss Curve:",
          text: "İlk %5'lik dilimde hızla düşer, ardından pürüzsüz ve giderek yavaşlayan logaritmik bir iniş izler. Validation loss, train loss'u yakından takip eder."
        },
        {
          label: "Loss Spike:",
          text: "Eğri bir anda 2.4'ten 6.0'a fırlar. Başlıca suçlular: dataset'te kalan bozuk/anlamsız karakter dizileri, çok yüksek learning rate (LR) veya gradient clipping'in (<code>clip_grad_norm_</code>) unutulmasıdır."
        },
        {
          label: "NaN Loss (Divergence):",
          text: "Genellikle T4 gibi eski GPU'da yanlışlıkla <code>bf16</code> zorlamaktan, <code>GradScaler</code> olmadan <code>fp16</code> kullanmaktan veya başlangıçta warmup koymadan aşırı yüksek LR vermekten kaynaklanır."
        }
      ],
      callout: {
        type: "warning",
        title: "Golden Rule of Debugging & Checkpointing",
        text: "Ücretsiz Colab oturumları birkaç saatte kesilebilir; bulut Spot GPU'lar aniden yeniden başlayabilir. Uzun her koşuda belirli adımlarda (ör. her 500 veya 1.000 adımda) hem model ağırlıklarını hem optimizer durumunu kaydedin. Bir loss spike yakalarsanız paniğe kapılmayın: bir önceki temiz checkpoint'e dönün, sorunlu batch'i atlayın ve learning rate'i %20 düşürerek devam edin."
      },
      visualId: "vis-ch03-wsd-loss-lab"
    },
    {
      id: "sec-5",
      title: "5. Critical Decision: From-Scratch 125M Pretraining vs. Continued Pretraining (CPT)",
      paragraphs: [
        "Kurumsal ekiplerin en sık yaptığı stratejik hata, elindeki 100 milyon token'lık şirket dokümanıyla sıfırdan kendi dil modelini eğitmeye kalkmaktır. 100 milyon token bir insana devasa gelse de sıfırdan bir model için yalnızca birkaç saatlik okumadır; sonuçta ortaya Türkçe cümle bile kurmakta zorlanan zayıf bir model çıkar. <strong>Gerçek dünyada bir kurum gerçekten sıfırdan (from-scratch) pretraining yapacaksa bile bunu asla yalnızca kendi ham belgeleriyle yapmaz:</strong> WSD Stable fazında <strong>%85–%95 genel baz korpus</strong> (Wikipedia, FineWeb-Edu, FineWeb-2 TR, açık kod ve ders kitapları) ile dilbilgisi ve dünya bilgisi kazandırılır; kendi kurumsal verisi aşırı ezberlemeyi (multi-epoch overfitting) önlemek için <strong>%5–%15</strong> oranında harmanlanır ve genellikle WSD'nin son Decay (annealing) aşamasında daha yüksek ağırlıkla parlatılır.",
        "Kurumsal senaryoların <strong>%95'inde doğru hamle Continued Pretraining (CPT / Mid-training)</strong> yaklaşımıdır. Zaten trilyonlarca token okuyup güçlü dil ve mantık temeli kazanmış open-weight bir base modelle (ör. <code>Qwen/Qwen3-0.6B-Base</code> veya <code>HuggingFaceTB/SmolLM2-135M</code>) başlar, üzerine kendi sektörünüzün temiz belgelerini beslersiniz.",
        "CPT yaparken tek bir büyük tehlike vardır: <strong>Catastrophic Forgetting</strong>. Modeli yalnızca banka mevzuatı veya fabrika hata kodlarıyla beslerseniz, bir süre sonra genel Türkçeyi ve temel reasoning becerisini unutabilir. Bunu önlemenin güncel reçetesi son derece sadedir: eğitim karışımına <strong>%15–%30 genel kaliteli veri</strong> (<code>HuggingFaceFW/fineweb-2</code> <code>tur_Latn</code>, <code>crudfab/fineweb-edu-tr</code> veya <code>HuggingFaceFW/fineweb-edu</code>) ekleyerek bir <strong>replay buffer</strong> oluşturun ve learning rate'i (LR) sıfırdan eğitimin onda birinde (<code>1e-5</code> – <code>5e-5</code>) tutun."
      ],
      comparisonTable: {
        headers: ["Criterion", "From-Scratch 125M Pretraining", "Continued Pretraining (CPT)"],
        rows: [
          ["Initial Weights", "Rastgele (sıfırdan öğrenir)", "Open-weight base SLM (Qwen3-0.6B-Base / SmolLM2-135M)"],
          ["Gerekli Temiz Veri", "En az 5B – 50B+ token", "50M – 2B alan token'ı + %20 replay buffer"],
          ["Estimated GPU & Budget", "A100/H100 (günler, $200 – $2.000+)", "L4/A100 (saatler, $10 – $150)"],
          ["Tokenizer Freedom", "%100 özel tokenizer (Chapter 02'deki gibi)", "Base modelin mevcut tokenizer'ı korunur"],
          ["When to Choose", "Eğitim/Ar-Ge, tam kontrol veya metin dışı özel sembol dilleri", "Türkçe/sektörel alan adaptasyonu (%95 kurumsal senaryo)"]
        ]
      },
      callout: {
        type: "tooling",
        title: "Prove It on Colab, Scale to 125M on Modal",
        text: "İyi bir SLM mühendisi önce ücretsiz Colab T4'te ~11M–15M parametreli (4K vs 16K vocab size'a bağlı olarak) bir mini-SLM ile tüm training pipeline'ını (data packing, WSD, checkpoint, loss curve) 5 dakikada doğrular. Her şey kusursuz çalıştığında aynı kodu kopyalayıp tek bir komutla (<code>modal run modal_pretrain_125m.py</code>) buluttaki A100 GPU'ya gönderir. Aşağıdaki lab'da ikisini de hazır bulacaksınız!"
      }
    }
  ],

  colabLab: {
    title: "Colab Lab 03: From-Scratch Mini-SLM Pretraining (TinyStories) + Modal 125M & CPT Recipe",
    summary: "Ücretsiz Colab T4 GPU'sunda 5–8 dakikada çalışan gerçek bir ModernSLM (RMSNorm + RoPE + GQA + SwiGLU) pretraining döngüsü kuracak, Data Packing + WSD LR schedule ile loss düşüşünü ve eğitim öncesi/sonrası text generation çıktısını canlı görecek, çıkışta my-slm-base checkpoint'ini ve bulutta 125M/CPT ölçekleme için hazır modal_pretrain_125m.py scriptini oluşturacaksınız.",
    notebookFile: "notebooks/03_pretraining_125m_and_cpt.ipynb",
    gpuRecommendation: "Free Google Colab T4 (16 GB VRAM) — ~5–8 min",
    estimatedCost: "$0 (Colab Free T4) / Optional 125M Cloud Run: Modal A100 (~$2–$15)",
    datasetsUsed: [
      {
        name: "roneneldan/TinyStories",
        url: "https://huggingface.co/datasets/roneneldan/TinyStories",
        role: "Colab T4'te 5 dakikada from-scratch tutarlı text generation kanıtlayan kompakt hikaye corpus'u"
      },
      {
        name: "HuggingFaceFW/fineweb-edu",
        url: "https://huggingface.co/datasets/HuggingFaceFW/fineweb-edu",
        role: "Modal 125M bulut ölçekleme reçetesi için yüksek kaliteli eğitim corpus'u"
      },
      {
        name: "HuggingFaceFW/fineweb-2",
        url: "https://huggingface.co/datasets/HuggingFaceFW/fineweb-2",
        role: "Türkçe CPT replay buffer (tur_Latn subset'i) için genel dil koruması"
      },
      {
        name: "wikimedia/wikipedia",
        url: "https://huggingface.co/datasets/wikimedia/wikipedia",
        role: "Türkçe alan dokümanı simülasyonu (20231101.tr) için açık kaynak veri"
      }
    ],
    setupSteps: [
      "Google Colab'e (colab.research.google.com) gidin ve notebooks/03_pretraining_125m_and_cpt.ipynb dosyasını yükleyin (veya yeni notebook açın).",
      "Menüden Runtime → Change runtime type → T4 GPU seçin (CPU üzerinde de küçük adım sayısıyla test edilebilir, ama T4 ile ~20× hızlıdır).",
      "Hücreleri sırayla çalıştırın; 5. hücrede loss'un 8.3 seviyesinden 2.3 civarına düştüğünü ve 6. hücrede rastgele harfler yerine gerçek İngilizce hikayeler ürettiğini izleyin."
    ],
    cells: [
      {
        id: "cell-1",
        title: "Step 1: Install Libraries & Auto-Select Mixed Precision (BF16/FP16)",
        explanation: "Gerekli modern ML araçlarını (Colab'de önceden kurulu PyTorch'a dokunmadan) kurar ve GPU mimarisine göre A100/L4'te bfloat16, ücretsiz Colab T4'te ise otomatik float16 + GradScaler seçer.",
        code: [
          "!pip install -q \"transformers>=4.51.0\" datasets tokenizers matplotlib",
          "",
          "import math, os, time",
          "import torch",
          "import matplotlib.pyplot as plt",
          "",
          "device = 'cuda' if torch.cuda.is_available() else 'cpu'",
          "use_bf16 = torch.cuda.is_available() and (torch.cuda.get_device_capability()[0] >= 8)",
          "use_fp16 = (device == 'cuda') and (not use_bf16)",
          "amp_dtype = torch.bfloat16 if use_bf16 else (torch.float16 if use_fp16 else torch.float32)",
          "",
          "print(f'Cihaz: {device}')",
          "if device == 'cuda':",
          "    print(f'GPU: {torch.cuda.get_device_name(0)} | VRAM: {torch.cuda.get_device_properties(0).total_memory / 1e9:.1f} GB')",
          "print(f'Seçilen Mixed Precision dtype: {amp_dtype} (T4 -> fp16, L4/A100 -> bf16)')"
        ].join("\n")
      },
      {
        id: "cell-2",
        title: "Step 2: Load TinyStories Corpus & Build Compact BPE Tokenizer",
        explanation: "Hızlı yakınsama için roneneldan/TinyStories'ten 25.000 hikaye alır. Varsayılan 4.096 vocab size'lı İngilizce tinystories_bpe.json ile başlangıç loss'u ~8.3 olur; Chapter 02'deki 16K Türkçe odaklı slm_bpe_tokenizer.json dosyasını yüklerseniz başlangıç loss'u ~9.7 civarında başlar (bu tokenizer asıl olarak Türkçe pretraining/CPT içindir).",
        code: [
          "from datasets import load_dataset",
          "from tokenizers import Tokenizer, models, trainers, pre_tokenizers, decoders, processors",
          "from transformers import PreTrainedTokenizerFast",
          "",
          "raw_train = load_dataset('roneneldan/TinyStories', split='train[:25000]')",
          "raw_val = load_dataset('roneneldan/TinyStories', split='validation[:1000]')",
          "print(f'Yüklenen hikaye sayısı -> Eğitim: {len(raw_train):,} | Validation: {len(raw_val):,}')",
          "",
          "# Not: 4K İngilizce tinystories_bpe.json TinyStories'te ~8.3 başlangıç loss'u verir.",
          "# Chapter 02'deki 16K Türkçe odaklı slm_bpe_tokenizer.json takılırsa başlangıç loss'u ~9.7 olur (Türkçe pretraining/CPT içindir).",
          "CH02_TOKENIZER_PATH = 'slm_bpe_tokenizer.json'",
          "if os.path.exists(CH02_TOKENIZER_PATH):",
          "    print('Chapter 02 Türkçe odaklı 16K tokenizer dosyası bulundu, doğrudan yükleniyor (başlangıç loss ~9.7)...')",
          "    tok_file = CH02_TOKENIZER_PATH",
          "else:",
          "    print('Hızlı İngilizce TinyStories demosu için 4096 vocab size ile kompakt BPE tokenizer eğitiliyor (başlangıç loss ~8.3)...')",
          "    bpe_tok = Tokenizer(models.BPE())",
          "    bpe_tok.pre_tokenizer = pre_tokenizers.ByteLevel(add_prefix_space=False)",
          "    bpe_tok.decoder = decoders.ByteLevel()",
          "    bpe_tok.post_processor = processors.ByteLevel(trim_offsets=False)",
          "    trainer = trainers.BpeTrainer(",
          "        vocab_size=4096,",
          "        min_frequency=2,",
          "        special_tokens=['<|pad|>', '<|bos|>', '<|eos|>'],",
          "        initial_alphabet=pre_tokenizers.ByteLevel.alphabet(),",
          "    )",
          "    bpe_tok.train_from_iterator((x['text'] for x in raw_train), trainer=trainer)",
          "    tok_file = 'tinystories_bpe.json'",
          "    bpe_tok.save(tok_file)",
          "",
          "tokenizer = PreTrainedTokenizerFast(",
          "    tokenizer_file=tok_file,",
          "    bos_token='<|bos|>',",
          "    eos_token='<|eos|>',",
          "    pad_token='<|pad|>',",
          ")",
          "tokenizer.model_input_names = ['input_ids', 'attention_mask']",
          "print(f'Tokenizer hazır | Vocab size: {len(tokenizer):,} | EOS ID: {tokenizer.eos_token_id}')"
        ].join("\n")
      },
      {
        id: "cell-3",
        title: "Step 3: Data Packing — Cut Padding Waste to 0%",
        explanation: "Hikayeleri tek tek pad'lemek yerine aralarına <eos> koyarak birleştirir ve 256 token'lık %100 dolu eğitim blokları oluşturur.",
        code: [
          "import numpy as np",
          "",
          "SEQ_LEN = 256",
          "",
          "def pack_texts(dataset, tokenizer, seq_len=SEQ_LEN):",
          "    all_ids = []",
          "    eos_id = tokenizer.eos_token_id",
          "    # Toplu (batch) tokenize ederek işlemi hızlandır",
          "    texts = dataset['text']",
          "    for i in range(0, len(texts), 1000):",
          "        encoded = tokenizer(texts[i:i+1000], add_special_tokens=False)['input_ids']",
          "        for ids in encoded:",
          "            if ids:",
          "                all_ids.extend(ids)",
          "                all_ids.append(eos_id)",
          "    total_blocks = len(all_ids) // seq_len",
          "    trimmed = np.array(all_ids[:total_blocks * seq_len], dtype=np.int64)",
          "    return torch.from_numpy(trimmed.reshape(total_blocks, seq_len))",
          "",
          "train_blocks = pack_texts(raw_train, tokenizer, SEQ_LEN)",
          "val_blocks = pack_texts(raw_val, tokenizer, SEQ_LEN)",
          "",
          "pad_ratio = (train_blocks == tokenizer.pad_token_id).float().mean().item() * 100",
          "print(f'Train blokları: {train_blocks.shape} ({train_blocks.numel():,} token)')",
          "print(f'Validation blokları: {val_blocks.shape} ({val_blocks.numel():,} token)')",
          "print(f'Padding israfı: %{pad_ratio:.2f} (Data Packing sayesinde sıfır!)')"
        ].join("\n")
      },
      {
        id: "cell-4",
        title: "Step 4: Initialize ModernSLM (RMSNorm + RoPE + GQA + SwiGLU) & Run Pre-Training Smoke Test",
        explanation: "Chapter 01'deki modern SLM yapı taşlarını barındıran Hugging Face uyumlu LlamaConfig mimarisini ~11M–15M (4K vs 16K vocab size'a bağlı) hızlı Colab boyutunda başlatır (yorum satırında tam 125M config'i yer alır) ve 0. adımdaki rastgele çıktıyı gösterir.",
        code: [
          "from transformers import LlamaConfig, LlamaForCausalLM",
          "",
          "# Colab T4'te ~5 dakikada sonuç görmek için ~11M–15M ModernSLM config'i (4K vs 16K vocab size'a bağlı)",
          "# (125M bulut ölçeği için: hidden_size=768, intermediate_size=2048, num_hidden_layers=12,",
          "#  num_attention_heads=12, num_key_value_heads=4, vocab_size=32000)",
          "config = LlamaConfig(",
          "    vocab_size=len(tokenizer),",
          "    hidden_size=384,",
          "    intermediate_size=1024,      # SwiGLU ara katmanı",
          "    num_hidden_layers=6,",
          "    num_attention_heads=6,       # Query head sayısı",
          "    num_key_value_heads=2,       # 3:1 GQA (KV Cache tasarrufu!)",
          "    max_position_embeddings=512, # RoPE context length limiti",
          "    rms_norm_eps=1e-5,",
          "    tie_word_embeddings=True,",
          "    bos_token_id=tokenizer.bos_token_id,",
          "    eos_token_id=tokenizer.eos_token_id,",
          "    pad_token_id=tokenizer.pad_token_id,",
          ")",
          "",
          "model = LlamaForCausalLM(config).to(device)",
          "total_params = sum(p.numel() for p in model.parameters())",
          "print(f'ModernSLM hazır | Toplam parametre: {total_params / 1e6:.2f}M')",
          "print(f'Başlangıçta beklenen kör-tahmin loss (~ln(vocab)): {math.log(len(tokenizer)):.2f}')",
          "",
          "@torch.no_grad()",
          "def generate_sample(prompt, max_new_tokens=60):",
          "    model.eval()",
          "    inputs = tokenizer(prompt, return_tensors='pt', return_token_type_ids=False).to(device)",
          "    out = model.generate(",
          "        **inputs,",
          "        max_new_tokens=max_new_tokens,",
          "        do_sample=True,",
          "        temperature=0.8,",
          "        top_p=0.9,",
          "        pad_token_id=tokenizer.eos_token_id,",
          "    )",
          "    model.train()",
          "    return tokenizer.decode(out[0], skip_special_tokens=True)",
          "",
          "print('\\n--- EĞİTİM ÖNCESİ (Rastgele Ağırlıklar) ---')",
          "print(generate_sample('Once upon a time, a little girl'))"
        ].join("\n")
      },
      {
        id: "cell-5",
        title: "Step 5: Pretraining Loop with WSD LR Schedule, Gradient Accumulation & Mixed Precision",
        explanation: "Warmup-Stable-Decay (WSD) learning rate schedule, Gradient Clipping (clip_grad_norm_=1.0) ve validation takibiyle gerçek Pretraining döngüsünü çalıştırır.",
        code: [
          "# GPU varsa 450 adım (~4-6 dk T4); CPU'daysa hızlı smoke test için 40 adım",
          "TOTAL_STEPS = 450 if device == 'cuda' else 40",
          "MICRO_BATCH = 16 if device == 'cuda' else 4",
          "GRAD_ACCUM = 4 if device == 'cuda' else 2",
          "MAX_LR = 8e-4",
          "MIN_LR = 8e-5",
          "EVAL_EVERY = 50 if device == 'cuda' else 10",
          "",
          "def get_wsd_lr(step, total_steps, max_lr=MAX_LR, min_lr=MIN_LR):",
          "    warmup_steps = max(1, int(total_steps * 0.10))",
          "    decay_start = int(total_steps * 0.80)",
          "    if step < warmup_steps:",
          "        return max_lr * (step + 1) / warmup_steps",
          "    if step < decay_start:",
          "        return max_lr  # Stable fazı: istediğiniz kadar uzatılabilir!",
          "    progress = (step - decay_start) / max(1, total_steps - decay_start)",
          "    return max_lr - progress * (max_lr - min_lr)  # Son %20 hızlı Decay",
          "",
          "optimizer = torch.optim.AdamW(",
          "    model.parameters(),",
          "    lr=MAX_LR,",
          "    betas=(0.9, 0.95),",
          "    weight_decay=0.1,",
          "    fused=(device == 'cuda'),",
          ")",
          "scaler = torch.amp.GradScaler('cuda', enabled=use_fp16)",
          "",
          "@torch.no_grad()",
          "def evaluate(n_batches=12):",
          "    model.eval()",
          "    losses = []",
          "    for _ in range(n_batches):",
          "        idx = torch.randint(0, len(val_blocks), (MICRO_BATCH,))",
          "        batch = val_blocks[idx].to(device)",
          "        with torch.amp.autocast(device_type=device, dtype=amp_dtype, enabled=(device == 'cuda')):",
          "            losses.append(model(input_ids=batch, labels=batch).loss.item())",
          "    model.train()",
          "    return sum(losses) / len(losses)",
          "",
          "history = {'step': [], 'train_loss': [], 'val_step': [], 'val_loss': [], 'lr': []}",
          "best_val = float('inf')",
          "t0 = time.time()",
          "",
          "model.train()",
          "for step in range(1, TOTAL_STEPS + 1):",
          "    lr = get_wsd_lr(step - 1, TOTAL_STEPS)",
          "    for pg in optimizer.param_groups:",
          "        pg['lr'] = lr",
          "",
          "    optimizer.zero_grad(set_to_none=True)",
          "    accum_loss = 0.0",
          "    for _ in range(GRAD_ACCUM):",
          "        idx = torch.randint(0, len(train_blocks), (MICRO_BATCH,))",
          "        batch = train_blocks[idx].to(device)",
          "        with torch.amp.autocast(device_type=device, dtype=amp_dtype, enabled=(device == 'cuda')):",
          "            loss = model(input_ids=batch, labels=batch).loss / GRAD_ACCUM",
          "        scaler.scale(loss).backward()",
          "        accum_loss += loss.item()",
          "",
          "    scaler.unscale_(optimizer)",
          "    torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)",
          "    scaler.step(optimizer)",
          "    scaler.update()",
          "",
          "    history['step'].append(step)",
          "    history['train_loss'].append(accum_loss)",
          "    history['lr'].append(lr)",
          "",
          "    if step == 1 or step % EVAL_EVERY == 0 or step == TOTAL_STEPS:",
          "        val_loss = evaluate()",
          "        history['val_step'].append(step)",
          "        history['val_loss'].append(val_loss)",
          "        tokens_seen = step * MICRO_BATCH * GRAD_ACCUM * SEQ_LEN",
          "        print(f'Adım {step:4d}/{TOTAL_STEPS} | Train: {accum_loss:.3f} | Val: {val_loss:.3f} | LR: {lr:.1e} | Token: {tokens_seen/1e6:.2f}M | Süre: {time.time()-t0:.0f}s')",
          "        if val_loss < best_val:",
          "            best_val = val_loss",
          "            model.save_pretrained('./my-slm-base')",
          "            tokenizer.save_pretrained('./my-slm-base')"
        ].join("\n")
      },
      {
        id: "cell-6",
        title: "Step 6: Plot Loss Curves, Test Text Generation & Verify my-slm-base Checkpoint",
        explanation: "Train/val loss curve'ünü ve WSD learning rate grafiğini çizer, diske kaydedilen en iyi my-slm-base checkpoint'ini geri yükleyip hikaye üretir ve Chapter 04'e devredilecek dosyaları doğrular.",
        code: [
          "fig, axes = plt.subplots(1, 2, figsize=(12, 4))",
          "axes[0].plot(history['step'], history['train_loss'], alpha=0.5, label='Train Loss')",
          "axes[0].plot(history['val_step'], history['val_loss'], 'o-', linewidth=2, label='Val Loss')",
          "axes[0].set_title('Pretraining Loss Curve')",
          "axes[0].set_xlabel('Adım')",
          "axes[0].set_ylabel('Cross-Entropy Loss')",
          "axes[0].legend()",
          "axes[0].grid(True, alpha=0.3)",
          "",
          "axes[1].plot(history['step'], history['lr'], color='darkorange', linewidth=2)",
          "axes[1].set_title('WSD (Warmup-Stable-Decay) LR Schedule')",
          "axes[1].set_xlabel('Adım')",
          "axes[1].set_ylabel('Learning Rate')",
          "axes[1].grid(True, alpha=0.3)",
          "plt.tight_layout()",
          "plt.show()",
          "",
          "# Kaydedilen en iyi checkpoint'i diskten geri yükleyip doğrulayalım",
          "model = LlamaForCausalLM.from_pretrained('./my-slm-base').to(device)",
          "print('--- EĞİTİM SONRASI (./my-slm-base Checkpoint Text Generation) ---')",
          "for prompt in ['Once upon a time, a little girl', 'One day, a small dog found']:",
          "    print(f'\\nPrompt: {prompt}')",
          "    print('Çıktı :', generate_sample(prompt, max_new_tokens=70))",
          "",
          "print('\\nKaydedilen my-slm-base dosyaları:', sorted(os.listdir('./my-slm-base')))"
        ].join("\n")
      },
      {
        id: "cell-7",
        title: "Step 7: Scaling Up — CPT Replay Buffer + Modal 125M Cloud GPU Script",
        explanation: "Türkçe CPT için %75 alan verisi + %25 genel Türkçe replay buffer karıştırma örneğini gösterir ve tek komutla Modal A100 GPU'sunda 125M pretraining veya CPT başlatabileceğiniz modal_pretrain_125m.py dosyasını diske yazar.",
        code: [
          "# 1) Kurumsal CPT için Replay Buffer Veri Karıştırma Kalıbı (Streaming - 0 disk israfı!)",
          "# Farklı dataset'lerin sütun şemaları uyuşsun diye interleave öncesi .select_columns(['text']) çağırıyoruz.",
          "# Chapter 02'de ürettiğiniz yerel şirket corpus'unu (clean_turkish_corpus.jsonl) alan kaynağı olarak takmak için:",
          "# domain_stream = load_dataset('json', data_files='clean_turkish_corpus.jsonl', split='train', streaming=True).select_columns(['text'])",
          "from datasets import interleave_datasets",
          "",
          "domain_stream = load_dataset('wikimedia/wikipedia', '20231101.tr', split='train', streaming=True).select_columns(['text'])",
          "replay_stream = load_dataset('HuggingFaceFW/fineweb-2', name='tur_Latn', split='train', streaming=True).select_columns(['text'])",
          "",
          "cpt_mix = interleave_datasets(",
          "    [domain_stream, replay_stream],",
          "    probabilities=[0.75, 0.25],  # %75 hedef alan + %25 genel Türkçe (unutmaya karşı!)",
          "    seed=42,",
          ")",
          "sample_doc = next(iter(cpt_mix))",
          "print('CPT Replay Buffer örnek belge (ilk 180 karakter):')",
          "print(sample_doc['text'][:180].replace('\\n', ' '), '...')",
          "",
          "# 2) Bulutta 125M Pretraining / CPT başlatmak için hazır Modal scripti yaz",
          "modal_script = '''import modal",
          "",
          "app = modal.App('enterprise-slm-125m-pretrain')",
          "vol = modal.Volume.from_name('slm-checkpoints', create_if_missing=True)",
          "image = modal.Image.debian_slim(python_version='3.11').pip_install(",
          "    'torch', 'transformers>=4.51.0', 'datasets', 'accelerate'",
          ")",
          "",
          "@app.function(image=image, gpu='A100-40GB', timeout=60 * 60 * 4, volumes={'/checkpoints': vol})",
          "def run_pretrain_or_cpt(mode: str = 'cpt', max_steps: int = 2000):",
          "    import torch",
          "    from datasets import load_dataset, interleave_datasets",
          "    from transformers import AutoModelForCausalLM, AutoTokenizer, LlamaConfig, LlamaForCausalLM",
          "",
          "    if mode == 'cpt':",
          "        # Kurumsal %95 senaryo: Qwen3-0.6B-Base veya SmolLM2-135M üzerine Türkçe CPT",
          "        # Master ağırlıkları FP32 tutup forward/backward geçişini autocast(bfloat16) ile çalıştırıyoruz",
          "        base_id = 'Qwen/Qwen3-0.6B-Base'",
          "        tokenizer = AutoTokenizer.from_pretrained(base_id)",
          "        model = AutoModelForCausalLM.from_pretrained(base_id, torch_dtype=torch.float32, attn_implementation='sdpa').cuda()",
          "        lr = 3e-5  # CPT için düşük LR -> catastrophic forgetting önlenir",
          "        # Kendi şirket veriniz için: load_dataset('json', data_files='clean_turkish_corpus.jsonl', split='train', streaming=True).select_columns(['text'])",
          "        d1 = load_dataset('wikimedia/wikipedia', '20231101.tr', split='train', streaming=True).select_columns(['text'])",
          "        d2 = load_dataset('HuggingFaceFW/fineweb-2', name='tur_Latn', split='train', streaming=True).select_columns(['text'])",
          "        stream = interleave_datasets([d1, d2], probabilities=[0.75, 0.25], seed=42)",
          "    else:",
          "        # From-Scratch 125M Pretraining (FineWeb-Edu) — varsayılan FP32 master ağırlıklar + BF16 autocast",
          "        tokenizer = AutoTokenizer.from_pretrained('HuggingFaceTB/SmolLM2-135M')",
          "        cfg = LlamaConfig(",
          "            vocab_size=len(tokenizer), hidden_size=768, intermediate_size=2048,",
          "            num_hidden_layers=12, num_attention_heads=12, num_key_value_heads=4,",
          "            max_position_embeddings=2048, tie_word_embeddings=True,",
          "        )",
          "        model = LlamaForCausalLM(cfg).cuda()",
          "        lr = 6e-4",
          "        stream = load_dataset('HuggingFaceFW/fineweb-edu', name='sample-10BT', split='train', streaming=True).select_columns(['text'])",
          "",
          "    optimizer = torch.optim.AdamW(model.parameters(), lr=lr, betas=(0.9, 0.95), weight_decay=0.1, fused=True)",
          "    warmup_steps = max(1, int(max_steps * 0.05))",
          "    decay_start = int(max_steps * 0.85)",
          "    min_lr = lr * 0.1",
          "",
          "    def get_lr(step_idx: int) -> float:",
          "        if step_idx < warmup_steps:",
          "            return lr * (step_idx + 1) / warmup_steps",
          "        if step_idx < decay_start:",
          "            return lr",
          "        progress = (step_idx - decay_start) / max(1, max_steps - decay_start)",
          "        return lr - progress * (lr - min_lr)",
          "",
          "    seq_len, micro_bs, grad_accum = 1024, 8, 8  # Efektif 65.5K token / adım",
          "    buf, it = [], iter(stream)",
          "",
          "    def next_packed_batch():",
          "        nonlocal buf, it",
          "        while len(buf) < micro_bs * seq_len:",
          "            try:",
          "                doc = next(it)['text']",
          "            except StopIteration:",
          "                it = iter(stream)",
          "                doc = next(it)['text']",
          "            buf.extend(tokenizer.encode(doc, add_special_tokens=False) + [tokenizer.eos_token_id])",
          "        chunk = torch.tensor(buf[:micro_bs * seq_len], dtype=torch.long).view(micro_bs, seq_len).cuda()",
          "        buf = buf[micro_bs * seq_len:]",
          "        return chunk",
          "",
          "    model.train()",
          "    for step in range(1, max_steps + 1):",
          "        cur_lr = get_lr(step - 1)",
          "        for pg in optimizer.param_groups:",
          "            pg['lr'] = cur_lr",
          "        optimizer.zero_grad(set_to_none=True)",
          "        total_loss = 0.0",
          "        for _ in range(grad_accum):",
          "            x = next_packed_batch()",
          "            with torch.amp.autocast('cuda', dtype=torch.bfloat16):",
          "                loss = model(input_ids=x, labels=x).loss / grad_accum",
          "            loss.backward()",
          "            total_loss += loss.item()",
          "        torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)",
          "        optimizer.step()",
          "        if step % 50 == 0:",
          "            print(f'[Modal {mode.upper()}] Step {step}/{max_steps} | Loss: {total_loss:.3f} | LR: {cur_lr:.1e}')",
          "        if step % 500 == 0 or step == max_steps:",
          "            out_dir = f'/checkpoints/my-slm-{mode}-step{step}'",
          "            model.save_pretrained(out_dir)",
          "            tokenizer.save_pretrained(out_dir)",
          "            vol.commit()",
          "",
          "@app.local_entrypoint()",
          "def main(mode: str = 'cpt', max_steps: int = 2000):",
          "    run_pretrain_or_cpt.remote(mode=mode, max_steps=max_steps)",
          "'''",
          "",
          "with open('modal_pretrain_125m.py', 'w', encoding='utf-8') as f:",
          "    f.write(modal_script)",
          "",
          "print('\\nmodal_pretrain_125m.py dosyası oluşturuldu!')",
          "print('Yerel makinenizde çalıştırmak için: pip install modal && modal setup && modal run modal_pretrain_125m.py --mode cpt')"
        ].join("\n")
      }
    ],
    checklist: [
      { id: "lab-1", text: "GPU çalışma zamanını (T4) açtım ve otomatik mixed precision (fp16/bf16) algılamasını doğruladım" },
      { id: "lab-2", text: "Data packing sonrası padding israfının %0.00 olduğunu gördüm" },
      { id: "lab-3", text: "Pretraining döngüsünde loss'un ~8.3'ten 3.0'ın altına düştüğünü ve text generation çıktısının anlamlandığını gözlemledim" },
      { id: "lab-4", text: "my-slm-base checkpoint klasörünü ve modal_pretrain_125m.py bulut scriptini başarıyla oluşturdum" }
    ]
  },

  exercises: [
    {
      id: "ex-1",
      type: "mcq",
      difficulty: "Core",
      question: "Chinchilla kuralı 125M parametreli bir model için ~2.5 milyar token önermesine rağmen, SmolLM2-135M ve Qwen3-0.6B gibi modern SLM'ler neden yüzlerce milyar hatta trilyonlarca token ile 'over-train' edilir?",
      hint: "Eğitimin tek seferlik maliyeti ile inference sırasındaki sürekli servis maliyetini karşılaştırın.",
      options: [
        "Çünkü modern GPU'lar 2.5 milyar token'dan az veriyle çalışamaz.",
        "Eğitimde tek seferlik daha fazla hesaplama harcayarak küçücük bir modele maksimum zeka sığdırmak ve böylece inference sırasında çok daha ucuz ve hızlı servis sunmak için.",
        "Tokenizer vocabulary'sindeki token'ları ezberlemek için en az 1 trilyon token zorunlu olduğu için.",
        "Chinchilla kuralı yalnızca görüntü modellerinde geçerli olduğu için."
      ],
      correctIndex: 1,
      explanation: "Over-training tek seferlik eğitim faturasını artırsa da, aynı 135M–600M parametre zarfında çok daha akıllı bir model ortaya çıkarır. Model production'da milyonlarca istek alırken küçük boyutu sayesinde çok düşük VRAM ve latency ile servis edilir."
    },
    {
      id: "ex-2",
      type: "mcq",
      difficulty: "Scenario",
      question: "Bir Türk bankası elindeki 120 milyon token'lık güncel bankacılık mevzuatı ve prosedür metinlerini bilen bir SLM istiyor; GPU bütçesi yaklaşık $300. En doğru mühendislik stratejisi hangisidir?",
      hint: "120M token from-scratch pretraining için yeterli mi, yoksa open-weight bir base model üzerine ekleme yaparken genel bilgiyi korumak mı gerekir?",
      options: [
        "125M parametreli bir modeli sıfırdan yalnızca bu 120M token ile 50 epoch eğitmek.",
        "Qwen/Qwen3-0.6B-Base gibi güçlü bir open-weight base modelle başlayıp düşük LR (ör. 2e-5) ve %20–30 genel Türkçe replay buffer verisiyle continued pretraining (CPT) yapmak.",
        "Hiç replay buffer kullanmadan 1e-3 gibi çok yüksek learning rate ile sadece mevzuat metinlerini eğitmek.",
        "Model ağırlıklarını hiç güncellemeden 120M token'lık mevzuatın tamamını system prompt içine yapıştırmaya çalışmak."
      ],
      correctIndex: 1,
      explanation: "120M token sıfırdan akıcı bir dil modeli eğitmek için çok yetersizdir (overfitting olur). Güçlü bir open-weight base model üzerinde düşük LR ve %20–30 genel Türkçe replay buffer ile CPT yapmak, hem banka terminolojisini kazandırır hem de catastrophic forgetting'i önler."
    },
    {
      id: "ex-3",
      type: "mcq",
      difficulty: "Debugging",
      question: "Ücretsiz Colab T4 GPU'sunda kendi pretraining döngünüzü başlattınız; ancak bfloat16 zorladığınız ve gradient clipping eklemediğiniz için 15. adımda loss bir anda NaN oldu. İlk yapmanız gereken en doğru düzeltme hangisidir?",
      hint: "T4 GPU'su Turing mimarisidir ve donanımsal bfloat16 desteği yoktur.",
      options: [
        "Dataset'teki uzun dokümanları kısaltıp seq_len değerini yarıya indirmek; böylece BF16 taşması kendiliğinden düzelir.",
        "T4 için float16 + torch.amp.GradScaler kullanmak, clip_grad_norm_(1.0) eklemek ve learning rate'te warmup olduğundan emin olmak.",
        "Batch size'ı küçültüp learning rate'i 5 kat artırarak loss'un NaN bölgesinden hızlıca çıkmasını sağlamak.",
        "Optimizer'ı AdamW'den SGD'ye çevirip bfloat16 kullanımına aynı şekilde devam etmek."
      ],
      correctIndex: 1,
      explanation: "Colab T4 donanımsal BF16 desteklemez; T4'te stabil mixed precision için FP16 ile birlikte GradScaler şarttır. Ayrıca clip_grad_norm_(1.0) ve başlangıç warmup adımı, gradient explosion kaynaklı NaN ve loss spike hatalarını önler."
    },
    {
      id: "ex-4",
      type: "mcq",
      difficulty: "Core",
      question: "Modern pretraining hatlarında data packing ve WSD (Warmup–Stable–Decay) LR schedule'ını birlikte kullanmanın en büyük pratik faydası nedir?",
      hint: "Pad token'ların GPU üzerindeki etkisini ve eğitimi uzatma esnekliğini düşünün.",
      options: [
        "Data packing padding israfını sıfırlayarak GPU'yu %100 gerçek token'la besler; WSD ise sabit (Stable) fazdaki herhangi bir checkpoint'ten toplam adım sayısını baştan kilitlemeden eğitime devam etme esnekliği sunar.",
        "Data packing modelin parametre sayısını ve KV Cache boyutunu yarıya indirir; WSD ise warmup adımını tamamen gereksiz kılar.",
        "Data packing eğitim sırasında validation loss takibine olan ihtiyacı ortadan kaldırır; WSD ise her adımda learning rate'i otomatik olarak artırır.",
        "Data packing yalnızca kısa cümlelerin tokenizer vocab size'ını küçültür; WSD ise toplam adım sayısını eğitim başlamadan kesinleştirmeyi zorunlu kılar."
      ],
      correctIndex: 0,
      explanation: "Data packing kısa belgeleri <eos> ile birleştirerek boş <pad> hesaplamasını yok eder. WSD LR schedule ise Cosine'ın aksine sabit fazda istediğiniz noktada durup sonradan yeni veriyle eğitime devam edebilmenizi ve en sonda kısa bir Decay fazıyla kaliteyi parlatmanızı sağlar."
    }
  ],

  keyTakeaways: [
    "Pretraining, milyarlarca next-token prediction adımından ibarettir; modern SLM'ler inference'ta ucuz ve hızlı çalışmak için Chinchilla kuralının çok ötesinde over-train edilir.",
    "Data packing (%0 padding), doğru mixed precision (A100/L4'te BF16, Colab T4'te FP16 + GradScaler), gradient accumulation ve WSD LR schedule modern eğitim mühendisliğinin dört temel direğidir.",
    "Kurumsal senaryoların %95'inde from-scratch pretraining yerine, open-weight bir base model (Qwen3-0.6B-Base / SmolLM2-135M) üzerine %15–30 genel veri replay buffer'lı continued pretraining (CPT) çok daha ucuz ve kalitelidir.",
    "Her zaman önce ücretsiz Colab T4'te küçük bir koşuyla pipeline'ı ve loss curve'ü doğrulayın, sonra aynı kodu Modal gibi bulut GPU'larda ölçekleyin."
  ]
};
