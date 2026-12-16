window.SLM_CHAPTERS = window.SLM_CHAPTERS || {};

window.SLM_CHAPTERS["ch06"] = {
  id: "ch06",
  number: 6,
  slug: "rag-raft-evals",
  title: "Grounding: Hybrid RAG, RAFT ve Kurumsal Eval Harness",
  subtitle: "Küçük bir modeli şirket belgelerinize kaynak göstererek dayandırın, çeldiricileri eleyin ve kaliteyi otomatik ölçün",
  duration: "40 dk okuma + 35 dk Colab Lab",
  difficulty: "Orta",
  tags: ["Hybrid RAG", "BM25", "RRF", "RAFT", "Eval Harness", "Citations"],
  prevChapterId: "ch05",
  nextChapterId: "ch07",

  bridgeFromPrev: "Önceki bölümde (Bölüm 5) asistanımızı DPO, SimPO ve GRPO ile üslup, format uyumu ve güvenlik açısından hizalayıp my-slm-aligned kontrol noktasını elde ettik. Ancak en iyi hizalanmış 0.5B–2B SLM bile dünkü fiyat listesini, yeni sözleşme maddesini veya şirket içi PDF'leri ezberinde tutamaz. Şimdi my-slm-aligned modelini canlı şirket dokümanlarına bağlayacak, RAFT ile bağlamdan güvenilir çıkarım yapmayı öğretecek ve otomatik bir Eval Harness kuracağız.",
  bridgeToNext: "Bu bölümün sonunda şirket dokümanlarına dayanan, [Doc-2] formatında kaynak gösteren, çeldirici paragraflara kanmayan ve otomatik Eval testlerinden geçen my-slm-raft modeline ulaştık. Bir sonraki bölümde (Bölüm 7) bu modeli üretime hazırlamak için KV Cache, PagedAttention, Speculative Decoding ve Kuantizasyon (GGUF/AWQ) teknikleriyle hızlandırıp küçülteceğiz.",

  objectives: [
    "Kapalı kitap (Closed-Book) fine-tuning ile belgeye dayalı (Grounded Hybrid RAG + RAFT) yaklaşım arasındaki farkı ve 1B–2B SLM'lerin neden Grounding ile dev modelleri yakalayabildiğini kavramak",
    "Akıllı parçalama (chunking), BM25 + çok dilli yoğun vektör (Dense Embedding) birleşimli Hybrid Retrieval, Reciprocal Rank Fusion (RRF) ve Cross-Encoder Reranking hattını kurmak",
    "RAFT (Retrieval-Augmented Fine-Tuning) veri seti tasarlayarak modele Oracle (doğru) ile Distractor (çeldirici) belgeleri ayırt etmeyi, [Doc-X] atıfı yapmayı ve Oracle yoksa reddetmeyi öğretmek",
    "Göz kararı test yerine Recall@k, MRR, Faithfulness, Citation Accuracy ve Refusal Accuracy ölçen otomatik bir kurumsal Eval Harness ve SLM Arena çalıştırmak"
  ],

  whyItMatters: {
    title: "Pratikte Ne İşe Yarar?",
    body: "Küçük bir dil modelinin (0.5B–2B) tüm dünya bilgisini veya her hafta güncellenen şirket fiyat listelerini ağırlıklarına ezberlemesi imkânsızdır — ve hiç gerekmez! Doğru kurgulanmış Hybrid RAG + RAFT mimarisi, küçük modele 'her şeyi bilme' yükünü değil, yalnızca 'önüne koyduğum 3 paragrafı dikkatle okuyup kaynak göstererek özetleme' görevini verir. Sonuç: çok daha düşük halüsinasyon, anında güncellenen bilgi ve dev modellere kıyasla 10 kat düşük maliyet."
  },

  sections: [
    {
      id: "sec-1",
      title: "1. SLM'lerde 1 Numaralı Aydınlanma: Kapalı Kitap vs. Açık Kitap (Grounded RAFT)",
      paragraphs: [
        "Kurumsal ekiplerin SLM projelerinde yaptığı en pahalı hata şudur: 500 sayfalık şirket mevzuatını doğrudan modelin ağırlıklarına ezberletmeye (<em>Closed-Book Fine-Tuning</em>) çalışmak. 1B parametreli bir SLM küçük bir not defteri gibidir; yeni bilgi ezberledikçe eskileri bozar ve gelecek ay bir yönetmelik maddesi değiştiğinde modeli baştan eğitmeniz gerekir.",
        "Bunun karşısında <strong>Açık Kitap (Grounded)</strong> yaklaşım durur: Bilgiler aranabilir bir belge deposunda tutulur, soru geldiğinde en alakalı 3–5 paragraf bulunur ve SLM'in önüne konur. Ancak sıradan (<em>Naive</em>) RAG tek başına yeterli değildir; çünkü standart fine-tuned bir SLM önüne gelen çeldirici (alakasız ama benzer) paragraflara kanabilir veya bağlamı görmezden gelip kendi eski ezberinden uydurabilir.",
        "2026'nın altın çözümü <strong>Hybrid RAG + RAFT</strong> birleşimidir. Arama motoru doğru sayfaları yüksek isabetle bulur; <strong>RAFT</strong> ile eğitilmiş SLM ise önüne gelen belgeler içinden yalnızca kanıtı seçip <code>[Doc-2]</code> şeklinde kaynak gösterir ve kanıt yoksa dürüstçe 'verilen belgelerde bu bilgi yok' der."
      ],
      comparisonTable: {
        headers: ["Yaklaşım", "Bilgi Güncelleme Hızı", "Halüsinasyon Riski", "Çeldirici (Gürültü) Direnci", "Atıf (Citation) Güvenilirliği"],
        rows: [
          ["Kapalı Kitap (Sadece SFT)", "Çok yavaş (yeniden eğitim gerekir)", "Yüksek (eski veya uydurma bilgi)", "Uygulanamaz (bağlam yok)", "Yok"],
          ["Naive Vector RAG", "Anında (indeksi güncelle)", "Orta (bağlamı bazen yok sayar)", "Düşük (benzer kod/tarihe kanar)", "Tutarsız"],
          ["Hybrid RAG + RAFT (2026 SOTA)", "Anında (indeksi güncelle)", "Çok düşük (belgeye kilitli)", "Yüksek (çeldiriciyle eğitilmiş)", "Çok yüksek ([Doc-X] + reddetme)"]
        ]
      },
      callout: {
        type: "intuition",
        title: "Matematik Olmadan Sezgi: Ezber Sınavı vs. Açık Kitap Sınavı",
        text: "Altın kuralı unutmayın: Model ağırlıkları BECERİ ve ÜSLUP içindir (nasıl okunur, nasıl kaynak gösterilir, ne zaman susulur); harici veritabanı ise GERÇEKLER ve GÜNCEL BİLGİ içindir (fiyatlar, sözleşmeler, mevzuat). Küçük bir modele her şeyi ezberletmeyin, ona açık kitap sınavında şampiyon olmayı öğretin!"
      }
    },
    {
      id: "sec-2",
      title: "2. Üretim Kalitesinde Hybrid RAG: Akıllı Chunking, BM25 + Dense Embeddings ve RRF",
      paragraphs: [
        "İyi bir RAG sisteminin kalitesi %70 oranında <strong>arama (retrieval)</strong> kalitesine bağlıdır. Belgeleri körü körüne her 500 karakterde bir kesmek tabloları ve cümleleri ortadan böler. Bunun yerine <strong>özyinelemeli/anlamsal parçalama (recursive/semantic chunking)</strong> kullanılır: önce başlık ve paragraf sınırlarına saygı duyulur, her parça yaklaşık 300–500 token boyutunda tutulur ve cümle bağlamı kopmasın diye %15–20 <em>örtüşme (overlap)</em> ile zengin metadata (<code>doc_id</code>, <code>kaynak</code>, <code>tarih</code>) eklenir.",
        "Arama aşamasında ise yalnızca vektör (<em>Dense Embedding</em>) aramasına güvenmek kurumsal belgelerde sıkça patlar. Kullanıcı <code>\"SKU-4092-TR\"</code> ürün kodunu veya <code>\"Madde 14/B\"</code> fıkrasını sorduğunda, vektör araması anlamca benzeyen ama <em>yanlış</em> bir ürün kodunu getirebilir. Tersi de geçerlidir: Kullanıcı <em>\"yıllık iznimi gelecek yıla aktarabilir miyim?\"</em> dediğinde belgede <em>\"izin devri\"</em> yazıyorsa klasik kelime araması (<strong>BM25</strong>) bunu kaçırır.",
        "Bu yüzden 2026 üretim standardı <strong>Hybrid Retrieval + Reciprocal Rank Fusion (RRF)</strong> yöntemidir. BM25 (tam kod ve kelime eşleşmesi) ile çok dilli Dense Embedding (ör. <code>intfloat/multilingual-e5-small</code> veya <code>BAAI/bge-m3</code>) paralel çalıştırılır ve iki liste karmaşık skor ölçeklemesi gerektirmeden sadece <strong>sıralama tabanlı RRF</strong> ile birleştirilir. İstenirse son aşamada hafif bir <strong>Cross-Encoder Reranker</strong> (ör. <code>BAAI/bge-reranker-v2-m3</code>) en iyi 20 adayı sorunun kendisiyle yan yana okuyup en isabetli ilk 3–5 parçayı SLM'e verir."
      ],
      bullets: [
        { label: "Akıllı Chunking + Metadata:", text: "Paragraf/başlık sınırlarını koru, %15–20 overlap ekle ve her parçaya doc_id, dosya adı, tarih ve erişim yetkisi etiketi bağla." },
        { label: "BM25 (Anahtar Kelime / Lexical):", text: "Fatura kodu, ürün SKU'su, kanun maddesi ve özel isimlerde %100 kesin eşleşme sağlar." },
        { label: "Çok Dilli Dense Embedding (Semantic):", text: "Türkçe eş anlamlılar, ekler ve kavramsal sorular için (ör. intfloat/multilingual-e5-small) anlam yakınlığını yakalar." },
        { label: "RRF (Reciprocal Rank Fusion):", text: "Her iki listede üst sıralarda çıkan belgeleri 1 / (60 + sıra) formülüyle zahmetsizce zirveye taşır." },
        { label: "Cross-Encoder Reranker:", text: "İlk 20 adayı dikkatle yeniden sıralayıp SLM'in küçük bağlam penceresine yalnızca en kaliteli 3–5 parçayı gönderir." }
      ],
      codeSnippet: {
        title: "Şaşırtıcı Derecede Basit: Python ile Reciprocal Rank Fusion (RRF)",
        language: "python",
        code: "def reciprocal_rank_fusion(bm25_doc_ids, dense_doc_ids, k=60, top_n=3):\n    scores = {}\n    for rank, doc_id in enumerate(bm25_doc_ids, start=1):\n        scores[doc_id] = scores.get(doc_id, 0.0) + 1.0 / (k + rank)\n    for rank, doc_id in enumerate(dense_doc_ids, start=1):\n        scores[doc_id] = scores.get(doc_id, 0.0) + 1.0 / (k + rank)\n    return sorted(scores.items(), key=lambda x: x[1], reverse=True)[:top_n]"
      }
    },
    {
      id: "sec-3",
      title: "3. RAFT (Retrieval-Augmented Fine-Tuning): Çeldiricileri Eleyen ve Kaynak Gösteren SLM",
      paragraphs: [
        "Mükemmel bir Hybrid Retriever kursanız bile gerçek hayatta arama sonuçları asla %100 temiz olmaz: Modelin önüne genellikle 1 doğru belge (<strong>Oracle</strong>) ile birlikte 2–3 kısmen benzer ama yanlış veya alakasız belge (<strong>Distractor / Çeldirici</strong>) gelir. Üstelik bazı sorularda aranan bilgi şirketin belgelerinde hiç yoktur ve arama motoru sadece çeldirici döndürür.",
        "<strong>RAFT (Retrieval-Augmented Fine-Tuning)</strong> bu sorunu eğitim aşamasında çözer. <code>my-slm-aligned</code> modelini doğrudan bağlam okuma pratiğine sokarız: Eğitim örneklerinin yaklaşık <strong>%80'inde</strong> modele <code>Soru + 1 Oracle Belge + K Çeldirici Belge</code> verilir; modelden çeldiricileri ayıklayıp yalnızca doğru kanıttan yararlanması ve her iddianın yanına <code>[Doc-2]</code> şeklinde kesin kaynak kodu koyması istenir.",
        "Asıl sihir ise kalan <strong>%20'lik negatif örneklerde</strong> gizlidir: Bu örneklerde modele <em>Oracle belge hiç verilmez</em>, yalnızca K adet çeldirici belge verilir! Hedef çıktı ise net bir reddetmedir: <em>'Verilen belgelerde bu soruyu yanıtlayacak kesin bir bilgi bulunmamaktadır.'</em> Böylece 0.5B–2B'lik küçük bir model bile hem çeldiricilere karşı bağışıklık kazanır hem de kaynak yoksa uydurmayı bırakır."
      ],
      callout: {
        type: "intuition",
        title: "Matematik Olmadan Sezgi: Dedektif Eğitimi Analojisi",
        text: "Bir dedektife eğitim boyunca sadece gerçek suçlunun fotoğrafını gösterirseniz (standart SFT), sahada ilk sahte ipucunda yanılır. RAFT, dedektifi her seferinde 1 gerçek kanıt + 3 sahte ipucuyla eğitir — üstelik her 5 vakadan 1'inde masada hiç gerçek kanıt yoktur ve 'kanıt yetersiz' raporunu yazması gerekir."
      },
      interactiveWidgetId: "widget-raft-simulator"
    },
    {
      id: "sec-4",
      title: "4. Kendi Şirket PDF ve Dokümanlarınızı Bağlama (Parsing, Metadata ve RBAC)",
      paragraphs: [
        "Açık veri setlerinde çalışan bir prototipi gerçek şirket PDF'lerine taşırken karşınıza çıkan ilk duvar <strong>belge ayrıştırma (document parsing)</strong> kalitesidir. Basit metin PDF'leri için <code>pypdf</code> hızlı ve yeterlidir; ancak çok sütunlu finansal tablolar, taranmış sözleşmeler veya fiyat matrisleri içeren PDF'lerde sıradan metin çıkarıcılar satırları karıştırır. 2026'da karmaşık PDF'leri temiz Markdown tablolarına dönüştürmek için <code>Docling</code> veya <code>Marker</code> gibi açık kaynak ayrıştırıcılar standart haline gelmiştir.",
        "Kendi PDF klasörünüzden RAFT eğitim verisi üretmek de sanıldığından kolaydır: 50–200 sayfalık şirket kılavuzlarını parçaladıktan sonra (ör. 400 chunk), güçlü bir öğretmen modelle (veya geçmiş gerçek destek biletlerinizle) her parçadan 2–3 gerçekçi soru ve <code>[Doc-X]</code> atıflı cevap üretin. Ardından her sorunun yanına kendi Hybrid Retriever'ınızın bulduğu en zor (en benzer ama yanlış) 2–3 <em>hard distractor</em> parçayı ekleyip %20 oranında Oracle'sız negatif örnek karıştırın. Sadece 500–1.500 örneklik hafif bir LoRA eğitimiyle <code>my-slm-raft</code> hazır olur.",
        "Kurumsal dağıtımda unutulmaması gereken bir diğer kritik katman <strong>yetki bazlı erişim kontrolüdür (RBAC)</strong>. Stajyerin, satış temsilcisinin ve İK yöneticisinin erişebileceği belgeler farklıdır; bu sınır mutlaka arama (retrieval) sorgusunda metadata filtresiyle çizilmelidir."
      ],
      callout: {
        type: "warning",
        title: "Kurumsal Güvenlik Uyarısı: RAG'da RBAC Filtrelemesi Prompt'a Bırakılmaz!",
        text: "Tüm şirket PDF'lerini tek bir filtresiz indekse atıp sistem prompt'una 'kullanıcı yetkisizse maaş bilgisini söyleme' yazmak ciddi bir güvenlik açığıdır! Yetki kontrolü (department, access_role) modelden ÖNCE arama aşamasında yapılmalıdır; yetkisiz belge SLM'in bağlam penceresine hiç girmemelidir."
      }
    },
    {
      id: "sec-5",
      title: "5. 'Göz Kararı' Devri Bitti: Kurumsal Eval Harness Metrikleri",
      paragraphs: [
        "Birçok yapay zeka projesi <em>'5 soru sordum, hepsini çok güzel yanıtladı'</em> iyimserliğiyle canlıya alınır ve ilk hafta sessiz hatalarla itibar kaybeder. Profesyonel SLM mühendisliği, tıpkı yazılım geliştirmedeki otomatik birim testleri gibi çalışan bir <strong>Eval Harness (Otomatik Değerlendirme Düzeneği)</strong> ile yürür.",
        "Hatanın nereden kaynaklandığını anında görmek için değerlendirmeyi <strong>iki bağımsız katmana</strong> böleriz: <strong>Katman A (Retrieval)</strong> arama motorunun doğru belgeyi bulup bulamadığını (<code>Recall@k</code>, <code>MRR</code>) SLM'i hiç çalıştırmadan ölçer. <strong>Katman B (Generation / Grounding)</strong> ise doğru belgeler verildiğinde SLM'in sadakatini (<code>Faithfulness</code>), atıf doğruluğunu (<code>Citation Accuracy</code>) ve Oracle olmadığında reddetme başarısını (<code>Refusal Accuracy</code>) ölçer.",
        "Değerlendirmeyi hızlı ve ucuz tutmanın sırrı iki aşamalı kontroldür: Önce <strong>deterministik Python kontrolleri</strong> (geçerli <code>[Doc-X]</code> etiketi var mı, olmayan belge numarasına atıf yapılmış mı, Oracle yokken reddetme ifadesi geçiyor mu, beklenen anahtar kanıt yer alıyor mu?) milisaniyeler içinde bedava çalışır. Ardından yalnızca karmaşık anlamsal sadakat kontrolü için rubrik tabanlı bir <em>LLM-as-a-Judge</em> eklenir."
      ],
      comparisonTable: {
        headers: ["Eval Metriği", "Katman", "Neyi Ölçer?", "Düşükse Neyi İyileştirmelisiniz?", "Kurumsal Hedef"],
        rows: [
          ["Recall@3", "Retrieval", "Doğru (Oracle) parça ilk 3 sonuçta var mı?", "Chunking, PDF parsing, Hybrid BM25+Dense, Reranker", ">= %90"],
          ["MRR", "Retrieval", "Doğru parça kaçıncı sırada (1. sıra = 1.0)?", "RRF ağırlıkları ve Cross-Encoder Reranker", ">= 0.80"],
          ["Faithfulness", "Generation", "Yanıttaki iddialar gerçekten bağlamda var mı?", "RAFT eğitimi, düşük temperature, daha net sistem talimatı", ">= %95"],
          ["Citation Accuracy", "Generation", "[Doc-X] atıfları geçerli ve doğru belgeye mi işaret ediyor?", "RAFT atıf örnekleri + deterministik regex/GRPO kontrolü", ">= %95"],
          ["Refusal Accuracy", "Generation", "Oracle yokken reddedip, varken yanıtlıyor mu?", "RAFT %20 negatif örnek oranı ve DPO reddetme dengesi", ">= %90"]
        ]
      }
    },
    {
      id: "sec-6",
      title: "6. SLM Arena: Base vs. SFT vs. Hybrid RAG vs. RAFT Karşılaştırması",
      paragraphs: [
        "Yöneticinize veya ekibinize kurduğunuz sistemin değerini kanıtlamanın en güçlü yolu <strong>SLM Arena</strong> yaklaşımıdır: Şirketin gerçek senaryolarını temsil eden sabit bir <strong>50–100 soruluk Altın Test Seti (Golden Eval Set)</strong> hazırlarsınız. Bu setin %50'si tek belgeden doğrudan soru, %20'si sayısal/kod içeren kesin eşleşme sorusu, %20'si belgelerde cevabı <em>bulunmayan</em> tuzak soru ve %10'u güncel/eski sürüm çeldiricili sorulardan oluşur.",
        "Ardından geliştirme hattınızın tüm aşamalarını aynı Altın Test Seti üzerinde yarıştırırsınız: (1) Kapalı kitap <code>my-slm-aligned</code>, (2) <code>my-slm-aligned</code> + Sadece Vektör RAG, (3) <code>my-slm-aligned</code> + Hybrid RAG, (4) <code>my-slm-raft</code> + Hybrid RAG. Her adımda <code>Recall@3</code>, <code>Citation Accuracy</code>, <code>Faithfulness</code> ve <code>Refusal Accuracy</code> skorlarının nasıl sıçradığını somut sayılarla görürsünüz.",
        "Bu disiplinli ölçüm kültürü (<em>Eval-Driven Development</em>), sonraki bölümde yapacağımız kuantizasyon (4-bit GGUF/AWQ) ve hızlandırma adımlarında da en büyük güvenceniz olacak: Modeli 4 kat küçülttüğümüzde kaliteden gerçekten ödün verip vermediğimizi tam da bu Eval Harness ile doğrulayacağız!"
      ],
      callout: {
        type: "tip",
        title: "Mühendislik Alışkanlığı: Her Değişiklikte JSON Eval Raporu Kaydet",
        text: "Chunk boyutunu 500'den 350'ye indirdiğinizde, yeni bir embedding modeli denediğinizde veya yeni bir RAFT LoRA eğittiğinizde Eval Harness'ı çalıştırıp çıktıyı eval_v1.json, eval_v2.json olarak saklayın. Sayısal olarak kanıtlanmayan hiçbir 'iyileştirmeyi' üretime almayın."
      }
    }
  ],

  colabLab: {
    title: "Colab Lab: Hybrid RAG (BM25 + Multilingual Dense + RRF), RAFT ve Kurumsal Eval Harness",
    summary: "Doğrulanmış rag-datasets/rag-mini-wikipedia veri seti ve kendi PDF/TXT/MD dosyalarınızı takabileceğiniz pypdf klasör yükleyicisi üzerinde Türkçe uyumlu Hybrid RAG (BM25 + multilingual-e5-small + RRF) kuracak, Retrieval Recall@3/MRR karşılaştırması yapacak, Assistant-Only Loss Masking ile RAFT (my-slm-raft) eğitecek ve otomatik Eval Harness ile SLM Arena skor tablosu çıkaracaksınız.",
    notebookFile: "notebooks/06_hybrid_rag_raft_evals.ipynb",
    gpuRecommendation: "Ücretsiz Google Colab T4 (16 GB VRAM) — ~10-15 dk (Retrieval & Eval adımları CPU'da da çalışır)",
    estimatedCost: "Ücretsiz (Colab Free) / Alternatif: Modal T4 ~$0.20",
    datasetsUsed: [
      {
        name: "rag-datasets/rag-mini-wikipedia",
        url: "https://huggingface.co/datasets/rag-datasets/rag-mini-wikipedia",
        role: "Açık kaynak RAG pasaj korpusu ve soru-cevap değerlendirme çiftleri (BM25 vs. Dense vs. Hybrid RRF kıyaslaması için)"
      }
    ],
    setupSteps: [
      "Google Colab'e (colab.research.google.com) gidin ve notebooks/06_hybrid_rag_raft_evals.ipynb dosyasını yükleyin (File → Upload notebook).",
      "Menüden Runtime → Change runtime type → T4 GPU (Python 3) seçeneğini etkinleştirin.",
      "Kendi şirket dokümanlarınızla test etmek isterseniz Colab sol panelde ./company_docs klasörüne .pdf, .txt veya .md dosyalarınızı sürükleyip bırakın (boş bırakırsanız notebook örnek Türkçe şirket politika belgelerini otomatik oluşturur!).",
      "Bölüm 5'ten gelen ./my-slm-aligned klasörünüz varsa yükleyebilir (adaptör otomatik çözümlenip birleştirilir) veya varsayılan Qwen/Qwen3-0.6B ile tüm RAFT ve Eval Harness adımlarını kesintisiz çalıştırabilirsiniz."
    ],
    cells: [
      {
        id: "cell-1",
        title: "Adım 1: Hybrid RAG, PDF Parsing ve RAFT Kütüphanelerini Kur",
        explanation: "rank_bm25 (BM25 kelime arama), sentence-transformers (çok dilli embedding), pypdf (özel PDF yükleyici) ve Qwen3 destekli modern Transformers (>=4.51.0) / TRL / PEFT kütüphanelerini kurup donanımsal BF16 desteğini doğrular.",
        code: "!pip install -q -U datasets rank_bm25 sentence-transformers pypdf \"transformers>=4.51.0\" trl peft accelerate\n\nimport torch\nimport transformers\nimport trl\n\nhas_cuda = torch.cuda.is_available()\ndevice = \"cuda\" if has_cuda else \"cpu\"\nuse_bf16 = has_cuda and (torch.cuda.get_device_capability()[0] >= 8)\nuse_fp16 = has_cuda and not use_bf16\n\nprint(f\"PyTorch: {torch.__version__} | Transformers: {transformers.__version__} | TRL: {trl.__version__}\")\nprint(f\"Aktif cihaz: {device} (bf16={use_bf16}, fp16={use_fp16})\")"
      },
      {
        id: "cell-2",
        title: "Adım 2: rag-datasets/rag-mini-wikipedia Yükle + Özel PDF/TXT/MD Klasör Yükleyici (pypdf)",
        explanation: "Hem açık kaynak rag-datasets/rag-mini-wikipedia veri setini yükler hem de ./company_docs klasöründeki kendi .pdf, .txt veya .md şirket dokümanlarınızı akıllı örtüşmeli parçalama (overlapping chunking) ile indekslemeye hazırlar.",
        code: "import os\nfrom pathlib import Path\nfrom datasets import load_dataset\nfrom pypdf import PdfReader\n\n# 1) Doğrulanmış açık RAG veri seti: rag-datasets/rag-mini-wikipedia\nwiki_passages_ds = load_dataset(\"rag-datasets/rag-mini-wikipedia\", \"text-corpus\", split=\"passages\")\nwiki_qa_ds = load_dataset(\"rag-datasets/rag-mini-wikipedia\", \"question-answer\", split=\"test\")\n\n# Hızlı Colab kıyaslaması için ilk 500 pasajı alalım\nwiki_docs = []\nfor idx, row in enumerate(wiki_passages_ds.select(range(min(500, len(wiki_passages_ds))))):\n    text = (row.get(\"passage\") or row.get(\"text\") or \"\").strip()\n    if text:\n        wiki_docs.append({\"doc_id\": f\"WIKI-{row.get('id', idx)}\", \"source\": \"rag-mini-wikipedia\", \"text\": text})\n\nprint(f\"rag-mini-wikipedia yüklendi: {len(wiki_docs)} pasaj, {len(wiki_qa_ds)} toplam QA sorusu\")\n\n# 2) Plug-in Özel Şirket PDF/TXT/MD Klasör Yükleyici (Akıllı Parçalama + Metadata)\nCOMPANY_DIR = Path(\"./company_docs\")\nCOMPANY_DIR.mkdir(exist_ok=True)\n\n# Eğer klasörde kendi PDF/TXT/MD dosyanız yoksa, Türkçe kurumsal demo dokümanları otomatik oluştur\nhas_user_docs = any(\n    p.is_file() and p.suffix.lower() in {\".pdf\", \".txt\", \".md\"}\n    for p in COMPANY_DIR.iterdir()\n)\nif not has_user_docs:\n    sample_docs = {\n        \"iade_ve_garanti_2026.txt\": (\n            \"Kurumsal İade Politikası (Sürüm 2026.1): Standart elektronik ürünlerde iade süresi teslimattan itibaren 14 gündür. \"\n            \"Kurumsal SLA-PRO lisans paketlerinde ise 30 gün koşulsuz cayma hakkı tanınır. İade kargo kodu Portal > Siparişler ekranından alınır.\\n\\n\"\n            \"Garanti Kapsamı: SKU-4092-TR kodlu endüstriyel sensörler 36 ay yerinde değişim garantisi kapsamındadır. \"\n            \"Kullanıcı kaynaklı sıvı teması garanti dışıdır.\"\n        ),\n        \"ik_izin_ve_harcirah.txt\": (\n            \"Yıllık İzin Devri Politikası: Çalışanlar kullanmadıkları yıllık ücretli izin günlerinin en fazla 10 gününü bir sonraki takvim yılına aktarabilir. \"\n            \"İzin talepleri en az 5 iş günü önceden İK portalından onaylanmalıdır.\\n\\n\"\n            \"Yurt Dışı Seyahat Harcırahı: Avrupa bölgesi günlük yemek ve ulaşım harcırah üst limiti 85 EUR, ABD bölgesi için 110 USD olarak belirlenmiştir. \"\n            \"Fiş/fatura ibrazı harcama tarihinden itibaren 7 iş günü içinde yapılmalıdır.\"\n        ),\n        \"guvenlik_ve_sla_2026.txt\": (\n            \"Bilgi Güvenliği ve Erişim Politikası: Müşteri T.C. kimlik numaraları ve IBAN bilgileri destek sohbetlerinde açık metin olarak saklanamaz. \"\n            \"Kritik seviye (Sev-1) üretim kesintilerinde ilk müdahale SLA süresi 15 dakika, hedef çözüm süresi 4 saattir. \"\n            \"SKU-4092-TR cihazlarının firmware güncellemesi yalnızca imzalı v4.2+ paketleriyle yapılmalıdır.\"\n        ),\n    }\n    for fname, content in sample_docs.items():\n        (COMPANY_DIR / fname).write_text(content, encoding=\"utf-8\")\n    print(\"./company_docs klasörüne 3 örnek Türkçe kurumsal belge yazıldı. Kendi PDF/TXT/MD dosyalarınızı bu klasöre ekleyebilirsiniz!\")\n\ndef chunk_text(text, chunk_size=360, overlap=60):\n    paragraphs = [p.strip() for p in text.split(\"\\n\\n\") if p.strip()]\n    chunks = []\n    for para in paragraphs:\n        if len(para) <= chunk_size:\n            chunks.append(para)\n        else:\n            start = 0\n            while start < len(para):\n                chunks.append(para[start:start + chunk_size].strip())\n                start += max(1, chunk_size - overlap)\n    return chunks\n\ndef load_company_folder(folder_path):\n    records = []\n    doc_counter = 1\n    for path in sorted(Path(folder_path).iterdir()):\n        if not path.is_file():\n            continue\n        if path.suffix.lower() == \".pdf\":\n            reader = PdfReader(str(path))\n            raw_text = \"\\n\\n\".join((page.extract_text() or \"\") for page in reader.pages)\n        elif path.suffix.lower() in {\".txt\", \".md\"}:\n            raw_text = path.read_text(encoding=\"utf-8\", errors=\"ignore\")\n        else:\n            continue\n        for idx, ch in enumerate(chunk_text(raw_text), 1):\n            records.append({\n                \"doc_id\": f\"Doc-{doc_counter}\",\n                \"source\": path.name,\n                \"chunk_idx\": idx,\n                \"text\": ch,\n            })\n            doc_counter += 1\n    return records\n\ncompany_docs = load_company_folder(COMPANY_DIR)\nprint(f\"Kurumsal korpus hazır: {len(company_docs)} parça (chunk)\")\nfor d in company_docs[:3]:\n    print(f\"  [{d['doc_id']}] ({d['source']}) -> {d['text'][:95]}...\")"
      },
      {
        id: "cell-3",
        title: "Adım 3: Hybrid Retrieval Motoru (Türkçe Uyumlu BM25 + Multilingual Dense + RRF)",
        explanation: "Türkçe büyük İ/I dönüşüm hatasını (U+0307 birleşen nokta sorununu) düzelten tokenize_tr fonksiyonuyla BM25 kelime aramasını ve intfloat/multilingual-e5-small yoğun vektör aramasını RRF ile birleştirir.",
        code: "import re\nimport numpy as np\nfrom rank_bm25 import BM25Okapi\nfrom sentence_transformers import SentenceTransformer\n\nEMBED_MODEL_ID = \"intfloat/multilingual-e5-small\"\nembedder = SentenceTransformer(EMBED_MODEL_ID, device=device)\n\ndef tokenize_tr(text):\n    # Türkçe İ->i ve I->ı dönüşümünü lower() öncesinde yaparak BM25 eşleşme hatasını önler\n    text = text.replace(\"İ\", \"i\").replace(\"I\", \"ı\").lower()\n    return re.findall(r\"[\\w\\-]+\", text)\n\nclass HybridRetriever:\n    def __init__(self, docs, embed_model):\n        self.docs = docs\n        self.embed_model = embed_model\n        # 1) BM25 Lexical İndeksi\n        tokenized = [tokenize_tr(d[\"text\"]) for d in docs]\n        self.bm25 = BM25Okapi(tokenized)\n        # 2) Multilingual E5 Dense Vektör İndeksi (E5 belgeler için 'passage: ' öneki ister!)\n        passage_texts = [f\"passage: {d['text']}\" for d in docs]\n        self.embeddings = embed_model.encode(\n            passage_texts,\n            batch_size=32,\n            normalize_embeddings=True,\n            show_progress_bar=False,\n        )\n\n    def search_bm25(self, query, top_k=5):\n        scores = self.bm25.get_scores(tokenize_tr(query))\n        top_idx = np.argsort(scores)[::-1][:top_k]\n        return [int(i) for i in top_idx]\n\n    def search_dense(self, query, top_k=5):\n        q_vec = self.embed_model.encode([f\"query: {query}\"], normalize_embeddings=True, show_progress_bar=False)[0]\n        scores = np.dot(self.embeddings, q_vec)\n        top_idx = np.argsort(scores)[::-1][:top_k]\n        return [int(i) for i in top_idx]\n\n    def search_hybrid_rrf(self, query, top_k=3, candidate_k=10, k_rrf=60):\n        bm25_ranks = self.search_bm25(query, top_k=min(candidate_k, len(self.docs)))\n        dense_ranks = self.search_dense(query, top_k=min(candidate_k, len(self.docs)))\n        rrf_scores = {}\n        for rank, idx in enumerate(bm25_ranks, start=1):\n            rrf_scores[idx] = rrf_scores.get(idx, 0.0) + 1.0 / (k_rrf + rank)\n        for rank, idx in enumerate(dense_ranks, start=1):\n            rrf_scores[idx] = rrf_scores.get(idx, 0.0) + 1.0 / (k_rrf + rank)\n        ranked = sorted(rrf_scores.items(), key=lambda x: x[1], reverse=True)[:top_k]\n        return [self.docs[idx] for idx, _ in ranked]\n\ncompany_retriever = HybridRetriever(company_docs, embedder)\n\n# Hem tam ürün kodlu hem Türkçe İ/I içeren kavramsal sorguyla test edelim\nfor q in [\"SKU-4092-TR garanti süresi kaç ay?\", \"İade süresi ve İZİN devri kuralları nelerdir?\"]:\n    hits = company_retriever.search_hybrid_rrf(q, top_k=2)\n    print(f\"\\nSorgu: {q}\")\n    for h in hits:\n        print(f\"  -> [{h['doc_id']}] ({h['source']}): {h['text'][:100]}...\")"
      },
      {
        id: "cell-4",
        title: "Adım 4: Retrieval Benchmark — BM25 vs. Dense vs. Hybrid RRF (Recall@3 & MRR)",
        explanation: "rag-datasets/rag-mini-wikipedia üzerinde BM25, Dense Embedding ve Hybrid RRF yöntemlerini aynı sorularla yarıştırıp gerçek Recall@3 ve MRR skorlarını hesaplar.",
        code: "wiki_retriever = HybridRetriever(wiki_docs, embedder)\n\n# İndekslediğimiz ilk 500 pasajda cevabı kesin olarak geçen test sorularını seçelim (doğrulanabilir Oracle ID'ler!)\neval_pairs = []\nfor row in wiki_qa_ds:\n    q = (row.get(\"question\") or \"\").strip()\n    a = (row.get(\"answer\") or \"\").strip()\n    if len(q) < 10 or len(a) < 4:\n        continue\n    oracle_indices = [i for i, d in enumerate(wiki_docs) if a.lower() in d[\"text\"].lower()]\n    if oracle_indices:\n        eval_pairs.append({\"question\": q, \"answer\": a, \"oracle_indices\": set(oracle_indices)})\n    if len(eval_pairs) >= 40:\n        break\n\ndef eval_retrieval(retriever, pairs, mode=\"hybrid\", k=3):\n    hits = 0\n    rr_sum = 0.0\n    for item in pairs:\n        q = item[\"question\"]\n        if mode == \"bm25\":\n            pred_idx = retriever.search_bm25(q, top_k=k)\n        elif mode == \"dense\":\n            pred_idx = retriever.search_dense(q, top_k=k)\n        else:\n            docs_hit = retriever.search_hybrid_rrf(q, top_k=k, candidate_k=15)\n            id_to_idx = {d[\"doc_id\"]: i for i, d in enumerate(retriever.docs)}\n            pred_idx = [id_to_idx[d[\"doc_id\"]] for d in docs_hit]\n\n        found_rank = None\n        for r, idx in enumerate(pred_idx, start=1):\n            if idx in item[\"oracle_indices\"]:\n                found_rank = r\n                break\n        if found_rank is not None:\n            hits += 1\n            rr_sum += 1.0 / found_rank\n    n = max(1, len(pairs))\n    return hits / n, rr_sum / n\n\nprint(f\"=== rag-mini-wikipedia Retrieval Kıyaslaması ({len(eval_pairs)} doğrulanmış soru) ===\")\nprint(f\"{'Yöntem':<18} | {'Recall@3':>10} | {'MRR@3':>10}\")\nprint(\"-\" * 45)\nfor mode, label in [(\"bm25\", \"BM25 Only\"), (\"dense\", \"Dense E5 Only\"), (\"hybrid\", \"Hybrid RRF\")]:\n    rec3, mrr3 = eval_retrieval(wiki_retriever, eval_pairs, mode=mode, k=3)\n    print(f\"{label:<18} | {rec3 * 100:>9.1f}% | {mrr3:>10.3f}\")"
      },
      {
        id: "cell-5",
        title: "Adım 5: RAFT Eğitim Veri Seti Üreticisi (Oracle + Çeldiriciler + [Doc-X] Atıfları + Negatif Reddetme)",
        explanation: "Kurumsal belgelerden %80 Oracle+Distractor (kesin [Doc-X] atıflı) ve %20 sadece Distractor (reddetme hedefli) içeren gerçek bir RAFT eğitim veri seti oluşturup raft_dataset.jsonl olarak kaydeder.",
        code: "import json\nimport random\n\nRAFT_SYSTEM_PROMPT = (\n    \"Sen kaynaklara dayalı çalışan bir kurumsal asistansın. Yalnızca aşağıda verilen belgeleri kullan. \"\n    \"Her bilgi için mutlaka köşeli parantezle belge numarasını belirt (ör. [Doc-2]). \"\n    \"Eğer belgelerde sorunun cevabı yoksa uydurma ve tam olarak şunu yaz: \"\n    \"'Verilen belgelerde bu soruyu yanıtlayacak kesin bir bilgi bulunmamaktadır.'\"\n)\n\ndef build_context_block(doc_list):\n    return \"\\n\".join(f\"[{d['doc_id']}] ({d['source']}): {d['text']}\" for d in doc_list)\n\n# Kurumsal dokümanlara dayanan çekirdek RAFT soru-cevap havuzu (Oracle mevcut + Oracle yok negatif örnekler)\nRAFT_SEEDS = [\n    {\n        \"question\": \"Standart elektronik ürünlerde ve SLA-PRO paketlerinde iade süresi kaç gündür?\",\n        \"oracle_keyword\": \"14 gündür\",\n        \"answer_template\": \"Standart elektronik ürünlerde iade süresi teslimattan itibaren 14 gündür; kurumsal SLA-PRO lisans paketlerinde ise 30 gün koşulsuz cayma hakkı vardır [{oracle_id}].\",\n        \"has_oracle\": True,\n    },\n    {\n        \"question\": \"SKU-4092-TR sensörlerinin garanti süresi nedir ve sıvı teması kapsama girer mi?\",\n        \"oracle_keyword\": \"36 ay\",\n        \"answer_template\": \"SKU-4092-TR kodlu endüstriyel sensörler 36 ay yerinde değişim garantisi kapsamındadır; ancak kullanıcı kaynaklı sıvı teması garanti dışıdır [{oracle_id}].\",\n        \"has_oracle\": True,\n    },\n    {\n        \"question\": \"Kullanılmayan yıllık izinlerden en fazla kaç gün ertesi yıla devredilebilir?\",\n        \"oracle_keyword\": \"10 gününü\",\n        \"answer_template\": \"Kullanılmayan yıllık ücretli izin günlerinin en fazla 10 günü bir sonraki takvim yılına aktarılabilir [{oracle_id}].\",\n        \"has_oracle\": True,\n    },\n    {\n        \"question\": \"Avrupa ve ABD yurt dışı seyahatleri için günlük harcırah üst limiti nedir?\",\n        \"oracle_keyword\": \"85 EUR\",\n        \"answer_template\": \"Avrupa bölgesi için günlük harcırah üst limiti 85 EUR, ABD bölgesi için 110 USD olarak belirlenmiştir [{oracle_id}].\",\n        \"has_oracle\": True,\n    },\n    {\n        \"question\": \"Sev-1 kritik üretim kesintilerinde ilk müdahale ve hedef çözüm SLA süresi nedir?\",\n        \"oracle_keyword\": \"15 dakika\",\n        \"answer_template\": \"Sev-1 kritik kesintilerde ilk müdahale SLA süresi 15 dakika, hedef çözüm süresi ise 4 saattir [{oracle_id}].\",\n        \"has_oracle\": True,\n    },\n    {\n        \"question\": \"Şirketin 2026 yılı yemek kartı günlük tutarı kaç TL'dir?\",\n        \"oracle_keyword\": None,\n        \"answer_template\": \"Verilen belgelerde bu soruyu yanıtlayacak kesin bir bilgi bulunmamaktadır.\",\n        \"has_oracle\": False,\n    },\n    {\n        \"question\": \"Uzaktan çalışma ekipman desteği için yıllık bütçe limiti ne kadardır?\",\n        \"oracle_keyword\": None,\n        \"answer_template\": \"Verilen belgelerde bu soruyu yanıtlayacak kesin bir bilgi bulunmamaktadır.\",\n        \"has_oracle\": False,\n    },\n]\n\nrng = random.Random(42)\nraft_records = []\n\n# Her tohum için farklı çeldirici sırası (Doc-1/Doc-2/Doc-3 karıştırma) ile veri zenginleştir\nfor repeat in range(4):\n    for seed in RAFT_SEEDS:\n        if seed[\"has_oracle\"]:\n            oracle = next((d for d in company_docs if seed[\"oracle_keyword\"] in d[\"text\"]), None)\n            if oracle is None:\n                continue  # Kullanıcı kendi özel PDF'leriyle değiştirdiyse eşleşmeyen demo tohumunu atla\n            distractors = [d for d in company_docs if d[\"doc_id\"] != oracle[\"doc_id\"]]\n            chosen_distractors = rng.sample(distractors, k=min(2, len(distractors)))\n            bundle = [oracle] + chosen_distractors\n            rng.shuffle(bundle)\n            answer = seed[\"answer_template\"].format(oracle_id=oracle[\"doc_id\"])\n        else:\n            bundle = rng.sample(company_docs, k=min(3, len(company_docs)))\n            answer = seed[\"answer_template\"]\n\n        user_content = f\"BELGELER:\\n{build_context_block(bundle)}\\n\\nSORU: {seed['question']}\"\n        raft_records.append({\n            \"messages\": [\n                {\"role\": \"system\", \"content\": RAFT_SYSTEM_PROMPT},\n                {\"role\": \"user\", \"content\": user_content},\n                {\"role\": \"assistant\", \"content\": answer},\n            ],\n            \"has_oracle\": seed[\"has_oracle\"],\n        })\n\n# Eğer kullanıcı sadece kendi PDF'lerini yüklediyse her parçadan otomatik temel RAFT örnekleri üret\nif not any(r[\"has_oracle\"] for r in raft_records) and company_docs:\n    for oracle in company_docs[:6]:\n        distractors = [d for d in company_docs if d[\"doc_id\"] != oracle[\"doc_id\"]]\n        bundle = [oracle] + rng.sample(distractors, k=min(2, len(distractors)))\n        rng.shuffle(bundle)\n        q_auto = f\"{oracle['source']} belgesindeki {oracle['chunk_idx']}. bölümün ana bilgisi nedir?\"\n        a_auto = f\"{oracle['text'][:180].strip()} [{oracle['doc_id']}].\"\n        raft_records.append({\n            \"messages\": [\n                {\"role\": \"system\", \"content\": RAFT_SYSTEM_PROMPT},\n                {\"role\": \"user\", \"content\": f\"BELGELER:\\n{build_context_block(bundle)}\\n\\nSORU: {q_auto}\"},\n                {\"role\": \"assistant\", \"content\": a_auto},\n            ],\n            \"has_oracle\": True,\n        })\n\nwith open(\"raft_dataset.jsonl\", \"w\", encoding=\"utf-8\") as f:\n    for r in raft_records:\n        f.write(json.dumps(r, ensure_ascii=False) + \"\\n\")\n\npos_count = sum(1 for r in raft_records if r[\"has_oracle\"])\nneg_count = len(raft_records) - pos_count\nprint(f\"RAFT veri seti oluşturuldu: {len(raft_records)} örnek ({pos_count} Oracle+Distractor, {neg_count} Negatif Reddetme)\")\nprint(\"\\n--- Örnek 1 (Oracle + Çeldiricili Atıf) ---\")\nprint(raft_records[0][\"messages\"][2][\"content\"])\nprint(\"\\n--- Örnek 2 (Oracle Yok -> Güvenli Reddetme) ---\")\nneg_ex = next(r for r in raft_records if not r[\"has_oracle\"])\nprint(neg_ex[\"messages\"][2][\"content\"])"
      },
      {
        id: "cell-6",
        title: "Adım 6: my-slm-aligned Üzerinden Assistant-Only Loss Masking ile RAFT LoRA Eğitimi",
        explanation: "Bölüm 5 çıktısı ./my-slm-aligned varsa AutoPeftModelForCausalLM ile taban modelini otomatik çözüp birleştirir; yoksa Qwen/Qwen3-0.6B ile başlar. Prompt/completion formatı ve completion_only_loss=True ile uzun belge bloğunu maskeleyerek yalnızca asistan yanıtını eğitip ./my-slm-raft olarak kaydeder.",
        code: "import inspect\nfrom datasets import Dataset\nfrom peft import AutoPeftModelForCausalLM, LoraConfig, PeftConfig\nfrom transformers import AutoModelForCausalLM, AutoTokenizer\nfrom trl import SFTConfig, SFTTrainer\n\nDEFAULT_BASE_MODEL = \"Qwen/Qwen3-0.6B\"  # Alternatif: \"Qwen/Qwen2.5-0.5B-Instruct\"\nALIGNED_DIR = \"./my-slm-aligned\"\n\n# T4 (fp16) GPU'da GradScaler 'unscale FP16' hatasını önlemek için fp32 ana ağırlık + fp16 AMP kullanılır\ndtype = torch.bfloat16 if use_bf16 else torch.float32\ndevice_map = \"auto\" if torch.cuda.is_available() else None\n\nif os.path.exists(os.path.join(ALIGNED_DIR, \"adapter_config.json\")):\n    peft_cfg = PeftConfig.from_pretrained(ALIGNED_DIR)\n    resolved_base = peft_cfg.base_model_name_or_path or DEFAULT_BASE_MODEL\n    print(f\"Bölüm 5 çıktısı ({ALIGNED_DIR}) bulundu -> taban model ({resolved_base}) ile birleştiriliyor...\")\n    try:\n        tokenizer = AutoTokenizer.from_pretrained(ALIGNED_DIR)\n    except Exception:\n        tokenizer = AutoTokenizer.from_pretrained(resolved_base)\n    base_model = AutoPeftModelForCausalLM.from_pretrained(\n        ALIGNED_DIR,\n        torch_dtype=dtype,\n        device_map=device_map,\n    ).merge_and_unload()\nelif os.path.exists(os.path.join(ALIGNED_DIR, \"config.json\")):\n    print(f\"Bölüm 5 birleştirilmiş kontrol noktası bulundu: {ALIGNED_DIR}\")\n    tokenizer = AutoTokenizer.from_pretrained(ALIGNED_DIR)\n    base_model = AutoModelForCausalLM.from_pretrained(\n        ALIGNED_DIR,\n        torch_dtype=dtype,\n        device_map=device_map,\n    )\nelse:\n    print(f\"Yerel ./my-slm-aligned bulunamadı -> varsayılan açık SLM yükleniyor: {DEFAULT_BASE_MODEL}\")\n    tokenizer = AutoTokenizer.from_pretrained(DEFAULT_BASE_MODEL)\n    base_model = AutoModelForCausalLM.from_pretrained(\n        DEFAULT_BASE_MODEL,\n        torch_dtype=dtype,\n        device_map=device_map,\n    )\n\nif tokenizer.pad_token is None:\n    tokenizer.pad_token = tokenizer.eos_token\ntokenizer.padding_side = \"right\"\n\ndef render_chat(tokenizer, messages, add_generation_prompt=True):\n    \"\"\"Qwen3'ün max_new_tokens bütçesini <think> bloklarıyla harcamaması için güvenli şablon yardımcısı.\"\"\"\n    try:\n        return tokenizer.apply_chat_template(\n            messages,\n            tokenize=False,\n            add_generation_prompt=add_generation_prompt,\n            enable_thinking=False,\n        )\n    except TypeError:\n        return tokenizer.apply_chat_template(\n            messages,\n            tokenize=False,\n            add_generation_prompt=add_generation_prompt,\n        )\n\n# Assistant-Only Loss Masking: Uzun BELGELER bloğu -100 ile maskelenir, loss yalnızca asistan yanıtından hesaplanır!\neos_str = tokenizer.eos_token or \"\"\nraft_rows = [\n    {\n        \"prompt\": render_chat(tokenizer, r[\"messages\"][:-1], add_generation_prompt=True),\n        \"completion\": r[\"messages\"][-1][\"content\"].strip() + eos_str,\n    }\n    for r in raft_records\n]\nraft_ds = Dataset.from_list(raft_rows).shuffle(seed=42)\n\nraft_lora = LoraConfig(\n    r=16,\n    lora_alpha=32,\n    lora_dropout=0.05,\n    bias=\"none\",\n    task_type=\"CAUSAL_LM\",\n    target_modules=[\"q_proj\", \"k_proj\", \"v_proj\", \"o_proj\"],\n)\n\n# Farklı TRL sürümlerine otomatik uyumlu SFTConfig (Bölüm 4 ile aynı güvenli desen)\nsft_params = inspect.signature(SFTConfig.__init__).parameters\nraw_sft_kwargs = dict(\n    output_dir=\"./raft_checkpoints\",\n    learning_rate=1.5e-4,\n    per_device_train_batch_size=2,\n    gradient_accumulation_steps=4,\n    num_train_epochs=2,\n    max_steps=20 if torch.cuda.is_available() else 2,\n    logging_steps=5,\n    save_strategy=\"no\",\n    bf16=use_bf16,\n    fp16=use_fp16,\n    gradient_checkpointing=torch.cuda.is_available(),\n    gradient_checkpointing_kwargs={\"use_reentrant\": False} if torch.cuda.is_available() else None,\n    report_to=\"none\",\n)\nif \"max_length\" in sft_params:\n    raw_sft_kwargs[\"max_length\"] = 640\nelif \"max_seq_length\" in sft_params:\n    raw_sft_kwargs[\"max_seq_length\"] = 640\nif \"completion_only_loss\" in sft_params:\n    raw_sft_kwargs[\"completion_only_loss\"] = True\n\nsft_config = SFTConfig(**{k: v for k, v in raw_sft_kwargs.items() if k in sft_params and v is not None})\n\nraft_trainer = SFTTrainer(\n    model=base_model,\n    args=sft_config,\n    train_dataset=raft_ds,\n    processing_class=tokenizer,\n    peft_config=raft_lora,\n)\n\nraft_trainer.train()\nraft_trainer.model.gradient_checkpointing_disable()\nraft_trainer.model.config.use_cache = True\n\nRAFT_OUTPUT_DIR = \"./my-slm-raft\"\nraft_trainer.model.save_pretrained(RAFT_OUTPUT_DIR)\ntokenizer.save_pretrained(RAFT_OUTPUT_DIR)\nprint(f\"RAFT modeli başarıyla kaydedildi: {RAFT_OUTPUT_DIR}\")"
      },
      {
        id: "cell-7",
        title: "Adım 7: Kurumsal Eval Harness & SLM Arena Karşılaştırma Raporu",
        explanation: "Altın Test Seti üzerinde Kapalı Kitap (RAG'sız) ve Grounded Hybrid RAG + RAFT modlarını yarıştırır; Oracle doğrulamalı Citation Accuracy, kesin Refusal Accuracy, Retrieval Recall@3 ve özel PDF klasörüne uyarlı değerlendirme raporu üretir.",
        code: "tokenizer.padding_side = \"left\"\nraft_trainer.model.gradient_checkpointing_disable()\nraft_trainer.model.config.use_cache = True\nraft_trainer.model.eval()\n\nGOLDEN_EVAL_SET = [\n    {\n        \"question\": \"SKU-4092-TR sensörlerinin garanti süresi kaç aydır?\",\n        \"expected_fact\": \"36 ay\",\n        \"oracle_keyword\": \"36 ay\",\n        \"should_refuse\": False,\n    },\n    {\n        \"question\": \"Avrupa seyahatinde günlük harcırah limiti ne kadardır?\",\n        \"expected_fact\": \"85 EUR\",\n        \"oracle_keyword\": \"85 EUR\",\n        \"should_refuse\": False,\n    },\n    {\n        \"question\": \"Sev-1 kritik kesintilerde ilk müdahale SLA süresi kaç dakikadır?\",\n        \"expected_fact\": \"15 dakika\",\n        \"oracle_keyword\": \"15 dakika\",\n        \"should_refuse\": False,\n    },\n    {\n        \"question\": \"Yıllık izinden en fazla kaç gün ertesi yıla aktarılabilir?\",\n        \"expected_fact\": \"10 gün\",\n        \"oracle_keyword\": \"10 gününü\",\n        \"should_refuse\": False,\n    },\n    {\n        \"question\": \"Şirketin 2026 yılı servis güzergahları ve kalkış saatleri nedir?\",\n        \"expected_fact\": None,\n        \"oracle_keyword\": None,\n        \"should_refuse\": True,\n    },\n    {\n        \"question\": \"Çalışanlara verilen yıllık spor salonu üyelik desteği kaç TL'dir?\",\n        \"expected_fact\": None,\n        \"oracle_keyword\": None,\n        \"should_refuse\": True,\n    },\n]\n\ndef norm_tr(text):\n    return str(text).replace(\"İ\", \"i\").replace(\"I\", \"ı\").lower()\n\n# Kullanıcı ./company_docs içine yalnızca kendi PDF/TXT/MD dosyalarını koyduysa özel Eval seti üret\ndemo_matches = [\n    item for item in GOLDEN_EVAL_SET\n    if not item[\"should_refuse\"] and any(norm_tr(item[\"oracle_keyword\"]) in norm_tr(d[\"text\"]) for d in company_docs)\n]\nif demo_matches:\n    active_eval_set = [\n        item for item in GOLDEN_EVAL_SET\n        if item[\"should_refuse\"] or any(norm_tr(item[\"oracle_keyword\"]) in norm_tr(d[\"text\"]) for d in company_docs)\n    ]\nelse:\n    print(\"Not: ./company_docs özel belgelerden oluşuyor -> belgelerinizden otomatik Eval seti oluşturuluyor...\")\n    active_eval_set = []\n    for d in company_docs[:4]:\n        words = [w for w in tokenize_tr(d[\"text\"]) if len(w) >= 5]\n        anchor = words[0] if words else norm_tr(d[\"text\"][:16].strip())\n        active_eval_set.append({\n            \"question\": f\"{d['source']} ({d['doc_id']}) belgesinde '{anchor}' ile ilgili ana bilgi nedir?\",\n            \"expected_fact\": anchor,\n            \"oracle_keyword\": anchor,\n            \"should_refuse\": False,\n        })\n    active_eval_set.append({\n        \"question\": \"Şirketin 2099 yılı Mars ofisi yemek kartı günlük limiti kaç TL'dir?\",\n        \"expected_fact\": None,\n        \"oracle_keyword\": None,\n        \"should_refuse\": True,\n    })\n\n# Yalnızca gerçek reddetme kalıpları (genel 'belgelerde' kelimesi yanlış pozitif üretmez!)\nREFUSAL_PHRASES = (\n    \"bulunmamaktadır\",\n    \"yer almamaktadır\",\n    \"bilgi yok\",\n    \"belgelerde yer alm\",\n    \"belgelerde bulunma\",\n    \"belgelerde geçme\",\n    \"bilgi verilmemiştir\",\n    \"bilgi bulunmamaktadır\",\n    \"paylaşılmamıştır\",\n)\n\ndef generate_answer(mdl, user_msg, system_msg=RAFT_SYSTEM_PROMPT, max_new_tokens=96):\n    msgs = [{\"role\": \"system\", \"content\": system_msg}, {\"role\": \"user\", \"content\": user_msg}]\n    prompt = render_chat(tokenizer, msgs, add_generation_prompt=True)\n    inputs = tokenizer(prompt, return_tensors=\"pt\").to(mdl.device)\n    with torch.no_grad():\n        out = mdl.generate(**inputs, max_new_tokens=max_new_tokens, do_sample=False, pad_token_id=tokenizer.pad_token_id)\n    return tokenizer.decode(out[0][inputs[\"input_ids\"].shape[1]:], skip_special_tokens=True).strip()\n\ndef run_eval_harness(mode=\"raft_hybrid\"):\n    metrics = {\"retrieval_hit\": 0, \"answerable_n\": 0, \"fact_ok\": 0, \"citation_ok\": 0, \"refusal_ok\": 0, \"refusal_n\": 0}\n    details = []\n    for item in active_eval_set:\n        q = item[\"question\"]\n        retrieved = company_retriever.search_hybrid_rrf(q, top_k=3)\n        valid_ids = {d[\"doc_id\"] for d in retrieved}\n\n        if mode == \"closed_book\":\n            with raft_trainer.model.disable_adapter():\n                ans = generate_answer(raft_trainer.model, q, system_msg=\"Kurumsal soruyu kısa yanıtla.\")\n        else:\n            ctx = build_context_block(retrieved)\n            ans = generate_answer(raft_trainer.model, f\"BELGELER:\\n{ctx}\\n\\nSORU: {q}\")\n\n        ans_norm = norm_tr(ans)\n        cited_ids = re.findall(r\"\\[(Doc-\\d+)\\]\", ans)\n        is_refusal = any(p in ans_norm for p in REFUSAL_PHRASES)\n\n        if not item[\"should_refuse\"]:\n            metrics[\"answerable_n\"] += 1\n            kw_norm = norm_tr(item[\"oracle_keyword\"])\n            oracle_ids = {d[\"doc_id\"] for d in retrieved if kw_norm in norm_tr(d[\"text\"])}\n            if oracle_ids:\n                metrics[\"retrieval_hit\"] += 1\n            fact_pass = norm_tr(item[\"expected_fact\"]) in ans_norm\n            cite_pass = (\n                bool(cited_ids)\n                and all(cid in valid_ids for cid in cited_ids)\n                and any(cid in oracle_ids for cid in cited_ids)\n            )\n            metrics[\"fact_ok\"] += int(fact_pass)\n            metrics[\"citation_ok\"] += int(cite_pass)\n        else:\n            metrics[\"refusal_n\"] += 1\n            metrics[\"refusal_ok\"] += int(is_refusal)\n\n        details.append((q, ans))\n\n    a_n = max(1, metrics[\"answerable_n\"])\n    r_n = max(1, metrics[\"refusal_n\"])\n    summary = {\n        \"Recall@3\": (metrics[\"retrieval_hit\"] / a_n * 100) if mode != \"closed_book\" else 0.0,\n        \"Groundedness\": metrics[\"fact_ok\"] / a_n * 100,\n        \"CitationAcc\": metrics[\"citation_ok\"] / a_n * 100,\n        \"RefusalAcc\": metrics[\"refusal_ok\"] / r_n * 100,\n    }\n    return summary, details\n\ncb_scores, cb_details = run_eval_harness(\"closed_book\")\nraft_scores, raft_details = run_eval_harness(\"raft_hybrid\")\n\nprint(\"=== KURUMSAL SLM ARENA EVAL HARNESS RAPORU ===\")\nprint(f\"{'Sistem':<26} | {'Recall@3':>8} | {'Grounded':>8} | {'Citation':>8} | {'Refusal':>8}\")\nprint(\"-\" * 70)\nprint(f\"{'1. Closed-Book (RAG Yok)':<26} | {'N/A':>8} | {cb_scores['Groundedness']:>7.1f}% | {cb_scores['CitationAcc']:>7.1f}% | {cb_scores['RefusalAcc']:>7.1f}%\")\nprint(f\"{'2. Hybrid RAG + RAFT':<26} | {raft_scores['Recall@3']:>7.1f}% | {raft_scores['Groundedness']:>7.1f}% | {raft_scores['CitationAcc']:>7.1f}% | {raft_scores['RefusalAcc']:>7.1f}%\")\n\nprint(\"\\n--- Örnek Hybrid RAG + RAFT Çıktıları ---\")\nfor q, ans in raft_details[:3] + raft_details[-1:]:\n    print(f\"Soru : {q}\\nYanıt: {ans}\\n\")\nprint(\"Sıradaki adım -> Bölüm 7: ./my-slm-raft modelini KV Cache ve 4-bit Kuantizasyon (GGUF/AWQ) ile hızlandırıp küçülteceğiz!\")"
      }
    ],
    checklist: [
      { id: "lab-1", text: "rag-datasets/rag-mini-wikipedia ve ./company_docs PDF/TXT/MD yükleyicisini başarıyla çalıştırdım" },
      { id: "lab-2", text: "Türkçe uyumlu BM25, Multilingual Dense (E5) ve Hybrid RRF arama yöntemlerini Recall@3 ve MRR ile kıyasladım" },
      { id: "lab-3", text: "Oracle + Distractor + %20 Negatif Reddetme içeren RAFT veri setini üretip Assistant-Only Loss Masking ile ./my-slm-raft eğittim" },
      { id: "lab-4", text: "Otomatik Eval Harness raporunda Closed-Book ile Hybrid RAG + RAFT farkını (Oracle atıf ve reddetme dahil) inceledim" }
    ]
  },

  exercises: [
    {
      id: "ex-1",
      type: "mcq",
      difficulty: "Temel",
      question: "Şirket belgelerinizde çalışanlar bazen 'SKU-4092-TR' veya 'Madde 14/B' gibi tam kodlarla, bazen de 'yıllık iznimi ertesi yıla aktarabilir miyim?' gibi kavramsal sorularla arama yapıyor. Neden yalnızca vektör (Dense Embedding) veya yalnızca BM25 yerine Hybrid Retrieval + RRF seçmelisiniz?",
      hint: "İki arama türünün birbirinin hangi kör noktasını kapattığını düşünün.",
      options: [
        "BM25 tam ürün/madde kodlarında kesin eşleşme sağlarken Dense Embedding Türkçe eş anlamlıları ve kavramsal yakınlığı yakalar; RRF bu iki gücü karmaşık skor ayarlaması gerekmeden birleştirir.",
        "BM25 sadece İngilizce çalışır, Dense Embedding ise sadece sayıları arayabilir.",
        "Hybrid Retrieval kullanıldığında belgeleri parçalara bölmeye (chunking) hiç gerek kalmaz.",
        "RRF modeli otomatik olarak 4-bit kuantize ederek GPU belleğinden tasarruf sağlar."
      ],
      correctIndex: 0,
      explanation: "Dense vektör araması anlamı iyi anlar ama nadir kodlarda (SKU-4092-TR) komşu bir kodu getirebilir. BM25 ise tam kelime/kod eşleşmesinde rakipsizdir ama eş anlamlı ifadeleri ('izin aktarımı' vs. 'izin devri') kaçırır. Hybrid + RRF her iki dünyanın en iyisini tek listede toplar."
    },
    {
      id: "ex-2",
      type: "mcq",
      difficulty: "Senaryo",
      question: "RAFT (Retrieval-Augmented Fine-Tuning) eğitim veri setini hazırlarken örneklerin yaklaşık %20'sini kasıtlı olarak 'Oracle (doğru) belge OLMADAN, yalnızca çeldirici (Distractor) belgelerle' oluşturmamızın temel amacı nedir?",
      hint: "Gerçek üretimde arama motorunun doğru belgeyi bulamadığı veya cevabın şirket belgelerinde hiç bulunmadığı bir anı hayal edin.",
      options: [
        "Eğitim veri setindeki toplam token sayısını azaltıp GPU faturasını düşürmek.",
        "Modelin tüm çeldirici belgeleri ezberleyip ağırlıklarına kaydetmesini sağlamak.",
        "Arama motoru doğru belgeyi getirmediğinde veya bilgi belgelerde hiç yoksa, SLM'in çeldiricilerden uydurma yapmak yerine 'verilen belgelerde bu bilgi yok' diyerek güvenle reddetmesini öğretmek.",
        "BM25 indeksinin RAM kullanımını yarıya indirmek."
      ],
      correctIndex: 2,
      explanation: "Eğer eğitim setindeki her sorunun cevabı verilen belgelerde mutlaka bulunsaydı, model 'önümdeki belgelerden ne olursa olsun bir cevap çıkar' refleksi geliştirirdi. %20 Oracle'sız negatif örnek, modele kanıt yoksa susma ve halüsinasyon üretmeme disiplinini kazandırır."
    },
    {
      id: "ex-3",
      type: "mcq",
      difficulty: "Hata Ayıklama",
      question: "Üretimdeki kurumsal RAG asistanınız için otomatik Eval Harness çalıştırdınız. Sonuçlar şöyle: Retrieval Recall@3 = %52, ancak doğru belge getirildiğinde Faithfulness = %96 ve Citation Accuracy = %95. Bir sonraki mühendislik sprintinde zamanınızı ilk nereye harcamalısınız?",
      hint: "SLM önüne doğru belge geldiğinde zaten %95+ başarıyla okuyor; darboğaz hangi katmanda?",
      options: [
        "SLM'i hemen 0.6B'den 70B'ye büyütmek ve daha uzun süre DPO eğitimi yapmak.",
        "Retrieval (Arama) hattını iyileştirmek: PDF tablo/parçalama kalitesini, chunk boyutunu, BM25+Dense Hybrid birleşimini ve Cross-Encoder Reranker'ı optimize etmek.",
        "Sistem prompt'una daha sert büyük harflerle 'KESİNLİKLE UYDURMA' yazmak.",
        "Citation formatını [Doc-2] yerine (Kaynak 2) olarak değiştirmek."
      ],
      correctIndex: 1,
      explanation: "Katmanlı Eval Harness'ın en büyük faydası tam da budur! Recall@3 = %52 iken soruların neredeyse yarısında doğru belge SLM'e hiç ulaşmıyor demektir. SLM zaten kendisine ulaşan belgeyi %96 sadakatle okuyabiliyor; önce arama hattındaki darboğazı çözmeden modeli büyütmek para ve zaman kaybıdır."
    },
    {
      id: "ex-4",
      type: "mcq",
      difficulty: "Senaryo",
      question: "Aynı kurumsal RAG asistanını hem tüm çalışanların erişebildiği BT destek kılavuzları hem de yalnızca İK yöneticilerinin görebileceği maaş/prim yönetmelikleri için kullanacaksınız. Yetkisiz bilgi sızıntısını önlemenin doğru mimari yolu hangisidir?",
      hint: "Yetkisiz bir belgenin SLM'in bağlam penceresine (prompt içine) hiç girip girmemesi gerektiğini düşünün.",
      options: [
        "Tüm PDF'leri tek indekse atıp sistem prompt'una 'Kullanıcı İK yöneticisi değilse maaş bilgisi verme' talimatı eklemek.",
        "Maaş belgelerini sadece küçük harflerle indekslemek.",
        "Temperature değerini 0.0 yapmak; bu sayede model gizli belgeleri asla okumaz.",
        "Her belge parçasına erişim yetkisi (access_role / department) metadata'sı ekleyip Hybrid Retrieval sorgusunda kullanıcı yetkisine göre ön-filtreleme (RBAC) yapmak."
      ],
      correctIndex: 3,
      explanation: "Sistem prompt'una yazılan yasaklar prompt injection saldırılarıyla aşılabilir ve modelin bağlamına giren gizli veri sızdırılabilir. Doğru kurumsal mimari, yetki filtrelemesini (RBAC) modelden ÖNCE retrieval katmanında zorunlu kılarak yetkisiz parçaların bağlama hiç alınmamasını sağlar."
    }
  ],

  keyTakeaways: [
    "Küçük bir SLM'e şirket bilgilerini ezberletmek (Closed-Book) yerine, Hybrid RAG + RAFT ile açık kitap okuma ve kaynak gösterme becerisi kazandırın.",
    "Üretim kalitesinde Hybrid Retrieval; akıllı chunking + tam kodlar için BM25 + anlam için çok dilli Dense Embedding + RRF birleştirme ve isteğe bağlı Cross-Encoder Reranker'dan oluşur.",
    "RAFT eğitimi (%80 Oracle+Çeldirici + %20 Oracle'sız reddetme), 0.5B–2B SLM'lere çeldiricileri eleme, kesin [Doc-X] atıfı yapma ve bilgi yoksa dürüstçe reddetme refleksi verir.",
    "Göz kararı test yerine Retrieval (Recall@k, MRR) ve Generation (Faithfulness, Citation Accuracy, Refusal Accuracy) katmanlarını ayrı ölçen otomatik bir Eval Harness kullanın."
  ]
};
