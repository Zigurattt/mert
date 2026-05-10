
# Yargı MCP — Binlerce Eşzamanlı Avukat İçin Dayanıklılık Katmanı

Şu an `yargi-mcp-proxy` her istek için upstream `yargimcp.surucu.dev/mcp` adresine yeni bir oturum açıyor (initialize → tools/call). Rate limit yalnız bellek-içi, isolate başına. Cache (24 saat) var ama eşzamanlı çağrı patlamasında her isolate ayrı ayrı upstream'e gider. Binlerce avukat aynı anda çalıştığında bu kombinasyon hem upstream'i hem fonksiyon kotasını çökertir.

Aşağıdaki katmanları ekliyoruz (öncelik sırasıyla).

## 1. Veritabanı tabanlı kullanıcı + global rate limit

**Yeni tablo `mcp_rate_state`** (atomik sayım için):
```text
user_id uuid, window_start timestamptz, count int, tier text
```
**Yeni SQL fonksiyonu `mcp_check_and_increment(user_id, tier)`**: tek `INSERT ... ON CONFLICT DO UPDATE RETURNING` ile sliding-window sayar. Edge function bunu çağırır, dönüşe göre 429 üretir.

Hibrit limit:
- Free: 10/dk · Basic: 30/dk · Pro/Pro+: 120/dk (kullanıcının `subscription_tier` alanından okunur, yoksa Free)
- **Global tavan**: tüm sistem için saniyede 20 upstream isteği — `mcp_global_token_bucket` tablosu (1 satır), atomik `UPDATE ... RETURNING` ile token tüketimi. Boşsa istek 50–500 ms backoff ile bekletilir, hâlâ boşsa 429.

## 2. Single-flight / istek birleştirme

Aynı `query_hash` için aynı anda 50 avukat arama yaparsa upstream'e **bir** istek gitmeli.

**Yeni tablo `precedent_inflight`**:
```text
query_hash text PK, started_at timestamptz, ttl_seconds int (varsayılan 30)
```
- `precedent-search`: önce cache → miss → `INSERT ... ON CONFLICT DO NOTHING`. Eklediyse upstream çağırır, sonucu cache'e yazıp `precedent_inflight`'tan siler.
- Ekleyemediyse 200 ms aralıkla cache'i yoklar, sonucu döner. 8 saniye sonra hâlâ yoksa kendi çağrısını yapar (failsafe).

## 3. Cache stratejisi — uzun TTL + Stale-While-Revalidate

Mahkeme kararları değişmez. TTL'leri uzatıyoruz:
- `precedent_search_cache`: **7 gün taze**, **30 güne kadar bayat servis** + arka planda yenile (`EdgeRuntime.waitUntil`).
- `precedent_cache` (tam belge): **365 gün** (zaten 90 gündü).
- Edge isolate başına LRU (Map, ~200 girişlik) — sıcak sorgular DB'ye bile gitmesin.

Yanıtlara `Cache-Control: public, max-age=300, stale-while-revalidate=86400` başlığı.

## 4. Circuit breaker (devre kesici)

**Yeni tablo `mcp_circuit_state`** (1 satır): `state` (`closed`/`open`/`half_open`), `failure_count`, `opened_at`, `next_probe_at`.
- 1 dakika içinde 10 ardışık MCP hatası → **OPEN** (60 sn). Tüm istekler upstream'i atlar, doğrudan **bayat cache** veya **portal yönlendirme** döner.
- 60 sn sonra **HALF_OPEN** — tek sondaj isteği. Başarılıysa CLOSED, değilse OPEN'ı 60 sn daha uzat.

## 5. Failover — bayat cache + resmi portal yönlendirme

Cache miss + circuit open + global tavan dolu durumlarında:
1. 30 güne kadar bayat sonuç varsa onu döner (`stale: true` bayrağıyla).
2. Yoksa `src/lib/yargi-mcp/officialSource.ts` üretici kullanılarak Yargıtay/Danıştay/UYAP **arama URL'si** + kullanıcı dostu mesaj döner. İstemci bunu "Resmi kaynakta aç" linkine dönüştürür.

## 6. Cron tabanlı ön-ısıtma

`pg_cron` ile her gece 03:00'te `precedent-warm` çağrılır (anon key + service header ile). Ek olarak haftalık adaptif ısıtma: `mcp_query_log`'taki son 7 günün **en sık 200** sorgusunu ısıtır. Böylece avukatların açtığı popüler sorgular hep cache'de.

## 7. yargi-mcp-proxy yeniden yazımı

