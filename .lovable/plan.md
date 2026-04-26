## Faz 9 — TBB Uyumlu Avukat Profil Sayfası (`/rehber/:slug`)

### Amaç
Her avukata, Paksoy benzeri **kurumsal/minimal/tek tip** bir profil sayfası. Reklam değil **"Dijital Kartvizit + Bilgi Bankası"**. Adalet Bakanlığı'nın "hukuk okuryazarlığı" vizyonuna oturur.

---

### 1. Yeni Rota: `/rehber/:slug`
- `App.tsx` içine `<Route path="/rehber/:slug" element={<LawyerGuideProfile />} />`
- `slug` formatı: `ad-soyad` (lowercase, Türkçe karakter normalize, çakışma olursa `-2`, `-3`).
- URL bilinçli olarak `/avukat/` değil **`/rehber/`** — "ticari profil" değil "rehber/bilgi" konumlandırması.

### 2. Yeni Sayfa: `src/pages/LawyerGuideProfile.tsx`
**Paksoy benzeri katı kurumsal layout** (tek sütun, geniş whitespace, serif başlık, sans gövde, hiçbir gradient/glow/badge bombardımanı yok):

#### A. Hero (üst blok — minimal)
- Sade beyaz/koyu arka plan, ortalanmış.
- Profil fotoğrafı (yuvarlak, 96px), Ad Soyad (h1, serif), tek satır altında: **Avukat · [Baro Adı] · Sicil No: 00000**.
- **YOK**: yıldız, "uzman" rozeti, deneyim yılı, "öne çıkan", fiyat, "müsait" badge'i, CTA butonu üstte.

#### B. Objektif Bilgiler (Madde 6 izin verilenler)
4-kolon grid (mobilde 1 sütun) — sadece düz metin:
- **Baro**: İstanbul Barosu
- **Sicil No**: 12345
- **Mezuniyet**: İstanbul Üniversitesi Hukuk Fakültesi (yıl YOK — kıdem reklamı sayılır)
- **Yabancı Diller**: İngilizce, Almanca

#### C. Çalışma Alanları (filtreleme amaçlı, "uzmanlık" değil)
- Başlık: **"Çalışma Alanları"** (NOT "Uzmanlık Alanları" — yönetmelik "uzmanlık" kelimesini sınırlandırır)
- Sade chip listesi, hiçbir vurgu yok. Açıklama notu: "Bu liste avukatın hukuki danışmanlık verdiği alanları belirtir; herhangi bir uzmanlık iddiası içermez."

#### D. **Bilgi Bankası — Makaleler** (Faz 9'un kalbi)
- Avukatın yazdığı/eklediği hukuki bilgi notları.
- Yeni DB tablosu: `lawyer_articles` (id, lawyer_id, title, slug, content, category, published_at, status).
- Bu fazda: tablo + RLS + statik liste UI (boş durumda "Henüz yayımlanmış makale yok" mesajı). Editör/CRUD avukat panelinde sonraki adıma bırakılır (scope guard).
- Her makale `validateLawyerText` filtresinden geçer (DB trigger).
- Liste görünümü: tarih + başlık + 2 satır özet. Tıklayınca `/rehber/:slug/makale/:articleSlug`.

#### E. İletişim & Ofis
- Telefon, e-posta, ofis adresi (varsa harita linki).
- Çalışma saatleri tablosu (pzt-cuma).
- vCard indir butonu (mevcut sistem).

#### F. Tek CTA — Mesleki Dil
- **"Dava Ön Değerlendirme Randevusu Al"** (NOT "Hizmet satın al / Avukatı tut").
- Ek alt buton: **"Dosya Analizi Talep Et"**.
- Buton stili: outline, sade, tek vurgu rengi.

#### G. Yasal Dipnot (sayfa altı, kalıcı)
> "Bu sayfa, 1136 sayılı Avukatlık Kanunu ve TBB Reklam Yasağı Yönetmeliği (09.08.2024) çerçevesinde yalnızca avukatın mesleki tanıtım bilgilerini içerir. İçerik avukatın kendi beyanına dayanır; platform 5651 sayılı Kanun kapsamında **Yer Sağlayıcı**dır. Karşılaştırmalı sıralama, müvekkil yorumu, yıldız puanı, başarı oranı ve iş hacmi bilgisi içermez."

---

