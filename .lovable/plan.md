
# Faz 10 — TBB Uyumlu Profil Sayfası v2 + Arama Hafızası + AAÜT Hukukileştirilmiş Servis Listesi

Üç bağlantılı iyileştirme:
1. **`LawyerGuideProfile.tsx`** — daha animasyonlu, ciddi ama kullanışlı bir "Dijital Kartvizit + Bilgi Bankası" deneyimi.
2. **Arama hafızası** — `/avukat-ara` filtreleri URL'ye senkronlanır, profile aynı sekmede gidilir, geri dönüldüğünde scroll + filtre korunur.
3. **Servis listesi terminolojisi** — "Sunulan Hizmetler" → **"Çalışma Alanları ve 2026 AAÜT Yasal Asgari Ücret Bilgilendirmesi"**; AAÜT 2026 rakamları + mahsup notu + yasal güvence metni.

---

## 1. `LawyerGuideProfile.tsx` — Animasyon + Sticky Bar + Breadcrumb

**Mevcut sorun:** Sayfa düz, geri navigasyonu yok, "ek sayfa" izlenimi vermiyor.

### A. Sticky Üst Bar (yeni)
Header'ın hemen altında `sticky top-16 z-30` bir bar:
- Sol: **Breadcrumb** → `Anasayfa › Avukat Rehberi › [İl] Avukatları › Av. Ad Soyad`
  - "[İl] Avukatları" linki → `/avukat-ara?sehir=...` (geri navigasyon)
