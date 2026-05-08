## Faz 4 — Belge Otomasyonu Tamamlama

Dört iş paketini sırayla uygulayacağım. Her biri bağımsız çalışır, ama hepsi DocModel hattının üstüne kurulur.

### 1) 140 Şablon Toplu İçe Aktarım
- `src/constants/documentTemplates/` altına yeni uzmanlık dosyaları:
  `idare.ts`, `ticaret.ts`, `gayrimenkul.ts`, `miras.ts`, `tuketici.ts`, `kira.ts`, `saglik.ts`, `sigorta.ts`, `vergi.ts`, `insaat.ts`, `bilisim.ts`, ek `aile2.ts`, `is2.ts`, `icra2.ts`, `ceza2.ts`.
- Her şablon: `id`, `title`, `category`, `specialization`, `legalBasis`, ~5-10 `requiredFields`, ~4-8 `sections`, `aiPromptHint`.
- `index.ts` tüm dosyaları import edecek (registerTemplates lazy çağrılır).
- Hedef: toplam **150+** şablon, mevcut tip sözleşmesini bozmadan.

### 2) Sayfalı Belge Önizleme (Sonuç Adımı)
- Yeni bileşen: `src/components/legal-tools/DocumentPreviewPager.tsx`.
- A4 sayfa simülasyonu (210×297 mm @ 96 DPI ≈ 794×1123 px), 2.5 cm marj, Times New Roman 12pt.
- DocModel bloklarını sayfaya akıt; içerik taşarsa otomatik **page-break** (yükseklik ölçen `useLayoutEffect` + DOM ölçümü; pratik yaklaşım: bloğu ekle, scrollHeight > sayfa yüksekliği ise yeni sayfaya taşı).
- Sayfa numarası, üst/alt çubuk; yakınlaştırma (50/75/100/125%) ve ileri/geri sayfa kontrolleri.
- `DocumentWizard` Adım 3'te indirme butonlarının üstüne entegre.

### 3) DocModel Şema Doğrulama + Anlaşılır Hata Raporlama
- Yeni dosya: `src/lib/documents/docModelSchema.ts` — Zod ile `DocModel` şeması (heading/paragraph/list/table/signature/banner/pageBreak), `DocRun` ile alignment/level kısıtları.
- `validateDocModel(model)` → `{ ok: true } | { ok: false, issues: HumanIssue[] }`.
  Her sorun için: `path` (örn. "blocks[3].runs[0].text"), `message` (TR), `severity` (`error|warn`), `hint` (nasıl düzeltilir).
- Edge function (`generate-case-document`): tool args parse sonrası `safeParse`; başarısızsa AI'dan tek seferlik retry (hata listesini prompt'a koyarak), yine başarısızsa `plainTextToDocModel` fallback + `validation_warnings` döner.
- Frontend: `DocumentWizard` üretim sonrası warning varsa `Alert` ile listeler (toggleable detay).

### 4) Sürümleme + İndirme Geçmişi
- DB değişiklikleri (migration):
  - `generated_case_documents` üzerine `version int default 1`, `parent_document_id uuid null`.
  - Yeni tablo `document_versions` (snapshot bazlı: `id, document_id, version, doc_model jsonb, content_html, created_by, created_at`).
  - Yeni tablo `document_downloads` (`id, document_id, format text, downloaded_by uuid, downloaded_at, byte_size int`).
  - RLS: tüm okuma/yazma yalnızca belgeyi oluşturan avukata (mevcut `lawyer_id` üzerinden); admin görebilir.
  - Trigger: `generated_case_documents` UPDATE sonrası eski satırın snapshot'ını `document_versions`'a yazar; UPDATE'te `version = version + 1`.
- `exportService` her başarılı indirme sonrası `document_downloads` insert eder (format + bayt sayısı).
- UI: `LawyerDocumentAutomation` sayfasına "Geçmiş" sekmesi — her belgenin sürüm listesi, her sürümü "Önizle / İndir / Geri yükle" butonları; indirme geçmişi alt tablo.

### Teknik Notlar
- Sayfa kırılımında performans: blok başına ölçüm O(n); 50+ bloklu belgelerde iyi ölçüm.
- Zod çıktısı edge function'da Deno uyumlu (npm:zod@3) ile çalışır.
- Versiyon geri yükleme aslında yeni bir UPDATE → otomatik yeni versiyon yaratır (lineer geçmiş, branch yok).
- Mevcut Phase 3.5 hattı (DOCX/PDF/UDF) değişmez; sadece tetikleyici noktalara hook eklenir.

Sıra: 1 → 3 → 2 → 4 (şablonlar genişlik, doğrulama edge function'ı stabilize eder, önizleme UI ile gelir, geçmiş en son DB değişikliklerini içerir).
