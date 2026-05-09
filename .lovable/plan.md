## Yargı MCP Entegrasyonu — Tüm Sistem Derin Entegrasyonu

Türk hukuk veritabanlarına (Yargıtay, Danıştay, AYM, KVKK, KİK, Rekabet, Sayıştay, BDDK, GİB, Uyuşmazlık, Sigorta Tahkim, Emsal/UYAP) tek tıkla erişim için Yargı MCP'yi (`https://yargimcp.surucu.dev/mcp`) sisteme uçtan uca bağlıyoruz. Hem **Karar Arama** sayfası gerçek MCP sonuçlarına döner, hem **Belge Otomasyonu** üretim sırasında ilgili içtihatları otomatik çekip dilekçeye işler, hem de **AI Asistan / Strateji** akışları aynı kaynaktan beslenir.

---

### 1) Backend — MCP Köprüsü (Supabase Edge Functions)

**a. `yargi-mcp-proxy` (yeni)**
Tek bir edge function tüm MCP çağrılarını proxy eder.
- POST `/yargi-mcp-proxy` → body: `{ tool: string, args: object }`
- Streamable HTTP MCP isteği yapar:
  - `Content-Type: application/json`
  - **`Accept: application/json, text/event-stream`** (zorunlu — yoksa 406)
- JSON-RPC `tools/call` mesajı gönderir, hem JSON hem SSE yanıtını yakalar.
- Auth: `verify_jwt` aktif; sadece giriş yapmış avukatlar erişebilir.
- Rate limit: kullanıcı başına dakikada 30 çağrı (in-memory fallback + Supabase tablo).
- Audit log: `mcp_query_log` tablosuna kaydeder (tool, args hash, user_id, latency, status).

**b. `yargi-mcp-tools` (yeni — discovery)**
Açılışta `tools/list` çağırır, sonucu 1 saat KV cache'ler. Frontend dropdown/filtreyi buradan besler.

**c. `search-precedents` (revize)**
Mevcut Lovable AI gateway tabanlı arama yerine **Yargı MCP'yi birincil kaynak** yapar:
1. Kullanıcı sorgusu → `search_bedesten_unified` (mahkeme filtreleri ile) çağrılır.
2. Dönen kararlar normalize edilir → `PrecedentDecision[]`.
3. Opsiyonel: ilk 5 karar için `get_bedesten_document_markdown` ile özet çekilir.
4. Lovable AI yalnızca **özetleme/anlamsal sıralama** için kullanılır (kaynak hâlâ MCP).

**d. `generate-case-document` (revize)**
AI dilekçe üretirken:
1. Belge başlığı + müvekkil olay özetinden anahtar kelimeler çıkar.
2. `yargi-mcp-proxy` üzerinden **paralel** çağrılar:
   - `search_bedesten_unified` (Yargıtay + Danıştay + İstinaf, son 5 yıl)
   - `search_emsal_detailed_decisions`
   - Konuya göre branş bazlı: KVKK için `search_kvkk_decisions`, vergi için `search_gib_ozelge`, ihale için `search_kik_decisions`, rekabet için `search_rekabet_kurumu_decisions` vb.
3. En alakalı 3-5 karar AI prompt'una "İçtihat Bağlamı" olarak enjekte edilir.
4. Üretilen dilekçenin "HUKUKİ NEDENLER" / "EMSAL KARARLAR" bölümlerine kaynak linkleriyle birlikte yerleşir.

---

### 2) Veritabanı

Migration ile iki tablo:
- `mcp_query_log` (id, user_id, tool, args_hash, status, latency_ms, created_at) — RLS: kullanıcı kendi loglarını okur, admin hepsini.
- `saved_legal_decisions` (id, user_id, source, court, case_number, date, title, summary, document_id, source_url, tags[], created_at) — avukatın "favori karar" listesi.

---

### 3) Frontend — `LegalResearch.tsx` Modernizasyonu

**Yeni "Veri Kaynağı" sekmesi:** 15 hukuki kurumu kategorize eder
- Yüksek Mahkemeler: Yargıtay, Danıştay, AYM, Uyuşmazlık
- Düzenleyici Kurumlar: KVKK, BDDK, KİK, Rekabet, Sayıştay
- Vergi & Sigorta: GİB Özelgeleri, Sigorta Tahkim
- Yerel: İstinaf, Yerel Hukuk, KYB, Emsal/UYAP

