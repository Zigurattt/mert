
# Panel IA Yenileme — Müvekkil & Avukat

## Sorun (mevcut durum analizi)

**Avukat panelinde tespit edilen tekrarlar / karışıklık:**
- "Davalarım", "Müvekkillerim", "Tüm Dosyalarım" üç ayrı sekme — ama müvekkile tıklayınca o müvekkilin davaları, dosyaları, mesajları, randevuları, notları zaten geliyor → **2 kez tab kazma**.
- Sidebar'da "Davalarım" + "Danışmanlık Talepleri" + "Randevular" altında 4-5'er alt sekme → görsel gürültü.
- "Strateji Görüşmeleri" hem `Danışmanlık Talepleri` altında hem de aslında bir randevu türü → mantıksal yanlış yerde.
- "Hizmetlerim" Finans altında — kavramsal olarak hizmet sunumu finanstan ayrı.
- Üst tab + alt SectionTabs + ClientDetailPanel'in kendi tab'ı → **3 katlı tab katmanı**.
- "Mesajlar" sidebar'da ayrı bir link ama Müvekkil 360 içinde de aynı thread var.

**Müvekkil panelinde:**
- "Davalarım" sayfasında 6 üst tab (Aktif / İlanlarım / Duruşmalar / Görevler / Notlar / Zaman Çizelgesi) — duruşma, görev, not, zaman çizelgesi aslında **belirli bir davanın detayı**, üst seviye tab olmamalı.
- "Ön Değerlendirmeler", "Stratejik Görüşmelerim", "Ödeme Planlarım", "Randevular", "Takvim" sidebar'da ayrı 5 link → Hepsi aynı "danışmanlık akışı"nın aşamaları.
- "Avukat Ara" + "Dava Talebi Oluştur" iki farklı giriş kapısı; kullanıcı hangisini ne zaman seçeceğini bilmiyor.

**Eksik:** Hukuk bürosu (firm) alanı yok — solo + büro avukatları aynı görünüyor.

---

## Yeni Bilgi Mimarisi

### Avukat Sidebar (eski 6 grup → 5 ana giriş)

```text
1. Genel Bakış         (overview)
2. İş Akışı            (workspace)        ← Davalar + Müvekkiller + Dosyalar TEK YER
   • Müvekkillerim   ← varsayılan görünüm
   • Davalar/Dosyalar ← müvekkilden bağımsız liste
   • Duruşmalar & Süreler  (cross-cutting takvim view)
3. Talepler & Görüşmeler  (pipeline)      ← Danışmanlık Talepleri + Strateji + Plan Önerileri
4. Randevular & Takvim  (schedule)        ← Görüşmelerim + Takvim + Müsaitlik + Google
5. Hukuki Araçlar       (tools, mevcut hali iyi)
6. Finans               (finance)
   • Hizmetlerim BURADAN ÇIKARILIP "İş Akışı" içinde "Hizmet Kataloğum" sekmesine alınır
─────────
Profil & Büro (NEW)
Ayarlar
Yardım
Çıkış
```

**"İş Akışı" hub'ı (workspace)** — Müvekkil-merkezli tasarım:
- Sol panel (büyük): Müvekkil listesi + arama + "Yeni Pairing" butonu
- Müvekkile tıklayınca **Müvekkil 360** (tab yerine accordion-card şeritleri):
  - Üst şerit: Özet kartı (ad, iletişim, toplam ödeme, aktif dava sayısı, son görüşme) + hızlı eylem butonları (Mesaj • Görüşme Aç • Dosya Yükle • Not • Randevu Ekle)
  - Sekmeler tab değil **horizontal pill nav** (Cal.com tarzı, tek satır, animasyonlu underline): Genel Bakış · Davalar · Belgeler · Notlar · Mesajlar · Ödemeler · Zaman Çizelgesi
  - Müvekkil seçilmediğinde sağ panel "Müvekkilinizi seçin" ipucu + en son aktif 3 müvekkil kartı.

### Müvekkil Sidebar (eski 7+ link → 5 ana giriş)

```text
1. Genel Bakış          (dashboard)
2. Hukuki Süreçlerim    (matters)         ← TEK GİRİŞ
   • Aktif Davalarım
   • Talep & Ön Değerlendirmeler          ← İlanlarım + Avukat ön değerlendirmeleri
   • Stratejik Görüşmelerim
3. Randevular & Takvim
4. Avukat Bul                              ← (Avukat Ara) — ana CTA "Hızlı talep oluştur" yan butonu
5. Mesajlar
─────────
Finans (Ödeme planları + ödeme geçmişi BİRLEŞİR)
Profil
Yardım
Çıkış
```

**"Hukuki Süreçlerim" sayfası**: Tek üst pill-nav (3 sekme), her sekmenin **içindeki** detay sayfasına girince tab DEĞİL "geri" butonu + aşamaları breadcrumb olarak gösteren CaseProgressBar (ön değerlendirme → sözleşme → görüşme → ödeme → tamamlandı).

