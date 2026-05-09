## Hedef

Her ana hukuk alanı ve her alt alan için AI ile üretilebilen geniş şablon kataloğu kurmak; her şablona Yargı MCP üzerinden çekilen "en çok kullanılan / kurucu" emsal kararları bağlamak; üretilen belgelerin gövdesine bu emsallerin otomatik gerekçe olarak işlenmesini sağlamak.

## Mevcut durum (envanter)

`src/constants/documentTemplates/` altında 14 hukuk alanı dosyası + `bulk.ts`/`bulk2.ts`/`uploads.ts` var; toplam ~80 şablon. Alt-alan kapsaması düzensiz: bazı alanlarda 13-16 şablon, bazılarında 2. `legalServices.ts` her ana alan için resmi alt hizmet listesini taşıyor — buradan eksikleri tespit edeceğim. Yargı MCP istemcisi (`src/lib/yargi-mcp/client.ts`) çalışır durumda; `fetchPrecedentsForDocument({query, specialization, limit})` zaten var, `AutoPrecedentAssistant` ile UI'da gösteriliyor.

## Yapılacaklar

### 1) Kapsam haritası
- `legalServices.ts` ile mevcut şablonları çapraz karşılaştırıp her ana alan × alt alan için eksik şablon listesini çıkar.
- 14 ana alan: Aile, İş, İcra-İflas, Ceza, İdare, Ticaret, Gayrimenkul, Miras, Tüketici, Kira, Sağlık, Sigorta, Vergi, İnşaat, Bilişim + Genel.
- Hedef yoğunluk: her alt alan için en az 4 şablon (dilekçe ailesi: dava, cevap, itiraz, ihtar/şikayet/temyiz/istinaf, sözleşme/protokol — alt alana uygun olanlar).

### 2) Şablon üretimi (toplu genişletme)
- Her ana alan için yeni dosya `*.expand.ts` (mevcut dosyalar kısa ve karışmasın) — `buildTemplate` ve `_shared` üzerinden.
- Eksik kalan tipler için ortak fabrikalar ekle (`makeDavaDilekcesi`, `makeCevapDilekcesi`, `makeIstinaf`, `makeTemyiz`, `makeIhtarname`, `makeSikayet`, `makeItiraz`, `makeSozlesme`).
- Her şablona `subSpecialization` + `caseSubType` + `tags` + `order` zorunlu doldur; `legalBasis` kanun maddeleriyle gerçek referanslar.
- Beklenen yeni şablon sayısı: ~180 (toplam ~260).

### 3) Yargı MCP emsal eşlemesi
- Yeni dosya `src/lib/yargi-mcp/precedentMap.ts`: her şablon `id` (veya alt alan + şablon türü) için 3-8 elemanlı emsal sorgu paketi:
  ```ts
  type PrecedentPack = {
    keyDecisions: { court: 'Yargıtay'|'Danıştay'|'AYM'|'BAM'; esas: string; karar: string; date?: string; topic: string; }[];
    queries: string[];      // MCP'ye atılacak phrase'ler
    courtTypes?: string[];  // YARGITAYKARARI / DANISTAYKARAR / ISTINAFHUKUK
    birimAdi?: string;      // örn. "12. Hukuk Dairesi"
  };
  export const PRECEDENT_MAP: Record<string, PrecedentPack> = { ... };
  export function getPrecedentPack(templateId: string, sub?: string): PrecedentPack | undefined;
  ```
- Tohum veri: her alt alan için elle seçilmiş "kurucu içtihat" listesi (örn. boşanmada İBK 1969/2-1968/14, işçilik alacaklarında 9. HD ilkeleri, kira tespitinde 3. HD %25 sınırı, kambiyo itirazında 12. HD vb.).
- Çalışma anında `searchBedestenUnified` ile `phrase + birimAdi + court_types` çağrılarak güncel içtihatlar da çekilecek; tohum + canlı sonuçlar `dedupeByCaseNumber` ile birleştirilecek.

### 4) Belge üretimine entegrasyon
- `supabase/functions/generate-case-document/index.ts`: prompt'a `EMSAL KARARLAR` bloğu enjekte et (template'in pack'i + opsiyonel canlı sonuçlar). Sistem mesajına: "AÇIKLAMALAR ve HUKUKİ NEDENLER bölümlerinde aşağıdaki emsal kararları (Esas/Karar no ile) güçlü gerekçe olarak kullan. Uydurma yapma."
- Frontend `DocumentWizard`: şablon seçildikten sonra `getPrecedentPack` + `fetchPrecedentsForDocument` paralel çağrılır; kullanıcıya "Önerilen Emsaller" listesi (favori toggle), seçilenler edge function'a `selectedPrecedents` olarak gönderilir.
- `AutoPrecedentAssistant` güncelle: pack tabanlı sıcak öneriler önce, MCP canlı sonuçlar altında.

### 5) Favori + UI rötuşları
- `yargi-mcp/favorites.ts` zaten var; şablon detayında "Bu şablona kalıcı emsal ekle" butonu — favori ile şablon arasında bağ (`localStorage` namespace `template-precedent:{id}`).
- Kategori rozeti (`Dilekçe`, `İhtarname` vb.) `categoryLabels.ts` üzerinden Türkçe büyük harfle render edildiğinden emin ol; tüm yeni şablonlar `category` doğru set etsin.

### 6) Doğrulama
- `getAllTemplates().length` artışını test eden bir vitest case'i (`src/constants/documentTemplates/__tests__/coverage.test.ts`): her ana alan için min şablon sayısı, her şablon için `legalBasis.length>=1` ve `requiredFields` includes `partyFields`.
- `precedentMap` smoke test: her template id'nin pack'i varsa `keyDecisions[0].esas` regex `\d+/\d+`.

## Teknik notlar

- Yeni dosyalar yalnızca `_shared.ts` üzerinden `registerTemplates(buildTemplate({...}))` çağırır → otomatik kayıt.
- Edge function değişikliği geriye dönük uyumlu: `selectedPrecedents` boşsa eski davranış.
- MCP sorguları cache'lensin (`sessionStorage`, 30 dk) — kota dostu.
- Hiçbir client-facing UI'a komisyon/aracılık ifadesi eklenmiyor; sadece avukat paneli.

## Çıktı dosyaları

- `src/constants/documentTemplates/aile.expand.ts` … `bilisim.expand.ts` (14 dosya)
- `src/constants/documentTemplates/_factories.ts` (ortak şablon fabrikaları)
- `src/constants/documentTemplates/index.ts` (yeni dosyaları import et)
- `src/lib/yargi-mcp/precedentMap.ts`
- `src/lib/yargi-mcp/precedentLoader.ts` (tohum + canlı birleşim, cache)
- `src/components/legal-tools/DocumentWizard.tsx` (entegrasyon)
- `src/components/legal-tools/AutoPrecedentAssistant.tsx` (pack desteği)
- `supabase/functions/generate-case-document/index.ts` (prompt güncelleme)
- `src/constants/documentTemplates/__tests__/coverage.test.ts`

## Onay sonrası iş sırası

1. Fabrikalar + 14 expand dosyası (en büyük blok)
2. precedentMap tohum verisi
3. precedentLoader + Wizard entegrasyonu
4. Edge function prompt güncellemesi
5. Test + sayım doğrulama