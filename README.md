# Building SLMs from Scratch — Pre-train, Fine-tune & Deploy Small Language Models

Tamamen bağımsız, statik (sıfır build gerektiren) interaktif SLM eğitim platformu.
Tarayıcı `localStorage` + `here.now` Site Data cloud sync, JSON backup/restore, 12 interaktif widget, 9 ana bölüm (Bölüm 00–08) + 2 ön koşul eki (Appendix A: Essential Python for ML & SLM, Appendix B: PyTorch Essentials for LLMs & SLMs) ve 10 runnable Google Colab `.ipynb` notebook içerir.

- **Canlı Site (`here.now`):** https://dusty-mortar-4wc2.here.now/
- **GitHub Repository:** https://github.com/ersiner/enterprise-slm-academy

## Yerel Önizleme

```bash
python3 -m http.server 8080
```

Tarayıcıda `http://localhost:8080` adresini açın. (Klasik `<script>` mimarisi sayesinde doğrudan `index.html` dosyasını çift tıklayarak da açabilirsiniz.)

## `here.now` Üzerinde Yayınlama & Site Data Persistence

Bu klasör %100 statik dosyalardan (`index.html`, `assets/*`, `data/*`, `notebooks/*`, `.herenow/data.json`) oluşur:

1. `notebooks/*.ipynb` dosyaları hem statik olarak sunulur hem de her bölümün **Colab & Tooling Lab** sekmesinden tek tıkla Google Colab'de açılabilir veya indirilebilir.
2. Öğrenci ilerlemesi (tamamlanan bölümler, quiz cevapları, lab checklist'leri, kişisel notlar ve tema) tarayıcı `localStorage` alanında otomatik saklanır; üst çubuktaki **İlerleme** penceresinden JSON backup alınabilir veya native **`here.now` Site Data** (`learner_progress` collection) ile cihazlar arası cloud sync yapılabilir.

## Otomatik Doğrulama

```bash
python3 scripts/validate_course.py
```
