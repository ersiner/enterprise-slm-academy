window.SLM_CHAPTERS = window.SLM_CHAPTERS || {};

window.SLM_CHAPTERS["appA"] = {
  id: "appA",
  kind: "appendix",
  badgeLabel: "APP A",
  code: "A",
  number: 101,
  slug: "essential-python",
  title: "Appendix A: Essential Python for ML & SLM",
  subtitle: "Modern Python idiom'ları, generator streaming, dataclass/JSONL data pipeline, context manager ve NumPy vectorization — SLM kodlarını rahat okuyup yazmak için temel araç kutusu",
  duration: "45 min · CPU Colab Lab",
  difficulty: "Prerequisite · Beginner",
  tags: ["Python", "Comprehensions", "Generators", "JSONL", "NumPy", "Broadcasting"],
  prevChapterId: "ch00",
  nextChapterId: "appB",
  bridgeFromPrev: "Bölüm 00'da enterprise SLM yol haritamızı netleştirdik. İyi haber şu: SLM geliştirmek için yılların Python uzmanı olmanız gerekmiyor. Bu ek bölümde, gerçek PyTorch ve Hugging Face script'lerinin %95'inde tekrar tekrar karşınıza çıkan o en kritik %20'lik Python kalıplarını doğrudan ML örnekleriyle öğreneceksiniz.",
  bridgeToNext: "NumPy array'lerinde vectorization, <code>shape</code> okuma ve broadcasting alışkanlığını oturttunuz. Appendix B'de bu bilgiyi doğrudan GPU dünyasına taşıyacağız: PyTorch <code>Tensor</code>'ları, CUDA/VRAM yönetimi ve <code>autograd</code> mekanizması aslında NumPy'nin GPU hızlandırmalı ve otomatik türev alabilen kardeşi gibi çalışır.",
  objectives: [
    "<code>list</code>/<code>dict</code> comprehension, <code>*args</code>/<code>**kwargs</code> unpacking, <code>zip</code> ve <code>enumerate</code> kalıplarını okuyup Hugging Face config ve dataset dönüşümlerinde akıcı biçimde kullanabileceksiniz.",
    "<code>@dataclass</code>, type hint, <code>pathlib.Path</code> ve JSONL formatıyla SFT/DPO dataset'lerini satır bazında güvenli okuyup bozuk kayıtları ayıklayan bir data pipeline kurabileceksiniz.",
    "<code>yield</code> tabanlı generator ve lazy evaluation yaklaşımıyla 100 GB'lık web corpus'larını 12 GB RAM'li Colab'de OOM yemeden streaming ve batch halinde işleyebileceksiniz.",
    "<code>with ...:</code> (context manager) ve <code>@</code> (decorator) mekanizmalarını sıfırdan yazarak <code>with torch.no_grad():</code> ve <code>with torch.amp.autocast(...):</code> gibi PyTorch yapılarının perde arkasını net biçimde kavrayacaksınız.",
    "Saf Python <code>for</code> döngüsü yerine NumPy vectorization ve broadcasting kullanımının neden yüzlerce kat hız kazandırdığını canlı benchmark ile görüp <code>shape</code> ve <code>dtype</code> okuma refleksi kazanacaksınız."
  ],
  whyItMatters: {
    title: "Why This Matters in Practice",
    body: "Java, TypeScript/JS, C# veya Go geçmişinden gelen — ya da temel Python bilen — pek çok mühendis Hugging Face ve PyTorch script'lerini ilk açtığında gereksiz yere takılır: tek satırlık comprehension'lar, <code>model.generate(**inputs)</code> çağrıları, <code>yield</code> ile akan streaming pipeline'lar ve <code>(B, T, D)</code> shape operasyonları ilk bakışta yabancı görünebilir. Oysa ML ekosistemindeki kodların %90'ı sadece 5 Python kalıbı etrafında döner; bu beşliyi oturttuğunuzda hem kurs lab'larını hem de açık kaynak SLM repolarını kendi ana diliniz gibi okuyup debug edebilirsiniz."
  },
  sections: [
    {
      id: "appa-idioms",
      title: "1. Comprehensions, Unpacking (*args, **kwargs), zip & enumerate",
      paragraphs: [
        "Java, C# veya Go alışkanlığıyla bir listeyi filtreleyip dönüştürmek istediğinizde genellikle önce boş bir liste açar, ardından 5 satırlık bir <code>for</code> döngüsüyle <code>append</code> yaparsınız. Python'da ve özellikle SLM data preprocessing script'lerinde bu iş tek bir <strong>list comprehension</strong> veya <strong>dict comprehension</strong> ile çözülür. Bu kısa yazım sadece estetik değildir; hem niyeti tek bakışta belli eder hem de C seviyesinde optimize edildiği için klasik <code>append</code> döngüsünden daha hızlı çalışır.",
        "Hugging Face dünyasında neredeyse her notebook'ta göreceğiniz ikinci kalıp <strong>unpacking</strong> operatörleridir: <code>*</code> bir listeyi/tuple'ı pozisyonel argümanlara, <code>**</code> ise bir <code>dict</code>'i anahtar-değer (keyword) argümanlarına açar. Bölüm 00'daki <code>inputs = tokenizer(text, return_tensors=\"pt\")</code> çağrısı aslında <code>{\"input_ids\": ..., \"attention_mask\": ...}</code> biçiminde bir <code>dict</code> döner. Bunu <code>model.generate(**inputs, max_new_tokens=64)</code> şeklinde geçirdiğinizde Python <code>dict</code> anahtarlarını otomatik olarak fonksiyon parametrelerine eşler.",
        "Üçüncü günlük refleks ise manuel indeks sayacı tutmamaktır. <code>for i in range(len(prompts)):</code> yazmak yerine satır numarası gerekiyorsa <strong><code>enumerate</code></strong>, iki listeyi (örneğin prompt'lar ile domain etiketlerini veya token ID'ler ile mask'ları) yan yana eşleştirmek gerekiyorsa <strong><code>zip</code></strong> kullanılır."
      ],
      bullets: [
        {
          label: "list comprehension:",
          text: "<code>[p.strip() for p in prompts if len(p.strip()) >= 15]</code> — tek satırda hem temizleme hem filtreleme."
        },
        {
          label: "dict comprehension:",
          text: "<code>{tok: idx for idx, tok in enumerate(vocab)}</code> — tokenizer vocabulary lookup dict'i (<code>stoi</code> / <code>itos</code>) kurmanın standart yolu."
        },
        {
          label: "**kwargs unpacking & config merge:",
          text: "Python 3.9+ ile gelen <code>effective = base_cfg | override_cfg</code> (veya <code>{**base_cfg, **override_cfg}</code>) orijinal training config'ini bozmadan yalnızca değiştirmek istediğiniz alanları ezer."
        },
        {
          label: "zip(..., strict=True):",
          text: "Python 3.10+ ile gelen <code>strict=True</code> parametresi, iki listenin uzunluğu uyuşmadığında sessizce veri kırpmak yerine anında <code>ValueError</code> fırlatarak gizli dataset kaymalarını yakalar."
        }
      ],
      comparisonTable: {
        headers: ["Need", "Verbose Habit (Legacy)", "Modern Python / SLM Pattern"],
        rows: [
          ["Filtrele + dönüştür", "Boş liste aç, <code>for</code> ile gez, <code>append</code> et", "<code>[len(p.split()) for p in prompts if p.strip()]</code>"],
          ["Sıra numarası + eleman", "<code>for i in range(len(xs)): x = xs[i]</code>", "<code>for idx, x in enumerate(xs, start=1):</code>"],
          ["İki listeyi eşleştirme", "<code>for i in range(len(a)): pair(a[i], b[i])</code>", "<code>for prompt, dom in zip(prompts, domains, strict=True):</code>"],
          ["Config override", "<code>cfg = base.copy(); cfg.update(override)</code>", "<code>cfg = base | override</code> veya <code>{**base, **override}</code>"],
          ["Dict'i fonksiyona verme", "<code>fn(input_ids=d['input_ids'], attention_mask=d['attention_mask'])</code>", "<code>fn(**inputs, max_new_tokens=64)</code>"]
        ]
      },
      callout: {
        type: "warning",
        title: "Common Pitfall: Unpacking the Same Key Twice",
        text: "<code>model.generate(**inputs, **gen_cfg, temperature=0.0)</code> yazarken <code>gen_cfg</code> içinde de <code>\"temperature\"</code> varsa Python sessizce ezmez; <code>TypeError: got multiple values for keyword argument 'temperature'</code> hatası verir. Çakışma ihtimali varsa önce <code>merged = gen_cfg | {\"temperature\": 0.0}</code> ile tek bir <code>dict</code>'te birleştirip sonra <code>**merged</code> açın."
      },
      codeSnippet: {
        title: "Hugging Face-Style Unpacking, Config Merge & Comprehensions",
        language: "python",
        code: "vocab = [\"<pad>\", \"<unk>\", \"fatura\", \"iade\", \"onay\"]\nstoi = {tok: idx for idx, tok in enumerate(vocab)}\n\nbase_gen = {\"max_new_tokens\": 128, \"temperature\": 0.7, \"do_sample\": True}\nrag_override = {\"temperature\": 0.0, \"do_sample\": False}\neffective_cfg = base_gen | rag_override  # base_gen korunur\n\ninputs = {\"input_ids\": [[2, 3, 4]], \"attention_mask\": [[1, 1, 1]]}\n# Gerçek Hugging Face çağrısı birebir bu kalıbı kullanır:\n# out = model.generate(**inputs, **effective_cfg)"
      },
      interactiveWidgetId: null
    },
    {
      id: "appa-data-jsonl",
      title: "2. dataclass, pathlib.Path & JSON / JSONL Data Pipelines",
      paragraphs: [
        "Gerçek bir SLM projesinde mühendislik vaktinin büyük bölümü model katmanı yazmakla değil, ham metinleri temizleyip standart SFT veya DPO formatına sokmakla geçer. Ham <code>dict</code> yapılarıyla çalışırken <code>row[\"instructon\"]</code> gibi tek harflik bir yazım hatası eğitim ortasında sürpriz <code>KeyError</code> patlatır. Python standart kütüphanesindeki <strong><code>@dataclass</code></strong> ve <strong>type hint</strong> ikilisi, kayıtlarınız ve training config'leriniz için sıfır harici paketle temiz bir şema, otomatik <code>__init__</code> ve okunabilir <code>__repr__</code> üretir.",
        "Dosya yollarını <code>\"data/\" + split + \"/\" + filename</code> diye string birleştirerek kurmak Linux, macOS, Windows ve Google Colab arasında kolayca kırılır. Modern Python'da dosya ve klasör yönetimi için <strong><code>pathlib.Path</code></strong> standarttır: <code>/</code> operatörüyle yolları temizce birleştirir, <code>mkdir(parents=True, exist_ok=True)</code> ile klasör yoksa güvenle oluşturur.",
        "Peki ML dünyası neden dev tek bir <code>.json</code> dosyası yerine neredeyse her zaman <strong><code>.jsonl</code> (JSON Lines)</strong> formatını seçer? Klasik bir JSON dizisi (<code>[ {...}, {...} ]</code>) baştan sona tek bir ağaçtır; tek bir örneği okumak için bile tüm 20 GB'lık dosyayı RAM'e alıp parse etmeniz gerekir ve ortadaki tek bir eksik virgül tüm dosyayı kullanılamaz hale getirir. <strong>JSONL</strong>'de ise her satır kendi başına eksiksiz bir JSON objesidir: dosyayı satır satır okuyabilir, sonuna tek satır append edebilir ve bozuk satırları <code>try/except</code> ile ayıklayıp kalan milyonlarca kaydı kurtarabilirsiniz."
      ],
      bullets: [
        {
          label: "@dataclass + Type Hint:",
          text: "Hem <code>SFTExample</code> gibi dataset kayıtları hem de Bölüm 01 ve 03'teki <code>ModelConfig</code> / <code>TrainConfig</code> sınıfları için sade, okunabilir ve IDE dostu yapı."
        },
        {
          label: "pathlib.Path:",
          text: "<code>Path(\"checkpoints\") / \"my-slm-sft\" / \"config.json\"</code> — işletim sisteminden bağımsız dosya yolu, tek metotla <code>.exists()</code>, <code>.stat().st_size</code> ve <code>.open()</code> erişimi."
        },
        {
          label: "Türkçe İçin Altın Ayar (ensure_ascii=False):",
          text: "<code>json.dumps(obj, ensure_ascii=False)</code> ve <code>encoding=\"utf-8\"</code> kullanmayı refleks haline getirin; aksi halde <code>ğ, ü, ş, ı, ö, ç</code> karakterleri <code>\\u011f</code> gibi okunmaz kodlara dönüşür."
        },
        {
          label: "Defansif Satır Doğrulama:",
          text: "Her JSONL satırını <code>json.loads()</code> ile parse edip boş <code>instruction</code>/<code>response</code> alanlarını eleyin ve kaç satırın hangi sebeple elendiğini mutlaka loglayın."
        }
      ],
      comparisonTable: {
        headers: ["Criterion", "Single Large JSON (.json)", "JSON Lines (.jsonl)"],
        rows: [
          ["Bellek (RAM) Maliyeti", "Tüm dosya tek seferde RAM'e yüklenir", "Satır satır streaming — sabit küçük bellek"],
          ["Bozuk Kayıt Etkisi", "Tek syntax hatası tüm dosyayı geçersiz kılar", "Yalnızca bozuk satır atlanır, geri kalanı kurtulur"],
          ["Yeni Örnek Ekleme", "Dosyanın tamamını okuyup tekrar yazmak gerekir", "Dosya sonuna tek satır <code>append</code> yeterli"],
          ["Tipik ML Kullanımı", "Küçük <code>config.json</code> ve tokenizer ayarları", "SFT, DPO, RAG ve pretraining dataset standardı"]
        ]
      },
      callout: {
        type: "tooling",
        title: "One Clean Bridge from Company Documents to Hugging Face Datasets",
        text: "Bölüm 02, 04 ve 06'da kendi şirket PDF'lerinizi veya destek kayıtlarınızı sisteme bağlarken üreteceğiniz ara çıktı tam olarak <code>sirket_sft.jsonl</code> olacak. Ardından <code>load_dataset(\"json\", data_files=\"sirket_sft.jsonl\", split=\"train\")</code> tek satırda bu dosyayı Hugging Face <code>Dataset</code> objesine dönüştürür."
      },
      codeSnippet: {
        title: "Safe JSONL Reading & Validation with dataclass + pathlib",
        language: "python",
        code: "from dataclasses import dataclass\nfrom pathlib import Path\nimport json\n\n@dataclass\nclass SFTExample:\n    instruction: str\n    response: str\n    domain: str = \"genel\"\n\npath = Path(\"data\") / \"sft_samples.jsonl\"\nvalid_rows = []\nwith path.open(\"r\", encoding=\"utf-8\") as f:\n    for line_no, raw in enumerate(f, start=1):\n        try:\n            rec = json.loads(raw)\n            ex = SFTExample(rec[\"instruction\"].strip(), rec[\"response\"].strip(), rec.get(\"domain\", \"genel\"))\n            if ex.instruction and ex.response:\n                valid_rows.append(ex)\n        except (json.JSONDecodeError, KeyError, AttributeError):\n            print(f\"Satır {line_no} bozuk, atlandı.\")"
      },
      interactiveWidgetId: null
    },
    {
      id: "appa-generators",
      title: "3. Generators (yield) & Lazy Streaming: Processing 100 GB in 12 GB RAM",
      paragraphs: [
        "100 GB'lık bir <code>FineWeb-2</code> web corpus'unu veya milyonlarca kurumsal destek kaydını temizlerken standart bir fonksiyonla <code>return docs</code> derseniz, Python tüm 100 GB'ı önce RAM'de dev bir <code>list</code> içinde biriktirmeye çalışır. Ücretsiz Google Colab'in ~12 GB sistem RAM'i saniyeler içinde dolar ve runtime aniden çöker (<strong>OOM — Out of Memory</strong>).",
        "Mühendislik çözümü <strong>generator</strong> ve <strong>lazy evaluation</strong> yaklaşımıdır. Bir fonksiyon içinde <code>return</code> yerine <strong><code>yield</code></strong> kullandığınızda, Python tüm sonucu biriktirmez; bir fabrika üretim bandı gibi <em>yalnızca istendiği anda</em> sıradaki tek bir kaydı üretir, çağırana teslim eder ve kaldığı satırda bekler. Bir önceki kayıt işlenip bırakıldığı için memory footprint dosya 10 MB da olsa 100 GB da olsa neredeyse sabit (birkaç KB) kalır.",
        "Daha da güzeli, generator'lar birbirine tıpkı Unix pipe (<code>|</code>) gibi zincirlenebilir: <code>ham_okuyucu</code> → <code>filtre_ve_pii_maskeleyici</code> → <code>batch_paketleyici</code>. İlk 64 belge temizlenip modele girerken, 10 milyonuncu belge henüz diskten veya ağdan okunmamıştır bile! Hugging Face'teki <code>load_dataset(..., streaming=True)</code> ve PyTorch'un <code>IterableDataset</code> yapısı birebir bu <code>yield</code> mantığı üzerine oturur."
      ],
      bullets: [
        {
          label: "Eager [list] vs. Lazy (generator):",
          text: "<code>[f(x) for x in data]</code> köşeli parantezle tüm sonuçları hemen RAM'de oluşturur; <code>(f(x) for x in data)</code> yuvarlak parantezle bellekte yer tutmayan bir generator expression üretir."
        },
        {
          label: "islice ile Güvenli Önizleme:",
          text: "50 milyon satırlık bir stream'in ilk 3 örneğine bakmak için asla <code>list(stream)[:3]</code> yazmayın (tüm veriyi RAM'e çeker!). Bunun yerine <code>from itertools import islice; list(islice(stream, 3))</code> kullanın."
        },
        {
          label: "Streaming Batching:",
          text: "SLM eğitiminde örnekleri tek tek değil <code>batch_size=32</code> veya <code>64</code> paketler halinde işleriz. Küçük bir <code>stream_batches</code> generator'ı RAM'de her an yalnızca tek bir <code>batch</code> tutar."
        }
      ],
      callout: {
        type: "warning",
        title: "Classic Debugging Trap: Generators Are Single-Pass",
        text: "Bir generator üzerinde bir kez <code>for</code> döngüsü döndüğünüzde — örneğin debug için <code>sum(1 for _ in gen)</code> veya <code>list(gen)</code> çağırdığınızda — akış sona ulaşır ve tükenir (exhaustion). Aynı <code>gen</code> değişkenini hemen ardından eğitim döngüsüne verirseniz 0 kayıt üretir! Akışı tekrar gezmek için generator fonksiyonunu yeniden çağırın."
      },
      codeSnippet: {
        title: "3-Stage Constant-RAM Streaming Pipeline (yield)",
        language: "python",
        code: "def stream_lines(path):\n    with open(path, \"r\", encoding=\"utf-8\") as f:\n        for line in f:\n            yield line.strip()\n\ndef filter_docs(lines, min_chars=20):\n    for text in lines:\n        if len(text) >= min_chars:\n            yield text\n\ndef stream_batches(items, batch_size=64):\n    batch = []\n    for item in items:\n        batch.append(item)\n        if len(batch) == batch_size:\n            yield batch\n            batch = []\n    if batch:\n        yield batch"
      },
      visualId: "vis-appa-lazy-stream",
      interactiveWidgetId: null
    },
    {
      id: "appa-context-decorators",
      title: "4. Context Managers (with ...:) & Decorators (@): Inside PyTorch",
      paragraphs: [
        "Bölüm 00'daki 5 dakikalık smoke test'te bile karşınıza <code>with torch.no_grad():</code> satırı çıktı. İlerleyen bölümlerde <code>with torch.amp.autocast(\"cuda\", dtype=torch.bfloat16):</code> ve <code>@torch.inference_mode()</code> gibi ifadeleri neredeyse her script'te göreceksiniz. Bunlar gizemli PyTorch büyüleri değil; Python'un iki standart kalıbı olan <strong>context manager</strong> ve <strong>decorator</strong> mekanizmalarıdır.",
        "<strong>Context manager</strong> (<code>with ...:</code>), bir kod bloğuna girerken bir kaynağı açan veya geçici bir çalışma modu ayarlayan (dosya açmak, kronometre başlatmak, gradient kaydını kapatmak) ve bloktan çıkarken — <em>arada bir exception fırlatılsa bile</em> — temizliği garanti eden güvenlik kafesidir. Arkasında yalnızca <code>__enter__</code> / <code>__exit__</code> metotları ya da <code>@contextmanager</code> ile tek bir <code>try / yield / finally</code> bloğu yatar.",
        "<strong>Decorator</strong> (<code>@isim</code>) ise bir fonksiyonun kendi kodunu hiç değiştirmeden dışına yeni bir davranış katmanı saran bir <strong>wrapper</strong> fonksiyondur. Örneğin bir inference fonksiyonunun tepesine <code>@torch.no_grad()</code> yazdığınızda, o fonksiyon her çağrıldığında otomatik olarak <code>with torch.no_grad():</code> kafesi içinde çalışır. Kendi SLM pipeline'larınızda latency ölçme (<code>@profile_call</code>), geçici ağ hatalarında yeniden deneme (<code>@retry</code>) veya bellek izleme için decorator yazmak kodu çok temiz tutar."
      ],
      bullets: [
        {
          label: "Exception Güvenliği (finally Garantisi):",
          text: "Manuel olarak <code>set_grad(False)</code> yazıp sonda <code>set_grad(True)</code> derseniz, ortada bir hata çıkıp yakalandığında gradient takibi kapalı kalır. <code>with</code> bloğu <code>finally</code> garantisiyle durumu her koşulda eski haline döndürür."
        },
        {
          label: "@contextmanager Kısayolu:",
          text: "Ayrı sınıf yazmadan <code>from contextlib import contextmanager</code> ile <code>yield</code> öncesini giriş, <code>finally</code> bloğunu çıkış temizliği yapabilirsiniz."
        },
        {
          label: "@functools.wraps(fn) Kuralı:",
          text: "Kendi decorator'ınızı yazarken içteki wrapper fonksiyonun üstüne mutlaka <code>@functools.wraps(fn)</code> ekleyin; aksi halde loglarda ve traceback'lerde asıl fonksiyon adınız kaybolup <code>\"wrapper\"</code> görünür."
        }
      ],
      comparisonTable: {
        headers: ["PyTorch / ML Line", "Python Mechanism", "What Happens Under the Hood?"],
        rows: [
          ["<code>with path.open() as f:</code>", "Context Manager", "Blok bitince veya hata çıkınca dosyayı güvenle kapatır"],
          ["<code>with torch.no_grad():</code>", "Context Manager", "Blok boyunca gradient graph kaydını kapatır, çıkışta eski ayara döner"],
          ["<code>with torch.amp.autocast(...):</code>", "Context Manager", "İçerideki katmanları geçici olarak düşük precision'da (BF16/FP16) çalıştırır"],
          ["<code>@torch.inference_mode()</code>", "Decorator", "Tüm fonksiyon gövdesini gradient takibi kapalı en hızlı inference moduna alır"],
          ["<code>@dataclass</code>", "Class Decorator", "Sınıf alanlarını okuyup <code>__init__</code> ve <code>__repr__</code> kodunu otomatik üretir"]
        ]
      },
      callout: {
        type: "intuition",
        title: "One-Sentence Mental Model",
        text: "<code>with X():</code> = 'Bu blok boyunca geçici bir mod veya kaynak aç, arada hata çıksa bile çıkarken mutlaka eski haline döndür.' <code>@Y</code> = 'Bu fonksiyon her çağrıldığında etrafına otomatik bir davranış katmanı (no_grad, timer, log) sar.'"
      },
      codeSnippet: {
        title: "Build Your Own Timer Context Manager & Decorator in 12 Lines",
        language: "python",
        code: "from contextlib import contextmanager\nimport functools, time\n\n@contextmanager\ndef stage_timer(label: str):\n    t0 = time.perf_counter()\n    try:\n        yield\n    finally:\n        print(f\"[{label}] {(time.perf_counter() - t0) * 1000:.2f} ms\")\n\ndef profile_call(fn):\n    @functools.wraps(fn)\n    def wrapper(*args, **kwargs):\n        with stage_timer(fn.__name__):\n            return fn(*args, **kwargs)\n    return wrapper"
      },
      interactiveWidgetId: null
    },
    {
      id: "appa-numpy-vectorization",
      title: "5. Python Loops vs. NumPy Vectorization, Broadcasting & shape/dtype Reflexes",
      paragraphs: [
        "Saf Python listeleri her tür objeyi yan yana tutabildiği için çok esnektir ama yoğun sayısal hesapta yavaştır: Listedeki her sayı bellekte ayrı bir Python objesidir ve Python interpreter'ı her adımda type check yapar. 135M parametreli küçük bir SLM'de bile tek bir forward pass yüz milyonlarca çarpma-toplama demektir — saf Python <code>for</code> döngüsüyle tek bir yanıt üretmek dakikalar sürerdi.",
        "<strong>NumPy</strong> bu darboğazı iki temel hamleyle aşar: Tüm sayıları bellekte bitişik (contiguous) tek bir C bloğunda aynı <strong><code>dtype</code></strong> ile saklar ve işlemleri eleman eleman Python döngüsü yerine tüm blok üzerinde C/SIMD komutlarıyla (<strong>vectorization</strong>) yürütür. Bir mini linear layer çarpımı (<code>X @ W.T + bias</code>) saf Python döngüsüne kıyasla kolayca <strong>100× – 1000×</strong> hızlanır.",
        "SLM ve PyTorch kodlarını okurken kazanacağınız en değerli ikinci refleks ise <strong>broadcasting</strong> ve <strong><code>shape</code></strong> takibidir. Farklı boyutlardaki iki array'in (örneğin <code>(batch, seq_len, d_model)</code> boyutundaki bir activation ile <code>(d_model,)</code> boyutundaki bir <code>bias</code> veya <code>RMSNorm</code> scale vector'ünün) bellekte kopya oluşturmadan hizalanarak işleme girmesine broadcasting denir. Kural tek satırdır: Boyutlar <strong>sağdan sola</strong> karşılaştırılır; her eksen çifti ya birbirine eşit olmalı ya da biri <code>1</code> (veya eksik) olmalıdır."
      ],
      bullets: [
        {
          label: "İlk Debugging Refleksi — .shape ve .dtype:",
          text: "SLM hatalarının %80'i shape uyuşmazlığıdır. Şüpheye düştüğünüz an <code>print(x.shape, x.dtype)</code> yazın. Transformer katmanlarında en sık göreceğiniz 3D kalıp <code>(B, T, D)</code> yani <code>(batch_size, seq_len, d_model)</code>'dir."
        },
        {
          label: "keepdims=True Hayat Kurtarır:",
          text: "<code>(2, 4, 8)</code> şeklindeki activation'ın son ekseninde (<code>axis=-1</code>) ortalama veya RMS alırken <code>keepdims=True</code> derseniz sonuç <code>(2, 4, 1)</code> olur ve <code>(2, 4, 8)</code> ile temizce broadcast edilir. Unutursanız sonuç <code>(2, 4)</code> çıkar ve bölme anında <code>ValueError</code> alırsınız."
        },
        {
          label: "dtype ve Memory Footprint:",
          text: "Aynı <code>(4096, 4096)</code> ağırlık matrisi (16.7M sayı) <code>float64</code>'te 128 MB, <code>float32</code>'de 64 MB, <code>float16</code>'da 32 MB, <code>int8</code>'de 16 MB yer kaplar. Tüm kurs boyunca yapacağımız dört işlemle yapılan VRAM hesaplarının özü budur."
        },
        {
          label: "axis=-1 Alışkanlığı:",
          text: "<code>axis=-1</code> her zaman en son ekseni (SLM'lerde genellikle özellik boyutu <code>d_model</code> veya <code>vocab_size</code> eksenini) seçer; aynı kodun hem 2D hem 3D array'lerde sorunsuz çalışmasını sağlar."
        }
      ],
      comparisonTable: {
        headers: ["Array A Shape", "Array B Shape", "Broadcast Result", "SLM Code Equivalent"],
        rows: [
          ["<code>(64, 128)</code>", "<code>(128,)</code>", "<code>(64, 128)</code> ✓", "Linear katman çıktısı + <code>bias</code> vector'ü"],
          ["<code>(2, 4, 8)</code>", "<code>(2, 4, 1)</code>", "<code>(2, 4, 8)</code> ✓", "Token bazlı RMSNorm bölmesi (<code>keepdims=True</code>)"],
          ["<code>(2, 4, 8)</code>", "<code>(8,)</code>", "<code>(2, 4, 8)</code> ✓", "RMSNorm öğrenilen <code>gamma</code> ağırlık çarpımı"],
          ["<code>(2, 4, 8)</code>", "<code>(2, 4)</code>", "<code>ValueError</code> ✗", "<code>keepdims=True</code> unutulduğunda alınan klasik hata"]
        ]
      },
      callout: {
        type: "tip",
        title: "Direct Bridge to Appendix B: Know NumPy, Know Half of PyTorch",
        text: "NumPy'deki <code>.shape</code>, <code>.dtype</code>, <code>@</code> matris çarpımı, <code>axis=-1</code>, <code>keepdims=True</code> ve sağdan sola broadcasting kuralları PyTorch <code>Tensor</code>'larında neredeyse birebir aynıdır — yalnızca <code>axis</code> yerine <code>dim</code>, <code>keepdims</code> yerine <code>keepdim</code> yazılır."
      },
      codeSnippet: {
        title: "Vectorized RMS Scaling & Broadcasting on 3D SLM Activations",
        language: "python",
        code: "import numpy as np\n\n# (batch=2, seq_len=4, d_model=8)\nx = np.random.default_rng(42).standard_normal((2, 4, 8)).astype(np.float32)\ngamma = np.ones((8,), dtype=np.float32) * 1.5\n\n# axis=-1 ve keepdims=True -> shape (2, 4, 1)\nrms = np.sqrt(np.mean(x ** 2, axis=-1, keepdims=True) + 1e-6)\nout = (x / rms) * gamma  # (2,4,8) / (2,4,1) * (8,) -> (2, 4, 8)\nprint(out.shape, out.dtype)"
      },
      visualId: "vis-appa-broadcast-align",
      interactiveWidgetId: null
    }
  ],
  colabLab: {
    title: "Colab Lab (CPU): Essential Python & NumPy Workshop for SLM Engineering",
    summary: "Hiçbir dış veri indirmeden, yalnızca Python standart kütüphanesi ve NumPy ile ücretsiz CPU Colab'de 5 temel kalıbı canlı ölçüm ve benchmark'larla çalıştırın: comprehension/unpacking, dataclass+JSONL doğrulama pipeline'ı, eager list vs lazy generator RAM testi, exception-safe mini no_grad context manager ve saf Python loop vs NumPy vectorization hız yarışı.",
    notebookFile: "notebooks/A_essential_python_for_slm.ipynb",
    gpuRecommendation: "CPU sufficient (Free Colab — <2 min)",
    estimatedCost: "$0 (Free Colab CPU)",
    datasetsUsed: [
      {
        name: "Python 3 Official Tutorial",
        url: "https://docs.python.org/3/tutorial/",
        role: "Comprehensions, generators, context managers ve standart kütüphane resmi dokümantasyonu"
      },
      {
        name: "NumPy Quickstart Guide",
        url: "https://numpy.org/doc/stable/user/quickstart.html",
        role: "ndarray shape, dtype, vectorization ve broadcasting resmi rehberi"
      }
    ],
    setupSteps: [
      "Yukarıdaki 'Tek Tıkla Google Colab'de Aç' butonuna tıklayın (veya .ipynb dosyasını indirip Colab'de File → Upload notebook ile yükleyin).",
      "Bu lab için GPU seçmeniz gerekmez; varsayılan ücretsiz CPU runtime'da tüm 5 hücre ek kurulum veya indirme olmadan toplam 2 dakikadan kısa sürede biter.",
      "Hücreleri 1'den 5'e sırayla çalıştırın (Shift + Enter); özellikle Hücre 3'teki peak RAM farkını (MB vs KB) ve Hücre 5'teki hızlanma çarpanını inceleyin.",
      "İsterseniz Hücre 2'deki örnek JSONL kayıtlarına kendi şirket soru-cevaplarınızı ekleyip doğrulama pipeline'ının nasıl tepki verdiğini test edin."
    ],
    cells: [
      {
        id: "appa-cell-1",
        title: "Step 1: Comprehensions, Unpacking (**kwargs), zip & enumerate",
        explanation: "Hugging Face config override (<code>base | override</code>), tokenizer <code>stoi</code>/<code>itos</code> vocabulary lookup dict'i kurulumu ve <code>model.generate(**inputs, **effective_cfg)</code> desenini saf Python ile sıfırdan çalıştırır.",
        code: "# Hücre 1: Comprehensions, Unpacking (*args, **kwargs), zip ve enumerate\n# Sıfır harici bağımlılık — Hugging Face ve PyTorch config/data kalıpları\n\nraw_prompts = [\n    \"  Fatura itiraz süreci kaç gün sürer?  \",\n    \"   \",\n    \"KVKK kapsamında veri silme talebi nasıl iletilir?\",\n    \"Selam\",\n    \"  Kurumsal API rate limit artışı için hangi ekibe yazmalıyım? \",\n]\nraw_domains = [\"finans\", \"bos\", \"hukuk\", \"kisa\", \"teknik\"]\n\n# 1) zip(..., strict=True) + list comprehension ile tek satırda temizleme ve filtreleme\nclean_pairs = [\n    (prompt.strip(), domain)\n    for prompt, domain in zip(raw_prompts, raw_domains, strict=True)\n    if len(prompt.strip()) >= 15\n]\n\nprint(f\"Ham kayıt: {len(raw_prompts)} -> Filtre sonrası geçerli kayıt: {len(clean_pairs)}\")\nfor idx, (prompt, domain) in enumerate(clean_pairs, start=1):\n    print(f\"  [{idx}] ({domain}) {prompt}\")\n\n# 2) dict comprehension ile mini tokenizer vocabulary lookup dict'i (stoi / itos)\ntokens = sorted({word.lower().strip(\"?.,\") for prompt, _ in clean_pairs for word in prompt.split()})\nvocab = [\"<pad>\", \"<unk>\"] + tokens\nstoi = {tok: idx for idx, tok in enumerate(vocab)}\nitos = {idx: tok for tok, idx in stoi.items()}\nprint(f\"\\nMini vocabulary boyutu: {len(stoi)} | İlk 6 token: {list(stoi.items())[:6]}\")\n\n# 3) Config merge (|) ve **kwargs unpacking (Hugging Face model.generate deseni)\nbase_gen_cfg = {\"max_new_tokens\": 128, \"temperature\": 0.7, \"top_p\": 0.9, \"do_sample\": True}\nrag_override = {\"temperature\": 0.0, \"do_sample\": False}\neffective_cfg = base_gen_cfg | rag_override  # Orijinal base_gen_cfg değişmeden kalır\n\n\ndef mock_generate(input_ids, attention_mask, **gen_kwargs):\n    return {\n        \"prompt_tokens\": len(input_ids),\n        \"active_tokens\": sum(attention_mask),\n        \"applied_config\": gen_kwargs,\n    }\n\n\nfirst_words = [w.lower().strip(\"?.,\") for w in clean_pairs[0][0].split()]\nencoded_inputs = {\n    \"input_ids\": [stoi.get(w, stoi[\"<unk>\"]) for w in first_words],\n    \"attention_mask\": [1] * len(first_words),\n}\n\n# Tıpkı HF'deki model.generate(**inputs, **effective_cfg) çağrısı gibi:\nresult = mock_generate(**encoded_inputs, **effective_cfg)\ndecoded_tokens = [itos[i] for i in encoded_inputs[\"input_ids\"]]\nprint(\"\\nBase config (korundu):\", base_gen_cfg)\nprint(\"Mock generate çıktısı:\", result)\nprint(\"Round-trip decode (itos):\", decoded_tokens)"
      },
      {
        id: "appa-cell-2",
        title: "Step 2: @dataclass, pathlib.Path & Safe JSONL SFT Pipeline",
        explanation: "Kasıtlı olarak bozuk JSON, boş yanıt ve eksik alan içeren bir Türkçe SFT JSONL dosyası oluşturur; satır bazlı doğrulama ile geçerli kayıtları <code>SFTExample</code> dataclass'larına dönüştürüp <code>ensure_ascii=False</code> ile temiz JSONL yazar.",
        code: "# Hücre 2: @dataclass, pathlib.Path ve JSON / JSONL SFT Data Pipeline\nfrom dataclasses import dataclass, asdict\nfrom pathlib import Path\nimport json\n\n\n@dataclass\nclass SFTExample:\n    id: str\n    instruction: str\n    response: str\n    domain: str = \"genel\"\n\n    def word_count(self) -> int:\n        return len(self.instruction.split()) + len(self.response.split())\n\n    def to_chat_messages(self) -> list[dict[str, str]]:\n        return [\n            {\"role\": \"system\", \"content\": f\"Kurumsal {self.domain} asistanısın. Kısa ve net yanıt ver.\"},\n            {\"role\": \"user\", \"content\": self.instruction},\n            {\"role\": \"assistant\", \"content\": self.response},\n        ]\n\n\nwork_dir = Path(\"appa_demo_data\")\nwork_dir.mkdir(parents=True, exist_ok=True)\nraw_jsonl = work_dir / \"sft_tr_raw.jsonl\"\nclean_jsonl = work_dir / \"sft_tr_clean.jsonl\"\n\n# 4 geçerli + 3 kasıtlı bozuk satırdan oluşan gerçekçi mini JSONL dosyası yazalım\nraw_lines = [\n    json.dumps(\n        {\n            \"id\": \"tr-001\",\n            \"instruction\": \"Yıllık izin bakiyemi hangi portaldan görebilirim?\",\n            \"response\": \"İK Self-Servis portalında 'İzinlerim' sekmesinden güncel bakiyenizi anlık görebilirsiniz.\",\n            \"domain\": \"ik\",\n        },\n        ensure_ascii=False,\n    ),\n    json.dumps(\n        {\n            \"id\": \"tr-002\",\n            \"instruction\": \"Kurumsal fatura itirazı için süre sınırı nedir?\",\n            \"response\": \"Fatura kesim tarihinden itibaren 8 iş günü içinde Finans masasına kayıt açılmalıdır.\",\n            \"domain\": \"finans\",\n        },\n        ensure_ascii=False,\n    ),\n    '{\"id\": \"tr-003\", \"instruction\": \"Eksik kapanış parantezi olan bozuk satır\"',  # Bozuk JSON!\n    json.dumps(\n        {\n            \"id\": \"tr-004\",\n            \"instruction\": \"Boş yanıtlı kayıt örneği\",\n            \"response\": \"   \",  # Boş response — eğitim kalitesini bozar!\n            \"domain\": \"genel\",\n        },\n        ensure_ascii=False,\n    ),\n    json.dumps(\n        {\n            \"id\": \"tr-005\",\n            \"response\": \"instruction alanı tamamen eksik kayıt\",  # Eksik zorunlu alan!\n            \"domain\": \"teknik\",\n        },\n        ensure_ascii=False,\n    ),\n    json.dumps(\n        {\n            \"id\": \"tr-006\",\n            \"instruction\": \"API rate limit 429 hatası alırsam ne yapmalıyım?\",\n            \"response\": \"Exponential backoff ile yeniden deneyin ve düzenli aşım için Platform ekibinden kota artışı isteyin.\",\n            \"domain\": \"teknik\",\n        },\n        ensure_ascii=False,\n    ),\n    json.dumps(\n        {\n            \"id\": \"tr-007\",\n            \"instruction\": \"KVKK aydınlatma metninin güncel sürümü nerede tutuluyor?\",\n            \"response\": \"İntranet Hukuk klasöründeki 'KVKK-2026-v3.pdf' belgesinden erişebilirsiniz.\",\n            \"domain\": \"hukuk\",\n        },\n        ensure_ascii=False,\n    ),\n]\n\nraw_jsonl.write_text(\"\\n\".join(raw_lines) + \"\\n\", encoding=\"utf-8\")\n\n# Satır satır güvenli okuma ve şema doğrulama (None / tip kontrolü dahil)\nvalid_examples: list[SFTExample] = []\nrejected: list[tuple[int, str]] = []\n\nwith raw_jsonl.open(\"r\", encoding=\"utf-8\") as f:\n    for line_no, raw_line in enumerate(f, start=1):\n        try:\n            row = json.loads(raw_line)\n            if not isinstance(row, dict):\n                rejected.append((line_no, \"Satır geçerli bir JSON objesi (dict) değil\"))\n                continue\n            missing = [k for k in (\"id\", \"instruction\", \"response\") if k not in row]\n            if missing:\n                rejected.append((line_no, f\"Eksik zorunlu alan: {', '.join(missing)}\"))\n                continue\n            if not (isinstance(row.get(\"instruction\"), str) and row[\"instruction\"].strip()):\n                rejected.append((line_no, \"Boş veya geçersiz instruction\"))\n                continue\n            if not (isinstance(row.get(\"response\"), str) and row[\"response\"].strip()):\n                rejected.append((line_no, \"Boş veya geçersiz response\"))\n                continue\n            if row.get(\"id\") is None or not str(row[\"id\"]).strip():\n                rejected.append((line_no, \"Boş veya geçersiz id\"))\n                continue\n            raw_domain = row.get(\"domain\")\n            domain = raw_domain.strip() if isinstance(raw_domain, str) and raw_domain.strip() else \"genel\"\n            ex = SFTExample(\n                id=str(row[\"id\"]).strip(),\n                instruction=row[\"instruction\"].strip(),\n                response=row[\"response\"].strip(),\n                domain=domain,\n            )\n            valid_examples.append(ex)\n        except json.JSONDecodeError as exc:\n            rejected.append((line_no, f\"Geçersiz JSON ({exc.msg})\"))\n\n# Temiz kayıtları ensure_ascii=False ile yeni JSONL dosyasına yazalım\nwith clean_jsonl.open(\"w\", encoding=\"utf-8\") as out_f:\n    for ex in valid_examples:\n        out_f.write(json.dumps(asdict(ex), ensure_ascii=False) + \"\\n\")\n\nprint(f\"Okunan dosya: {raw_jsonl} ({len(raw_lines)} satır)\")\nprint(f\"Geçerli SFT örneği: {len(valid_examples)} | Elenen bozuk satır: {len(rejected)}\")\nfor line_no, reason in rejected:\n    print(f\"  - Satır {line_no} elendi -> {reason}\")\n\navg_words = sum(ex.word_count() for ex in valid_examples) / len(valid_examples)\nprint(f\"\\nTemiz çıktı yazıldı: {clean_jsonl} ({clean_jsonl.stat().st_size} byte | Ort. kelime: {avg_words:.1f})\")\nprint(\"İlk örneğin HF chat messages formatı:\")\nprint(json.dumps(valid_examples[0].to_chat_messages(), ensure_ascii=False, indent=2))"
      },
      {
        id: "appa-cell-3",
        title: "Step 3: Eager List vs. Lazy Generator (yield) Memory Benchmark",
        explanation: "150.000 sentetik belgeyi önce klasik <code>list</code> ile, sonra 3 aşamalı <code>yield</code> streaming + <code>batch_size=64</code> pipeline'ı ile işleyip <code>tracemalloc</code> peak RAM farkını ölçer; ayrıca <code>islice</code> önizleme ve single-pass tükenme davranışını canlı gösterir.",
        code: "# Hücre 3: Generators (yield) & Lazy Streaming vs. Eager list RAM Karşılaştırması\nfrom itertools import islice\nimport gc\nimport sys\nimport tracemalloc\n\nNUM_DOCS = 150_000\n\n\ndef make_doc(i: int) -> dict:\n    # Her 10 kayıttan biri çok kısa (filtrelenecek), diğerleri geçerli metin\n    if i % 10 == 0:\n        text = \"kısa\"\n    else:\n        text = (\n            f\"Belge #{i}: Kurumsal destek kaydı musteri{i}@ornek.com adresinden geldi \"\n            f\"ve SLM veri pipeline testi için işlendi.\"\n        )\n    return {\"doc_id\": i, \"text\": text}\n\n\n# 1) EAGER YAKLAŞIM: Tüm dataset'i tek seferde RAM'de list olarak toplamak\ngc.collect()\ntracemalloc.start()\neager_docs = [make_doc(i) for i in range(NUM_DOCS)]\neager_filtered = [\n    {\"doc_id\": d[\"doc_id\"], \"words\": len(d[\"text\"].split())}\n    for d in eager_docs\n    if len(d[\"text\"]) >= 20\n]\neager_total_words = sum(d[\"words\"] for d in eager_filtered)\n_, eager_peak_bytes = tracemalloc.get_traced_memory()\ntracemalloc.stop()\n\neager_list_container_kb = sys.getsizeof(eager_docs) / 1024\ndel eager_docs, eager_filtered\ngc.collect()\n\n\n# 2) LAZY STREAMING YAKLAŞIMI: Zincirlenmiş generator (yield) pipeline'ı\ndef stream_raw_docs(n: int):\n    for i in range(n):\n        yield make_doc(i)\n\n\ndef stream_filter_and_mask(docs, min_chars: int = 20):\n    for d in docs:\n        text = d[\"text\"]\n        if len(text) < min_chars:\n            continue\n        # Basit bir PII email maskeleme adımı\n        masked = \" \".join(\"[EMAIL]\" if \"@\" in tok else tok for tok in text.split())\n        yield {\"doc_id\": d[\"doc_id\"], \"text\": masked, \"words\": len(masked.split())}\n\n\ndef stream_batches(items, batch_size: int = 64):\n    batch = []\n    for item in items:\n        batch.append(item)\n        if len(batch) == batch_size:\n            yield batch\n            batch = []\n    if batch:\n        yield batch\n\n\ntracemalloc.start()\npipeline = stream_batches(stream_filter_and_mask(stream_raw_docs(NUM_DOCS)), batch_size=64)\nlazy_total_words = 0\nlazy_batches = 0\nlazy_kept_docs = 0\nfor batch in pipeline:\n    lazy_batches += 1\n    lazy_kept_docs += len(batch)\n    lazy_total_words += sum(item[\"words\"] for item in batch)\n_, lazy_peak_bytes = tracemalloc.get_traced_memory()\ntracemalloc.stop()\n\nratio = eager_peak_bytes / max(lazy_peak_bytes, 1)\nprint(f\"Toplam taranan belge: {NUM_DOCS:,} | Filtreden geçen: {lazy_kept_docs:,} | Batch sayısı: {lazy_batches:,}\")\nprint(f\"Kelime sayısı doğrulama (Eager == Lazy): {eager_total_words:,} == {lazy_total_words:,}\")\nprint(f\"Eager list container boyutu : {eager_list_container_kb:,.1f} KB\")\nprint(f\"Eager PEAK RAM              : {eager_peak_bytes / (1024 ** 2):.2f} MB\")\nprint(f\"Lazy Generator PEAK RAM     : {lazy_peak_bytes / 1024:.2f} KB ({lazy_peak_bytes / (1024 ** 2):.4f} MB)\")\nprint(f\"Bellek tasarrufu çarpanı    : ~{ratio:.0f}x daha az peak RAM!\")\n\n# 3) Önizleme (islice) ve single-pass tükenme (exhaustion) demosu\npreview = list(islice(stream_filter_and_mask(stream_raw_docs(100)), 2))\nprint(\"\\nislice ile güvenli önizleme (ilk 2 maskelenmiş belge):\")\nfor row in preview:\n    print(\" \", row)\n\ntiny_gen = (x * 10 for x in range(3))\nprint(\"\\nSingle-pass generator testi:\")\nprint(\"  1. geçiş:\", list(tiny_gen))\nprint(\"  2. geçiş (tükendi!):\", list(tiny_gen))"
      },
      {
        id: "appa-cell-4",
        title: "Step 4: Mini no_grad Context Manager & @profile_call / @eval_no_grad Decorators",
        explanation: "PyTorch'un <code>with torch.no_grad():</code> ve <code>@torch.no_grad()</code> yapılarının arkasındaki mekanizmayı 20 satır saf Python ile inşa eder; blok içinde kasıtlı bir <code>ValueError</code> fırlatarak <code>finally</code> garantisiyle state'in nasıl güvenle geri döndüğünü kanıtlar.",
        code: "# Hücre 4: Context Managers (with ...:) ve Decorators (@) — PyTorch'un Perde Arkası\nfrom contextlib import contextmanager\nimport functools\nimport time\n\n# PyTorch'un içindeki global gradient takip bayrağının 10 satırlık simülasyonu\nGRAD_TRACKING_ENABLED = True\n\n\n@contextmanager\ndef mini_no_grad():\n    \"\"\"with torch.no_grad(): mekanizmasının birebir çalışma prensibi.\"\"\"\n    global GRAD_TRACKING_ENABLED\n    prev_state = GRAD_TRACKING_ENABLED\n    GRAD_TRACKING_ENABLED = False\n    try:\n        yield\n    finally:\n        # Blok içinde hata fırlatılsa bile önceki state GARANTİLİ geri yüklenir!\n        GRAD_TRACKING_ENABLED = prev_state\n\n\n@contextmanager\ndef stage_timer(stage_name: str):\n    start = time.perf_counter()\n    try:\n        yield\n    finally:\n        elapsed_ms = (time.perf_counter() - start) * 1000\n        print(f\"  [Timer] {stage_name}: {elapsed_ms:.3f} ms\")\n\n\ndef eval_no_grad(fn):\n    \"\"\"@torch.no_grad() decorator'ının çalışma prensibi.\"\"\"\n    @functools.wraps(fn)\n    def wrapper(*args, **kwargs):\n        with mini_no_grad():\n            return fn(*args, **kwargs)\n    return wrapper\n\n\ndef profile_call(fn):\n    \"\"\"Her fonksiyon çağrısını zamanlayan ve adını koruyan decorator.\"\"\"\n    @functools.wraps(fn)\n    def wrapper(*args, **kwargs):\n        with stage_timer(fn.__name__):\n            return fn(*args, **kwargs)\n    return wrapper\n\n\n@profile_call\n@eval_no_grad\ndef score_prompt(prompt: str) -> dict:\n    # Bu fonksiyon çağrıldığında GRAD_TRACKING_ENABLED otomatik False olur\n    tokens = prompt.split()\n    score = round(min(1.0, len(tokens) / 10.0), 2)\n    return {\n        \"grad_active_inside\": GRAD_TRACKING_ENABLED,\n        \"token_count\": len(tokens),\n        \"confidence\": score,\n    }\n\n\nprint(\"1) Başlangıç GRAD_TRACKING_ENABLED:\", GRAD_TRACKING_ENABLED)\nout = score_prompt(\"Kurumsal SLM mimarisinde GQA neden KV cache belleğini küçültür?\")\nprint(\"   Decorator çıktı:\", out)\nprint(\"   Fonksiyon adı korundu mu (@wraps):\", score_prompt.__name__)\nprint(\"   Çağrı sonrası GRAD_TRACKING_ENABLED:\", GRAD_TRACKING_ENABLED)\n\n# 2) Exception safety kanıtı: with bloğu içinde hata çıksa bile state bozulmaz!\nprint(\"\\n2) Hata (Exception) güvenliği testi:\")\ntry:\n    with mini_no_grad():\n        print(\"   with bloğu içi GRAD_TRACKING_ENABLED:\", GRAD_TRACKING_ENABLED)\n        raise ValueError(\"Simüle edilmiş bozuk input hatası!\")\nexcept ValueError as err:\n    print(f\"   Hata yakalandı: {err}\")\n\nprint(\"   Hata sonrası GRAD_TRACKING_ENABLED (güvenle True'ya döndü!):\", GRAD_TRACKING_ENABLED)"
      },
      {
        id: "appa-cell-5",
        title: "Step 5: Python Loop vs. NumPy Vectorization, Broadcasting & dtype Memory Math",
        explanation: "Mini bir Linear Layer (<code>X @ W.T + bias</code>) hesabını saf Python döngüsü ile NumPy arasında yarıştırır, 3D <code>(B, T, D)</code> activation'ında <code>keepdims=True</code> broadcasting kuralını test eder ve <code>float64</code>'ten <code>int8</code>'e bellek farklarını ölçer.",
        code: "# Hücre 5: Python Loop vs. NumPy Vectorization, Broadcasting ve shape/dtype Refleksi\nimport time\nimport numpy as np\n\nrng = np.random.default_rng(42)\n\n# --- A) Hız Benchmark: Mini Linear Layer (Y = X @ W.T + bias) ---\nbatch_size, d_in, d_out = 64, 128, 64\nX = rng.standard_normal((batch_size, d_in)).astype(np.float32)\nW = rng.standard_normal((d_out, d_in)).astype(np.float32)\nbias = rng.standard_normal((d_out,)).astype(np.float32)\n\n# 1) Saf Python 3 katlı for döngüsü\nX_list = X.tolist()\nW_list = W.tolist()\nb_list = bias.tolist()\n\nt0 = time.perf_counter()\ny_py = []\nfor b_idx in range(batch_size):\n    row_out = []\n    x_row = X_list[b_idx]\n    for o_idx in range(d_out):\n        w_row = W_list[o_idx]\n        acc = b_list[o_idx]\n        for i_idx in range(d_in):\n            acc += x_row[i_idx] * w_row[i_idx]\n        row_out.append(acc)\n    y_py.append(row_out)\npy_ms = (time.perf_counter() - t0) * 1000\n\n# 2) Vectorized NumPy (@ matris çarpımı + broadcasting bias)\n_ = X @ W.T + bias  # İlk çağrı ısınma (warm-up)\nt0 = time.perf_counter()\nruns = 50\nfor _ in range(runs):\n    y_np = X @ W.T + bias\nnp_ms = ((time.perf_counter() - t0) * 1000) / runs\n\nmax_diff = float(np.max(np.abs(np.array(y_py, dtype=np.float32) - y_np)))\nprint(\"=== A) Saf Python Loop vs. NumPy Vectorization ===\")\nprint(f\"Shape'ler: X={X.shape}, W={W.shape}, bias={bias.shape} -> Y={y_np.shape}\")\nprint(f\"Saf Python 3'lü döngü : {py_ms:.2f} ms\")\nprint(f\"NumPy Vectorized      : {np_ms:.4f} ms\")\nprint(f\"Hızlanma çarpanı      : ~{py_ms / max(np_ms, 1e-6):.0f}x daha hızlı!\")\nprint(f\"Sayısal tutarlılık    : max_diff={max_diff:.2e} (allclose={np.allclose(y_py, y_np, atol=1e-4)})\")\n\n# --- B) 3D SLM Activation'ında Broadcasting (Mini RMSNorm Önizlemesi) ---\nprint(\"\\n=== B) 3D (B, T, D) Broadcasting ve keepdims=True ===\")\nhidden = rng.standard_normal((2, 4, 8)).astype(np.float32)  # (batch=2, seq_len=4, d_model=8)\ngamma = np.ones((8,), dtype=np.float32) * 1.5\n\nrms_keep = np.sqrt(np.mean(hidden ** 2, axis=-1, keepdims=True) + 1e-6)\nnormed = (hidden / rms_keep) * gamma\nprint(f\"hidden={hidden.shape} / rms_keep={rms_keep.shape} * gamma={gamma.shape} -> normed={normed.shape}\")\nprint(f\"İlk token'ın RMS ölçekli normu (gamma=1.5'e yakın olmalı): {np.sqrt(np.mean(normed[0, 0] ** 2)):.4f}\")\n\n# keepdims=True unutulursa ne olur?\nrms_bad = np.sqrt(np.mean(hidden ** 2, axis=-1))  # shape: (2, 4)\ntry:\n    _ = hidden / rms_bad\nexcept ValueError as err:\n    print(f\"keepdims=True unutulduğunda (shape={rms_bad.shape}): ValueError -> {err}\")\n\n# --- C) dtype ve Memory Footprint (Dört İşlemle VRAM Hesabı) ---\nprint(\"\\n=== C) Aynı (4096, 4096) Ağırlık Matrisinin dtype Bellek Maliyeti ===\")\nrows, cols = 4096, 4096\nfor dt in [np.float64, np.float32, np.float16, np.int8]:\n    arr = np.zeros((rows, cols), dtype=dt)\n    mb = arr.nbytes / (1024 ** 2)\n    print(f\"  dtype={str(arr.dtype):<8} | eleman başı={arr.itemsize} byte | toplam bellek={mb:6.1f} MB\")"
      }
    ],
    checklist: [
      { id: "appa-lab-1", text: "Hücre 1'de comprehension, zip/enumerate ve **kwargs config birleştirme çıktısını inceledim" },
      { id: "appa-lab-2", text: "Hücre 2'de bozuk satır içeren JSONL dosyasını @dataclass pipeline'ı ile ayıklayıp temiz JSONL ürettim" },
      { id: "appa-lab-3", text: "Hücre 3'te eager list vs lazy generator peak RAM farkını (MB vs KB) ve single-pass tükenme davranışını gözlemledim" },
      { id: "appa-lab-4", text: "Hücre 4–5'te exception-safe mini no_grad context manager'ını ve saf Python loop vs NumPy hız farkını çalıştırdım" }
    ]
  },
  exercises: [
    {
      id: "appa-ex-1",
      type: "mcq",
      difficulty: "Scenario",
      question: "Hugging Face'te <code>inputs = tokenizer(prompt, return_tensors=\"pt\")</code> dict'i <code>input_ids</code> ve <code>attention_mask</code> anahtarlarını taşır. Ayrıca <code>gen_cfg = {\"max_new_tokens\": 128, \"temperature\": 0.2}</code> dict'iniz var. <code>model.generate(**inputs, **gen_cfg, temperature=0.0)</code> çağrısını çalıştırdığınızda ne olur?",
      hint: "Aynı isimli keyword argümanını bir fonksiyona hem dict unpacking (**) hem de açık parametre olarak verirseniz Python hangisini seçeceğini bilemez.",
      options: [
        "En sağdaki <code>temperature=0.0</code>, <code>gen_cfg</code> içindeki değeri sessizce ezer ve çağrı <code>0.0</code> ayarıyla sorunsuz çalışır.",
        "Aynı keyword argümanı iki kez geçildiği için <code>TypeError</code> fırlatılır; önce <code>gen_cfg | {\"temperature\": 0.0}</code> ile birleştirilmelidir.",
        "<code>**inputs</code> yalnızca ilk anahtarı (<code>input_ids</code>) aktarır; <code>attention_mask</code> ise <code>**gen_cfg</code> ile çakıştığı için düşer.",
        "Dict unpacking işlemi orijinal <code>gen_cfg</code> dict'ini yerinde (in-place) günceller ve sonraki çağrıları da <code>0.0</code> olarak değiştirir."
      ],
      correctIndex: 1,
      explanation: "Python fonksiyon çağrısında aynı keyword argümanı iki kez geçilirse sessizce ezme yapmaz, <code>TypeError</code> fırlatır. Config override yaparken önce <code>effective = gen_cfg | {\"temperature\": 0.0}</code> (veya <code>{**gen_cfg, \"temperature\": 0.0}</code>) ile yeni bir <code>dict</code> oluşturup tek <code>**effective</code> olarak geçmek hem güvenli hem de orijinal config'i koruyan temiz desendir."
    },
    {
      id: "appa-ex-2",
      type: "mcq",
      difficulty: "Debugging",
      question: "80 GB'lık bir Türkçe <code>.jsonl</code> dosyasını 12 GB RAM'li Colab'de işlemek için <code>stream = clean_docs(read_jsonl(path))</code> şeklinde bir generator pipeline kurdunuz. Eğitime geçmeden önce kaç satır geldiğini kontrol etmek için <code>print(sum(1 for _ in stream))</code> yazıp hemen ardından <code>train(stream)</code> çağırdığınızda eğitim <strong>0 örnek</strong> ile anında bitti. Sebebi nedir?",
      hint: "Bir generator objesi bellekte listeyi saklamaz; üzerinde bir kez sonuna kadar yürüdüğünüzde imleci nerede kalır?",
      options: [
        "<code>read_jsonl</code> dosya işaretçisini kapatmadan <code>train(stream)</code> çağrıldığı için işletim sistemi dosyayı kilitler ve boş kayıt döner.",
        "<code>sum(...)</code> döngüsü <code>stream</code> generator'ını baştan sona tüketip (exhaust) bitirdi; tek kullanımlık olduğu için <code>train(stream)</code> boş kaldı.",
        "<code>sum(1 for _ in stream)</code> ifadesi generator'ı arka planda listeye çevirip Colab RAM'ini doldurduğu için <code>train</code> adımı kesildi.",
        "<code>clean_docs</code> içinde <code>return</code> yerine <code>yield</code> kullanıldığı için <code>train(stream)</code> ilk çağrıda yalnızca generator nesnesini aldı, veriyi okumadı."
      ],
      correctIndex: 1,
      explanation: "Generator'lar veriyi RAM'de tutmadığı için yalnızca bir kez gezilebilir (single-pass). İlk <code>sum(...)</code> ifadesi tüm satırları tüketince akış sona ulaştı ve <code>train(stream)</code> hiç öğe alamadı. Çözüm: Önizleme için sadece <code>itertools.islice</code> ile küçük bir örneklem bakın ya da eğitimden önce generator fonksiyonunu yeniden çağırıp taze bir stream oluşturun."
    },
    {
      id: "appa-ex-3",
      type: "mcq",
      difficulty: "Scenario",
      question: "Bir inference fonksiyonunun başında manuel olarak <code>torch.set_grad_enabled(False)</code>, en sonunda da <code>torch.set_grad_enabled(True)</code> yazmak yerine neden <code>with torch.no_grad():</code> (context manager) kullanılır?",
      hint: "Fonksiyonun ortasında örneğin bozuk bir girdi yüzünden <code>ValueError</code> veya <code>RuntimeError</code> fırlatılıp üst katmanda <code>try/except</code> ile yakalanırsa satır sonundaki kod çalışır mı?",
      options: [
        "<code>torch.set_grad_enabled(False)</code> yalnızca mevcut fonksiyondaki yerel tensor'ları etkiler; alt katmanlardaki parametreler için <code>with</code> bloğu şarttır.",
        "Blok içinde beklenmedik bir exception oluşsa veya erken <code>return</code> yapılsa bile <code>__exit__</code> / <code>finally</code> çalışır ve gradient durumunu eski haline döndürür.",
        "<code>with torch.no_grad():</code> bloğu aynı zamanda <code>model.eval()</code> çağrısını da otomatik çalıştırarak Dropout ve BatchNorm katmanlarını inference moduna alır.",
        "<code>torch.set_grad_enabled(False)</code> mevcut autograd graph'ını durdurmaz; yalnızca <code>with</code> bloğu kullanıldığında VRAM'deki ara activation'lar serbest bırakılır."
      ],
      correctIndex: 1,
      explanation: "Manuel aç-kapa yaklaşımında ortada bir hata fırlatılıp yakalanırsa sondaki geri açma satırı hiç çalışmaz ve sonraki eğitim adımlarınız sessizce gradient hesaplamadan bozulur. <code>with</code> bloğu <code>try ... finally</code> garantisiyle hem hata durumunda hem de erken <code>return</code> halinde eski state'i eksiksiz geri yükler."
    },
    {
      id: "appa-ex-4",
      type: "mcq",
      difficulty: "Debugging",
      question: "NumPy'de bir SLM activation'ı <code>x</code>'in boyutu <code>(4, 16, 64)</code> (yani <code>batch=4, seq_len=16, d_model=64</code>). Her token'ın kendi RMS değerini bulmak için <code>rms = np.sqrt(np.mean(x ** 2, axis=-1))</code> yazıp hemen ardından <code>x / rms</code> işlemini yaptığınızda neden <code>ValueError: operands could not be broadcast together with shapes (4,16,64) (4,16)</code> hatası alırsınız?",
      hint: "Broadcasting boyutları sağdan sola hizalar; <code>(4, 16, 64)</code> ile <code>(4, 16)</code> sağdan hizalandığında son eksende hangi iki sayı karşı karşıya gelir?",
      options: [
        "NumPy broadcasting boyutları soldan sağa hizaladığı için <code>(4, 16)</code> dizisi ilk iki eksene yerleşir, ancak son eksen eksik kaldığından bölme yapılamaz.",
        "<code>np.mean(..., axis=-1)</code> sonucu <code>(4, 16)</code> yerine <code>(4, 1, 64)</code> döndürür; bu nedenle <code>seq_len</code> ekseninde <code>16</code> ile <code>1</code> uyumsuzluğu oluşur.",
        "<code>keepdims=True</code> verilmediği için <code>rms</code> shape'i <code>(4, 16)</code> oldu; sağdan sola hizalamada <code>64</code> ile <code>16</code> eşleşemediği için broadcasting hata verdi.",
        "<code>x ** 2</code> işlemi array'in bellekteki layout'unu bozduğu için <code>x / rms</code> öncesinde <code>np.ascontiguousarray(rms)</code> ile kopya almak gerekir."
      ],
      correctIndex: 2,
      explanation: "Broadcasting sağdan sola karşılaştırma yapar: <code>(4, 16, 64)</code> ile <code>(4, 16)</code> hizalandığında en sağdaki <code>64</code> ile <code>16</code> uyumsuzdur (eşit değiller ve ikisi de 1 değil). <code>np.mean(x ** 2, axis=-1, keepdims=True)</code> yazdığınızda shape <code>(4, 16, 1)</code> olur; sağdan sola <code>1</code> boyutu <code>64</code>'e temizce broadcast edilir."
    }
  ],
  keyTakeaways: [
    "SLM script'lerinin okunabilirliği 5 temel Python kalıbına dayanır: comprehension + unpacking (<code>**kwargs</code>), <code>@dataclass</code>/JSONL, <code>yield</code> streaming, <code>with</code>/<code>@</code> ve NumPy vectorization.",
    "Büyük SFT/DPO veya web dataset'lerini her zaman <strong>JSONL</strong> formatında, <code>pathlib.Path</code> ve <code>ensure_ascii=False</code> ile yönetin; tek bozuk satırın tüm pipeline'ı devirmesine izin vermeyin.",
    "100 GB'lık veriyi 12 GB RAM ile işlemenin anahtarı <code>yield</code> tabanlı <strong>lazy streaming</strong>'dir — ancak bir generator'ın yalnızca tek geçişte (single-pass) tüketilebileceğini unutmayın.",
    "<code>with torch.no_grad():</code> ve <code>@torch.inference_mode()</code> gizemli yapılar değildir; hata anında bile durumu güvenle geri alan standart Python context manager ve decorator desenleridir.",
    "SLM kodlarında saf Python <code>for</code> döngüsü yerine NumPy/PyTorch vectorization kullanın; her adımda <code>.shape</code>, <code>.dtype</code>, <code>axis=-1</code> ve <code>keepdims=True</code> kontrolünü alışkanlık haline getirin."
  ]
};
