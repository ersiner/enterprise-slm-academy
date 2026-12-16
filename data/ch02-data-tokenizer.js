window.SLM_CHAPTERS = window.SLM_CHAPTERS || {};

window.SLM_CHAPTERS["ch02"] = {
  id: "ch02",
  number: 2,
  slug: "data-tokenizer",
  title: "Data Curation, Open Datasets & Turkish-Friendly BPE Tokenizers",
  subtitle: "Kalitesiz veriyle kaliteli model çıkmaz: Ham PDF ve web metinlerini temizleme, KVKK için PII masking/redaction, MinHash deduplication ve Türkçe token maliyetini yarıya indiren özel BPE tokenizer eğitimi.",
  duration: "35 min read + 30 min Colab",
  difficulty: "Intermediate",
  tags: ["Data Curation", "PII Redaction", "MinHash LSH", "BPE Tokenizer", "Turkish Fertility", "Hugging Face"],
  prevChapterId: "ch01",
  nextChapterId: "ch03",
  bridgeFromPrev: "Chapter 01'de modern bir SLM'nin motor bloklarını (RMSNorm, RoPE, GQA, QK-Norm, SwiGLU) inşa edip gerçek SmolLM2 ve Qwen3 katmanlarını inceledik. Şimdi bu motora yüksek oktanlı yakıt hazırlıyoruz: data curation pipeline'ı ve Türkçe dostu BPE tokenizer.",
  bridgeToNext: "Artık elimizde temizlenmiş, PII'dan arındırılmış ve deduplicate edilmiş bir Türkçe kurumsal corpus (clean_turkish_corpus.jsonl) ile kendi eğittiğimiz özel 'slm_bpe_tokenizer.json' dosyamız var! Bir sonraki bölümde bu ikiliyi alıp 125M parametreli bir SLM'yi sıfırdan eğitecek (from-scratch pretraining) ve mevcut bir open-weight modeli şirket verisiyle güçlendireceğiz (continued pretraining - CPT).",
  objectives: [
    "SLM kalitesinde data curation'ın neden architecture tweaking'den bile daha büyük etki yarattığını kavrayacaksınız.",
    "PDF/HTML extraction (PyMuPDF, trafilatura), kalite filtreleme, Türkçe PII masking/redaction (TCKN/IBAN/e-posta/telefon) ve exact + MinHash LSH deduplication hattını kurabileceksiniz.",
    "Hugging Face üzerindeki doğrulanmış open Türkçe/İngilizce dataset'leri streaming ile disk doldurmadan çekip kendi şirket belgelerinizi eklemeyi öğreneceksiniz.",
    "Byte-Level BPE algoritmasının çalışma mantığını, Türkçe 'fertility' (kelime başına token sayısı) tuzağını ve özel slm_bpe_tokenizer.json eğitimini Colab'de uygulayacaksınız."
  ],
  whyItMatters: {
    title: "Why This Matters in Practice",
    body: "Bir SLM projesinin başarısının yaklaşık %70'i veri kalitesi ve doğru tokenization'dan gelir. Duplicate dolu veya PII sızdıran ham şirket verisiyle eğitilen model hem yasal risk doğurur hem de overfitting'e gider; İngilizce ağırlıklı kötü bir tokenizer ise Türkçe belgelerde context window'unuzu 2–3 kat küçültüp inference maliyetinizi gereksiz yere şişirir."
  },
  sections: [
    {
      id: "sec-1",
      title: "1. Garbage In, Garbage Out: Why Data Matters Even More Than Architecture",
      paragraphs: [
        "Bir aşçının bıçak seti (SLM architecture) dünyanın en iyisi olabilir; ama tezgaha bozuk, yıkanmamış ve yarısı çürük malzemeler koyarsanız iyi bir yemek çıkmaz. <strong>SmolLM2</strong>, <strong>Phi</strong> ve <strong>Qwen3</strong> serilerinin yakın dönemdeki en önemli dersi şudur: Küçük modellerin kapasitesi sınırlıdır; dolayısıyla ham internet çöplüğünü değil, <strong>filtrelenmiş, deduplicate edilmiş ve bilgi yoğunluğu yüksek</strong> metinleri görmeleri gerekir.",
        "Devasa 100B+ LLM'ler gürültülü verinin içindeki örüntüleri ham güçle öğütüp ayıklayabilir. Oysa 135M–1.7B parametreli bir enterprise SLM'de her parametre kıymetlidir. Eğitim setinizde bozuk HTML menüleri, yinelenen e-posta imzaları veya birbirinin neredeyse aynı 500 şablon bilet varsa, modelin değerli kapasitesi şirket bilgisini değil bu gürültüyü ezberlemeye harcanır."
      ],
      callout: {
        type: "intuition",
        title: "Core SLM Data Principle: Data Quality > Raw Volume",
        text: "100 milyon token'lık tertemiz, deduplicate edilmiş ve iyi yapılandırılmış Türkçe teknik/kurumsal metin; 1 milyar token'lık ham, duplicate dolu log dosyasından neredeyse her zaman daha zeki bir SLM çıkarır."
      },
      interactiveWidgetId: null
    },
    {
      id: "sec-2",
      title: "2. Five-Stage Data Curation Pipeline (Extraction → PII Redaction → MinHash LSH)",
      paragraphs: [
        "Gerçek bir enterprise SLM veri hattı ham dosyaları doğrudan eğitime sokmaz; veriyi beş temizlik istasyonundan geçirir. Bu adımların hiçbiri karmaşık matematik gerektirmez — tamamen sağlam mühendislik kuralları ve hazır Python kütüphanelerinden oluşur."
      ],
      bullets: [
        {
          label: "1. Text Extraction:",
          text: "Web sayfalarından reklam, menü ve altbilgileri atıp yalnızca ana içeriği çekmek için <code>trafilatura</code>; kurumsal PDF'lerden tablo, heading ve sütun düzenini bozmadan temiz Markdown çıkarmak için <code>PyMuPDF</code> (<code>pymupdf4llm</code>) veya <code>Docling</code> kullanılır."
        },
        {
          label: "2. Language & Quality Filtering:",
          text: "Çok kısa satırlar, bozuk karakter kodlamaları (Ã§, Ä± gibi), aşırı sembol/URL içeren metinler ve hedef dil dışındaki sayfalar elenir. Büyük ölçekte <code>fasttext</code> dil dedektörü ve FineWeb-Edu tarzı kalite puanlayıcıları devreye girer."
        },
        {
          label: "3. PII Masking / Redaction (Privacy & KVKK Guard):",
          text: "Eğitim verisine karışan bir TC Kimlik No, IBAN, telefon veya e-posta adresi model tarafından ezberlenip başka bir kullanıcıya yanıt olarak çıkabilir! Regex kuralları ve <code>Microsoft Presidio</code> ile hassas veriler <code><TCKN></code>, <code><IBAN></code>, <code><EMAIL></code>, <code><TEL></code> etiketlerine dönüştürülür."
        },
        {
          label: "4. Exact Deduplication:",
          text: "Her belgenin metnine hızlı bir <code>SHA-256</code> hash'i çıkarılır. Birebir aynı olan metinler (ör. her destek yanıtının altındaki standart yasal uyarılar) saniyeler içinde elenir."
        },
        {
          label: "5. Near-Duplicate / Fuzzy Deduplication (MinHash LSH):",
          text: "Ya iki belgede sadece tarih ve müşteri adı değişmişse? SHA-256 bunu kaçırır! <strong>MinHash LSH</strong>, her metnin kelime gruplarından kompakt bir <em>dijital parmak izi</em> çıkarır ve benzer parmak izlerini aynı hash bucket'larına düşürerek milyonlarca belge içindeki %80+ benzer near-duplicate metinleri anında yakalar. Orta ölçekte <code>datasketch</code>, terabayt ölçeğinde Hugging Face <code>datatrove</code> kullanılır."
        }
      ],
      codeSnippet: {
        title: "Turkish PII Masking / Redaction (KVKK) — Regex Order Matters!",
        language: "python",
        code: "import re\n\nPII_RULES = [\n    (\"IBAN\",  re.compile(r\"\\bTR\\d{2}(?:\\s?\\d{4}){5}\\s?\\d{2}\\b\", re.IGNORECASE)),\n    (\"EMAIL\", re.compile(r\"\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}\\b\")),\n    (\"TEL\",   re.compile(r\"(?:\\+90|0)\\s?\\(?5\\d{2}\\)?[\\s.-]?\\d{3}[\\s.-]?\\d{2}[\\s.-]?\\d{2}\\b\")),\n    (\"TCKN\",  re.compile(r\"\\b[1-9]\\d{10}\\b\")),  # IBAN ve TEL'den SONRA çalışmalı!\n]\n\ndef mask_turkish_pii(text: str) -> str:\n    for label, pattern in PII_RULES:\n        text = pattern.sub(f\"<{label}>\", text)\n    return text"
      },
      callout: {
        type: "warning",
        title: "Practical Engineering Pitfall: Regex Order Matters!",
        text: "<code>TCKN</code> (11 haneli sayı) kuralını <code>IBAN</code> ve <code>TEL</code> kurallarından ÖNCE çalıştırırsanız, boşluksuz bir telefon numarasının veya IBAN'ın ortasındaki 11 rakam yanlışlıkla <code><TCKN></code> diye redact edilir. Önce en uzun ve en özgül kalıpları (IBAN → E-posta → Telefon → TCKN) çalıştırın."
      },
      visualId: "vis-ch02-curation-funnel",
      interactiveWidgetId: null
    },
    {
      id: "sec-3",
      title: "3. Verified Open Datasets & Plugging In Your Own Documents",
      paragraphs: [
        "Kurumsal bir SLM eğitirken çoğu zaman yalnızca şirket belgelerini kullanmak yetmez; modelin akıcı Türkçe dilbilgisini ve genel reasoning becerisini koruması için açık ve kaliteli bir temel corpus ile şirket belgelerini harmanlamak gerekir. Aşağıdaki tabloda Hugging Face üzerinde doğrulanmış, ücretsiz ve <code>streaming=True</code> ile diskinizi doldurmadan anında akıtılabilen temel open dataset'leri görüyorsunuz.",
        "Kendi şirket PDF, DOCX veya destek kayıtlarınızı eklemek ise şaşırtıcı derecede kolaydır: Belgelerinizi <code>pymupdf4llm</code> ile düz metne çevirin, yukarıdaki PII redaction + MinHash deduplication hattından geçirin ve her satırında <code>{\"text\": \"...\"}</code> olan bir <code>.jsonl</code> dosyasına kaydedin. Ardından Hugging Face <code>interleave_datasets</code> ile açık Türkçe corpus ile istediğiniz oranda (ör. %70 şirket verisi + %30 genel Türkçe) karıştırabilirsiniz."
      ],
      comparisonTable: {
        headers: ["Hugging Face Dataset", "Language / Subset", "Content Profile", "Role in This Course"],
        rows: [
          ["wikimedia/wikipedia", "Türkçe (20231101.tr)", "Temiz ansiklopedik Türkçe makaleler", "Hızlı Colab akışı & Türkçe BPE tokenizer (Chapter 02)"],
          ["HuggingFaceFW/fineweb-2", "Türkçe (tur_Latn)", "Filtrelenmiş dev modern Türkçe web", "Türkçe tokenizer & CPT ölçekleme (Chapter 02–03)"],
          ["crudfab/fineweb-edu-tr", "Türkçe", "Eğitsel değeri yüksek Türkçe web", "Kalite odaklı Türkçe pretraining / CPT"],
          ["roneneldan/TinyStories", "İngilizce", "Kısa, tutarlı ve kolay öğrenilen hikayeler", "10 dakikada from-scratch 125M pretraining testi (Chapter 03)"],
          ["HuggingFaceFW/fineweb-edu", "İngilizce", "Eğitsel filtreli modern web corpus'u", "Genel bilgi / çift dilli pretraining harmanı"]
        ]
      },
      callout: {
        type: "tooling",
        title: "The Streaming Advantage: Reading 50 GB Without Filling Disk",
        text: "<code>load_dataset(..., streaming=True)</code> parametresi, dev dataset'leri Google Colab diskinize indirmeden tıpkı video akışı (YouTube/Netflix) gibi satır satır okur. Sadece ihtiyacınız olan 3.000 veya 50.000 belgeyi saniyeler içinde çekip durabilirsiniz."
      },
      interactiveWidgetId: null
    },
    {
      id: "sec-4",
      title: "4. How Byte-Level BPE Tokenizers Work (Step-by-Step, Zero Formulas)",
      paragraphs: [
        "Dil modelleri harfleri veya kelimeleri doğrudan okuyamaz; yalnızca tamsayı listelerini (ör. <code>[412, 8821, 19]</code>) işler. Metni bu sayılara çeviren tercümana <strong>Tokenizer</strong> denir. Günümüzde hemen tüm modern SLM'ler (<code>Qwen3</code>, <code>SmolLM2</code>, <code>Llama 3</code>, <code>GPT-4</code>) <strong>Byte-Level BPE (Byte-Pair Encoding)</strong> ailesini kullanır.",
        "BPE'nin çalışma mantığı şaşırtıcı derecede sadedir: <strong>'Corpus içinde en sık yan yana gelen iki parçayı bul, tek bir yeni kutu (token) yap ve hedef vocab size değerine ulaşana kadar tekrarla!'</strong> Örneğin Türkçe metinlerde <code>geliyor</code>, <code>gidiyor</code>, <code>biliyor</code> kelimeleri sık geçiyorsa algoritma önce <code>y</code>+<code>o</code> → <code>yo</code>, sonra <code>yo</code>+<code>r</code> → <code>yor</code>, ardından <code>i</code>+<code>yor</code> → <code>iyor</code> ekini tek bir token olarak öğrenir!",
        "Peki başındaki <strong>Byte-Level</strong> ifadesi neden hayati? Klasik word-level vocabulary'ler görmediği bir yazım hatasında veya nadir Türkçe karakterde <code><UNK></code> (bilinmeyen) hatası verip bilgiyi yitirirdi. Byte-Level BPE ise en altta 256 adet temel UTF-8 byte'ını her zaman vocabulary'de tutar; bu sayede Türkçe karakterler (<code>ğ, ş, ı, İ, ö, ü, ç</code>), teknik kodlar, para birimleri ve emojiler <strong>%100 lossless</strong> biçimde temsil edilir."
      ],
      bullets: [
        {
          label: "Special Tokens:",
          text: "Metnin başını/sonunu ve ileride Chapter 04'te sohbet rollerini ayırmak için <code><|bos|></code>, <code><|eos|></code>, <code><|pad|></code>, <code><|im_start|></code>, <code><|im_end|></code> gibi ayrılmış kontrol kimlikleri ekleriz."
        },
        {
          label: "Optimal Vocab Size Balance:",
          text: "Vocab size çok küçükse (ör. 4.000) kelimeler paramparça olur; çok büyükse (ör. 200.000) Chapter 01'de gördüğümüz gibi 125M'lik küçük bir modelin parametrelerinin yarısını yutar. 125M–300M özel SLM için <strong>16K–32K</strong>, genel çok dilli 0.6B–3B modeller için <strong>64K–152K</strong> idealdir."
        }
      ],
      visualId: "vis-ch02-bpe-merges",
      interactiveWidgetId: null
    },
    {
      id: "sec-5",
      title: "5. The Turkish Fertility Trap & Real Cost Impact",
      paragraphs: [
        "Bir tokenizer'ın belirli bir dilde ne kadar verimli olduğunu tek bir pratik metrikle ölçeriz: <strong>Fertility = Toplam Token Sayısı ÷ Toplam Kelime Sayısı</strong>. İngilizce ağırlıklı bir tokenizer İngilizce metinlerde ~<code>1.2 – 1.3</code> fertility verir; yani neredeyse her kelime tek bir token olarak işlenir.",
        "Ancak Türkçe sondan eklemeli (agglutinative) bir dildir: <code>\"faturalandırılmamış\"</code> veya <code>\"kişiselleştirilebiliyor\"</code> gibi tek bir kelime, İngilizce verilerle eğitilmiş eski bir tokenizer'da (ör. klasik GPT-2) <strong>6 ila 10 parçaya</strong> bölünebilir! Fertility bir anda <code>3.2 – 4.5</code> bandına fırlar.",
        "Bu sadece estetik bir fark değildir; doğrudan kurumsal bütçenizi ve hızınızı vurur. Fertility <code>1.3</code> yerine <code>3.9</code> olduğunda, aynı Türkçe sözleşme <strong>3 kat daha fazla token</strong> tüketir: 4096 token'lık context window'unuz etkin olarak ~1350 token gibi daralır, KV Cache belleği 3 kat hızlı dolar ve model aynı Türkçe cevabı decode etmek için <strong>3 kat daha uzun süre</strong> çalışır! Aşağıdaki canlı simülatörde Türkçe ve İngilizce cümleler yazıp farkı anında gözlemleyin."
      ],
      callout: {
        type: "tip",
        title: "Practical Tokenizer Selection Rule",
        text: "Sıfırdan kendi kurumsal Türkçe SLM'nizi eğitiyorsanız (Chapter 03) mutlaka kendi Türkçe/çift dilli BPE tokenizer'ınızı (<code>slm_bpe_tokenizer.json</code>) eğitin. Mevcut bir open-weight modelden devam ediyorsanız, Türkçe fertility'si klasik İngilizce modellere kıyasla çok daha iyi olan <code>Qwen3</code> ailesi gibi güçlü çok dilli tokenizer'a sahip modelleri seçin."
      },
      interactiveWidgetId: "widget-bpe-playground"
    }
  ],
  colabLab: {
    title: "Colab Lab 02: Turkish Data Curation, PII Redaction, MinHash Deduplication & BPE Tokenizer",
    summary: "Hugging Face'ten gerçek Türkçe Vikipedi akışı çekin, örnek şirket belgelerini ekleyin; KVKK PII Masking / Redaction ve MinHash LSH Deduplication uygulayın; kendi Türkçe dostu Byte-Level BPE tokenizer'ınızı (slm_bpe_tokenizer.json) eğitip GPT-2 ve Qwen3-0.6B ile fertility yarışına sokun!",
    notebookFile: "notebooks/02_data_curation_bpe_tokenizer.ipynb",
    gpuRecommendation: "CPU or Free Google Colab T4 — ~3 min (no GPU required)",
    estimatedCost: "$0 (Colab Free)",
    datasetsUsed: [
      {
        name: "wikimedia/wikipedia (20231101.tr)",
        url: "https://huggingface.co/datasets/wikimedia/wikipedia",
        role: "Streaming ile anlık temiz Türkçe corpus akışı"
      },
      {
        name: "HuggingFaceFW/fineweb-2 (tur_Latn)",
        url: "https://huggingface.co/datasets/HuggingFaceFW/fineweb-2",
        role: "Tek satırla değiştirilebilen alternatif büyük Türkçe web akışı"
      },
      {
        name: "roneneldan/TinyStories",
        url: "https://huggingface.co/datasets/roneneldan/TinyStories",
        role: "Çift dilli veya hızlı İngilizce deney alternatifi"
      },
      {
        name: "Qwen/Qwen3-0.6B",
        url: "https://huggingface.co/Qwen/Qwen3-0.6B",
        role: "Türkçe fertility kıyaslama referans tokenizer'ı"
      }
    ],
    setupSteps: [
      "Yukarıdaki '⬇ Hazır .ipynb Dosyasını İndir' butonuyla 02_data_curation_bpe_tokenizer.ipynb dosyasını indirin veya Google Colab'de yeni bir defter açın.",
      "Bu lab CPU üzerinde bile 2–3 dakikada çalışır; isterseniz T4 GPU da seçebilirsiniz.",
      "Hücreleri sırayla çalıştırın; oluşturulan clean_turkish_corpus.jsonl ve slm_bpe_tokenizer.json dosyalarını Chapter 03 için hazır hale getirin."
    ],
    cells: [
      {
        id: "cell-1",
        title: "Step 1: Install Data Curation & Tokenizer Libraries",
        explanation: "Hugging Face datasets, tokenizers, transformers ve fuzzy deduplication için datasketch paketlerini kurar.",
        code: "!pip install -q datasets tokenizers \"transformers>=4.51.0\" datasketch\n\nimport hashlib\nimport json\nimport re\nfrom itertools import islice\n\nimport datasets\nimport tokenizers\nprint(f\"datasets: {datasets.__version__} | tokenizers: {tokenizers.__version__}\")"
      },
      {
        id: "cell-2",
        title: "Step 2: Stream Real Turkish Data (streaming=True) + Plug In Company Docs",
        explanation: "Diski doldurmadan wikimedia/wikipedia (20231101.tr) üzerinden 2.000 Türkçe makale akıtır (tek satırla HuggingFaceFW/fineweb-2 tur_Latn veya TinyStories seçilebilir) ve PII/deduplication testini canlı görmek için örnek kurumsal belgeleri havuza ekler.",
        code: "from datasets import load_dataset\n\n# 1) Doğrulanmış açık Türkçe dataset'i streaming ile çek (disk maliyeti = 0)\n# Alternatif 1: load_dataset(\"HuggingFaceFW/fineweb-2\", \"tur_Latn\", split=\"train\", streaming=True)\n# Alternatif 2: load_dataset(\"roneneldan/TinyStories\", split=\"train\", streaming=True)\nwiki_stream = load_dataset(\"wikimedia/wikipedia\", \"20231101.tr\", split=\"train\", streaming=True)\n\nNUM_STREAM_DOCS = 2000\nraw_docs = []\nfor row in islice(wiki_stream, NUM_STREAM_DOCS):\n    text = row.get(\"text\", \"\").strip()\n    if len(text) >= 120:\n        raw_docs.append(text)\n\n# 2) Kendi şirket belgelerimiz (PDF/CSV'den çıkarılmış gibi düşünün!)\n# İçinde bilerek sahte PII, 1 exact duplicate ve 1 near-duplicate (sadece tarih/ad değişik şablon yanıt) koyduk:\nboilerplate = \" İşleminiz kurumsal muhasebe birimimiz tarafından onaylanmış olup en geç üç iş günü içerisinde hesabınıza yansıtılacaktır. İade sürecinizle ilgili tüm güncellemeler kayıtlı kanallarınız üzerinden düzenli olarak paylaşılacak ve herhangi bir sorunuz olursa müşteri destek merkezimizle iletişime geçebilirsiniz.\"\ncompany_docs = [\n    \"Müşteri Talep #1041: Sayın Ahmet Yılmaz (TC: 12345678901), faturalandırılmamış dönem bakiyeniz için iade talebiniz TR33 0006 1005 1978 6457 8413 26 numaralı IBAN hesabına aktarılacaktır. İletişim: ahmet.yilmaz@ornekfirma.com.tr veya 0532 555 12 34.\" + boilerplate,\n    \"Müşteri Talep #1041: Sayın Ahmet Yılmaz (TC: 12345678901), faturalandırılmamış dönem bakiyeniz için iade talebiniz TR33 0006 1005 1978 6457 8413 26 numaralı IBAN hesabına aktarılacaktır. İletişim: ahmet.yilmaz@ornekfirma.com.tr veya 0532 555 12 34.\" + boilerplate,  # Exact duplicate!\n    \"Müşteri Talep #1042: Sayın Mehmet Demir (TC: 98765432109), faturalandırılmamış dönem bakiyeniz için iade talebiniz TR11 0006 1005 1978 6457 8413 99 numaralı IBAN hesabına aktarılacaktır. İletişim: mehmet.demir@ornekfirma.com.tr veya +90 533 444 98 76.\" + boilerplate,  # Near-duplicate!\n    \"Kurumsal KVKK Politikası: Şirket içi Small Language Model'ler (SLM) eğitilmeden önce tüm destek kayıtlarındaki kişisel veriler otomatik olarak redact edilmeli ve denetim kaydına işlenmelidir.\",\n    \"Çok kısa çöp satır\",\n]\n\nraw_docs = company_docs + raw_docs\nprint(f\"Toplam ham belge sayısı: {len(raw_docs)} (Şirket örneği: {len(company_docs)}, Açık Türkçe: {len(raw_docs) - len(company_docs)})\")"
      },
      {
        id: "cell-3",
        title: "Step 3: Cleaning, Turkish PII Redaction (KVKK) & MinHash LSH Deduplication",
        explanation: "Metinleri normalize eder, kısa gürültülü satırları eler, Türkçe PII redaction (IBAN, e-posta, telefon, TCKN) uygular, ardından exact SHA-256 ve MinHash LSH ile exact/near-duplicate metinleri temizleyip clean_turkish_corpus.jsonl dosyasını oluşturur.",
        code: "from datasketch import MinHash, MinHashLSH\n\nPII_RULES = [\n    (\"IBAN\",  re.compile(r\"\\bTR\\d{2}(?:\\s?\\d{4}){5}\\s?\\d{2}\\b\", re.IGNORECASE)),\n    (\"EMAIL\", re.compile(r\"\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}\\b\")),\n    (\"TEL\",   re.compile(r\"(?:\\+90|0)\\s?\\(?5\\d{2}\\)?[\\s.-]?\\d{3}[\\s.-]?\\d{2}[\\s.-]?\\d{2}\\b\")),\n    (\"TCKN\",  re.compile(r\"\\b[1-9]\\d{10}\\b\")),\n]\n\ndef clean_and_mask_pii(text: str) -> str:\n    text = re.sub(r\"\\s+\", \" \", text).strip()\n    for label, pattern in PII_RULES:\n        text = pattern.sub(f\"<{label}>\", text)\n    return text\n\ndef compute_minhash(text: str, num_perm: int = 64) -> MinHash:\n    mh = MinHash(num_perm=num_perm)\n    words = text.lower().split()\n    shingles = [\" \".join(words[i:i+3]) for i in range(max(1, len(words) - 2))]\n    for s in shingles:\n        mh.update(s.encode(\"utf-8\"))\n    return mh\n\n# Önce/Sonra PII Redaction örneğini canlı görelim\nprint(\"--- PII Redaction Öncesi ---\")\nprint(company_docs[0])\nprint(\"--- PII Redaction Sonrası ---\")\nprint(clean_and_mask_pii(company_docs[0]))\n\n# Tam Data Curation pipeline'ı\nseen_hashes = set()\nlsh = MinHashLSH(threshold=0.55, num_perm=64)\nclean_docs = []\nstats = {\"short_dropped\": 0, \"exact_dups\": 0, \"fuzzy_dups\": 0}\n\nfor idx, raw in enumerate(raw_docs):\n    cleaned = clean_and_mask_pii(raw)\n    if len(cleaned) < 80:\n        stats[\"short_dropped\"] += 1\n        continue\n\n    h = hashlib.sha256(cleaned.encode(\"utf-8\")).hexdigest()\n    if h in seen_hashes:\n        stats[\"exact_dups\"] += 1\n        continue\n    seen_hashes.add(h)\n\n    mh = compute_minhash(cleaned)\n    if lsh.query(mh):\n        stats[\"fuzzy_dups\"] += 1\n        continue\n    lsh.insert(f\"doc_{idx}\", mh)\n    clean_docs.append(cleaned)\n\nCORPUS_PATH = \"clean_turkish_corpus.jsonl\"\nwith open(CORPUS_PATH, \"w\", encoding=\"utf-8\") as f:\n    for doc in clean_docs:\n        f.write(json.dumps({\"text\": doc}, ensure_ascii=False) + \"\\n\")\n\nprint(\"\\n--- Data Curation Raporu ---\")\nprint(f\"Ham: {len(raw_docs)} -> Temiz: {len(clean_docs)} | Kısa Elenen: {stats['short_dropped']} | Exact Dup: {stats['exact_dups']} | MinHash Near-Dup: {stats['fuzzy_dups']}\")\nprint(f\"Temiz corpus kaydedildi: {CORPUS_PATH}\")"
      },
      {
        id: "cell-4",
        title: "Step 4: Train a Custom Turkish-Friendly Byte-Level BPE Tokenizer (slm_bpe_tokenizer.json)",
        explanation: "Hugging Face tokenizers kütüphanesiyle 16.000 vocab size'lı, tüm 256 UTF-8 byte'ını garanti eden ve chat special token'larını içeren Byte-Level BPE tokenizer eğitir, kaydeder ve Türkçe lossless round-trip testi yapar.",
        code: "from tokenizers import Tokenizer, models, pre_tokenizers, decoders, trainers, processors\nfrom transformers import PreTrainedTokenizerFast\n\nVOCAB_SIZE = 16000\nSPECIAL_TOKENS = [\"<|pad|>\", \"<|bos|>\", \"<|eos|>\", \"<|im_start|>\", \"<|im_end|>\"]\n\nbpe_tok = Tokenizer(models.BPE())\nbpe_tok.pre_tokenizer = pre_tokenizers.ByteLevel(add_prefix_space=False)\nbpe_tok.decoder = decoders.ByteLevel()\nbpe_tok.post_processor = processors.ByteLevel(trim_offsets=False)\n\ntrainer = trainers.BpeTrainer(\n    vocab_size=VOCAB_SIZE,\n    min_frequency=2,\n    special_tokens=SPECIAL_TOKENS,\n    initial_alphabet=pre_tokenizers.ByteLevel.alphabet(),  # Sıfır <UNK> garantisi!\n)\n\ndef corpus_iterator(path: str):\n    with open(path, \"r\", encoding=\"utf-8\") as f:\n        for line in f:\n            yield json.loads(line)[\"text\"]\n\nbpe_tok.train_from_iterator(corpus_iterator(CORPUS_PATH), trainer=trainer)\nTOKENIZER_JSON = \"slm_bpe_tokenizer.json\"\nbpe_tok.save(TOKENIZER_JSON)\n\n# Chapter 03'te Hugging Face Trainer ile doğrudan kullanabilmek için HF wrapper'ı (PreTrainedTokenizerFast) ile de kaydedelim:\nhf_custom_tok = PreTrainedTokenizerFast(\n    tokenizer_file=TOKENIZER_JSON,\n    bos_token=\"<|bos|>\",\n    eos_token=\"<|eos|>\",\n    pad_token=\"<|pad|>\",\n)\nhf_custom_tok.model_input_names = [\"input_ids\", \"attention_mask\"]\nhf_custom_tok.save_pretrained(\"slm_bpe_hf_tokenizer\")\n\n# Lossless Türkçe round-trip doğrulaması\ntest_tr = \"Çağdaş şirket sözleşmelerimizdeki faturalandırılmamış ağırlıklı ücretler: 1.250,50 ₺ (İSTANBUL).\"\nids = hf_custom_tok.encode(test_tr, add_special_tokens=False)\nreconstructed = hf_custom_tok.decode(ids)\nprint(f\"Eğitilen vocab size: {len(hf_custom_tok)} | Kaydedilen dosya: {TOKENIZER_JSON}\")\nprint(f\"Orijinal  : {test_tr}\")\nprint(f\"Geri Çözüm: {reconstructed}\")\nassert reconstructed == test_tr, \"HATA: Round-trip lossless değil!\"\nprint(\"BAŞARILI: Tüm Türkçe karakterler ve semboller %100 lossless kodlandı!\")"
      },
      {
        id: "cell-5",
        title: "Step 5: Turkish Fertility Benchmark — GPT-2 vs. Qwen3-0.6B vs. Our Custom BPE",
        explanation: "Klasik İngilizce ağırlıklı GPT-2, modern çok dilli Qwen3-0.6B ve az önce eğittiğimiz 16K Türkçe BPE tokenizer'ı kurumsal Türkçe cümlelerde yarıştırır; kelime başına token (fertility) ve 4096-token context window kapasitesindeki farkı ölçer.",
        code: "from transformers import AutoTokenizer\n\ntok_gpt2 = AutoTokenizer.from_pretrained(\"gpt2\")\ntok_qwen3 = AutoTokenizer.from_pretrained(\"Qwen/Qwen3-0.6B\")\ntok_custom = PreTrainedTokenizerFast.from_pretrained(\"slm_bpe_hf_tokenizer\")\n\ntr_enterprise_samples = [\n    \"Kurumsal kaynak planlama sistemimizdeki faturalandırılmamış siparişlerin aylık mutabakatı tamamlandı.\",\n    \"Müşteri temsilcilerimizin yanıt sürelerini kısaltmak için şirket içi SLM geliştiriyoruz.\",\n    \"Sözleşmelerimizdeki gizlilik hükümleri gereği kişisel verilerin yurt dışına aktarılması yasaktır.\",\n    \"Otomatikleştirilmiş eval araçlarıyla hallucination oranlarını ölçülebilir biçimde düşürdük.\",\n    \"Kullanıcılarımızın kişiselleştirilebiliyor dedikleri arayüz ayarları bulut yerine yerel cihazda saklanır.\",\n]\nen_control = \"Enterprise small language models reduce inference latency while keeping sensitive customer documents completely private.\"\n\n# Not: Qwen3'te tok.vocab_size temel sözlüğü (151.643) gösterir; model config.vocab_size GPU hizalaması için 151.936'ya pad edilir.\ndef benchmark_tokenizer(name, tok, texts):\n    total_words = sum(len(t.split()) for t in texts)\n    total_tokens = sum(len(tok.encode(t, add_special_tokens=False)) for t in texts)\n    fertility = total_tokens / total_words\n    ctx_words_4k = int(4096 / fertility)\n    return name, tok.vocab_size, total_words, total_tokens, fertility, ctx_words_4k\n\nprint(\"=== TÜRKÇE KURUMSAL METİN FERTILITY YARIŞI ===\")\nprint(f\"{'Tokenizer':26s} | {'Vocab':>7s} | {'Kelime':>6s} | {'Token':>6s} | {'Fertility':>9s} | {'4096 Tok. Kapasite':>18s}\")\nprint(\"-\" * 88)\nfor label, tok in [(\"GPT-2 (İngilizce Odaklı)\", tok_gpt2), (\"Qwen3-0.6B (Çok Dilli)\", tok_qwen3), (\"Özel BPE'miz (Türkçe 16K)\", tok_custom)]:\n    n, vs, w, tk, fert, cap = benchmark_tokenizer(label, tok, tr_enterprise_samples)\n    print(f\"{n:26s} | {vs:7d} | {w:6d} | {tk:6d} | {fert:9.2f} | ~{cap:4d} Türkçe kelime\")\n\nprint(\"\\n=== ZORLU EKLEMELİ KELİME PARÇALAMA ÖRNEĞİ ===\")\nword = \"faturalandırılmamış\"\nfor label, tok in [(\"GPT-2\", tok_gpt2), (\"Qwen3-0.6B\", tok_qwen3), (\"Özel BPE'miz\", tok_custom)]:\n    ids = tok.encode(word, add_special_tokens=False)\n    pieces = [tok.decode([i]) for i in ids]\n    print(f\"  {label:14s} ({len(ids)} token): {pieces}\")\n\nprint(\"\\n=== İNGİLİZCE KONTROL CÜMLESİ (Fertility) ===\")\nfor label, tok in [(\"GPT-2\", tok_gpt2), (\"Qwen3-0.6B\", tok_qwen3), (\"Özel BPE'miz\", tok_custom)]:\n    _, _, _, _, fert, _ = benchmark_tokenizer(label, tok, [en_control])\n    print(f\"  {label:14s}: {fert:.2f} token/kelime\")"
      }
    ],
    checklist: [
      { id: "lab-1", text: "Türkçe Vikipedi streaming akışını çekip örnek şirket belgeleriyle birleştirdim" },
      { id: "lab-2", text: "PII masking/redaction (TCKN/IBAN/e-posta/telefon) ile exact + MinHash deduplication adımının çalıştığını doğruladım" },
      { id: "lab-3", text: "slm_bpe_tokenizer.json dosyasını eğitip %100 lossless Türkçe round-trip testinden geçirdim" },
      { id: "lab-4", text: "GPT-2, Qwen3-0.6B ve özel BPE tokenizer'ımın Türkçe fertility farkını ölçtüm" }
    ]
  },
  exercises: [
    {
      id: "ex-1",
      type: "mcq",
      difficulty: "Core",
      question: "Bir tokenizer'ın İngilizce metinlerde fertility değeri 1.25 iken Türkçe kurumsal belgelerde 3.75 çıkıyorsa, bu durum production'da hangi somut soruna yol açar?",
      hint: "Fertility = kelime başına üretilen ortalama token sayısıdır. 4096 token sınırını ve inference hızını düşünün.",
      options: [
        "Modelin parametre sayısı kendiliğinden 3 kat artar",
        "Türkçe belgeler yaklaşık 3 kat daha fazla token harcar; context window etkin olarak 3 kat daralır ve text generation / decoding belirgin biçimde yavaşlar",
        "Model Türkçe metinlerde hiçbir şekilde çıktı üretemez ve hata verir",
        "GPU'daki BF16 desteği otomatik olarak devre dışı kalır"
      ],
      correctIndex: 1,
      explanation: "Yüksek fertility, aynı Türkçe cümlenin çok daha fazla token'a bölünmesi demektir. Bu da hem 4K/8K context window'unuza 3 kat daha az Türkçe metin sığmasına hem de modelin her ekstra token için tüm katmanlardan tekrar geçmesi nedeniyle 2–3× daha yavaş ve maliyetli çalışmasına neden olur."
    },
    {
      id: "ex-2",
      type: "mcq",
      difficulty: "Scenario",
      question: "Müşteri hizmetleri kayıtlarınızda aynı iade bilgilendirme metninin yalnızca tarih, sipariş numarası ve müşteri adı değişerek 4.000 kez tekrarlandığını fark ettiniz. Bunu en verimli hangi teknikle yakalarsınız?",
      hint: "Metinler birebir aynı değil, yaklaşık %85–90 benzerdir.",
      options: [
        "Yalnızca Exact SHA-256 hash kontrolü ile",
        "MinHash LSH (near-duplicate / fuzzy deduplication) algoritmasıyla (datasketch / datatrove)",
        "Tokenizer vocab size değerini 16.000'den 128.000'e çıkararak",
        "PyMuPDF yerine trafilatura kullanarak"
      ],
      correctIndex: 1,
      explanation: "SHA-256 hash'i tek bir karakter değiştiğinde tamamen farklı bir hash çıkarır, bu yüzden şablon tabanlı near-duplicate belgeleri kaçırır. MinHash LSH ise metinlerin kelime gruplarından (shingle) parmak izi çıkararak küçük değişiklikler içeren binlerce near-duplicate örneği hızla ayıklar."
    },
    {
      id: "ex-3",
      type: "mcq",
      difficulty: "Debugging",
      question: "Şirket destek kayıtlarıyla eğittiğiniz bir SLM'yi test ederken modelin yanıt içinde başka bir müşteriye ait gerçek telefon numarası ve IBAN döndürdüğünü gördünüz. Data curation pipeline'ında hangi adım eksik bırakılmıştır?",
      hint: "KVKK sigortası olarak adlandırdığımız adımı hatırlayın.",
      options: [
        "RoPE açı frekanslarını artırmak",
        "Byte-Level BPE yerine word-level tokenizer seçmek",
        "Eğitim öncesi PII masking/redaction — TCKN, IBAN, telefon ve e-postaların güvenli maske etiketlerine (<IBAN>/<TEL>/<TCKN>) dönüştürülmesi",
        "streaming=True parametresini False yapmak"
      ],
      correctIndex: 2,
      explanation: "Dil modelleri eğitim verisinde geçen benzersiz sayı dizilerini (IBAN, telefon, TCKN) ezberleyebilir. Hassas kişisel veriler daha eğitim başlamadan PII masking/redaction istasyonunda temizlenmelidir."
    },
    {
      id: "ex-4",
      type: "mcq",
      difficulty: "Core",
      question: "Byte-Level BPE tokenizer eğitirken başlangıç alfabesine tüm 256 UTF-8 byte'ını (initial_alphabet) dahil etmenin pratik faydası nedir?",
      hint: "Eski word-level vocabulary'lerdeki <UNK> (bilinmeyen token) sorununu düşünün.",
      options: [
        "Vocab size değerini otomatik olarak 256 ile sınırlar ve merge sayısını sabitler",
        "Türkçe karakterler, nadir teknik semboller, kod blokları ve yeni türetilmiş kelimeler dahil her türlü metnin <UNK> olmadan %100 lossless şekilde kodlanmasını garanti eder",
        "Türkçe eklemeli kelimelerin tamamını otomatik olarak tek token'a indirip fertility'yi 1.0'a sabitler",
        "BPE birleştirme (merge) eğitimini tamamen ortadan kaldırarak token ID'lerini yalnızca ASCII tablosundan okur"
      ],
      correctIndex: 1,
      explanation: "Temel 256 byte vocabulary'de her zaman bulunduğu için algoritma eğitimde hiç görmediği bir kelime, emoji veya Türkçe ekle karşılaşsa bile onu alt byte'larına ayırarak <UNK> hatası vermeden lossless şekilde kodlar ve geri çözer."
    }
  ],
  keyTakeaways: [
    "SLM eğitiminde temiz, deduplicate edilmiş ve yüksek bilgi yoğunluklu veri, architecture tweaking'den bile daha büyük kalite sıçraması yaratır.",
    "Production seviyesi bir data curation pipeline'ı 5 istasyondan geçer: Extraction (PyMuPDF/trafilatura) → Kalite/Dil Filtresi → PII masking/redaction (KVKK) → Exact SHA-256 → MinHash LSH fuzzy deduplication.",
    "Byte-Level BPE en sık yan yana gelen parçaları birleştirerek vocabulary kurar ve 256 temel byte sayesinde Türkçe dahil her metni <UNK> olmadan lossless işler.",
    "İngilizce odaklı tokenizer'lar Türkçe'de fertility'yi 2–3× şişirerek context window'u daraltır ve inference hızını düşürür; Türkçe özel BPE (slm_bpe_tokenizer.json) veya güçlü çok dilli tokenizer (Qwen3) şarttır."
  ]
};