Mevcut bellek-içi `rateBuckets` ve `RATE_MAX = 30` kaldırılır. Yeni akış:
1. JWT doğrula → `tier` çek
2. `mcp_check_and_increment(user, tier)` → 429 ya da geç
3. `mcp_global_token_bucket` → token al ya da kısa backoff
4. `mcp_circuit_state` aç → kapalıysa şort-devre
5. Upstream çağrı (timeout 25 sn). Hata → circuit'a fail say.
6. **MCP session keep-alive** — initialize edilmiş `Mcp-Session-Id`'yi 5 dakika cache'le; her istekte initialize çağrısı tekrarlanmasın (gereksiz 2× round-trip kalkar).
7. `mcp_query_log` ve breaker güncelleme **`EdgeRuntime.waitUntil`** ile asenkron — yanıt yolu bloklanmaz.

## 8. İstemci tarafı (src/lib/yargi-mcp/client.ts)

- Modül seviyesinde `Map<queryHash, Promise>` ile in-flight dedup (aynı sayfada 3 bileşen aynı sorguyu yaparsa tek fetch).
- 429 alınca `Retry-After` başlığını okuyup 1 deneme daha (exp. backoff, jitter).
- 503 + `stale: true` durumlarında UI'da küçük "Sonuçlar X dakika önce alındı" rozeti.
- Circuit OPEN yanıtlarında "Resmi kaynakta aç" CTA'sı (zaten `officialSource.ts` mevcut).

## 9. Telemetri ve admin görünürlük

`admin_mcp_metrics` SECURITY DEFINER view:
- Son 24 saat: toplam istek, cache hit oranı, p50/p95 gecikme, hata oranı, en sık 20 sorgu, en aktif 20 kullanıcı, breaker geçmişi.
Mevcut admin paneline küçük "MCP sağlığı" kartı.

## 10. Yapılacaklar — Dosya listesi

**Migration (yeni)**
- `mcp_rate_state`, `mcp_global_token_bucket` (tek satır seed), `mcp_circuit_state` (tek satır seed), `precedent_inflight` tabloları
- `mcp_check_and_increment(uuid, text)`, `mcp_take_global_token()`, `mcp_circuit_record_failure()`, `mcp_circuit_record_success()`, `mcp_circuit_can_request()` SQL fonksiyonları
- `precedent_search_cache.fetched_at` üzerinde indeks
- `admin_mcp_metrics` view

**Edge functions**
- `supabase/functions/yargi-mcp-proxy/index.ts` — yeniden yazım (rate/circuit/global/session-keepalive/async log)
- `supabase/functions/precedent-search/index.ts` — single-flight + SWR + bayat fallback + portal fallback
- `supabase/functions/precedent-fetch/index.ts` — TTL 365g + single-flight
- `supabase/functions/precedent-warm/index.ts` — adaptif (mcp_query_log top-N) + chunked

**İstemci**
- `src/lib/yargi-mcp/client.ts` — in-flight dedup + 429 backoff + stale rozet sinyali + circuit fallback yönetimi
- `src/components/legal-research/*` — "Resmi kaynakta aç" / "Bayat sonuç" rozetleri (UI sadece)

**pg_cron schedule (insert)**
- Her gece 03:00 → `precedent-warm` (cron secret ile)
- Saatte bir → `mcp_circuit_state` half-open kontrolü (gerekmez, in-line halletiliyor) — atlanır

## Teknik notlar

- Tüm yeni tablolar RLS açık, sadece SECURITY DEFINER fonksiyonlar üzerinden yazılır; client doğrudan erişemez.
- Global token bucket güncellemeleri `UPDATE ... RETURNING` ile satır kilidi altında — race-free.
- Single-flight tablosunda `started_at + ttl < now()` olan girdiler edge function tarafından tembel temizlenir (cron gerekmez).
- Session keep-alive: `Mcp-Session-Id` Map<sid, expiresAt> isolate-içi; isolate ölünce yeniden init edilir, sorun değil.
- `EdgeRuntime.waitUntil` Deno Deploy'da mevcut — log/metrik yazımı yanıt sonrası tamamlanır.
- Hiçbir mevcut iş mantığı değişmiyor; sadece yol-üstü koruma katmanları ekleniyor — mevcut UI/akışlar olduğu gibi çalışmaya devam eder.

## Kabul kriterleri

- 1000 eşzamanlı sahte avukat senaryosunda upstream MCP'ye saniyede ≤20 istek gider.
- Aynı sorgunun 50 paralel çağrısı tek upstream isteğine birleşir.
- Upstream 60 sn boyunca down olduğunda kullanıcı 25 sn değil <500 ms içinde bayat sonuç ya da portal linki alır.
- Free kullanıcı 11. istekte 429 + Retry-After alır; Pro 121. istekte alır.
- Admin paneli "MCP sağlığı" kartı son 24 saatlik p95 gecikme ve cache hit oranını gösterir.
