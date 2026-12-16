window.SLM_CHAPTERS = window.SLM_CHAPTERS || {};

window.SLM_CHAPTERS["ch07"] = {
  id: "ch07",
  number: 7,
  slug: "inference",
  title: "Inference Engineering: KV Cache, PagedAttention, Speculative Decoding & Quantization",
  subtitle: "Accelerate your SLM 3–10× without quality loss, serve more concurrent users per GPU with KV Cache & PagedAttention, and cut VRAM usage by 70% with Quantization & Speculative Decoding.",
  duration: "40 min read + 30 min Colab",
  difficulty: "Intermediate",
  tags: ["KV Cache", "PagedAttention", "vLLM", "Speculative Decoding", "Quantization", "GGUF"],
  prevChapterId: "ch06",
  nextChapterId: "ch08",

  bridgeFromPrev: "Önceki bölümde aligned modelimizi Hybrid RAG, RAFT ve otomatik Eval Harness ile şirket belgelerine dayandırdık (my-slm-raft). Modelimiz artık grounded ve doğru yanıt veriyor — ancak her yanıt 6 saniye sürüyorsa veya 10 kullanıcı aynı anda bağlandığında VRAM doluyorsa üretime çıkamayız. Şimdi bu modeli hızlandırma ve sıkıştırma zamanı!",
  bridgeToNext: "Bu bölümde KV Cache, 4-bit/8-bit Quantization VRAM tasarrufu ve Speculative Decoding hız-kalite dengesini gerçek ölçümlerle doğruladık. Bir sonraki ve son bölümde (Chapter 08) bu mühendislik kararlarını eyleme döküp my-slm-raft (veya my-slm-raft-merged) checkpoint'ini base modele birleştirecek (merge_and_unload), GGUF (Q4_K_M) formatına quantize edecek ve dört gerçek dünya ortamına — bulut (vLLM/Modal), offline laptop (Ollama/llama.cpp/MLX), offline mobil (ExecuTorch/MLC-LLM/PocketPal AI) ve Hugging Face Hub — deploy edeceğiz.",

  objectives: [
    "Prefill (TTFT) ile Decode (tokens/sn) arasındaki temel donanım darboğazını pratik açıdan teşhis etmek.",
    "KV Cache, GQA, Prefix Caching, PagedAttention ve Continuous Batching mekanizmalarının GPU verimini neden 5–15× artırdığını kavramak.",
    "Speculative Decoding (Draft Model + Target Model) ile çıktı kalitesini hiç düşürmeden hızlanma mekanizmasını (production motorlarda 1.8×–3×, eager PyTorch'ta lossless kabul doğrulaması) kavramak.",
    "FP8/INT8, AWQ, GPTQ ve GGUF (Q4_K_M, Q8_0) Quantization formatları ile PTQ vs QAT arasında doğru kurumsal seçimi yapmak."
  ],

  whyItMatters: {
    title: "Why This Matters in Practice",
    body: "Bir SLM'i yalnızca bir kez eğitirsiniz; ama üretimde milyonlarca kez çalıştırırsınız (inference). İyi bir Inference Engineering pratiği aynı donanımda kullanıcı kapasitesini 10 katına çıkarır, aylık $2.000'lık GPU faturasını $150'a düşürür — hatta modelin sıfır bulut maliyetiyle bir laptopta veya telefonda offline çalışmasını mümkün kılar."
  },

  sections: [
    {
      id: "sec-1",
      title: "1. Why Does a Model Feel Slow? Prefill vs. Decode (Restaurant Analogy)",
      paragraphs: [
        "Bir SLM'e uzun bir RAG sorusu gönderdiğinizde perde arkasında aslında birbirinden tamamen farklı <strong>iki ayrı faz</strong> çalışır: <strong>Prefill</strong> ve <strong>Decode</strong>. Bu iki fazı ayırt edemediğinizde hız optimizasyonunu yanlış yerde ararsınız.",
        "Bunu kalabalık bir restoran mutfağı gibi düşünün. <strong>Prefill</strong>, masanın tüm siparişini tek seferde mutfağa gönderip şeflerin bütün malzemeyi aynı anda paralel doğramasıdır: GPU çekirdekleri sonuna kadar meşgul olur (<strong>Compute-bound</strong>). Bu faz, kullanıcının ekranda ilk kelimeyi görme süresini yani <strong>TTFT (Time to First Token)</strong> metriğini belirler.",
        "<strong>Decode</strong> ise yemeği kaşık kaşık servis etmeye benzer. Model her adımda yalnızca <strong>tek bir yeni token</strong> üretir; ancak o tek kelimeyi seçebilmek için tüm model ağırlıklarını ekran kartı belleğinden (VRAM) işlem çekirdeklerine baştan sona taşımak zorundadır. Çekirdekler saniyenin binde birinde işi bitirip yeni veri bekler — asıl darboğaz VRAM ile GPU çekirdekleri arasındaki Memory Bandwidth'tir (<strong>Memory-Bandwidth-bound</strong>) ve bu faz <strong>TPOT (Time Per Output Token)</strong> ile <strong>tokens/saniye</strong> akış hızını belirler."
      ],
      bullets: [
        { label: "Back-of-the-Envelope Memory Math:", text: "1.7B parametreli bir SLM, FP16 (2 byte) formatında yaklaşık 3.4 GB yer kaplar. Ücretsiz Colab T4 GPU'nun Memory Bandwidth'i ~300 GB/sn'dir. Her tek token için 3.4 GB okumak zorundaysanız fiziksel tavan hızınız kabaca 300 ÷ 3.4 ≈ 88 token/sn olur." },
        { label: "Physical Impact of Quantization:", text: "Aynı 1.7B modeli 4-bit'e (~1.0 GB) sıkıştırdığınızda her token için bellekten 3.4 kat daha az veri taşınır; teorik hız tavanınız aynı T4 üzerinde bir anda ~300 token/sn seviyesine fırlar!" },
        { label: "Perceived Speed for Users:", text: "İnsan okuma hızı yaklaşık 10–15 token/sn'dir. Kurumsal sohbette hedefiniz genelde TTFT 0.5 sn altında ve akış hızı 30 token/sn üzerinde olmalıdır." }
      ],
      comparisonTable: {
        headers: ["Property", "Prefill (Prompt Processing)", "Decode (Token Generation)"],
        rows: [
          ["Execution Mode", "Tüm prompt token'ları paralel işlenir", "Adım adım, tek seferde 1 token üretilir"],
          ["Primary Bottleneck", "Compute-bound", "Memory-Bandwidth-bound"],
          ["Metric Governed", "TTFT (İlk Kelimeye Kadar Süre)", "TPOT ve tokens/saniye akış hızı"],
          ["Key Optimization", "FlashAttention / SDPA, Prefix Caching", "Quantization, KV Cache, Speculative Decoding"]
        ]
      },
      callout: {
        type: "intuition",
        title: "Intuition Without Math: Why SLMs Are Physically Much Faster",
        text: "70B parametreli bir LLM 4-bit'te bile ~40 GB ağırlık taşır; her kelimede 40 GB okumak gerekir. 1.7B'lik bir SLM ise sadece ~1 GB taşır. Yani SLM'lerin 10–20 kat hızlı akması bir yazılım hilesi değil, doğrudan fiziksel veri taşıma yasasının sonucudur!"
      }
    },
    {
      id: "sec-2",
      title: "2. KV Cache: Avoid Re-Reading the Same Book on Every Word",
      paragraphs: [
        "Chapter 01'de gördüğümüz gibi Transformer her yeni token'ı üretirken geçmişteki tüm token'lar üzerinde <em>attention</em> hesaplar. Eğer önlem almazsanız, model 500. kelimeyi üretirken ilk 499 kelimenin <strong>Key (K)</strong> ve <strong>Value (V)</strong> özetlerini sıfırdan tekrar hesaplar — 501. kelimede ilk 500'ü yine baştan hesaplar! Bu gereksiz tekrar, uzun yanıtlarda hızı dramatik biçimde çökertir.",
        "<strong>KV Cache</strong> bu israfı kökten çözer: Geçmiş token'ların K ve V özetleri bir kez hesaplanıp VRAM'deki KV Cache alanına iğnelenir. Yeni token geldiğinde yalnızca o tek token'ın K/V çifti hesaplanır ve listenin sonuna eklenir. Böylece yanıt uzadıkça hesaplama işi katlanarak büyümek yerine her yeni kelimede sabit ve küçük bir adıma iner.",
        "Elbette bunun bir bedeli (<em>trade-off</em>) vardır: Context Length uzadıkça ve aynı anda bağlanan kullanıcı sayısı arttıkça bu KV Cache alanı büyür. İşte Chapter 01'de öğrendiğimiz <strong>GQA (Grouped Query Attention)</strong> burada hayat kurtarır — modern SLM'ler K/V head'lerini paylaştırarak KV Cache VRAM tüketimini eski Multi-Head Attention (MHA) modellerine kıyasla tipik olarak <strong>2×–4×</strong> azaltır (örneğin Chapter 01'de gördüğümüz gibi <code>Qwen3-0.6B</code> 16 query / 8 KV head'iyle <strong>2×</strong>, <code>SmolLM2-135M</code> ise 9 query / 3 KV head'iyle <strong>3×</strong> tasarruf sağlar)."
      ],
      bullets: [
        { label: "Prefix Caching:", text: "Şirketinizdeki 100 çalışan aynı 2.000 token'lık system prompt ve RAG şirket politikasıyla soru soruyorsa, modern motorlar (vLLM, SGLang) o ortak başlangıcın KV Cache'ini yalnızca bir kez hesaplar ve 100 kullanıcı arasında ortak kullanır. TTFT %70–90 düşer!" },
        { label: "KV Cache Memory Trap:", text: "Model ağırlıkları yalnızca 3.4 GB tutsa bile, 50 eşzamanlı kullanıcı 8.000 token'lık belge yüklediğinde asıl VRAM'i dolduran şey ağırlıklar değil, şişen KV Cache olur." }
      ],
      codeSnippet: {
        title: "Enable KV Cache in Transformers with One Parameter (Default: True)",
        language: "python",
        code: "# KV Cache KAPALI (her tokenda tüm geçmiş yeniden hesaplanır — çok yavaş!)\nout_slow = model.generate(**inputs, max_new_tokens=128, use_cache=False)\n\n# KV Cache AÇIK (geçmiş K/V özetleri KV Cache'te saklanır — 2x–5x daha hızlı!)\nout_fast = model.generate(**inputs, max_new_tokens=128, use_cache=True)"
      }
    },
    {
      id: "sec-3",
      title: "3. PagedAttention & Continuous Batching: The Secret Behind vLLM & SGLang",
      paragraphs: [
        "Colab'da tek kullanıcıyla <code>model.generate()</code> çağırmak kolaydır; ama aynı SLM'e şirketten 30 kişi aynı anda soru sorduğunda standart PyTorch döngüsü tıkanır. Production serving standardı olan <strong>vLLM</strong> ve <strong>SGLang</strong> motorlarının aynı GPU'da <strong>5×–15× daha fazla istek</strong> karşılayabilmesinin arkasında iki temel sistem tekniği yatar.",
        "Birincisi <strong>PagedAttention</strong>'dır. Eski sunucular, her kullanıcı için olası en uzun yanıt uzunluğu kadar (ör. 4.096 token) bitişik bir VRAM bloğunu peşin ayırmak zorundaydı. Kullanıcı 50 kelimelik kısa bir yanıt aldığında bile ayrılan devasa alan çöp gibi boş kalıyor, GPU belleğinin %60–80'i <em>memory fragmentation</em> yüzünden boşa gidiyordu. PagedAttention, işletim sistemlerinin <strong>virtual memory paging</strong> tekniğini ödünç alır: KV Cache'i 16 token'lık minik sayfalara böler ve bellekte nerede boş yer varsa oraya anlık yerleştirir. Boşluk israfı neredeyse sıfıra iner!",
        "İkincisi <strong>Continuous Batching</strong> tekniğidir. Bunu dolmuş ile metro arasındaki fark gibi düşünün: Eski <em>static batching</em> yönteminde 8 yolcu aynı dolmuşa biner; 7 kişinin yanıtı 20 kelimede bitse bile 8. kişinin 500 kelimelik raporu bitmeden kimse inemez, 7 GPU koltuğu boş bekler. Continuous Batching'de ise her token adımında işi biten kullanıcının koltuğuna bekleme sırasındaki yeni kullanıcı <strong>anında</strong> oturur."
      ],
      bullets: [
        { label: "vLLM (Production Standard):", text: "PagedAttention'ın mucidi. Kurumsal sunucularda en geniş model desteği, otomatik Prefix Caching (--enable-prefix-caching) ve OpenAI uyumlu API sunar." },
        { label: "SGLang (RadixAttention):", text: "Çok turlu agent döngülerinde, ortak RAG context'lerinde ve yapısal JSON çıktılarında KV Cache ağacını (Radix Tree) yeniden kullanarak ekstra hız kazanır." },
        { label: "When Is It Mandatory?:", text: "Tek başınıza laptopta çalışırken şart değildir; ama 5 veya daha fazla eşzamanlı kullanıcısı olan her kurumsal API'de Hugging Face generate() yerine mutlaka vLLM veya SGLang kullanmalısınız." }
      ],
      callout: {
        type: "tooling",
        title: "Practical Engineering Rule",
        text: "Üretim API'sinde ham FastAPI + model.generate() yazmak üretime geçişte en sık yapılan hatadır. Sadece vLLM veya SGLang'e geçerek tek satır model değişikliği yapmadan aynı GPU'da 8–12 kat fazla kullanıcıya hizmet verebilirsiniz."
      },
      visualId: "vis-paged-attention-batching"
    },
    {
      id: "sec-4",
      title: "4. Speculative Decoding: Intern Drafts, Senior Verifies in One Pass",
      paragraphs: [
        "Decode aşamasının her seferinde 1 token ürettiği için Memory Bandwidth'e takıldığını gördük. Peki bir adımlık sürede 3–4 token birden üretebilseydik? <strong>Speculative Decoding</strong> tam olarak bunu yapar — üstelik matematiksel olarak <strong>sıfır kalite düşüşüyle (lossless)</strong>!",
        "Bunu bir kıdemli mimar ile çok hızlı yazan bir stajyerin işbirliği gibi düşünün. Büyük <strong>Target Model</strong>'imiz (ör. <code>Qwen/Qwen3-1.7B</code>) dikkatli ama görece yavaştır. Yanına aynı aileden çok küçük ve şimşek gibi hızlı bir <strong>Draft Model</strong> (ör. <code>Qwen/Qwen3-0.6B</code>) veririz. Stajyer bir çırpıda sonraki 5 kelimeyi taslak olarak yazar. Ardından Target Model, Prefill'de olduğu gibi bu 5 kelimeyi <strong>tek bir paralel geçişte</strong> kontrol eder!",
        "Eğer Target Model ilk 4 taslak kelimeyi onaylarsa, tek bir Target Model adımı maliyetine tam 4 onaylı kelime + kıdemlinin 5. düzeltme kelimesi olmak üzere <strong>5 kelime birden</strong> kazanırsınız! Uyuşmayan noktada Target Model kendi dağılımından düzeltme yaptığı için nihai yanıt, Target Model'i tek başına çalıştırdığınızda alacağınız yanıtla <strong>birebir aynı olasılık dağılımına</strong> sahiptir."
      ],
      bullets: [
        { label: "Real Speedup & Hardware Conditions:", text: "vLLM/SGLang gibi CUDA Graphs destekli production motorlarında veya geniş target/draft oranlarında (ör. 0.6B → 8B) genellikle 1.8×–3× hızlanma sağlar; özellikle Chapter 06'daki RAG citation'ları, JSON şemaları ve kurumsal şablonlarda kabul oranı %80'in üzerine çıkar. Colab'daki eager PyTorch testinde (Qwen3-0.6B → Qwen3-1.7B, ikisi de 28 katmanlı) hızlanma daha mütevazı (~1.0×–1.3×) kalır; esas olarak lossless kabul mekanizmasını doğrudan doğrularız." },
        { label: "Strict Requirement (Tokenizer Match):", text: "Klasik Draft Model yaklaşımında stajyer ve kıdemli model aynı tokenizer vocabulary'sini paylaşmalıdır (örneğin Qwen/Qwen3-0.6B + Qwen/Qwen3-1.7B aynı ailedendir ve sorunsuz eşleşir)." },
        { label: "Modern Alternatives — EAGLE & Medusa / MTP:", text: "Ayrı bir Draft Model yüklemek istemiyorsanız, EAGLE veya Medusa gibi yöntemler Target Model'in son katmanına yalnızca birkaç megabaytlık minik tahmin head'leri ekler. vLLM ve SGLang bu yöntemleri doğrudan destekler." }
      ],
      codeSnippet: {
        title: "Speculative Decoding in 5 Lines with Hugging Face Transformers",
        language: "python",
        code: "# Target Model (Kıdemli) ve Draft Model (Stajyer) aynı tokenizer'ı paylaşır\noutputs = target_model.generate(\n    **inputs,\n    assistant_model=draft_model,  # Draft Model taslak yazar, Target Model doğrular\n    max_new_tokens=128,\n    do_sample=False,\n)"
      },
      visualId: "vis-speculative-timeline"
    },
    {
      id: "sec-5",
      title: "5. Quantization Intuition & Format Guide (FP8, AWQ, GPTQ, GGUF + PTQ vs. QAT)",
      paragraphs: [
        "Model ağırlıkları eğitim sırasında genelde 16-bit (<code>BF16</code> / <code>FP16</code>) ondalıklı sayılar olarak saklanır. <strong>Quantization</strong>, bu hassas sayıları 8-bit veya 4-bit'lik daha kompakt tamsayı/floating-point kutularına sıkıştırma tekniğidir. Oda sıcaklığını <code>23.481927 °C</code> yerine <code>23.5 °C</code> diye kaydetmeye benzer: pratik kararınız neredeyse hiç değişmez ama defterde kapladığı yer dörtte bire iner!",
        "Küçük bir sayısal kontrol yapalım: <strong>1.7B</strong> parametreli bir SLM, FP16'da <strong>~3.4 GB</strong> tutarken 8-bit'te <strong>~1.8 GB</strong>, 4-bit'te yalnızca <strong>~1.0 GB</strong> tutar. <strong>0.6B</strong>'lik bir SLM ise 4-bit'te sadece <strong>~400 MB</strong>'a iner — bu, ortalama bir mobil oyundan bile küçüktür!",
        "<strong>Quantization</strong>'ın iki ana stratejisi vardır: <strong>PTQ (Post-Training Quantization)</strong> modeli eğittikten sonra dakikalar içinde sıkıştırır (GGUF, AWQ, GPTQ). <strong>QAT (Quantization-Aware Training)</strong> ise eğitim veya Fine-Tuning sırasında modele 4-bit yuvarlama gürültüsünü önceden tattırarak düşük hassasiyete bağışıklık kazandırır. <em>Önemli hız notu:</em> Colab'da QLoRA için kullandığımız <code>bitsandbytes NF4</code> formatı <strong>eğitim VRAM'i azaltmak</strong> içindir; tekil inference anında katmanları anlık dequantize ettiği için batch=1 hızında FP16'dan yavaş bile kalabilir. Gerçek üretimde 3–4× decode hızı için mutlaka fused kernel'lı <strong>AWQ (Marlin)</strong>, <strong>GGUF Q4_K_M</strong> veya <strong>FP8</strong> (uzun bağlamda gerekirse FP8 KV Cache ile birlikte) kullanılır."
      ],
      comparisonTable: {
        headers: ["Format", "Bits", "Best Runtime Environment", "Strengths & Notes"],
        rows: [
          ["FP8 / INT8", "8-bit", "vLLM / SGLang (L4, L40S, H100)", "Kalite düşüşü neredeyse %0; yeni nesil GPU'larda doğrudan donanım hızlandırmalı."],
          ["AWQ", "4-bit", "vLLM / SGLang (CUDA GPU)", "Activation-aware; kritik %1 ağırlık kanalını korur, Marlin kernel'ıyla çok hızlı."],
          ["GPTQ", "4-bit", "vLLM / ExLlama / Transformers", "Kalibrasyon verisiyle katman bazlı sıkıştırma; olgun GPU ekosistemi."],
          ["GGUF (Q4_K_M)", "4-bit", "llama.cpp, Ollama, Laptop & Mobil", "Tek taşınabilir dosya! CPU, Apple Silicon ve telefonda hız/kalite altın standardı."],
          ["GGUF (Q6_K / Q8_0)", "6–8 bit", "llama.cpp, Ollama (1B altı SLM'ler)", "Çok küçük SLM'lerde Türkçe dilbilgisi ve RAG doğruluğunu korumak için ideal."]
        ]
      },
      callout: {
        type: "warning",
        title: "Critical Quantization Warning for Sub-1B SLMs!",
        text: "70B'lik bir LLM'de bolca yedek kapasite olduğu için 4-bit PTQ neredeyse hiç hissedilmez. Ancak 135M–0.6B gibi çok kompakt SLM'lerde agresif 4-bit veya 3-bit PTQ, Türkçe eklerde ve RAG citation'larında gözle görülür düşüş yapabilir! Kuralımız net: Quantization sonrası mutlaka Chapter 06 Eval Harness testini yeniden koşturun; düşüş varsa 0.6B modelde Q6_K / Q8_0 seçin (sadece +200 MB ekler!) veya QAT uygulayın."
      }
    },
    {
      id: "sec-6",
      title: "6. Interactive Lab: Hardware Speed & VRAM Calculator",
      paragraphs: [
        "Teoriyi kendi donanım hedeflerinizle somutlaştıralım. Aşağıdaki interaktif hesaplayıcıda donanım hedefini (<strong>Colab T4</strong>, <strong>16 GB RAM Laptop</strong> veya <strong>iPhone/Android Telefon</strong>), Quantization formatını, model boyutunu, Context Length'i, eşzamanlı kullanıcı sayısını ve Speculative Decoding seçeneğini değiştirerek gerçek VRAM tüketimini ve beklenen token/saniye hızını anında görün."
      ],
      interactiveWidgetId: "widget-inference-lab"
    }
  ],

  colabLab: {
    title: "Colab Lab: KV Cache, Quantization & Speculative Decoding Benchmark",
    summary: "Tekrarlanabilir ve birebir karşılaştırılabilir (apples-to-apples) latency/VRAM ölçümleri için bu lab'da temiz Qwen/Qwen3-0.6B ve Qwen/Qwen3-1.7B modellerini benchmark'a alıyoruz; Chapter 06'daki ./my-slm-raft checkpoint'inin merge ve GGUF quantization adımlarını Chapter 08'de gerçekleştireceğiz. Ücretsiz Colab T4 GPU üzerinde 3 kontrollü deney yapacaksınız: (1) KV Cache kapalı vs açık TTFT & decode hız ölçümü, (2) FP16 vs 8-bit vs 4-bit (bitsandbytes) VRAM ve hız kıyaslaması, (3) Qwen3-0.6B Draft Model'iyle Qwen3-1.7B üzerinde lossless Speculative Decoding doğrulaması!",
    notebookFile: "notebooks/07_inference_kvcache_quantization.ipynb",
    gpuRecommendation: "Free Google Colab T4 (16 GB VRAM) — ~10 min",
    estimatedCost: "$0 (Colab Free)",
    datasetsUsed: [
      {
        name: "Qwen/Qwen3-0.6B",
        url: "https://huggingface.co/Qwen/Qwen3-0.6B",
        role: "KV Cache benchmark modeli ve Speculative Decoding Draft Model'i"
      },
      {
        name: "Qwen/Qwen3-1.7B",
        url: "https://huggingface.co/Qwen/Qwen3-1.7B",
        role: "Quantization VRAM testi ve Speculative Decoding Target Model'i"
      },
      {
        name: "merve/turkish_instructions",
        url: "https://huggingface.co/datasets/merve/turkish_instructions",
        role: "Gerçekçi Türkçe talimat promptları ile benchmark doğrulaması (dataset önizleme)"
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
        title: "Step 1: Install Latest Libraries & Build a Precise TTFT/Decode Benchmark Utility",
        explanation: "Qwen3 mimarisi için transformers>=4.51.0 ve bitsandbytes kuruyoruz. CUDA işlemleri asenkron çalıştığı için her süre ölçümünden önce torch.cuda.synchronize() çağıran özel TimingStreamer sınıfımızı tanımlıyoruz. Ayrıca T4 GPU'da otomatik FP16, L4/A100'de BF16 seçen güvenli yardımcı yazıyoruz.",
        code: "!pip install -q -U \"transformers>=4.51.0\" accelerate bitsandbytes datasets\n\nimport gc\nimport time\nimport torch\nfrom transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig\nfrom transformers.generation.streamers import BaseStreamer\n\nhas_cuda = torch.cuda.is_available()\ndevice = \"cuda\" if has_cuda else \"cpu\"\nuse_bf16 = has_cuda and (torch.cuda.get_device_capability()[0] >= 8)\ncompute_dtype = (\n    torch.bfloat16 if use_bf16\n    else (torch.float16 if has_cuda else torch.float32)\n)\n\nprint(\"Cihaz:\", torch.cuda.get_device_name(0) if has_cuda else \"CPU (GPU önerilir!)\")\nprint(f\"Hesaplama tipi (compute_dtype): {compute_dtype} | donanımsal bf16={use_bf16}\")\n\ndef clear_gpu():\n    gc.collect()\n    if torch.cuda.is_available():\n        torch.cuda.empty_cache()\n        torch.cuda.reset_peak_memory_stats()\n\ndef peak_vram_gb():\n    if not torch.cuda.is_available():\n        return 0.0\n    return torch.cuda.max_memory_allocated() / (1024 ** 3)\n\nclass TimingStreamer(BaseStreamer):\n    \"\"\"İlk token süresini (TTFT) ve toplam üretim süresini milisaniye hassasiyetle ölçer.\"\"\"\n    def __init__(self):\n        self.start_time = None\n        self.first_token_time = None\n        self.end_time = None\n        self._seen_prompt = False\n\n    def start(self):\n        if torch.cuda.is_available():\n            torch.cuda.synchronize()\n        self.start_time = time.perf_counter()\n\n    def put(self, value):\n        # generate() ilk put() çağrısında prompt tensor'ını gönderir; onu atlıyoruz\n        if not self._seen_prompt:\n            self._seen_prompt = True\n            return\n        if self.first_token_time is None:\n            if torch.cuda.is_available():\n                torch.cuda.synchronize()\n            self.first_token_time = time.perf_counter()\n\n    def end(self):\n        if torch.cuda.is_available():\n            torch.cuda.synchronize()\n        self.end_time = time.perf_counter()\n\ndef benchmark_generate(model, inputs, max_new_tokens=100, **gen_kwargs):\n    greedy_clean = {\"do_sample\": False, \"temperature\": None, \"top_p\": None, \"top_k\": None}\n    # Warm-up (CUDA çekirdeklerinin ısınması için — gerçek ölçüme dahil değil!)\n    with torch.inference_mode():\n        _ = model.generate(**inputs, max_new_tokens=5, **greedy_clean, **gen_kwargs)\n\n    streamer = TimingStreamer()\n    streamer.start()\n    with torch.inference_mode():\n        output_ids = model.generate(\n            **inputs,\n            max_new_tokens=max_new_tokens,\n            streamer=streamer,\n            **greedy_clean,\n            **gen_kwargs,\n        )\n    prompt_len = inputs[\"input_ids\"].shape[1]\n    new_tokens = int(output_ids.shape[1] - prompt_len)\n    ttft = (streamer.first_token_time or streamer.end_time) - streamer.start_time\n    total_time = streamer.end_time - streamer.start_time\n    decode_time = max(total_time - ttft, 1e-6)\n    tok_per_sec = new_tokens / total_time\n    decode_tps = max(new_tokens - 1, 1) / decode_time\n    return {\n        \"new_tokens\": new_tokens,\n        \"ttft_ms\": ttft * 1000,\n        \"total_s\": total_time,\n        \"tok_per_sec\": tok_per_sec,\n        \"decode_tps\": decode_tps,\n        \"output_ids\": output_ids[0, prompt_len:],\n    }"
      },
      {
        id: "cell-2",
        title: "Step 2: Build a Realistic Turkish RAG Prompt",
        explanation: "KV Cache ve Speculative Decoding farkını net görmek için merve/turkish_instructions dataset'inden bir örnek ve kurumsal bir RAG context'i birleştirerek ~550–700 token'lık gerçekçi bir prompt hazırlıyoruz.",
        code: "from datasets import load_dataset\n\nDEFAULT_BASE_MODEL = \"Qwen/Qwen3-0.6B\"\nMODEL_SMALL = DEFAULT_BASE_MODEL\nMODEL_LARGE = \"Qwen/Qwen3-1.7B\"\n\ntokenizer = AutoTokenizer.from_pretrained(MODEL_SMALL)\n\n# Doğrulanmış Türkçe talimat dataset'inden canlı örnek çek (çevrimdışıysa yedek metin kullan)\nsample_task = \"Şirket çalışanları için uzaktan çalışma ve bilgi güvenliği kurallarını 4 maddede özetle.\"\ntry:\n    ds_tr = load_dataset(\"merve/turkish_instructions\", split=\"train[:5]\")\n    cols = ds_tr.column_names\n    first_col = \"talimat\" if \"talimat\" in cols else cols[0]\n    print(\"merve/turkish_instructions kolonları:\", cols)\n    print(\"Örnek talimat:\", str(ds_tr[0][first_col])[:120])\nexcept Exception as exc:\n    print(\"Dataset önizlemesi atlandı, yerleşik kurumsal prompt kullanılacak:\", exc)\n\nrag_context = (\n    \"BELGE [POL-2026-04]: Kurumsal Bilgi Güvenliği ve Uzaktan Çalışma Politikası.\\n\"\n    \"Madde 1: Tüm çalışanlar şirket içi belgelere erişirken VPN ve çok faktörlü kimlik doğrulama kullanmalıdır.\\n\"\n    \"Madde 2: Müşteri kişisel verileri (KVKK kapsamında TC Kimlik, telefon, e-posta) harici bulut yapay zeka API'lerine gönderilemez; yalnızca şirket içi SLM sunucusu kullanılmalıdır.\\n\"\n    \"Madde 3: Dizüstü bilgisayar diskleri tam disk şifreleme ile korunur ve 5 dakika hareketsizlikte ekran otomatik kilitlenir.\\n\"\n    \"Madde 4: Güvenlik ihlali şüphesinde 30 dakika içinde guvenlik@sirket.internal adresine bildirim yapılır.\\n\"\n    \"Madde 5: Çevrimdışı saha ziyaretlerinde onaylı GGUF paketli yerel SLM uygulaması kullanılabilir.\\n\"\n) * 3  # Prefill ve KV Cache etkisini net ölçmek için gerçekçi uzunluk (~550–700 token)\n\nmessages = [\n    {\"role\": \"system\", \"content\": \"Sen yalnızca verilen belgelere dayanarak kısa, maddeli ve kaynak kodlu yanıt veren kurumsal bir asistansın.\"},\n    {\"role\": \"user\", \"content\": f\"Belgeler:\\n{rag_context}\\nSoru: {sample_task} Yanıtta belge kodunu [POL-2026-04] mutlaka belirt.\"},\n]\n\ntry:\n    prompt_text = tokenizer.apply_chat_template(\n        messages,\n        tokenize=False,\n        add_generation_prompt=True,\n        enable_thinking=False,  # Doğrudan hızlı yanıt modu (Qwen3)\n    )\nexcept TypeError:\n    prompt_text = tokenizer.apply_chat_template(\n        messages,\n        tokenize=False,\n        add_generation_prompt=True,\n    )\ninputs = tokenizer(prompt_text, return_tensors=\"pt\").to(device)\nprint(f\"Hazırlanan prompt uzunluğu: {inputs['input_ids'].shape[1]} token\")"
      },
      {
        id: "cell-3",
        title: "Step 3: Experiment 1 — KV Cache OFF vs. ON (use_cache=False vs. True)",
        explanation: "Qwen/Qwen3-0.6B modelini yükleyip aynı prompt üzerinde 100 yeni token üretiyoruz. KV Cache kapalıyken modelin her yeni tokenda geçmiş ~550–700 token'ı baştan hesaplamasının TTFT, genel hız ve saf decode hızına etkisini canlı göreceksiniz.",
        code: "clear_gpu()\nmodel_small = AutoModelForCausalLM.from_pretrained(\n    MODEL_SMALL,\n    torch_dtype=compute_dtype,\n    device_map=\"auto\" if has_cuda else None,\n)\nmodel_small.eval()\n\nres_nocache = benchmark_generate(model_small, inputs, max_new_tokens=100, use_cache=False)\nres_cache = benchmark_generate(model_small, inputs, max_new_tokens=100, use_cache=True)\n\nspeedup_kv = res_nocache[\"total_s\"] / res_cache[\"total_s\"]\nprint(\"=== DENEY 1: KV CACHE KARŞILAŞTIRMASI (Qwen3-0.6B) ===\")\nprint(f\"KV Cache KAPALI | TTFT: {res_nocache['ttft_ms']:6.1f} ms | Toplam: {res_nocache['total_s']:.2f} sn | Genel: {res_nocache['tok_per_sec']:5.1f} | Decode: {res_nocache['decode_tps']:5.1f} tok/sn\")\nprint(f\"KV Cache AÇIK   | TTFT: {res_cache['ttft_ms']:6.1f} ms | Toplam: {res_cache['total_s']:.2f} sn | Genel: {res_cache['tok_per_sec']:5.1f} | Decode: {res_cache['decode_tps']:5.1f} tok/sn\")\nprint(f\"--> KV Cache Hızlanması: {speedup_kv:.2f}x daha hızlı! (Peak VRAM: {peak_vram_gb():.2f} GB)\")\nprint(\"\\nÖrnek Yanıt (ilk 280 karakter):\")\nprint(tokenizer.decode(res_cache[\"output_ids\"], skip_special_tokens=True)[:280])\n\ndel model_small\nclear_gpu()"
      },
      {
        id: "cell-4",
        title: "Step 4: Experiment 2 — FP16 vs. 8-bit vs. 4-bit NF4 VRAM & Speed Comparison",
        explanation: "Şimdi daha büyük olan Qwen/Qwen3-1.7B modelini sırasıyla FP16/BF16, 8-bit ve 4-bit (NF4 + double quant) olarak yüklüyoruz. VRAM'in ~3.5 GB'tan ~1.3 GB'a nasıl düştüğüne ve bitsandbytes (eğitim odaklı) vs AWQ/GGUF (inference odaklı) arasındaki pratik hız farkına dikkat edin!",
        code: "quant_results = []\n\nconfigs = [\n    (\"FP16/BF16 (Base)\", None),\n    (\"8-bit (bitsandbytes)\", BitsAndBytesConfig(load_in_8bit=True)),\n    (\n        \"4-bit NF4 (bitsandbytes)\",\n        BitsAndBytesConfig(\n            load_in_4bit=True,\n            bnb_4bit_quant_type=\"nf4\",\n            bnb_4bit_use_double_quant=True,\n            bnb_4bit_compute_dtype=compute_dtype,\n        ),\n    ),\n]\n\nfor label, q_cfg in configs:\n    if q_cfg is not None and not has_cuda:\n        print(f\"{label} GPU gerektirdiği için CPU ortamında atlandı.\")\n        continue\n    clear_gpu()\n    load_kwargs = {\"device_map\": \"auto\" if has_cuda else None}\n    if q_cfg is not None:\n        load_kwargs[\"quantization_config\"] = q_cfg\n    else:\n        load_kwargs[\"torch_dtype\"] = compute_dtype\n\n    m = AutoModelForCausalLM.from_pretrained(MODEL_LARGE, **load_kwargs)\n    m.eval()\n    res = benchmark_generate(m, inputs, max_new_tokens=96, use_cache=True)\n    vram = peak_vram_gb()\n    quant_results.append((label, vram, res[\"ttft_ms\"], res[\"tok_per_sec\"], res[\"decode_tps\"]))\n    print(f\"{label:26s} | VRAM: {vram:4.2f} GB | TTFT: {res['ttft_ms']:6.1f} ms | Genel: {res['tok_per_sec']:5.1f} | Decode: {res['decode_tps']:5.1f} tok/sn\")\n    del m\n    clear_gpu()\n\nprint(\"\\nMühendis Notu: bitsandbytes NF4 VRAM'i %60+ düşürür (QLoRA için harikadır),\")\nprint(\"ancak üretim hızı için Chapter 08'de göreceğimiz GGUF Q4_K_M ve AWQ (Marlin) kernel'ları çok daha hızlıdır!\")"
      },
      {
        id: "cell-5",
        title: "Step 5: Experiment 3 — Speculative Decoding (Qwen3-0.6B Draft + Qwen3-1.7B Target)",
        explanation: "Aynı Qwen3 ailesinden iki modeli (toplam ~4.6 GB VRAM — T4'e rahatça sığar) birlikte yüklüyoruz. Qwen3-1.7B'yi tek başına ve Qwen3-0.6B Draft Model'iyle kıyaslayıp hem hız farkını hem çıktıların birebir eşleştiğini doğruluyoruz!",
        code: "clear_gpu()\n\ntarget_model = AutoModelForCausalLM.from_pretrained(\n    MODEL_LARGE,\n    torch_dtype=compute_dtype,\n    device_map=\"auto\" if has_cuda else None,\n)\ntarget_model.eval()\n\ndraft_model = AutoModelForCausalLM.from_pretrained(\n    MODEL_SMALL,\n    torch_dtype=compute_dtype,\n    device_map=\"auto\" if has_cuda else None,\n)\ndraft_model.eval()\n\n# 1) Tek başına Target Model (Qwen3-1.7B)\nres_target_only = benchmark_generate(\n    target_model, inputs, max_new_tokens=120, use_cache=True\n)\n\n# 2) Speculative Decoding (Qwen3-0.6B Draft Model + Qwen3-1.7B Target Model)\nres_spec = benchmark_generate(\n    target_model,\n    inputs,\n    max_new_tokens=120,\n    use_cache=True,\n    assistant_model=draft_model,\n)\n\ntext_base = tokenizer.decode(res_target_only[\"output_ids\"], skip_special_tokens=True)\ntext_spec = tokenizer.decode(res_spec[\"output_ids\"], skip_special_tokens=True)\nexact_match = (text_base.strip() == text_spec.strip())\nspeedup_spec = res_target_only[\"total_s\"] / res_spec[\"total_s\"]\n\nprint(\"=== DENEY 3: SPECULATIVE DECODING (Qwen3-0.6B -> Qwen3-1.7B) ===\")\nprint(f\"Tek Başına 1.7B   | TTFT: {res_target_only['ttft_ms']:6.1f} ms | Süre: {res_target_only['total_s']:.2f} sn | Genel: {res_target_only['tok_per_sec']:5.1f} | Decode: {res_target_only['decode_tps']:5.1f} tok/sn\")\nprint(f\"Speculative (0.6B)| TTFT: {res_spec['ttft_ms']:6.1f} ms | Süre: {res_spec['total_s']:.2f} sn | Genel: {res_spec['tok_per_sec']:5.1f} | Decode: {res_spec['decode_tps']:5.1f} tok/sn\")\nprint(f\"--> Speculative Hızlanma: {speedup_spec:.2f}x | Birebir Aynı Çıktı mı?: {exact_match}\")\nprint(f\"Toplam Peak VRAM (iki model birlikte): {peak_vram_gb():.2f} GB\")\nprint(\"\\nMühendis Notu:\")\nprint(\" - Eager PyTorch'ta Qwen3-0.6B ve Qwen3-1.7B ikisi de 28 katmanlı olduğundan\")\nprint(\"   hızlanma genelde mütevazıdır (~1.0x-1.3x). Üretimde vLLM/SGLang (CUDA Graphs)\")\nprint(\"   veya daha büyük target/draft oranı (ör. 0.6B -> 8B) 1.8x-3x hız kazancı sağlar.\")\nprint(\" - FP16 floating-point yuvarlamasında çok yakın logit eşitliklerinde nadiren 1 token\")\nprint(\"   farkı görülebilir; teorik dağılım eşdeğerliği tamdır.\")\n\ndel draft_model, target_model\nclear_gpu()"
      },
      {
        id: "cell-6",
        title: "Step 6: Benchmark Summary Report & Prep for Chapter 8",
        explanation: "Üç deneyin bulgularını tek tabloda özetleyip Chapter 08'de (GGUF dönüştürme, Ollama, vLLM/Modal ve mobil deployment) kullanacağımız donanım bütçesi kararımızı çıkarıyoruz.",
        code: "print(\"=\" * 82)\nprint(\"CHAPTER 07 INFERENCE ENGINEERING BENCHMARK SUMMARY\")\nprint(\"=\" * 82)\nprint(f\"1. KV Cache Etkisi (0.6B):       {speedup_kv:.2f}x hızlanma | Decode: {res_nocache['decode_tps']:.1f} -> {res_cache['decode_tps']:.1f} tok/sn\")\nfor label, vram, ttft, tps, dtps in quant_results:\n    print(f\"2. Quantization [{label:24s}]: {vram:4.2f} GB VRAM | TTFT: {ttft:5.1f} ms | Genel: {tps:5.1f} | Decode: {dtps:5.1f} tok/sn\")\nprint(f\"3. Speculative Decoding (1.7B):  {speedup_spec:.2f}x hızlanma | Decode: {res_target_only['decode_tps']:.1f} -> {res_spec['decode_tps']:.1f} tok/sn | Eşleşme: {exact_match}\")\nprint(\"-\" * 82)\nprint(\"Sonraki Adım (Chapter 08): my-slm-raft (veya my-slm-raft-merged) checkpoint'ini\")\nprint(\"GGUF (Q4_K_M), Ollama Modelfile ve Modal+vLLM bulut sunucusuna dönüştüreceğiz!\")"
      }
    ],
    checklist: [
      { id: "lab-1", text: "GPU ortamını doğruladım ve TimingStreamer ile TTFT / decode token/sn ölçümü yaptım" },
      { id: "lab-2", text: "KV Cache kapalı vs açık farkını Qwen3-0.6B üzerinde gözlemledim" },
      { id: "lab-3", text: "FP16, 8-bit ve 4-bit NF4 arasındaki VRAM tasarrufunu ölçtüm" },
      { id: "lab-4", text: "Qwen3-0.6B + Qwen3-1.7B ile lossless Speculative Decoding mekanizmasını doğruladım" }
    ]
  },

  exercises: [
    {
      id: "ex-1",
      type: "mcq",
      difficulty: "Core",
      question: "Tek bir kullanıcı sohbet ederken yanıtın ekrana akma hızı (tokens/sn) ağırlıklı olarak hangi donanım kaynağına takılır ve 4-bit Quantization bunu neden hızlandırır?",
      hint: "Decode aşamasında her tek kelime için modelin tüm ağırlıklarına ne olduğunu düşünün.",
      options: [
        "GPU Tensor Core hesaplama kapasitesine (Compute-bound) takılır; 4-bit yalnızca disk boyutunu azaltır, decode hızını etkilemez.",
        "GPU Memory Bandwidth'ine (Memory-Bandwidth-bound) takılır; 4-bit her token için VRAM'den taşınan byte miktarını ~4× azaltarak akış hızını artırır.",
        "KV Cache boyutuna takılır; 4-bit quantization yalnızca prompt token'larının embedding vector'larını sıkıştırır.",
        "Host-to-GPU PCIe veri yoluna takılır; 4-bit quantization her adımda CPU'dan gönderilen token sayısını azaltır."
      ],
      correctIndex: 1,
      explanation: "Decode aşamasında model her adımda yalnızca 1 token üretmesine rağmen tüm ağırlıkları VRAM'den çekirdeklere okumak zorundadır (Memory-Bandwidth-bound). Ağırlıkları 16-bit'ten 4-bit'e düşürmek, her token için taşınan veri miktarını dörtte bire indirerek fiziksel akış tavanını doğrudan yükseltir."
    },
    {
      id: "ex-2",
      type: "mcq",
      difficulty: "Scenario",
      question: "1.7B'lik (FP16'da yalnızca ~3.4 GB) SLM'inizi 24 GB VRAM'li bir sunucuda çalıştırıyorsunuz. Ancak 40 çalışan aynı anda 4.000 token'lık şirket politika metniyle soru sorduğunda sunucu 'CUDA Out of Memory' verip çöküyor ve TTFT 8 saniyeye çıkıyor. En etkili mühendislik çözümü hangisidir?",
      hint: "3.4 GB ağırlık 24 GB'a rahat sığıyorsa VRAM'i dolduran başka bir yapı vardır; ayrıca 40 çalışan aynı şirket politikasını gönderiyor!",
      options: [
        "Model ağırlıklarını 4-bit'e düşürmek tek başına tüm 40 kullanıcının KV Cache taşmasını ve 8 sn TTFT'yi çözer.",
        "KV Cache'i kapatmak (use_cache=False) — böylece bellek hiç dolmaz.",
        "vLLM veya SGLang'e geçerek PagedAttention (memory fragmentation olmadan KV Cache yönetimi) + Continuous Batching + Automatic Prefix Caching açmak.",
        "Static batch size'ı 40'a çıkarıp tüm istekleri tek bir büyük batch içinde senkron çalıştırmak."
      ],
      correctIndex: 2,
      explanation: "40 eşzamanlı uzun context'te VRAM'i dolduran şey ağırlıklar değil, her kullanıcı için ayrılan KV Cache'tir. PagedAttention memory fragmentation israfını yok eder, Prefix Caching 40 çalışanın ortak şirket politikasının KV Cache'ini yalnızca 1 kez hesaplar, Continuous Batching ise GPU verimini 5–15× yükseltir. KV Cache'i kapatmak ise hızı felç eder."
    },
    {
      id: "ex-3",
      type: "mcq",
      difficulty: "Debugging",
      question: "Speculative Decoding kurarken Target Model olarak Qwen/Qwen3-1.7B, Draft Model olarak farklı bir aileden SmolLM2-135M seçtiniz ve kütüphane hata verdi. Bunun temel sebebi nedir ve doğru kurulumda çıktı kalitesi neden düşmez?",
      hint: "İki modelin kelimeleri hangi sayısal kimliklere (ID) çevirdiğini ve Target Model'in doğrulama adımını hatırlayın.",
      options: [
        "İki model farklı tokenizer vocabulary'lerine sahip olduğu için token ID'leri uyuşmaz; aynı aileden Draft Model (ör. Qwen3-0.6B) seçildiğinde Target Model her taslağı tek paralel geçişte doğruladığı için kalite düşüşü sıfırdır.",
        "Draft Model ile Target Model'in katman sayıları farklı olduğu için hata verir; Speculative Decoding her zaman hafif doğruluk kaybı yaratır.",
        "Hugging Face Transformers yalnızca Qwen2.5 ailesinde assisted generation destekler; Qwen3'te bu özellik yoktur.",
        "Draft Model'in Target Model ile birebir aynı gizli boyut (hidden_size) ve parametre sayısına sahip olması zorunludur."
      ],
      correctIndex: 0,
      explanation: "Klasik draft-verifier (assisted generation) yönteminde Draft Model ve Target Model aynı tokenizer vocabulary'sini paylaşmalıdır (ör. Qwen3-0.6B ve Qwen3-1.7B). Target Model tüm taslak token'ları tek bir paralel forward pass'te kontrol edip yalnızca kendi olasılık dağılımına uyanları kabul ettiği için sonuç matematiksel olarak lossless'tır."
    },
    {
      id: "ex-4",
      type: "mcq",
      difficulty: "Scenario",
      question: "0.6B parametreli kurumsal RAG modelinizi (my-slm-raft) agresif 3-bit PTQ ile sıkıştırdınız. Hız harika oldu ama Chapter 06'daki Eval Harness testinde Türkçe Citation Accuracy %92'den %71'e düştü. En mantıklı ilk aksiyon nedir?",
      hint: "0.6B gibi çok küçük bir modelde 3-bit ile 6-bit/8-bit arasındaki RAM farkı sadece birkaç yüz megabayttır.",
      options: [
        "3-bit modelin hızını korumak için yalnızca retrieval top_k değerini 3'ten 15'e çıkarıp daha uzun context göndermek.",
        "0.6B modelde Q6_K veya Q8_0 Quantization'a geçip Eval Harness'ı tekrar koşturmak (sadece ~200–300 MB ek RAM ile kaliteyi kurtarır) veya gerekirse QAT uygulamak.",
        "Inference sırasında sampling temperature değerini 0.9'a çıkararak modelin daha zengin Türkçe ekler üretmesini sağlamak.",
        "Aynı 3-bit quantized dosya üzerinde ek 2 epoch LoRA fine-tuning yaparak kaybolan doğruluğu geri kazanmak."
      ],
      correctIndex: 1,
      explanation: "1B altındaki kompakt SLM'lerde yedek kapasite az olduğundan aşırı agresif 2-bit/3-bit PTQ kaliteyi belirgin biçimde bozabilir. 0.6B modelde Q6_K veya Q8_0 (~500–650 MB) hâlâ telefonlara bile rahatça sığar ve doğruluğu neredeyse FP16 düzeyinde geri kazandırır; 4-bit şartsa QAT uygulanmalıdır."
    }
  ],

  keyTakeaways: [
    "Prefill Compute-bound'dur (TTFT'yi belirler); Decode ise Memory-Bandwidth-bound'dur (tokens/sn'yi belirler) — küçük ve quantized SLM'ler bu yüzden fiziksel olarak çok daha hızlıdır.",
    "Üretim sunucusunda ham generate() yerine vLLM veya SGLang kullanın: PagedAttention, Continuous Batching ve Prefix Caching aynı GPU'da 5–15× daha fazla kullanıcı taşır.",
    "Speculative Decoding aynı aileden küçük bir Draft Model ile çıktı kalitesini bozmadan hız kazancı sunar: vLLM/SGLang (CUDA Graphs) veya geniş target/draft oranında (ör. 0.6B → 8B) 1.8×–3× hızlanma sağlarken, Colab T4 eager PyTorch'ta (0.6B → 1.7B) lossless doğrulama mekanizmasını (~1.0×–1.3×) test ederiz.",
    "Quantization körü körüne yapılmaz: Sunucuda FP8/AWQ, laptop ve mobilde GGUF (Q4_K_M; 1B altı modellerde gerekirse Q6_K/Q8_0) seçin ve her Quantization sonrası Chapter 06 Eval Harness'ı mutlaka yeniden koşturun."
  ]
};
