
# Faz 5 — Belge Otomasyonu UX & Kapsam Genişletme

Bu faz sadece görselleri değil, sihirbazın iş akışını da yeniden düzenler. Dört blok halinde ilerleyeceğiz: (A) UX/scroll düzeltmeleri ve "AI / Sisteme Yükle" ayrımı, (B) ana hukuk alanı + alt alan tabanlı seçim mimarisi, (C) Müvekkil 360'ta ikili sütunlu önizleme, (D) ~20 ana hukuk alanı × alt alanlar için internetten örnek tarayarak kapsamlı şablon koleksiyonu.

## A) Sihirbaz UX & Scroll Düzeltmeleri

Hatalar:
- "Belge sihirbazı" diyaloğunda dilekçe listesi ve form adımı dikey kaydırılamıyor (ScrollArea üst Dialog yüksekliğine kilitlenmiş, max-h-[90vh] üst sınır ScrollArea'nın iç akışını ezmiyor).
- Sonuç adımındaki A4 önizlemesi kendi içinde kaydırılamıyor.

Yapılacak:
- `DocumentWizard.tsx` DialogContent: `flex flex-col` + `min-h-0` + ScrollArea'ya `h-full` + `overflow-y-auto` (Radix ScrollArea Viewport'a min-h-0 zorla).
- `DocumentPreviewPager` etrafına `max-h-[60vh] overflow-auto` sarmalayıcı.
- Form adımında uzun textarea'lar için `Tab` ile sıradaki alana atlama, ve "Üret" butonu sticky-footer (zaten ayrı ama ScrollArea içeride takılıyor — düzeltilecek).

## B) Ana Hukuk Alanı + Alt Alan Tabanlı Seçim

Bugün üst filtre "Uzmanlık alanı" tek seviyeli. Yeni model:

```
[ Ana Hukuk Alanı ▼ ]   [ Alt Alan ▼ ]   [ Belge Türü filtreleri… ]
   Aile Hukuku           Boşanma
                         Velayet
                         Nafaka
```

Ana alanlar `LEGAL_SERVICES` anahtarlarından (Aile, İş, Ceza, İcra-İflas, İdare, Vergi, Ticaret, Gayrimenkul, Miras, Tüketici, Kira, Sağlık, Sigorta, İnşaat, Bilişim, Borçlar, Sermaye Piyasası, Fikri Mülkiyet, Spor, Çevre, Enerji…) türetilir. Alt alanlar `LEGAL_SERVICES[ana]` listesinden gelir.

Şablon sınıflandırması zenginleştirilir:
```ts
DocumentTemplate {
  productionMode: 'ai' | 'upload';     // YENİ: AI ile mi üretilecek yoksa kaynaktan mı yüklenecek
  uploadHints?: { source: 'uyap'|'edevlet'|'noter'|'tapu'|'sgk'|'mahkeme'|'client'|'banka';
                  fileTypes: string[]; description: string; };
  subSpecialization?: string;          // Alt alan etiketi (LEGAL_SERVICES servis adı ile uyumlu)
  order?: number;                      // Sıralama
  tags?: string[];                     // 'fatura', 'tutanak', 'beyan' vb.
}
```

Sihirbazda iki sekme:
- **AI ile Üret** → `productionMode = 'ai'` şablonlar; tıklanınca form adımı.
- **Sisteme Yükle** → `productionMode = 'upload'` şablonlar; tıklanınca dosya yükleme kartı (storage `case-documents` bucket'ı, mevcut `useSecureUpload` hook'u).

CaseDocumentPreviewCard'a aktif ana alan + alt alan eşlemesi (mevcut `CASE_TO_SPECIALIZATIONS` haritası alt alan kırılımıyla genişletilir; dava türü değiştirilince üst filtreler otomatik seçili gelir).

## C) Müvekkil 360 — İki Sütunlu Önizleme

`CaseDocumentPreviewCard` revize:
```
┌─ Bu davada üretilecek belgeler ────────────────────┐
│ AI ile Üretilecek          │ Sisteme Yüklenecek    │
│ • Dava Dilekçesi  [Üret]  │ • Vekaletname [Yükle] │
│ • Cevap Dilekçesi [Üret]  │ • Nüfus Kayıt [Yükle] │
│ • İhtarname       [Üret]  │ • Tapu Senedi [Yükle] │
│ …                          │ …                      │
└────────────────────────────────────────────────────┘
```
Sıralama: iş akışı adımı (`workflow.requiredDocuments` sırası) → şablonun `order` alanı → başlık.

