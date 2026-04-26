# Plan — "Dava Ön Değerlendirme ve Strateji Danışmanlığı" Modeli (Hibrit Mahsup)

Önerilen 3 adımlı stratejinin tam karşılığı. Mevcut `consultation_deposits` altyapısı korunur, üzerine **sabit AAÜT fiyatlama**, **ücretsiz AI ön filtreleme** ve **iki senaryolu seçim** eklenir.

---

## Adım 0 — Ücretsiz AI Hukuk Okuryazarlığı (YENİ)

**Konum:** Ana sayfada hero altı + `/musvekkil-paneli` quick action ("Sorunumu Anlat → Yol Haritası Al").

**Yeni dosyalar:**

**AI kullanilmasina gerek yok secilenlere göre otomatik sekilde yönlendirme saglasin sitede bulunan tüm her ana hukuk alani ve alt alanlari icin yollar olsutur AI gibi gözüksün ama ai kullanimina gerek yok** 

- `src/pages/LegalLiteracy.tsx` — sohbet tarzı 3-soruluk form (sorun özeti, taraf sayısı, mevcut belge var mı).
- `supabase/functions/legal-literacy-assistant/index.ts` 
  ```json
  { 
    "case_type": "İş Hukuku - Kıdem Tazminatı",
    "competent_court": "İş Mahkemesi",
    "aaut_minimum_2026": 45000,
    "estimated_duration_months": "8-14",
    "next_steps": ["arabulucuya başvuru zorunlu", "..."],
    "recommended_specialization": "İş Hukuku",
    "disclaimer": "Bu bilgi hukuki tavsiye değildir, genel bilgilendirmedir."
  }
  ```
  - Sistem otomatik sekilde 
    1. "Bu uzmanlıkta avukat ara" → `/avukat-ara?specialization=İş Hukuku`
    2. "Stratejik Görüşme Talep Et" → seçilen avukat sayfasına 4.000 TL kartıyla yönlendirir. ve bunlarin gidis butonlari olsun tiklayinca otomatik filtreler secilip avukat arama kismina yönlendir isterse ikinci yol olan hukuki danismlik talebi olsuturup avukatlarin ona ulasip yapilamsini diye de ekle ayrica sistemdeki avuaktin sundugu himzetlerin hepsinin AAÜT min fiaytlari oldugunu avukalat görüsmelerinden sonrra dogryulanacaklarinida belirt

**Veri saklama:** `legal_literacy_sessions` tablosu (anonim — `user_id` opsiyonel, IP hash + sonuç). Quota: oturum başına 5 sorgu (rate-limit edge function).

**TBB uyumu:** AI çıktısında **avukat adı, başarı oranı, fiyat tahmini** YOK — sadece kanun, mahkeme, AAÜT alt sınırı.

---

## Adım 1 — Sabit Fiyatlı Stratejik Görüşme (REFAKTÖR)

**Mevcut:** Avukat 1000-8000 TL arası serbest fiyat öneriyor.
**Yeni:** Sistem **sabit 4.000 TL** uygular (AAÜT 2026 sözlü danışma alt sınırı).

**Değişiklikler:**

### DB migration

```sql
-- AAÜT 2026 sözlü danışma sabit bedeli
ALTER TABLE public.case_applications 
  ALTER COLUMN consultation_fee_proposed SET DEFAULT 4000;

-- Sistem sabiti tablosu (ilerde değiştirilebilir)
CREATE TABLE public.aaut_consultation_rates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rate_type text NOT NULL UNIQUE, -- 'oral_consultation', 'written_opinion', 'strategy_session'
  amount numeric NOT NULL,
  effective_year int NOT NULL,
  legal_basis text, -- '2026 AAÜT Madde 2/1'
  created_at timestamptz DEFAULT now()
);
INSERT INTO public.aaut_consultation_rates (rate_type, amount, effective_year, legal_basis)
VALUES 
  ('oral_consultation', 4000, 2026, '2026 AAÜT - Sözlü Danışma 1 saat'),
  ('written_opinion',   6000, 2026, '2026 AAÜT - Yazılı Mütalaa'),
  ('strategy_session',  4000, 2026, '2026 AAÜT - Strateji Danışmanlığı (sözlü ile eş)');

-- propose_consultation_fee RPC: artık tutar parametresi yok, AAÜT'ten okur
CREATE OR REPLACE FUNCTION public.propose_strategy_session(
  p_application_id uuid, 
  p_session_mode text -- 'consultation_only' | 'with_credit_option'
) RETURNS TABLE(success boolean, message text, fee numeric) ...
```

### Kod değişiklikleri

- `src/components/CaseApplicationModal.tsx`: tutar input'u kaldırılır, "Stratejik Görüşme talep et (4.000 TL — AAÜT sabiti)" toggle'ı + `session_mode` seçimi (radio):
  - **"Yalnızca Danışmanlık"** → görüşme sonrası süreç biter, 4.000 TL avukatın.
  - **"Dava Açılması Durumunda Mahsup"** → dava açılırsa ilk taksite mahsup.
