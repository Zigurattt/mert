# Otomatik Dava Belgesi Üretim Sistemi — 4 Fazlı Plan

Avukat dava türünü seçtiğinde, o davaya özgü tüm dilekçe/sözleşme/talep belgelerinin (boşlukları doldurulmuş, AAÜT ve UYAP uyumlu, doğru başlık-mahkeme formatlı) otomatik üretildiği bir sistem kuracağız. Avukat sadece dava + taraf bilgilerini girer; sistem hem hangi belgelerin avukat tarafından yazılacağını hem hangi belgelerin UYAP/e-Devlet/müvekkilden alınacağını ayırır ve ilkleri kendisi üretir.

Mevcut altyapı: `caseWorkflows.ts` (6 ana dava türü, ~25 alt tür, adım bazlı `requiredDocuments`), `legalServices.ts`, `petitionTemplates.ts`, `LawyerRequiredDocuments` (UYAP belge yükleme), `DocumentGenerator` sayfası, `LawyerMyCases` / `MyCaseTracker`. AI altyapısı: Lovable AI Gateway (LOVABLE_API_KEY mevcut). Bu plan üstüne genişletilecek.

---

## Faz 1 — Belge Şablon Kütüphanesi (içerik tarama + formatlama)

**Hedef:** Tüm uzmanlık alanları × alt dava türleri için "avukatın kendi yazacağı" belgelerin yapısal şablonlarını oluşturmak.

- Yeni klasör: `src/constants/documentTemplates/` — uzmanlık alanı bazlı dosyalar:
  - `aile.ts` (boşanma — anlaşmalı/çekişmeli, nafaka, velayet, mal rejimi, tedbir)
  - `is.ts` (işe iade, kıdem-ihbar, fazla mesai, mobbing, hizmet tespiti)
  - `icra.ts` (genel haciz, kambiyo, ipotek/rehin, kira, itirazın iptali/kaldırılması)
  - `ceza.ts` (şikayet dilekçesi, savunma, müdafi beyanı, itiraz, tazminat — CMK 141)
  - `idare.ts` (iptal, tam yargı, vergi, yürütme durdurma)
  - `ticaret.ts` (alacak, menfi tespit, tasarrufun iptali, şirket genel kurul iptali)
  - `tuketici.ts`, `gayrimenkul.ts`, `miras.ts`, `kira.ts`, `tazminat.ts`, `bilisim.ts`, `saglik.ts`, `sigorta.ts`, `vergi.ts`, `insaat.ts`
- Her şablon TypeScript objesi:
  ```ts
  {
    id, title, category, subType,
    requiredFields: [{ key, label, type, validation, example, source: 'lawyer'|'client'|'uyap'|'edevlet' }],
    sections: [{ heading, body }],   // {{placeholder}} sözdizimi
    legalBasis: ['HMK 119', 'TMK 166', ...],
    courtType, attachments: [...],
    aiPromptHint: '...'             // Faz 3 için
  }
  ```
- Tarama: Resmi kaynaklara (`adalet.gov.tr`, `uyap.gov.tr`, TBB, Yargıtay, Mevzuat.gov.tr, baroların örnek dilekçeleri, KGK örnek sözleşmeler) `code--fetch_website` ile erişilip her belge türünün zorunlu unsurları (HMK 119, CMK, İİK 58, İYUK 3 gibi maddelerle uyumlu başlıklar) çıkarılır. Çıktı yukarıdaki şablon dosyalarına kodlanır. Toplam ~120-150 belge türü hedeflenir.
- `caseWorkflows.ts` içindeki `WorkflowStep.requiredDocuments` her bir belge ID'sine `templateId` ile bağlanır (yeni opsiyonel alan: `generableTemplates: string[]`).
- Belge kaynak ayrımı: `source: 'uyap'` (Vekâlet kaydı, tensip, taraf sorgu — sadece "yükle" akışı, halihazırdaki `LawyerRequiredDocuments` tetiklenir), `source: 'edevlet'` (nüfus, adres, SGK), `source: 'client'` (tapu, sözleşme), `source: 'lawyer'` (sistem üretir).

## Faz 2 — Veritabanı + İş Akışı Entegrasyonu

