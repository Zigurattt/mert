

## Tur 2 — İç Sayfa Modernizasyonu (Davalar + Randevular + Müvekkiller)

8 hedef sayfayı **modern, sade, mobil-uyumlu, realtime bağlı** standarda taşıyoruz. Önceki turda oluşturulan `PageHeader`, `EmptyState`, `Skeleton` bileşenleri her sayfada kullanılacak.

### Standart Şablon (Her Sayfaya Uygulanır)

1. **PageHeader** — başlık + sayım rozeti + sağda arama/filtre slotu
2. **Skeleton loading** — `animate-spin` div yerine 3-6 kart skeleton
3. **EmptyState** — boş listede ikon + başlık + CTA
4. **Stagger animation** — `framer-motion` ile liste girişi (50ms delay)
5. **Hover state** — `hover:scale-[1.01]` + shadow
6. **Mobil compact** — `p-4 md:p-6`, kart padding küçültme
7. **Realtime** — `useCaseRealtime` hook entegrasyonu (zaten varsa korunur)

---

### Hedef Sayfalar & Özel Düzenlemeler

**A) Davalar Grubu**

1. `LawyerMyCases.tsx` — Davalarım
   - Filter chip'leri: Aktif / Tamamlanan / Beklemede
   - Empty CTA: "Dava İlanlarına Göz At" → ilanlar tab'ı

2. `LawyerClientsGrid.tsx` — Müvekkillerim
   - Mevcut grid korunur, header sadeleştirilir
   - Skeleton ekle (mevcut spinner kalkar)
   - Empty state iyileştirilir

3. `lawyer-case-files/AllCaseFilesList.tsx` — Tüm Dosyalarım
   - Filter: Açık / Kapalı / Devam Ediyor
   - İlerleme yüzdesi progress bar (mevcut `progress_percentage`)

4. `CaseListings.tsx` (avukat görünümü) — Dava İlanları
   - Mevcut filtreler korunur
   - Kart başına stagger animasyon

5. `MyApplications.tsx` — Tekliflerim
   - Status chip'leri (Beklemede / Kabul / Red)
   - Empty CTA: "Yeni İlanlara Başvur"

**B) Randevular Grubu**

6. `LawyerAppointmentsManager.tsx` — Görüşmelerim
   - Tab: Bugün / Bu Hafta / Tümü
   - Pending randevulara amber border vurgusu
   - Realtime: yeni randevu geldiğinde toast + fade-in

7. `LawyerCalendar.tsx` — Takvim
   - Header sadeleştirme (başlık zaten EventManager içinde, dış başlık compact)

8. `LawyerAvailabilityManager.tsx` — Müsaitlik
   - Gün kartları compact grid
   - Hızlı slot ekleme bottom-sheet (mobil)

---

### Yeni / Güncellenecek Dosyalar (~10)

**Yeni helper:**
- `src/components/ui/list-skeleton.tsx` — 3-6 kart skeleton wrapper (tekrar kullanım için)
- `src/components/ui/stagger-list.tsx` — `framer-motion` stagger wrapper

**Güncellenecek (8 sayfa):**
- `LawyerMyCases.tsx`
- `LawyerClientsGrid.tsx`
- `lawyer-case-files/AllCaseFilesList.tsx`
- `CaseListings.tsx`
- `MyApplications.tsx`
- `LawyerAppointmentsManager.tsx`
- `LawyerCalendar.tsx`
- `LawyerAvailabilityManager.tsx`

### Teknik Notlar

- **Yeni tablo / migration yok** — tamamen frontend modernizasyonu
- **Realtime** mevcut `useCaseRealtime` hook'u kullanılır
- **Demo modu** — mevcut `(Demo)` rozet sistemi korunur, ek değişiklik yok
- **Dark theme** — mevcut zinc/black palet ile uyumlu, ek renk eklenmez
- **Animasyon** — minimal (200-300ms fade + stagger), abartı yok

### Tahmin

Tek iterasyon, 10 dosya. Onayla başlıyorum.

