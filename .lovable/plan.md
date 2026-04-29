
# Davalarım Hub — Avukat & Müvekkil Ortak Çalışma Sistemi

Şu an `hub_hearings / hub_tasks / hub_notes / hub_timeline` tabloları **tek kullanıcılı** (`user_id = auth.uid()`). Yani avukatın eklediği duruşmayı müvekkil göremiyor — "iş birliği" yok. Localden Supabase'e geçiş hazır ama paylaşım yok. Bu plan, hub'ı **gerçek bir ortak çalışma alanına** çevirir.

## 1. Veri modeli — paylaşıma geç

Her satıra **dava bağlamı + iki tarafın user_id'si** eklenir. Böylece avukat & müvekkil aynı kayıtları görür/düzenler.

Yeni/eklenen kolonlar (4 tabloya da):
- `appointment_id uuid` — dava/randevu bağı (zorunlu, FK appointments)
- `case_listing_id uuid` — opsiyonel, ilan kökenliyse
- `lawyer_user_id uuid` — denormalize; hızlı RLS
- `client_user_id uuid` — denormalize; hızlı RLS
- `created_by uuid` — kim ekledi (kalemde "Avukat ekledi / Müvekkil ekledi" rozeti)
- `visibility text default 'shared'` — `shared | private_lawyer | private_client` (avukatın özel notları için)

`hub_tasks` ek:
- `assigned_to text` — `lawyer | client | both` (kim yapacak)
- `requires_client_approval boolean` — müvekkil "tamamlandı"yı onaylasın mı
- `completed_by uuid`, `completed_at timestamptz`

`hub_hearings` ek:
- `reminder_offset_minutes int[] default '{1440,60}'` — 24sa/1sa önce hatırlatma
- `confirmed_by_client boolean default false`

`hub_notes` ek:
- `pinned boolean`, `tags text[]`

`hub_timeline` ek:
- `actor_role text` — `lawyer | client | system` (otomatik olaylar için)
- `auto_generated boolean`

Backfill: mevcut satırları sahibinin rolüne göre `lawyer_user_id` veya `client_user_id` kolonuna kopyala; `appointment_id` boşsa "kişisel" sayılır (RLS yine sahibine gösterir).

## 2. RLS — iki taraflı erişim

Yeni policy şablonu (her hub_* tablosu için):
```text
SELECT/INSERT/UPDATE/DELETE  USING (
  auth.uid() IN (lawyer_user_id, client_user_id, created_by)
  OR (visibility='private_lawyer' AND auth.uid()=lawyer_user_id)
  OR (visibility='private_client' AND auth.uid()=client_user_id)
)
```
+ `is_admin(auth.uid())` istisnası.

`SECURITY DEFINER` helper: `get_appointment_parties(_appointment_id)` → `(lawyer_user_id, client_user_id)`. INSERT trigger bu helper'ı çağırıp iki user_id'yi otomatik doldurur (frontend göndermek zorunda kalmasın).

## 3. Gerçek zamanlı senkron

4 tabloya `replica identity full` + `supabase_realtime` publication. `dataAdapter` içine `subscribeTable(table, appointmentId, cb)` eklenir; tab mount'unda postgres_changes dinlenir, karşı taraf eklediği anda liste yenilenir (toast: "Avukat yeni görev ekledi").

## 4. Bağlam (dava) seçici

Hub'ın üstüne **CaseContextSwitcher** komponenti: aktif randevular dropdown'ı (`appointments where status in ('confirmed','active','completed')`). Seçilen `appointmentId` tüm tab'lere prop olarak iner; tüm CRUD bu bağlamda çalışır. "Tüm davalar" seçeneği = tüm satırlar.

## 5. Etkileşim & bildirim katmanı

DB tetikleyiciler (`notifications` tablosuna yazar):
- **Görev atandı** → karşı tarafa "Size yeni bir görev atandı: …"
- **Görev tamamlandı** → diğer tarafa
- **Duruşma eklendi/değişti** → her iki tarafa "Yaklaşan duruşma güncellendi"
- **Not eklendi (shared)** → karşı tarafa
- **Hak düşürücü süre 3 gün kala** → `pg_cron` job, her iki tarafa kritik bildirim

Edge function `hub-reminders` (cron 5dk): 24sa/1sa kala in-app + (varsa) e-posta.

## 6. Timeline — otomatikleşsin

