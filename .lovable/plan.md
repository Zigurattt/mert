# Otomatik Dava Belgesi Üretici — Emsal Entegrasyonu & Şablon Görsel Yenilemesi

Amaç: Dilekçe seçildiği anda ilgili Yargıtay/Danıştay emsalleri otomatik çekilsin, hangi bölüme nasıl ekleneceği animasyonlu bir kart ile gösterilsin; şablon önizlemeleri kategoriye göre görsel olarak farklılaşsın; küçük UX/yazım hatalarını düzeltelim.

## 1) Belge Üretici Pop-up — Otomatik Emsal Asistanı

**Yer:** `src/components/legal-tools/DocumentWizard.tsx`, `step === "fill"` ekranı, alanların **hemen yukarısı**.

**Yeni bileşen:** `src/components/legal-tools/AutoPrecedentAssistant.tsx`
- Şablon seçilir seçilmez `useEffect` ile MCP'ye sorgu atar (`searchBedestenUnified` — `tools.ts`):
  - `query = [tpl.title, tpl.specialization, tpl.subSpecialization, tpl.legalBasis[0]].join(" ")`
- Loader animasyonu: "🔎 Yargı MCP'den emsal taranıyor…" + dönen `Sparkles` + framer-motion benzeri Tailwind `animate-pulse` / `animate-fade-in`.
- Sonuç hazır olunca otomatik **şerit kart**: 
  - "✨ Şablonunuz için **5 emsal karar** bulundu — savunmanızı güçlendirmek için aşağıdaki bölümlere otomatik atıf yapabiliriz" başlığı.
  - Her emsal için satır: mahkeme + esas/karar no + tarih + 1 satır özet, ek: hangi bölüme gideceğine dair etiket (heuristik):
    - `HUKUKİ NEDENLER` → bütün kararlar
    - `AÇIKLAMA` → en güncel 2 karar
    - `EMSAL KARARLAR / KAYNAKÇA` → hepsi
  - Sağda: ⭐ Favorile (sync — `favorites.ts addFavorite`), 👁 Önizle (`DecisionDetailDialog`), ☑ Seç (state'e ekler).
- "Hepsini seç" + "Manuel seç" butonu; seçilenler `selectedPrecedents` state'ine yazılır → mevcut `handleGenerate` payload'ı zaten bunu gönderiyor.
- Kart açılır/kapanır (`Collapsible`) — varsayılan açık, başlık animasyonlu.
- Eski `precedents` ayrı adımı opsiyonel hale getirilir: artık fill ekranı içinde göründüğü için "İçtihat Bağlamına Geç" butonu yerine direkt "AI ile Üret" gösterilir; "Detaylı seçim" linki tıklanınca `PrecedentContextStep` adımına gider (geri uyumluluk).

**Edge function güçlendirme** (`supabase/functions/generate-case-document/index.ts`):
- Prompt'a şu yönerge eklenir: "Verilen `selectedPrecedents` listesini AÇIKLAMA bölümünde olayla bağlantılı olarak (`[K1]`, `[K2]` ile) ve HUKUKİ NEDENLER bölümünde dayanak olarak kullan; ayrıca KAYNAKÇA başlığında tam künyeyi listele." — zaten kısmen var, "AÇIKLAMA içine de yerleştir" bölümü güçlendirilecek.

## 2) Şablon Önizleme Görsellerini Çeşitlendir

**Dosya:** `src/components/legal-tools/TemplatePreviewDialog.tsx`

- `tpl.category` bazında tema haritası ekle:
  ```
  dilekce      → indigo başlık, ⚖
  ihtarname    → amber başlık, ✉
  sozlesme     → emerald başlık, 📜
  sikayet      → red başlık, 🛡
  itiraz       → purple başlık, ↺
  takip_talebi → slate başlık, 💼
  beyan        → teal başlık, 🗣
  tutanak      → cyan başlık, 📝
  vekaletname  → rose başlık, 🖋
  ```
- Her tema farklı: H1 üst rengi, üst sol köşe ikonu, watermark metni ("İHTARNAME / DİLEKÇE / SÖZLEŞME"), `meta` şerit rengi.
- Sarı banner küçültülecek: `font-size: 8.5pt`, padding azalt, metin: `(Önizleme — örnek niteliğindedir, üretimde müvekkil bilgileriyle güncellenir)` (parantezli, "sarı" kelimesi geçmiyor; arka plan nötr `#F3F4F6`, sol kenar 3px primary border).
- Watermark "ÖRNEK / TASLAK" `opacity 0.04` → kategoriye göre kelime değişir.

## 3) Kart Başlığı / Badge Düzeltmesi (Dilekçe, İhtarname…)

**Dosya:** `src/components/legal-tools/DocumentWizard.tsx` (her iki Tab içinde sağ üstteki `<Badge>{tpl.category}</Badge>`)

- Yeni helper `src/constants/documentTemplates/categoryLabels.ts`:
  ```
  dilekce → "Dilekçe", ihtarname → "İhtarname", sozlesme → "Sözleşme",
  sikayet → "Şikayet", beyan → "Beyan", itiraz → "İtiraz",
  takip_talebi → "Takip Talebi", tutanak → "Tutanak", vekaletname → "Vekaletname"
  ```
- Tüm `{tpl.category}` görünüm yerlerinde `categoryLabel(tpl.category)` kullan (DocumentWizard, CaseDocumentPreviewCard, TemplatePreviewDialog, LawyerDocumentAutomation).

## 4) Alt Alan (subSpecialization) Eşleşmeleri

**Dosyalar:** `src/constants/documentTemplates/aile.ts`, `is.ts`, `icra.ts`, `ceza.ts`, `idare.ts`, `ticaret.ts`, `gayrimenkul.ts`, `miras.ts`, `tuketici.ts`, `kira.ts`, `saglik.ts`, `sigorta.ts`, `vergi.ts`, `insaat.ts`, `bilisim.ts`, `bulk.ts`, `bulk2.ts`, `genel.ts`.

- Eksik `subSpecialization` alanları doldurulacak. Ölçek büyük olduğundan **otomatik script** ile (heuristik: title içinde "boşanma"→"Boşanma", "nafaka"→"Nafaka", "kıdem"→"Kıdem-İhbar" vs.). Script `tools/fill-subspec.mjs` lokal çalıştırılır, çıktı dosyalara yazılır; manuel gözden geçirme gerektirenler için TODO yorum bırakılır.
- Wizard alt-alan filtresi zaten alt alanı kullanıyor, dolu olunca otomatik aktifleşir.

## 5) Favoriler Sync (Asistan + Wizard)

- `AutoPrecedentAssistant` ve `PrecedentContextStep` aynı `favorites.ts` API'sini kullanır.
- Asistan kartında ⭐ ikonu favori durumunu yansıtır; toggle Supabase'e yazar (cihaz etiketi otomatik).

## 6) Animasyon Detayları

- Asistan giriş: `animate-fade-in` + `animate-scale-in`.
- Loader: `Sparkles` `animate-spin` + ardışık 3 nokta CSS keyframe.
- "Bulundu" durumu: emerald şerit `animate-fade-in`, her satır 60ms gecikmeli `staggered` (Tailwind `[animation-delay:60ms]` inline style ile).
- Bölüm yerleşim önizleme yazısı (örn. "→ HUKUKİ NEDENLER bölümüne `[K3]` olarak yerleştirilecek") küçük badge.

## 7) Teknik Detaylar (özet)

```text
src/
  components/legal-tools/
    AutoPrecedentAssistant.tsx        (yeni)
    DocumentWizard.tsx                (fill step üstüne asistan, badge label)
    TemplatePreviewDialog.tsx         (kategori temaları, banner küçültme)
    CaseDocumentPreviewCard.tsx       (badge label kullanımı)
  constants/documentTemplates/
    categoryLabels.ts                 (yeni)
    *.ts                              (subSpecialization doldurma — script destekli)
  lib/yargi-mcp/
    autoSuggest.ts                    (yeni — şablona göre query üretici)
supabase/functions/
  generate-case-document/index.ts     (AÇIKLAMA içine emsal yerleştirme prompt güçlendirmesi)
```

DB değişikliği yok; mevcut `selectedPrecedents` payload'ı yeniden kullanılır.

## Onay Sonrası Sıra

1. `categoryLabels.ts` + tüm görüntüleme yerleri.
2. `TemplatePreviewDialog` kategori temaları + banner küçültme.
3. `AutoPrecedentAssistant` bileşeni + Wizard fill step entegrasyonu + animasyonlar.
4. `generate-case-document` prompt güçlendirme.
5. Alt alan doldurma scripti + manuel gözden geçirme.

Onaylarsan sırayla uygulayıp her adımda kısa özet veririm.