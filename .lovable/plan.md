# Aksan-Stili Editöryel Tema Geçişi

Sitenin mevcut **siyah arka plan + gri tonlar + Bodoni/DM Serif** teması, tamamen Aksan Hukuk Bürosu görseline benzer **beyaz arka plan + bordo vurgu + Garamond italik başlık + spaced serif logo + Inter nav/body** editöryel kimliğe dönüştürülecek.

## Renk Paleti (HSL'e çevrilmiş)

| İsim | HEX | HSL | Kullanım |
|---|---|---|---|
| Bordo (vurgu) | `#9B1B4B` | `336 70% 36%` | `--primary`, hero başlık, link, CTA |
| Siyah | `#1A1A1A` | `0 0% 10%` | `--foreground`, logo, nav |
| Gri (muted) | `#888888` | `0 0% 53%` | `--muted-foreground`, alt başlık |
| Beyaz | `#FFFFFF` | `0 0% 100%` | `--background` |
| Açık gri | `#F5F5F5` | `0 0% 96%` | `--muted`, kart yüzeyleri |
| Border | `#E5E5E5` | `0 0% 90%` | `--border` |

`--accent` da bordo'nun hafif tonu olacak. `--hero-accent` doğrudan bordo'ya bağlanacak (mevcut `AnimatedHero` ve diğer bileşenler bunu kullanıyor).

## Font Sistemi

`index.html` içine üç Google Fonts ailesi yüklenecek:
- **Cormorant Garamond** (300, 400) — Logo (geniş harf aralığı, uppercase)
- **EB Garamond** (400 italic, 500 italic) — Hero / H1 başlıklar
- **Inter** (300, 400, 500, 600, 700) — Nav, body, footer, butonlar

`tailwind.config.ts` `fontFamily`:
```ts
sans: ['Inter', 'system-ui', 'sans-serif'],          // body / nav (default)
serif: ['"EB Garamond"', 'Garamond', 'serif'],       // hero başlık
display: ['"Cormorant Garamond"', 'serif'],          // logo / display
```
Eski `bodoni` ve `dm-serif` aile alias'ları, geriye dönük uyum için `serif`/`display`'e map edilerek korunacak (mevcut bileşenleri kırmamak için).

## Dosya Değişiklikleri

### 1. `src/index.css`
- `:root` ve `.dark` blokları yeniden yazılacak — hem light hem dark "açık beyaz" tema olacak (artık koyu mod yok, tek tema):
  - `--background: 0 0% 100%`, `--foreground: 0 0% 10%`
  - `--primary: 336 70% 36%` (bordo), `--primary-foreground: 0 0% 100%`
  - `--muted-foreground: 0 0% 53%`
  - `--border: 0 0% 90%`
  - `--hero-accent: 336 70% 36%` (bordo — `AnimatedHero` ve `LawyerCardlistingHero`'da kullanılır)
- `body { font-family: 'Inter', ...; color: hsl(var(--foreground)); background: white; }`
- Mevcut blog/scrollbar/animasyon stilleri korunacak; sadece renk referansları tema değişkenleri üzerinden zaten uyumlu.
- Üst satıra Inter yerine üç-fontlu Google Fonts importu eklenecek (veya `index.html`'e taşınacak — performans için tercih: `index.html`).

### 2. `index.html`
- Mevcut Bodoni/DM Serif `<link>` satırı, EB Garamond + Cormorant Garamond + Inter ile değiştirilecek.

### 3. `tailwind.config.ts`
- `fontFamily` güncellemesi (yukarıda).
- Yeni utility: `serif` ve `display` aile.
- `keyframes`: hafif bir `editorial-fade` (opacity + 4px translateY) eklenecek; hero'nun kademeli görünmesi için.

### 4. `src/components/ui/animated-hero.tsx`
- Başlık `<h1>` `font-serif italic` sınıfı alacak; `text-hero-accent` zaten bordo olacak (CSS değişkenle).
- Dönen kelime listesi italik bordo, sabit kısım siyah.
- Açıklama `font-sans text-muted-foreground`.

### 5. `src/components/Header.tsx` (logo + nav)
- Logo metni: `font-display tracking-[0.25em] uppercase font-light text-foreground` — `A V U K A T I M D A N` veya mevcut marka adı, harfler arası boşlukla.
- Nav linkleri: `font-sans text-[13px] text-foreground/80 hover:text-primary`, ince underline-on-hover (story-link benzeri).

### 6. `src/components/Footer.tsx`
- "42.yıl" benzeri kombinasyon: rakam `font-display font-bold text-2xl`, sonek `font-sans text-sm`. Bizim için ör. "2026 · avukatımdan.com".
- Telif satırı `text-xs text-muted-foreground`.

### 7. Genel etki
- Mevcut tüm sayfalar (`Home`, `LawyerSearch`, `Blog`, paneller…) hsl token'ları üzerinden çalıştığı için otomatik olarak beyaz/bordo temaya geçer.
- Manuel `bg-black`, `text-white`, `bg-zinc-900` gibi sert kodlanmış renkler için `rg "bg-black|text-white|bg-zinc-9|bg-gray-9"` taraması yapılıp gerekli yerlerde tema token'larıyla değiştirilecek (genellikle birkaç hero / footer bileşeni).
- `SplineBackground` / `MeshGradientBackground` gibi koyu arka plan bileşenlerinin opaklığı düşürülecek veya açık varyanta geçirilecek.

## Yapı Önizlemesi

```text
┌──────────────────────────────────────────────────────────┐
│  A V U K A T I M D A N        Hakkımızda  Hizmet  ...   │  ← Cormorant uppercase + Inter nav
├──────────────────────────────────────────────────────────┤
│                                                          │
│             Gelecek, bizimle.                            │  ← EB Garamond italic, bordo
│                                                          │
│      Baro sicilli avukatlar, tek bir dijital çatıda.    │  ← Inter, gri
│                                                          │
├──────────────────────────────────────────────────────────┤
│  42.yıl              Tüm hakları saklıdır. 2026 ...      │  ← bold rakam + regular metin
└──────────────────────────────────────────────────────────┘
```

## Notlar

- Tema sadeleştiği için mevcut "dark mode" kavramı kaldırılır; `.dark` class'ı ile root aynı değerlere sahip olur (kırılma olmaz).
- TBB Reklam Yasağı uyumlu metinler ve "expert/uzman" filtreleri olduğu gibi kalır — sadece görsel kimlik değişir.
- Implementasyon sonrası TS build doğrulaması yapılacak.
