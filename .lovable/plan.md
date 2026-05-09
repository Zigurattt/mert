# Hukuk Otomasyon Süper-Entegrasyon Planı

Bu plan, dış GitHub kaynaklarını + Yargıtay/Bedesten verisini + semantik (vektör) emsal eşleştirmesini + UDF çıktısını + gelişmiş web editörünü mevcut sisteme bağlar. Mevcut altyapıyı (yargi-mcp-proxy, generate-case-document, AutoPrecedentAssistant, documentTemplates, precedentMap, docModel) **bozmadan**, üzerine 6 modül halinde inşa edilir.

## 1) Şablon Havuzu Genişletme (GitHub kaynakları → iç format)

**Amaç:** v-lawyer-docs, snturk/petition-generator, legalmarkdown, Anayasa-Repo verilerini tek seferlik build script ile çekip mevcut `DocumentTemplate` şemasına dönüştürmek ve hespinden yararlanip en mükemme l belge olusturma sistemini entegre sekilde kullanmak.

- `scripts/import-templates/` (Node, repoda durur, runtime değil):
  - `fetch-v-lawyer-docs.ts` — raw GitHub'dan `.docx/.md` indir, mammoth/markdown-it ile section parse, `buildTemplate(...)` çağrısına serileştir.
  - `fetch-petition-generator.ts` — Java şablonlarındaki placeholder'ları (`${person.name}` vb.) `fields[]` üret.
  - `fetch-legalmarkdown.ts` — YAML/JSON front-matter → `fields` + body → `sectionsBlueprint`.
  - `fetch-anayasa.ts` — Anayasa maddelerini `src/constants/legalCorpus/anayasa.json` olarak indir; `legalBasis` autocomplete ve "Anayasal Dayanak Ekle" butonunu besler.
- Çıktı: `src/constants/documentTemplates/imported/*.ts` — mevcut `getAllTemplates()` aynı yoldan toplar.
- Lisans uyumu: her import kaydının `source`, `license`, `sourceUrl` alanları tutulur (UI'da küçük "kaynak" rozeti).

## 2) Bedesten + Yargı-MCP Veri Tarafı (cache + arşiv)

**Amaç:** "yavaş + tekrarlı" MCP çağrılarını veritabanı destekli kalıcı cache + arka plan ısıtma ile hızlandırmak; ileride vektör arama için ham metin biriktirmek.

Yeni tablolar (Supabase migration):

- `precedent_cache` — `document_id PK, court, chamber, case_number, decision_date, court_type, raw_md, summary, fetched_at, embedding vector(768)?`
- `precedent_search_cache` — `query_hash PK, args jsonb, result jsonb, fetched_at` (TTL 24h)
- `corpus_documents` — Anayasa/Kanun maddeleri (RAG için).

Yeni edge functions:

- `precedent-fetch` — `documentId` alır → cache miss ise `yargi-mcp-proxy` çağırır, parse edip `precedent_cache`'e yazar; her zaman temiz markdown döner. Mevcut `getBedestenDocument` client fn bunu çağırır (MCP fallback korunur).
- `precedent-search` — `searchBedestenUnified` argümanları → cache → MCP. 5 dk TTL.
- `precedent-warm` (cron, gece) — `precedentMap.ts`'teki tüm seed kararları arka planda çekip cache'e basar; "yavaş ilk açılış" sorunu kalkar.

## 3) Semantik Emsal Eşleştirme (HukukBERT yerine pgvector + Lovable AI embeddings)

HukukBERT'i kendi sunucumuzda host etmek pahalı; aynı sonucu **Lovable AI Gateway embedding modeli + pgvector** ile alırız. (Kullanıcı isterse ileride HF inference endpoint'e geçilebilir; kontrat aynı kalır.)

- `pgvector` extension aç, `precedent_cache.embedding vector(1536)` ekle.
- Edge fn `precedent-embed` — yeni cache satırına trigger ile embedding üretir (`text-embedding` çağrısı).
- Edge fn `precedent-semantic-search` — kullanıcı dilekçe taslağı (olaylar + talep) → embedding → `<=>` cosine search → top-K + mevcut keyword skoru ile **hibrit re-rank**.
- `AutoPrecedentAssistant` mevcut Jaccard skoruna ek olarak "anlamsal %" rozeti gösterir; final skor = 0.6·semantic + 0.4·jaccard.
- "Ratio decidendi" çıkarımı: `generate-case-document` zaten emsalleri prompt'a koyuyor; bunun öncesinde küçük bir LLM çağrısı (`extract-ratio`) her seçili emsalden 2-3 cümlelik gerekçe özeti çıkarır → token tasarrufu + alıntı kalitesi.