- Yeni tablolar (migration):
  - `case_document_templates` — yukarıdaki TS şablonlarının runtime versiyon takibi (admin'in canlıda güncelleyebilmesi için; ilk seed TS dosyalarından).
  - `generated_case_documents` — `case_listing_id` / `lawyer_case_file_id` / `appointment_id` referanslı, `template_id`, `field_values jsonb`, `content_html`, `content_md`, `version`, `status` (`draft`|`finalized`|`signed`), `created_by`, `ai_model`, `ai_tokens`. RLS: sadece davayla ilişkili avukat ve müvekkil okuyabilir; üretim yalnızca avukat.
  - `document_field_collection` — eksik alanların avukat/müvekkilden hangi formla istendiğini tutar (müvekkilden bilgi talebi akışıyla bağlanır — mevcut `request_documents_from_client` RPC'si).
- `useCaseDocuments(caseId)` hook'u — şablonları workflow adımına göre listeler, üretilenleri/üretilmemişleri gösterir.

## Faz 3 — AI Üretim Motoru (Lovable AI Gateway)

- Edge function: `supabase/functions/generate-case-document/index.ts`
  - Girdi: `{ templateId, caseId, fieldValues, tone, lawyerProfile }`
  - JWT doğrulama + yetki: avukat o davanın sahibi mi (`is_lawyer_for_case_file` benzeri RPC).
  - Sistem prompt'u: "Türk hukuku, AAÜT uyumlu, HMK/CMK/İİK madde referansları, resmi dilekçe formatı, belgenin zorunlu unsurları (HMK 119/CMK 158 vb), uydurma içtihat yasak, sadece verilen olgulardan hareket et" — şablonun `legalBasis` ve `aiPromptHint` alanları enjekte edilir.
  - Model: `google/gemini-3-flash-preview` (varsayılan, hızlı/çevik) + opsiyonel `google/gemini-2.5-pro` ("uzun dilekçe" / karmaşık ceza savunması için kullanıcı seçebilir).
  - Streaming SSE; ön yüzde token-by-token render.
  - Çıktı şablon `sections`'ı doldurur, eksik veriler `[ALAN: …]` etiketiyle açık bırakılır → ön yüzde kırmızı vurgu.
  - Rate-limit (429) ve credit (402) hataları toast olarak yüzeylenir.
- Frontend: `DocumentGenerator` sayfasına yeni 3. tab — **"Dava Belgesi Üretici"** (otomatik mod). Aynı zamanda `LawyerMyCases` → dava detayında "Belgeleri Otomatik Hazırla" butonu, bir wizard açar:
  1. Şablon seç (workflow adımına göre filtrelenmiş)
  2. Alanları doldur (zaten `case_party_info`, `lawyer_financial_profiles`, `case_listings` ve mevcut UYAP belgelerinden okunan değerler ön-doldurulur — boş kalan alanlar için müvekkile tek tıkla "Bilgi Talep Et")
  3. AI üret → düzenle (`RichTextEditor`) → kaydet/PDF (mevcut `window.print()` Türkçe destekli akış).
- "UYAP/e-Devlet'ten alınacaklar" ayrı kart olarak listelenir (üretilmez, sadece yükleme/checklist).

## Faz 4 — Panel Sayfaları + Ana Sayfa Vitrin

- Yeni avukat sayfası: `src/pages/LawyerDocumentAutomation.tsx` (sidebar'a "Belge Otomasyonu" eklenir) — tüm aktif davalar listelenir, her biri için "kaç belge üretildi / kaç eksik / kaç müvekkil bilgisi bekliyor" özet kartları.
- `LawyerMyCases` dava detayına "Belgeler" sekmesi (üretilen + bekleyen + UYAP yüklenecek).
- Müvekkil panelinde `ClientCases` → "Avukatım Sizden Şunları İstedi" kutusu (mevcut request_documents_from_client ile birleşir).
- **Ana sayfa vitrin** (`src/components/home/`): yeni belirgin section `DocumentAutomationShowcase.tsx` — `Home.tsx`'te `InteractiveDemoShowcase` ile `PlatformShowcase` arasına yerleştirilir. İçerik:
  - Sol: animasyonlu "Avukat dava türünü seçer → form doldurur → 12 belge 8 saniyede hazır" timeline
  - Sağ: canlı mini demo (örnek boşanma davası — placeholder doldurulurken metin canlı yazılıyor görünümü, mock; gerçek AI çağrısı yapmaz, marketing amaçlı).
  - Alt: "Sistemin sizin için yaptıkları" listesi (12+ uzmanlık alanı, 150+ şablon, AAÜT uyumlu vs).
- `InteractiveDemoShowcase` içindeki `SidebarMockPanels` → yeni "Belge Otomasyonu" mock paneli eklenir.

---

## Teknik Notlar

- AI sadece edge function üzerinden çağrılır; client'a key sızdırılmaz.
- Şablonlar TS sabit + DB versiyonlu — admin paneli ileride canlı güncelleme için.
- Üretilen tüm belgeler `generated_case_documents` ile audit edilir; KVKK için 5 yıl saklama.
- Hukuki uyarı banner'ı her üretilen belgenin başına: "AI taslağıdır; avukat incelemesi zorunludur" (mevcut `ai-regulatory-framework` memory'siyle uyumlu).
- Test verisi için Faz 1 başında 3 örnek tam şablon (boşanma dilekçesi, işe iade, genel haciz takibi) ile pilot; sonra ölçeklenir.

---

## Faz Sırası

1. **Faz 1**: Şablon kütüphanesi (en yoğun iş — internet taraması + 1000 şablon kodlaması, parça parça verilebilir)
2. **Faz 2**: DB migration + workflow bağlama
3. **Faz 3**: Edge function + wizard UI + AI entegrasyonu
4. **Faz 4**: Panel sayfaları + ana sayfa vitrin

Her fazın sonunda gözden geçirme yapılır. Onaylarsan Faz 1 ile başlıyorum (önce 15 uzmanlık alanı için şablon iskeletini ve 3 pilot şablonun tam içeriğini hazırlarım, ardından kalan şablonları batch'ler halinde dolduracağım).