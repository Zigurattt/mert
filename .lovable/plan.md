## Duruşma Dinleyici — Avukat Paneli

Avukatın telefonunu/laptopunu duruşma masasına koyup tek mikrofonla tüm salonu kaydedeceği, **maliyetsiz** çalışan bir canlı transkripsiyon sistemi. Konuşmacı ayrımı için "tek tıkla etiketle" UX'i (otomatik diarization değil — pahalı API gerektirir).

### Çalışma mantığı (maliyet kontrolü)

| Katman | Teknoloji | Maliyet |
|---|---|---|
| Canlı yazıya dökme | Tarayıcı **Web Speech API** (`webkitSpeechRecognition`, `lang="tr-TR"`) | **0 ₺** — tamamen tarayıcıda |
| Ses kaydı (yedek) | `MediaRecorder` (webm/opus) — sadece local indir | 0 ₺ |
| Konuşmacı ayrımı | **Manuel "Şu an konuşan: …" butonu** (1-tık) + klavye kısayolları (1=Hâkim, 2=Savcı, 3=Ben, 4=Karşı Avukat…) | 0 ₺ |
| Duruşma sonu özet + yol haritası | Lovable AI Gateway, `google/gemini-3.1-flash-lite-preview` (en ucuz), tek istek | ~1 kredi/duruşma |
| PDF çıktısı | Mevcut `window.print()` HTML hattı (`exportService.ts`) | 0 ₺ |

> Web Speech API Chrome/Edge/Safari'de çalışır. Firefox'ta degrade — kullanıcıya uyarı banner'ı.

### Konuşmacı rolleri

Sabit (her zaman görünür): **Hâkim, Savcı, Ben (Avukat), Karşı Avukat, Müvekkil, Karşı Müvekkil, Tanık, Sanık, Bilirkişi, Kâtip**.

"+ Rol Ekle" butonuyla custom rol (ör. "2. Karşı Avukat", "Tercüman"). Her rol için renk + tek harf rozet otomatik atanır.

### Sayfa: `/avukat/durusma-dinleyici` (LawyerHearingTranscriber)

```text
┌─────────────────────────────────────────────────────────┐
│ Duruşma Dinleyici · [Dava seç ▾]   ⏺ Kaydı Başlat      │
├─────────────────────────────────────────────────────────┤
│ ŞU AN KONUŞAN:                                          │
│  [H Hâkim] [S Savcı] [B Ben] [K Karşı Av.] [M Müv.] +   │
│  ⌨ Kısayol: 1-9                                         │
├─────────────────────────────────────────────────────────┤
│ Canlı Transkript                              ⏱ 12:34   │
│  [H 12:31] Davacı vekili söz alabilir.                  │
│  [B 12:32] Sayın hâkim, müvekkilim adına…  [✏][🗑]      │
│  [K 12:33] İtiraz ediyoruz, bu beyan…                   │
│  ▸ (canlı, soluk metin) ben şunu belirtmek isterim…     │
├─────────────────────────────────────────────────────────┤
│ ⏸ Duraklat   ⏹ Bitir & Özet Çıkar   💾 Otomatik kayıt   │
└─────────────────────────────────────────────────────────┘
```

Bitir → modal:
- Kısa özet (3-5 cümle)
- Kim ne dedi (rol bazlı çıkarımlar)
- **Yapılacaklar listesi** (ör. "10 gün içinde bilirkişi raporuna itiraz dilekçesi")
- **Belge önerileri** (ör. "Tanık beyanı tutanağı eklenmeli")
- Yol haritası (sıradaki celse için adımlar)
- İndir: **PDF** · **DOCX** · **TXT** · **Ses (.webm)**

### Veri saklama

Tek dava-bağlı kayıt → `case_file_hearings` tablosu:

```sql
create table public.case_file_hearings (
  id uuid pk default gen_random_uuid(),
  case_file_id uuid references lawyer_case_files(id) on delete cascade,
  lawyer_id uuid not null,
  title text,                       -- "1. Celse - 15.05.2026"
  hearing_date timestamptz default now(),
  duration_seconds int,
  segments jsonb,                   -- [{t, role, color, text}]
  roles jsonb,                      -- custom rol listesi
  summary text,
  action_items jsonb,
  document_suggestions jsonb,
  roadmap jsonb,
  created_at timestamptz default now()
);
-- RLS: lawyer_id = auth.uid() (select/insert/update/delete)
```

