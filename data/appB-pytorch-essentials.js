window.SLM_CHAPTERS = window.SLM_CHAPTERS || {};

window.SLM_CHAPTERS["appB"] = {
  id: "appB",
  kind: "appendix",
  badgeLabel: "APP B",
  code: "B",
  number: 102,
  slug: "pytorch-essentials",
  title: "Appendix B: PyTorch Essentials for LLMs & SLMs",
  subtitle: "Tensors and [B, T, D] shape conventions, GPU/VRAM management, Autograd, nn.Module, DataLoader, training loop anatomy, and mixed precision — everything you need before Chapter 01.",
  duration: "75 min · T4 GPU / CPU",
  difficulty: "Prerequisite · Core",
  tags: ["PyTorch", "Tensor", "Autograd", "nn.Module", "DataLoader", "Mixed Precision"],
  prevChapterId: "appA",
  nextChapterId: "ch01",
  bridgeFromPrev: "Appendix A'da NumPy array'leri, shape okuma ve broadcasting mantığını oturttuk. PyTorch Tensor'ları aslında bu NumPy bilginizin birebir karşılığıdır — üzerine yalnızca iki kritik yetenek ekler: tek satırda GPU hızlandırması ve model parametrelerini eğitmek için otomatik gradient takibi (Autograd).",
  bridgeToNext: "Artık LLM ve SLM kod tabanlarında karşınıza çıkacak her PyTorch yapı taşını (<code>nn.Module</code>, <code>[B, T, D]</code> tensor shape dönüşümleri, <code>CrossEntropyLoss</code>, <code>AdamW</code> ve <code>autocast</code>) tanıyorsunuz. Chapter 01'de tam olarak bu yapı taşlarını kullanarak <code>RMSNorm</code>, <code>RoPE</code>, <code>GQA</code> ve <code>SwiGLU</code> katmanlarını sıfırdan yazacağız.",
  objectives: [
    "Bir LLM veya SLM kodunda gördüğünüz <code>[B, T, D]</code> ve <code>[B, H, T, head_dim]</code> tensor shape dönüşümlerini (<code>view</code>, <code>reshape</code>, <code>transpose</code>, <code>permute</code>, broadcasting) tek bakışta okuyabileceksiniz.",
    "CPU ve GPU arasındaki farkı, <code>.to(device)</code> kullanımını, meşhur <code>same device</code> hatasını ve <code>FP32</code> / <code>FP16</code> / <code>BF16</code> precision seçiminin VRAM tüketimine etkisini somut sayılarla hesaplayabileceksiniz.",
    "Formül ezberlemeden Autograd ve backpropagation mantığını, <code>requires_grad</code> bayrağını, <code>zero_grad()</code> zorunluluğunu ve inference sırasında neden <code>torch.inference_mode()</code> açıldığını kavrayacaksınız.",
    "<code>nn.Module</code> sınıfının anatomisini (<code>__init__</code>, <code>forward</code>, <code>nn.Embedding</code>, <code>nn.Linear</code>, <code>nn.LayerNorm</code>), <code>train()</code> / <code>eval()</code> farkını ve <code>state_dict</code> ile checkpoint kaydetme/yükleme akışını öğreneceksiniz.",
    "Modern her eğitim kodunun bel kemiği olan 5 adımlı training loop'u (<code>zero_grad</code>, <code>forward</code>, <code>CrossEntropyLoss</code>, <code>backward + clip_grad_norm_</code>, <code>optimizer.step</code>) ve 2 satırlık gradient accumulation kalıbını uygulayabileceksiniz.",
    "<code>Dataset</code>, <code>DataLoader</code> ve Colab T4 dostu mixed precision (<code>torch.amp.autocast</code> + <code>GradScaler</code>) kullanarak saf PyTorch ile mini bir SLM'i baştan sona eğitip örnek metin üretebileceksiniz."
  ],
  whyItMatters: {
    title: "Do You Really Need PyTorch to Build LLMs & SLMs?",
    body: "Açık konuşalım: Günümüzde açık kaynaklı LLM ve SLM dünyasının neredeyse tamamı (<code>Hugging Face Transformers</code>, <code>TRL</code>, <code>PEFT</code>, <code>Unsloth</code>, <code>vLLM</code>) doğrudan PyTorch üzerinde koşar. İyi haber ise şu: PyTorch'un 2.000'den fazla API'sini ezberlemeniz kesinlikle gerekmiyor! Mimari okurken, fine-tuning yaparken veya GPU bellek hatası ayıklarken karşınıza sürekli aynı <strong>6 temel yapı taşı</strong> çıkar: <strong>Tensor & Shape</strong>, <strong>Device & Dtype</strong>, <strong>Autograd</strong>, <strong>nn.Module</strong>, <strong>Training Loop</strong> ve <strong>DataLoader + Mixed Precision</strong>. Bu 6 parçayı netleştirdiğinizde herhangi bir model dosyasını açıp okumak gözünüzü korkutmaktan çıkıp son derece düzenli bir mühendislik rutinine dönüşür."
  },
  sections: [
    {
      id: "appb-tensors-shapes",
      title: "1. Tensors & Reading [B, T, D] Shapes",
      paragraphs: [
        "Appendix A'dan hatırladığınız NumPy <code>ndarray</code> nesnesi neyse, PyTorch'taki <strong>Tensor</strong> da tam olarak odur: çok boyutlu sayısal bir dizi (matrisin genelleştirilmiş hali). <code>torch.tensor</code>, <code>torch.zeros</code>, <code>torch.randn</code> ve <code>torch.arange</code> fonksiyonları NumPy'daki ikizleriyle neredeyse aynı imzaya sahiptir.",
        "LLM ve SLM kodlarını okurken kafanızı en çok rahatlatacak alışkanlık, her satırda tensor'ın <strong>shape</strong> bilgisini takip etmektir. Bir dil modelinin neredeyse her katmanında veri üç boyutlu <code>[B, T, D]</code> kalıbıyla akar: <code>B</code> (batch size) aynı anda işlenen örnek sayısını, <code>T</code> (sequence length) her örnekteki token sayısını, <code>D</code> (hidden dimension) ise her token'ı temsil eden feature vector'ünün uzunluğunu verir.",
        "Bunu bir ofis masası gibi düşünebilirsiniz: masada aynı anda <code>B = 4</code> müşteri dosyası açık, her dosyada <code>T = 128</code> token (kelime veya kelime parçası) var ve her token <code>D = 576</code> sayıdan oluşan bir anlam kartıyla temsil ediliyor. Attention katmanına girildiğinde ise bu <code>D</code> uzunluğundaki kart birden fazla paralel bakış açısına (head) bölünür: <code>[B, T, D]</code> → <code>[B, T, H, head_dim]</code> → <code>[B, H, T, head_dim]</code>! Bu dönüşümü bir kez gözünüzde canlandırdığınızda Chapter 01'deki tüm Attention kodlarını zahmetsizce okuyacaksınız."
      ],
      bullets: [
        {
          label: "The [B, T, D] Shape Convention:",
          text: "Batch size × Sequence length × Hidden dimension. Örneğin <code>torch.Size([4, 128, 576])</code> şeklindeki bir tensor, her biri 128 token uzunluğunda 4 metin parçasını 576 boyutlu vector'lar halinde taşır."
        },
        {
          label: "view vs. reshape:",
          text: "<code>view()</code> bellekte kopyalama yapmadan anında yeni shape verir ama tensor'ın bellekte bitişik (<code>contiguous</code>) olmasını şart koşar. <code>reshape()</code> ise gerekirse kopya alarak güvenli biçimde çalışır."
        },
        {
          label: "transpose & permute:",
          text: "<code>transpose(1, 2)</code> sadece iki eksenin yerini değiştirir; <code>permute(0, 2, 1, 3)</code> ise tüm eksenleri istediğiniz yeni sıraya dizer. Multi-Head Attention'da <code>H</code> (head) eksenini öne almak için her zaman kullanılır."
        },
        {
          label: "unsqueeze / squeeze:",
          text: "Boyutu 1 olan eksen ekler veya çıkarır. Örneğin tek bir cümleye batch ekseni eklemek (<code>[T]</code> → <code>[1, T]</code>) ya da RoPE açı tensor'ını <code>[T, head_dim]</code> → <code>[1, 1, T, head_dim]</code> haline getirmek için birebirdir."
        },
        {
          label: "Broadcasting:",
          text: "Appendix A'daki kuralın aynısıdır: PyTorch eksik veya 1 uzunluğundaki eksenleri kopyalamadan otomatik hizalar. <code>[B, T, D]</code> tensor'ına <code>[D]</code> boyutunda bir bias eklemek tek <code>+</code> operatörüyle çalışır."
        }
      ],
      callout: {
        type: "warning",
        title: "Most Common Shape Error: Calling view() After transpose()",
        text: "<code>transpose()</code> ve <code>permute()</code> bellekteki sayıları fiziksel olarak taşımaz, yalnızca okuma sırasını (stride) günceller. Bu yüzden hemen arkasından <code>.view(...)</code> çağırırsanız PyTorch <code>RuntimeError: view size is not compatible...</code> hatası fırlatır. Çözüm basittir: ya <code>.contiguous().view(...)</code> yazın ya da doğrudan <code>.reshape(...)</code> kullanın."
      },
      codeSnippet: {
        title: "The Classic LLM Reshape: [B, T, D] ↔ [B, H, T, head_dim]",
        language: "python",
        code: "import torch\n\nB, T, D = 2, 8, 64\nH = 4\nhead_dim = D // H  # 16\n\nx = torch.randn(B, T, D)                                    # [2, 8, 64]\n# 1) D eksenini H x head_dim olarak böl ve head eksenini öne al\nq = x.view(B, T, H, head_dim).transpose(1, 2)               # [2, 4, 8, 16]\n\n# 2) Attention (SDPA) çıktısı bellekte contiguous [B, H, T, head_dim] olarak döner\nattn_out = q.contiguous()                                   # SDPA çıktısını simüle eder\n# Tekrar [B, T, D] şekline dönerken transpose(1, 2) tensor'ı non-contiguous yapar\nout = attn_out.transpose(1, 2).contiguous().view(B, T, D)   # [2, 8, 64]\nassert out.shape == (B, T, D)"
      },
      interactiveWidgetId: "tensor-shape-lab"
    },
    {
      id: "appb-device-dtype",
      title: "2. Device (CPU/GPU), VRAM & Precision (FP32 / FP16 / BF16)",
      paragraphs: [
        "CPU birkaç çok güçlü çekirdekle karmaşık mantık işlerinde ustadır; GPU ise (örneğin ücretsiz Colab T4 üzerindeki 2.560 CUDA çekirdeği) binlerce matris çarpımını aynı milisaniyede paralel yürütür. PyTorch'ta oluşturduğunuz her Tensor varsayılan olarak sistem RAM'inde (<code>cpu</code>) doğar; GPU hızından yararlanmak için onu GPU belleğine (<code>cuda</code> — yani <strong>VRAM</strong>) taşımanız gerekir.",
        "Yeni başlayanların neredeyse tamamının ilk gün karşılaştığı hata şudur: <code>RuntimeError: Expected all tensors to be on the same device, but found at least two devices, cuda:0 and cpu!</code> Sebebi çok nettir: Modeli <code>model.to(device)</code> ile GPU'ya aldınız ama veri yükleyiciden gelen <code>input_ids</code> tensor'ını GPU'ya taşımayı unuttunuz. PyTorch'ta aynı işleme giren tüm tensor'lar mutlaka aynı <code>device</code> üzerinde bulunmalıdır.",
        "İkinci kritik konu <strong>dtype (precision)</strong> seçimidir. Varsayılan <code>FP32</code> her sayı için 4 byte kullanır; 1 milyar parametrelik bir model sırf ağırlıklarıyla <code>1B × 4 byte = 4 GB</code> VRAM ister. <code>FP16</code> ve <code>BF16</code> ise her sayıyı 2 byte'ta tutarak belleği yarıya indirir ve GPU Tensor Core'larını devreye sokar. Ancak ikisi arasında bit dağılımından doğan donanımsal bir fark vardır: <code>FP16</code> yalnızca <strong>5 exponent biti</strong> ayırdığı için en fazla <code>65.504</code>'e çıkabilir ve küçük gradyanlarda kolayca sıfıra çökerek (underflow) <code>GradScaler</code> ister; <code>BF16</code> ise mantissa hassasiyetinden biraz ödün verip <strong>8 exponent bitini</strong> FP32 ile birebir aynı tutar (<code>~3.4×10³⁸</code> menzili) ve taşma yapmaz — ancak gerçek donanım desteği yalnızca Ampere ve üstü GPU'larda (L4, A100, H100 — compute capability >= 8.0) sunulur. Ücretsiz Colab T4 (Turing, CC 7.5) donanımsal olarak <code>FP16 + GradScaler</code> içindir."
      ],
      bullets: [
        {
          label: "Device Placement Rule:",
          text: "Model için <code>model = model.to(device)</code> (in-place çalışır), Tensor için ise mutlaka atama yaparak <code>x = x.to(device)</code> yazın; çünkü <code>x.to(device)</code> yeni bir tensor döndürür."
        },
        {
          label: "Token ID dtype Rule:",
          text: "<code>nn.Embedding</code> ve <code>CrossEntropyLoss</code> hedef etiketleri ondalıklı sayı kabul etmez; token ID tensor'ları her zaman <code>torch.long</code> (<code>int64</code>) tipinde olmalıdır."
        },
        {
          label: "T4-Safe BF16 Guard:",
          text: "Colab T4'te yazılım emülasyonu nedeniyle yanıltıcı sonuç verebilen kısayol kontroller yerine daima donanım neslini doğrudan doğrulayan <code>use_bf16 = torch.cuda.is_available() and (torch.cuda.get_device_capability()[0] >= 8)</code> kalıbını kullanın."
        }
      ],
      comparisonTable: {
        headers: ["Precision (dtype)", "Bytes / Value", "1B Model Weights", "Colab T4 (CC 7.5)", "L4 / A100 / H100 (CC 8+)", "Training GradScaler"],
        rows: [
          ["<code>torch.float32</code> (FP32)", "4 byte", "~4.0 GB", "Destekli (Yavaş)", "Destekli (Yavaş)", "Gerekmez"],
          ["<code>torch.float16</code> (FP16)", "2 byte", "~2.0 GB", "<strong>Önerilen (Hızlı)</strong>", "Destekli", "<strong>Evet, şart</strong>"],
          ["<code>torch.bfloat16</code> (BF16)", "2 byte", "~2.0 GB", "Donanım desteği yok", "<strong>Önerilen (En kararlı)</strong>", "Gerekmez"]
        ]
      },
      callout: {
        type: "intuition",
        title: "Quick VRAM Math: Why a 1B Model Doesn't Fit in 2 GB During Training",
        text: "Inference sırasında bellekte yalnızca model ağırlıkları (~2 GB FP16) ve KV Cache tutulur. Ancak full training yaparken her parametre için ağırlık + gradient + <code>AdamW</code> durumları + ara activation'lar birlikte saklanır; bu da parametre başına yaklaşık <strong>16–18 byte</strong> demektir. Yani 1B modeli tam eğitmek 16 GB T4'e sığmaz — işte Chapter 04'te göreceğimiz LoRA ve QLoRA tam bu darboğazı aşmak için vardır."
      },
      codeSnippet: {
        title: "Safe Device + Precision Setup for Every GPU & CPU",
        language: "python",
        code: "import torch\n\ndevice = torch.device(\"cuda\" if torch.cuda.is_available() else \"cpu\")\nuse_bf16 = torch.cuda.is_available() and (torch.cuda.get_device_capability()[0] >= 8)\namp_dtype = torch.bfloat16 if use_bf16 else (torch.float16 if torch.cuda.is_available() else torch.float32)\n\nx = torch.randn(4, 128, 576, dtype=amp_dtype).to(device)\nmb = (x.numel() * x.element_size()) / (1024 ** 2)\nprint(f\"Device: {x.device} | Dtype: {x.dtype} | Boyut: {mb:.2f} MB\")"
      },
      interactiveWidgetId: null
    },
    {
      id: "appb-autograd",
      title: "3. Autograd & Backpropagation: Intuition Without Formula Memorization",
      paragraphs: [
        "Bir dil modelinin milyonlarca ağırlığı nasıl doğru değerleri bulur? Bunu uzun türev formüllerine boğulmadan şöyle düşünün: Yeni bir kahve reçetesi deniyorsunuz — öğütme inceliği, su sıcaklığı ve demleme süresi sizin parametreleriniz. Kahveyi tattığınızda (<strong>forward pass</strong>) ideal lezzetten ne kadar saptığınızı ölçüyorsunuz (<strong>loss</strong>). Ardından geriye dönüp her ayarın bu hatadaki payını soruyorsunuz (<strong>backpropagation</strong>): 'Sıcaklığı biraz düşür, demleme süresini biraz uzat.' İşte her parametrenin hangi yöne ve ne kadar güncellenmesi gerektiğini gösteren sayısal yöne <strong>gradient</strong> denir.",
        "PyTorch'un kalbindeki <strong>Autograd</strong> motoru bu hesabı sizin yerinize tamamen otomatik yapar. Bir tensor'da <code>requires_grad=True</code> açık olduğunda (tüm <code>nn.Linear</code> ve <code>nn.Embedding</code> ağırlıklarında varsayılan olarak açıktır), o tensor üzerinden geçen her çarpma ve toplama işlemi dinamik bir <strong>computational graph</strong> haritasına kaydedilir. Sonunda tek satır <code>loss.backward()</code> çağırdığınızda PyTorch haritada geriye yürür ve her parametrenin <code>.grad</code> alanına güncelleme yönünü yazar.",
        "Autograd konusunda bilmeniz gereken iki altın kural vardır. Birincisi: PyTorch her <code>loss.backward()</code> çağrısında yeni gradient'i eskisinin üzerine yazmaz, <strong>toplayarak biriktirir</strong>! Bu davranış gradient accumulation için harikadır ama normal eğitim adımında <code>zero_grad()</code> demeyi unutursanız geçmiş batch'lerin hatası yenisine karışır; eğitim dengesizleşir ve model bozulur. İkincisi: Modeli test ederken veya metin üretirken öğrenme yapmayız; bu yüzden her zaman <code>with torch.inference_mode():</code> bloğu açarız. Aksi halde PyTorch gereksiz yere computational graph kaydeder, hem VRAM şişer hem inference yavaşlar."
      ],
      bullets: [
        {
          label: "requires_grad=True:",
          text: "PyTorch'a 'bu tensor'ı takip et, birazdan bunun için gradient isteyeceğim' diyen bayrak. Model ağırlıklarında otomatik açıktır, girdi verisinde ise kapalıdır."
        },
        {
          label: "loss.backward():",
          text: "Tek sayı (scalar) olan <code>loss</code> değerinden başlayarak computational graph üzerinde geriye yürür ve tüm eğitilebilir (leaf) parametrelerin <code>.grad</code> özelliğini doldurur."
        },
        {
          label: ".grad Accumulation & zero_grad():",
          text: "Her yeni adım öncesi <code>optimizer.zero_grad(set_to_none=True)</code> çağırmak şarttır; yoksa eski adımların gradient'leri yeni adıma eklenerek büyür."
        },
        {
          label: "torch.inference_mode():",
          text: "Eski <code>torch.no_grad()</code> bağlamının daha hızlı modern sürümüdür. Autograd takibini tamamen kapatır; validation ve metin üretiminde mutlaka kullanılmalıdır."
        }
      ],
      callout: {
        type: "warning",
        title: "Silent VRAM Leak: Use loss.item() Instead of losses.append(loss)",
        text: "<code>loss</code> bir PyTorch Tensor'ıdır ve arkasındaki tüm computational graph'ı referans olarak canlı tutar. Eğitim döngüsünde <code>history.append(loss)</code> yazarsanız GPU belleği hiçbir adımın activation'ını silemez ve birkaç yüz adımda <code>CUDA out of memory</code> alırsınız. Loglarken her zaman saf Python float'ına çeviren <code>loss.item()</code> kullanın!"
      },
      codeSnippet: {
        title: "Autograd, .grad Accumulation & inference_mode() in 6 Lines",
        language: "python",
        code: "import torch\n\nw = torch.tensor([2.0], requires_grad=True)\nx = torch.tensor([3.0])\ntarget = torch.tensor([10.0])\n\n# Forward + Backward (tahmin = 6.0, hedef = 10.0 -> w artmalı, yani grad negatif)\nloss = ((w * x) - target).pow(2).mean()\nloss.backward()\nprint(\"1. backward sonrası w.grad:\", w.grad.item())  # -24.0\n\n# zero_grad() unutulursa üstüne eklenir!\n((w * x) - target).pow(2).mean().backward()\nprint(\"zero_grad() olmadan w.grad:\", w.grad.item())  # -48.0 (birikti!)\n\n# Inference sırasında graph oluşturma:\nwith torch.inference_mode():\n    pred = w * x\n    print(\"inference_mode requires_grad:\", pred.requires_grad)  # False"
      },
      visualId: "vis-appb-autograd-graph",
      interactiveWidgetId: null
    },
    {
      id: "appb-nn-module",
      title: "4. nn.Module Anatomy: __init__, forward, train()/eval() & state_dict",
      paragraphs: [
        "PyTorch'ta ister 5 satırlık bir <code>RMSNorm</code> katmanı yazın ister <code>Qwen3</code> gibi 28 katmanlı bir SLM, tüm yapılar <code>nn.Module</code> sınıfından miras alır. Bu ortak iskelet sayesinde <code>model.to(device)</code> dediğinizde içindeki yüzlerce alt katman tek hamlede GPU'ya taşınır, <code>model.parameters()</code> tüm öğrenilebilir ağırlıkları optimizer'a tek listede verir.",
        "Bir <code>nn.Module</code> sınıfında iki temel metot vardır: <code>__init__</code> içinde katmanları oluşturursunuz (ilk satırda <code>super().__init__()</code> çağırmayı asla unutmayın), <code>forward(self, x)</code> içinde ise tensor'ın bu katmanlardan nasıl aktığını tanımlarsınız. Önemli bir mühendislik alışkanlığı: Modeli çalıştırırken <code>model.forward(x)</code> değil, her zaman <code>model(x)</code> çağrısı yapın; çünkü <code>__call__</code> wrapper'ı PyTorch'un hook mekanizmalarını, LoRA adapter'larını ve profilleme araçlarını düzgün işletir.",
        "Production'da en sık karıştırılan iki kavrama dikkat edin: <code>model.eval()</code> gradient hesaplamasını kapatmaz (bunu <code>torch.inference_mode()</code> yapar); yalnızca <code>Dropout</code> gibi eğitimde rastgele nöron kapatan katmanları deterministik inference moduna geçirir. Modeli diske kaydederken ise tüm Python sınıfını pickle etmek yerine daima yalnızca weight dict'i olan <code>state_dict()</code> kaydedilir ve geri yüklenirken güvenlik için <code>weights_only=True</code> parametresi kullanılır."
      ],
      bullets: [
        {
          label: "nn.Embedding(vocab_size, dim):",
          text: "Token ID'lerini (<code>[B, T]</code> tamsayı) alıp yoğun embedding vector'larına (<code>[B, T, D]</code> float) çeviren lookup table."
        },
        {
          label: "nn.Linear(in_dim, out_dim, bias=False):",
          text: "Transformer'ın temel matris çarpımı bloğu. Attention projeksiyonları (<code>q_proj, k_proj, v_proj, o_proj</code>), MLP ve çıkış <code>lm_head</code> hep <code>nn.Linear</code>'dır."
        },
        {
          label: "nn.ModuleList:",
          text: "Katmanları düz bir Python <code>list</code> içinde saklarsanız PyTorch onları <strong>görmez</strong> (GPU'ya taşımaz, eğitmez!). Tekrarlanan Transformer katmanlarını her zaman <code>nn.ModuleList</code> içine koyun."
        },
        {
          label: "nn.Parameter & register_buffer():",
          text: "Özel bir katmanda eğitilecek ham bir ağırlık tanımlarken <code>nn.Parameter(torch.ones(dim))</code> kullanılır (optimizer bunu otomatik görür — Chapter 01'deki <code>RMSNorm</code> gibi). Eğitilmeyecek ama <code>model.to(device)</code> ve <code>state_dict</code> ile birlikte taşınacak sabit tablolar için ise <code>self.register_buffer(\"cos\", ...)</code> kullanılır (Chapter 01'deki <code>RoPE</code> gibi)."
        },
        {
          label: "train() vs eval():",
          text: "Eğitim döngüsünün başında <code>model.train()</code>, validation ve üretim başında <code>model.eval()</code> + <code>with torch.inference_mode():</code> ikilisini birlikte kullanın."
        },
        {
          label: "state_dict & Checkpoints:",
          text: "<code>torch.save(model.state_dict(), \"ckpt.pt\")</code> ile sadece ağırlıkları kaydedin; yüklerken <code>torch.load(\"ckpt.pt\", map_location=device, weights_only=True)</code> kullanın."
        }
      ],
      callout: {
        type: "tip",
        title: "One-Line Pro Pattern for Counting Model Parameters",
        text: "Herhangi bir PyTorch veya Hugging Face modelinin boyutunu şu iki satırla anında denetleyebilirsiniz:<br><code>total = sum(p.numel() for p in model.parameters())</code><br><code>trainable = sum(p.numel() for p in model.parameters() if p.requires_grad)</code><br>Chapter 04'te LoRA açtığınızda <code>trainable</code> oranının %1'in altına düştüğünü tam bu iki satırla doğrulayacaksınız."
      },
      codeSnippet: {
        title: "Clean nn.Module Skeleton, Parameter Count & Checkpointing",
        language: "python",
        code: "import torch\nimport torch.nn as nn\n\nclass MiniTokenHead(nn.Module):\n    def __init__(self, vocab_size: int, dim: int):\n        super().__init__()\n        self.emb = nn.Embedding(vocab_size, dim)\n        self.norm = nn.LayerNorm(dim)\n        self.drop = nn.Dropout(0.1)\n        self.lm_head = nn.Linear(dim, vocab_size, bias=False)\n\n    def forward(self, input_ids: torch.Tensor) -> torch.Tensor:\n        x = self.drop(self.norm(self.emb(input_ids)))   # [B, T, D]\n        return self.lm_head(x)                          # [B, T, V] ham logits\n\nmodel = MiniTokenHead(vocab_size=1000, dim=128)\nprint(\"Toplam parametre:\", sum(p.numel() for p in model.parameters()))\ntorch.save(model.state_dict(), \"mini_head.pt\")\nmodel.load_state_dict(torch.load(\"mini_head.pt\", weights_only=True))"
      },
      interactiveWidgetId: null
    },
    {
      id: "appb-training-loop",
      title: "5. The Standard 5-Step PyTorch Training Loop",
      paragraphs: [
        "İster saf PyTorch yazın, ister Hugging Face <code>Trainer</code> veya <code>TRL</code> kullanın; arka planda çalışan motor istisnasız aynı <strong>5 adımlı training loop</strong>'tur. Bu döngünün sırasını ve her satırın görevini bir kez netleştirirseniz, eğitim sırasında loss neden düşmüyor veya neden <code>NaN</code> oldu sorularını dakikalar içinde çözebilirsiniz.",
        "Bir dil modelini eğitirken hedefimiz <strong>Next-Token Prediction</strong>'dır: Elimizde <code>[t0, t1, t2, t3, t4]</code> dizisi varsa, modele girdi olarak <code>input_ids = tokens[:, :-1]</code> (<code>[t0..t3]</code>) veririz ve hedef olarak bir adım kaydırılmış <code>targets = tokens[:, 1:]</code> (<code>[t1..t4]</code>) isteriz. Model her konumda <code>[B, T, V]</code> boyutunda ham tahmin puanları (<strong>logits</strong>) üretir.",
        "Burada en sık yapılan iki hata vardır. Birincisi: <code>nn.CrossEntropyLoss()</code> 3 boyutlu <code>[B, T, V]</code> değil, düzleştirilmiş <code>[B*T, V]</code> logits ve <code>[B*T]</code> hedef token ID'leri bekler; bu yüzden <code>logits.reshape(-1, V)</code> ve <code>targets.reshape(-1)</code> yazarız. İkincisi: <code>CrossEntropyLoss</code> içine <code>LogSoftmax</code> zaten gömülüdür — modele fazladan <code>softmax()</code> eklerseniz eğitim bozulur! Son olarak GPU VRAM'iniz büyük batch'lere yetmediğinde <strong>Gradient Accumulation</strong> imdadınıza yetişir: loss'u <code>accum_steps</code> değerine bölüp arka arkaya <code>backward()</code> çağırır, yalnızca <code>accum_steps</code> adımda bir <code>clip_grad_norm_</code> → <code>optimizer.step()</code> → <code>zero_grad()</code> uygularsınız."
      ],
      bullets: [
        {
          label: "Step 1 — optimizer.zero_grad(set_to_none=True):",
          text: "Önceki adımın gradient'lerini sıfırlar. <code>set_to_none=True</code> bellek yazma maliyetini düşürdüğü için modern standarttır."
        },
        {
          label: "Step 2 — Forward Pass (logits = model(x)):",
          text: "Girdi token ID'lerini modelden geçirip her konum için <code>V</code> adet ham skor (<code>logits</code>) üretir."
        },
        {
          label: "Step 3 — CrossEntropyLoss (Raw Logits + ignore_index=-100):",
          text: "Tahmin edilen dağılımın gerçek sonraki token'dan ne kadar saptığını ölçer. Padding veya prompt maskeleme konumlarına <code>-100</code> yazıldığında loss hesabından otomatik dışlanır."
        },
        {
          label: "Step 4 — loss.backward() + Gradient Clipping:",
          text: "Gradient'leri hesaplar; ardından <code>clip_grad_norm_(model.parameters(), 1.0)</code> tek bir aşırı gürültülü batch'in ağırlıkları patlatmasını önleyen sigorta görevi görür."
        },
        {
          label: "Step 5 — optimizer.step() (AdamW):",
          text: "<code>torch.optim.AdamW</code> ile her ağırlığı learning rate ve weight decay kurallarına göre günceller."
        }
      ],
      callout: {
        type: "warning",
        title: "Golden Rule: Never Pass softmax() Output into CrossEntropyLoss",
        text: "<code>nn.CrossEntropyLoss</code> numerik kararlılık için <code>LogSoftmax</code> ve <code>NLLLoss</code> işlemlerini içeride birleştirir. Modelinizin <code>forward()</code> çıktısında <code>F.softmax(logits, dim=-1)</code> uygularsanız olasılıklar iki kez sıkıştırılır, gradient akışı boğulur ve model neredeyse hiç öğrenmez. Model daima ham <code>logits</code> döndürmelidir."
      },
      codeSnippet: {
        title: "Standard 5-Step Training Loop + 2-Line Gradient Accumulation",
        language: "python",
        code: "optimizer = torch.optim.AdamW(model.parameters(), lr=3e-4, weight_decay=0.01)\ncriterion = nn.CrossEntropyLoss(ignore_index=-100)\naccum_steps = 4\n\nmodel.train()\noptimizer.zero_grad(set_to_none=True)\n\nfor step, (input_ids, targets) in enumerate(train_loader, start=1):\n    input_ids, targets = input_ids.to(device), targets.to(device)\n\n    logits = model(input_ids)  # [B, T, V]\n    loss = criterion(logits.reshape(-1, vocab_size), targets.reshape(-1))\n    (loss / accum_steps).backward()  # Gradient biriktir (VRAM dostu!)\n\n    if step % accum_steps == 0:\n        torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)\n        optimizer.step()\n        optimizer.zero_grad(set_to_none=True)"
      },
      visualId: "vis-appb-train-loop-accum",
      interactiveWidgetId: null
    },
    {
      id: "appb-dataloader-amp",
      title: "6. Dataset, DataLoader & Mixed Precision (autocast + GradScaler)",
      paragraphs: [
        "Gerçek bir eğitimde tüm metin koleksiyonunu tek seferde GPU'ya atamazsınız; veriyi küçük, karıştırılmış paketler halinde akıtmanız gerekir. PyTorch bu işi iki sade bileşene böler: <code>Dataset</code> verinin tek bir örneğine nasıl ulaşılacağını söyler (<code>__len__</code> ve <code>__getitem__</code>), <code>DataLoader</code> ise bu örnekleri otomatik olarak karıştırır (<code>shuffle=True</code>), <code>batch_size</code> paketleri halinde birleştirir ve <code>pin_memory=True</code> ile CPU'dan GPU'ya aktarımı hızlandırır.",
        "Eğitimi 2×–3× hızlandıran ve VRAM kullanımını ciddi ölçüde azaltan son büyük hızlandırma tekniği ise <strong>Mixed Precision</strong>'dır. Fikri son derece basittir: Model ağırlıklarının <code>FP32</code> master weight kopyası korunur; ancak pahalı matris çarpımları <code>torch.amp.autocast</code> bloğu içinde otomatik olarak <code>BF16</code> veya <code>FP16</code> precision'ında çalıştırılır. Böylece hız kazanırken doğruluktan ödün vermezsiniz.",
        "Burada GPU nesline göre tek bir pratik ayrım vardır: L4/A100/H100 (compute capability >= 8) üzerinde <code>BF16</code> tek başına kaya gibi sağlam çalışır. Ücretsiz Colab T4 (CC 7.5) üzerinde ise <code>FP16</code> kullanılır ve çok küçük gradient değerlerinin sıfıra yuvarlanıp kaybolmasını (underflow) önlemek için <code>torch.amp.GradScaler</code> devreye girer: <code>scaler.scale(loss).backward()</code> → <code>scaler.unscale_(optimizer)</code> → <code>clip_grad_norm_</code> → <code>scaler.step(optimizer)</code> → <code>scaler.update()</code>."
      ],
      bullets: [
        {
          label: "Dataset (__len__ & __getitem__):",
          text: "Ham metni veya token dizisini indeksle erişilebilir <code>(input_ids, target_ids)</code> çiftlerine dönüştüren ince bir adapter/wrapper sınıfı."
        },
        {
          label: "DataLoader:",
          text: "Batch oluşturma, epoch başında karıştırma (<code>shuffle=True</code>), paralel veri hazırlama ve <code>collate_fn</code> ile farklı uzunluktaki cümleleri padding ekleme görevini üstlenir."
        },
        {
          label: "torch.amp.autocast:",
          text: "Matris çarpımlarını otomatik olarak <code>FP16</code>/<code>BF16</code>'ya indirirken, <code>LayerNorm</code> ve <code>CrossEntropyLoss</code> gibi sayısal olarak kritik işlemleri <code>FP32</code>'de tutar."
        },
        {
          label: "torch.amp.GradScaler (FP16 Only):",
          text: "T4 GPU'da <code>FP16</code> gradient'lerini geçici olarak büyütüp (scale) sıfıra yuvarlanmasını önler; ağırlık güncellemesinden önce geri küçültür (<code>unscale_</code>) ve <code>NaN/Inf</code> görürse o adımı güvenle atlar."
        }
      ],
      comparisonTable: {
        headers: ["Component", "Role", "When You Need It", "Key Detail to Remember"],
        rows: [
          ["<code>Dataset</code>", "Tek bir <code>(x, y)</code> örneğini döndürür", "Her özel veri akışında", "Token ID'lerini <code>torch.long</code> olarak döndürün"],
          ["<code>DataLoader</code>", "Karıştırır ve <code>[B, T]</code> batch paketler", "Tüm eğitim ve validation döngülerinde", "GPU'da <code>pin_memory=True</code> aktarımı hızlandırır"],
          ["<code>torch.amp.autocast</code>", "Uygun katmanları FP16/BF16 çalıştırır", "CUDA GPU eğitim ve inference'ta", "Ampere+ için <code>BF16</code>, Colab T4 için <code>FP16</code>"],
          ["<code>torch.amp.GradScaler</code>", "FP16 gradient underflow koruyucusu", "Sadece <code>FP16</code> eğitimi (ör. T4)", "<code>clip_grad_norm_</code> öncesi mutlaka <code>scaler.unscale_(opt)</code> çağırın"]
        ]
      },
      callout: {
        type: "tooling",
        title: "Run Every Piece Live in the Colab Lab",
        text: "Şimdi <strong>Colab & Tooling Lab</strong> sekmesine geçin. Hiçbir harici dosya indirmeden, hem ücretsiz Colab T4 GPU'da hem CPU'da ~3 dakikada çalışan 6 cell ile tüm bu kavramları tek tek test edecek; Cell 6'da saf PyTorch + <code>DataLoader</code> + T4-güvenli Mixed Precision kullanarak gerçek bir mini SLM eğitip kendi ürettiği metni göreceksiniz."
      },
      interactiveWidgetId: null
    }
  ],
  colabLab: {
    title: "Colab Lab B: PyTorch Essentials & Mini SLM Training from Scratch",
    summary: "Tensor shape dönüşümlerini, T4-güvenli GPU/precision kontrolünü, Autograd .grad birikmesini, nn.Module checkpoint akışını, Gradient Accumulation denkliğini ve Dataset + DataLoader + Mixed Precision ile uçtan uca mini bir SLM eğitimini harici indirme olmadan çalıştırın.",
    notebookFile: "notebooks/B_pytorch_essentials_for_slm.ipynb",
    gpuRecommendation: "Free Colab T4 GPU (or CPU — ~3 min)",
    estimatedCost: "$0 (Free Colab)",
    datasetsUsed: [
      {
        name: "PyTorch Official Tutorials",
        url: "https://pytorch.org/tutorials/",
        role: "Resmi PyTorch API ve temel eğitim kalıpları referansı"
      },
      {
        name: "Dahili Sentetik Mini Türkçe/ML Corpus",
        url: "https://pytorch.org/docs/stable/data.html",
        role: "Sıfır indirme gerektiren, her ortamda anında çalışan next-token tahmin eğitim verisi"
      }
    ],
    setupSteps: [
      "Yukarıdaki <strong>'▶ Tek Tıkla Google Colab'de Aç'</strong> veya <strong>'⬇ Hazır .ipynb Dosyasını İndir'</strong> butonuyla defteri açın (isterseniz cell'leri tek tek kopyalayıp kendi notebook'unuza da yapıştırabilirsiniz).",
      "Google Colab menüsünden <code>Runtime → Change runtime type → T4 GPU</code> seçin (tüm cell'ler CPU'da da sorunsuz çalışır, T4 GPU ile Mixed Precision akışını canlı test edebilirsiniz).",
      "Cell 1'den Cell 6'ya kadar sırayla çalıştırın; harici <code>pip install</code> veya dataset indirmesi gerekmez.",
      "Cell 6'da mini SLM'in eğitim boyunca loss düşüşünü ve ürettiği Türkçe metni inceleyip checklist maddelerini işaretleyin."
    ],
    cells: [
      {
        id: "appb-cell-1",
        title: "Step 1: Environment, Device (CPU/GPU), VRAM & T4-Safe Precision Check",
        explanation: "PyTorch sürümünü, aktif donanımı (T4 GPU veya CPU) ve T4-güvenli BF16/FP16 seçimini doğrular; 10 milyon elemanlı bir tensor'ın FP32 vs FP16/BF16 bellek boyutunu ölçer ve meşhur 'same device' hatasını kontrollü biçimde gösterir.",
        code: "import time\nfrom contextlib import nullcontext\n\nimport torch\nimport torch.nn as nn\nimport torch.nn.functional as F\nfrom torch.utils.data import Dataset, DataLoader\n\ntorch.manual_seed(42)\n\n# 1) Cihaz ve T4-güvenli precision (dtype) seçimi\ndevice = torch.device(\"cuda\" if torch.cuda.is_available() else \"cpu\")\nuse_bf16 = torch.cuda.is_available() and (torch.cuda.get_device_capability()[0] >= 8)\nuse_amp = torch.cuda.is_available()\nuse_scaler = torch.cuda.is_available() and (not use_bf16)\n\nif use_bf16:\n    amp_dtype = torch.bfloat16\nelif torch.cuda.is_available():\n    amp_dtype = torch.float16\nelse:\n    amp_dtype = torch.float32\n\nprint(f\"PyTorch sürümü : {torch.__version__}\")\nprint(f\"Aktif device   : {device}\")\nif device.type == \"cuda\":\n    cc = torch.cuda.get_device_capability(0)\n    vram_gb = torch.cuda.get_device_properties(0).total_memory / (1024 ** 3)\n    print(f\"GPU Modeli     : {torch.cuda.get_device_name(0)} (CC {cc[0]}.{cc[1]} | {vram_gb:.1f} GB VRAM)\")\nprint(f\"Seçilen dtype  : {amp_dtype} | autocast={use_amp} | GradScaler={use_scaler}\")\n\n# 2) Precision başına gerçek bellek ölçümü (10M elemanlı tensor)\nn_elems = 10_000_000\nprint(\"\\n--- 10M Elemanlı Tensor Bellek Kıyası ---\")\nfor name, dt in [(\"FP32\", torch.float32), (\"FP16\", torch.float16), (\"BF16\", torch.bfloat16)]:\n    t = torch.empty(n_elems, dtype=dt)\n    mb = (t.numel() * t.element_size()) / (1024 ** 2)\n    print(f\"  {name:4s} ({t.element_size()} byte/sayı): {mb:5.1f} MB\")\n\n# 3) Meşhur 'same device' hatası ve .to(device) çözümü\nif device.type == \"cuda\":\n    a_gpu = torch.randn(2, 4, device=device)\n    b_cpu = torch.randn(2, 4)  # CPU'da unutulmuş tensor\n    try:\n        _ = a_gpu + b_cpu\n    except RuntimeError as err:\n        print(\"\\nBeklenen device uyuşmazlığı yakalandı ->\", str(err).splitlines()[0])\n    c_ok = a_gpu + b_cpu.to(device)\n    print(\"b_cpu.to(device) sonrası toplam shape:\", tuple(c_ok.shape), \"| device:\", c_ok.device)\nelse:\n    print(\"\\nNot: CPU modundasınız — Colab'de T4 GPU seçerseniz same-device testi de canlı çalışır.\")"
      },
      {
        id: "appb-cell-2",
        title: "Step 2: [B, T, D] Shape Reading, Multi-Head Transform & view() vs. reshape()",
        explanation: "LLM kodlarındaki en temel shape dönüşümü olan [B, T, D] → [B, H, T, head_dim] → [B, T, D] hattını çalıştırır; attention çıktısı sonrası transpose ile non-contiguous hale gelen tensor'da view() hatasını yakalayıp .contiguous().view() / .reshape() çözümlerini ve broadcasting'i doğrular.",
        code: "B, T, D = 2, 8, 64   # Batch=2, Sequence=8 token, Hidden dim=64\nH = 4                # 4 Attention head\nhead_dim = D // H    # Her head 16 boyutlu\n\nx = torch.randn(B, T, D, device=device)\nprint(f\"Başlangıç x shape      : {tuple(x.shape)} (B, T, D)\")\n\n# 1) Multi-Head için bölme: [B, T, D] -> [B, T, H, head_dim] -> [B, H, T, head_dim]\nq = x.view(B, T, H, head_dim).transpose(1, 2)\nprint(f\"Multi-Head q shape     : {tuple(q.shape)} (B, H, T, head_dim)\")\nprint(f\"transpose sonrası bitişik mi (is_contiguous)? -> {q.is_contiguous()}\")\n\n# 2) Attention (SDPA) çıktısı bellekte bitişik [B, H, T, head_dim] döner;\n#    tekrar [B, T, H, head_dim] eksenine çevirince klasik view() tuzağı ortaya çıkar!\nattn_out = q.contiguous()          # SDPA / attention çıktısını simüle eder (bellekte bitişik)\nq_back = attn_out.transpose(1, 2)  # [B, T, H, head_dim], bellekte bitişik DEĞİL!\nassert not q_back.is_contiguous()\ntry:\n    _ = q_back.view(B, T, D)\nexcept RuntimeError as err:\n    print(\"Beklenen non-contiguous view() hatası yakalandı ->\", str(err).splitlines()[0])\n\n# İki temiz çözüm: .contiguous().view(...) veya .reshape(...)\nout_contig = q_back.contiguous().view(B, T, D)\nout_reshape = q_back.reshape(B, T, D)\nassert torch.allclose(out_contig, x) and torch.allclose(out_reshape, x)\nprint(f\"Tekrar birleştirilen shape: {tuple(out_contig.shape)} | Orijinalle birebir eşit ✓\")\n\n# 3) LLM kodlarında en yaygın 2 broadcasting örneği\nbias = torch.randn(D, device=device)                   # [D]\nx_biased = x + bias                                    # [B, T, D] + [D] -> [B, T, D]\n\nrope_cos = torch.ones(T, head_dim, device=device)      # [T, head_dim]\nrope_cos_4d = rope_cos.unsqueeze(0).unsqueeze(0)       # [1, 1, T, head_dim]\nq_scaled = q * rope_cos_4d                             # [B, H, T, head_dim]\nprint(f\"Broadcasting (bias)    : {tuple(x.shape)} + {tuple(bias.shape)} -> {tuple(x_biased.shape)}\")\nprint(f\"Broadcasting (RoPE)    : {tuple(q.shape)} * {tuple(rope_cos_4d.shape)} -> {tuple(q_scaled.shape)}\")"
      },
      {
        id: "appb-cell-3",
        title: "Step 3: Autograd, .grad Accumulation (zero_grad Trap) & inference_mode()",
        explanation: "Formül yazmadan Autograd'ın .grad değerini nasıl hesapladığını, zero_grad() unutulduğunda gradient'lerin nasıl üst üste biriktiğini ve inference sırasında torch.inference_mode() bloğunun graph takibini nasıl kapattığını canlı gösterir.",
        code: "# Basit bir parametre üzerinde Autograd mantığı\nw = torch.tensor([1.5], device=device, requires_grad=True)\nx_val = torch.tensor([4.0], device=device)\ny_true = torch.tensor([10.0], device=device)  # Hedef: w * 4 = 10 -> ideal w = 2.5\n\n# 1) Forward + Backward pass\npred = w * x_val\nloss = (pred - y_true).pow(2).mean()\nloss.backward()\nprint(f\"Tahmin: {pred.item():.2f} | Hedef: {y_true.item():.2f} | Loss: {loss.item():.2f}\")\nprint(f\"1. backward sonrası w.grad : {w.grad.item():.2f} (negatif -> w artırılmalı!)\")\n\n# 2) zero_grad() UNUTULURSA ne olur? PyTorch yeni gradient'i eskisinin üstüne TOPLAR!\nloss_2 = ((w * x_val) - y_true).pow(2).mean()\nloss_2.backward()\nprint(f\"zero_grad() unutulunca grad: {w.grad.item():.2f} (2 katına çıktı — birikti!)\")\n\n# 3) Temiz sıfırlama + 1 manuel güncelleme adımı\nw.grad = None  # optimizer.zero_grad(set_to_none=True) ile aynı mantık\nloss_3 = ((w * x_val) - y_true).pow(2).mean()\nloss_3.backward()\nlr = 0.02\n# In-place parametre güncellemesinde (w -= ...) inference_mode() yerine no_grad() kullanılır\nwith torch.no_grad():\n    w -= lr * w.grad\nprint(f\"1 adım sonrası yeni w      : {w.item():.4f} (ideal 2.5000 değerine yaklaştı!)\")\n\n# 4) Inference sırasında neden torch.inference_mode() kullanıyoruz?\nlin = nn.Linear(128, 128).to(device)\ninp = torch.randn(4, 32, 128, device=device)\n\nout_train = lin(inp)\nwith torch.inference_mode():\n    out_infer = lin(inp)\n\nprint(f\"\\nNormal mod çıktı requires_grad        : {out_train.requires_grad} (grad_fn={type(out_train.grad_fn).__name__})\")\nprint(f\"inference_mode() çıktı requires_grad  : {out_infer.requires_grad} (grad_fn={out_infer.grad_fn})\")"
      },
      {
        id: "appb-cell-4",
        title: "Step 4: TinySLM with nn.Module, train()/eval() Difference & state_dict Checkpointing",
        explanation: "nn.Embedding, nn.ModuleList, nn.LayerNorm, nn.Linear ve PyTorch SDPA kullanarak temiz bir TinySLM sınıfı kurar; parametre sayımını, train() vs eval() determinizm farkını ve weights_only=True ile checkpoint kaydetme/yükleme akışını doğrular.",
        code: "class MiniCausalBlock(nn.Module):\n    def __init__(self, dim: int, n_heads: int, dropout: float = 0.1):\n        super().__init__()\n        assert dim % n_heads == 0, \"dim, n_heads'e tam bölünmelidir\"\n        self.n_heads = n_heads\n        self.head_dim = dim // n_heads\n        self.dropout_p = dropout\n\n        self.ln1 = nn.LayerNorm(dim)\n        self.q_proj = nn.Linear(dim, dim, bias=False)\n        self.k_proj = nn.Linear(dim, dim, bias=False)\n        self.v_proj = nn.Linear(dim, dim, bias=False)\n        self.o_proj = nn.Linear(dim, dim, bias=False)\n        self.resid_drop = nn.Dropout(dropout)\n\n        self.ln2 = nn.LayerNorm(dim)\n        self.mlp = nn.Sequential(  # nn.Sequential: katmanları sırayla birbirine bağlar\n            nn.Linear(dim, 4 * dim),\n            nn.GELU(),\n            nn.Linear(4 * dim, dim),\n            nn.Dropout(dropout),\n        )\n\n    def forward(self, x: torch.Tensor) -> torch.Tensor:\n        b, t, d = x.shape\n        h = self.ln1(x)\n        q = self.q_proj(h).view(b, t, self.n_heads, self.head_dim).transpose(1, 2)\n        k = self.k_proj(h).view(b, t, self.n_heads, self.head_dim).transpose(1, 2)\n        v = self.v_proj(h).view(b, t, self.n_heads, self.head_dim).transpose(1, 2)\n\n        # PyTorch'un yerleşik attention fonksiyonu; is_causal=True geleceğe bakmayı engeller — detayını Chapter 01'de göreceğiz\n        attn_out = F.scaled_dot_product_attention(\n            q, k, v,\n            dropout_p=self.dropout_p if self.training else 0.0,\n            is_causal=True,\n        )\n        attn_out = attn_out.transpose(1, 2).contiguous().view(b, t, d)\n        x = x + self.resid_drop(self.o_proj(attn_out))\n        x = x + self.mlp(self.ln2(x))\n        return x\n\n\nclass TinySLM(nn.Module):\n    def __init__(self, vocab_size: int, dim: int = 96, n_heads: int = 4, n_layers: int = 2, max_seq_len: int = 64, dropout: float = 0.1):\n        super().__init__()\n        self.max_seq_len = max_seq_len\n        self.tok_emb = nn.Embedding(vocab_size, dim)\n        self.pos_emb = nn.Embedding(max_seq_len, dim)  # Chapter 01'de bunun yerine modern RoPE koyacağız!\n        self.drop = nn.Dropout(dropout)\n        self.blocks = nn.ModuleList([MiniCausalBlock(dim, n_heads, dropout) for _ in range(n_layers)])\n        self.ln_f = nn.LayerNorm(dim)\n        self.lm_head = nn.Linear(dim, vocab_size, bias=False)\n        # Weight Tying: input embedding ile output lm_head aynı weight matrisini paylaşır, parametre tasarrufu sağlar\n        self.lm_head.weight = self.tok_emb.weight\n\n    def forward(self, input_ids: torch.Tensor) -> torch.Tensor:\n        b, t = input_ids.shape\n        pos = torch.arange(t, device=input_ids.device)\n        x = self.drop(self.tok_emb(input_ids) + self.pos_emb(pos))\n        for block in self.blocks:\n            x = block(x)\n        return self.lm_head(self.ln_f(x))              # [B, T, vocab_size] ham logits\n\n\ndemo_model = TinySLM(vocab_size=128, dim=96, n_heads=4, n_layers=2, dropout=0.2).to(device)\ntotal_params = sum(p.numel() for p in demo_model.parameters())\ntrainable_params = sum(p.numel() for p in demo_model.parameters() if p.requires_grad)\nprint(f\"TinySLM Parametreleri -> Toplam: {total_params:,} | Eğitilebilir: {trainable_params:,}\")\n\n# train() vs eval() farkı (Dropout etkisi)\nsample_ids = torch.randint(0, 128, (2, 16), device=device)\ndemo_model.train()\ndiff_train = (demo_model(sample_ids) - demo_model(sample_ids)).abs().max().item()\ndemo_model.eval()\nwith torch.inference_mode():\n    out_eval_1 = demo_model(sample_ids)\n    out_eval_2 = demo_model(sample_ids)\ndiff_eval = (out_eval_1 - out_eval_2).abs().max().item()\nprint(f\"train() modunda 2 koşu farkı (Dropout aktif) : {diff_train:.6f}\")\nprint(f\"eval()  modunda 2 koşu farkı (Deterministik) : {diff_eval:.6f}\")\nassert diff_eval == 0.0\n\n# Güvenli state_dict checkpoint kaydetme ve geri yükleme\nckpt_path = \"tiny_slm_demo_ckpt.pt\"\ntorch.save(demo_model.state_dict(), ckpt_path)\nreloaded = TinySLM(vocab_size=128, dim=96, n_heads=4, n_layers=2, dropout=0.2).to(device)\nreloaded.load_state_dict(torch.load(ckpt_path, map_location=device, weights_only=True))\nreloaded.eval()\nwith torch.inference_mode():\n    ckpt_diff = (out_eval_1 - reloaded(sample_ids)).abs().max().item()\nprint(f\"Checkpoint reload max fark (0.0 olmalı)      : {ckpt_diff:.6f}\")\nassert ckpt_diff == 0.0"
      },
      {
        id: "appb-cell-5",
        title: "Step 5: CrossEntropyLoss (ignore_index=-100) & Gradient Accumulation Equivalence",
        explanation: "Next-token kaydırmasını, CrossEntropyLoss için 3D→2D düzleştirmeyi, ignore_index=-100 maskelemesini ve 2 micro-batch ile Gradient Accumulation'ın tek büyük batch ile matematiksel olarak birebir aynı gradient'i ürettiğini kanıtlar.",
        code: "vocab_v = 64\ntest_model = TinySLM(vocab_size=vocab_v, dim=32, n_heads=4, n_layers=1, max_seq_len=32, dropout=0.0).to(device)\ntest_model.eval()  # Deterministik kıyaslama için\ncriterion = nn.CrossEntropyLoss(ignore_index=-100)\n\n# 1) Next-token shift + ignore_index=-100 testi\ntokens = torch.randint(0, vocab_v, (4, 17), device=device)\nx_in = tokens[:, :-1]      # [4, 16] -> 0..15. token'lar\ny_tgt = tokens[:, 1:]      # [4, 16] -> 1..16. token'lar (hedef)\n\nlogits = test_model(x_in)  # [4, 16, 64] ham logits\nloss_plain = criterion(logits.reshape(-1, vocab_v), y_tgt.reshape(-1))\n\ny_masked = y_tgt.clone()\ny_masked[:, :4] = -100     # İlk 4 token prompt gibi maskelendi (loss'a katılmaz)\nloss_masked = criterion(logits.reshape(-1, vocab_v), y_masked.reshape(-1))\nprint(f\"Tüm token'lar loss: {loss_plain.item():.4f} | İlk 4 token -100 maskeli loss: {loss_masked.item():.4f}\")\n\n# 2) Gradient Accumulation Denkliği: 1 x Batch(4) == 2 x MicroBatch(2)\ntest_model.zero_grad(set_to_none=True)\nfull_logits = test_model(x_in)\nfull_loss = criterion(full_logits.reshape(-1, vocab_v), y_tgt.reshape(-1))\nfull_loss.backward()\ngrad_full = test_model.tok_emb.weight.grad.detach().clone()\n\ntest_model.zero_grad(set_to_none=True)\naccum_steps = 2\nmicro_bs = x_in.shape[0] // accum_steps\nfor i in range(accum_steps):\n    mb_x = x_in[i * micro_bs : (i + 1) * micro_bs]\n    mb_y = y_tgt[i * micro_bs : (i + 1) * micro_bs]\n    mb_logits = test_model(mb_x)\n    mb_loss = criterion(mb_logits.reshape(-1, vocab_v), mb_y.reshape(-1))\n    (mb_loss / accum_steps).backward()\ngrad_accum = test_model.tok_emb.weight.grad.detach().clone()\n\nmax_grad_diff = (grad_full - grad_accum).abs().max().item()\nprint(f\"Full Batch(4) vs 2x MicroBatch(2) Gradient Max Fark: {max_grad_diff:.8f}\")\nassert max_grad_diff < 1e-5, \"Gradient accumulation farkı beklenenden büyük!\"\nprint(\"Gradient Accumulation matematiksel denkliği doğrulandı ✓\")"
      },
      {
        id: "appb-cell-6",
        title: "Step 6: End-to-End Pure PyTorch Mini SLM Training (DataLoader + Mixed Precision)",
        explanation: "Dahili Türkçe/ML mini corpus üzerinde özel Dataset ve DataLoader kurar; TinySLM modelini AdamW, clip_grad_norm_ ve T4-güvenli Mixed Precision (autocast + GradScaler) ile eğitip loss düşüşünü ve üretilen örnek metni ekrana basar.",
        code: "# 1) Sıfır indirme gerektiren dahili sentetik Türkçe/ML mini corpus\ncorpus = (\n    \"PyTorch tensor şekilleri [B, T, D] kalıbıyla akar. \"\n    \"Autograd her backward adımında gradient değerlerini hesaplar. \"\n    \"Eğitim döngüsünde zero_grad çağırmak zorunludur. \"\n    \"CrossEntropyLoss her zaman ham logits bekler. \"\n    \"AdamW optimizer learning rate ve weight decay ile ağırlıkları günceller. \"\n    \"Colab T4 GPU üzerinde FP16 ve GradScaler birlikte kullanılır. \"\n    \"Ampere ve üzeri GPU kartlarında BF16 yüksek kararlılık sağlar. \"\n    \"Inference sırasında torch.inference_mode bellek tasarrufu sunar. \"\n    \"nn.Module altındaki katmanlar state_dict ile güvenle kaydedilir. \"\n    \"DataLoader örnekleri karıştırıp batch paketleri oluşturur. \"\n) * 4\n\n# Basit karakter-tabanlı vocabulary (harici tokenizer gerektirmez)\nchars = sorted(list(set(corpus)))\nvocab_size = len(chars)\nstoi = {ch: i for i, ch in enumerate(chars)}\nitos = {i: ch for i, ch in enumerate(chars)}\nencoded = torch.tensor([stoi[c] for c in corpus], dtype=torch.long)\n\n\nclass NextTokenDataset(Dataset):\n    def __init__(self, data: torch.Tensor, block_size: int = 48, stride: int = 8):\n        self.data = data\n        self.block_size = block_size\n        self.starts = list(range(0, len(data) - block_size - 1, stride))\n\n    def __len__(self) -> int:\n        return len(self.starts)\n\n    def __getitem__(self, idx: int):\n        s = self.starts[idx]\n        x = self.data[s : s + self.block_size]\n        y = self.data[s + 1 : s + self.block_size + 1]\n        return x, y\n\n\nblock_size = 48\ndataset = NextTokenDataset(encoded, block_size=block_size, stride=8)\nloader = DataLoader(\n    dataset,\n    batch_size=32,\n    shuffle=True,\n    pin_memory=(device.type == \"cuda\"),\n)\nprint(f\"Corpus: {len(corpus)} karakter | Vocab: {vocab_size} | Eğitim penceresi: {len(dataset)}\")\n\n# 2) Model, AdamW optimizer, CrossEntropyLoss ve T4-güvenli Mixed Precision\ntorch.manual_seed(42)\nlm = TinySLM(vocab_size=vocab_size, dim=96, n_heads=4, n_layers=2, max_seq_len=64, dropout=0.05).to(device)\noptimizer = torch.optim.AdamW(lm.parameters(), lr=3e-3, weight_decay=0.01)\ncriterion = nn.CrossEntropyLoss()\nscaler = torch.amp.GradScaler(\"cuda\") if use_scaler else None\n\n# 3) Standart 5 Adımlı Training Loop\nepochs = 35\nloss_history = []\nt0 = time.time()\n\nlm.train()\nfor epoch in range(1, epochs + 1):\n    epoch_loss = 0.0\n    for xb, yb in loader:\n        xb = xb.to(device, non_blocking=(device.type == \"cuda\"))\n        yb = yb.to(device, non_blocking=(device.type == \"cuda\"))\n\n        optimizer.zero_grad(set_to_none=True)\n        amp_ctx = torch.amp.autocast(device_type=\"cuda\", dtype=amp_dtype) if use_amp else nullcontext()\n        with amp_ctx:\n            logits = lm(xb)\n            loss = criterion(logits.reshape(-1, vocab_size), yb.reshape(-1))\n\n        if scaler is not None:\n            scaler.scale(loss).backward()\n            scaler.unscale_(optimizer)\n            torch.nn.utils.clip_grad_norm_(lm.parameters(), max_norm=1.0)\n            scaler.step(optimizer)\n            scaler.update()\n        else:\n            loss.backward()\n            torch.nn.utils.clip_grad_norm_(lm.parameters(), max_norm=1.0)\n            optimizer.step()\n\n        epoch_loss += loss.item()  # Asla raw loss tensor'ı değil, .item()!\n\n    avg_loss = epoch_loss / len(loader)\n    loss_history.append(avg_loss)\n    if epoch == 1 or epoch % 7 == 0 or epoch == epochs:\n        print(f\"Epoch {epoch:2d}/{epochs} | Avg Loss: {avg_loss:.4f}\")\n\nelapsed = time.time() - t0\nprint(f\"Eğitim tamamlandı ({elapsed:.1f} sn) | İlk Loss: {loss_history[0]:.4f} -> Son Loss: {loss_history[-1]:.4f}\")\nassert loss_history[-1] < loss_history[0] * 0.5, \"Loss yeterince düşmedi!\"\n\n# 4) inference_mode() ile örnek metin üretimi\n@torch.inference_mode()\ndef generate_sample(model: nn.Module, prompt: str, max_new_tokens: int = 90, temperature: float = 0.5) -> str:\n    model.eval()\n    ids = [stoi[c] for c in prompt if c in stoi]\n    idx = torch.tensor([ids], dtype=torch.long, device=device)\n    for _ in range(max_new_tokens):\n        idx_cond = idx[:, -model.max_seq_len:]\n        logits = model(idx_cond)[:, -1, :] / temperature\n        probs = F.softmax(logits, dim=-1)\n        next_id = torch.multinomial(probs, num_samples=1)\n        idx = torch.cat([idx, next_id], dim=1)\n    return \"\".join(itos[i] for i in idx[0].tolist())\n\ntorch.manual_seed(42)\nsample_out = generate_sample(lm, prompt=\"PyTorch tensor \", max_new_tokens=95, temperature=0.4)\nprint(\"\\n--- Eğitilen TinySLM Örnek Üretimi ---\")\nprint(sample_out)"
      }
    ],
    checklist: [
      { id: "appb-lab-1", text: "Cihazı (T4 GPU veya CPU), VRAM miktarını ve T4-güvenli BF16/FP16 precision seçimini doğruladım" },
      { id: "appb-lab-2", text: "[B, T, D] → [B, H, T, head_dim] dönüşümünü yaptım ve non-contiguous view() hatasının çözümünü test ettim" },
      { id: "appb-lab-3", text: "Autograd ile .grad birikmesini (zero_grad() unutulunca ne olduğunu) ve torch.inference_mode() farkını gözlemledim" },
      { id: "appb-lab-4", text: "TinySLM (nn.Module) üzerinde train()/eval() farkını ve weights_only=True ile state_dict checkpoint yüklemeyi doğruladım" },
      { id: "appb-lab-5", text: "Dataset + DataLoader + Mixed Precision ile mini SLM'i eğittim, loss düşüşünü ve üretilen örnek metni gördüm" }
    ]
  },
  exercises: [
    {
      id: "appb-ex-1",
      type: "mcq",
      difficulty: "Debugging",
      question: "Multi-Head Attention içinde <code>[B, T, D]</code> shape'indeki bir tensor'ı <code>x.view(B, T, H, head_dim).transpose(1, 2)</code> ile <code>[B, H, T, head_dim]</code> haline getirdiniz. Attention çıktısını tekrar birleştirmek için doğrudan <code>attn_out.transpose(1, 2).view(B, T, D)</code> yazdığınızda PyTorch <code>RuntimeError: view size is not compatible with input tensor's size and stride</code> hatası verdi. Bunun gerçek sebebi ve temiz çözümü nedir?",
      hint: "<code>transpose()</code> işleminin bellekteki sayıları fiziksel olarak kopyalayıp kopyalamadığını düşünün.",
      options: [
        "<code>transpose(1, 2)</code> tensor'ın toplam eleman sayısını değiştirdiği için <code>B * T * D</code> boyutu uyuşmaz; önce <code>flatten(1)</code> ile tek eksene indirilmelidir.",
        "<code>attn_out</code> üzerinde gradient takibi açıkken <code>view()</code> in-place bellek değiştiremez; bu yüzden öncesinde <code>attn_out.detach().view(B, T, D)</code> çağrılmalıdır.",
        "<code>transpose()</code> veriyi bellekte taşımaz ve tensor'ı non-contiguous yapar; arkasından <code>.contiguous().view(B, T, D)</code> veya <code>.reshape(B, T, D)</code> gerekir.",
        "<code>view()</code> yalnızca tek ekseni bölerken çalışır, iki ekseni (<code>H</code> ve <code>head_dim</code>) birleştirirken kullanılamaz; bu işlem için <code>torch.cat()</code> gerekir."
      ],
      correctIndex: 2,
      explanation: "<code>transpose()</code> yalnızca tensor'ın okuma adımlarını (stride) değiştirir, bellekte yeni bir kopya oluşturmaz. <code>view()</code> ise bellekte bitişik (contiguous) yerleşim zorunlu kıldığı için hata verir; <code>.contiguous().view(...)</code> veya <code>.reshape(...)</code> bu sorunu temizce çözer."
    },
    {
      id: "appb-ex-2",
      type: "mcq",
      difficulty: "Debugging",
      question: "Ücretsiz Google Colab T4 GPU üzerinde kendi PyTorch training loop'unuzu çalıştırdınız. İlk 20 adımda loss düzgün azalıyor ama VRAM tüketimi her adımda sürekli şişip sonunda <code>CUDA out of memory</code> hatasıyla çöküyor. Kodda <code>epoch_losses.append(loss)</code> satırını görüyorsunuz. Asıl sebep nedir?",
      hint: "<code>loss</code> saf bir Python float sayısı mıdır, yoksa Autograd geçmişine bağlı bir PyTorch Tensor'ı mıdır?",
      options: [
        "<code>optimizer.zero_grad()</code> çağrısı <code>set_to_none=True</code> olmadan yapıldığı için her adımda yeni gradient buffer'ları ayrılıp VRAM'de üst üste birikir.",
        "<code>loss</code> bir PyTorch Tensor'ıdır ve computational graph'ı canlı tutar; <code>loss.item()</code> kullanılmadığından her adımın activation'ları VRAM'de kalır.",
        "<code>DataLoader</code> içinde <code>pin_memory=True</code> açık olduğunda önceki batch'lerin input tensor'ları CUDA cache'inden silinmez ve her adımda VRAM artar.",
        "<code>CrossEntropyLoss</code> her çağrıda vocabulary boyutunda yeni bir weight tablosu kopyaladığı için döngü dışında değil, her batch'te yeniden oluşturulmalıdır."
      ],
      correctIndex: 1,
      explanation: "Autograd bağlantılı bir <code>loss</code> tensor'ını Python listesinde tutmak, o adımdaki tüm computational graph'ın garbage collector (GC) tarafından serbest bırakılmasını engeller. Loglama ve ortalama alırken daima saf Python float'ına çeviren <code>loss.item()</code> (veya GPU'da biriktirecekseniz <code>loss.detach()</code>) kullanılmalıdır."
    },
    {
      id: "appb-ex-3",
      type: "mcq",
      difficulty: "Scenario",
      question: "Bir SLM eğitiminde son katmana yanlışlıkla <code>F.softmax(logits, dim=-1)</code> eklediniz ve ortaya çıkan olasılıkları doğrudan <code>nn.CrossEntropyLoss()</code> fonksiyonuna verdiniz. Bu hata eğitimi neden ciddi biçimde bozar?",
      hint: "<code>nn.CrossEntropyLoss</code> sınıfının içinde hangi işlemin zaten yerleşik olarak bulunduğunu hatırlayın.",
      options: [
        "<code>nn.CrossEntropyLoss</code> zaten dahili olarak <code>LogSoftmax</code> uygular; softmax olasılıkları verildiğinde çift sıkıştırma oluşur ve gradient'ler boğulur.",
        "<code>F.softmax</code> çıktısı her zaman <code>float64</code> precision'a yükseldiği için <code>nn.CrossEntropyLoss</code> ile <code>dtype</code> uyuşmazlığı oluşur ve eğitim ilk adımda durur.",
        "<code>F.softmax</code> türevlenebilir bir işlem olmadığı için autograd graph'ı son katmanda kopar ve <code>loss.backward()</code> sırasında hiçbir parametreye gradient ulaşmaz.",
        "<code>nn.CrossEntropyLoss</code> yalnızca <code>ignore_index=-100</code> kapalıyken softmax olasılıklarını destekler; maskeleme aktif olduğunda ham logits gerektirir."
      ],
      correctIndex: 0,
      explanation: "PyTorch'ta <code>nn.CrossEntropyLoss</code> numerik kararlılık için <code>LogSoftmax</code> ve <code>NLLLoss</code> adımlarını içeride birleştirir. Bu yüzden dil modellerinin <code>forward()</code> metodu eğitim sırasında her zaman ham <code>logits</code> döndürmelidir; <code>softmax</code> yalnızca inference aşamasında olasılık örneklemesi yaparken uygulanır."
    },
    {
      id: "appb-ex-4",
      type: "mcq",
      difficulty: "Core",
      question: "Colab T4 GPU (Turing, compute capability 7.5) ve L4/A100 GPU (Ampere+, compute capability >= 8.0) üzerinde Mixed Precision eğitimi kurarken hangi yaklaşım doğrudur?",
      hint: "<code>FP16</code> ve <code>BF16</code> sayı aralıklarını ve donanımsal compute capability gereksinimlerini karşılaştırın.",
      options: [
        "Her iki GPU'da da yalnızca <code>torch.cuda.is_available()</code> kontrolü ile doğrudan <code>BF16</code> seçmek yeterlidir ve <code>GradScaler</code> hiçbir zaman gerekmez.",
        "T4 GPU yalnızca <code>FP32</code> destekler; <code>torch.amp.autocast</code> sadece A100 ve H100 üzerinde çalışır.",
        "L4/A100 üzerinde <code>FP16</code> zorunludur, Colab T4 ise donanımsal <code>BF16</code> hızlandırması sunar.",
        "Compute capability >= 8 olan GPU'larda <code>BF16</code> (<code>GradScaler</code> olmadan), Colab T4 gibi CC 7.5 GPU'larda ise <code>FP16</code> + <code>GradScaler</code> kullanılmalıdır."
      ],
      correctIndex: 3,
      explanation: "Ampere ve sonrası GPU'lar (compute capability >= 8) donanımsal <code>BF16</code> desteği sunar ve geniş sayı aralığı sayesinde <code>GradScaler</code> gerektirmez. Colab T4 (CC 7.5) ise donanımsal <code>FP16</code> kullanır; dar sayı aralığındaki gradient underflow riskini önlemek için <code>torch.amp.GradScaler</code> ile birlikte çalıştırılmalıdır."
    }
  ],
  keyTakeaways: [
    "LLM ve SLM kodlarında veriler <code>[B, T, D]</code> (Attention içinde <code>[B, H, T, head_dim]</code>) eksenleriyle akar; <code>transpose</code> sonrası <code>.contiguous().view(...)</code> veya <code>.reshape(...)</code> kullanmak en sık görülen shape hatasını önler.",
    "Model ve input tensor'ları aynı <code>device</code> üzerinde olmalıdır; Mixed Precision için Colab T4'te <code>FP16 + GradScaler</code>, Ampere+ GPU'larda (<code>get_device_capability()[0] >= 8</code>) ise doğrudan <code>BF16</code> tercih edilir.",
    "Autograd her <code>loss.backward()</code> çağrısında <code>.grad</code> üzerine toplama yapar — bu yüzden her adımda <code>zero_grad(set_to_none=True)</code> çağırır, loglarken <code>loss.item()</code> kullanır ve inference'ta <code>torch.inference_mode()</code> açarız.",
    "Tüm modeller <code>nn.Module</code> sınıfından türer: katman listeleri <code>nn.ModuleList</code> ile sarılır, inference öncesi <code>model.eval()</code> çağrılır ve checkpoint'ler <code>state_dict()</code> + <code>weights_only=True</code> ile saklanır.",
    "Standart 5 adımlı training loop (<code>zero_grad</code> → <code>forward</code> → <code>CrossEntropyLoss</code> → <code>backward</code> + <code>clip_grad_norm_</code> → <code>optimizer.step</code>) her eğitim kütüphanesinin temel motorudur; <code>CrossEntropyLoss</code> her zaman ham <code>logits</code> bekler.",
    "VRAM daraldığında <code>(loss / accum_steps).backward()</code> ile 2 satırda Gradient Accumulation kurabilir, <code>Dataset</code> + <code>DataLoader</code> ve <code>torch.amp.autocast</code> ile eğitimi temiz ve hızlı hale getirebilirsiniz."
  ]
};
