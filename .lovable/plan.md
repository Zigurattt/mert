# Hibrit Emsal Karar Arama Sistemi (3 Sağlayıcı)

Mevcut `yargi-mcp` (yargimcp.surucu.dev) yanına iki Veni AI MCP sunucusunu **fallback zinciri** olarak ekleyeceğiz. Kullanıcı sadece "ara" der → sistem en hızlı/sağlıklı sağlayıcıyı seçer, çökerse diğerine geçer, belge üreticisi de bu zinciri kullanır.

## 1) Sağlayıcı Mimarisi

```text
                  ┌─ Provider A: yargi-mcp (mevcut, Bedesten birleşik) ──┐
SearchOrchestrator┼─ Provider B: Veni MCP v2 (aliozkanozdurmus) ─────────┤→ ilk başarılı
                  └─ Provider C: Veni MCP v1 (bayyyyyuuu) ───────────────┘
```

- Her sağlayıcı **adapter** sınıfı: `search(query, filters)`, `getDocument(id)`, `health()`.
- Ortak normalize edilmiş çıktı: mevcut `NormalizedDecision` tipine map'lenir.
- **Veni sunucuları stdio tabanlı** olduğundan Supabase edge'de doğrudan çalıştırılamaz. İki seçenek sunarız:
  - **(önerilen)** Kullanıcı Veni sunucularını kendi VPS'inde küçük bir HTTP shim ile (Express/Fastify, ~30 satır) açar; biz URL'i `VENI_MCP_V2_URL` / `VENI_MCP_V1_URL` secret'larına yazarız.
  - **(alternatif)** MIT lisansı altında Veni v2'nin tarama mantığını **clean-room HTTP edge function** olarak yeniden yazarız (Browserless + Postgres opsiyonel). Bu seçenek lisans atıfını korur ama daha uzun sürer.

## 2) Orkestratör (yeni edge function: `precedent-hybrid-search`)

- Sıralı strateji: A → B → C (her biri için 6 sn timeout, hata/empty → sonraki).
- Performans modu: ilk N=2 sağlayıcıyı **paralel** çağırır, ilk geçerli sonuç kazanır, diğeri iptal (`AbortController`).
- Sağlayıcı seçimi DB'deki son 5 dk skor (latency_p95 + success_rate) ile sıralanır → sürekli en iyiyi başa alır.
- Mevcut `precedent-search` ve `yargi-mcp-proxy` korunur; yeni orkestratör onları sarar.
- **Devre kesici** her sağlayıcı için ayrı (`mcp_circuit_state` tablosuna `provider` kolonu eklenir).

## 3) Yeni Tablolar (migration)

- `precedent_provider_health(provider, status, last_success_at, latency_p95_ms, error_count_1h, updated_at)` — UI'da canlı durum.
- `mcp_circuit_state` mevcut kayıtlara `provider TEXT NOT NULL DEFAULT 'yargi-mcp'` kolonu + composite PK.
- `mcp_query_log`'a `provider TEXT` kolonu (audit).

## 4) Frontend Değişiklikleri

- `src/lib/yargi-mcp/client.ts`: `searchBedestenUnified` ve `getBedestenDocument` artık `precedent-hybrid-search` / `precedent-hybrid-fetch` çağırır. Eski tek-sağlayıcı yolu fallback olarak kalır.
- `MCPStatusCard.tsx` → `MCPProvidersCard.tsx`: 3 sağlayıcının canlı dot/latency/son sorgu sayısını yan yana gösterir; aktif sağlayıcı highlight edilir.
- Belge üreticisi (`fetchPrecedentsForDocument`): aynı orkestratörü kullanır, değişiklik şeffaf.
- LegalResearch sayfasında "Aktif kaynak: …" küçük rozet (hangi sağlayıcı yanıtladı).

## 5) MIT Lisans Uyumu

- `THIRD_PARTY_NOTICES.md` dosyası oluşturulur:
  - "VeniAI-Hukuk-EmsalKarar-MCPServer — © Veni AI — MIT License" tam metni + repo linkleri.
- Edge function dosyalarının başına kısa atıf yorumu: `// Adapted concepts from Veni AI MCP (MIT). See THIRD_PARTY_NOTICES.md`.
- Settings → Hakkında bölümüne "Açık Kaynak Lisansları" linki (THIRD_PARTY_NOTICES.md'ye yönlenir).

## 6) Secrets (kullanıcıdan istenecek)

Onayladıktan sonra:
- `VENI_MCP_V2_URL` (zorunlu, Veni v2 HTTP endpoint)
- `VENI_MCP_V2_TOKEN` (varsa)
- `VENI_MCP_V1_URL` (opsiyonel, sadece varsa kullanılır)
- `VENI_MCP_V1_TOKEN` (opsiyonel)

Eksik secret olan sağlayıcı otomatik **devre dışı** sayılır, zincir kalan sağlayıcılarla çalışır.

## 7) Dosya Listesi

**Yeni:**
- `supabase/functions/precedent-hybrid-search/index.ts`
- `supabase/functions/precedent-hybrid-fetch/index.ts`
- `supabase/functions/_shared/providers/yargiMcpAdapter.ts`
- `supabase/functions/_shared/providers/veniMcpAdapter.ts`
- `supabase/functions/_shared/providers/orchestrator.ts`
- `src/components/legal-research/MCPProvidersCard.tsx`
- `THIRD_PARTY_NOTICES.md`

**Düzenlenecek:**
- `src/lib/yargi-mcp/client.ts` (orkestratöre yönlendir)
- `src/lib/yargi-mcp/tools.ts` (provider sabitleri)
- `src/pages/LegalResearch.tsx` (yeni status kartı)
- `src/components/legal-tools/DocumentWizard.tsx` (aktif kaynak rozeti)
- DB migration (3 tablo değişikliği)

## 8) Doğrulama

- `precedent-hybrid-search` her sağlayıcı için curl testi.
- A sağlayıcısı kasıtlı 503 → B'nin devraldığı doğrulanır.
- Belge üreticisinde aynı sorgu → sonuç tutarlı, latency log'lara yansır.
- Status kartında 3 dot canlı.

## Kapsam Dışı

- Veni sunucularının kendi hosting/deploy'u (kullanıcı tarafı).
- Yeni semantik arama / re-ranking (mevcut `precedent-semantic-search` korunur).