- `src/components/ConsultationFeeSettings.tsx`: avukatın "kendi ücretimi belirle" alanı kaldırılır; sadece bilgilendirme: "AAÜT 2026: 4.000 TL". Avukat profilinde **"Stratejik Görüşme Modu Açık"** toggle kalır (kabul ediyor mu).
- `src/components/payment/ConsultationDepositCard.tsx`: müvekkil tarafında iki senaryo açıkça anlatılır (Senaryo A/B kartı).
- `src/components/ConsultationFeePopup.tsx`: yeniden adlandır → `StrategySessionPopup.tsx`, başlık "**Dava Ön Değerlendirme ve Strateji Danışmanlığı**".

### Etiket sözlüğü güncellemesi

`src/lib/marketplace/feeCalculator.ts`:

```ts
CONSULTATION_FEE: "Dava Ön Değerlendirme ve Strateji Danışmanlığı Bedeli",
// Eklenecek alt-etiket:
STRATEGY_SESSION_CREDIT_NOTE: "Dava açılması halinde bu tutar vekâlet ücretinden mahsup edilir (2026 AAÜT Madde 2)."
```

---

## Adım 2 — "Sadece Soru Sormak İstiyorum" Akışı (YENİ)

Müvekkilin dava açma niyeti olmadan profesyonel görüş alabilmesi için.

**Yeni akış:**

- `/avukat-ara` lawyer kartında iki ayrı CTA:
  1. **"Strateji Görüşmesi Al"** (mahsup opsiyonlu) — mevcut akış.
  2. **"Yazılı/Sözlü Danışmanlık Al"** (mahsup yok, tek seferlik) — `consultation_only` mode.

**DB:**

```sql
ALTER TABLE public.consultation_deposits 
  ADD COLUMN session_mode text DEFAULT 'with_credit_option' 
    CHECK (session_mode IN ('consultation_only', 'with_credit_option')),
  ADD COLUMN session_format text DEFAULT 'video' 
    CHECK (session_format IN ('video', 'written_opinion', 'phone'));
```

**UI:**

- `src/components/StandaloneConsultationCheckout.tsx` (yeni) — case_application zorunluluğu OLMAYAN, doğrudan avukat-müvekkil eşleşmesi yaratan basit checkout. `case_applications`'a `is_standalone_consultation=true` flag'i ile sahte kayıt açar (mevcut altyapı korunsun diye).
- `consultation_only` modunda mahsup butonu hiç gösterilmez; 48h sonra escrow otomatik avukata serbest bırakılır.

---

## Adım 3 — Mahsup ve Karar Akışı (REFAKTÖR + UI)

Mevcut `credit_consultation_to_case` RPC'si zaten doğru; eksik olan UI.

**Yeni bileşen:** `src/components/StrategySessionDecision.tsx`

- Görüşme bitince avukat panelinde **3 seçenekli aksiyon kartı** açılır:
  1. **"Davayı Kabul Ediyorum"** → `Randevu Oluştur` butonu → `AppointmentBooking` modal açılır → randevu kesinleşince RPC `credit_consultation_to_case` otomatik tetiklenir (yeni trigger).
  2. **"Davayı Kabul Etmiyorum (Hukuken Uygun Değil)"** → 48h auto-release; müvekkile kibar bir red mesajı + alternatif uzmanlık önerisi.
  3. **"Müvekkil Karar Versin"** → 7 gün ek süre, ardından otomatik 2'ye düşer.
- Müvekkil panelinde aynı akış için **"Avukat Cevap Bekliyor / Karar Sürüyor / Mahsup Edildi"** durum çizgisi.

**Yeni trigger:**

```sql
CREATE OR REPLACE FUNCTION public.auto_credit_on_appointment_from_consultation()
RETURNS TRIGGER ... AS $$
BEGIN
  -- Yeni randevu, aynı lawyer+client çiftinde son 30 gün içinde 'consulted' deposit varsa otomatik mahsup
  PERFORM public.credit_consultation_to_case(d.id, NEW.id)
  FROM public.consultation_deposits d
  WHERE d.lawyer_id = NEW.lawyer_id 
    AND d.client_id = NEW.client_id
    AND d.session_mode = 'with_credit_option'
    AND d.status = 'consulted'
    AND d.credited_appointment_id IS NULL
    AND d.consulted_at > now() - interval '30 days'
  ORDER BY d.consulted_at DESC LIMIT 1;
  RETURN NEW;
END $$;

CREATE TRIGGER trg_auto_credit_consultation
  AFTER INSERT ON public.appointments
  FOR EACH ROW EXECUTE FUNCTION public.auto_credit_on_appointment_from_consultation();
```

---

## Adım 4 — Ana Sayfa & Pazarlama Diline Yansıma

`**src/components/ui/how-it-works.tsx**` — 3 adım yeniden yazılır:

