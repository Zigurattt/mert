# Faz 3.5 — Profesyonel Belge Üretim & Çoklu Format Dönüşüm Hattı

Kalan 140 şablonu beklet. Önce mevcut AI taslak akışını "kurumsal kalite, resmi yazışma uyumlu, çoklu format (DOCX / PDF / UDF)" üreten bir mühendislik hattına dönüştürelim. Bu faz 4 mantıksal katmandan oluşur.

---

## 1. İçerik Soyutlama Katmanı (AI çıktı → MDAST → Belge Modeli)

Şu an `generate-case-document` edge function düz HTML/markdown döndürüyor. Bunu yapısal hale getireceğiz:

- AI tool-calling ile **structured output** (JSON: `{sections:[{heading, level, paragraphs:[{type, runs:[{text, bold, italic}]}], lists, tables}]}`). Yıldız/diyez sembolleri AI prompt seviyesinde yasaklanır + post-processing ile temizlenir.
- `src/lib/documents/docModel.ts` — kanonik belge modeli (DocBlock union: `heading | paragraph | list | table | pageBreak | signatureBlock`).
- `src/lib/documents/markdownToDocModel.ts` — `unified` + `remark-parse` + `remark-gfm` ile MDAST → DocModel köprüsü (geriye uyum için, mevcut taslaklar).
- `src/lib/documents/sanitize.ts` — `*`, `**`, `#`, `__` artifaktlarını tarayıp DocModel'e çevirir veya uyarı verir.

## 2. Format Üreticileri (Renderers)

Tek DocModel'den üç çıktı:

### a) DOCX — `docx` (npm) ile

- `src/lib/documents/renderers/docxRenderer.ts`
- Resmi Yazışma Yönetmeliği değerleri **sabit**: A4 (11906×16838 DXA), 2.5 cm marj (1417 DXA), Times New Roman 12pt, 1.25 cm paragraf girintisi (709 DXA), justified, paragraf öncesi/sonrası 6nk.
- Heading stilleri (Heading1/2/3) outlineLevel'lı — TOC için.
- TOC opsiyonu (`includeTOC` true ise `TableOfContents` enjekte).
- İmza bloğu helper'ı (sağ-yaslı tab stop ile tarih/avukat/imza).
- Türkçe karakter güvencesi: tüm `TextRun`'lara `font: "Times New Roman"`.

### b) PDF — Edge function + Gotenberg yaklaşımı

- Frontend tarafında **mevcut `window.print()` akışı** korunur (hızlı, ücretsiz).
- "Profesyonel PDF" seçeneği: yeni edge function `convert-document` → DocModel'i HTML'e (Tailwind print CSS, `@page A4` margins 2.5cm, `latin-ext` subset Google Font) basar, Gotenberg yerine **ilk aşamada `puppeteer-core` Deno paketi yerine** sunucu-yan Chromium çalıştırmak Lovable Cloud'da pratik değil — bu nedenle:
  - Pratik plan: HTML çıktısını client'a göndeririz, client headless yerine `**html2pdf.js**` veya `**pdf-lib` + browser print** kullanır. Gotenberg/Carbone entegrasyonu opsiyonel "ileri" adım olarak `INTEGRATIONS.md`'ye not.
- Türkçe için: PDF üretiminde `Noto Serif` (latin-ext subset) `@font-face` ile gömülür.

### c) UDF (UYAP Doküman Formatı)

- `src/lib/documents/renderers/udfRenderer.ts` — Saf TS, dış bağımlılıksız (sadece `jszip`).
- ZIP içeriği:
  - `content.xml` — `<template format_id="1.7">` kök, `<content>` içinde **CDATA** ile RTF gövde + `<elements>` altında **rune-offset tabanlı** stil tanımları (start/length).
  - `metadata.xml` — yazar, oluşturma tarihi, doküman türü, AI taslak işareti.
  - `styles` bölümü — Times New Roman 12pt default.