### 3. **Yasak Unsurların Sayfa Genelinde Bloklanması**
- ❌ Yıldız/rating yok
- ❌ Müvekkil yorumu yok
- ❌ "Tamamlanan dava sayısı" yok
- ❌ Deneyim yılı yok (Faz 7 ile uyumlu)
- ❌ Fiyat yok (Faz 1 ile uyumlu)
- ❌ "Hızlı cevap verir / 7/24 / Uzman" rozetleri yok
- ❌ "Öne çıkan / Premium / Sponsorlu" yok
- ❌ Renkli diferansiyasyon yok — **tüm avukatlar için %100 aynı şablon**
- ✅ Sadece: ad, sicil, baro, mezuniyet, diller, çalışma alanları, makaleler, iletişim

### 4. Slug & SEO
- DB: `lawyers` tablosuna `slug TEXT UNIQUE` kolonu (migration).
- Trigger: insert/update'te ad-soyaddan slug üretir, çakışırsa `-2`, `-3`.
- `LawyerGuideProfile` içinde `<title>`, `<meta description>` (avukatın adı + baro + çalışma alanları, "en iyi" tarzı kelime YOK), `<link rel="canonical">`.
- Schema.org: `Person` + `Attorney` JSON-LD (yine sadece objektif bilgiler).
- `robots.txt`: `/rehber/` allow.

### 5. Mevcut Yerlere Bağlama
- `LawyerCard` ve `LawyerSearch` sonuç kartlarına: "Profili Görüntüle" → `/rehber/:slug` linki (yeni sekmede açar).
- `LawyerProfilePopup` altına küçük link: "Detaylı profil sayfasını aç →".
- Ana hub'larda "Avukat Profilleri" girişi YOK — sayfa kasıtlı olarak listelenmez (TBB filozofisi: aktif pazarlama değil, pasif erişim).

### 6. Sıralama Tarafsızlığı (Mevcut sistemle uyum)
- `/rehber` kök listesi YOK (kasıtlı). Sadece `LawyerSearch` üzerinden erişilir, o sayfa zaten `getNeutralRotationKey` kullanıyor (Faz 6).

### 7. DB Migration
```sql
-- 1) lawyers.slug
ALTER TABLE lawyers ADD COLUMN slug TEXT UNIQUE;
CREATE OR REPLACE FUNCTION generate_lawyer_slug() ... -- ad-soyad normalize + unique check
CREATE TRIGGER lawyers_slug_trigger BEFORE INSERT OR UPDATE OF name ON lawyers ...

-- 2) lawyers.foreign_languages (TEXT[])
ALTER TABLE lawyers ADD COLUMN foreign_languages TEXT[] DEFAULT '{}';

-- 3) lawyer_articles
CREATE TABLE lawyer_articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lawyer_id uuid REFERENCES lawyers(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  slug TEXT NOT NULL,
  excerpt TEXT,
  content TEXT NOT NULL,
  category TEXT,
  status TEXT DEFAULT 'draft', -- draft | published
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(lawyer_id, slug)
);
ALTER TABLE lawyer_articles ENABLE ROW LEVEL SECURITY;
-- RLS: SELECT published → public; INSERT/UPDATE/DELETE → owner lawyer; ALL → admin
-- Trigger: title + content üzerinde validateLawyerText DB tarafı (mevcut compliance fonksiyonu reuse)
```

### 8. Kapsam Dışı (Sonraki Faz'a)
- Avukat panelinde makale CRUD editörü (sadece tablo + boş state UI bu fazda).
- Tek tek makale detay sayfası (`/rehber/:slug/makale/:articleSlug`) — placeholder route + "Yakında" mesajı.

---

### Dosya Listesi
**Yeni:**
- `src/pages/LawyerGuideProfile.tsx`
- `src/lib/lawyer/slugify.ts`
- `supabase/migrations/<ts>_lawyer_guide_profile.sql`

**Düzenlenecek:**
- `src/App.tsx` — yeni rota
- `src/components/LawyerCard.tsx` — "Profili Görüntüle" linki
- `src/components/LawyerProfilePopup.tsx` — alt link
- `src/pages/LawyerSearch.tsx` — kart linki + select'e `slug, foreign_languages`
- `public/robots.txt` — `/rehber/` allow
- `mem://legal/saas-pivot-phases-1-2-3.md` — Faz 9 ekle

### Memory Güncellemesi
- `mem://legal/saas-pivot-phases-1-2-3.md` → Faz 9 satırı eklenecek
- Index Core'a kısa kural: "Avukat profil sayfası `/rehber/:slug` — TBB uyumlu Dijital Kartvizit + Bilgi Bankası, fiyat/yıldız/yorum/deneyim yok, tek tip şablon."

---

Onaylarsanız Default mode'a geçince DB migration + sayfa + slug üretimi + LawyerCard linki tek seferde uygulanacak.