"Üret" → `DocumentWizard` `defaultSpecialization` + `defaultSubSpecialization` + `defaultTemplateId` ile açılır.
"Yükle" → mevcut `SecureFileUpload` (case_files bucket, RLS lawyer-only) ile dosya yükleme paneli açılır ve `case_documents` tablosuna kaydeder.

## D) Şablon Koleksiyonunun Genişletilmesi (Internetten Tarama)

Strateji:
1. Ana alan listesi sabitlenir (≈20 alan).
2. Her ana alan için alt alanlar `LEGAL_SERVICES`'ten gelir (örn. Aile: boşanma, velayet, nafaka, soybağı, mal rejimi…).
3. Her alt alan için `websearch--web_search` + `code--fetch_website` ile UYAP, Barobirlik, resmi kaynaklar, "dilekçe örneği" kümeleri taranır; gerektiğinde Firecrawl scrape ile tam metin alınır.
4. Avukatın ürettiği/yüklediği tipik dosya türleri sınıflandırılır:
   - **AI ile üret**: dilekçeler, ihtarname, sözleşme, beyan, savunma, şikayet, takip talebi, cevap dilekçesi, temyiz/istinaf, bilirkişi itirazı, tutanak taslakları…
   - **Sisteme yükle**: vekaletname (noter), nüfus kayıt, tapu senedi, fatura, hizmet sözleşmesi taraması, banka dekontu, SGK hizmet dökümü, e-Devlet çıktıları, mahkeme tebligatları, bilirkişi raporu, yer tespit tutanağı…
5. Her şablon için `DocumentTemplate` (AI) veya hafif `DocumentTemplate { productionMode: 'upload' }` kaydı oluşturulur; min. ~12 belge/alt alan hedefi.
6. Mevcut `_shared.ts` builder genişletilir (alt alan param + productionMode).

Hacim hedefi: ~20 alan × ort. 6 alt alan × ~10 belge ≈ **1200+** kayıt. Bu Faz 5'te tek seferde değil, alan-alan PR'lar halinde işlenir; bu plan ilk dalga olarak **Aile + İş + İcra + Ceza + Tüketici + Kira + Gayrimenkul** alanlarını tam doldurur (ilk 7 alan ≈ 400 belge), kalanlar Faz 6'da.

## Teknik Detaylar (Geliştirici Notları)

```text
src/
  constants/documentTemplates/
    types.ts                  # productionMode, uploadHints, subSpecialization, order
    _shared.ts                # builder + upload helper
    aile.ts / is.ts / …       # her dosya: AI + UPLOAD kayıtlarını birlikte üretir
    catalog.ts                # YENİ: ana alan → alt alan → templateIds dizini
  components/legal-tools/
    DocumentWizard.tsx        # iki sekme (AI/Yükle), iki seviyeli filtre, scroll fix
    DocumentUploadPanel.tsx   # YENİ: SecureFileUpload sarmalayıcı, case_documents kaydı
    CaseDocumentPreviewCard.tsx # iki sütunlu liste, defaultTemplateId desteği
```

DB:
- `case_documents` tablosu yoksa migration: `id, case_file_id, lawyer_id, template_id (nullable), production_mode, file_path, mime, size, source, status, created_at` + RLS (lawyer-only).
- Storage bucket `case-documents` (private) + RLS.

Sıralama mantığı (ortak):
```
1) workflow step sırası (caseWorkflows.requiredDocuments index)
2) template.order (manuel öncelik)
3) productionMode === 'ai' önce, 'upload' sonra (Müvekkil 360 dışındaki listelerde)
4) title alfabetik
```

## Uygulama Sırası

1. `types.ts` + `_shared.ts` genişletme (productionMode, uploadHints).
2. `DocumentWizard` scroll fix + iki sekme + iki seviyeli filtre.
3. `DocumentUploadPanel` + `case_documents` migration + storage bucket.
4. `CaseDocumentPreviewCard` iki sütunlu yeniden tasarım, defaultTemplateId akışı.
5. İlk dalga şablon doldurma (Aile, İş, İcra, Ceza, Tüketici, Kira, Gayrimenkul) — her alt alan için web taraması + AI/Upload kayıtları.
6. QA: scroll davranışı, filtre eşleşmesi, dava türü değişiminde otomatik seçim.

Onayınızla başlıyorum.