- Karakter sayımı kritik: `\n` → `\r\n` normalize, surrogate pair'ler için JS `Array.from(str).length` kullan, ofset hesabı tek noktadan (`computeOffsets()`).
- XSD doğrulama edge function'da yapılmaz (ağır); bunun yerine **şema kurallarını TS validator** ile uygula (zorunlu attribute'lar, font.id referans bütünlüğü).
- Not: UDF API'sı yok; format **tersine mühendislik** referansına göre yazılacak; `INTEGRATIONS.md`'de bu risk belgelenir.

## 3. Edge Function Refaktörü

- Mevcut `generate-case-document/index.ts`:
  - AI çağrısını **tool-calling** ile structured DocModel JSON döndürecek şekilde değiştir (sistem promptu güncellenir, "asla markdown sembolü kullanma" kuralı eklenir).
  - Dönüş: `{ docModel, html (legacy), markdown (legacy) }` — geriye uyum.
- Yeni edge function `convert-document/index.ts`:
  - Girdi: `{ docModelOrHtml, format: 'docx'|'pdf'|'udf', options }`.
  - JWT doğrulama + `is_lawyer_for_case_file` yetki kontrolü.
  - DOCX/UDF üretimini Deno içinde yapar (npm `docx`, `jszip`), bytes döndürür (base64).
  - `generated_case_documents` tablosuna `format`, `byte_size`, `download_count` kolonları (migration).
  - Üretilen dosya `case-documents` storage bucket'ına yazılır, **15 dk imzalı URL** ile döner.

## 4. Frontend Entegrasyonu

- `DocumentWizard.tsx` Step 3'te tek "PDF İndir" butonu yerine **format seçici**: `[Word (.docx)] [PDF] [UDF (UYAP)]`. Her biri `convert-document` çağırır, blob indirir.
- Her belgenin başına otomatik banner: "AI taslağıdır; avukat incelemesi zorunludur" (DocModel ilk bloğu).
- `LawyerDocumentAutomation.tsx`'te belge listesinde 3 format ikonu.
- Ön izleme: DocModel → React render (mevcut `RichTextEditor` veya basit prose component) — düzenleme sonrası tekrar export.

## 5. Encoding & Kalite Güvencesi

- Tüm edge function response'ları: `Content-Type: ...; charset=utf-8`.
- Storage upload `contentType` doğru set edilir (`application/vnd.openxmlformats-officedocument.wordprocessingml.document`, `application/pdf`, `application/octet-stream` UDF için).
- Otomatik test: `src/lib/documents/__tests__/` — DocModel snapshot, UDF ofset hesabı, Türkçe karakter round-trip (`ğüşıİÖÇ` üretildi → ZIP'ten okundu, eşit).

---

## Teslim Sırası

1. DocModel + sanitize + markdown bridge + tests
2. DOCX renderer + edge function entegrasyonu (en yüksek değer, en az risk)
3. UDF renderer + ofset birim testleri
4. PDF profesyonel yol (HTML/print CSS, latin-ext font) — `window.print()` korunur, üst seviye olarak eklenir
5. Wizard format seçici + storage upload + indirme akışı
6. AI prompt güncellemesi (markdown sembolü yasağı, structured tool output)
7. Migration: `generated_case_documents` kolon eklemeleri

Bu faz tamamlandıktan **sonra** 140 şablonun batch doldurulmasına dönülür — o aşamada her şablon zaten yeni hattı kullanır, ekstra iş çıkmaz.

---

## Açık Riskler / Kararlar

- **Gotenberg/Carbone**: bu sistemlerin muadlilleini ve sisteme tam entegre olucak sekilde  Lovable Cloud edge ortamında Docker yok. Bu serviler self-host gerektirir; ilk versiyonda **dahil etmiyoruz**, hook noktasını (`pdfBackend: 'browser'|'gotenberg'`) bırakmayalim ve sistem icinde calisacsak sekilde baska sistemelrle entegre edip ekleyelim.
- **UDF**: Resmi spec yok; tersine mühendislik referansına dayanıyor. UYAP Editör 2.x ile manuel test gerekir; çıktı bozulursa fallback olarak DOCX önerilir (UI'da uyarı).
- **CKEditor pagination**: Bu fazda dahil etmiyoruz; `window.print()` ile sayfa sonu tarayıcıya bırakılır.

Onaylarsan adım 1'den başlıyorum.