Ses dosyası **yüklenmez** (gizlilik + maliyet). Sadece local indirme. KVKK uyarı banner'ı: "Kayıt cihazınızda kalır, sunucuya gönderilmez. Duruşma kaydı için duruşma başkanından izin alınız (CMK m.183)."

### Teknik bileşenler (yeni)

```text
src/pages/LawyerHearingTranscriber.tsx        # ana sayfa
src/components/hearing/
  ├─ SpeakerRoleBar.tsx                       # rol seçici + kısayollar
  ├─ LiveTranscriptStream.tsx                 # canlı segment listesi
  ├─ HearingSummaryModal.tsx                  # bitir → özet/PDF
  ├─ AddCustomRoleDialog.tsx
  └─ HearingHistoryList.tsx                   # geçmiş duruşmalar
src/hooks/
  ├─ useSpeechRecognition.ts                  # Web Speech API wrapper (tr-TR, continuous, interim)
  └─ useHearingRecorder.ts                    # MediaRecorder + segment store
src/lib/hearing/
  ├─ roles.ts                                 # sabit rol listesi + renk paleti
  ├─ exportHearingPdf.ts                      # DocModel → PDF (mevcut renderer'ı reuse)
  └─ summarizePrompt.ts                       # AI prompt builder
supabase/functions/hearing-summary/index.ts   # tek AI çağrısı (gemini-flash-lite)
supabase/migrations/…_case_file_hearings.sql
```

Avukat sidebar'a yeni menü: **🎙 Duruşma Dinleyici**. `LawyerSidebar.tsx`'e eklenir, `LawyerDashboard` route'una `switchTab('hearing-transcriber')` event'iyle bağlanır (mevcut SPA hub navigasyon kuralına uygun).

### UX detayları

- **Mikrofon izni** ilk girişte istenir, reddedilirse açıklayıcı boş durum.
- **Otomatik segment kesimi**: 1.5sn sessizlik veya rol değişimi yeni baloncuk açar.
- **Inline düzenleme**: her segmentte ✏ ile metni/rolü düzelt, 🗑 sil.
- **Otomatik kayıt**: her 10sn `localStorage`'a snapshot (sekme kazası).
- **Karanlık tema uyumlu**, `pt-20`, `MeshGradientBackground` (proje memory kuralları).
- **TBB reklam yasağı filtresi**: özet metni `validateLawyerText` ile geçirilmez (kişisel kayıt, yayın değil) — sadece XSS sanitize.

### AI özet prompt (tek çağrı, ~500-1500 token)

Sistem: "Türk hukukunda deneyimli asistan avukatsın. Aşağıdaki duruşma transkriptinden 3-5 cümle özet, yapılacaklar listesi (madde madde), eklenmesi/düzeltilmesi gereken belgeler ve sonraki celseye yol haritası çıkar. JSON döndür."

`generate-case-document`'tekiyle aynı 429/402 hata yönetimi.

### Uygulama sırası

1. Migration: `case_file_hearings` + RLS
2. `useSpeechRecognition` hook + tarayıcı uyumluluk uyarısı
3. `LawyerHearingTranscriber` sayfası + `SpeakerRoleBar` + `LiveTranscriptStream`
4. Otomatik kayıt + inline düzenleme
5. `hearing-summary` edge function (AI özet)
6. PDF/DOCX dışa aktarım (`exportService` reuse)
7. Geçmiş duruşmalar listesi + dava dosyasına bağla
8. Sidebar entegrasyonu + KVKK banner

### Açık karar gereken noktalar

Onaylarsan bu planla ilerlerim. Aşağıdaki 2 detayı net cevaplarsan tek seferde bitiririm:
- **Ses dosyası**: sadece local indirme mi, yoksa Supabase Storage'a opsiyonel yükleme de eklensin mi? (yükleme = depolama maliyeti)
- **Tarayıcı desteği**: Firefox kullanıcısına "Chrome/Edge ile açın" uyarısı yeterli mi, yoksa fallback olarak sadece ses kaydedip duruşma sonunda batch transkripsiyon (ücretli) seçeneği koyalım mı?
