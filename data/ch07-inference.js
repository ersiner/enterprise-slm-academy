window.SLM_CHAPTERS = window.SLM_CHAPTERS || {};

window.SLM_CHAPTERS["ch07"] = {
  id: "ch07",
  number: 7,
  slug: "inference",
  title: "Inference Mühendisliği: KV Cache, PagedAttention, Speculative Decoding ve Kuantizasyon",
  subtitle: "Eğittiğiniz SLM'i kalite kaybetmeden 3–10× hızlandırın, aynı GPU'da çok daha fazla kullanıcıya hizmet verin ve RAM ihtiyacını %70 azaltın.",
  duration: "40 dk okuma + 30 dk Colab Lab",
  difficulty: "Orta",
  tags: ["KV Cache", "PagedAttention", "vLLM", "Speculative Decoding", "Kuantizasyon", "GGUF"],
  prevChapterId: "ch06",
  nextChapterId: "ch08",

  bridgeFromPrev: "Önceki bölümde hizalanmış modelimizi Hybrid RAG, RAFT ve otomatik Eval Harness ile şirket belgelerine dayandırdık (my-slm-raft). Modelimiz artık kaynaklı ve doğru yanıt veriyor — ancak her yanıt 6 saniye sürüyorsa veya 10 kullanıcı aynı anda bağlandığında VRAM doluyorsa üretime çıkamayız. Şimdi bu modeli hızlandırma ve sıkıştırma zamanı!",
  bridgeToNext: "Bu bölümde KV Cache, 4-bit/8-bit kuantizasyon VRAM tasarrufu ve Speculative Decoding hız-kalite dengesini gerçek ölçümlerle doğruladık. Bir sonraki ve son bölümde (Bölüm 8) bu mühendislik kararlarını eyleme döküp my-slm-raft LoRA adaptörünü ana modele birleştirecek (merge_and_unload), GGUF (Q4_K_M) formatına kuantize edecek ve dört gerçek dünya ortamına — bulut (vLLM/Modal), çevrimdışı laptop (Ollama/llama.cpp/MLX), çevrimdışı telefon (ExecuTorch/MLC-LLM/PocketPal AI) ve Hugging Face Hub — dağıtacağız.",

  objectives: [
    "Prefill (TTFT) ile Decode (tokens/sn) arasındaki temel donanım darboğazını sezgisel olarak teşhis etmek.",
    "KV Cache, GQA, Prefix Caching, PagedAttention ve Continuous Batching mekanizmalarının GPU verimini neden 5–15× artırdığını kavramak.",
    "Speculative Decoding (Taslak + Doğrulayıcı) ile çıktı kalitesini hiç düşürmeden 1.8×–3× hızlanma elde etmek.",
    "FP8/INT8, AWQ, GPTQ ve GGUF (Q4_K_M, Q8_0) kuantizasyon formatları ile PTQ vs QAT arasında doğru kurumsal seçimi yapmak."
  ],

  whyItMatters: {
    title: "Pratikte Ne İşe Yarar?",
    body: "Bir SLM'i yalnızca bir kez eğitirsiniz; ama üretimde milyonlarca kez çalıştırırsınız (inference). İyi bir inference mühendisliği aynı donanımda kullanıcı kapasitesini 10 katına çıkarır, aylık $2.000'lık GPU faturasını $150'a düşürür — hatta modelin sıfır bulut maliyetiyle bir laptopta veya telefonda çevrimdışı çalışmasını mümkün kılar."
  },

  sections: [
    {
      id: "sec-1",
      title: "1. Model Neden Yavaş Hissettirir? Prefill vs Decode (Restoran Analojisi)",
      paragraphs: [
        "Bir SLM'e uzun bir RAG sorusu gönderdiğinizde perde arkasında aslında birbirinden tamamen farklı <strong>iki ayrı faz</strong> çalışır: <strong>Prefill (Ön Doldurma)</strong> ve <strong>Decode (Üretim)</strong>. Bu iki fazı ayırt edemediğinizde hız optimizasyonunu yanlış yerde ararsınız.",
        "Bunu kalabalık bir restoran mutfağı gibi düşünün. <strong>Prefill</strong>, masanın tüm siparişini tek seferde mutfağa gönderip şeflerin bütün malzemeyi aynı anda paralel doğramasıdır: GPU çekirdekleri sonuna kadar meşgul olur (<strong>Hesaplama Darboğazlı / Compute-bound</strong>). Bu faz, kullanıcının ekranda ilk kelimeyi görme süresini yani <strong>TTFT (Time to First Token)</strong> metriğini belirler.",
        "<strong>Decode</strong> ise yemeği kaşık kaşık servis etmeye benzer. Model her adımda yalnızca <strong>tek bir yeni token</strong> üretir; ancak o tek kelimeyi seçebilmek için tüm model ağırlıklarını ekran kartı belleğinden (VRAM) işlem çekirdeklerine baştan sona taşımak zorundadır. Çekirdekler saniyenin binde birinde işi bitirip yeni veri bekler — asıl darboğaz bellek kablosunun genişliğidir (<strong>Bellek Bant Genişliği Darboğazlı / Memory-Bandwidth-bound</strong>) ve bu faz <strong>TPOT (Token Başına Süre)</strong> ile <strong>tokens/saniye</strong> akış hızını belirler."
      ],
      bullets: [
        { label: "Somut Bakkal Hesabı:", text: "1.7B parametreli bir SLM, FP16 (2 byte) formatında yaklaşık 3.4 GB yer kaplar. Ücretsiz Colab T4 GPU'nun bellek bant genişliği ~300 GB/sn'dir. Her tek token için 3.4 GB okumak zorundaysanız fiziksel tavan hızınız kabaca 300 ÷ 3.4 ≈ 88 token/sn olur." },
        { label: "Kuantizasyonun Sihri:", text: "Aynı 1.7B modeli 4-bit'e (~1.0 GB) sıkıştırdığınızda her token için bellekten 3.4 kat daha az veri taşınır; teorik hız tavanınız aynı T4 üzerinde bir anda ~300 token/sn seviyesine fırlar!" },
        { label: "Kullanıcı Hissi:", text: "İnsan okuma hızı yaklaşık 10–15 token/sn'dir. Kurumsal sohbette hedefiniz genelde TTFT 0.5 sn altında ve akış hızı 30 token/sn üzerinde olmalıdır." }
      ],
      comparisonTable: {
        headers: ["Özellik", "Prefill (Prompt Okuma)", "Decode (Yanıt Üretme)"],
        rows: [
          ["İşlem Biçimi", "Tüm prompt token'ları paralel işlenir", "Adım adım, tek seferde 1 token üretilir"],
          ["Ana Darboğaz", "Hesaplama Gücü (Compute-bound)", "Bellek Bant Genişliği (Memory-Bandwidth-bound)"],
          ["Belirlediği Metrik", "TTFT (İlk Kelimeye Kadar Süre)", "TPOT ve tokens/saniye akış hızı"],
          ["Başlıca Hızlandırma", "FlashAttention / SDPA, Prefix Caching", "Kuantizasyon, KV Cache, Speculative Decoding"]
        ]
      },
      callout: {
        type: "intuition",
        title: "Matematik Olmadan Sezgi: Neden SLM'ler Fiziksel Olarak Çok Daha Hızlıdır?",
        text: "70B parametreli bir dev model 4-bit'te bile ~40 GB ağırlık taşır; her kelimede 40 GB okumak gerekir. 1.7B'lik bir SLM ise sadece ~1 GB taşır. Yani SLM'lerin 10–20 kat hızlı akması bir yazılım hilesi değil, doğrudan fiziksel veri taşıma yasasının sonucudur!"
      }
    },
    {
      id: "sec-2",
      title: "2. KV Cache: Aynı Kitabı Her Kelimede Baştan Okumamak",
      paragraphs: [
        "Bölüm 1'de gördüğümüz gibi Transformer her yeni kelimeyi üretirken geçmişteki tüm kelimelere dikkat (<em>attention</em>) dağıtır. Eğer önlem almazsanız, model 500. kelimeyi üretirken ilk 499 kelimenin <strong>Key (K)</strong> ve <strong>Value (V)</strong> özetlerini sıfırdan tekrar hesaplar — 501. kelimede ilk 500'ü yine baştan hesaplar! Bu gereksiz tekrar, uzun yanıtlarda hızı dramatik biçimde çökertir.",
        "<strong>KV Cache</strong> bu israfı kökten çözer: Geçmiş token'ların K ve V özetleri bir kez hesaplanıp VRAM'deki bir not panosuna (önbelleğe) iğnelenir. Yeni token geldiğinde yalnızca o tek token'ın K/V çifti hesaplanır ve panonun sonuna eklenir. Böylece yanıt uzadıkça hesaplama işi katlanarak büyümek yerine her yeni kelimede sabit ve küçük bir adıma iner.",
        "Ancak bedava öğle yemeği yoktur: Bağlam (<em>context</em>) uzadıkça ve aynı anda bağlanan kullanıcı sayısı arttıkça bu not panosu büyür. İşte Bölüm 1'de öğrendiğimiz <strong>GQA (Grouped Query Attention)</strong> burada hayat kurtarır — modern SLM'ler K/V başlıklarını paylaştırarak KV Cache VRAM tüketimini eski Multi-Head Attention (MHA) modellerine kıyasla tipik olarak <strong>2×–4×</strong> azaltır (örneğin Bölüm 1'de gördüğümüz gibi <code>Qwen3-0.6B</code> 16 sorgu / 8 KV başlığıyla <strong>2×</strong>, <code>SmolLM2-135M</code> ise 9 sorgu / 3 KV başlığıyla <strong>3×</strong> tasarruf sağlar)."
      ],
      bullets: [
        { label: "Prefix Caching (Önek Önbellekleme):", text: "Şirketinizdeki 100 çalışan aynı 2.000 token'lık sistem talimatı ve RAG şirket politikasıyla soru soruyorsa, modern motorlar (vLLM, SGLang) o ortak başlangıcın KV Cache'ini yalnızca bir kez hesaplar ve 100 kullanıcı arasında ortak kullanır. TTFT %70–90 düşer!" },
        { label: "Bellek Tuzağı:", text: "Model ağırlıkları yalnızca 3.4 GB tutsa bile, 50 eşzamanlı kullanıcı 8.000 token'lık belge yüklediğinde asıl VRAM'i dolduran şey ağırlıklar değil, şişen KV Cache olur." }
      ],
      codeSnippet: {
        title: "Transformers'ta KV Cache Tek Parametreyle Açılır (Varsayılan: True)",
        language: "python",
        code: "# KV Cache KAPALI (her tokenda tüm geçmiş yeniden hesaplanır — çok yavaş!)\nout_slow = model.generate(**inputs, max_new_tokens=128, use_cache=False)\n\n# KV Cache AÇIK (geçmiş K/V panoda saklanır — 2x–5x daha hızlı!)\nout_fast = model.generate(**inputs, max_new_tokens=128, use_cache=True)"
      }
    },
    {
      id: "sec-3",
      title: "3. PagedAttention ve Continuous Batching: vLLM & SGLang'in Sırrı",
      paragraphs: [
        "Colab'da tek kullanıcıyla <code>model.generate()</code> çağırmak kolaydır; ama aynı SLM'e şirketten 30 kişi aynı anda soru sorduğunda standart PyTorch döngüsü tıkanır. 2026'nın üretim standardı olan <strong>vLLM</strong> ve <strong>SGLang</strong> motorlarının aynı GPU'da <strong>5×–15× daha fazla istek</strong> karşılayabilmesinin arkasında iki dahiyane sistem fikri yatar.",
        "Birincisi <strong>PagedAttention</strong>'dır. Eski sunucular, her kullanıcı için olası en uzun yanıt uzunluğu kadar (ör. 4.096 token) bitişik bir VRAM bloğunu peşin ayırmak zorundaydı. Kullanıcı 50 kelimelik kısa bir yanıt aldığında bile ayrılan devasa alan çöp gibi boş kalıyor, GPU belleğinin %60–80'i parçalanma (<em>fragmentation</em>) yüzünden boşa gidiyordu. PagedAttention, işletim sistemlerinin <strong>sanal bellek sayfalama (virtual memory paging)</strong> tekniğini ödünç alır: KV Cache'i 16 token'lık minik sayfalara böler ve bellekte nerede boş yer varsa oraya anlık yerleştirir. Boşluk israfı neredeyse sıfıra iner!",
        "İkincisi <strong>Continuous Batching (Sürekli Toplu İşleme)</strong> tekniğidir. Bunu dolmuş ile metro arasındaki fark gibi düşünün: Eski <em>static batching</em> yönteminde 8 yolcu aynı dolmuşa biner; 7 kişinin yanıtı 20 kelimede bitse bile 8. kişinin 500 kelimelik raporu bitmeden kimse inemez, 7 GPU koltuğu boş bekler. Continuous Batching'de ise her token adımında işi biten kullanıcının koltuğuna bekleme sırasındaki yeni kullanıcı <strong>anında</strong> oturur."
      ],
      bullets: [
        { label: "vLLM (Üretim Standardı):", text: "PagedAttention'ın mucidi. Kurumsal sunucularda en geniş model desteği, otomatik prefix caching (--enable-prefix-caching) ve OpenAI uyumlu API sunar." },
        { label: "SGLang (RadixAttention):", text: "Çok turlu ajan (agent) döngülerinde, ortak RAG bağlamlarında ve yapısal JSON çıktılarında KV Cache ağacını (Radix Tree) yeniden kullanarak ekstra hız kazanır." },
        { label: "Ne Zaman Şart?", text: "Tek başınıza laptopta çalışırken şart değildir; ama 5 veya daha fazla eşzamanlı kullanıcısı olan her kurumsal API'de Hugging Face generate() yerine mutlaka vLLM veya SGLang kullanmalısınız." }
      ],
      callout: {
        type: "tooling",
        title: "2026 Mühendislik Kuralı",
        text: "Üretim API'sinde ham FastAPI + model.generate() yazmak en sık yapılan yeni başlayan hatasıdır. Sadece vLLM veya SGLang'e geçerek tek satır model değişikliği yapmadan aynı GPU'da 8–12 kat fazla kullanıcıya hizmet verebilirsiniz."
      }
    },
    {
      id: "sec-4",
      title: "4. Speculative Decoding: Stajyer Yazar, Kıdemli Tek Geçişte Doğrular",
      paragraphs: [
        "Decode aşamasının her seferinde 1 token ürettiği için bellek bant genişliğine takıldığını gördük. Peki bir adımlık sürede 3–4 token birden üretebilseydik? <strong>Speculative Decoding (Tahminsel Üretim)</strong> tam olarak bunu yapar — üstelik matematiksel olarak <strong>sıfır kalite kaybıyla (lossless)</strong>!",
        "Bunu bir kıdemli mimar ile çok hızlı yazan bir stajyerin işbirliği gibi düşünün. Büyük hedef modelimiz (<em>Target</em>, ör. <code>Qwen/Qwen3-1.7B</code>) dikkatli ama görece yavaştır. Yanına aynı aileden çok küçük ve şimşek gibi hızlı bir taslak model (<em>Draft</em>, ör. <code>Qwen/Qwen3-0.6B</code>) veririz. Stajyer bir çırpıda sonraki 5 kelimeyi taslak olarak yazar. Ardından kıdemli model, Prefill'de olduğu gibi bu 5 kelimeyi <strong>tek bir paralel geçişte</strong> kontrol eder!",
        "Eğer kıdemli model ilk 4 taslak kelimeyi onaylarsa, tek bir hedef-model adımı maliyetine tam 4 onaylı kelime + kıdemlinin 5. düzeltme kelimesi olmak üzere <strong>5 kelime birden</strong> kazanırsınız! Uyuşmayan noktada kıdemli kendi dağılımından düzeltme yaptığı için nihai yanıt, kıdemli modeli tek başına çalıştırdığınızda alacağınız yanıtla <strong>birebir aynı olasılık dağılımına</strong> sahiptir."
      ],
      bullets: [
        { label: "Gerçek Hız Kazancı:", text: "Genellikle 1.8×–3× hızlanma sağlar. Özellikle Bölüm 6'daki RAG kaynak atıfları, JSON şemaları, SQL ve kurumsal şablon metinleri gibi tahmin edilebilir metinlerde kabul oranı %80'in üzerine çıkar!" },
        { label: "Kritik Şart (Tokenizer Eşleşmesi):", text: "Klasik taslak-model yaklaşımında stajyer ve kıdemli model aynı tokenizer sözlüğünü paylaşmalıdır (örneğin Qwen/Qwen3-0.6B + Qwen/Qwen3-1.7B aynı ailedendir ve sorunsuz eşleşir)." },
        { label: "Modern Alternatif — EAGLE & Medusa / MTP:", text: "Ayrı bir taslak model yüklemek istemiyorsanız, EAGLE veya Medusa gibi yöntemler hedef modelin son katmanına yalnızca birkaç megabaytlık minik tahmin kafaları ekler. vLLM ve SGLang bu yöntemleri doğrudan destekler." }
      ],
      codeSnippet: {
        title: "Hugging Face Transformers ile 5 Satırda Speculative Decoding",
        language: "python",
        code: "# Hedef model (Kıdemli) ve Taslak model (Stajyer) aynı tokenizer'ı paylaşır\noutputs = target_model.generate(\n    **inputs,\n    assistant_model=draft_model,  # Stajyer model taslak yazar, hedef doğrular\n    max_new_tokens=128,\n    do_sample=False,\n)"
      }
    },
    {
      id: "sec-5",
      title: "5. Kuantizasyon Sezgisi ve 2026 Format Rehberi (FP8, AWQ, GPTQ, GGUF + PTQ vs QAT)",
      paragraphs: [
        "Model ağırlıkları eğitim sırasında genelde 16-bit (<code>BF16</code> / <code>FP16</code>) ondalıklı sayılar olarak saklanır. <strong>Kuantizasyon</strong>, bu hassas sayıları 8-bit veya 4-bit'lik daha kompakt tamsayı/kayan-nokta kutularına sıkıştırma sanatıdır. Oda sıcaklığını <code>23.481927 °C</code> yerine <code>23.5 °C</code> diye kaydetmeye benzer: pratik kararınız neredeyse hiç değişmez ama defterde kapladığı yer dörtte bire iner!",
        "Küçük bir sayısal kontrol yapalım: <strong>1.7B</strong> parametreli bir SLM, FP16'da <strong>~3.4 GB</strong> tutarken 8-bit'te <strong>~1.8 GB</strong>, 4-bit'te yalnızca <strong>~1.0 GB</strong> tutar. <strong>0.6B</strong>'lik bir SLM ise 4-bit'te sadece <strong>~400 MB</strong>'a iner — bu, ortalama bir mobil oyundan bile küçüktür!",
        "Kuantizasyonun iki ana stratejisi vardır: <strong>PTQ (Eğitim Sonrası Kuantizasyon)</strong> modeli eğittikten sonra dakikalar içinde sıkıştırır (GGUF, AWQ, GPTQ). <strong>QAT (Kuantizasyon Farkındalıklı Eğitim)</strong> ise eğitim veya fine-tuning sırasında modele 4-bit yuvarlama gürültüsünü önceden tattırarak düşük hassasiyete bağışıklık kazandırır."
      ],
      comparisonTable: {
        headers: ["Format", "Bit", "En İyi Çalışma Ortamı", "Güçlü Yönü ve Notlar"],
        rows: [
          ["FP8 / INT8", "8-bit", "vLLM / SGLang (L4, L40S, H100)", "Kalite kaybı neredeyse %0; yeni nesil GPU'larda doğrudan donanım hızlandırmalı."],
          ["AWQ", "4-bit", "vLLM / SGLang (CUDA GPU)", "Aktivasyon farkındalıklı; kritik %1 ağırlık kanalını korur, Marlin çekirdeğiyle çok hızlı."],
          ["GPTQ", "4-bit", "vLLM / ExLlama / Transformers", "Kalibrasyon verisiyle katman bazlı sıkıştırma; olgun GPU ekosistemi."],
          ["GGUF (Q4_K_M)", "4-bit", "llama.cpp, Ollama, Laptop & Mobil", "Tek taşınabilir dosya! CPU, Apple Silicon ve telefonda hız/kalite altın standardı."],
          ["GGUF (Q6_K / Q8_0)", "6–8 bit", "llama.cpp, Ollama (1B altı SLM'ler)", "Çok küçük SLM'lerde Türkçe dilbilgisi ve RAG doğruluğunu korumak için ideal."]
        ]
      },
      callout: {
        type: "warning",
        title: "Küçük SLM'lerde (1B Altı) Kritik Kuantizasyon Uyarısı!",
        text: "70B'lik dev bir modelde bolca yedek kapasite olduğu için 4-bit PTQ neredeyse hiç hissedilmez. Ancak 135M–0.6B gibi çok kompakt modellerde agresif 4-bit veya 3-bit PTQ, Türkçe eklerde ve RAG kaynak atıflarında gözle görülür düşüş yapabilir! Kuralımız net: Kuantizasyon sonrası mutlaka Bölüm 6 Eval Harness testini yeniden koşturun; düşüş varsa 0.6B modelde Q6_K / Q8_0 seçin (sadece +200 MB ekler!) veya QAT uygulayın."
      }
    },
    {
      id: "sec-6",
      title: "6. İnteraktif Laboratuvar: Donanımınıza Göre Hız ve VRAM Hesaplayıcı",
      paragraphs: [
        "Teoriyi kendi donanım hedeflerinizle somutlaştıralım. Aşağıdaki interaktif hesaplayıcıda donanım hedefini (<strong>Colab T4</strong>, <strong>16 GB RAM Laptop</strong> veya <strong>iPhone/Android Telefon</strong>), kuantizasyon formatını, model boyutunu, bağlam uzunluğunu, eşzamanlı kullanıcı sayısını ve Speculative Decoding seçeneğini değiştirerek gerçek VRAM tüketimini ve beklenen token/saniye hızını anında görün."
      ],
      interactiveWidgetId: "widget-inference-lab"
    }
  ],

  colabLab: {
    title: "Colab Lab: KV Cache, Kuantizasyon ve Speculative Decoding Benchmark'ı",
    summary: "Ücretsiz Colab T4 GPU üzerinde gerçek Qwen/Qwen3-0.6B ve Qwen/Qwen3-1.7B modelleriyle 3 kontrollü mühendislik deneyi yapacaksınız: (1) KV Cache kapalı vs açık TTFT & token/sn ölçümü, (2) FP16 vs 8-bit vs 4-bit (bitsandbytes) VRAM ve hız kıyaslaması, (3) Qwen3-0.6B taslak modeliyle Qwen3-1.7B üzerinde kayıpsız Speculative Decoding hız testi!",
    notebookFile: "notebooks/07_inference_kvcache_quantization.ipynb",
    gpuRecommendation: "Ücretsiz Google Colab T4 (16 GB VRAM) — ~10 dk",
    estimatedCost: "Ücretsiz (Colab Free)",
    datasetsUsed: [
      {
        name: "Qwen/Qwen3-0.6B",
        url: "https://huggingface.co/Qwen/Qwen3-0.6B",
        role: "KV Cache benchmark modeli ve Speculative Decoding taslak (draft) modeli"
      },
      {
        name: "Qwen/Qwen3-1.7B",
        url: "https://huggingface.co/Qwen/Qwen3-1.7B",
        role: "Kuantizasyon VRAM testi ve Speculative Decoding hedef (target) modeli"
      },
      {
        name: "merve/turkish_instructions",
        url: "https://huggingface.co/datasets/merve/turkish_instructions",
        role: "Gerçekçi Türkçe talimat promptları ile benchmark doğrulaması"
      }
    ],
    setupSteps: [
      "Google Colab'e (colab.research.google.com) gidin ve 07_inference_kvcache_quantization.ipynb dosyasını yükleyin (veya yeni notebook açın).",
      "Menüden Runtime → Change runtime type → T4 GPU seçin (16 GB VRAM fazlasıyla yeterlidir).",
      "Hücreleri sırayla çalıştırın; özellikle ilk hücrede transformers>=4.51.0 kurulumunun tamamlandığını doğrulayın."
    ],
    cells: [
      {
        id: "cell-1",
        title: "Adım 1: Modern Kütüphaneleri Kur ve Hassas TTFT/Decode Ölçüm Aracını Hazırla",
        explanation: "Qwen3 mimarisi için transformers>=4.51.0 ve bitsandbytes kuruyoruz. CUDA işlemleri asenkron çalıştığı için her süre ölçümünden önce torch.cuda.synchronize() çağıran özel TimingStreamer sınıfımızı tanımlıyoruz. Ayrıca T4 GPU'da otomatik FP16, L4/A100'de BF16 seçen güvenli yardımcı yazıyoruz.",
        code: "!pip install -q -U \"transformers>=4.51.0\" accelerate bitsandbytes datasets\n\nimport gc\nimport time\nimport torch\nfrom transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig\nfrom transformers.generation.streamers import BaseStreamer\n\nhas_cuda = torch.cuda.is_available()\ndevice = \"cuda\" if has_cuda else \"cpu\"\nuse_bf16 = has_cuda and (torch.cuda.get_device_capability()[0] >= 8)\ncompute_dtype = (\n    torch.bfloat16 if use_bf16\n    else (torch.float16 if has_cuda else torch.float32)\n)\n\nprint(\"Cihaz:\", torch.cuda.get_device_name(0) if has_cuda else \"CPU (GPU önerilir!)\")\nprint(f\"Hesaplama tipi (compute_dtype): {compute_dtype} | donanımsal bf16={use_bf16}\")\n\ndef clear_gpu():\n    gc.collect()\n    if torch.cuda.is_available():\n        torch.cuda.empty_cache()\n        torch.cuda.reset_peak_memory_stats()\n\ndef peak_vram_gb():\n    if not torch.cuda.is_available():\n        return 0.0\n    return torch.cuda.max_memory_allocated() / (1024 ** 3)\n\nclass TimingStreamer(BaseStreamer):\n    \"\"\"İlk token süresini (TTFT) ve toplam üretim süresini milisaniye hassasiyetle ölçer.\"\"\"\n    def __init__(self):\n        self.start_time = None\n        self.first_token_time = None\n        self.end_time = None\n        self._seen_prompt = False\n\n    def start(self):\n        if torch.cuda.is_available():\n            torch.cuda.synchronize()\n        self.start_time = time.perf_counter()\n\n    def put(self, value):\n        # generate() ilk put() çağrısında prompt tensor'ını gönderir; onu atlıyoruz\n        if not self._seen_prompt:\n            self._seen_prompt = True\n            return\n        if self.first_token_time is None:\n            if torch.cuda.is_available():\n                torch.cuda.synchronize()\n            self.first_token_time = time.perf_counter()\n\n    def end(self):\n        if torch.cuda.is_available():\n            torch.cuda.synchronize()\n        self.end_time = time.perf_counter()\n\ndef benchmark_generate(model, inputs, max_new_tokens=100, **gen_kwargs):\n    # Warm-up (CUDA çekirdeklerinin ısınması için — gerçek ölçüme dahil değil!)\n    with torch.inference_mode():\n        _ = model.generate(**inputs, max_new_tokens=5, do_sample=False, **gen_kwargs)\n\n    streamer = TimingStreamer()\n    streamer.start()\n    with torch.inference_mode():\n        output_ids = model.generate(\n            **inputs,\n            max_new_tokens=max_new_tokens,\n            do_sample=False,\n            streamer=streamer,\n            **gen_kwargs,\n        )\n    prompt_len = inputs[\"input_ids\"].shape[1]\n    new_tokens = int(output_ids.shape[1] - prompt_len)\n    ttft = (streamer.first_token_time or streamer.end_time) - streamer.start_time\n    total_time = streamer.end_time - streamer.start_time\n    decode_time = max(total_time - ttft, 1e-6)\n    tok_per_sec = new_tokens / total_time\n    decode_tps = max(new_tokens - 1, 1) / decode_time\n    return {\n        \"new_tokens\": new_tokens,\n        \"ttft_ms\": ttft * 1000,\n        \"total_s\": total_time,\n        \"tok_per_sec\": tok_per_sec,\n        \"decode_tps\": decode_tps,\n        \"output_ids\": output_ids[0, prompt_len:],\n    }"
      },
      {
        id: "cell-2",
        title: "Adım 2: Gerçekçi Kurumsal Türkçe RAG Promptunu Hazırla",
        explanation: "KV Cache ve Speculative Decoding farkını net görmek için merve/turkish_instructions veri setinden bir örnek ve kurumsal bir RAG bağlamı birleştirerek ~250–350 token'lık gerçekçi bir prompt hazırlıyoruz.",
        code: "from datasets import load_dataset\n\nDEFAULT_BASE_MODEL = \"Qwen/Qwen3-0.6B\"\nMODEL_SMALL = DEFAULT_BASE_MODEL\nMODEL_LARGE = \"Qwen/Qwen3-1.7B\"\n\ntokenizer = AutoTokenizer.from_pretrained(MODEL_SMALL)\n\n# Doğrulanmış Türkçe talimat veri setinden canlı örnek çek (çevrimdışıysa yedek metin kullan)\nsample_task = \"Şirket çalışanları için uzaktan çalışma ve bilgi güvenliği kurallarını 4 maddede özetle.\"\ntry:\n    ds_tr = load_dataset(\"merve/turkish_instructions\", split=\"train[:5]\")\n    cols = ds_tr.column_names\n    first_col = \"talimat\" if \"talimat\" in cols else cols[0]\n    print(\"merve/turkish_instructions kolonları:\", cols)\n    print(\"Örnek talimat:\", str(ds_tr[0][first_col])[:120])\nexcept Exception as exc:\n    print(\"Veri seti önizlemesi atlandı, yerleşik kurumsal prompt kullanılacak:\", exc)\n\nrag_context = (\n    \"BELGE [POL-2026-04]: Kurumsal Bilgi Güvenliği ve Uzaktan Çalışma Politikası.\\n\"\n    \"Madde 1: Tüm çalışanlar şirket içi belgelere erişirken VPN ve çok faktörlü kimlik doğrulama kullanmalıdır.\\n\"\n    \"Madde 2: Müşteri kişisel verileri (KVKK kapsamında TC Kimlik, telefon, e-posta) harici bulut yapay zeka API'lerine gönderilemez; yalnızca şirket içi SLM sunucusu kullanılmalıdır.\\n\"\n    \"Madde 3: Dizüstü bilgisayar diskleri tam disk şifreleme ile korunur ve 5 dakika hareketsizlikte ekran otomatik kilitlenir.\\n\"\n    \"Madde 4: Güvenlik ihlali şüphesinde 30 dakika içinde guvenlik@sirket.internal adresine bildirim yapılır.\\n\"\n    \"Madde 5: Çevrimdışı saha ziyaretlerinde onaylı GGUF paketli yerel SLM uygulaması kullanılabilir.\\n\"\n) * 3  # Prefill ve KV Cache etkisini net ölçmek için gerçekçi uzunluk (~350 token)\n\nmessages = [\n    {\"role\": \"system\", \"content\": \"Sen yalnızca verilen belgelere dayanarak kısa, maddeli ve kaynak kodlu yanıt veren kurumsal bir asistansın.\"},\n    {\"role\": \"user\", \"content\": f\"Bağlam:\\n{rag_context}\\nSoru: {sample_task} Yanıtta belge kodunu [POL-2026-04] mutlaka belirt.\"},\n]\n\ntry:\n    prompt_text = tokenizer.apply_chat_template(\n        messages,\n        tokenize=False,\n        add_generation_prompt=True,\n        enable_thinking=False,  # Doğrudan hızlı yanıt modu (Qwen3)\n    )\nexcept TypeError:\n    prompt_text = tokenizer.apply_chat_template(\n        messages,\n        tokenize=False,\n        add_generation_prompt=True,\n    )\ninputs = tokenizer(prompt_text, return_tensors=\"pt\").to(device)\nprint(f\"Hazırlanan prompt uzunluğu: {inputs['input_ids'].shape[1]} token\")"
      },
      {
        id: "cell-3",
        title: "Adım 3: Deney 1 — KV Cache KAPALI vs AÇIK (use_cache=False vs True)",
        explanation: "Qwen/Qwen3-0.6B modelini yükleyip aynı prompt üzerinde 100 yeni token üretiyoruz. KV Cache kapalıyken modelin her yeni tokenda geçmiş ~400 token'ı baştan hesaplamasının toplam süreye etkisini canlı göreceksiniz.",
        code: "clear_gpu()\nmodel_small = AutoModelForCausalLM.from_pretrained(\n    MODEL_SMALL,\n    torch_dtype=compute_dtype,\n    device_map=\"auto\" if has_cuda else None,\n)\nmodel_small.eval()\n\nres_nocache = benchmark_generate(model_small, inputs, max_new_tokens=100, use_cache=False)\nres_cache = benchmark_generate(model_small, inputs, max_new_tokens=100, use_cache=True)\n\nspeedup_kv = res_nocache[\"total_s\"] / res_cache[\"total_s\"]\nprint(\"=== DENEY 1: KV CACHE KARŞILAŞTIRMASI (Qwen3-0.6B) ===\")\nprint(f\"KV Cache KAPALI | TTFT: {res_nocache['ttft_ms']:6.1f} ms | Toplam: {res_nocache['total_s']:.2f} sn | Hız: {res_nocache['tok_per_sec']:5.1f} tok/sn\")\nprint(f\"KV Cache AÇIK   | TTFT: {res_cache['ttft_ms']:6.1f} ms | Toplam: {res_cache['total_s']:.2f} sn | Hız: {res_cache['tok_per_sec']:5.1f} tok/sn\")\nprint(f\"--> KV Cache Hızlanması: {speedup_kv:.2f}x daha hızlı! (Zirve VRAM: {peak_vram_gb():.2f} GB)\")\nprint(\"\\nÖrnek Yanıt (ilk 280 karakter):\")\nprint(tokenizer.decode(res_cache[\"output_ids\"], skip_special_tokens=True)[:280])\n\ndel model_small\nclear_gpu()"
      },
      {
        id: "cell-4",
        title: "Adım 4: Deney 2 — FP16 vs 8-bit vs 4-bit NF4 VRAM ve Hız Kıyaslaması",
        explanation: "Şimdi daha büyük olan Qwen/Qwen3-1.7B modelini sırasıyla FP16/BF16, 8-bit ve 4-bit (NF4 + double quant) olarak yüklüyoruz. VRAM'in ~3.5 GB'tan ~1.3 GB'a nasıl düştüğüne ve bitsandbytes (eğitim odaklı) vs AWQ/GGUF (inference odaklı) arasındaki pratik hız farkına dikkat edin!",
        code: "quant_results = []\n\nconfigs = [\n    (\"FP16/BF16 (Temel)\", None),\n    (\"8-bit (bitsandbytes)\", BitsAndBytesConfig(load_in_8bit=True)),\n    (\n        \"4-bit NF4 (bitsandbytes)\",\n        BitsAndBytesConfig(\n            load_in_4bit=True,\n            bnb_4bit_quant_type=\"nf4\",\n            bnb_4bit_use_double_quant=True,\n            bnb_4bit_compute_dtype=compute_dtype,\n        ),\n    ),\n]\n\nfor label, q_cfg in configs:\n    if q_cfg is not None and not has_cuda:\n        print(f\"{label} GPU gerektirdiği için CPU ortamında atlandı.\")\n        continue\n    clear_gpu()\n    load_kwargs = {\"device_map\": \"auto\" if has_cuda else None}\n    if q_cfg is not None:\n        load_kwargs[\"quantization_config\"] = q_cfg\n    else:\n        load_kwargs[\"torch_dtype\"] = compute_dtype\n\n    m = AutoModelForCausalLM.from_pretrained(MODEL_LARGE, **load_kwargs)\n    m.eval()\n    res = benchmark_generate(m, inputs, max_new_tokens=96, use_cache=True)\n    vram = peak_vram_gb()\n    quant_results.append((label, vram, res[\"ttft_ms\"], res[\"tok_per_sec\"]))\n    print(f\"{label:26s} | VRAM: {vram:4.2f} GB | TTFT: {res['ttft_ms']:6.1f} ms | Hız: {res['tok_per_sec']:5.1f} tok/sn\")\n    del m\n    clear_gpu()\n\nprint(\"\\nMühendis Notu: bitsandbytes NF4 VRAM'i %60+ düşürür (QLoRA için harikadır),\")\nprint(\"ancak üretim hızı için Bölüm 8'de göreceğimiz GGUF Q4_K_M ve AWQ (Marlin) çekirdekleri çok daha hızlıdır!\")"
      },
      {
        id: "cell-5",
        title: "Adım 5: Deney 3 — Speculative Decoding (Qwen3-0.6B Taslak + Qwen3-1.7B Hedef)",
        explanation: "Aynı Qwen3 ailesinden iki modeli (toplam ~4.6 GB VRAM — T4'e rahatça sığar) birlikte yüklüyoruz. Qwen3-1.7B'yi tek başına ve Qwen3-0.6B asistan modeliyle kıyaslayıp hem hız kazancını hem çıktıların birebir eşleştiğini doğruluyoruz!",
        code: "clear_gpu()\n\ntarget_model = AutoModelForCausalLM.from_pretrained(\n    MODEL_LARGE,\n    torch_dtype=compute_dtype,\n    device_map=\"auto\" if has_cuda else None,\n)\ntarget_model.eval()\n\ndraft_model = AutoModelForCausalLM.from_pretrained(\n    MODEL_SMALL,\n    torch_dtype=compute_dtype,\n    device_map=\"auto\" if has_cuda else None,\n)\ndraft_model.eval()\n\n# 1) Tek başına Hedef Model (Qwen3-1.7B)\nres_target_only = benchmark_generate(\n    target_model, inputs, max_new_tokens=120, use_cache=True\n)\n\n# 2) Speculative Decoding (Qwen3-0.6B taslak + Qwen3-1.7B doğrulayıcı)\nres_spec = benchmark_generate(\n    target_model,\n    inputs,\n    max_new_tokens=120,\n    use_cache=True,\n    assistant_model=draft_model,\n)\n\ntext_base = tokenizer.decode(res_target_only[\"output_ids\"], skip_special_tokens=True)\ntext_spec = tokenizer.decode(res_spec[\"output_ids\"], skip_special_tokens=True)\nexact_match = (text_base.strip() == text_spec.strip())\nspeedup_spec = res_target_only[\"total_s\"] / res_spec[\"total_s\"]\n\nprint(\"=== DENEY 3: SPECULATIVE DECODING (Qwen3-0.6B -> Qwen3-1.7B) ===\")\nprint(f\"Tek Başına 1.7B   | Süre: {res_target_only['total_s']:.2f} sn | Hız: {res_target_only['tok_per_sec']:5.1f} tok/sn\")\nprint(f\"Speculative (0.6B)| Süre: {res_spec['total_s']:.2f} sn | Hız: {res_spec['tok_per_sec']:5.1f} tok/sn\")\nprint(f\"--> Speculative Hızlanma: {speedup_spec:.2f}x | Birebir Aynı Çıktı mı?: {exact_match}\")\nprint(f\"Toplam Zirve VRAM (iki model birlikte): {peak_vram_gb():.2f} GB\")\nprint(\"\\nMühendis Notu:\")\nprint(\" - Eager PyTorch'ta Qwen3-0.6B ve Qwen3-1.7B ikisi de 28 katmanlı olduğundan\")\nprint(\"   hızlanma genelde mütevazıdır (~1.0x-1.3x). Üretimde vLLM/SGLang (CUDA Graphs)\")\nprint(\"   veya daha büyük hedef/taslak oranı (ör. 0.6B -> 8B) 2x-3x hız kazancı sağlar.\")\nprint(\" - FP16 kayan nokta yuvarlamasında çok yakın logit eşitliklerinde nadiren 1 token\")\nprint(\"   farkı görülebilir; teorik dağılım eşdeğerliği tamdır.\")\n\ndel draft_model, target_model\nclear_gpu()"
      },
      {
        id: "cell-6",
        title: "Adım 6: Kurumsal Özet Raporu ve Bölüm 8 İçin Hazırlık",
        explanation: "Üç deneyin bulgularını tek tabloda özetleyip Bölüm 8'de (GGUF dönüştürme, Ollama, vLLM/Modal ve mobil dağıtım) kullanacağımız donanım bütçesi kararımızı çıkarıyoruz.",
        code: "print(\"=\" * 68)\nprint(\"BÖLÜM 7 INFERENCE MÜHENDİSLİĞİ BENCHMARK ÖZETİ\")\nprint(\"=\" * 68)\nprint(f\"1. KV Cache Etkisi (0.6B):       {speedup_kv:.2f}x hızlanma (use_cache=True)\")\nfor label, vram, ttft, tps in quant_results:\n    print(f\"2. Kuantizasyon [{label:24s}]: {vram:4.2f} GB VRAM | {tps:5.1f} tok/sn\")\nprint(f\"3. Speculative Decoding (1.7B):  {speedup_spec:.2f}x hızlanma | Birebir eşleşme: {exact_match}\")\nprint(\"-\" * 68)\nprint(\"Sonraki Adım (Bölüm 8): my-slm-raft LoRA adaptörünü birleştirip\")\nprint(\"GGUF (Q4_K_M), Ollama Modelfile ve Modal+vLLM bulut sunucusuna dönüştüreceğiz!\")"
      }
    ],
    checklist: [
      { id: "lab-1", text: "GPU ortamını doğruladım ve TimingStreamer ile TTFT / token/sn ölçümü yaptım" },
      { id: "lab-2", text: "KV Cache kapalı vs açık farkını Qwen3-0.6B üzerinde gözlemledim" },
      { id: "lab-3", text: "FP16, 8-bit ve 4-bit NF4 arasındaki VRAM tasarrufunu ölçtüm" },
      { id: "lab-4", text: "Qwen3-0.6B + Qwen3-1.7B ile kayıpsız Speculative Decoding hızlanmasını doğruladım" }
    ]
  },

  exercises: [
    {
      id: "ex-1",
      type: "mcq",
      difficulty: "Temel",
      question: "Tek bir kullanıcı sohbet ederken yanıtın ekrana akma hızı (tokens/sn) ağırlıklı olarak hangi donanım kaynağına takılır ve 4-bit kuantizasyon bunu neden hızlandırır?",
      hint: "Decode aşamasında her tek kelime için modelin tüm ağırlıklarına ne olduğunu düşünün.",
      options: [
        "CPU çekirdek sayısına takılır; 4-bit sadece diskte yer açar, hızı değiştirmez.",
        "GPU bellek bant genişliğine (Memory-Bandwidth-bound) takılır; 4-bit her token için VRAM'den taşınan byte miktarını ~4× azaltarak akış hızını artırır.",
        "İnternet bağlantı hızına takılır; 4-bit JSON paketlerini sıkıştırır.",
        "Tokenizer hızına takılır; 4-bit kelime sayısını yarıya indirir."
      ],
      correctIndex: 1,
      explanation: "Decode aşamasında model her adımda yalnızca 1 token üretmesine rağmen tüm ağırlıkları VRAM'den çekirdeklere okumak zorundadır (Memory-Bandwidth-bound). Ağırlıkları 16-bit'ten 4-bit'e düşürmek, her token için taşınan veri miktarını dörtte bire indirerek fiziksel akış tavanını doğrudan yükseltir."
    },
    {
      id: "ex-2",
      type: "mcq",
      difficulty: "Senaryo",
      question: "1.7B'lik (FP16'da yalnızca ~3.4 GB) SLM'inizi 24 GB VRAM'li bir sunucuda çalıştırıyorsunuz. Ancak 40 çalışan aynı anda 4.000 token'lık şirket politika metniyle soru sorduğunda sunucu 'CUDA Out of Memory' verip çöküyor ve TTFT 8 saniyeye çıkıyor. En etkili mühendislik çözümü hangisidir?",
      hint: "3.4 GB ağırlık 24 GB'a rahat sığıyorsa VRAM'i dolduran başka bir yapı vardır; ayrıca 40 çalışan aynı şirket politikasını gönderiyor!",
      options: [
        "Modeli sıfırdan 100M parametreye küçültüp yeniden pretraining yapmak.",
        "KV Cache'i kapatmak (use_cache=False) — böylece bellek hiç dolmaz.",
        "vLLM veya SGLang'e geçerek PagedAttention (parçalanmasız KV bellek) + Continuous Batching + Automatic Prefix Caching açmak.",
        "Sunucuya daha hızlı bir SSD disk takmak."
      ],
      correctIndex: 2,
      explanation: "40 eşzamanlı uzun bağlamda VRAM'i dolduran şey ağırlıklar değil, her kullanıcı için ayrılan KV Cache'tir. PagedAttention boşluk israfını yok eder, Prefix Caching 40 çalışanın ortak şirket politikasının KV önbelleğini yalnızca 1 kez hesaplar, Continuous Batching ise GPU verimini 5–15× yükseltir. KV Cache'i kapatmak ise hızı felç eder."
    },
    {
      id: "ex-3",
      type: "mcq",
      difficulty: "Hata Ayıklama",
      question: "Speculative Decoding kurarken hedef model olarak Qwen/Qwen3-1.7B, taslak (draft) model olarak farklı bir aileden SmolLM2-135M seçtiniz ve kütüphane hata verdi. Bunun temel sebebi nedir ve doğru kurulumda çıktı kalitesi neden düşmez?",
      hint: "İki modelin kelimeleri hangi sayısal kimliklere (ID) çevirdiğini ve hedef modelin doğrulama adımını hatırlayın.",
      options: [
        "İki model farklı tokenizer sözlüklerine sahip olduğu için token ID'leri uyuşmaz; aynı aileden taslak (ör. Qwen3-0.6B) seçildiğinde hedef model her taslağı tek paralel geçişte doğruladığı için kalite kaybı sıfırdır.",
        "SmolLM2 çok küçük olduğu için hata verir; Speculative Decoding her zaman %10 doğruluk kaybı yaratır.",
        "Speculative Decoding yalnızca CPU'da çalışır, GPU'da desteklenmez.",
        "Taslak modelin hedef modelden daha büyük olması gerekir."
      ],
      correctIndex: 0,
      explanation: "Klasik taslak-doğrulayıcı (assisted generation) yönteminde taslak ve hedef model aynı tokenizer sözlüğünü paylaşmalıdır (ör. Qwen3-0.6B ve Qwen3-1.7B). Hedef model tüm taslak token'ları tek bir paralel ileri geçişte kontrol edip yalnızca kendi olasılık dağılımına uyanları kabul ettiği için sonuç matematiksel olarak kayıpsızdır."
    },
    {
      id: "ex-4",
      type: "mcq",
      difficulty: "Senaryo",
      question: "0.6B parametreli kurumsal RAG modelinizi (my-slm-raft) agresif 3-bit PTQ ile sıkıştırdınız. Hız harika oldu ama Bölüm 6'daki Eval Harness testinde Türkçe kaynak atıf doğruluğu %92'den %71'e düştü. En mantıklı ilk aksiyon nedir?",
      hint: "0.6B gibi çok küçük bir modelde 3-bit ile 6-bit/8-bit arasındaki RAM farkı sadece birkaç yüz megabayttır.",
      options: [
        "Eval Harness'ı devre dışı bırakıp modeli bu haliyle canlıya almak.",
        "0.6B modelde Q6_K veya Q8_0 kuantizasyonuna geçip Eval Harness'ı tekrar koşturmak (sadece ~200–300 MB ek RAM ile kaliteyi kurtarır) veya gerekirse QAT uygulamak.",
        "Sadece temperature değerini 1.8'e yükseltmek.",
        "Modeli eğitmeden doğrudan 70B modele geçmek."
      ],
      correctIndex: 1,
      explanation: "1B altındaki kompakt SLM'lerde yedek kapasite az olduğundan aşırı agresif 2-bit/3-bit PTQ kaliteyi belirgin biçimde bozabilir. 0.6B modelde Q6_K veya Q8_0 (~500–650 MB) hâlâ telefonlara bile rahatça sığar ve doğruluğu neredeyse FP16 düzeyinde geri kazandırır; 4-bit şartsa QAT uygulanmalıdır."
    }
  ],

  keyTakeaways: [
    "Prefill hesaplama darboğazlıdır (TTFT'yi belirler); Decode ise bellek bant genişliği darboğazlıdır (tokens/sn'yi belirler) — küçük ve kuantize edilmiş SLM'ler bu yüzden fiziksel olarak çok daha hızlıdır.",
    "Üretim sunucusunda ham generate() yerine vLLM veya SGLang kullanın: PagedAttention, Continuous Batching ve Prefix Caching aynı GPU'da 5–15× daha fazla kullanıcı taşır.",
    "Speculative Decoding aynı aileden küçük bir taslak modelle (ör. Qwen3-0.6B → Qwen3-1.7B) çıktı kalitesini hiç bozmadan 1.8×–3× hız kazancı verir.",
    "Kuantizasyon körü körüne yapılmaz: Sunucuda FP8/AWQ, laptop ve mobilde GGUF (Q4_K_M; 1B altı modellerde gerekirse Q6_K/Q8_0) seçin ve her sıkıştırma sonrası Bölüm 6 Eval Harness'ı mutlaka yeniden koşturun."
  ]
};
