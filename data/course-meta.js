/* Sıfırdan Canlıya SLM — Course Metadata, Datasets Hub, Open Models & Glossary */
window.SLM_CHAPTERS = window.SLM_CHAPTERS || {};

window.SLM_COURSE_META = {
  title: "Sıfırdan Canlıya SLM",
  subtitle: "Small Language Model'ler için Mimari, Pre-train, Fine-tune ve Devreye Alma",
  tagline: "Ağır matematik formüllerine boğulmadan; temel mantığı kavrayarak, gerçek open dataset'ler, modern tooling ve Google Colab notebook'larıyla uçtan uca kendi SLM'inizi geliştirip devreye alın.",
  version: "2026.1",
  language: "tr",
  githubRepo: "ersiner/enterprise-slm-academy",
  githubBranch: "main",
  githubUrl: "https://github.com/ersiner/enterprise-slm-academy",
  totalEstimatedHours: "12–14 saat (kendi hızınızda, ekler dahil)",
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
  appendixOrder: [
    "appA",
    "appB"
  ],

  colabQuickGuide: [
    {
      step: "1. Google Colab'i Açın",
      detail: "Tarayıcınızda colab.research.google.com adresine gidin ve Google hesabınızla giriş yapın. Ücretsiz planda dinamik kota dahilinde T4 GPU (16 GB VRAM) sunar."
    },
    {
      step: "2. Tek Tıkla Colab'de Açın (veya İndirin)",
      detail: "Bölüm 01–08 ve Appendix A–B içindeki 'Colab & Tooling Lab' sekmesinden 'Tek Tıkla Google Colab'de Aç' butonuyla ilgili .ipynb notebook'unu doğrudan GitHub üzerinden açabilir; isterseniz .ipynb dosyasını indirebilir veya cell'leri sayfadan kopyalayabilirsiniz."
    },
    {
      step: "3. GPU Runtime Seçin",
      detail: "Colab menüsünden Runtime → Change runtime type → T4 GPU (veya Colab Pro'da L4/A100) seçip kaydedin. Appendix A tamamen CPU üzerinde de çalışır."
    },
    {
      step: "4. Kendi Verinizi Bağlayın (Opsiyonel)",
      detail: "Tüm lab'lar tek satırla Hugging Face open dataset'lerini indirir. Hazır olduğunuzda kendi şirket PDF/TXT klasörünüzü Google Drive'a yükleyip aynı pipeline'a bağlayabilirsiniz."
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
      whyUse: "Ücretsiz Colab T4 GPU'da 10 dakikada from-scratch tutarlı cümle kuran mini SLM train etmek için en hızlı sandbox."
    },
    {
      id: "fineweb-edu",
      name: "HuggingFaceFW/fineweb-edu",
      url: "https://huggingface.co/datasets/HuggingFaceFW/fineweb-edu",
      language: "EN",
      stage: "Pretraining (125M+)",
      chapters: ["ch02", "ch03"],
      size: "10B–1.3T token (streaming destekli)",
      whyUse: "Eğitim değeri yüksek web metinlerinden filtrelenmiş modern pretraining standardı; sample-10BT subset'i streaming ile diske indirmeden okunur."
    },
    {
      id: "fineweb-2-tr",
      name: "HuggingFaceFW/fineweb-2 (tur_Latn)",
      url: "https://huggingface.co/datasets/HuggingFaceFW/fineweb-2",
      language: "TR + Multilingual",
      stage: "Pretraining & Turkish Tokenizer",
      chapters: ["ch02", "ch03"],
      size: "Milyarlarca Türkçe web token'ı (streaming)",
      whyUse: "Türkçe BPE tokenizer training'i ve Türkçe Continued Pretraining (CPT) için temizlenmiş, deduplicate edilmiş büyük open corpus."
    },
    {
      id: "fineweb-edu-tr",
      name: "crudfab/fineweb-edu-tr",
      url: "https://huggingface.co/datasets/crudfab/fineweb-edu-tr",
      language: "TR",
      stage: "Turkish Pretraining / CPT",
      chapters: ["ch02", "ch03"],
      size: "Eğitim odaklı filtrelenmiş Türkçe corpus",
      whyUse: "Ham web gürültüsü yerine kaliteli Türkçe metinlerle CPT ve tokenizer deneyleri yapmak için temiz kaynak."
    },
    {
      id: "wiki-tr",
      name: "wikimedia/wikipedia (20231101.tr)",
      url: "https://huggingface.co/datasets/wikimedia/wikipedia",
      language: "TR",
      stage: "Tokenizer & Turkish CPT",
      chapters: ["ch02", "ch03"],
      size: "~530K Türkçe makale",
      whyUse: "Temiz Türkçe dilbilgisiyle tokenizer fertility ölçümü ve Türkçe CPT Replay Buffer örneği için ideal."
    },
    {
      id: "cosmopedia-100k",
      name: "HuggingFaceTB/cosmopedia-100k",
      url: "https://huggingface.co/datasets/HuggingFaceTB/cosmopedia-100k",
      language: "EN",
      stage: "Synthetic Pretraining & Annealing",
      chapters: ["ch03"],
      size: "100K synthetic textbook & guide",
      whyUse: "SLM'lerin (SmolLM2 gibi) WSD decay/annealing aşamasında az parametreyle yüksek reasoning kazanmasını sağlayan synthetic textbook dataset'i."
    },
    {
      id: "smol-smoltalk",
      name: "HuggingFaceTB/smol-smoltalk",
      url: "https://huggingface.co/datasets/HuggingFaceTB/smol-smoltalk",
      language: "EN",
      stage: "SFT (Assistant Training)",
      chapters: ["ch04"],
      size: "~460K conversation (<1B SLM uyumlu)",
      whyUse: "Özellikle 1B altı SLM'lerin kapasitesine uygun, aşırı karmaşık olmayan temiz instruction/chat dataset'i."
    },
    {
      id: "turkish-instructions",
      name: "merve/turkish_instructions",
      url: "https://huggingface.co/datasets/merve/turkish_instructions",
      language: "TR",
      stage: "Turkish SFT & Benchmark",
      chapters: ["ch04", "ch07"],
      size: "~51.6K Türkçe instruction-response pair",
      whyUse: "Ücretsiz Colab T4 üzerinde QLoRA ile Türkçe assistant SFT ve inference benchmark için en erişilebilir başlangıç dataset'i."
    },
    {
      id: "ultrafeedback",
      name: "trl-lib/ultrafeedback_binarized",
      url: "https://huggingface.co/datasets/trl-lib/ultrafeedback_binarized",
      language: "EN",
      stage: "Alignment (DPO / SimPO)",
      chapters: ["ch05"],
      size: "~62K chosen/rejected preference pair",
      whyUse: "TRL DPOTrainer ile ek format dönüşümü olmadan doğrudan çalışan endüstri standardı preference dataset'i."
    },
    {
      id: "rag-mini-wiki",
      name: "rag-datasets/rag-mini-wikipedia",
      url: "https://huggingface.co/datasets/rag-datasets/rag-mini-wikipedia",
      language: "EN",
      stage: "RAG, RAFT & Eval",
      chapters: ["ch06"],
      size: "~3.2K passage + 918 Q&A",
      whyUse: "Hybrid RAG, Oracle + Distractor tabanlı RAFT training ve otomatik Recall/Faithfulness evaluation için saniyeler içinde yüklenen hazır test seti."
    }
  ],

  openModelsCatalog: [
    {
      name: "HuggingFaceTB/SmolLM2-135M",
      url: "https://huggingface.co/HuggingFaceTB/SmolLM2-135M",
      params: "135M",
      vramBf16: "~270 MB",
      vramQ4: "~85 MB",
      bestFor: "Architecture inceleme (Ch01), 125M/135M pretraining referansı (Ch03) ve hafif deneyler."
    },
    {
      name: "Qwen/Qwen2.5-0.5B-Instruct",
      url: "https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct",
      params: "0.5B",
      vramBf16: "~1.0 GB",
      vramQ4: "~350 MB",
      bestFor: "Ücretsiz Colab T4'te çok hızlı alternatif SFT, DPO ve RAG denemeleri."
    },
    {
      name: "Qwen/Qwen3-0.6B-Base / Qwen3-0.6B",
      url: "https://huggingface.co/Qwen/Qwen3-0.6B",
      params: "0.6B",
      vramBf16: "~1.2 GB",
      vramQ4: "~420 MB",
      bestFor: "Kursun ana end-to-end modeli (Ch04–Ch08): güçlü Türkçe, 32K native / 40K max context length, GQA (2×), QK-Norm ve Ch07 Speculative Decoding draft modeli."
    },
    {
      name: "Qwen/Qwen3-1.7B",
      url: "https://huggingface.co/Qwen/Qwen3-1.7B",
      params: "1.7B",
      vramBf16: "~3.4 GB",
      vramQ4: "~1.1 GB",
      bestFor: "Enterprise sweet spot: Free T4'te QLoRA ile train edilebilir, Ch07 target modeli ve laptop/telefonda ~1.1 GB RAM ile offline çalışır."
    }
  ],

  glossary: [
    { term: "SLM (Small Language Model)", chapter: "ch00", definition: "Genellikle 100M ile 4B parametre arasında olan; tek GPU, laptop veya telefonda düşük maliyetle ve tam veri gizliliğiyle çalışabilen dil modeli." },
    { term: "Generator & Lazy Streaming", chapter: "appA", definition: "Python'da tüm dataset'i RAM'e yüklemek yerine yield ile veriyi satır satır üreten yapı; 100 GB'lık web corpus'larını 12 GB RAM'li Colab'de işlemenin temelidir." },
    { term: "Tensor, Shape [B, T, D] & Autograd", chapter: "appB", definition: "PyTorch'ta GPU üzerinde çalışan çok boyutlu sayı dizisi (Tensor) ve training sırasında gradient'leri (loss.backward()) otomatik hesaplayan motor (Autograd). LLM'lerde en sık görülen shape [Batch, Sequence Length, Hidden Dim]'dir." },
    { term: "Self-Attention (Q, K, V)", chapter: "ch01", definition: "Cümledeki her token'ın geçmiş token'lara ne kadar odaklanacağını belirleyen mekanizma (Query arar, Key etiketler, Value içeriği taşır)." },
    { term: "Causal Masking", chapter: "ch01", definition: "Modelin next-token prediction yaparken gelecekteki token'lara bakmasını engelleyen tek yönlü attention filtresi." },
    { term: "RoPE (Rotary Positional Embedding)", chapter: "ch01", definition: "Token sırasını vector'leri döndürerek kodlayan ve iki token arasındaki relative distance bilgisini koruyan modern position encoding yöntemi." },
    { term: "GQA (Grouped-Query Attention)", chapter: "ch01", definition: "Birden fazla Query head'inin aynı Key/Value head'ini paylaşmasıyla KV Cache belleğini 2–8× küçülten modern attention mimarisi." },
    { term: "RMSNorm & QK-Norm", chapter: "ch01", definition: "Katman activation değerlerini ve attention logit'lerini dengede tutarak training sırasında loss spike oluşmasını engelleyen hafif normalization katmanları." },
    { term: "SwiGLU FFN", chapter: "ch01", definition: "Hangi bilginin geçeceğini kontrol eden gated Feed-Forward Network; klasik GELU'ya göre aynı parametre bütçesinde daha düşük loss ve daha iyi dil modelleme kalitesi verir." },
    { term: "Token & Fertility", chapter: "ch02", definition: "Metnin modele girmeden önce bölündüğü parçalara token denir. Fertility, bir kelimenin ortalama kaç token'a bölündüğüdür; düşük fertility daha hızlı ve ucuz inference demektir." },
    { term: "BPE (Byte Pair Encoding)", chapter: "ch02", definition: "Corpus içinde en sık yan yana gelen karakter veya parça çiftlerini tekrar tekrar birleştirerek vocabulary oluşturan modern tokenizer algoritması." },
    { term: "Pretraining vs. CPT", chapter: "ch03", definition: "Pretraining rastgele weight'lerle from-scratch eğitimdir; Continued Pretraining (CPT) güçlü bir open base modeli kendi domain corpus'unuzla eğitmeye devam etmektir." },
    { term: "Perplexity", chapter: "ch03", definition: "Modelin bir sonraki token'ı tahmin ederken ne kadar şaşırdığını ölçen metrik (exp(loss)); ne kadar düşükse model metni o kadar iyi öngörüyor demektir." },
    { term: "Chinchilla & Over-Training", chapter: "ch03", definition: "Chinchilla scaling yasası, training compute verimliliği için parametre başına ~20 token önerir; modern SLM'ler ise inference kalitesini artırmak için 200–1000+ token/parametre ile over-train edilir." },
    { term: "Data Packing", chapter: "ch03", definition: "Kısa dokümanları boş padding token'larıyla israf etmek yerine uç uca paketleyerek GPU kullanımını %95+ verime çıkaran teknik." },
    { term: "Overfitting & Catastrophic Forgetting", chapter: "ch03", definition: "Overfitting modelin training verisini ezberleyip yeni örneklerde bozulmasıdır; Catastrophic Forgetting ise yeni domain eğitilirken eski genel yeteneklerin (ör. Türkçe akıcılık) silinmesidir." },
    { term: "SFT (Supervised Fine-Tuning)", chapter: "ch04", definition: "Yalnızca metin tamamlayan base modele soru-cevap ve instruction-following alışkanlığı kazandıran fine-tuning aşaması." },
    { term: "Chat Template", chapter: "ch04", definition: "System, user ve assistant mesajlarını modelin tanıdığı özel ayırıcı token'lara (ör. <|im_start|>, <|im_end|>) dönüştüren standart sohbet formatı." },
    { term: "Assistant-Only Loss Masking", chapter: "ch04", definition: "SFT sırasında user prompt token'larını ignore_index=-100 ile devre dışı bırakarak yalnızca assistant completion token'larından loss hesaplama tekniği." },
    { term: "LoRA & QLoRA", chapter: "ch04", definition: "Low-Rank Adaptation (LoRA), base model weight'lerini dondurup küçük adapter matrisleri train eder. QLoRA bunu 4-bit NF4 quantization ile birleştirerek training VRAM ihtiyacını %75+ azaltır." },
    { term: "DPO & SimPO", chapter: "ch05", definition: "Direct Preference Optimization (DPO) ve Simple Preference Optimization (SimPO), modeli chosen/rejected yanıt çiftleriyle ayrı bir Reward Model gerekmeden align eden yöntemlerdir." },
    { term: "GRPO / RLVR", chapter: "ch05", definition: "Group Relative Policy Optimization (GRPO) ve Reinforcement Learning with Verifiable Rewards (RLVR): matematik, kod veya JSON schema gibi otomatik doğrulanabilir kurallardan reward alarak step-by-step reasoning öğreten RL yaklaşımı." },
    { term: "Hallucination & Grounding", chapter: "ch06", definition: "Hallucination modelin kaynakta olmayan bilgiyi eminmiş gibi uydurmasıdır; Grounding ise yanıtların yalnızca verilen kanıt dokümanlara (context) dayandırılmasıdır." },
    { term: "Hybrid RAG & Reranking", chapter: "ch06", definition: "BM25 keyword araması ile dense vector embeddings aramasını Reciprocal Rank Fusion (RRF) ile birleştirip, aday pasajları soruyla birlikte tekrar puanlayarak en alakalısını üste alan Cross-Encoder Reranker kullanan retrieval mimarisi." },
    { term: "RAFT (Retrieval-Augmented Fine-Tuning)", chapter: "ch06", definition: "SLM'i fine-tuning sırasında hem doğru (Oracle) hem yanıltıcı (Distractor) dokümanlarla birlikte train ederek yalnızca doğru pasaja güvenmeyi ve citation vermeyi öğreten teknik." },
    { term: "TTFT & TPOT", chapter: "ch07", definition: "TTFT (Time to First Token) ilk token'ın ekrana gelme süresi (Prefill hızı); TPOT (Time Per Output Token) ise sonraki her token arasındaki gecikmedir (Decode hızı)." },
    { term: "Temperature & Top-p", chapter: "ch07", definition: "Decoding sırasında rastgeleliği kontrol eden iki parametre: düşük temperature (0.0–0.2) deterministik ve tutarlı yanıtlar, yüksek temperature daha çeşitli çıktı üretir; top-p yalnızca kümülatif olasılığı p'ye ulaşan en güçlü token'lardan seçim yapar." },
    { term: "KV Cache & PagedAttention", chapter: "ch07", definition: "Geçmiş token'ların K/V tensor'lerini bellekte saklayarak tekrar hesaplamayı önleyen cache ve bunu VRAM fragmentation olmadan bloklar (page) halinde yöneten vLLM tekniği." },
    { term: "Speculative Decoding", chapter: "ch07", definition: "Küçük ve hızlı bir draft modelin birkaç token önerip büyük target modelin bunları tek forward pass'te paralel doğrulamasıyla kalite kaybı olmadan 2–3× hızlanma sağlayan yöntem." },
    { term: "Quantization (GGUF / AWQ / FP8)", chapter: "ch07", definition: "Model weight'lerini 16-bit'ten 8-bit'e (~2× küçülme) veya 4-bit'e (~3–4× küçülme) sıkıştırarak laptop ve telefonda offline çalışmayı sağlayan teknik." },
    { term: "vLLM / SGLang / Ollama / llama.cpp", chapter: "ch08", definition: "vLLM ve SGLang, cloud/on-prem ortamlarda yüksek throughput'lu API serving için; Ollama ve llama.cpp ise laptop'ta tek komutla offline çalıştırmak için kullanılan inference motorlarıdır." }
  ]
};
