window.SLM_CHAPTERS = window.SLM_CHAPTERS || {};

window.SLM_CHAPTERS["ch04"] = {
  id: "ch04",
  number: 4,
  slug: "sft-lora",
  title: "SFT, LoRA, QLoRA ve Unsloth ile Kurumsal Asistan Eğitimi",
  subtitle: "Baz modeli tek bir ücretsiz Colab T4 GPU'da kurumsal talimatları izleyen akıllı bir asistana dönüştürme rehberi.",
  duration: "45 dk okuma + 30 dk Colab Lab",
  difficulty: "Orta",
  tags: ["SFT", "LoRA", "QLoRA", "ChatML", "TRL", "PEFT", "Unsloth"],
  prevChapterId: "ch03",
  nextChapterId: "ch05",

  bridgeFromPrev: "Önceki bölümde (Bölüm 3) pretraining ve CPT süreçlerini tamamladık; elimizde metin akışını tutarlı sürdürebilen bir baz model (my-slm-base veya açık kaynaklı Qwen/Qwen3-0.6B-Base) var. Ancak baz modele bir soru sorduğunuzda cevap vermek yerine yeni sorular türetmeye devam edebilir! Şimdi SFT, LoRA, QLoRA ve Unsloth ile onu talimatları eksiksiz uygulayan kurumsal bir asistana (my-slm-sft) dönüştüreceğiz.",
  bridgeToNext: "Bu bölümün sonunda kurumsal soruları doğru formatta yanıtlayan kendi LoRA adaptörümüzü (my-slm-sft) üreteceğiz. Ancak SFT tek başına 'hangi yanıt daha dürüst, daha güvenli veya şirket üslubuna daha uygun?' gibi ince tercih sınırlarını mükemmel çizemez; bir sonraki bölümde (Bölüm 5) DPO, SimPO, RLAIF ve GRPO ile asistanımızı hizalayacağız (my-slm-aligned).",

  objectives: [
    "Baz model ile asistan (instruct) model arasındaki davranış farkını ve SFT'nin neden şart olduğunu netleştirmek",
    "ChatML şablonları ve Assistant-Only Loss Masking ile modelin soruyu ezberlemek yerine sadece cevaptan öğrenmesini sağlamak",
    "LoRA'nın çalışma mantığını (r, lora_alpha, target_modules, rsLoRA, DoRA) ağır matris matematiği olmadan kavramak",
    "QLoRA (4-bit NF4 + Double Quantization) ile 1.7B–8B modelleri ücretsiz 16 GB Colab T4 GPU'da 0 TL'ye eğitebilmek",
    "Modern 2026 araç zincirini (TRL SFTConfig/SFTTrainer, PEFT ve Unsloth) gerçek Türkçe talimat verisiyle uçtan uca uygulamak"
  ],

  whyItMatters: {
    title: "Pratikte Ne İşe Yarar?",
    body: "Kurumsal SLM projelerinin %80'inde asıl sihir SFT + QLoRA aşamasında gerçekleşir. Sıfırdan pretraining için haftalarca A100 kiralamak yerine, güçlü bir açık modelin (Qwen3-0.6B, Qwen3-1.7B veya Qwen2.5-0.5B-Instruct) üzerine 1.000–5.000 kaliteli kurumsal örnek ile QLoRA uygulayarak birkaç dolarlık (veya ücretsiz Colab) maliyetle şirketinize özel JSON üreten, politika özetleyen ve müşteri sorularını çözen uzman bir asistan çıkarabilirsiniz."
  },

  sections: [
    {
      id: "sec-1",
      title: "Baz Modelden Asistana: Neden SFT Şarttır?",
      paragraphs: [
        "Bölüm 3'te eğittiğimiz <strong>baz model (base model)</strong> yalnızca tek bir görevde ustadır: önüne konulan belgeyi istatistiksel olarak en olası şekilde devam ettirmek. Ona <em>'Türkiye'de yıllık izin hakkı kaç gündür?'</em> yazdığınızda, internet üzerindeki test kitaplarını hatırlayıp cevabı vermek yerine <em>'2) Kıdem tazminatı hangi hallerde doğar? 3) İhbar süresi...'</em> diye yeni sorular sıralayabilir!",
        "<strong>SFT (Supervised Fine-Tuning / Denetimli İnce Ayar)</strong>, modele yepyeni bir dünya ansiklopedisi ezberletmekten çok, sahip olduğu bilgiyi <strong>sohbet ve görev çözme biçiminde sunmayı</strong> öğretir. Pretraining tüm hukuk kitaplarını okumaksa, SFT 'müvekkile kısa, nazik, maddeler halinde nasıl yanıt verilir ve nerede durulur?' stajıdır.",
        "Bu yüzden SFT aşamasında modelin davranışını birkaç bin özenle seçilmiş soru-cevap çifti bile çarpıcı biçimde değiştirebilir; çünkü temel dil zekası zaten ağırlıkların içinde hazırdır."
      ],
      comparisonTable: {
        headers: ["Özellik", "Baz Model (Base / CPT)", "Asistan Model (SFT / Instruct)"],
        rows: [
          ["Temel Alışkanlık", "Metni belge gibi devam ettirir", "Kullanıcı talimatını yerine getirir"],
          ["Soru Gelince Davranış", "Yeni soru üretebilir veya konuyu dağıtabilir", "Doğrudan yanıt verir ve yapılandırır"],
          ["Durma Bilinci", "Uzun metin akıtır", "Cevap bitince <|im_end|> ile temizce durur"],
          ["Gerekli Veri Ölçeği", "Milyarlarca token düz metin", "1.000 – 50.000 kaliteli soru-cevap çifti"]
        ]
      }
    },
    {
      id: "sec-2",
      title: "Chat Şablonları (ChatML) ve Assistant-Only Loss Masking",
      paragraphs: [
        "Modelin kimin konuştuğunu (sistem kuralı mı, kullanıcı mı, asistan mı?) şaşırmadan ayırt edebilmesi için özel rol ayırıcıları kullanırız. 2026 SLM dünyasında en yaygın standart <strong>ChatML</strong> şablonudur: her mesaj <code><|im_start|>rol</code> ile başlar ve <code><|im_end|></code> ile biter.",
        "Pratikte metinleri elinizle <code>'User: ' + soru + '\\nAssistant: '</code> diye birleştirmek yerine daima <code>tokenizer.apply_chat_template(...)</code> fonksiyonunu kullanmalısınız. Böylece hem eğitimde hem üretimde birebir aynı özel token'lar kullanılır.",
        "SFT'nin ikinci altın kuralı <strong>Assistant-Only Loss Masking</strong> (Yalnızca Asistan Yanıtından Hata Hesaplama) tekniğidir. Eğitim sırasında sistem talimatı ve kullanıcı sorusuna denk gelen token'ların hedef etiketleri <code>-100</code> olarak işaretlenir; PyTorch bu <code>-100</code> konumlarını tamamen görmezden gelir ve model yalnızca <strong>asistanın ürettiği cevaptaki</strong> hatalardan ders çıkarır!"
      ],
      callout: {
        type: "intuition",
        title: "Matematik Olmadan Sezgi: Sınav Kağıdı Kuralı",
        text: "Bir öğretmenin öğrencinin sınav kağıdını okurken soruyu değil yalnızca öğrencinin yazdığı cevabı puanladığını düşünün. Assistant-Only Loss Masking yapmazsanız, model kapasitesinin yarısını 500 kelimelik sistem prompt'unu ve kullanıcı sorularını ezberlemeye harcar; oysa bize gereken tek şey kusursuz asistan cevaplarıdır."
      },
      codeSnippet: {
        title: "ChatML Formatı ve Modern TRL'de Prompt/Completion Maskeleme",
        language: "python",
        code: [
          "# 1) Kullanıcı sorusunu ChatML ile hazırlayıp asistan başlangıcını ekle",
          "messages = [",
          "    {'role': 'system', 'content': 'Sen kısa ve net yanıt veren bir kurumsal asistansın.'},",
          "    {'role': 'user', 'content': 'Fatura itiraz süresi kaç gündür?'},",
          "]",
          "prompt = tokenizer.apply_chat_template(messages, tokenize=False, add_generation_prompt=True)",
          "# Çıktı: <|im_start|>system\\n...<|im_end|>\\n<|im_start|>user\\nFatura...<|im_end|>\\n<|im_start|>assistant\\n",
          "",
          "# 2) Sadece asistan cevabını completion olarak ver -> TRL prompt'u otomatik -100 ile maskeler!",
          "completion = 'Türk Ticaret Kanunu uyarınca fatura itiraz süresi teslimden itibaren 8 gündür.' + tokenizer.eos_token",
          "sft_sample = {'prompt': prompt, 'completion': completion}"
        ].join("\n")
      }
    },
    {
      id: "sec-3",
      title: "LoRA Sezgisi: Ansiklopediyi Baştan Basmadan Uzmanlaşmak",
      paragraphs: [
        "Eski yöntem olan <strong>Full Fine-Tuning</strong> sırasında modeldeki tüm parametreleri (ör. 1.7 milyar sayının tamamını) tek tek güncellersiniz. Bu işlem hem devasa GPU belleği ister hem de her müşteri/departman için diske gigabaytlarca ayrı model kopyası kaydetmenize yol açar.",
        "<strong>LoRA (Low-Rank Adaptation)</strong> bu sorunu dahice bir fikirle çözer: 1.000 sayfalık kalın bir kurumsal ansiklopediyi (orijinal baz ağırlıkları) tamamen dondurun ve matbaada baştan basmayın; bunun yerine yalnızca kritik sayfaların üzerine <strong>ince, şeffaf aydınger not katmanları</strong> yapıştırıp sadece o küçük notları eğitin!",
        "Küçük bir sayı örneğiyle farkı hemen görün: Modeldeki tek bir <code>2048 × 2048</code> ağırlık tablosu <strong>4.194.304</strong> parametre içerir. Rank <code>r = 16</code> ile bunu iki ince şerit halinde (<code>2048 × 16</code> ve <code>16 × 2048</code>) temsil ettiğimizde yalnızca <strong>65.536</strong> parametre eğitiriz — yani <strong>%98.4 daha az</strong> eğitilebilir ağırlık! Eğitim sonunda ortaya gigabaytlık model yerine yalnızca 20–50 MB'lık minik bir adaptör klasörü çıkar."
      ],
      bullets: [
        {
          label: "Rank (r):",
          text: "Şeffaf not kağıdının kapasitesidir. Basit üslup/ton uyarlaması için <code>r=8</code>–<code>16</code>, yeni alan bilgisi, karmaşık JSON şemaları veya kod için <code>r=32</code>–<code>64</code> seçilir."
        },
        {
          label: "lora_alpha:",
          text: "LoRA notlarının baz modele etki şiddetini ayarlayan ölçek katsayısıdır. 2026 pratik kuralı: <code>lora_alpha = 2 * r</code> (ör. <code>r=16</code> için <code>lora_alpha=32</code>) ile başlayın."
        },
        {
          label: "target_modules (Kritik 2026 Güncellemesi):",
          text: "Eski 2023 örnekleri sadece <code>q_proj, v_proj</code> hedeflerdi. Artık tüm doğrusal katmanları (<code>q_proj, k_proj, v_proj, o_proj, gate_proj, up_proj, down_proj</code> — veya kısaca <code>'all-linear'</code>) hedeflemek Full Fine-Tuning kalitesine çok yaklaşır."
        },
        {
          label: "rsLoRA ve DoRA (İleri Seçenekler):",
          text: "Yüksek rank'larda (<code>r ≥ 64</code>) istikrarı koruyan <code>use_rslora=True</code> ve ağırlığın yönü ile büyüklüğünü ayrı güncelleyerek küçük veri setlerinde kaliteyi artıran <code>use_dora=True</code> PEFT içinde tek parametrelik yükseltmelerdir."
        }
      ],
      interactiveWidgetId: "widget-lora-rank"
    },
    {
      id: "sec-4",
      title: "QLoRA (4-Bit NF4): Ücretsiz Colab T4'te 0 TL ile Fine-Tuning",
      paragraphs: [
        "LoRA eğitilen parametre sayısını %98 azaltır ama baz modelin kendisi yine de GPU belleğinde durmak zorundadır. Örneğin <code>Qwen/Qwen3-1.7B</code> modeli 16-bit'te ~3.4 GB, 7B bir model ise ~14 GB ağırlık tutar; aktivasyonlar ve optimizer da eklenince 16 GB'lık ücretsiz Colab T4 hızla <strong>CUDA Out-Of-Memory (OOM)</strong> hatasına düşer.",
        "<strong>QLoRA</strong> bu engeli iki zeki sıkıştırmayla aşar: Dondurulmuş baz ağırlıkları belleğe 16-bit yerine <strong>4-bit NF4 (NormalFloat4)</strong> formatında yükler (ağırlık belleğini ~4× küçültür!) ve <strong>Double Quantization</strong> ile sıkıştırma katsayılarını da sıkıştırır. Hesaplama anında yalnızca o anki katman geçici olarak 16-bit'e açılır; sadece minicik LoRA adaptörleri 16-bit hassasiyetle güncellenir.",
        "Pratik sonuç inanılmazdır: <code>Qwen/Qwen3-0.6B</code> ve <code>Qwen/Qwen3-1.7B</code> modelleri ücretsiz Colab T4'te sadece 1–3 GB VRAM ile rahatça fine-tune edilir; hatta 7B–8B modeller bile <code>gradient_checkpointing=True</code> ve <code>paged_adamw_8bit</code> optimizer ile tek bir ücretsiz 16 GB T4'e sığar! Bulut GPU'da bile çoğu kurumsal SFT koşusu <strong>$5–$20'ın altında</strong> tamamlanır."
      ],
      comparisonTable: {
        headers: ["Yöntem (Qwen3-1.7B için)", "Yaklaşık VRAM", "Eğitilen Parametre", "Çıktı Boyutu", "Ücretsiz T4 (16 GB)"],
        rows: [
          ["Full Fine-Tuning (16-bit)", "~28 – 34 GB", "%100 (1.7B)", "~3.4 GB", "Sığmaz (OOM)"],
          ["LoRA (16-bit Baz + r=16)", "~7 – 9 GB", "~%1.2 (20M)", "~40 MB adaptör", "Sığar (orta batch)"],
          ["QLoRA (4-bit NF4 + r=16)", "~3 – 4.5 GB", "~%1.2 (20M)", "~40 MB adaptör", "Çok Rahat Sığar!"]
        ]
      },
      callout: {
        type: "tip",
        title: "Üretimde Sıfır Gecikme İçin: merge_and_unload() veya Multi-LoRA",
        text: "Eğitim bitince elinizdeki 40 MB'lık adaptörü isterseniz <code>model.merge_and_unload()</code> ile 16-bit baz modele birleştirip sıfır ek gecikmeyle tek model gibi servis edebilirsiniz. Ya da aynı baz modelin üzerinde İK, Hukuk ve Teknik Destek için 3 ayrı küçük LoRA adaptörünü vLLM ile anlık değiştirebilirsiniz (Multi-LoRA)."
      }
    },
    {
      id: "sec-5",
      title: "SFT Veri Mühendisliği ve Sentetik Damıtma (Kalite > Miktar)",
      paragraphs: [
        "SFT'de acemilerle kıdemli mühendisleri ayıran tek bir ilke vardır: <strong>1.000 tertemiz, tutarlı 'altın örnek', gürültülü ve çelişkili 50.000 örnekten açık ara daha iyi asistan üretir.</strong> Model eğitim setinizdeki her tutarsız üslubu, boş yanıtı veya hatalı bilgiyi ışık hızıyla kopyalar.",
        "Hızlı başlangıç ve Türkçe/çok dilli kıyaslama için doğrulanmış açık veri setlerinden yararlanabilirsiniz: <code>merve/turkish_instructions</code> (Türkçe talimat-giriş-çıktı çiftleri) ve Hugging Face ekibinin çok turlu sohbet koleksiyonu <code>HuggingFaceTB/smol-smoltalk</code> (veya tam sürümü <code>HuggingFaceTB/smoltalk</code>) mükemmel başlangıç taşlarıdır.",
        "Peki elinizde henüz şirket içi soru-cevap verisi yoksa? 2026'nın en etkili kurumsal tekniği <strong>Sentetik Veri Damıtma (Synthetic Data Distillation)</strong> yaklaşımıdır: Şirket PDF ve wiki dokümanlarınızı güçlü bir öğretmen modele verip her bölümden 5 gerçekçi çalışan/müşteri sorusu ve dokümana dayalı cevap taslağı üretir, ardından tekrar/format filtreleri ve <strong>insan uzman onayı</strong> ile altın SFT setinize dönüştürürsünüz."
      ],
      bullets: [
        {
          label: "Dinamik Kolon Kontrolü:",
          text: "Açık veri setlerinde kolon adları (ör. <code>talimat</code>, <code>giriş</code>, <code>çıktı</code>) Türkçe karakter içerebilir veya güncellenebilir; kodunuzda daima <code>ds.column_names</code> inceleyip boş/kısa satırları eleyin."
        },
        {
          label: "Altın Karışım Oranı (%70 / %30):",
          text: "Sadece dar bir görev (ör. sadece JSON çıkarma) ile eğitirseniz model genel sohbeti ve 'bilmiyorum' demeyi unutur. Karışıma %20–30 genel kaliteli sohbet ve reddetme örnekleri ekleyin."
        },
        {
          label: "Overfitting Alarmı:",
          text: "SFT genellikle <strong>1–3 epoch</strong> arasında zirveye ulaşır. Val loss yükselmeye başlarken train loss 0.2'ye iniyorsa model ezberliyordur; hemen epoch'u düşürün veya veriyi çeşitlendirin."
        }
      ],
      callout: {
        type: "warning",
        title: "Chat Template ve EOS Token Tuzağı",
        text: "SFT sonrası asistanınız soruyu doğru yanıtlıyor ama durmayıp kendi kendine 'Kullanıcı: ... Asistan: ...' diye devam ediyorsa %99 ihtimalle iki sorundan biri vardır: ya eğitim verisinde cevap sonuna <code>eos_token</code> / <code><|im_end|></code> eklenmemiştir ya da eğitim ile çıkarım (inference) şablonları birbiriyle uyuşmuyordur."
      }
    },
    {
      id: "sec-6",
      title: "2026 SOTA Araç Zinciri: TRL + PEFT ve Unsloth Turbo",
      paragraphs: [
        "Pratikte kimse QLoRA eğitim döngüsünü sıfırdan yazmaz. Hugging Face ekosisteminin modern üçlüsü — <code>bitsandbytes</code> (4-bit NF4), <code>peft</code> (LoRA adaptörleri) ve <code>trl</code> (<code>SFTConfig</code> + <code>SFTTrainer</code>) — şeffaf, kararlı ve her donanımda çalışan endüstri standardıdır.",
        "Eğitim süresini yarıya indirmek ve VRAM'den ekstra %60 tasarruf etmek istediğinizde sahneye <strong>Unsloth</strong> çıkar. Unsloth, Triton ile elle optimize edilmiş özel GPU çekirdekleri (fused RoPE, RMSNorm ve cross-entropy) kullanır; doğrudan <code>trl.SFTTrainer</code> ile uyumludur ve ücretsiz T4 üzerinde bile <strong>~2× daha hızlı</strong> çalışır.",
        "Dikkat edilmesi gereken güncel bir 2025–2026 API notu: İnternetteki eski rehberlerde göreceğiniz <code>SFTTrainer(..., tokenizer=tokenizer, max_seq_length=512)</code> sözdizimi modern <code>trl</code> sürümlerinde kaldırıldı/taşındı. Güncel doğru kalıp, hiperparametreleri <code>SFTConfig</code> içine koymak ve eğitmen nesnesine <code>processing_class=tokenizer</code> geçirmektir."
      ],
      codeSnippet: {
        title: "Unsloth ile 2× Hızlı QLoRA Drop-In Değişimi (TRL Uyumlu)",
        language: "python",
        code: [
          "from unsloth import FastLanguageModel",
          "from trl import SFTTrainer, SFTConfig",
          "",
          "# 1) Modeli 4-bit + optimize Triton çekirdekleriyle yükle (~2x hız, ~%60 az VRAM)",
          "model, tokenizer = FastLanguageModel.from_pretrained(",
          "    model_name='Qwen/Qwen3-1.7B',",
          "    max_seq_length=2048,",
          "    load_in_4bit=True,",
          ")",
          "",
          "# 2) Tüm linear katmanlara LoRA + optimize gradient checkpointing ekle",
          "model = FastLanguageModel.get_peft_model(",
          "    model,",
          "    r=16, lora_alpha=32, lora_dropout=0,",
          "    target_modules=['q_proj', 'k_proj', 'v_proj', 'o_proj', 'gate_proj', 'up_proj', 'down_proj'],",
          "    use_gradient_checkpointing='unsloth',",
          ")",
          "# Sonrasında birebir aynı trl.SFTTrainer(..., processing_class=tokenizer) ile eğitin!"
        ].join("\n")
      },
      callout: {
        type: "tooling",
        title: "Colab Lab Stratejimiz: Önce Evrensel TRL+PEFT, Bonus Olarak Unsloth",
        text: "Aşağıdaki Colab Lab'da tüm Colab sürümlerinde sıfır sürprizle çalışan saf <code>TRL + PEFT + bitsandbytes</code> QLoRA hattını canlı çalıştırıp <code>my-slm-sft</code> adaptörünüzü üreteceksiniz. 7. hücrede ise Unsloth turbo eğitim scriptini (<code>unsloth_sft_turbo.py</code>) ve üretim için merge scriptini (<code>merge_lora_adapter.py</code>) hazır dosya olarak alacaksınız!"
      }
    }
  ],

  colabLab: {
    title: "Colab Lab: QLoRA SFT ile Türkçe Kurumsal Asistan Eğitimi (TRL + PEFT + Unsloth)",
    summary: "Tek satırlık değişkenle Qwen/Qwen3-0.6B (veya Qwen/Qwen2.5-0.5B-Instruct / Bölüm 3'teki my-slm-base) modelini 4-bit NF4 QLoRA ile yükleyecek, merve/turkish_instructions (veya HuggingFaceTB/smol-smoltalk) üzerinde modern TRL SFTTrainer + Assistant-Only Loss Masking ile fine-tune edecek, Önce/Sonra çıktıları karşılaştıracak ve Bölüm 5'e devredilecek my-slm-sft adaptörünü kaydedeceksiniz.",
    notebookFile: "notebooks/04_sft_lora_qlora_unsloth.ipynb",
    gpuRecommendation: "Ücretsiz Google Colab T4 (16 GB VRAM) — ~6–10 dk",
    estimatedCost: "Ücretsiz (Colab Free T4) / 1.7B–8B Bulut Koşusu: Modal L4/A100 (~$1–$8)",
    datasetsUsed: [
      {
        name: "merve/turkish_instructions",
        url: "https://huggingface.co/datasets/merve/turkish_instructions",
        role: "Türkçe talimat-giriş-çıktı çiftleriyle (dinamik kolon algılamalı) SFT eğitimi"
      },
      {
        name: "HuggingFaceTB/smol-smoltalk",
        url: "https://huggingface.co/datasets/HuggingFaceTB/smol-smoltalk",
        role: "Tek satırla seçilebilen yüksek kaliteli çok turlu sohbet SFT alternatifi"
      }
    ],
    setupSteps: [
      "Google Colab'e (colab.research.google.com) gidin ve notebooks/04_sft_lora_qlora_unsloth.ipynb dosyasını yükleyin (veya yeni notebook açın).",
      "Menüden Runtime → Change runtime type → T4 GPU seçin (4-bit QLoRA için CUDA GPU önerilir).",
      "1. hücrede isterseniz MODEL_ID veya DATASET_CHOICE değişkenini değiştirin; ardından tüm hücreleri sırayla çalıştırıp Önce/Sonra asistan cevaplarını karşılaştırın."
    ],
    cells: [
      {
        id: "cell-1",
        title: "Adım 1: Modern 2026 SFT Kütüphanelerini Kur ve Model/Veri Seç",
        explanation: "TRL, PEFT, BitsAndBytes ve Transformers kütüphanelerini kurar; tek satırdan model (Qwen3-0.6B / Qwen2.5-0.5B-Instruct / my-slm-base) ve veri seti seçimi ile GPU hassasiyetini ayarlar.",
        code: [
          "!pip install -q -U transformers datasets peft trl bitsandbytes accelerate",
          "",
          "import inspect, os, torch",
          "",
          "# --- TEK SATIRLA DEĞİŞTİREBİLİRSİNİZ ---",
          "MODEL_ID = 'Qwen/Qwen3-0.6B'            # Alternatifler: 'Qwen/Qwen2.5-0.5B-Instruct', 'Qwen/Qwen3-0.6B-Base', 'Qwen/Qwen3-1.7B'",
          "DATASET_CHOICE = 'turkish'              # 'turkish' -> merve/turkish_instructions | 'smoltalk' -> HuggingFaceTB/smol-smoltalk",
          "MAX_TRAIN_SAMPLES = 800                 # Colab T4'te ~5-7 dk için ideal (tam eğitim için artırabilirsiniz)",
          "OUTPUT_DIR = './my-slm-sft'             # Bölüm 5'e (DPO/GRPO) devredilecek adaptör klasörü",
          "",
          "has_cuda = torch.cuda.is_available()",
          "use_bf16 = torch.cuda.is_available() and (torch.cuda.get_device_capability()[0] >= 8)",
          "compute_dtype = torch.bfloat16 if use_bf16 else (torch.float16 if has_cuda else torch.float32)",
          "",
          "print(f'Seçilen Model: {MODEL_ID} | Veri: {DATASET_CHOICE}')",
          "if has_cuda:",
          "    print(f'GPU: {torch.cuda.get_device_name(0)} | VRAM: {torch.cuda.get_device_properties(0).total_memory / 1e9:.1f} GB | Dtype: {compute_dtype}')",
          "else:",
          "    print('UYARI: GPU bulunamadı, CPU modunda küçük test çalışacaktır. Colab T4 GPU açmanız önerilir!')"
        ].join("\n")
      },
      {
        id: "cell-2",
        title: "Adım 2: Tokenizer'ı Yükle, Veri Setini Dinamik İncele ve ChatML Prompt/Completion Oluştur",
        explanation: "merve/turkish_instructions kolonlarını (talimat/giriş/çıktı) dinamik ve güvenli biçimde okur, gürültülü satırları temizler ve Assistant-Only Loss Masking için prompt + completion çiftlerine çevirir.",
        code: [
          "from datasets import load_dataset",
          "from transformers import AutoTokenizer",
          "",
          "tokenizer = AutoTokenizer.from_pretrained(MODEL_ID)",
          "if tokenizer.pad_token is None:",
          "    tokenizer.pad_token = tokenizer.eos_token",
          "# Qwen3-0.6B-Base gibi modellerde eos_token == pad_token olmasını (EOS maskeleme tuzağını) önle",
          "if tokenizer.eos_token == tokenizer.pad_token and '<|im_end|>' in tokenizer.get_vocab():",
          "    tokenizer.eos_token = '<|im_end|>'",
          "tokenizer.padding_side = 'right'  # SFT eğitimi için sağdan padding",
          "",
          "# Baz bir model (ör. Qwen3-0.6B-Base veya my-slm-base) seçildiyse güvenli ChatML şablonu tanımla",
          "if not tokenizer.chat_template:",
          "    tokenizer.chat_template = (",
          "        \"{% for m in messages %}\"",
          "        \"<|im_start|>{{ m['role'] }}\\n{{ m['content'] }}<|im_end|>\\n\"",
          "        \"{% endfor %}\"",
          "        \"{% if add_generation_prompt %}<|im_start|>assistant\\n{% endif %}\"",
          "    )",
          "",
          "SYSTEM_PROMPT = 'Sen net, güvenilir ve doğal Türkçe ile yanıt veren yardımcı bir kurumsal yapay zeka asistanısın.'",
          "",
          "def apply_chat_prompt(messages):",
          "    try:",
          "        return tokenizer.apply_chat_template(",
          "            messages, tokenize=False, add_generation_prompt=True, enable_thinking=False",
          "        )",
          "    except TypeError:",
          "        return tokenizer.apply_chat_template(messages, tokenize=False, add_generation_prompt=True)",
          "",
          "def pick_col(columns, candidates):",
          "    norm_map = {c.lower().strip(): c for c in columns}",
          "    for cand in candidates:",
          "        if cand in norm_map:",
          "            return norm_map[cand]",
          "    return None",
          "",
          "if DATASET_CHOICE == 'turkish':",
          "    raw_ds = load_dataset('merve/turkish_instructions', split='train')",
          "    print('Veri seti kolonları:', raw_ds.column_names)",
          "    col_inst = pick_col(raw_ds.column_names, ['talimat', 'instruction', 'prompt', 'soru'])",
          "    col_inp = pick_col(raw_ds.column_names, ['giriş', 'giris', 'input', 'context'])",
          "    col_out = pick_col(raw_ds.column_names, ['çıktı', 'cikti', 'output', 'response', 'cevap'])",
          "    assert col_inst and col_out, f'Beklenen kolonlar bulunamadı: {raw_ds.column_names}'",
          "    print(f'Eşleşen kolonlar -> talimat={col_inst!r}, giriş={col_inp!r}, çıktı={col_out!r}')",
          "",
          "    def to_prompt_completion(row):",
          "        inst = str(row.get(col_inst) or '').strip()",
          "        inp = str(row.get(col_inp) or '').strip() if col_inp else ''",
          "        ans = str(row.get(col_out) or '').strip()",
          "        user_text = f'{inst}\\n\\nEk Bilgi:\\n{inp}' if inp else inst",
          "        msgs = [{'role': 'system', 'content': SYSTEM_PROMPT}, {'role': 'user', 'content': user_text}]",
          "        return {",
          "            'prompt': apply_chat_prompt(msgs),",
          "            'completion': ans + (tokenizer.eos_token or ''),",
          "            '_valid': len(inst) >= 5 and len(ans) >= 15,",
          "        }",
          "else:",
          "    raw_ds = load_dataset('HuggingFaceTB/smol-smoltalk', split='train[:3000]')",
          "    print('Veri seti kolonları:', raw_ds.column_names)",
          "",
          "    def to_prompt_completion(row):",
          "        msgs = row.get('messages', [])",
          "        if len(msgs) < 2 or msgs[-1].get('role') != 'assistant':",
          "            return {'prompt': '', 'completion': '', '_valid': False}",
          "        ans = str(msgs[-1].get('content') or '').strip()",
          "        return {",
          "            'prompt': apply_chat_prompt(msgs[:-1]),",
          "            'completion': ans + (tokenizer.eos_token or ''),",
          "            '_valid': len(ans) >= 15,",
          "        }",
          "",
          "subset = raw_ds.shuffle(seed=42).select(range(min(len(raw_ds), MAX_TRAIN_SAMPLES + 250)))",
          "formatted = subset.map(to_prompt_completion, remove_columns=raw_ds.column_names)",
          "formatted = formatted.filter(lambda x: x['_valid']).remove_columns(['_valid'])",
          "",
          "split = formatted.train_test_split(test_size=min(80, max(10, len(formatted) // 10)), seed=42)",
          "train_ds = split['train'].select(range(min(len(split['train']), MAX_TRAIN_SAMPLES if has_cuda else 40)))",
          "eval_ds = split['test'].select(range(min(len(split['test']), 80 if has_cuda else 10)))",
          "",
          "print(f'Hazır örnekler -> Eğitim: {len(train_ds)} | Doğrulama: {len(eval_ds)}')",
          "print('\\n--- ÖRNEK PROMPT (Maskelenen -100 Kısım) ---')",
          "print(train_ds[0]['prompt'][:260])",
          "print('--- ÖRNEK COMPLETION (Loss Hesaplanan Asistan Cevabı) ---')",
          "print(train_ds[0]['completion'][:260])"
        ].join("\n")
      },
      {
        id: "cell-3",
        title: "Adım 3: Modeli 4-Bit NF4 QLoRA ile Yükle ve Eğitim Öncesi Yanıtları Kaydet",
        explanation: "BitsAndBytesConfig (4-bit NF4 + Double Quantization) ile modeli minimum VRAM ile belleğe alır ve aynı 3 kurumsal/Türkçe test sorusu için eğitim öncesi cevapları saklar.",
        code: [
          "from transformers import AutoModelForCausalLM, BitsAndBytesConfig",
          "from peft import prepare_model_for_kbit_training",
          "",
          "if has_cuda:",
          "    bnb_config = BitsAndBytesConfig(",
          "        load_in_4bit=True,",
          "        bnb_4bit_quant_type='nf4',",
          "        bnb_4bit_use_double_quant=True,",
          "        bnb_4bit_compute_dtype=compute_dtype,",
          "    )",
          "    model = AutoModelForCausalLM.from_pretrained(",
          "        MODEL_ID,",
          "        quantization_config=bnb_config,",
          "        torch_dtype=compute_dtype,",
          "        device_map='auto',",
          "        attn_implementation='sdpa',",
          "    )",
          "    print(f'4-Bit NF4 model yüklendi | GPU VRAM kullanımı: {torch.cuda.memory_allocated() / 1e9:.2f} GB')",
          "else:",
          "    model = AutoModelForCausalLM.from_pretrained(MODEL_ID, torch_dtype=torch.float32)",
          "    print('CPU modunda model yüklendi.')",
          "",
          "TEST_QUESTIONS = [",
          "    'Bir şirkette yeni işe başlayan yazılımcı için ilk hafta yapılacak 3 temel adımı maddeler halinde yaz.',",
          "    'Müşteriye geciken kargo için kısa, nazik ve çözüm odaklı bir özür e-postası taslağı hazırla.',",
          "    'Veri gizliliği açısından şirket içi SLM kullanmanın bulut API kullanmaya göre 2 avantajını özetle.',",
          "]",
          "",
          "@torch.no_grad()",
          "def ask_assistant(active_model, question, max_new_tokens=140):",
          "    active_model.eval()",
          "    active_model.config.use_cache = True",
          "    msgs = [{'role': 'system', 'content': SYSTEM_PROMPT}, {'role': 'user', 'content': question}]",
          "    prompt_text = apply_chat_prompt(msgs)",
          "    inputs = tokenizer(prompt_text, return_tensors='pt').to(active_model.device)",
          "    with torch.amp.autocast('cuda', dtype=compute_dtype, enabled=torch.cuda.is_available()):",
          "        out = active_model.generate(",
          "            **inputs,",
          "            max_new_tokens=max_new_tokens,",
          "            do_sample=True,",
          "            temperature=0.4,",
          "            top_p=0.9,",
          "            pad_token_id=tokenizer.eos_token_id,",
          "        )",
          "    reply_ids = out[0][inputs['input_ids'].shape[1]:]",
          "    return tokenizer.decode(reply_ids, skip_special_tokens=True).strip()",
          "",
          "before_answers = []",
          "print('=== EĞİTİM ÖNCESİ YANITLAR ===')",
          "for i, q in enumerate(TEST_QUESTIONS, 1):",
          "    ans = ask_assistant(model, q)",
          "    before_answers.append(ans)",
          "    print(f'\\n[Soru {i}] {q}')",
          "    print(f'[ÖNCE ] {ans}')",
          "",
          "# 4-bit modeli QLoRA eğitimine hazırla (gradient checkpointing + layer norm kararlılığı)",
          "if has_cuda:",
          "    model = prepare_model_for_kbit_training(model, use_gradient_checkpointing=True)",
          "model.config.use_cache = False"
        ].join("\n")
      },
      {
        id: "cell-4",
        title: "Adım 4: LoRA Adaptör Yapılandırması (r=16, lora_alpha=32, Tüm Linear Katmanlar)",
        explanation: "2026 en iyi pratiğine uygun olarak yalnızca q_proj/v_proj değil tüm dikkat ve MLP doğrusal katmanlarını hedefleyen LoraConfig nesnesini kurar.",
        code: [
          "from peft import LoraConfig",
          "",
          "lora_config = LoraConfig(",
          "    r=16,",
          "    lora_alpha=32,          # Pratik kural: alpha = 2 * r",
          "    lora_dropout=0.05,",
          "    bias='none',",
          "    task_type='CAUSAL_LM',",
          "    target_modules=[",
          "        'q_proj', 'k_proj', 'v_proj', 'o_proj',",
          "        'gate_proj', 'up_proj', 'down_proj',",
          "    ],",
          "    # İleri denemeler için: use_rslora=True veya use_dora=True açabilirsiniz",
          ")",
          "print('LoRA konfigürasyonu hazır:', lora_config.target_modules)"
        ].join("\n")
      },
      {
        id: "cell-5",
        title: "Adım 5: Modern TRL (SFTConfig + SFTTrainer) ile QLoRA SFT Eğitimi",
        explanation: "Modern TRL SFTConfig ve SFTTrainer(processing_class=tokenizer) API'si ile Assistant-Only Loss Masking açık şekilde QLoRA ince ayarını yürütür ve my-slm-sft adaptörünü kaydeder.",
        code: [
          "from trl import SFTConfig, SFTTrainer",
          "",
          "# Farklı TRL 0.15 - 0.22+ sürümlerine otomatik uyumlu SFTConfig argüman sözlüğü",
          "sft_params = inspect.signature(SFTConfig.__init__).parameters",
          "sft_kwargs = dict(",
          "    output_dir=OUTPUT_DIR,",
          "    num_train_epochs=1,",
          "    per_device_train_batch_size=4 if has_cuda else 2,",
          "    gradient_accumulation_steps=4 if has_cuda else 2,",
          "    learning_rate=2e-4,",
          "    lr_scheduler_type='cosine',",
          "    warmup_ratio=0.05,",
          "    logging_steps=10,",
          "    eval_steps=25,",
          "    save_strategy='no',",
          "    bf16=use_bf16,",
          "    fp16=(has_cuda and not use_bf16),",
          "    optim='paged_adamw_8bit' if has_cuda else 'adamw_torch',",
          "    gradient_checkpointing=has_cuda,",
          "    gradient_checkpointing_kwargs={'use_reentrant': False} if has_cuda else None,",
          "    report_to='none',",
          ")",
          "sft_kwargs['eval_strategy' if 'eval_strategy' in sft_params else 'evaluation_strategy'] = 'steps'",
          "",
          "if 'max_length' in sft_params:",
          "    sft_kwargs['max_length'] = 512",
          "elif 'max_seq_length' in sft_params:",
          "    sft_kwargs['max_seq_length'] = 512",
          "",
          "if 'completion_only_loss' in sft_params:",
          "    sft_kwargs['completion_only_loss'] = True  # Kullanıcı sorusunu -100 ile maskele!",
          "",
          "sft_config = SFTConfig(**{k: v for k, v in sft_kwargs.items() if v is not None})",
          "",
          "trainer = SFTTrainer(",
          "    model=model,",
          "    args=sft_config,",
          "    train_dataset=train_ds,",
          "    eval_dataset=eval_ds,",
          "    processing_class=tokenizer,",
          "    peft_config=lora_config,",
          ")",
          "",
          "trainer.model.print_trainable_parameters()",
          "train_result = trainer.train()",
          "print(f'\\nEğitim tamamlandı | Son Train Loss: {train_result.training_loss:.4f}')",
          "",
          "trainer.save_model(OUTPUT_DIR)",
          "tokenizer.save_pretrained(OUTPUT_DIR)",
          "print(f'Adaptör kaydedildi -> {OUTPUT_DIR}')"
        ].join("\n")
      },
      {
        id: "cell-6",
        title: "Adım 6: Önce vs. Sonra Asistan Karşılaştırması ve Adaptör Boyutu Kontrolü",
        explanation: "Aynı 3 soruyu fine-tune edilen my-slm-sft modeline sorar, eğitim öncesi yanıtlarla yan yana kıyaslar ve diske kaydedilen adaptörün sadece birkaç on MB tuttuğunu doğrular.",
        code: [
          "print('=== ÖNCE vs. SONRA KARŞILAŞTIRMASI (my-slm-sft) ===')",
          "for i, (q, before) in enumerate(zip(TEST_QUESTIONS, before_answers), 1):",
          "    after = ask_assistant(trainer.model, q)",
          "    print(f'\\n================ SORU {i} ================')",
          "    print('Soru :', q)",
          "    print('ÖNCE :', before)",
          "    print('SONRA:', after)",
          "",
          "total_bytes = sum(",
          "    os.path.getsize(os.path.join(OUTPUT_DIR, f))",
          "    for f in os.listdir(OUTPUT_DIR)",
          "    if os.path.isfile(os.path.join(OUTPUT_DIR, f))",
          ")",
          "print(f'\\nKaydedilen {OUTPUT_DIR} adaptör klasörü toplam boyutu: {total_bytes / (1024 * 1024):.1f} MB')",
          "print('Dosyalar:', sorted(os.listdir(OUTPUT_DIR)))"
        ].join("\n")
      },
      {
        id: "cell-7",
        title: "Adım 7: Bonus — Unsloth (2× Hız) Scripti ve Üretim İçin LoRA Merge Reçetesi",
        explanation: "Mevcut Colab oturumunun GPU belleğini zorlamadan, yeni bir oturumda hemen çalıştırabileceğiniz Unsloth 2× hızlı SFT reçetesini (unsloth_sft_turbo.py) ve adaptörü baz modele gömen merge_lora_adapter.py dosyasını üretir.",
        code: [
          "unsloth_code = '''# Yeni bir Colab T4/L4 oturumunda: !pip install -q unsloth trl datasets",
          "import torch",
          "from datasets import load_dataset",
          "from unsloth import FastLanguageModel",
          "from trl import SFTTrainer, SFTConfig",
          "",
          "model, tokenizer = FastLanguageModel.from_pretrained(",
          "    model_name='Qwen/Qwen3-1.7B',",
          "    max_seq_length=1024,",
          "    load_in_4bit=True,",
          ")",
          "model = FastLanguageModel.get_peft_model(",
          "    model,",
          "    r=16, lora_alpha=32, lora_dropout=0,",
          "    target_modules=['q_proj', 'k_proj', 'v_proj', 'o_proj', 'gate_proj', 'up_proj', 'down_proj'],",
          "    use_gradient_checkpointing='unsloth',",
          ")",
          "",
          "ds = load_dataset('HuggingFaceTB/smol-smoltalk', split='train[:1000]')",
          "def fmt(row):",
          "    return {'text': tokenizer.apply_chat_template(row['messages'], tokenize=False)}",
          "train_ds = ds.map(fmt, remove_columns=ds.column_names)",
          "",
          "use_bf16 = torch.cuda.is_available() and (torch.cuda.get_device_capability()[0] >= 8)",
          "trainer = SFTTrainer(",
          "    model=model,",
          "    processing_class=tokenizer,",
          "    train_dataset=train_ds,",
          "    args=SFTConfig(",
          "        output_dir='./my-slm-sft-unsloth',",
          "        dataset_text_field='text',",
          "        max_length=1024,",
          "        per_device_train_batch_size=4,",
          "        gradient_accumulation_steps=4,",
          "        learning_rate=2e-4,",
          "        num_train_epochs=1,",
          "        bf16=use_bf16,",
          "        fp16=not use_bf16,",
          "        optim='adamw_8bit',",
          "        report_to='none',",
          "    ),",
          ")",
          "trainer.train()",
          "model.save_pretrained('./my-slm-sft-unsloth')",
          "tokenizer.save_pretrained('./my-slm-sft-unsloth')",
          "'''",
          "",
          "merge_code = '''# LoRA adaptörünü 16-bit baz modele birleştir (sıfır inference gecikmesi / Bölüm 5 & 7 hazırlığı)",
          "import torch",
          "from peft import AutoPeftModelForCausalLM",
          "from transformers import AutoTokenizer",
          "",
          "ADAPTER_DIR = './my-slm-sft'",
          "MERGED_DIR = './my-slm-sft-merged'",
          "",
          "use_bf16 = torch.cuda.is_available() and (torch.cuda.get_device_capability()[0] >= 8)",
          "merge_dtype = torch.bfloat16 if use_bf16 else (torch.float16 if torch.cuda.is_available() else torch.float32)",
          "model = AutoPeftModelForCausalLM.from_pretrained(",
          "    ADAPTER_DIR,",
          "    torch_dtype=merge_dtype,",
          "    device_map='auto',",
          ")",
          "merged_model = model.merge_and_unload()",
          "merged_model.save_pretrained(MERGED_DIR, safe_serialization=True)",
          "AutoTokenizer.from_pretrained(ADAPTER_DIR).save_pretrained(MERGED_DIR)",
          "print('Birleştirilmiş tam model hazır ->', MERGED_DIR)",
          "'''",
          "",
          "with open('unsloth_sft_turbo.py', 'w', encoding='utf-8') as f:",
          "    f.write(unsloth_code)",
          "with open('merge_lora_adapter.py', 'w', encoding='utf-8') as f:",
          "    f.write(merge_code)",
          "",
          "print('Hazır üretim reçeteleri oluşturuldu: unsloth_sft_turbo.py ve merge_lora_adapter.py')"
        ].join("\n")
      }
    ],
    checklist: [
      { id: "lab-1", text: "merve/turkish_instructions kolonlarını dinamik doğruladım ve ChatML prompt/completion yapısını inceledim" },
      { id: "lab-2", text: "4-bit NF4 QLoRA ile modelin Colab T4'te ~1 GB altında VRAM tükettiğini gördüm" },
      { id: "lab-3", text: "Modern TRL SFTTrainer + LoraConfig (tüm linear katmanlar) eğitimini başarıyla tamamladım" },
      { id: "lab-4", text: "Önce/Sonra yanıtlarını karşılaştırdım ve my-slm-sft adaptörünü Bölüm 5 için kaydettim" }
    ]
  },

  exercises: [
    {
      id: "ex-1",
      type: "mcq",
      difficulty: "Temel",
      question: "SFT sırasında 'Assistant-Only Loss Masking' uygulayarak kullanıcı sorusu ve sistem prompt'u token'larını -100 ile maskelememizin temel sebebi nedir?",
      hint: "Modelin eğitim sırasında hangi kelimeleri doğru üretmeye odaklanmasını istiyoruz?",
      options: [
        "Kullanıcı sorularını şifreleyip gizli tutmak için.",
        "Modelin kapasitesini kullanıcı sorusunu ezberlemeye harcamasını engelleyip öğrenme sinyalinin tamamını kaliteli asistan yanıtları üretmeye odaklamak için.",
        "GPU belleğini otomatik olarak %90 azaltmak için.",
        "ChatML şablonundaki özel token'ları silmek için."
      ],
      correctIndex: 1,
      explanation: "Üretimde kullanıcı sorusunu zaten kullanıcı yazar; modelden beklenen şey yalnızca asistan cevabını üretmektir. Prompt token'larını -100 ile maskelemek, özellikle uzun sistem talimatları veya bağlamlar içeren kurumsal SFT verilerinde asistan kalitesini ciddi biçimde artırır."
    },
    {
      id: "ex-2",
      type: "mcq",
      difficulty: "Senaryo",
      question: "Türkçe kurumsal sözleşme analizi ve belirli bir JSON şeması üretimi için QLoRA eğitimi yaptınız; ancak r=4 ve yalnızca q_proj, v_proj hedeflediğiniz için model JSON formatını sık sık bozuyor. İlk olarak hangi güncellemeyi yapmalısınız?",
      hint: "2026 LoRA en iyi pratiklerindeki target_modules ve rank (r) / lora_alpha ilişkisini hatırlayın.",
      options: [
        "target_modules listesini tüm doğrusal katmanlara (q, k, v, o, gate, up, down) genişletmek ve rank değerini r=16 veya r=32 (lora_alpha = 2 * r) seviyesine çıkarmak.",
        "Rank değerini r=1'e indirip öğrenme oranını 100 kat artırmak.",
        "Aynı 500 örnekle 30 epoch boyunca eğitmeye devam etmek.",
        "JSON alan adlarını Türkçe yerine rastgele sayılara çevirmek."
      ],
      correctIndex: 0,
      explanation: "Yalnızca q_proj ve v_proj üzerinde r=4 çok dar bir kapasite sunar. MLP katmanları (gate_proj, up_proj, down_proj) dahil tüm linear katmanları hedeflemek ve r=16–32 (lora_alpha=2*r) kullanmak, yapısal format (JSON/kod) ve alan bilgisini öğrenmede büyük sıçrama sağlar."
    },
    {
      id: "ex-3",
      type: "mcq",
      difficulty: "Hata Ayıklama",
      question: "SFT sonrası asistanınız kullanıcı sorusuna gayet güzel cevap veriyor, ama durmuyor; cevabın hemen ardından kendi kendine 'User: Peki... Assistant: ...' şeklinde sahte sohbet turları uydurmaya devam ediyor. En olası kök neden nedir?",
      hint: "Model cevabın bittiğini hangi özel token sayesinde anlar?",
      options: [
        "QLoRA 4-bit sıkıştırma kullanılmış olması.",
        "Eğitim verisindeki asistan cevaplarının sonuna durdurma/EOS token'ının (<|im_end|>) eklenmemiş olması veya eğitim ile inference chat şablonlarının uyuşmaması.",
        "learning_rate değerinin 2e-4 seçilmiş olması.",
        "GPU'nun bfloat16 yerine float16 kullanması."
      ],
      correctIndex: 1,
      explanation: "Model cevabın bittiğini öğrenmek için her asistan yanıtının sonunda EOS / <|im_end|> token'ını görmelidir. Bu token eğitimde unutulur veya inference sırasında farklı bir şablon kullanılırsa model metin tamamlama alışkanlığıyla yeni soru-cevap turları üretmeyi sürdürür."
    },
    {
      id: "ex-4",
      type: "mcq",
      difficulty: "Temel",
      question: "Qwen/Qwen3-1.7B modeli Full Fine-Tuning yapıldığında ücretsiz 16 GB Colab T4 GPU'da bellek taşması (OOM) verirken, QLoRA ile aynı T4'te neden rahatlıkla (~4 GB VRAM) eğitilebilir?",
      hint: "Full Fine-Tuning'de bellek ağırlık + gradyan + optimizer durumları yüzünden neden katlanır?",
      options: [
        "QLoRA modeldeki katmanların %75'ini kalıcı olarak siler.",
        "QLoRA dondurulmuş baz ağırlıkları 4-bit NF4 (+ Double Quantization) ile sıkıştırır ve gradyan ile optimizer durumlarını yalnızca %1–2'lik minicik LoRA adaptörleri için tutar.",
        "QLoRA tüm hesaplamayı GPU yerine Google Drive üzerinde yapar.",
        "QLoRA yalnızca 10 token'dan kısa cümleleri kabul eder."
      ],
      correctIndex: 1,
      explanation: "Full Fine-Tuning'de 1.7B parametrenin tamamı için 16-bit ağırlık, gradyan ve 32-bit AdamW durumları saklanır (~30 GB). QLoRA ise baz ağırlıkları 4-bit NF4'e sıkıştırıp dondurur ve sadece ~20M LoRA parametresini eğiterek VRAM'i 6×–8× düşürür."
    }
  ],

  keyTakeaways: [
    "Pretraining bilgi kazandırır, SFT ise o bilgiyi kurumsal asistan davranışına dönüştürür; ChatML şablonu ve Assistant-Only Loss Masking (-100) bu dönüşümün temel kuralıdır.",
    "LoRA tüm ansiklopediyi yeniden basmak yerine kritik tüm linear katmanlara (q, k, v, o, gate, up, down) ince not katmanları ekler; pratik başlangıç r=16 ve lora_alpha=32'dir.",
    "QLoRA (4-bit NF4 + Double Quantization) ile 0.6B–8B modeller ücretsiz 16 GB Colab T4'te 0 TL'ye fine-tune edilebilir; Unsloth ise aynı TRL hattını ~2× hızlandırır.",
    "SFT'de 1.000 temiz, tutarlı altın örnek 50.000 gürültülü örnekten iyidir; eğitim bitince my-slm-sft adaptörünü ister merge_and_unload() ile birleştirin ister Bölüm 5'te hizalayın."
  ]
};
