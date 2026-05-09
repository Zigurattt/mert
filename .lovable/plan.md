# Yargı MCP Faz 2 — İleri Entegrasyon Planı

11 isteği birbirini besleyen 6 mantıksal pakete grupladım. Sıra önemli: alt katmanlar (DB + edge function altyapısı) önce, UI parlatma sonra.

---

## Paket 1 — Veri katmanı (DB migration)

Tek bir migration dosyasında:

- `saved_legal_decisions` tablosu zaten var → **çoklu cihaz senkron** için `device_label` ve `tags text[]` kolonlarını ekle, `unique(user_id, document_id)` index.
- `mcp_query_log` zaten var → **durum paneli** için `status text`, `error text` kolonları + kullanıcı bazlı `select` RLS politikası.
- `legal_research_exports` (yeni): kullanıcı, format (`md`/`pdf`), sorgu, sonuç sayısı, dosya yolu (storage), `created_at`. RLS: sadece sahibi.
- `document_precedent_citations` (yeni): `generated_document_id`, `document_id` (MCP), `court`, `case_number`, `date`, `source_url`, `excerpt`, `cite_index` (1,2,3). RLS: sadece üreten avukat.

## Paket 2 — Edge function güçlendirmeleri

**`yargi-mcp-proxy`**
- Her çağrıyı `mcp_query_log`'a yaz: `status='ok'|'error'`, `error`, `latency_ms`, `tool`, `args_summary`. Kullanıcı id'si auth header'dan.
- SSE chunk'ları için akış desteği (Streamable HTTP `Accept: application/json, text/event-stream`).

**`generate-case-document`** (revizyon)
- Yeni body alanı: `selectedPrecedentIds: string[]` (kullanıcının seçtiği MCP doküman id'leri). Boşsa MCP'den top 5 otomatik çekilir (mevcut davranış).
- Sadece seçilenleri prompt'a inject et, her birine `[K1]`, `[K2]` gibi atıf etiketi ver.
- System prompt'a: "Hukuki gerekçe paragrafların sonunda ilgili karara `[K1]` formatında atıf yap. Belgenin sonuna `EMSAL KARARLAR / KAYNAKÇA` bölümü ekle."
- Üretim sonrası her seçili emsali `document_precedent_citations`'a kaydet.
- Yanıtta `precedents: [{ index, court, caseNumber, date, sourceUrl, documentId, excerpt }]` döndür.

**`yargi-mcp-status`** (yeni, küçük)
- `GET` → kullanıcının son 20 sorgusu, ortalama gecikme (1s/1d), MCP probe (`tools/list` ping) ile canlılık + p95.

## Paket 3 — Frontend altyapı modülleri

`src/lib/yargi-mcp/`
- `favorites.ts`: `listFavorites()`, `addFavorite()`, `removeFavorite()`, `isFavorite()` — Supabase ile çift yönlü senkron, React Query cache.
- `export.ts`: `decisionsToMarkdown(list)`, `decisionsToHtml(list)` (PDF için `window.print()` köprü pattern'i — proje memory'sine uygun).
- `citations.ts`: `formatCitation(d)` → "Yargıtay 9. HD, 2023/12345 E. - 2024/5678 K., 15.03.2024", `validateCitations(list)` → eksik mahkeme/esas no/tarih uyarıları.

## Paket 4 — UI: DecisionDetailDialog upgrade

- **In-document arama**: üst toolbar — input + Önceki/Sonraki + eşleşme sayacı. Markdown render edilirken eşleşmeleri `<mark>` ile sar, aktif eşleşmeyi `ring-2 ring-primary` ile vurgula, scrollIntoView.
- **İki aşamalı yükleme**: dialog açılır açılmaz "özet/başlık önizleme" (mevcut listedeki summary + meta) hemen gösterilir, alt panelde "Tam metin yükleniyor..." skeleton; MCP cevabı gelince yer değişir.
- **Favorites senkron**: mount'ta `listFavorites()` ile bookmark durumunu çek, "Favorilere Ekle/Kaldır" toggle Supabase'e yazıp React Query invalidate eder.

## Paket 5 — UI: LegalResearch ekranı

- **Sayfalama**: sonuç listesi 10'arlı sayfalanır; "Sonraki sayfa" butonu MCP'ye `pageNumber+1` ile sorgu atar, AbortController ile iptal edilebilir.
- **Canlı ilerleme**: arama tetiklenince üstte ince progress bar (indeterminate) + "Yargıtay aranıyor… Danıştay aranıyor…" rotasyonlu durum metni.
- **Raporla ve indir** butonu (sonuç başlığı yanında):
  - Modal: format seçimi (Markdown / PDF) + opsiyonel başlık.
  - Markdown: blob download.
  - PDF: yazdırılabilir HTML view'a yeni sekmede aç + `window.print()`.
  - Her ikisi de `legal_research_exports`'a kayıt.
- **Yargı MCP Durum Paneli** (sağ kolon altında yeni Card): canlılık dot (yeşil/sarı/kırmızı), son 20 sorgu mini liste (tool, latency, ✓/✗), ortalama gecikme.

## Paket 6 — UI: DocumentWizard "İçtihat Bağlamı" adımı

DocumentWizard'a yeni step (üretim öncesi):

```text
Şablon → Alanlar → İçtihat Bağlamı → Önizle → Üret
```

- Açılışta query auto-build (uzmanlık + kategori + alan değerleri) → MCP'den 5 öneri.
- Her kararın yanında checkbox + "Tam Metni Görüntüle" (DecisionDetailDialog).
- Manuel ekleme: kullanıcı LegalResearch'ten favoriye eklediği kararları "Kütüphanemden ekle" butonuyla seçebilir.
- Kaynakça önizleme paneli (sağda):
  - Numaralı liste `[K1] Yargıtay 9. HD, ...`
  - Eksik alan uyarısı: kırmızı badge "Karar tarihi eksik" / "Esas no eksik".
  - Her satır tıklanabilir dipnot (anchor → DecisionDetailDialog).
- "Üret" butonuna basınca `selectedPrecedentIds` payload'a eklenir.
- Üretim sonrası önizlemede kararlar her atıf yerinde tıklanabilir `[K1]` link, alt bölümde tam kaynakça.

---

## Teknik özet

| Katman | Dosya |
|---|---|
| DB | `supabase/migrations/<ts>_yargi_mcp_phase2.sql` |
| Edge | `yargi-mcp-proxy/index.ts` (log+SSE), `generate-case-document/index.ts` (selected+citation), `yargi-mcp-status/index.ts` (yeni) |
| Lib | `src/lib/yargi-mcp/{favorites,export,citations}.ts` |
| UI | `DecisionDetailDialog.tsx` (search+two-stage+sync), `LegalResearch.tsx` (paging, progress, export, status panel), `DocumentWizard.tsx` + yeni `PrecedentContextStep.tsx`, `MCPStatusCard.tsx`, `ExportReportDialog.tsx` |

Sıra: Paket 1 (migration onay) → 2 → 3 → 4 → 5 → 6. Her paket sonunda kısa kontrol.

---

## Onay sorusu

Bu sırayla ilerleyebilir miyim? Yoksa **önce** bir paket (örn. "İçtihat Bağlamı seçim adımı + otomatik kaynakça") öne çekmemi ister misin?
