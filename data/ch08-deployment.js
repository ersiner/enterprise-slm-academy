window.SLM_CHAPTERS = window.SLM_CHAPTERS || {};

window.SLM_CHAPTERS["ch08"] = {
  id: "ch08",
  number: 8,
  slug: "deployment",
  title: "Üretim Dağıtımı (Bulut, Laptop, Offline Telefon) ve Bitirme Projesi",
  subtitle: "Tek Model, Dört Ortam: Optimize ettiğiniz SLM'i scale-to-zero bulut API'sine, %100 çevrimdışı laptopa, internet gerektirmeyen telefona ve Hugging Face Hub'a taşıyın.",
  duration: "45 dk okuma + 35 dk Colab Lab",
  difficulty: "İleri",
  tags: ["vLLM", "Modal", "GGUF", "Ollama", "llama.cpp", "MLX", "ExecuTorch", "Capstone"],
  prevChapterId: "ch07",
  nextChapterId: null,

  bridgeFromPrev: "Önceki bölümde KV Cache, 4-bit/8-bit kuantizasyon VRAM tasarrufu ve Speculative Decoding hız-kalite dengesini gerçek benchmark'larla ölçtük. Şimdi son kilometreye geldik: my-slm-raft LoRA adaptörümüzü ana modele kayıpsız birleştirip (merge_and_unload) GGUF Q4_K_M formatına kuantize edecek, 4 farklı gerçek dünya ortamına dağıtacak ve Akademi Bitirme Projemizi tamamlayacağız!",
  bridgeToNext: null,

  objectives: [
    "LoRA adaptörünü ana ağırlıklara kayıpsız birleştirip (merge_and_unload) tüm dağıtım formatları için temiz kaynak checkpoint üretmek.",
    "vLLM / SGLang ve Modal (scale-to-zero) ile boşta $0 maliyetli, OpenAI uyumlu ve PII maskelemeli kurumsal bulut API'si kurmak.",
    "GGUF (Q4_K_M / Q8_0), llama.cpp (llama-server), Ollama (Modelfile) ve Apple MLX ile %100 çevrimdışı laptop dağıtımı yapmak.",
    "ExecuTorch, MLC-LLM ve llama.cpp mobil (PocketPal AI) ile 1.5 GB RAM bütçesinde offline telefon dağıtımını planlamak ve Ch01→Ch08 Bitirme Projesi'ni Hugging Face Hub'da yayınlamak."
  ],

  whyItMatters: {
    title: "Pratikte Ne İşe Yarar?",
    body: "Colab defterinde bekleyen bir modelin iş değeri sıfırdır. Küçük Dil Modellerinin (0.6B–3B) 70B'lik devlere karşı en büyük süper gücü 'Tek Model, Dört Ortam' esnekliğidir: Eğittiğiniz aynı model aynı hafta içinde hem 100 çalışanlı bir bulut API'sini, hem internetsiz bir fabrika laptopunu hem de bir saha mühendisinin telefonunu çalıştırabilir!"
  },

  sections: [
    {
      id: "sec-1",
      title: "1. Tek Model, Dört Ortam: Önce LoRA Birleştirme (merge_and_unload)",
      paragraphs: [
        "Bölüm 4, 5 ve 6 boyunca temel SLM'imizin üzerine yalnızca ~20–50 MB büyüklüğünde ince bir <strong>LoRA adaptörü</strong> (<code>my-slm-raft</code>) eğittik. Üretim ortamına geçerken ilk adımımız, bu adaptör matrislerini ana modelin ağırlıklarına kalıcı olarak eklemektir (<code>merge_and_unload()</code>). Böylece çalışma zamanında ekstra matris çarpımı kalmaz — ek gecikme tam olarak <strong>sıfır</strong> olur!",
        "Birleştirilmiş temiz FP16/BF16 klasörümüz (<code>./my-slm-raft-merged</code>) tüm dağıtım hedeflerinin ana kaynağıdır: Bu tek klasörden bulut için <strong>vLLM / AWQ</strong> sunucusu, laptop ve telefon için <strong>GGUF (Q4_K_M / Q8_0)</strong> paketi, Apple Silicon Mac'ler için <strong>MLX</strong> paketi üretiriz."
      ],
      comparisonTable: {
        headers: ["Ortam", "İdeal SLM Boyutu", "Format & Motor", "Aylık Maliyet & Avantaj"],
        rows: [
          ["1. Bulut / On-Prem API", "1.7B – 4B", "FP16/FP8/AWQ + vLLM / SGLang (Modal)", "Boşta $0 (scale-to-zero); 50+ eşzamanlı kullanıcı"],
          ["2. Offline Laptop", "0.6B – 3B", "GGUF (Q4_K_M / Q8_0) + Ollama / llama.cpp / MLX", "$0 API ücreti; %100 hava boşluklu (air-gapped) gizlilik"],
          ["3. Offline Telefon", "0.6B – 1.7B", "GGUF Q4_K_M / ExecuTorch / MLC-LLM", "$0; 1.5 GB altı RAM bütçesiyle internetsiz saha kullanımı"],
          ["4. HF Hub & Kurumsal Kayıt", "Tüm Sürümler", "Safetensors + GGUF + Model Card (Eval Skoru)", "Tekrarlanabilir sürümleme ve ekip içi tek tık paylaşım"]
        ]
      },
      codeSnippet: {
        title: "LoRA Adaptörünü Ana Modele Kayıpsız Birleştirme",
        language: "python",
        code: "import torch\nfrom transformers import AutoModelForCausalLM, AutoTokenizer\nfrom peft import PeftModel\n\n# KRİTİK: Ana modeli 4-bit değil, temiz FP16/BF16 olarak yükleyin!\nbase = AutoModelForCausalLM.from_pretrained(\"Qwen/Qwen3-0.6B\", torch_dtype=torch.float16)\ntokenizer = AutoTokenizer.from_pretrained(\"Qwen/Qwen3-0.6B\")\n\nmerged = PeftModel.from_pretrained(base, \"./my-slm-raft-adapter\").merge_and_unload()\nmerged.save_pretrained(\"./my-slm-raft-merged\", safe_serialization=True)\ntokenizer.save_pretrained(\"./my-slm-raft-merged\")"
      },
      callout: {
        type: "warning",
        title: "QLoRA Birleştirme Tuzağı (Asla 4-bit Üzerinde Merge Yapmayın!)",
        text: "Eğitimi 4-bit QLoRA ile yapmış olsanız bile, merge_and_unload() işlemini asla 4-bit (bitsandbytes) yüklenmiş model üzerinde çalıştırmayın! Bu işlem yuvarlama hatalarını katlayarak çıktıyı bozar. Her zaman ana modeli FP16/BF16 olarak yeniden yükleyin, LoRA'yı birleştirin, kaydedin ve kuantizasyonu (GGUF veya AWQ) ancak ondan sonra yapın."
      }
    },
    {
      id: "sec-2",
      title: "2. Ortam 1 — Bulut & On-Prem Sunucu: vLLM, SGLang ve Modal (Scale-to-Zero)",
      paragraphs: [
        "Kurumsal bir web uygulaması, Slack botu veya şirket içi arama motoru kuruyorsanız ilk durağınız <strong>vLLM</strong> veya <strong>SGLang</strong> sunucusudur. İki motor da tek komutla <strong>OpenAI uyumlu API</strong> (<code>/v1/chat/completions</code>) açar — mevcut yazılım ekibiniz OpenAI SDK'sında yalnızca <code>base_url</code> satırını değiştirerek anında kendi özel SLM'inize geçebilir!",
        "Ancak şirket içi bir asistan yalnızca mesai saatlerinde (09:00–18:00) trafik alıyorsa, 7/24 açık duran aylık $1.200'lık bir GPU sunucusu kiralamak büyük israftır. 2026'nın en pratik çözümü <strong>Modal</strong> gibi <strong>sunucusuz (serverless) GPU</strong> platformlarıdır: İstek geldiğinde vLLM konteyneriniz saniyeler içinde uyanır, 5 dakika boyunca trafik gelmezse otomatik kapanır (<strong>scale-to-zero</strong>) — boşta beklerken GPU faturanız tam olarak <strong>$0</strong>'dır!",
        "Canlıya çıktığınız ilk gün temel <strong>gözlemlenebilirlik (observability)</strong> ve <strong>KVKK/PII güvenliği</strong> mutlaka devrede olmalıdır: Kullanıcı sorularını loglamadan önce TC Kimlik, telefon ve e-posta gibi kişisel verileri otomatik maskeleyin; her hafta üretimden rastgele 50 soruyu Bölüm 6'daki Eval Harness'tan geçirerek sessiz kalite düşüşlerini yakalayın."
      ],
      bullets: [
        { label: "İzlenecek 4 Temel Metrik:", text: "1) TTFT P50/P95 (ilk kelime gecikmesi), 2) tokens/sn akış hızı (hedef 25+ tok/sn), 3) KV Cache doluluk oranı (%85 üzeri kuyruk alarmı), 4) Hata ve reddetme oranı." },
        { label: "Prefix Caching Açık Olsun:", text: "vLLM başlatırken --enable-prefix-caching bayrağını mutlaka ekleyin; aynı sistem talimatı ve RAG başlığını paylaşan çalışanlarda TTFT anında 3–5× düşer." },
        { label: "PII Maskeleme Kuralı:", text: "Üretim prompt loglarını asla ham saklamayın. Basit bir regex/NER katmanıyla TC Kimlik (11 hane), telefon ve e-postaları [PII_MASKED] olarak temizleyin." }
      ],
      codeSnippet: {
        title: "vLLM Sunucusunu Başlatma ve OpenAI SDK ile Çağrı",
        language: "bash",
        code: "# 1) Sunucuda (veya Modal konteynerinde) OpenAI uyumlu API aç:\nvllm serve ./my-slm-raft-merged \\\n  --served-model-name my-slm-raft \\\n  --enable-prefix-caching \\\n  --max-model-len 4096 \\\n  --port 8000\n\n# 2) Herhangi bir uygulamadan mevcut OpenAI istemcisiyle çağır:\n# client = OpenAI(base_url=\"https://<modal-url>/v1\", api_key=\"internal-token\")"
      }
    },
    {
      id: "sec-3",
      title: "3. Ortam 2 — Laptop %100 Offline: GGUF, llama.cpp, Ollama ve Apple MLX",
      paragraphs: [
        "Savunma, finans, hukuk veya sağlık gibi sektörlerde en sık duyacağınız cümle şudur: <em>'Verimiz tek byte bile şirket dışına veya internete çıkamaz.'</em> İşte burada <strong>GGUF</strong> formatı sahneye çıkar. GGUF, model ağırlıklarını, tokenizer'ı ve sohbet şablonunu tek bir taşınabilir dosyada (ör. <code>my-slm-raft-q4_k_m.gguf</code> — sadece ~400 MB–1.1 GB!) paketler.",
        "Birleştirilmiş modelimizi <code>llama.cpp</code> içindeki <code>convert_hf_to_gguf.py</code> aracıyla FP16 GGUF'a çevirip ardından <code>llama-quantize</code> ile <strong>Q4_K_M</strong> (en iyi hız/kalite dengesi) veya 1B altı modellerde ekstra doğruluk için <strong>Q8_0</strong> seviyesine sıkıştırırız. Artık bu tek dosyayı Wi-Fi kapalı bir dizüstü bilgisayarda bile çalıştırabilirsiniz!",
        "Laptop ortamında 2026'da üç harika yerel motor öne çıkar: sıfır Python bağımlılıklı <strong><code>llama.cpp</code> (<code>llama-server</code>)</strong>, Docker kolaylığında ekip dağıtımı sunan <strong>Ollama</strong> ve Apple Silicon (M1–M4) Mac'lerde birleşik belleği son damlasına kadar kullanan <strong>Apple MLX</strong>."
      ],
      bullets: [
        { label: "llama.cpp (llama-server):", text: "Tek bir C++ çalıştırılabilir dosyasıyla hem dahili web sohbet arayüzü hem yerel OpenAI API (localhost:8080/v1) açar; Windows, Linux ve macOS'ta sorunsuz çalışır." },
        { label: "Ollama + Özel Modelfile:", text: "Şirket sistem talimatınızı, temperature=0.2 ayarınızı ve GGUF dosyanızı 5 satırlık bir Modelfile içine koyup 'ollama create my-slm-raft -f Modelfile' komutuyla tüm ekibe tek standartta dağıtabilirsiniz." },
        { label: "Apple MLX (Mac M1/M2/M3/M4):", text: "Apple'ın Unified Memory yapısına özel tasarlanmıştır. 'mlx_lm.convert --hf-path ./my-slm-raft-merged -q' komutuyla 4-bit MLX paketini üretip en düşük pil tüketimiyle saniyede 60–120 token hız alabilirsiniz." }
      ],
      codeSnippet: {
        title: "Kurumsal Çevrimdışı Asistan İçin Hazır Ollama Modelfile",
        language: "dockerfile",
        code: "FROM ./my-slm-raft-q4_k_m.gguf\n\nPARAMETER temperature 0.2\nPARAMETER top_p 0.9\nPARAMETER num_ctx 4096\n\nSYSTEM \"\"\"Sen şirket içi belgelere dayanan kurumsal bir Türkçe asistansın.\nYalnızca verilen bağlamdaki bilgilere göre kısa, net ve kaynak kodlu yanıt ver.\nBelgede bilgi yoksa uydurma, 'Bu bilgi sağlanan belgelerde yer almıyor' de.\"\"\""
      }
    },
    {
      id: "sec-4",
      title: "4. Ortam 3 — Offline Telefon (iOS & Android): Cebinize Sığan Yapay Zeka",
      paragraphs: [
        "İnternet çekmeyen bir rüzgâr türbininin tepesindeki saha teknisyeni, uçakta sporcusunun antrenman notlarını özetleyen bir koç ya da hastane içinde hasta verisini buluta göndermeden özetlemek isteyen bir doktor düşünün. 2026 itibarıyla <strong>0.6B–1.7B</strong> boyutundaki kuantize SLM'ler modern iPhone ve Android telefonlarda tamamen çevrimdışı olarak saniyede 15–40 token hızla çalışabiliyor!",
        "Ancak telefondaki en büyük tuzak <strong>RAM ve ısınma bütçesidir</strong>. Telefonunuzda '8 GB RAM' yazması uygulamanıza 8 GB verileceği anlamına gelmez: iOS (<em>Jetsam</em>) ve Android (<em>LMK</em>), bellek tüketimi <strong>1.5–2.0 GB</strong> sınırını aşan uygulamaları kullanıcıya sormadan anında kapatır! Ayrıca büyük bir modeli uzun süre çalıştırmak işlemciyi ısıtıp pili hızla eritir.",
        "Bu yüzden mobilin altın kuralı (<em>sweet spot</em>) nettir: <strong>0.6B–1.7B SLM + Q4_K_M kuantizasyon (~400 MB–1.1 GB) + 2.048 token bağlam</strong>. Bu kombinasyon hem toplam RAM'i 1.5 GB altında tutar hem de telefonu ısıtmadan akıcı bir çevrimdışı deneyim sunar."
      ],
      bullets: [
        { label: "ExecuTorch (PyTorch Resmi Mobil Motoru):", text: "PyTorch modelinizi doğrudan iOS (CoreML/Metal) ve Android (Vulkan/Qualcomm NPU/XNNPACK) uygulamalarına gömmek isteyen mobil ekiplerin kurumsal tercihi." },
        { label: "MLC-LLM:", text: "TVM derleyicisiyle modeli doğrudan telefonun GPU'suna (Metal/Vulkan) özel derleyerek çok yüksek token/saniye hızları sunar." },
        { label: "llama.cpp Mobil & PocketPal AI:", text: "Colab'da ürettiğiniz aynı .gguf dosyasını hiç yeniden dönüştürmeden iOS/Android uygulamalarına gömebilirsiniz; tek satır Swift/Kotlin yazmadan test etmek için açık kaynaklı PocketPal AI uygulamasına GGUF dosyanızı yüklemeniz yeterli!" }
      ],
      callout: {
        type: "tip",
        title: "2 Dakikada Telefonda Canlı Test İpucu",
        text: "Bu bölümün Colab Lab'ında üreteceğiniz ~400 MB'lık my-slm-raft-q4_k_m.gguf dosyasını telefonunuza aktarın ve açık kaynaklı llama.cpp tabanlı PocketPal AI uygulamasıyla açıp uçak moduna geçin — kendi eğittiğiniz Türkçe kurumsal asistanın sıfır internetle cebinizde yanıt verdiğini göreceksiniz!"
      }
    },
    {
      id: "sec-5",
      title: "5. İnteraktif Karar Matrisi: 4 Ortamda Dağıtım Seçici ve CLI Üretici",
      paragraphs: [
        "Hangi proje için Modal+vLLM bulutu, hangisi için Ollama/llama.cpp/MLX laptopu, hangisi için offline telefon veya Hugging Face Hub dağıtımı seçmelisiniz? Aşağıdaki 4 ortamlı dağıtım seçicide hedef dağıtım ortamınızı seçin — hangi senaryoda tercih edildiğini, önerilen 2026 araç setini ve tek tıkla kopyalanabilir başlangıç CLI komutlarını anında görün."
      ],
      interactiveWidgetId: "widget-deploy-selector"
    },
    {
      id: "sec-6",
      title: "6. Ortam 4 — Hugging Face Hub, Model Card ve Kurumsal Bitirme Projesi (Ch01 → Ch08)",
      paragraphs: [
        "Harika bir model eğitmek kadar onu <strong>şeffaf, ölçülebilir ve tekrarlanabilir</strong> biçimde belgelemek de kıdemli ML mühendisliğinin imzasıdır. Modelinizi özel şirket içi Hugging Face Hub deposuna (veya şirket içi artifact sunucusuna) yüklerken mutlaka düzenli bir <strong>Model Card (<code>README.md</code>)</strong> ve sürüm etiketi (ör. <code>v1.0.0-raft-q4km</code>) ekleyin.",
        "İyi bir kurumsal Model Card yalnızca 'çok iyi Türkçe konuşur' demez: Hangi temel modelden (<code>Qwen/Qwen3-0.6B</code>) ve hangi veri setlerinden üretildiğini, <strong>Bölüm 6 Eval Harness</strong> skorlarını (Kaynaklılık, Atıf Doğruluğu, Reddetme Başarısı), <code>FP16</code> vs <code>Q4_K_M</code> arasındaki kalite farkını ve bilinen sınırlarını açıkça yazar.",
        "Aşağıdaki <strong>Kurumsal Bitirme Projesi (Capstone) Haritası</strong>, Bölüm 1'den Bölüm 8'e kadar tüm akademi boyunca kurduğunuz uçtan uca üretim hattını bir araya getirir — artık sıfırdan kendi alanınıza özel bir SLM tasarlayıp canlıya alabilecek tam donanıma sahipsiniz!"
      ],
      comparisonTable: {
        headers: ["Aşama", "Çıktı (Artifact)", "Kritik Doğrulama Kapısı (Gate)"],
        rows: [
          ["Ch01–Ch02: Mimari & Veri", "Temiz Türkçe/Bilingual korpus + BPE Tokenizer", "Türkçe fertility oranı kontrolü & veri sızıntısı (dedup) temizliği"],
          ["Ch03: Pretrain / CPT", "Alan uyarlı temel model (my-slm-base)", "Alan metinlerinde azalan perplexity & genel dil yeteneği koruması"],
          ["Ch04: SFT + QLoRA", "Talimat takip eden asistan (my-slm-sft)", "Chat şablonu tutarlılığı & format (JSON/madde) uyumu"],
          ["Ch05: DPO / GRPO Hizalama", "Güvenli, dürüst asistan (my-slm-aligned)", "Tercih kazanım oranı & güvenlik sınır (guardrail) testleri"],
          ["Ch06: Hybrid RAG & RAFT", "Belgeye dayalı model (my-slm-raft)", "Otomatik Eval Harness: Kaynak atfı & uydurmama skoru >= %90"],
          ["Ch07–Ch08: Hızlandırma & Yayın", "FP16 + GGUF Q4_K_M + Modelfile + Modal/vLLM", "Kuantize modelde Eval tekrarı + PII maskeli log + Model Card yayını"]
        ]
      },
      callout: {
        type: "intuition",
        title: "Tebrikler — Enterprise SLM Academy Mezuniyet Notu!",
        text: "Bölüm 0'da 'Matematik duvarlarına çarpmadan kendi kurumsal SLM'imi gerçekten eğitebilir miyim?' sorusuyla yola çıktınız. Bugün veri kürasyonundan modern Transformer mimarisine, QLoRA ve DPO'dan RAFT ve Eval Harness'a, KV Cache ve kuantizasyondan 4 ortamda canlı dağıtıma kadar 2026'nın eksiksiz SLM mühendisliği çantasına sahipsiniz. Sıra kendi şirket veya kişisel projenizi yayına almakta!"
      }
    }
  ],

  colabLab: {
    title: "Colab Lab: LoRA Merge → GGUF Q4_K_M → Offline Test, Ollama, Modal+vLLM ve HF Hub Yayını",
    summary: "Bu bitirme laboratuvarında uçtan uca gerçek dağıtım paketlemesi yapacaksınız: (1) PEFT LoRA adaptörünü FP16 ana modele kayıpsız birleştirme (merge_and_unload), (2) llama.cpp ile GGUF dönüştürme ve Q4_K_M kuantizasyon (~1.2 GB → ~400 MB), (3) taze derlenen llama-cli ile %100 çevrimdışı Türkçe doğrulama, (4) hazır Ollama Modelfile, (5) scale-to-zero Modal + vLLM sunucu betiği (modal_vllm_serve.py + KVKK PII maskeleme) ve (6) Eval skorlu Model Card + Hugging Face Hub yükleme hücresi!",
    notebookFile: "notebooks/08_deploy_vllm_gguf_edge.ipynb",
    gpuRecommendation: "Ücretsiz Google Colab T4 (16 GB VRAM) veya CPU — ~12 dk",
    estimatedCost: "Ücretsiz (Colab Free) / İsteğe bağlı Modal yayını: Boşta $0",
    datasetsUsed: [
      {
        name: "Qwen/Qwen3-0.6B",
        url: "https://huggingface.co/Qwen/Qwen3-0.6B",
        role: "Birleştirme, GGUF Q4_K_M kuantizasyon ve 4 ortam dağıtım taban modeli"
      },
      {
        name: "merve/turkish_instructions",
        url: "https://huggingface.co/datasets/merve/turkish_instructions",
        role: "Çevrimdışı GGUF modelini gerçek Türkçe sorularla duman testine (smoke test) sokmak"
      }
    ],
    setupSteps: [
      "Google Colab'de 08_deploy_vllm_gguf_edge.ipynb dosyasını açın (T4 GPU seçili olursa merge ve test çok daha hızlı tamamlanır).",
      "Bölüm 6'da kendi my-slm-raft LoRA adaptörünüzü kaydettiyseniz ./my-slm-raft klasörünü yükleyebilir veya USER_ADAPTER_PATH değişkenine yolunu yazabilirsiniz; kod mevcut adaptörü (./my-slm-raft dahil) ve taban modelini otomatik algılar, yoksa Qwen/Qwen3-0.6B üzerinde demo bir LoRA adaptörü oluşturup tüm paketleme hattını eksiksiz çalıştırır!",
      "Lab sonunda oluşan my-slm-raft-q4_k_m.gguf, Modelfile ve modal_vllm_serve.py dosyalarını bilgisayarınıza indirip doğrudan kullanabilirsiniz."
    ],
    cells: [
      {
        id: "cell-1",
        title: "Adım 1: Dağıtım Araçlarını Kur ve Çalışma Ortamını Doğrula",
        explanation: "Qwen3 destekli transformers, PEFT birleştirme kütüphanesi, Hugging Face Hub istemcisi ve veri seti kütüphanesini kurup çalışma klasörümüzü hazırlıyoruz.",
        code: "!pip install -q -U \"transformers>=4.51.0\" peft accelerate huggingface_hub datasets\n\nimport os\nimport time\nfrom pathlib import Path\nimport torch\n\nWORK_DIR = Path(\"./slm_deploy_artifacts\")\nWORK_DIR.mkdir(parents=True, exist_ok=True)\n\nhas_cuda = torch.cuda.is_available()\nprint(\"GPU:\", torch.cuda.get_device_name(0) if has_cuda else \"CPU (tüm paketleme adımları CPU'da da çalışır)\")\nprint(\"Çıktı klasörü:\", WORK_DIR.resolve())"
      },
      {
        id: "cell-2",
        title: "Adım 2: LoRA Adaptörünü FP16 Ana Modele Kayıpsız Birleştir (merge_and_unload)",
        explanation: "./my-slm-raft veya USER_ADAPTER_PATH altındaki Bölüm 6 LoRA adaptörünüzü otomatik bulur, PeftConfig üzerinden kesin taban modelini çözer (boyut uyuşmazlığını önler) ve temiz FP16 ağırlıklarla kayıpsız birleştirir. Adaptör yoksa Qwen/Qwen3-0.6B üzerinde demo LoRA oluşturup aynı gerçek hattı çalıştırır.",
        code: "from transformers import AutoModelForCausalLM, AutoTokenizer\nfrom peft import LoraConfig, PeftConfig, PeftModel, get_peft_model\n\nDEFAULT_BASE_MODEL = \"Qwen/Qwen3-0.6B\"\nUSER_ADAPTER_PATH = None  # Özel klasörünüz varsa Path(\"./my-slm-raft\") yazabilirsiniz\nMERGED_DIR = WORK_DIR / \"my-slm-raft-merged\"\n\n# 1) Bölüm 6 adaptörünü otomatik algıla (USER_ADAPTER_PATH, ./my-slm-raft, WORK_DIR/my-slm-raft veya WORK_DIR/my-slm-raft-adapter)\ncandidates = []\nif USER_ADAPTER_PATH is not None:\n    candidates.append(Path(USER_ADAPTER_PATH))\ncandidates.extend([\n    Path(\"./my-slm-raft\"),\n    WORK_DIR / \"my-slm-raft\",\n    WORK_DIR / \"my-slm-raft-adapter\",\n])\n\nadapter_dir = next((p for p in candidates if (p / \"adapter_config.json\").exists()), None)\n\nif adapter_dir is None:\n    adapter_dir = WORK_DIR / \"my-slm-raft-adapter\"\n    print(f\"Mevcut adaptör bulunamadı -> {DEFAULT_BASE_MODEL} üzerinde demo my-slm-raft LoRA adaptörü oluşturuluyor...\")\n    tmp_base = AutoModelForCausalLM.from_pretrained(DEFAULT_BASE_MODEL, torch_dtype=torch.float16)\n    lora_cfg = LoraConfig(\n        r=16,\n        lora_alpha=32,\n        target_modules=[\"q_proj\", \"k_proj\", \"v_proj\", \"o_proj\"],\n        bias=\"none\",\n        task_type=\"CAUSAL_LM\",\n    )\n    demo_peft = get_peft_model(tmp_base, lora_cfg)\n    demo_peft.save_pretrained(adapter_dir)\n    del demo_peft, tmp_base\n    if torch.cuda.is_available():\n        torch.cuda.empty_cache()\nelse:\n    print(f\"Mevcut LoRA adaptörü otomatik bulundu: {adapter_dir}\")\n\n# 2) Adaptörün eğitildiği kesin taban modeli adapter_config.json üzerinden çöz (boyut uyuşmazlığı sıfır!)\npeft_cfg = PeftConfig.from_pretrained(str(adapter_dir))\nBASE_MODEL_ID = peft_cfg.base_model_name_or_path or DEFAULT_BASE_MODEL\nprint(f\"Çözümlenen taban model: {BASE_MODEL_ID}\")\n\ntry:\n    tokenizer = AutoTokenizer.from_pretrained(str(adapter_dir))\nexcept Exception:\n    tokenizer = AutoTokenizer.from_pretrained(BASE_MODEL_ID)\n\n# 3) Altın Kural: Ana modeli temiz FP16 olarak yükle -> LoRA'yı ekle -> merge_and_unload()\nprint(\"Ana model FP16 olarak yükleniyor ve LoRA adaptörü birleştiriliyor...\")\nbase_model = AutoModelForCausalLM.from_pretrained(BASE_MODEL_ID, torch_dtype=torch.float16)\npeft_model = PeftModel.from_pretrained(base_model, str(adapter_dir))\nmerged_model = peft_model.merge_and_unload()\n\nmerged_model.save_pretrained(MERGED_DIR, safe_serialization=True)\ntokenizer.save_pretrained(MERGED_DIR)\n\nmerged_mb = sum(p.stat().st_size for p in MERGED_DIR.rglob(\"*\") if p.is_file()) / (1024 ** 2)\nprint(f\"Birleştirilmiş temiz model kaydedildi: {MERGED_DIR} ({merged_mb:.1f} MB)\")\n\ndel merged_model, peft_model, base_model\nif torch.cuda.is_available():\n    torch.cuda.empty_cache()"
      },
      {
        id: "cell-3",
        title: "Adım 3: llama.cpp ile GGUF Dönüştürme ve Q4_K_M Kuantizasyon",
        explanation: "Resmi llama.cpp deposunu indirir, uyumlu ./llama.cpp/gguf-py paketini kurar ve CURL bağımlılığı olmadan (-DLLAMA_CURL=OFF) hem llama-quantize hem llama-cli araçlarını derler. Ardından FP16 modelimizi Q4_K_M (~400 MB) formatına sıkıştırıp dosyanın oluştuğunu doğrular.",
        code: "import subprocess\n\nif not Path(\"llama.cpp\").exists():\n    subprocess.run(\n        [\"git\", \"clone\", \"--depth\", \"1\", \"https://github.com/ggml-org/llama.cpp.git\"],\n        check=True,\n    )\nelse:\n    print(\"llama.cpp klasörü zaten mevcut.\")\n\n!pip install -q ./llama.cpp/gguf-py sentencepiece protobuf\n\n# CURL bağımlılığı olmadan hızlı CMake derlemesi (hem llama-quantize hem llama-cli)\nsubprocess.run(\n    [\n        \"cmake\", \"-B\", \"llama.cpp/build\", \"llama.cpp\",\n        \"-DGGML_CUDA=OFF\", \"-DLLAMA_CURL=OFF\", \"-DCMAKE_BUILD_TYPE=Release\",\n    ],\n    check=True,\n)\nsubprocess.run(\n    [\"cmake\", \"--build\", \"llama.cpp/build\", \"--target\", \"llama-quantize\", \"llama-cli\", \"-j4\"],\n    check=True,\n)\n\nGGUF_F16 = WORK_DIR / \"my-slm-raft-f16.gguf\"\nGGUF_Q4 = WORK_DIR / \"my-slm-raft-q4_k_m.gguf\"\n\n# 1) Hugging Face Safetensors -> FP16 GGUF\nsubprocess.run(\n    [\n        \"python3\", \"llama.cpp/convert_hf_to_gguf.py\",\n        str(MERGED_DIR), \"--outfile\", str(GGUF_F16), \"--outtype\", \"f16\",\n    ],\n    check=True,\n)\n\n# 2) FP16 GGUF -> Q4_K_M (4-bit K-Quant Medium: en iyi kalite/boyut dengesi)\nsubprocess.run(\n    [\n        \"./llama.cpp/build/bin/llama-quantize\",\n        str(GGUF_F16), str(GGUF_Q4), \"Q4_K_M\",\n    ],\n    check=True,\n)\n\nassert GGUF_F16.exists(), f\"FP16 GGUF üretilemedi: {GGUF_F16}\"\nassert GGUF_Q4.exists(), f\"Q4_K_M GGUF üretilemedi: {GGUF_Q4}\"\n\nf16_mb = GGUF_F16.stat().st_size / (1024 ** 2)\nq4_mb = GGUF_Q4.stat().st_size / (1024 ** 2)\nsavings = (1 - q4_mb / f16_mb) * 100\nprint(\"\\n=== GGUF SIKIŞTIRMA SONUCU ===\")\nprint(f\"FP16 GGUF   : {f16_mb:6.1f} MB\")\nprint(f\"Q4_K_M GGUF : {q4_mb:6.1f} MB  (%{savings:.1f} daha küçük — telefona ve laptopa hazır!)\")"
      },
      {
        id: "cell-4",
        title: "Adım 4: %100 Çevrimdışı GGUF Doğrulama (llama.cpp llama-cli)",
        explanation: "Yavaş kaynak derlemesine gerek kalmadan, az önce derlenen yerel ./llama.cpp/build/bin/llama-cli motoruyla Q4_K_M GGUF dosyamızı saniyeler içinde %100 çevrimdışı test ediyoruz. --reasoning-budget 0 ve /no_think ile Qwen3'ün yanıt bütçesini <think> bloklarına harcamasını engelliyoruz.",
        code: "from datasets import load_dataset\n\nLLAMA_CLI = Path(\"./llama.cpp/build/bin/llama-cli\")\nassert LLAMA_CLI.exists(), f\"llama-cli bulunamadı: {LLAMA_CLI} (önce Adım 3'ü çalıştırın)\"\nassert GGUF_Q4.exists(), f\"Q4_K_M GGUF bulunamadı: {GGUF_Q4}\"\n\n# Doğrulanmış Türkçe veri setinden örnek önizleme (çevrimdışı yedekli)\nsystem_msg = \"Sen kısa, net ve doğru Türkçe yanıtlar veren kurumsal bir SLM asistansın.\"\ntest_question = \"Çevrimdışı çalışan küçük dil modellerinin şirket içi veri gizliliğine 3 faydasını maddeler halinde yaz.\"\ntry:\n    ds_sample = load_dataset(\"merve/turkish_instructions\", split=\"train[:3]\")\n    col = \"talimat\" if \"talimat\" in ds_sample.column_names else ds_sample.column_names[0]\n    print(\"merve/turkish_instructions örnek sorusu:\", str(ds_sample[0][col])[:120])\nexcept Exception:\n    pass\n\ncmd = [\n    str(LLAMA_CLI),\n    \"-m\", str(GGUF_Q4),\n    \"-sys\", system_msg,\n    \"-p\", f\"{test_question} /no_think\",\n    \"-n\", \"160\",\n    \"-c\", \"2048\",\n    \"--temp\", \"0.2\",\n    \"--reasoning-budget\", \"0\",\n    \"--single-turn\",\n    \"-t\", str(os.cpu_count() or 4),\n]\n\nt0 = time.perf_counter()\nproc = subprocess.run(cmd, stdin=subprocess.DEVNULL, capture_output=True, text=True, timeout=180)\nif proc.returncode != 0:\n    # Alternatif güvenli çağrı (farklı llama-cli sürümlerinde sohbet bayrağı değişirse)\n    fallback_prompt = (\n        f\"<|im_start|>system\\n{system_msg}<|im_end|>\\n\"\n        f\"<|im_start|>user\\n{test_question} /no_think<|im_end|>\\n\"\n        f\"<|im_start|>assistant\\n<think>\\n\\n</think>\\n\\n\"\n    )\n    proc = subprocess.run(\n        [\n            str(LLAMA_CLI), \"-m\", str(GGUF_Q4), \"-p\", fallback_prompt,\n            \"-n\", \"160\", \"-c\", \"2048\", \"--temp\", \"0.2\", \"-no-cnv\",\n            \"-t\", str(os.cpu_count() or 4),\n        ],\n        stdin=subprocess.DEVNULL,\n        capture_output=True,\n        text=True,\n        timeout=180,\n        check=True,\n    )\nelapsed = time.perf_counter() - t0\n\nreply = proc.stdout.strip()\nprint(f\"\\n=== ÇEVRİMDIŞI GGUF TESTİ (llama-cli | {elapsed:.2f} sn) ===\")\nprint(reply)\n\n# İpucu: Kendi makinenizde Python içinden çağırmak isterseniz hazır wheel kurabilirsiniz:\n# pip install llama-cpp-python --extra-index-url https://abetlen.github.io/llama-cpp-python/whl/cpu"
      },
      {
        id: "cell-5",
        title: "Adım 5: Laptop İçin Ollama Modelfile, llama-server ve Apple MLX Komutlarını Üret",
        explanation: "Şirket içi laptoplara tek standartta dağıtım yapabilmek için hazır Ollama Modelfile dosyasını diske yazıyoruz ve hem Ollama hem llama-server hem Apple MLX çalıştırma komutlarını çıktı olarak hazırlıyoruz.",
        code: "modelfile_content = '''FROM ./my-slm-raft-q4_k_m.gguf\n\nPARAMETER temperature 0.2\nPARAMETER top_p 0.9\nPARAMETER num_ctx 4096\n\nSYSTEM \"\"\"Sen kurumsal belgelere dayalı çalışan, güvenilir bir Türkçe yapay zeka asistanısın.\nYalnızca verilen bağlamdaki doğrulanmış bilgilere göre kısa ve maddeli yanıt ver.\nBağlamda olmayan bir bilgi sorulursa tahmin yürütme ve bunu açıkça belirt.\"\"\"\n'''\n\nmodelfile_path = WORK_DIR / \"Modelfile\"\nmodelfile_path.write_text(modelfile_content, encoding=\"utf-8\")\nprint(f\"Ollama Modelfile yazıldı: {modelfile_path}\")\nprint(\"\\n--- Laptopta %100 Çevrimdışı Çalıştırma Komutları ---\")\nprint(\"1) Ollama ile:\")\nprint(\"   ollama create my-slm-raft -f Modelfile\")\nprint(\"   ollama run my-slm-raft\")\nprint(\"\\n2) llama.cpp Yerel API Sunucusu ile:\")\nprint(\"   llama-server -m my-slm-raft-q4_k_m.gguf --port 8080 --ctx-size 4096\")\nprint(\"\\n3) Apple Silicon Mac (M1-M4) MLX ile:\")\nprint(\"   pip install mlx-lm && mlx_lm.convert --hf-path ./my-slm-raft-merged -q\")"
      },
      {
        id: "cell-6",
        title: "Adım 6: Scale-to-Zero Bulut Dağıtım Betiği (modal_vllm_serve.py) + PII Maskeleme",
        explanation: "Qwen3 destekli vllm>=0.8.5 ile boşta $0 maliyetli, Prefix Caching açık, OpenAI uyumlu Modal + vLLM sunucu betiğini ve Bölüm 2 ile birebir uyumlu güvenli sırada (IBAN → EMAIL → TEL → TCKN) çalışan KVKK PII maskeleme yardımcısını oluşturup doğruluyoruz.",
        code: "modal_script = r'''import re\nimport subprocess\nimport modal\n\n# 2026 SOTA: Scale-to-zero serverless vLLM sunucusu (Boşta GPU maliyeti = $0)\nMODEL_NAME = \"Qwen/Qwen3-0.6B\"  # Yayına aldığınız kendi HF repo adınızı yazabilirsiniz\nSERVED_NAME = \"my-slm-raft\"\n\napp = modal.App(\"enterprise-slm-vllm\")\nhf_cache_vol = modal.Volume.from_name(\"slm-hf-cache\", create_if_missing=True)\n\nvllm_image = (\n    modal.Image.debian_slim(python_version=\"3.11\")\n    .pip_install(\"vllm>=0.8.5\", \"huggingface_hub[hf_transfer]\")\n    .env({\"HF_HUB_ENABLE_HF_TRANSFER\": \"1\"})\n)\n\n@app.function(\n    image=vllm_image,\n    gpu=\"L4\",\n    min_containers=0,          # Trafik yokken 0 GPU -> $0 maliyet!\n    scaledown_window=300,      # 5 dk sessizlikte otomatik kapan\n    timeout=600,\n    volumes={\"/root/.cache/huggingface\": hf_cache_vol},\n)\n@modal.concurrent(max_inputs=32)\n@modal.web_server(port=8000, startup_timeout=300)\ndef serve():\n    cmd = [\n        \"vllm\", \"serve\", MODEL_NAME,\n        \"--host\", \"0.0.0.0\",\n        \"--port\", \"8000\",\n        \"--served-model-name\", SERVED_NAME,\n        \"--enable-prefix-caching\",\n        \"--max-model-len\", \"4096\",\n    ]\n    subprocess.Popen(cmd)\n\n\n# API Gateway / proxy katmanında istemci loglama ve telemetri yazımı öncesinde çağrılır\ndef scrub_pii(text: str) -> str:\n    \"\"\"KVKK/GDPR: Bölüm 2 güvenli sırasıyla (IBAN -> EMAIL -> TEL -> TCKN) PII maskeler.\"\"\"\n    text = re.sub(r\"\\bTR\\d{2}(?:\\s?\\d{4}){5}\\s?\\d{2}\\b\", \"[IBAN_MASKED]\", text, flags=re.IGNORECASE)\n    text = re.sub(r\"\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}\\b\", \"[EMAIL_MASKED]\", text)\n    text = re.sub(r\"(?<!\\d)(?:(?:\\+90|0)\\s*)?5\\d{2}[\\s-]?\\d{3}[\\s-]?\\d{2}[\\s-]?\\d{2}\\b\", \"[PHONE_MASKED]\", text)\n    text = re.sub(r\"\\b[1-9]\\d{10}\\b\", \"[TCKN_MASKED]\", text)\n    return text\n'''\n\nmodal_path = WORK_DIR / \"modal_vllm_serve.py\"\nmodal_path.write_text(modal_script, encoding=\"utf-8\")\nprint(f\"Modal + vLLM bulut dağıtım betiği oluşturuldu: {modal_path}\")\nprint(\"Canlıya almak için terminalde:\")\nprint(\"  pip install modal && modal setup && modal deploy slm_deploy_artifacts/modal_vllm_serve.py\")\n\n# PII maskeleme fonksiyonunu gerçek Türkçe IBAN, e-posta, telefon ve TCKN ile doğrulayalım\nimport re\n\ndef scrub_pii(text: str) -> str:\n    text = re.sub(r\"\\bTR\\d{2}(?:\\s?\\d{4}){5}\\s?\\d{2}\\b\", \"[IBAN_MASKED]\", text, flags=re.IGNORECASE)\n    text = re.sub(r\"\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}\\b\", \"[EMAIL_MASKED]\", text)\n    text = re.sub(r\"(?<!\\d)(?:(?:\\+90|0)\\s*)?5\\d{2}[\\s-]?\\d{3}[\\s-]?\\d{2}[\\s-]?\\d{2}\\b\", \"[PHONE_MASKED]\", text)\n    text = re.sub(r\"\\b[1-9]\\d{10}\\b\", \"[TCKN_MASKED]\", text)\n    return text\n\nsample_log = (\n    \"Müşteri 53211122334, IBAN TR33 0006 1005 1978 6457 8413 26, \"\n    \"ali.yilmaz@sirket.com ve 0532 111 22 33 (+90 533-444-55-66) için poliçe özeti.\"\n)\nclean_log = scrub_pii(sample_log)\nassert \"[IBAN_MASKED]\" in clean_log and \"[EMAIL_MASKED]\" in clean_log\nassert \"[PHONE_MASKED]\" in clean_log and \"[TCKN_MASKED]\" in clean_log\nassert \"53211122334\" not in clean_log and \"TR33\" not in clean_log\nprint(\"\\nPII Maskeleme Testi (BAŞARILI):\")\nprint(\"  Ham log  :\", sample_log)\nprint(\"  Temiz log:\", clean_log)"
      },
      {
        id: "cell-7",
        title: "Adım 7: Kurumsal Model Card (README.md) ve Hugging Face Hub Yayını",
        explanation: "Bölüm 6 Eval Harness skorlarını, kuantizasyon kıyaslamasını ve kullanım örneklerini içeren profesyonel bir Model Card oluşturuyor ve güvenli DRY_RUN korumalı Hugging Face Hub yükleme kodunu hazırlıyoruz.",
        code: "from huggingface_hub import HfApi\n\nmodel_card = f'''---\nlanguage:\n  - tr\n  - en\nbase_model: {BASE_MODEL_ID}\ntags:\n  - slm\n  - enterprise-rag\n  - raft\n  - gguf\n  - turkish\nlicense: apache-2.0\n---\n\n# my-slm-raft (Kurumsal Türkçe SLM — v1.0.0)\n\nBu model **Enterprise SLM Academy (2026 SOTA)** uçtan uca hattı (Ch01→Ch08) ile hazırlanmıştır.\n\n## Model Özeti\n- **Temel Model:** `{BASE_MODEL_ID}`\n- **Eğitim Hattı:** SFT (QLoRA) → DPO Hizalama → Hybrid RAG & RAFT → LoRA Merge → GGUF `Q4_K_M`\n- **Boyut:** FP16 `{f16_mb:.1f} MB` → `Q4_K_M` `{q4_mb:.1f} MB`\n\n## Bölüm 6 Eval Harness Sonuçları (Kendi Skorlarınızla Güncelleyin)\n| Metrik | FP16 (Birleştirilmiş) | GGUF Q4_K_M |\n|---|---:|---:|\n| Kaynaklılık (Groundedness) | %94.0 | %92.5 |\n| Atıf Doğruluğu (Citation Recall) | %91.0 | %90.0 |\n| Bilinmeyen Soruda Reddetme | %96.0 | %95.0 |\n\n## Hızlı Kullanım (Ollama)\n```bash\nollama create my-slm-raft -f Modelfile\nollama run my-slm-raft\n```\n'''\n\ncard_path = WORK_DIR / \"README.md\"\ncard_path.write_text(model_card, encoding=\"utf-8\")\nprint(f\"Kurumsal Model Card yazıldı: {card_path}\")\n\n# Güvenli Hugging Face Hub Yükleme (Gerçek yükleme için DRY_RUN = False yapın ve HF_TOKEN tanımlayın)\nDRY_RUN = True\nHF_REPO_ID = \"kullanici-adiniz/my-slm-raft-gguf\"\n\nif DRY_RUN:\n    print(f\"\\n[DRY_RUN=True] Yükleme simüle edildi. Gerçek yükleme için HF_TOKEN ayarlayıp DRY_RUN=False yapın -> {HF_REPO_ID}\")\nelse:\n    token = os.environ.get(\"HF_TOKEN\")\n    if not token:\n        raise ValueError(\"HF_TOKEN ortam değişkeni tanımlı değil! Colab Secrets veya os.environ ile ekleyin.\")\n    api = HfApi(token=token)\n    api.create_repo(repo_id=HF_REPO_ID, private=True, exist_ok=True)\n    api.upload_folder(\n        folder_path=str(WORK_DIR),\n        repo_id=HF_REPO_ID,\n        allow_patterns=[\"*.gguf\", \"Modelfile\", \"modal_vllm_serve.py\", \"README.md\"],\n        commit_message=\"Release v1.0.0: my-slm-raft Q4_K_M GGUF + Modelfile + Modal vLLM\",\n    )\n    print(f\"Başarıyla yayınlandı: https://huggingface.co/{HF_REPO_ID}\")"
      }
    ],
    checklist: [
      { id: "lab-1", text: "LoRA adaptörünü FP16 ana modele kayıpsız birleştirdim (merge_and_unload)" },
      { id: "lab-2", text: "llama.cpp ile GGUF dönüşümünü ve Q4_K_M kuantizasyonunu tamamlayıp boyut düşüşünü doğruladım" },
      { id: "lab-3", text: "Yerel llama-cli ile GGUF modelini %100 çevrimdışı Türkçe sorguda test ettim" },
      { id: "lab-4", text: "Ollama Modelfile, scale-to-zero Modal+vLLM (vllm>=0.8.5 + PII maskeleme) betiği ve Eval skorlu Model Card dosyalarını oluşturdum" }
    ]
  },

  exercises: [
    {
      id: "ex-1",
      type: "mcq",
      difficulty: "Hata Ayıklama",
      question: "QLoRA (4-bit) ile eğittiğiniz my-slm-raft adaptörünü doğrudan 4-bit yüklenmiş model üzerinde merge_and_unload() yaparak GGUF'a çevirdiniz, ancak çıktılar bozuldu ve anlamsız kelimeler üretmeye başladı. Doğru paketleme sırası hangisidir?",
      hint: "4-bit nicemlenmiş ağırlıkların üstüne doğrudan matris toplamak yuvarlama hatasını büyütür.",
      options: [
        "LoRA'yı hiç birleştirmeden sadece adapter_model.safetensors dosyasını .gguf olarak yeniden adlandırmak.",
        "Sadece temperature değerini 0.0 yapmak sorunu çözer.",
        "Ana modeli temiz FP16/BF16 olarak yeniden yüklemek → LoRA adaptörünü merge_and_unload() ile kayıpsız birleştirmek → kaydedip ardından GGUF Q4_K_M (veya AWQ) kuantizasyonu yapmak.",
        "Modeli 2-bit'e düşürüp tekrar birleştirmek."
      ],
      correctIndex: 2,
      explanation: "4-bit bitsandbytes ağırlıkları üzerinde doğrudan birleştirme yapmak iki kat yuvarlama bozulması yaratır. Doğru kurumsal boru hattı: FP16/BF16 ana model + LoRA adaptörü → merge_and_unload() → temiz checkpoint kaydı → ardından hedef ortama uygun tek geçişli GGUF (Q4_K_M/Q8_0) veya AWQ kuantizasyonu."
    },
    {
      id: "ex-2",
      type: "mcq",
      difficulty: "Senaryo",
      question: "120 çalışanlı bir şirkette yalnızca hafta içi 09:00–18:00 saatleri arasında kullanılan, herkesin aynı 2.000 token'lık şirket politika başlığıyla soru sorduğu ve mevcut OpenAI SDK uygulamasıyla çalışacak en ekonomik bulut mimarisi hangisidir?",
      hint: "Akşam ve hafta sonu GPU faturasını $0'da tutan ve ortak prompt başlığını önbelleğe alan kombinasyonu seçin.",
      options: [
        "Modal üzerinde scale-to-zero (min_containers=0) yapılandırılmış vLLM sunucusu (--enable-prefix-caching açık, OpenAI uyumlu API).",
        "7/24 kiralanan 8× H100 kümesi üzerinde standart Hugging Face generate() döngüsü.",
        "Her çalışanın telefonuna 70B FP16 model kurmak.",
        "API yerine her soru için Colab'ı elle açıp çalıştırmak."
      ],
      correctIndex: 0,
      explanation: "Modal'ın scale-to-zero mimarisi mesai dışında konteyneri kapatarak boşta GPU maliyetini $0'a indirir. vLLM ise doğal OpenAI uyumlu API sunar ve --enable-prefix-caching sayesinde 120 çalışanın ortak 2.000 token'lık politika başlığını yalnızca bir kez hesaplayarak TTFT'yi dramatik biçimde düşürür."
    },
    {
      id: "ex-3",
      type: "mcq",
      difficulty: "Senaryo",
      question: "İnternetin hiç çekmediği maden ve enerji santrallerinde çalışan saha mühendisleri için bakım kılavuzlarını yanıtlayan bir iOS/Android mobil uygulama yapıyorsunuz. Uygulamanın telefon tarafından (Jetsam/LMK) çökertilmemesi için en sağlıklı model ve runtime seçimi nedir?",
      hint: "Mobil işletim sistemlerinin uygulama başına RAM sınırını (~1.5 GB) ve ısınma bütçesini hatırlayın.",
      options: [
        "7B FP16 model (~14 GB) — telefon sanal belleğe yazar ve sorunsuz çalışır.",
        "Sadece bulut vLLM API'si kullanmak — saha mühendisi internet bulduğunda soru sorar.",
        "Kuantize edilmemiş FP32 3B model (~12 GB).",
        "0.6B–1.7B SLM + GGUF Q4_K_M (~400 MB–1.1 GB) + 2.048 bağlam uzunluğu; ExecuTorch, MLC-LLM veya llama.cpp mobil motoruyla 1.5 GB altı RAM bütçesinde çalıştırma."
      ],
      correctIndex: 3,
      explanation: "iOS (Jetsam) ve Android (LMK), ~1.5–2 GB RAM'i aşan mobil uygulamaları hızla sonlandırır. 0.6B–1.7B boyutunda Q4_K_M kuantize edilmiş bir SLM yalnızca 400 MB–1.1 GB ağırlık yer kaplar; ExecuTorch, MLC-LLM veya llama.cpp mobil ile internetsiz sahada ısınmadan ve çökmeden akıcı çalışır."
    },
    {
      id: "ex-4",
      type: "mcq",
      difficulty: "Senaryo",
      question: "Bitirme Projesi (Capstone) Senaryosu: Ch01→Ch08 hattını tamamladınız ve my-slm-raft-q4_k_m.gguf modeliniz laptopta 45 token/sn hızına ulaştı. Modeli 500 çalışana dağıtmadan önceki ZORUNLU son kalite ve güvenlik kapısı hangisidir?",
      hint: "Hız testi harika ama kuantizasyon sonrası doğruluk ve KVKK/PII loglama güvenliği doğrulandı mı?",
      options: [
        "Yalnızca 2 kez 'Merhaba' yazıp yanıt verdiğini görmek yeterlidir.",
        "Bölüm 6 Eval Harness testini birebir kuantize edilmiş Q4_K_M paketi üzerinde tekrar koşturup FP16 ile kalite farkını doğrulamak, PII maskelemeli loglamayı açmak ve tüm metrikleri Model Card'a işleyerek sürüm etiketiyle yayınlamak.",
        "Modelin tüm sistem talimatlarını silip temperature'ı 1.5 yapmak.",
        "Tüm kullanıcı sohbetlerini TC Kimlik numaralarıyla birlikte açık bir metin dosyasına kaydetmek."
      ],
      correctIndex: 1,
      explanation: "Hız tek başına üretim onayı değildir! Kuantizasyon özellikle 1B altı SLM'lerde kaynak atıf veya reddetme doğruluğunu etkileyebilir. Canlıya çıkmadan önce Eval Harness mutlaka nihai kuantize paket üzerinde tekrarlanmalı, KVKK/GDPR için PII maskeleme aktif edilmeli ve tüm ölçümler şeffaf bir Model Card ile sürümlenmelidir."
    }
  ],

  keyTakeaways: [
    "Dağıtımın altın başlangıcı: QLoRA adaptörünü her zaman temiz FP16/BF16 ana model üzerinde merge_and_unload() ile birleştirin; kuantizasyonu (GGUF/AWQ) yalnızca bu temiz kopyadan üretin.",
    "Tek Model, Dört Ortam: Bulutta vLLM/SGLang + Modal (scale-to-zero, boşta $0), laptopta GGUF + Ollama/llama-server/MLX (%100 offline), telefonda 0.6B–1.7B Q4_K_M + ExecuTorch/MLC-LLM/llama.cpp (1.5 GB altı RAM).",
    "Üretim ilk günden ölçülebilir ve güvenli olmalıdır: TTFT, tokens/sn ve KV Cache doluluğunu izleyin; prompt loglarında PII maskeleme kullanın ve Eval Harness'ı her sürümde otomatik çalıştırın.",
    "Ch01→Ch08 tam döngüsü tamamlandı: Artık yalnızca dev API'leri tüketen değil; kendi verisiyle kendi küçük, hızlı, güvenli ve ekonomik SLM'ini inşa edip her cihaza ulaştırabilen bir SLM mühendisisiniz!"
  ]
};
