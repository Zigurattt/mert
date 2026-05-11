## Hedef

Belge üretim sihirbazını, **aynı uzmanlık/alt alandaki önceki belgelerin, duruşma kayıtlarının, içtihatların ve notların** seçilip yeni belgeye atıf olarak gömülebildiği **katmanlı bir bağlam sistemine** dönüştürmek. Her yeni belge önceki belgelere `[B#]`, içtihatlara `[E#]`, duruşmalara `[K#]`, notlara `[N#]` ile referans verir. Tüm ilişkiler **animasyonlu nöral graf** olarak görünür ve aynı görsel ana sayfadaki "Avukatın iş yükünü sıfıra indiren sistem" bölümüne de yerleşir. AI tüketimi minimumda — sadece üretim adımında tek çağrı, bağlam derlemesi tamamen istemcide/SQL ile yapılır.

## 1. Yeni: Katmanlı Bağlam Merkezi (`ContextHubPanel`)

`src/components/legal-tools/ContextHubPanel.tsx` (yeni). Sihirbazda `AutoPrecedentAssistant` + `HearingCitationPanel` yerine **tek birleşik akordion** olarak konumlanır. 4 sekme:

1. **İçtihat** — mevcut `AutoPrecedentAssistant` yeniden kullanılır (değişiklik yok).
2. **Duruşma kayıtları** — mevcut `HearingCitationPanel` yeniden kullanılır.
3. **Önceki Belgeler** — yeni `PriorDocumentsPanel`. `documents` tablosundan **aynı `client_id` veya aynı `case_file_id`** + (yoksa) **aynı `specialization` + `subSpecialization`** filtresiyle son 30 belgeyi listeler. Seçilenler `selectedPrecedents` dizisine `documentId: "seed-prior-{id}"`, `court: "Önceki Belge #N"`, `title`, `summary` (ilk 400 karakter) olarak eklenir.
4. **Notlar / Olgular** — `case_file_notes` (varsa) + serbest yapıştırma alanı; `seed-note-{id}` ile aynı şemaya enjekte edilir.

Tek seçim listesi (`selectedPrecedents`) üç kaynak için ortak — mevcut `seed-hearing-` prefix mantığı korunur, `seed-prior-` ve `seed-note-` eklenir. `AutoPrecedentAssistant`'taki "skip if startsWith seed-" kontrolüne yeni prefix'ler dahil edilir.

## 2. Edge Function: `generate-case-document` güncellemesi

`pushPrecedent` döngüsünde kaynak tipine göre AI prompt'una farklı işaretleyici basılır:
- `seed-prior-*` → `[B{n}] Önceki belge: {title}\nÖzet: {summary}` ve "Bu davada daha önce üretilen X belgesinde 'şu talep' yapılmıştır — yeni belgede tutarlı kalın ve gerektiğinde 'işbu talebimizin dayanağı …' diyerek atıf yapın." talimatı.
- `seed-hearing-*` → `[K{n}] Duruşma kaydı …`
- `seed-note-*` → `[N{n}] Müvekkil notu …`
- diğerleri → mevcut `[E{n}]` içtihat formatı.

Tek AI çağrısı, ek token: ortalama +400 token. Embed çağrısı **yok**.

## 3. Animasyonlu Nöral Graf (`DocumentNeuralGraph`)

`src/components/legal-tools/DocumentNeuralGraph.tsx` — saf SVG, animasyon `framer-motion` (zaten projede). Merkez düğüm = üretilen belge; çevresinde içtihat / duruşma / önceki belge / not düğümleri yarıçap üzerinde. Bağlantı çizgileri `pathLength` animasyonu ile akıyor (sürekli kayan dash). Hover'da düğüm yakalar, tıklayınca ilgili sekmeye scroll eder. Performans: max 24 düğüm; üzerinde "+N daha" rozeti.

İki kullanım:
- **Sihirbaz `result` adımı** — üst kısımda 220px yüksek graf; başlık: "Bu belge kimlerle bağlantılı".
- **Sihirbaz `fill` adımı** — bağlam merkezinin yanında küçük (160px) önizleme; seçim ekledikçe düğüm ışıyarak büyür.

## 4. Ana sayfa entegrasyonu

`DocumentAutomationShowcase.tsx`:
- Sağdaki "Örnek: İşe İade Davası" kartının altına yeni `<DocumentNeuralGraph demo />` (sahte 6 düğümlü statik veri) konur — sürekli akan bağlantılarla "Nöral bağlam motoru" başlığı altında.
- Yeni HIGHLIGHT kartı: "Katmanlı Bağlam — duruşma + içtihat + önceki belge tek belgede".

## 5. Veri & sorgu

- `documents` tablosundan listeleme: mevcut `DocumentHistoryList` query mantığı yeniden kullanılacak; tek RPC/select, 30 satır, no embed.
- `case_file_hearings` zaten kullanılıyor.
- `case_file_notes` tablosu yoksa o sekme "Serbest metin yapıştır" şeklinde gösterilir (DB değişikliği yok).

## 6. Token/maliyet kontrolü

- Bağlam derlemesi tamamen client-side; AI yok.
- Üretimde tek çağrı; ek bağlam karakter sınırı: önceki belge başına 400, duruşma 500, not 300 karakter ile kırpılır (`generate-case-document` içinde).
- Embedding/semantik arama eklenmez — yalnızca SQL filtresi.

## 7. Teknik dosya değişiklikleri

| Dosya | Değişiklik |
|---|---|
| `src/components/legal-tools/ContextHubPanel.tsx` | yeni — 4 sekmeli birleşik panel |
| `src/components/legal-tools/PriorDocumentsPanel.tsx` | yeni — önceki belge seçimi |
| `src/components/legal-tools/NotesContextPanel.tsx` | yeni — not / serbest metin |
| `src/components/legal-tools/DocumentNeuralGraph.tsx` | yeni — SVG + framer-motion graf |
| `src/components/legal-tools/DocumentWizard.tsx` | `AutoPrecedentAssistant` + `HearingCitationPanel` çağrılarını `ContextHubPanel` ile değiştir, `result` ekranına graf ekle |
| `src/components/legal-tools/AutoPrecedentAssistant.tsx` | `seed-` prefix skip listesini güncelle |
| `supabase/functions/generate-case-document/index.ts` | `pushPrecedent` içinde tip-bazlı etiketleme + kırpma |
| `src/components/home/DocumentAutomationShowcase.tsx` | demo graf + yeni highlight |

DB migration **yok**. Yeni secret **yok**.

## 8. Kabul kriterleri

- Sihirbaz `fill` adımında tek "Bağlam Merkezi" akordionu görünür; 4 sekme çalışır.
- Aynı müvekkil için önceki üretilmiş bir dilekçe seçildiğinde, üretilen ihtarnamede `[B1]` referansı ve "önceki dilekçemizde …" cümlesi gözlemlenebilir.
- `result` adımında nöral graf seçilen tüm kaynakları gösterir, bağlantılar akar.
- Ana sayfadaki bölümde animasyonlu demo graf 60fps akıcı çalışır, ek API çağrısı yapmaz.
- Sıfır yeni AI çağrısı; üretim hâlâ tek `generate-case-document` çağrısıyla tamamlanır.
