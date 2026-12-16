/* Enterprise SLM Academy (2026 SOTA) — Course Metadata, Datasets Hub, Open Models & Glossary */
window.SLM_CHAPTERS = window.SLM_CHAPTERS || {};

window.SLM_COURSE_META = {
  title: "Enterprise SLM Academy",
  subtitle: "Sıfırdan Kurumsal Küçük Dil Modeli (2026 SOTA)",
  tagline: "Ağır matematik formüllerine boğulmadan; sezgisel kavrayış, gerçek açık veri setleri, modern araçlar ve Google Colab uygulamalarıyla uçtan uca kendi kurumsal SLM'inizi inşa edin.",
  version: "2026.1",
  language: "tr",
  githubRepo: "ersiner/enterprise-slm-academy",
  githubBranch: "main",
  githubUrl: "https://github.com/ersiner/enterprise-slm-academy",
  totalEstimatedHours: "10–12 saat (kendi hızınızda)",
  chapterOrder: [
    "ch00",
    "ch01",
    "ch02",
    "ch03",
    "ch04",
    "ch05",
    "ch06",
    "ch07",
    "ch08"
  ],

  colabQuickGuide: [
    {
      step: "1. Colab'i Açın",
      detail: "Tarayıcınızda colab.research.google.com adresine gidin ve Google hesabınızla giriş yapın. Tamamen ücretsiz T4 GPU (16 GB VRAM) sunar."
    },
    {
      step: "2. Tek Tıkla Colab'de Açın (veya İndirin)",
      detail: "Her bölümdeki 'Colab & Tooling Labı' sekmesindeki 'Google Colab'de Aç' butonuna tıklayarak ilgili .ipynb defterini doğrudan GitHub üzerinden Colab'de açabilir, isterseniz .ipynb indirip hücreleri tek tek kopyalayabilirsiniz."
    },
    {
      step: "3. GPU Çalışma Zamanını Seçin",
      detail: "Colab menüsünden Runtime → Change runtime type → T4 GPU (veya Colab Pro'da L4/A100) seçin ve kaydedin."
    },
    {
      step: "4. Kendi Verinizi Bağlayın (İsteğe Bağlı)",
      detail: "Tüm lab'lar tek satırla Hugging Face açık veri setlerini indirir. Hazır olduğunuzda kendi şirket PDF/TXT klasörünüzü Google Drive'a yükleyip aynı pipeline'a takabilirsiniz."
    }
  ],

  datasetsCatalog: [
    {
      id: "tinystories",
      name: "roneneldan/TinyStories",
      url: "https://huggingface.co/datasets/roneneldan/TinyStories",
      language: "EN",
      stage: "Pretraining & Tokenizer",
      chapters: ["ch02", "ch03"],
      size: "~2.1M kısa hikâye (~470M token)",
      whyUse: "Ücretsiz Colab T4 GPU'da 10 dakikada sıfırdan tutarlı cümle kuran mini SLM eğitmek için en hızlı test sahası."
    },
    {
      id: "fineweb-edu",
      name: "HuggingFaceFW/fineweb-edu",
      url: "https://huggingface.co/datasets/HuggingFaceFW/fineweb-edu",
      language: "EN",
      stage: "Pretraining (125M+)",
      chapters: ["ch02", "ch03"],
      size: "10B–1.3T token (streaming destekli)",
      whyUse: "Eğitim değeri yüksek web metinlerinden filtrelenmiş 2026 SOTA pretraining standardı; sample-10BT alt kümesi streaming ile diske indirmeden okunur."
    },
    {
      id: "fineweb-2-tr",
      name: "HuggingFaceFW/fineweb-2 (tur_Latn)",
      url: "https://huggingface.co/datasets/HuggingFaceFW/fineweb-2",
      language: "TR + Çok Dilli",
      stage: "Pretraining & Türkçe Tokenizer",
      chapters: ["ch02", "ch03"],
      size: "Milyarlarca Türkçe web token'ı (streaming)",
      whyUse: "Türkçe BPE tokenizer eğitimi ve Türkçe Continued Pretraining (CPT) için temizlenmiş, deduplicate edilmiş dev açık korpus."
    },
    {
      id: "fineweb-edu-tr",
      name: "crudfab/fineweb-edu-tr",
      url: "https://huggingface.co/datasets/crudfab/fineweb-edu-tr",
      language: "TR",
      stage: "Türkçe Eğitim Pretraining / CPT",
      chapters: ["ch02", "ch03"],
      size: "Eğitim odaklı filtrelenmiş Türkçe korpus",
      whyUse: "Ham web gürültüsü yerine ders/açıklama kalitesi yüksek Türkçe metinlerle CPT ve tokenizer deneyleri yapmak için güçlü kaynak."
    },
    {
      id: "wiki-tr",
      name: "wikimedia/wikipedia (20231101.tr)",
      url: "https://huggingface.co/datasets/wikimedia/wikipedia",
      language: "TR",
      stage: "Tokenizer & Türkçe CPT",
      chapters: ["ch02", "ch03"],
      size: "~530K Türkçe ansiklopedi maddesi",
      whyUse: "Temiz Türkçe dilbilgisi ve yüksek kalite bilgi metinleriyle tokenizer fertility ölçümü ve Türkçe CPT Replay Buffer örneği için ideal."
    },
    {
      id: "cosmopedia-100k",
      name: "HuggingFaceTB/cosmopedia-100k",
      url: "https://huggingface.co/datasets/HuggingFaceTB/cosmopedia-100k",
      language: "EN",
      stage: "Sentetik Pretraining & Annealing",
      chapters: ["ch03"],
      size: "100K ders kitabı & rehber metni",
      whyUse: "Küçük modellerin (SmolLM2 gibi) WSD decay/annealing aşamasında az parametreyle yüksek muhakeme kazanmasını sağlayan ders kitabı tarzı sentetik veri."
    },
    {
      id: "smol-smoltalk",
      name: "HuggingFaceTB/smol-smoltalk",
      url: "https://huggingface.co/datasets/HuggingFaceTB/smol-smoltalk",
      language: "EN",
      stage: "SFT (Asistan Eğitimi)",
      chapters: ["ch04"],
      size: "~460K sohbet örneği (<1B SLM uyumlu)",
      whyUse: "Özellikle 1B altı küçük modellerin kapasitesine uygun, aşırı karmaşık olmayan temiz instruction/sohbet veri seti."
    },
    {
      id: "turkish-instructions",
      name: "merve/turkish_instructions",
      url: "https://huggingface.co/datasets/merve/turkish_instructions",
      language: "TR",
      stage: "Türkçe SFT & Benchmark",
      chapters: ["ch04", "ch07"],
      size: "~51.6K Türkçe talimat-yanıt çifti",
      whyUse: "Ücretsiz Colab T4 üzerinde QLoRA ile Türkçe asistan ince ayarı (SFT) ve Türkçe inference hız testi için en erişilebilir başlangıç veri seti."
    },
    {
      id: "ultrafeedback",
      name: "trl-lib/ultrafeedback_binarized",
      url: "https://huggingface.co/datasets/trl-lib/ultrafeedback_binarized",
      language: "EN",
      stage: "Alignment (DPO / SimPO)",
      chapters: ["ch05"],
      size: "~62K chosen/rejected tercih çifti",
      whyUse: "TRL DPOTrainer ile sıfır format dönüşümü gerektirmeden doğrudan çalışan endüstri standardı tercih hizalama veri seti."
    },
    {
      id: "rag-mini-wiki",
      name: "rag-datasets/rag-mini-wikipedia",
      url: "https://huggingface.co/datasets/rag-datasets/rag-mini-wikipedia",
      language: "EN",
      stage: "RAG, RAFT & Eval",
      chapters: ["ch06"],
      size: "~3.2K pasaj + 918 soru-cevap",
      whyUse: "Hybrid RAG, Oracle + Distractor tabanlı RAFT eğitimi ve otomatik Recall/Faithfulness ölçümü için saniyeler içinde yüklenen hazır test seti."
    }
  ],

  openModelsCatalog: [
    {
      name: "HuggingFaceTB/SmolLM2-135M",
      url: "https://huggingface.co/HuggingFaceTB/SmolLM2-135M",
      params: "135M",
      vramBf16: "~270 MB",
      vramQ4: "~85 MB",
      bestFor: "Mimari inceleme (Ch01), 125M/135M pretraining referansı (Ch03) ve SmolLM2 ailesi içinde hafif deneyler."
    },
    {
      name: "Qwen/Qwen2.5-0.5B-Instruct",
      url: "https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct",
      params: "0.5B",
      vramBf16: "~1.0 GB",
      vramQ4: "~350 MB",
      bestFor: "Ücretsiz Colab T4'te ultra hızlı alternatif SFT, DPO ve RAG denemeleri."
    },
    {
      name: "Qwen/Qwen3-0.6B-Base / Qwen3-0.6B",
      url: "https://huggingface.co/Qwen/Qwen3-0.6B",
      params: "0.6B",
      vramBf16: "~1.2 GB",
      vramQ4: "~420 MB",
      bestFor: "Kursun ana uçtan uca modeli (Ch04–Ch08): güçlü Türkçe, 32K doğal / 40K maks bağlam, GQA (2×), QK-Norm ve Ch07 Speculative Decoding draft modeli."
    },
    {
      name: "Qwen/Qwen3-1.7B",
      url: "https://huggingface.co/Qwen/Qwen3-1.7B",
      params: "1.7B",
      vramBf16: "~3.4 GB",
      vramQ4: "~1.1 GB",
      bestFor: "Kurumsal altın nokta: Free T4'te QLoRA ile eğitilebilir, Ch07 hedef modeli ve laptop/telefonda ~1.1 GB RAM ile offline çalışır."
    }
  ],

  glossary: [
    { term: "SLM (Small Language Model)", chapter: "ch00", definition: "Genellikle 100M ile 4B parametre arasında olan, tek GPU, dizüstü bilgisayar veya telefonda düşük maliyetle ve yüksek gizlilikle çalışabilen dil modeli." },
    { term: "Token & Fertility", chapter: "ch02", definition: "Metnin modele girmeden önce bölündüğü parçalara token denir. Fertility, bir kelimenin ortalama kaç token'a bölündüğüdür; düşük fertility daha hızlı ve ucuz model demektir." },
    { term: "BPE (Byte Pair Encoding)", chapter: "ch02", definition: "Metin içinde en sık yan yana gelen karakter/parça çiftlerini tekrar tekrar birleştirerek kelime dağarcığı oluşturan modern tokenizer algoritması." },
    { term: "Self-Attention (Q, K, V)", chapter: "ch01", definition: "Cümledeki her kelimenin diğer geçmiş kelimelere ne kadar odaklanacağını belirleyen akıllı eşleştirme mekanizması (Query arar, Key etiketler, Value içeriği taşır)." },
    { term: "Causal Masking", chapter: "ch01", definition: "Modelin bir sonraki kelimeyi tahmin ederken gelecekteki kelimelere 'kopya çekmesini' engelleyen tek yönlü dikkat filtresi." },
    { term: "RoPE (Rotary Positional Embedding)", chapter: "ch01", definition: "Kelimelerin cümledeki sırasını vektörleri döndürerek kodlayan ve iki kelime arasındaki göreli mesafeyi koruyan modern pozisyon yöntemi." },
    { term: "GQA (Grouped-Query Attention)", chapter: "ch01", definition: "Birden fazla Query başlığının aynı Key/Value başlığını paylaşmasıyla KV Cache belleğini 2–8 kat küçülten 2026 standart dikkat mimarisi." },
    { term: "RMSNorm & QK-Norm", chapter: "ch01", definition: "Katman aktivasyonlarını ve dikkat skorlarını dengede tutarak eğitimin patlamasını (loss spike) engelleyen hafif normalizasyon katmanları." },
    { term: "SwiGLU", chapter: "ch01", definition: "Hangi bilginin geçeceğini kontrol eden kapılı (gated) ileri beslemeli ağ (FFN); standart GELU'ya göre aynı boyutta daha yüksek kalite sunar." },
    { term: "Pretraining vs. CPT", chapter: "ch03", definition: "Pretraining rastgele ağırlıklarla sıfırdan eğitimdir; CPT (Continued Pretraining) güçlü bir açık baz modeli kendi alan verinizle eğitmeye devam etmektir." },
    { term: "Chinchilla & Over-Training", chapter: "ch03", definition: "Chinchilla eğitim maliyeti için parametre başına ~20 token önerir; modern SLM'ler ise çıkarım hızı için parametre başına 200–1000+ token ile over-train edilir." },
    { term: "Data Packing", chapter: "ch03", definition: "Kısa belgeleri boşluk (padding) token'ları ile israf etmek yerine uç uca paketleyerek GPU kullanımını %95+ verime çıkaran teknik." },
    { term: "SFT (Supervised Fine-Tuning)", chapter: "ch04", definition: "Sadece metin tamamlayan baz modele soru-cevap ve talimat izleme alışkanlığı kazandıran gözetimli ince ayar aşaması." },
    { term: "Assistant-Only Loss Masking", chapter: "ch04", definition: "SFT sırasında kullanıcının sorusundan değil, yalnızca asistanın verdiği cevaptan öğrenmeyi sağlayan etiket maskeleme (-100) tekniği." },
    { term: "LoRA & QLoRA", chapter: "ch04", definition: "Modelin tüm ağırlıklarını değiştirmek yerine küçük uyarlayıcı (adapter) katmanlar eğiten yöntem. QLoRA bunu 4-bit sıkıştırılmış baz modelle birleştirerek VRAM ihtiyacını %75+ azaltır." },
    { term: "DPO & SimPO", chapter: "ch05", definition: "Modeli 'tercih edilen (chosen)' ve 'istenmeyen (rejected)' yanıt çiftleriyle hizalayan, ayrı bir Reward Model gerektirmeyen modern alignment yöntemleri." },
    { term: "GRPO / RLVR", chapter: "ch05", definition: "Matematik, kod veya JSON şeması gibi otomatik doğrulanabilir kurallardan ödül alarak modele adım adım doğru akıl yürütme öğreten pekiştirmeli öğrenme yöntemi." },
    { term: "Hybrid RAG & Reranking", chapter: "ch06", definition: "Anahtar kelime araması (BM25) ile anlam bazlı vektör aramasını birleştirip sonuçları Cross-Encoder ile yeniden sıralayarak en doğru belge parçalarını modele verme mimarisi." },
    { term: "RAFT (Retrieval-Augmented Fine-Tuning)", chapter: "ch06", definition: "SLM'i eğitim sırasında doğru belge (Oracle) + yanıltıcı belgelerle (Distractor) birlikte eğiterek bağlama sadık kalmayı ve kaynak göstermeyi öğreten ince ayar tekniği." },
    { term: "TTFT & TPOT", chapter: "ch07", definition: "TTFT ilk token'ın ekranda görünme süresi (Prefill hızı), TPOT ise sonraki her token arasındaki gecikmedir (Decode hızı)." },
    { term: "KV Cache & PagedAttention", chapter: "ch07", definition: "Geçmiş token'ların K/V hesaplarını bellekte saklayarak tekrar hesaplamayı önleyen önbellek ve bunu bellek parçalanması olmadan sayfalayan vLLM tekniği." },
    { term: "Speculative Decoding", chapter: "ch07", definition: "Küçük hızlı bir taslak (draft) modelin birkaç token önerip büyük modelin bunları tek geçişte paralel doğrulamasıyla kalite kaybı olmadan 2–3× hızlanma sağlayan yöntem." },
    { term: "Quantization (GGUF / AWQ / FP8)", chapter: "ch07", definition: "Model ağırlıklarını 16-bit'ten 8-bit veya 4-bit'e sıkıştırarak bellek ve disk boyutunu 3–4 kat küçülten, laptop ve telefonda çalışmayı mümkün kılan işlem." },
    { term: "vLLM / SGLang / Ollama", chapter: "ch08", definition: "vLLM ve SGLang sunucu/bulut tarafında yüksek eşzamanlılıklı API servisi; Ollama ve llama.cpp ise dizüstü bilgisayarda tek komutla offline çalıştırma araçlarıdır." }
  ]
};