### Hukuk bürosu (firm) — opsiyonel alan

- Avukat profili → "Profil & Büro" sekmesinde:
  - `firm_name` (string, opsiyonel), `firm_role` (Kurucu/Ortak/Avukat/Stajyer), `firm_address`, `firm_website`
  - DB: `lawyers` tablosuna 4 nullable kolon migration'ı.
- Public rehber sayfası (`/rehber/:slug`) — eğer firma doluysa "Bağlı Olduğu Büro" satırı gösterilir; boşsa hiç gösterilmez.
- Ana sayfa hero formunda kayıt olurken "Bireysel avukatım / Bir büroda çalışıyorum" toggle (opsiyonel) — seçilirse büro adı sorulur. (TBB reklam kalkanı validateLawyerText filtresi büro adına da uygulanır.)

---

## Etkilenen dosyalar

**Yeniden yazılacak / büyük güncelleme:**
- `src/components/LawyerSidebar.tsx` — 6 grup → 5 ana giriş yapısı.
- `src/components/ClientSidebar.tsx` — 7+ link → 5 ana giriş.
- `src/pages/LawyerDashboard.tsx` — `cases-hub` ve `listings-hub` SectionTabs blokları → tek `workspace` görünümüne taşı.
- `src/components/ClientDetailPanel.tsx` — TabsList → horizontal pill-nav (`SegmentedNav` yeni component) + sticky özet şeridi + hızlı eylem barı.
- `src/pages/ClientCases.tsx` → `ClientMatters.tsx` (yeni isim mantığı), 6 tab → 3 tab + alt detay drill-down.

**Yeni dosyalar:**
- `src/components/ui/segmented-nav.tsx` — Cal.com tarzı animasyonlu pill-nav (framer-motion `layoutId`).
- `src/components/ui/quick-action-bar.tsx` — sticky hızlı eylem butonları (Müvekkil 360 üstü).
- `src/components/lawyer/LawyerWorkspace.tsx` — yeni "İş Akışı" hub container.
- `src/components/lawyer/LawyerFirmFields.tsx` — büro alanları formu.
- `src/components/client/MattersHub.tsx` — Müvekkil "Hukuki Süreçlerim" container.
- `src/components/client/CaseProgressBar.tsx` — 5-aşama breadcrumb.

**Veri tabanı (migration):**
- `lawyers` tablosuna: `firm_name text`, `firm_role text`, `firm_address text`, `firm_website text` (hepsi nullable).
- `validateLawyerText` trigger'ı `firm_name` alanına da uygulanır.

**Ana sayfa:**
- `src/components/CaseListingHero.tsx` (kayıt formu) → opsiyonel "Bağlı olduğum büro" toggle.

---

## Etkileşim / animasyon detayları

- **Pill-nav**: framer-motion `layoutId="active-pill"` ile underline kayar, 220ms spring.
- **Müvekkil 360 quick actions**: hover'da koyu bordo (sistem token'ı), `tap` scale 0.97.
- **Sayfa geçişleri**: `AnimatePresence mode="wait"` + 12ms stagger.
- **Drill-down (müvekkil → dava detayı)**: shared layout ID ile kart "büyür" geçişi.
- Mobilde sidebar grupları akordeon → tek seviye sticky bottom-tab (5 ikon: Genel/İş/Talepler/Randevu/Profil).

---

## Korunacak özellikler (silinmeyecek)

Hiç bir mevcut özellik kaldırılmayacak — sadece bulundukları yer değişiyor:
- UYAP belgeleri, Diploma upload, KYC, Abonelik, Acil talepler (avukat acil talep paneli silinmedi, "Talepler & Görüşmeler" altında "Acil Konsültasyon" sekmesinde kalır), Demo modu, MFA, Pairing kodları, Hak ediş raporları, Google Calendar entegrasyonu, Hukuki araçlar (Dilekçe / Emsal / Akademik / Arabuluculuk / Sözleşme analizi / Transkript), Yardım merkezi, Ayarlar.

## Onay sonrası uygulama sırası

1. DB migration (büro alanları).
2. Yeni `segmented-nav` + `quick-action-bar` + `case-progress-bar` UI primitive'leri.
3. Avukat: `LawyerWorkspace` hub + `ClientDetailPanel` yenilenmesi + `LawyerSidebar` sadeleşme.
4. Müvekkil: `MattersHub` + `ClientSidebar` sadeleşme + `ClientCases` 3 tab'a indirme.
5. Profil & Büro alanlarının `LawyerProfileForm` + `/rehber/:slug` entegrasyonu.
6. Ana sayfa kayıt formuna opsiyonel büro toggle'ı.
7. Mobil bottom-tab + dashboard tour metinlerini yeni IA'ya göre güncelleme.

Onaylarsanız adım adım uygularım.