1. **"Sorunu Anlat, Yol Haritanı Al"** (ücretsiz AI) — mevcut "Talep Oluştur" yerine.
2. **"Stratejik Görüşmeni Yap"** — 4.000 TL sabit, AAÜT alt sınırı, sözlü/video.
3. **"Davanı Aç (İsteğe Bağlı)"** — ödediğin bedel mahsup edilir, dava süreci başlar.

`**src/pages/Home.tsx**` — yeni `LegalLiteracyHero` bileşeni: ortada büyük input "Hukuki sorununu anlat, ücretsiz yol haritası al →".

`**PricingSection.tsx**` — müvekkil tarafı için yeni şeffaflık paneli:

- ✅ Ücretsiz AI ön değerlendirme
- 💼 Stratejik Görüşme: **4.000 TL** (AAÜT 2026 sabit)
- 🔄 Dava açılırsa: Mahsup edilir (vekâlet ücretinden düşülür)
- ℹ️ Platform komisyonu: %0 (sadece banka POS bedeli %2.5)

---

## Adım 5 — Müvekkil Panelinde Yeni Bölüm

**Yeni rota:** `/musvekkil-stratejik-gorusmelerim` (ClientLayout içinde).

- `src/pages/ClientStrategySessions.tsx` — geçmiş ve aktif `consultation_deposits` listesi.
- Her kart: avukat avatarı, tarih, mod (Sadece Danışmanlık / Mahsup Opsiyonlu), durum (Ödendi / Görüşüldü / Mahsup Edildi / İade Edildi), aksiyonlar.
- Sidebar'a yeni link: **"Strateji Görüşmelerim"** (`MessageSquare` ikon, `consultation_deposits` count badge).

---

## Adım 6 — TBB Reklam Yasağı Kontrolleri

- AI yanıtlarında avukat ismi/başarı vaadi içermesin → `validateLawyerText` filtresi AI çıktısına da uygulanır.
- "İndirim", "ücretsiz görüşme", "ilk seans bedava" ifadeleri DB trigger ile bloklanır (zaten `validate_lawyer_profile_compliance` var; mesaj/hizmet açıklamasına genişletilir).
- Mahsup açıklamasında **yasal dayanak** zorunlu: "2026 AAÜT Madde 2 uyarınca".

---

## Etkilenecek Dosyalar (~18 + 3 yeni edge function/migration)

**Yeni:**

- `src/pages/LegalLiteracy.tsx`
- `src/pages/ClientStrategySessions.tsx`
- `src/components/StandaloneConsultationCheckout.tsx`
- `src/components/StrategySessionDecision.tsx`
- `src/components/LegalLiteracyHero.tsx`
- `supabase/functions/legal-literacy-assistant/index.ts`

**Refaktör:**

- `src/components/CaseApplicationModal.tsx`
- `src/components/ConsultationFeeSettings.tsx`
- `src/components/ConsultationFeePopup.tsx` → `StrategySessionPopup.tsx`
- `src/components/payment/ConsultationDepositCard.tsx`
- `src/lib/marketplace/feeCalculator.ts` (etiket sözlüğü)
- `src/components/ui/how-it-works.tsx` (3 adım yeniden)
- `src/pages/Home.tsx` (LegalLiteracyHero ekle)
- `src/components/PricingSection.tsx` (müvekkil şeffaflık paneli)
- `src/components/ClientSidebar.tsx` (yeni link)
- `src/App.tsx` (2 yeni rota)
- `src/pages/LawyerSearch.tsx` (lawyer kart CTA'ları)
- `src/components/ClientLayout.tsx` (sidebar count)

**DB migration:**

- `aaut_consultation_rates` tablosu + 3 seed satır
- `consultation_deposits.session_mode` + `session_format` kolonları
- `propose_strategy_session` RPC (eski `propose_consultation_fee` deprecate)
- `auto_credit_on_appointment_from_consultation` trigger
- `legal_literacy_sessions` tablosu (anonim AI log)

---

## Sonuç


| Aşama                     | Müvekkil deneyimi                           | Avukat deneyimi                  | Yasal pozisyon              |
| ------------------------- | ------------------------------------------- | -------------------------------- | --------------------------- |
| **0. AI Filtreleme**      | Ücretsiz, anonim, "ne yapmalıyım" cevabı    | Sisteme sadece ciddi talepler    | Hukuk okuryazarlığı (yasal) |
| **1. Stratejik Görüşme**  | 4.000 TL = profesyonel görüş + yol haritası | AAÜT alt sınırı garanti          | AAÜT 2026 zorunlu danışma   |
| **2. Karar**              | Mahsup → "param yanmadı"                    | Müvekkili bağladı, peşinatı aldı | Mahsup ilkesi (yasal)       |
| **3. Sadece Danışmanlık** | Dava niyeti olmadan görüş alabilir          | Tek seferlik iş, eski hak yok    | Yazılı/Sözlü Danışma (AAÜT) |


**Platform geliri:** Avukat aylık SaaS aboneliği (mevcut PricingSection) + bank fee (%2.5). **Komisyon yok.** Hapis riski olan "aracılık" suçundan tamamen kurtulur.