**Gelişmiş Filtreler:**
- 79 daire/kurul seçimi (52 Yargıtay + 27 Danıştay)
- Tarih aralığı (ISO 8601 picker)
- "Kesin cümle" toggle → sorguyu `"..."` ile sarar
- Sayfalama (Bedesten 20'şerli)

**Sonuç Kartı:**
- "Tam Metni Görüntüle" → Dialog içinde `get_*_document_markdown` ile sayfalanmış markdown render
- "Dilekçeye Ekle" → mevcut DocumentWizard'a referans gönderir
- "Kaydet" → `saved_legal_decisions`
- "Kopyala / Aç (resmi link)"

**MCP Durum Göstergesi:** Header'da yeşil "Yargı MCP bağlı" rozeti, `tools/list` ping'i ile.

---

### 4) Frontend — Belge Otomasyonu (DocumentWizard)

Üretim akışına yeni adım: **"İçtihat Bağlamı"**
- Otomatik bulunan 5 emsal karar checkbox'lı liste olarak gösterilir.
- Avukat dahil etmek istediklerini seçer (default: ilk 3 işaretli).
- "Görüntüle" → markdown önizleme.
- "Daha fazla ara" → LegalResearch sayfasına query ile derin link.
- Seçilen kararlar AI prompt'una ve final dilekçenin emsal bölümüne işlenir.

---

### 5) Diğer Modül Entegrasyonları

- **Strateji Oturumu / AI Asistan** (varsa chat): Aynı `yargi-mcp-proxy` araç olarak AI SDK `tool()` ile bağlanır → AI gerektiğinde içtihat çağırır (AI SDK `stopWhen: stepCountIs(50)`).
- **Müvekkil Yol Haritası** (`legalRoadmap`): Konu başına ilgili emsalleri "Bilgi Bankası" sekmesinde gösterir.
- **Davam İçin Hazırlık** ekranlarında: dava türüne göre otomatik 5 emsal karar widget'ı.

---

### 6) Hata Yönetimi & UX

- 406/timeout → kullanıcıya "Yargı MCP geçici yanıt vermiyor, tekrar deneyin" toast.
- 429 → 30 sn cooldown göstergesi.
- MCP çıktısı boşsa → mevcut Lovable AI fallback (web search grounding) devreye girer.
- Tüm uzun çağrılar `AbortController` + 25 sn timeout.
- Loading state: skeleton + "Yargıtay'da aranıyor..." progressive log.

---

### 7) Teknik Detaylar (geliştirici notu)

- MCP transport: Streamable HTTP, oturum başına `Mcp-Session-Id` header tutulur (KV).
- Tüm araç çağrıları server-side; client doğrudan MCP'ye gitmez (CORS + auth).
- Cache: aynı sorgu + filtre kombinasyonu için 5 dk Supabase cache (`mcp_cache` tablosu, opsiyonel).
- Çevre değişkeni gerekmez (public MCP), ancak API key destekleyen sürüme geçildiğinde `YARGIMCP_API_KEY` runtime secret olarak eklenir.

---

### Etkilenen / Yeni Dosyalar

**Yeni:**
- `supabase/functions/yargi-mcp-proxy/index.ts`
- `supabase/functions/yargi-mcp-tools/index.ts`
- `supabase/migrations/*_yargi_mcp.sql` (mcp_query_log + saved_legal_decisions + RLS)
- `src/lib/yargi-mcp/client.ts` (frontend wrapper, `callTool`/`searchUnified`/`getDocument`)
- `src/lib/yargi-mcp/types.ts`
- `src/lib/yargi-mcp/tools.ts` (24 araç enum + parametre şemaları)
- `src/components/legal-research/CourtFilterPanel.tsx` (79 daire seçici)
- `src/components/legal-research/DecisionDetailDialog.tsx` (markdown önizleme + sayfalama)
- `src/components/legal-tools/PrecedentContextStep.tsx` (DocumentWizard yeni adımı)

**Revize:**
- `supabase/functions/search-precedents/index.ts` → MCP-first
- `supabase/functions/generate-case-document/index.ts` → emsal enjeksiyonu
- `src/pages/LegalResearch.tsx` → yeni filtreler, kaynak sekmeleri, MCP rozeti
- `src/components/legal-tools/DocumentWizard.tsx` → İçtihat Bağlamı adımı
- `mem://index.md` → "Yargı MCP Entegrasyonu" memory eklenir

---

### Onayınıza Sunulanlar

1. Yargı MCP **public uçtan** (`yargimcp.surucu.dev/mcp`) tüketilecek — şimdilik kimlik doğrulama yok, sadece bizim edge function'da kullanıcı doğrulanır. Onay?
2. Lovable AI gateway **sadece özetleme/sıralama** için yedekte kalacak; birincil kaynak MCP. Onay?
3. Karar arama, belge üretimi ve (varsa) AI asistan üçü birden tek MCP altyapısını paylaşacak. Onay?

Onaylarsanız implementasyona başlıyorum.