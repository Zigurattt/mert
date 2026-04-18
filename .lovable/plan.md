

User wants:
1. Müvekkillere Göre kart tasarımını "Randevulara göre" listesindeki güzel sıralı görünüme çevir
2. Müvekkil 360° → "Genel Bakış" sekmesini avukat-dostu komut merkezi yap:
   - Toplam randevu sayısı
   - Her randevunun transkripti (varsa link)
   - Yapılacaklar (next actions / hatırlatmalar)
   - Duruşma tarihi ekle/çıkar
   - Yeni randevu oluştur butonu (mevcut AppointmentBooking)
   - Yüklenen belgeler özeti
   - Müvekkil kaynağı (direct booking vs case_listing application)
3. Aylık ödeme grafiğini daha dolgun/okunaklı yap (kümülatif alan)

Let me check the relevant files to understand structure.

I need to look at:
- LawyerMyCases.tsx — the appointments list rendering style
- ClientFullDetailView.tsx — overview tab
- MonthlyPaymentChart.tsx — chart improvements
- DB: hearing_dates / case_listings.id reference on appointments

Let me check schema for hearing dates and case listing source.

I'll plan based on what I know — appointments table has case_subject, and case_listings table exists. I'll need a new `client_hearings` table or use existing fields.

Plan:

## Plan — Müvekkil 360° "Komut Merkezi" Üst Seviye İyileştirme

### A) Müvekkillere Göre Kartlar — Liste Stiline Çevir
`ClientGroupsGrid.tsx` → grid kart yerine `LawyerMyCases.tsx` "Randevulara Göre" listesindeki **yatay sıra** stiline geçir:
- Sol: Avatar + ad + e-posta + telefon
- Orta: Aktif dava türü chip + aşama rozeti + aciliyet
- Sağ: Toplam tutar + son güncelleme + ChevronRight
- Hover'da hafif vurgu, tıkla → 360° aç
- Üstte aynı arama + sıralama (Aciliyet / Tarih / Tutar) + sayım rozeti

### B) Genel Bakış Sekmesi — Avukat Komut Merkezi
`ClientFullDetailView.tsx` Overview tabını sıfırdan kur. 4 yatay blok:

**Blok 1 — Hızlı Bilgiler Şeridi**
- Müvekkil kaynağı: "Doğrudan Randevu" / "Dava İlanı: [başlık]" (case_listings.id varsa)
- Toplam randevu sayısı (geçmiş + gelecek ayrımı)
- İlk temas tarihi · Son temas tarihi
- Aktif dava türleri (chips)

**Blok 2 — Yapılacaklar & Hatırlatmalar (sticky uyarı kartı)**
- Yaklaşan deadline'lar: lawyer_response, document_upload, document_correction, remaining_payment, hearing_date
- Her satır: ikon + açıklama + countdown + "Hallet" CTA
- Renk kodu: kırmızı (24sa) · amber (3 gün) · normal

**Blok 3 — Randevu & Duruşma Yönetimi**
- "Yeni Randevu Oluştur" butonu → mevcut `AppointmentBooking` modal aç
- "Duruşma Tarihi Ekle" butonu → küçük modal (tarih + saat + mahkeme + not)
- Listele: önceki + gelecek randevular kompakt timeline (tarih · tip · durum · transkript varsa link)
- Her duruşma satırında düzenle/sil

**Blok 4 — Belgeler & Transkriptler Özeti**
- Müvekkil tarafından yüklenen belgeler sayısı + son 3'ü
- Avukat tarafından yüklenen UYAP belgeleri sayısı + son 3'ü
- Görüşme kayıtları + transkriptleri (meeting_recordings + meeting_transcripts varsa)
- "Tümünü Gör" → Belgeler sekmesine yönlendir

### C) Aylık Ödeme Grafiği — Görsel İyileştirme
`MonthlyPaymentChart.tsx`:
- ComposedChart yerine **AreaChart + Bar combo**
- Kümülatif alan dolgun gradient (yeşil → şeffaf), daha kalın stroke
- Bar daha geniş, yuvarlak köşeler
- Tooltip büyütülmüş kart formatında: ay · ödenen · bekleyen · kümülatif · net avukat payı
- Y ekseni format: 1.2K₺ / 15K₺ kısaltma
- X ekseni: ay adı + yıl kısa
- Boş aylar daha soluk grid çizgisi
- Üst chip'ler: Toplam tahsil · Aylık ortalama · En yüksek ay

### D) DB / Schema Değişiklikleri

**Yeni tablo gerekli:**
```sql
CREATE TABLE public.client_hearings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  lawyer_id uuid NOT NULL REFERENCES lawyers(id) ON DELETE CASCADE,
  appointment_id uuid REFERENCES appointments(id) ON DELETE SET NULL,
  case_file_id uuid REFERENCES lawyer_case_files(id) ON DELETE SET NULL,
  hearing_date timestamp with time zone NOT NULL,
  court_name text,
  hearing_type text, -- 'durusma', 'kesif', 'mutalaa'
  notes text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);
```
+ RLS: avukatın sadece kendi müvekkillerinin duruşmalarını görmesi/yönetmesi.

**Mevcut alanlar kullanılacak:**
- `appointments.case_listing_id` (kaynak tespiti için)
- `meeting_transcripts` / `meeting_recordings` (varsa)
- `shared_documents` (yüklenen belgeler)

### E) Dosya Değişiklikleri

| Dosya | İşlem |
|---|---|
| `src/components/lawyer-clients/ClientGroupsGrid.tsx` | Liste stiline refactor |
| `src/components/lawyer-clients/ClientFullDetailView.tsx` | Overview tab yeniden yaz, hearing modal entegre |
| `src/components/lawyer-clients/MonthlyPaymentChart.tsx` | Görsel iyileştirme (AreaChart) |
| `src/components/lawyer-clients/HearingDateModal.tsx` | **Yeni** — duruşma ekle/düzenle |
| `src/components/lawyer-clients/UpcomingDeadlines.tsx` | **Yeni** — yapılacaklar şeridi |
| `src/components/lawyer-clients/ClientSourceBadge.tsx` | **Yeni** — kaynak rozeti |
| `src/hooks/useClientFullDetails.ts` | hearings + case_listing source ekle |
| `src/utils/demoDataGenerator.ts` | Demo hearings + transkript verisi |
| **Migration** | `client_hearings` tablosu + RLS |

### Tahmin
1 migration · ~9 dosya · tek iterasyon.