- Sağ: İki buton
  - `← Arama Sonuçlarına Dön` (varsa `document.referrer` veya `sessionStorage.lawyerSearchState` → o URL'ye, yoksa `/avukat-ara`)
  - `Strateji Görüşmesi Planla` (primary, `CalendarClock` ikonlu) — alt satırda küçük metin: "TBB AAÜT 2026 referansı"

Bar `backdrop-blur` + `bg-background/80 border-b` ile minimal kurumsal görünüm.

### B. Hero Animasyonları (framer-motion)
- Avatar: `motion.div` `initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}` 0.5s ease-out
- İsim: `BlurText` veya basit `staggerChildren` ile harf harf fade-in (zaten `src/components/ui/blur-text.tsx` var, kullanılır)
- Alt bilgi satırları: 80ms aralıklı `fade-in-up` stagger
- Bölüm başlıkları (`<section>`): `whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }}` — scroll'da yumuşak girer
- Hover: `InfoBlock`'lara `transition-colors` + sol kenarda 2px `border-l-transparent → border-l-primary/40` hover

### C. Bilgi Bankası Vurgusu
- Section başlığı yanına hareketli `BookOpen` (Lucide) — `animate-pulse` ile yavaş nabız
- Makale satırlarında hover'da `translate-x-1` ve sol kenar barı belirir
- Empty state daha sıcak: ikon + "Bu avukat henüz hukuki bilgilendirme makalesi yayımlamamıştır." + küçük disclaimer

### D. CTA Bölümü Yeniden Düzenleme
İki CTA'yı sticky bar'la dublike etmemek için profil sonundaki bölümü bilgilendirme + tek primary CTA'ya dönüştür:
- "Bu avukatla çalışmak için" başlığı
- Alt satır: "Tüm randevular **Dava Ön Değerlendirme Görüşmesi** olarak başlar; tutar 2026 AAÜT asgari ücreti üzerinden hesaplanır ve anlaşma halinde toplam vekâlet ücretinden mahsup edilebilir."
- Tek buton: `Dava Ön Değerlendirme Randevusu Al`

### E. SEO/Erişilebilirlik
- `<nav aria-label="breadcrumb">` ile breadcrumb
- JSON-LD'ye `BreadcrumbList` schema eklenecek
- `prefers-reduced-motion: reduce` query'sinde tüm `motion` animasyonları `transition: { duration: 0 }` ile no-op

---

## 2. Arama Hafızası — URL + sessionStorage + Scroll Restore

**Hedef:** Kullanıcı `/avukat-ara`'da filtre kursun → profil sayfasına aynı sekmede gitsin → geri butonu/breadcrumb ile dönsün → filtreler + scroll pozisyonu korunsun. Ctrl+Click davranışı bozulmasın.

### A. `LawyerSearch.tsx` — URL Sync (`useSearchParams`)
React Router'ın `useSearchParams` hook'u kullanılır. Senkronlanan filtreler:
- `q` (searchTerm)
- `sehir` (selectedLocation)
- `alan` (selectedSpecialization)
- `hizmet` (selectedSubService)
- `min`, `max` (fiyat)
- `dil` (selectedLanguages, virgül)
- `parasal` (isMonetary), `tutar` (monetaryAmount)
- `asama` (selectedCaseStage)

Yöntem:
- Mount'ta URL → state hidrasyon (varsayılanlardan farklıysa).
- Filter değiştikçe `setSearchParams(..., { replace: true })` (history kirletmez).

### B. Scroll Position Restore
- `useEffect` ile `window.scrollY`'i `sessionStorage.setItem("lawyerSearchScroll", ...)` olarak debounce'lu kaydet.
- Mount'ta veriler geldikten sonra `requestAnimationFrame` içinde `window.scrollTo(0, savedScroll)`.

### C. Profil Linki — Aynı Sekme + Hibrit Davranış
Mevcut `LawyerSearch.tsx` satır 1278-1280'de zaten `<a href={/rehber/...}>` var; `target="_blank"` **eklenmez** (kullanıcı Ctrl+Click yapabilir). Sadece:
- Native `<a href>` korunur — tarayıcı standart davranışı (Ctrl+Tık → yeni sekme; düz tık → aynı sekme).
- `onClick`'te SPA içi `navigate()` kullanmaktan **kaçınılır** (hibrit davranışı bozar). Sadece `e.metaKey/ctrlKey` yoksa `e.preventDefault()` + `navigate()` yapan akıllı sürüm tercih edilebilir; ancak `<a>` + `BrowserRouter` ile React Router zaten link tıklamalarını intercept ediyor (Link component kullanılırsa). Plan: `<Link to={...}>` (react-router) ile değiştirelim — middle-click ve Ctrl+Click otomatik native davranışı korur.

### D. Geri Dönüş Hedefi
- Profil sayfasına gitmeden önce `sessionStorage.setItem("lawyerSearchReturnUrl", location.pathname + location.search)`.
- `LawyerGuideProfile`'da sticky bar'daki "Aramaya Dön" butonu bu URL'ye `navigate()` yapar; yoksa `/avukat-ara`.

### E. Breadcrumb İl Tespiti
Profil sayfasında `lawyer.address_city` varsa breadcrumb `[İl] Avukatları` olarak `/avukat-ara?sehir=<il>` üretir.

---

## 3. Servis Listesi — "Çalışma Alanları + AAÜT 2026" Hukukileştirme

`LawyerServiceDetailsModal.tsx` (avukat kartından "Hizmeti Görüntüle" ile açılan modal) güncellenecek.

### A. Başlık ve Terminoloji
- `DialogTitle`: "Hizmet Seçimi" → **"Çalışma Alanları ve 2026 AAÜT Yasal Asgari Ücret Bilgilendirmesi"**
- `DialogDescription`: "Hizmeti seçin ve fiyat aralığını görün" → **"Davaya konu olan dosya türünü seçin. Gösterilen tutarlar TBB tarafından belirlenen yasal asgari sınırdır."**
- Buton dilleri:
  - "Hizmeti Görüntüle" (LawyerSearch'teki tetikleyici) → **"Çalışma Alanlarını ve AAÜT'yi Görüntüle"**
  - "Randevu Tarihini Seç" → **"Dava Ön Değerlendirme Randevusu Al"**
  - Selected service rozeti "Seçili" aynı kalır.

### B. AAÜT 2026 Rakamlarının Görünümü
Her servis kartında mevcut "TBB AAÜT 2026 Asgari Ücreti: X TL" satırı **kalın, daha büyük puntoyla** öne çıkarılır:
```
[Konu adı]
2026 TBB AAÜT Yasal Asgari Alt Sınırı:  4.000 TL
└ Bu fiyat avukatın belirlediği fiyat değil; devletin ve baronun belirlediği asgari sınırdır.
```
- Üstteki açıklama (1 satırlık nesnel anlatım) `description` alanından gelir; yoksa varsayılan kısa metin (örn. "Büroda veya online 1 saatlik hukuki değerlendirme.")

### C. AAÜT 2026 Rakamlarının `feeRules.ts` ile Hizalanması
`src/constants/feeRules.ts` zaten `CONSULTATION_FEES` ve `COURT_BASE_FEES` içeriyor. Kullanıcının verdiği 2026 rakamları kontrol edilip uyumsuz olanlar güncellenecek (sadece eksik/yanlışsa). Migration veya kod değişikliği gerekmez — sabit dosya. Hedef rakamlar:
| Konu | AAÜT 2026 Asgari |
|---|---|
| Hukuki Danışmanlık (Sözlü) | 4.000 TL |
| Hukuki Danışmanlık (Yazılı) | 7.000 TL |
| Ceza Soruşturma Takibi | 11.000 TL |
| Asliye Hukuk Davası | 45.000 TL |
| Ağır Ceza Davası | 65.000 TL |
| Sulh Hukuk Davası | 30.000 TL |
| Tüketici Mahkemesi | 22.500 TL |

→ `feeRules.ts` mevcut sabitleri okunup uyumsuz olanlar düzeltilecek.

### D. Mahsup Notu (yeni)
Servis listesinin altına, AAÜT uyarı bloğunun **üstüne** sarı/amber bir info kartı:
> **Mahsup Hakkı:** Ön değerlendirme görüşmesi için ödenen yasal asgari ücret (4.000 TL), tarafların dava açma konusunda anlaşması durumunda toplam vekâlet ücretinden mahsup edilebilir (1136 sk. m.164).

### E. Genişletilmiş Yasal Güvence Metni
Mevcut "Gösterilen tutar 2026 AAÜT…" amber bloğu kullanıcı önerisindeki tam metinle değiştirilir:
> **Önemli Bilgilendirme:** Bu platform, 1136 sayılı Avukatlık Kanunu m.48 uyarınca bir aracılık veya iş getirme sitesi değildir. Gösterilen tutarlar Türkiye Barolar Birliği tarafından Resmi Gazete'de yayımlanan 2025-2026 Avukatlık Asgari Ücret Tarifesi (AAÜT) referans rakamlarıdır. Nihai vekâlet ücreti, işin karmaşıklığına göre avukat ve müvekkil arasında asgari tutarın altında kalmamak kaydıyla serbestçe kararlaştırılır. Platform, ödemelerden komisyon almaz; yalnızca teknik altyapı ve süreç yönetim yazılımı sağlar.

### F. İkon ve Stil Sadeleştirme
- Servis kartlarındaki "estimatedPrice" kısmını (faktör sonrası AAÜT) korur ama **rengini primary'den nötr `text-foreground`'a** çevirir; sadece "Asgari" rengi vurgulu kalır → "fiyat reklamı" izlenimi azalır.
- Renkli ikon yerine `text-muted-foreground` tonunda sade `Scale` / `Briefcase` ikonları.

---

## 4. Etkilenen Dosyalar

### Düzenlenecekler
- `src/pages/LawyerGuideProfile.tsx` — sticky bar, breadcrumb, framer-motion animasyonlar, CTA yeniden düzeni, JSON-LD `BreadcrumbList`, `prefers-reduced-motion` desteği
- `src/pages/LawyerSearch.tsx` — `useSearchParams` ile filtre URL sync, scroll restore (`sessionStorage`), profil linkini `<Link>`'e çevir + `sessionStorage` ile returnUrl kaydet
- `src/components/LawyerServiceDetailsModal.tsx` — başlık/açıklama yeniden yazımı, mahsup kartı, genişletilmiş yasal metin, vurgu rengi sadeleştirme
- `src/components/LawyerCard.tsx` (gerekirse) — "Hizmet Görüntüle" tetikleyicisinin metni `LawyerSearch` tarafında yönetilen için minimal dokunuş
- `src/constants/feeRules.ts` — 2026 AAÜT rakamları kontrolü ve gerekirse senkronizasyon (Asliye 45k, Sulh 30k, Ağır Ceza 65k, Tüketici 22.5k, Yazılı Görüş 7k vb.)

### Dokunulmayanlar
- DB / migrations (gerek yok)
- vCard, demo mod, ödeme akışı

---

## 5. Kabul Kriterleri (QA)

1. `/avukat-ara?sehir=ankara&alan=İş+Hukuku` → sayfa yenilense bile filtreler korunur.
2. Bir avukatın profil linkine **sol tık** → aynı sekmede `/rehber/<slug>` açılır; **Ctrl+Tık** → yeni sekme.
3. Profil sayfasında sticky bar her zaman görünür; "Aramaya Dön" → tam URL'ye geri döner, scroll pozisyonu korunur.
4. Breadcrumb mobilde de okunaklı (kısaltma + `truncate`).
5. `prefers-reduced-motion` aktifken tüm animasyonlar devre dışı.
6. Modal başlığı: "Çalışma Alanları ve 2026 AAÜT Yasal Asgari Ücret Bilgilendirmesi".
7. Servis kartında `2026 TBB AAÜT Yasal Asgari Alt Sınırı` ifadesi kalın görünür; Asliye Hukuk için `45.000 TL` gösterir.
8. Mahsup kartı + yeni yasal güvence metni modalda görünür.
9. Hiçbir yerde "Hızlı yanıt", "1000+ dava", "Uzman", yıldız/rating yok (TBB 7. madde).
10. JSON-LD geçerli (Google Rich Results test).

---

## 6. Açık Riskler / Notlar
- **Filtre URL sync** — bazı filtrelerin (`selectedModifierPercentages`, `clientQuestionAnswers`) URL'ye sığmaması nedeniyle bunlar `sessionStorage`'da tutulur.
- **`<Link>` geçişi** — mevcut `<a>` etiketinin yerine `<Link>` koyunca, `target="_blank"` davranışı sadece sağ tık menüsünden gelir; bu kullanıcı isteğine uygun ("aynı sekmede aç, ama Ctrl+Tık çalışsın").
- **AAÜT rakamları** — `feeRules.ts` içeriği inceleneceği için bazı hizmetler şu an farklı değerlerde olabilir; uygulama aşamasında dosya tam olarak okunup gerekirse hizalanacak.
