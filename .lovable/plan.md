
# Avukat ↔ Müvekkil Eşleşme Kodu Sistemi + Ana Sayfa SaaS Konumlandırması

İki ana iş var: **(A)** Avukat ve müvekkilin benzersiz şifreli eşleşme kodlarıyla birbirine bağlanabilmesi, davet/referans akışı, otomatik müvekkil listesi entegrasyonu. **(B)** Bu özelliği ana sayfada öne çıkararak tüm hero metinlerini "SaaS dijital ofis" diline çevirmek (avukatlar için "mevcut müvekkillerinizi de sisteme ekleyin" mesajı).

---

## A) Eşleşme Kodu Sistemi (Backend + Panel)

### 1. Veritabanı (yeni tablolar)

**`pairing_codes`** — Her avukat ve müvekkil için benzersiz, rotatable kod.
- `id`, `owner_user_id` (auth.users), `owner_role` ('lawyer'|'client')
- `code_hash` (SHA-256 hash; düz kod asla DB'de saklanmaz)
- `code_prefix` (ilk 4 karakter — UI'da "AVK-XXXX••••" gösterimi için)
- `created_at`, `rotated_at`, `is_active`
- Düz kod sadece **oluşturulurken** kullanıcıya bir kez gösterilir; sistem hash'i saklar.
- Kod formatı: `AVK-XXXX-XXXX-XXXX` (avukat) / `MVK-XXXX-XXXX-XXXX` (müvekkil) — Crockford Base32, çakışmasız.

**`lawyer_client_pairings`** — Onaylanmış eşleşmeler.
- `id`, `lawyer_id`, `client_id`, `paired_at`, `paired_via` ('code'|'invite_referral'|'appointment')
- `status` ('active'|'unpaired'), `unpaired_at`
- Unique `(lawyer_id, client_id)`.

**`pairing_invitations`** — Avukatın müvekkile e-posta/SMS ile gönderdiği davet referansları.
- `id`, `lawyer_id`, `referral_token` (rastgele 16 char), `invited_email` (opsiyonel), `expires_at`, `consumed_at`, `consumed_by_client_id`
- Kayıt sırasında `?ref=TOKEN` URL parametresi ile yakalanır → otomatik eşleşme.

**RPC fonksiyonları** (SECURITY DEFINER, search_path = public):
- `generate_pairing_code(p_role)` → düz kodu döner, hash'i kaydeder, eskisini pasifleştirir.
- `redeem_pairing_code(p_code)` → çağıran kullanıcının rolünü tespit eder, hash'i bulur, karşı tarafı doğrular, `lawyer_client_pairings` satırı yaratır, iki tarafa bildirim atar. Rate-limit: 5 deneme / 10 dk.
- `create_pairing_invitation(p_email)` → avukat için davet token üretir.
- `consume_invitation_on_signup(p_token, p_client_id)` → yeni müvekkil kaydı sırasında trigger'dan çağrılır.

**RLS:** Kodlar yalnız sahibine görünür. Pairings, sadece eşleşmenin iki tarafına. Davetler sadece davet eden avukata.

### 2. Mevcut akışlarla entegrasyon

`LawyerClientsGrid` şu an müvekkil listesini **sadece appointments** üzerinden çekiyor. Yeni mantık:
- Müvekkil listesi = `lawyer_client_pairings` (active) ∪ `appointments` üzerinden tespit edilenler — UNION + dedupe.
- Eşleşmiş ama henüz randevusu olmayan müvekkiller için kart üzerinde "Randevu oluştur / Mesaj gönder / Dava aç" hızlı aksiyonları (mevcut `lawyer-clients/*` modallarını yeniden kullanır).
- Mesajlaşma kilidi (`secure-messaging-locked-model`): bugün "appointment + ödeme" şartı var. Eşleşmiş müvekkillerle de **ücretsiz bilgilendirme/randevu daveti mesajları** açılır; ön görüşme/dava ile ilgili tüm dosya & ödeme akışları halen randevu+ödeme şartına bağlı kalır (TBB & escrow uyumu korunur).

### 3. Yeni UI bileşenleri

**Avukat paneli** (`LawyerDashboard` içinde yeni "Müvekkillerim" sekmesi başına eklenir):
- `LawyerPairingPanel.tsx`: 
  - "Eşleşme Kodum" kartı — kodu oluştur/yenile, kopyala, QR olarak göster, paylaş.
  - "Müvekkil kodu ile ekle" girişi.
  - "Davet bağlantısı oluştur" → `https://.../auth?ref=TOKEN` linkini panoya kopyalar.

**Müvekkil paneli** (`ClientDashboard` "Avukatım" alanında):
- `ClientPairingPanel.tsx`:
  - "Eşleşme Kodum" kartı.
  - "Avukat kodu ile bağlan" girişi.
  - Mevcut eşleşmiş avukat(lar) listesi.

**Auth ekranı** (`Auth.tsx`):
- Sign-up formuna opsiyonel **"Avukat davet kodum (varsa)"** alanı + URL'den `?ref=` ön-doldurma.
- Kayıt başarılı → `consume_invitation_on_signup` çağrısı + toast "Avukatınızla eşleştiniz".

### 4. Güvenlik notları

- Kod düz metin asla DB'ye yazılmaz; sadece `code_hash` (SHA-256 + server-side pepper, Edge Function `generate-pairing-code` içinde).
- Kod görüntüleme her seferinde "Yeni kod oluştur" gerektirir (eski kod pasifleşir).
- 5 yanlış denemede 10 dk rate-limit (`failed_login_attempts` deseninin aynısı).
- `audit_logs`'a `pairing_code_redeemed` / `pairing_invitation_created` event'leri yazılır.
- TBB Reklam Yasağı kalkanı: davet metinleri sabit şablon, avukat serbest metin yazamaz.

---

## B) Ana Sayfa SaaS Yeniden Konumlandırması

Tek dosya değişikliği büyük çoğunluk metin (kopyalanabilir, güvenli). Görsel hiyerarşi korunur; sadece dil "müvekkil bulma pazarı" yerine **"avukat + mevcut müvekkillerini yöneten dijital ofis"**'e döner.

### 1. `AnimatedHero` (en üst başlık alanı)
Mevcut alt başlık: "Baro sicilli avukatlarla iletişim kurabileceğiniz tarafsız altyapı."  
**Yeni:** İki satırlı, çift hedef kitleyi vurgulayan açıklama:
> "Müvekkiller için baro sicilli avukatlarla güvenli iletişim. Avukatlar için mevcut ve yeni müvekkillerinizi tek panelden — randevu, dava, dosya, mesajlaşma ve ödeme — yönetin."

### 2. `SearchForm` altındaki CTA (`Sorununuzu anlatın...`)
Bu kalır, sadece **mobilde** çok büyük göründüğü için padding/typography küçültülür (`text-sm sm:text-base`, `py-3`, ikon boyutu `w-3.5`). İçerik aynı.

### 3. `CinematicPlatformHero` ("Hukukun her şeyi tek bir yerde")

**Alt metin güncellemesi** — şu anki "Avukat arama, dosya yönetimi..." cümlesi şöyle olur:
> "Avukat arama, **mevcut müvekkillerinizi tek tıkla sisteme ekleme**, dosya yönetimi, güvenli mesajlaşma, randevu, ödeme planı, video görüşme ve UYAP belge takibi — hepsi avukatımdan'da."

**Floating pill'lere yeni öğe** (desktop + mobile grid):
- "Eşleşme kodu ile müvekkil ekle" pill'i eklenir (Sparkles ikon).

**Mockup içine eşleşme kartı**:
- *Desktop (`LaptopFrame`)*: Mevcut `desktopPreview` görseli kalır; üstüne hafif sağ-üst köşeye absolute "Müvekkil eşleşti — AVK-7K2Q-•••" mini toast kartı yerleştirilir (CSS, GSAP fade-in).
- *Mobile (`PhoneFrame`)*: Mevcut "Lawyer + live status" kartının hemen altına yeni bir `cph-phone-panel` eklenir:
  - Başlık: "Eşleşme Kodum"
  - Mono font kod: `AVK-7K2Q-•••• ••••` (maskeli)
  - "Kopyala" + "Yenile" minik ikon butonları (sadece dekoratif)
  - Alt satırda küçük ipucu: "Müvekkilinize verin, anında bağlansın."

### 4. Yeni "PlatformShowcase" üstü mini şerit (opsiyonel — kullanıcının istediği "en başta yerleştir" kısmı)

`Home.tsx` içinde `CinematicPlatformHero` ile divider arasına küçük bir **pairing teaser bandı** koyulur (full width değil, max-w-4xl, tek satır iki kart):
- Sol kart (avukat): "🔐 Eşleşme kodunuzla mevcut müvekkillerinizi 10 saniyede sisteme alın"
- Sağ kart (müvekkil): "🤝 Avukatınızın kodu varsa girin — tüm dosyalarınız tek panelde"
- Tıklanır → `/auth` (rol seçimine göre).

### 5. `PlatformShowcase` içindeki avukat sekmesi
Mevcut özellik listesine "Müvekkil Eşleşme Kodu (kendi panelinizde takip)" maddesi eklenir; demo görselde mockup kart aynı stille tekrar kullanılır.

---

## Teknik Detaylar (geliştiriciler için)

**Yeni dosyalar:**
- `supabase/migrations/<ts>_pairing_system.sql` — 3 tablo, 4 RPC, RLS, trigger.
- `supabase/functions/generate-pairing-code/index.ts` — düz kodu üretir (Crockford Base32, 12 char), hash'ler, döner. Pepper `Deno.env.get('PAIRING_CODE_PEPPER')` (yeni secret).
- `supabase/functions/redeem-pairing-code/index.ts` — rate-limit + RPC çağrısı.
- `src/components/pairing/LawyerPairingPanel.tsx`
- `src/components/pairing/ClientPairingPanel.tsx`
- `src/components/pairing/PairingCodeCard.tsx` (ortak: gösterim + kopya + QR)
- `src/lib/pairing/codeFormat.ts` — `formatCode`, `maskCode`, `validateCodeShape`.

**Değişen dosyalar:**
- `src/components/LawyerClientsGrid.tsx` — UNION mantığı.
- `src/pages/LawyerDashboard.tsx` ve `src/pages/ClientDashboard.tsx` — yeni paneli sekme/ana ekrana yerleştir.
- `src/pages/Auth.tsx` — opsiyonel `?ref=` alanı + tüketim çağrısı.
- `src/components/ui/animated-hero.tsx` — alt başlık metni.
- `src/components/ui/cinematic-platform-hero.tsx` — alt metin, yeni pill, mockup eşleşme kartı (desktop toast + mobile panel).
- `src/pages/Home.tsx` — pairing teaser bandı.
- `src/components/PlatformShowcase.tsx` — avukat sekmesine yeni özellik maddesi.

**Mevcut sistemle çakışma riski yok**: appointments tabanlı müvekkil tespiti ek olarak kalır (geriye dönük uyum); pairings sadece **birleşim** olarak gelir.

**Yeni secret istenir**: `PAIRING_CODE_PEPPER` (32 karakter rastgele).

---

## Kullanıcı Akışı (özet)

```text
Avukat:  Panel → "Eşleşme Kodum" → Yeni Kod  →  AVK-7K2Q-XYZ4-MN8R (1 kez gösterilir)
                                              ↓ paylaş
Müvekkil: Panel → "Avukat Kodu Gir" → AVK-7K2Q-...  →  ✓ Eşleştiniz
                                                       ↓
                          Avukat panelinde müvekkil otomatik listede
                          Müvekkil panelinde "Avukatım" kartı aktif
                          Mesajlaşma + randevu + dava akışları açılır
```

Alternatif: Avukat → "Davet bağlantısı" → e-posta/WhatsApp → Müvekkil `/auth?ref=TOKEN` ile kaydolur → otomatik eşleşir.

---

## Kapsam dışı (bu plan için)
- SMS gönderimi (Resend yalnız tek doğrulanmış adrese kilitli — şimdilik link kopyalama yeterli).
- Çoklu avukat–müvekkil ilişkisi UI'sı (DB destekler ama UI v1'de tek aktif avukat varsayar).
- QR kod tarama mobilde (sadece QR gösterimi var; tarama v2).

Onaylarsanız **Default mode**'a geçip (1) migration + edge functions, (2) panel bileşenleri, (3) ana sayfa metin/mockup güncellemeleri sırasıyla uygulanacak.