`auto_generated=true` kayıtlar trigger ile düşer:
- Randevu oluştu → "Randevu açıldı"
- Sözleşme imzalandı → "Sözleşme onaylandı"
- Ödeme alındı / taksit → "Ödeme: X TL"
- Duruşma eklendi → timeline'a otomatik
- Görev tamamlandı → timeline'a
- Karar/sonuç → manuel

UI'da `system` rozeti farklı renkte; manuel olaylar düzenlenebilir, sistem olayları read-only.

## 7. Görev sistemi v2

- Atayan/atanan rozet (avatar)
- "Müvekkilden istenen belge" şablonu — tıklayınca `documents` sekmesine deep-link
- Onay akışı: müvekkil tamamlandı→avukata "onaylar mısınız?" → avukat onaylar → kapanır
- Filtreler: Bana atananlar / Karşı tarafa atananlar / Yaklaşan / Geciken

## 8. Duruşma & süre v2

- Takvim görünümü (ay/hafta) — `react-day-picker` kullanır (zaten var)
- ICS export butonu: `/functions/hub-ics?appointment_id=...` edge fn → `text/calendar`
- "Müvekkil onayladı" tik (müvekkil "haberim var" dedi mi)

## 9. Notlar v2

- Avukat tarafında `visibility=private_lawyer` toggle (strateji notları)
- Tag çipleri, pin, arama (zaten var) — paylaşılan notlar her iki tarafta görünür
- Markdown desteği

## 10. Mesaj/belge entegrasyonu

- Görev → "Mesaj olarak gönder" butonu (SecureMessaging'e prefill)
- Belge talebi görevi → DocumentSuggestionsPanel'den şablon
- Timeline'a "X belgesi yüklendi" otomatik düşer (mevcut `documents` insert trigger'ı genişletilir)

## 11. Migrasyon kartı güncellemesi

`BackendMigrationCard` artık şunu da yapar:
- Mevcut local satırlar için **dava seçtir** (hangi appointment'a bağlanacak)
- Bağlanmayanlar `appointment_id=null` kişisel kalır

## 12. UI/Performans

- Skeleton yükleme, optimistic update
- Realtime ile gelen değişikliklere subtle highlight (2sn pulse)
- Boş durum: "Bu davada henüz görev yok — ilk görevi siz oluşturun"

## Teknik detaylar

**DB migrasyonları (1 dosya, idempotent)**
- ALTER TABLE × 4 (yeni kolonlar)
- Backfill UPDATE (mevcut satırlar için lawyer/client_user_id doldur)
- DROP POLICY eski tek-kullanıcılı → CREATE POLICY iki-taraflı
- CREATE FUNCTION `get_appointment_parties`, `hub_set_parties_on_insert` (trigger)
- CREATE FUNCTION `hub_notify_counterparty` (trigger 4 tablo)
- CREATE TRIGGER × her tabloda (insert/update)
- ALTER PUBLICATION supabase_realtime ADD TABLE × 4
- ALTER TABLE … REPLICA IDENTITY FULL × 4
- pg_cron job: deadline reminder (varsa cron extension; yoksa edge cron önerisi)

**Yeni dosyalar**
- `src/components/cases-hub/CaseContextSwitcher.tsx`
- `src/components/cases-hub/useHubRealtime.ts`
- `src/components/cases-hub/CalendarView.tsx`
- `supabase/functions/hub-ics/index.ts`
- `supabase/functions/hub-reminders/index.ts`

**Güncellenen dosyalar**
- `dataAdapter.ts` — appointmentId param + party injection
- 4 tab componenti — context switcher + realtime hook + atama UI
- `BackendMigrationCard.tsx` — dava eşleştirme adımı
- `LawyerDashboard.tsx`, `ClientCases.tsx` — switcher entegrasyonu

## Açık karar noktaları (uygulamadan önce sorulacak)

1. **Görsel — ayrı sekme mi, üstte global "Aktif Dava" seçici mi?** Önerim: üstte global switcher.
2. **Avukatın özel notları varsayılan paylaşımlı mı, özel mi?** Önerim: shared default, "Sadece bana" toggle.
3. **E-posta hatırlatma istiyor musun yoksa sadece in-app + push yeterli mi?** (Resend dev modunda kilitli — sadece test mail gider.)
4. **Takvim görünümü Day/Week/Month hepsi mi yoksa sadece Month + liste mi?**

Onay verirsen migration + kod değişikliklerini sırayla uygulayacağım.
