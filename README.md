# Enterprise SLM Academy (2026 SOTA) — Standalone Self-Learning Course Site

Tamamen bağımsız, statik (sıfır build gerektiren) interaktif eğitim platformu.
Tarayıcı `localStorage` kalıcılığı, JSON yedekleme/geri yükleme, 11 etkileşimli bileşen, 9 bölüm ve 8 indirilebilir Google Colab `.ipynb` defteri içerir.

## Yerel Önizleme

```bash
cd /home/antigravity/enterprise-slm-academy
python3 -m http.server 8080
```

Tarayıcıda `http://localhost:8080` adresini açın. (Klasik `<script>` mimarisi sayesinde doğrudan `index.html` dosyasını çift tıklayarak da açabilirsiniz.)

## `here.now` Üzerinde Yayınlama

Bu klasör %100 statik dosyalardan (`index.html`, `assets/*`, `data/*`, `notebooks/*`) oluştuğu için doğrudan `here.now` üzerinde yayınlanmaya hazırdır:

1. Yayınlanacak klasör: `/home/antigravity/enterprise-slm-academy`
2. İçerideki `notebooks/*.ipynb` dosyaları statik dosya olarak sunulur; öğrenciler her bölümün **Colab & Tooling Labı** sekmesinden tek tıkla indirebilir veya hücreleri panoya kopyalayabilir.
3. Öğrenci ilerlemesi (tamamlanan bölümler, quiz yanıtları, lab kontrol listeleri, kişisel notlar ve tema) tarayıcı `localStorage` alanında otomatik saklanır; üst çubuktaki **İlerleme** penceresinden JSON yedek alınabilir veya isteğe bağlı bir uzak JSON PUT endpoint'i (ör. `here.now` Drive) bağlanabilir.

## Otomatik Doğrulama

```bash
python3 scripts/validate_course.py
```