## 4) UDF Export (UYAP uyumu)

**Amaç:** Üretilen `docModel`'i `.udf` paketine çevirmek.

- Yeni edge fn `export-udf` (Deno):
  - `docModel` → minimal UDF XML (paragraf/run/tablo/imza) üretir.
  - `content.xml` + `META-INF/...` ile ZIP'ler (Deno `zip` esm).
  - UDF-Toolkit Python tarafı **çalıştırılmaz** (Edge'de Python yok); mantığı TS'e port edilir; karmaşık bileşenler (resim, tablo) için minimal şema yeterli — UYAP Editör açar.
- `exportService.ts`'e `exportUdf(docModel)` eklenir; mevcut DOCX/PDF/HTML butonlarının yanına "UYAP (.udf)" butonu.

## 5) Gelişmiş Web Editör (TipTap, A4)

Syncfusion ve Nutrient lisanslı/ağır. **TipTap (MIT)** + özel A4 CSS ile aynı UX'i ücretsiz veriyoruz; mevcut `docModel` şemasıyla iki yönlü çevrim:

- `src/components/legal-tools/RichDocEditor.tsx` — TipTap StarterKit + Table + Image + PageBreak.
- `docModel ⇄ TipTap JSON` adapter (`src/lib/documents/tiptapAdapter.ts`).
- A4 görünüm: 21cm genişlik, sayfa kenarlıkları, baskıda `@page A4`.
- Mevcut basit textarea editörü feature-flag ile değiştirilir; geri dönüş garantili.

## 6) Hukuki & Etik Kalkan (TBB 2024 uyumu — mevcut kalkana ek)

- "Yapay Zekâ ile üretilmiştir — avukat onayı gerekir" şeridi **PDF/DOCX/UDF** çıktılarında zorunlu (zaten DocModel banner'ı var; UDF/PDF'te de garanti et).
- Şablonlardan otomatik çıkan metinde `validateLawyerText` filtresi (mevcut TBB kalkanı) uygulanır.
- "Aracılık/iş getirme" izlenimi vermeyen UI dili korunur (mevcut Core memory).

---

## Teknik Detaylar (kısa)

**Yeni dosyalar (özet):**

- `scripts/import-templates/*.ts` (build-time)
- `src/constants/documentTemplates/imported/*.ts` (üretilmiş)
- `src/constants/legalCorpus/anayasa.json`
- `supabase/migrations/<ts>_precedent_cache.sql` (pgvector + 3 tablo + RLS: lawyer-only read, service-role write)
- `supabase/functions/precedent-fetch/index.ts`
- `supabase/functions/precedent-search/index.ts`
- `supabase/functions/precedent-warm/index.ts` (cron)
- `supabase/functions/precedent-embed/index.ts`
- `supabase/functions/precedent-semantic-search/index.ts`
- `supabase/functions/extract-ratio/index.ts`
- `supabase/functions/export-udf/index.ts`
- `src/lib/yargi-mcp/cache.ts` (client → yeni edge fn'ler)
- `src/lib/yargi-mcp/semanticSearch.ts`
- `src/lib/documents/renderers/udfRenderer.ts` (UDF XML — mevcut dosyayı genişlet)
- `src/lib/documents/tiptapAdapter.ts`
- `src/components/legal-tools/RichDocEditor.tsx`

**Değiştirilen:**

- `src/lib/yargi-mcp/client.ts` → cache uçlarını çağır
- `src/components/legal-tools/AutoPrecedentAssistant.tsx` → hibrit skor
- `supabase/functions/generate-case-document/index.ts` → ratio decidendi enjeksiyonu
- `src/lib/documents/exportService.ts` → UDF butonu
- `src/pages/LawyerDocumentAutomation.tsx` → yeni editör

**Sırayla uygulama:** 1 → 2 → 4 → 6 → 3 → 5 (her adım bağımsız çalışır; 3 ve 5 daha büyük olduğu için sona).

**Riskler / kabuller:**

- Dış GitHub repolarının lisansı çoğunlukla MIT/CC; her belge için kaynak rozet zorunlu.
- pgvector + embedding maliyeti: sadece **cache'e ilk yazımda** üretilir, tekrar tekrar değil.
- UDF: minimal şema UYAP Editör'de açılır; karmaşık tablo/imza için sonraki sprintte zenginleştirilir.

Onaylarsan 1. modülden başlayıp her tamamlanan modül için kısa özet vereceğim.