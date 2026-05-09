## Hedef
Belge otomasyon sistemini ciddi biçimde genişletmek: (1) yüzlerce hazır şablon, (2) her şablon için PDF önizleme, (3) AI üretim sırasında zengin "üretiliyor" animasyonu, (4) AI/Upload sütunlarında bağımsız sıralama + checklist durumu.

## Kapsam

### 1) Şablon Kütüphanesi Genişletme (yüzlerce belge)
Her hukuk alanı için 30-80 arası şablon ekle. Toplam hedef ~600-800 şablon.

- **Aile**: boşanma türleri (anlaşmalı/çekişmeli/terk/şiddet), velayet, nafaka (iştirak/yoksulluk/tedbir), mal rejimi, soybağı, evlat edinme, koruma kararı, kişisel ilişki — ~60
- **İş**: işe iade, kıdem/ihbar, fazla mesai, mobbing, iş kazası, hizmet tespiti, sendikal tazminat, arabuluculuk son tutanağı — ~50
- **İcra/İflas**: ilamlı/ilamsız takip talebi, kambiyo, kira, rehnin paraya çevrilmesi, itiraz, itirazın iptali/kaldırılması, istihkak, haciz, satış, iflas/konkordato — ~70
- **Ceza**: şikayet, müşteki beyanı, sanık savunma, tahliye, itiraz, istinaf, temyiz, uzlaştırma, hükmün açıklanması geri bırakılması, koruma tedbirleri — ~60
- **Tüketici**: hakem heyeti, tüketici mahkemesi davası, ayıplı mal/hizmet, mesafeli sözleşme cayma, kredi kartı/banka — ~40
- **Ticaret**: cari hesap, faturaya itiraz, ticari satım, acente, ortaklıktan çıkma/çıkarılma, haksız rekabet, marka/patent, çek/bono — ~60
- **Gayrimenkul/Kira**: tahliye (temerrüt/ihtiyaç/yeni malik), kira tespit, ecrimisil, müdahalenin meni, tapu iptali/tescili, izaleyi şüyu, kat mülkiyeti — ~50
- **İdare/Vergi**: iptal davası, tam yargı, yürütmenin durdurulması, vergi/ceza ihbarnamesine itiraz, uzlaşma talebi, düzeltme-şikayet — ~45
- **Miras**: mirasçılık belgesi, reddi miras, tenkis, muris muvazaası, terekenin tespiti, vasiyetname — ~30
- **Sağlık/Sigorta/İnşaat/Bilişim**: malpraktis, hasta hakları, trafik tazminatı, KASKO, eser sözleşmesi uyuşmazlığı, kişisel veri ihlali, e-ticaret — ~80
- **Genel/Sözleşme/İhtarname**: 50+ sözleşme + 30+ ihtarname örnekleri

Üretim yöntemi: `_shared.ts buildTemplate()` jeneratörünü ölçekleyen veri tabloları (her dosyada `const TEMPLATES = [...]; TEMPLATES.map(buildTemplate)`). Her satır 5-10 satır TR meta veriyle ifade edilir.

### 2) Upload Şablonları
Her ana alan için "sisteme yüklenecek" ek 20-40 öğe (vekaletname türleri, MERNİS çıktısı, tapu kayıt örneği, banka dekontları, SGK hizmet dökümü, fatura, polis tutanağı, hastane raporu, eksperdiz vs.). `_upload.ts buildUploadTemplate()` üzerinden ~250 satır.

### 3) Şablon PDF Önizleme
Her belge için "Üret" butonunun yanına **göz ikonu (Önizle)**. Tıklayınca:
- Modal açılır (`TemplatePreviewDialog`).
- Şablon `sections` alanı + `{{placeholder}}` formunu örnek metinle doldurarak A4 düzeninde HTML render edilir (mevcut `htmlRenderer`).
- Üst sağda "PDF olarak indir" (window.print A4) ve "Bu belgeyi üret" butonu.
- AI üretmeden, salt görsel referans.

### 4) AI Üretim Tamamlanma Ekranı
`DocumentWizard` AI akışında mevcut spinner yerine zengin progres:
- 4 adımlı pipeline kartı: "Şablon hazırlanıyor → Müvekkil verisi çekiliyor → AAÜT/UYAP kontrolü → AI yazımı". Her adım sırayla yeşil tikleniyor (250-1500 ms aralıkları, gerçek fetch süresine bağlı).
- Üstte ilerleme barı (`Progress`), altında tahmini token sayacı.
- Bitince "Belge hazır" başarı kartı: belge adı, sayfa sayısı, indirilebilir önizleme, "Düzenleyiciyi aç" CTA.
- Hata durumunda kırmızı durum + tekrar dene.

### 5) Sıralama + Checklist (CaseDocumentPreviewCard)
- AI ve Upload sütunları artık bağımsız sıralı: her sütunda kendi `1, 2, 3…` numarası.
- Sütun başlığında özet: `3/8 hazır` rozeti.
- Her satırda checkbox durumu:
  - **AI**: `lawyer_case_documents` tablosunda `template_id + case_file_id` eşleşmesi varsa "✓ üretildi" (yeşil tik) yoksa boş daire.
  - **Upload**: aynı tabloda `production_mode='upload'` kayıt varsa "✓ yüklendi" + dosya adı + tarih.
- Tamamlanma yüzdesi en üstte ilerleme barıyla.
- "Eksikleri filtrele" toggle.

## Teknik Detaylar

### Dosya Yapısı
```text
src/constants/documentTemplates/
  aile.ts, is.ts, icra.ts, ceza.ts, ...    // genişletilecek
  uploads/
    aile-upload.ts, is-upload.ts, ...      // yeni alt klasör
  index.ts                                 // tüm registerTemplates
src/components/legal-tools/
  TemplatePreviewDialog.tsx                // yeni — şablon PDF önizleme
  AiGenerationProgress.tsx                 // yeni — pipeline animasyonu
  AiGenerationSuccess.tsx                  // yeni — başarı kartı
  CaseDocumentPreviewCard.tsx              // checklist + bağımsız sıra
  DocumentWizard.tsx                       // önizleme butonu + progres bağlama
```

### Veri Akışı
- Önizleme: `htmlRenderer(template, mockData)` → iframe srcDoc.
- Checklist: `useEffect` ile `lawyer_case_documents.select(template_id, production_mode, file_url, created_at).eq('case_file_id', X)` → Map'e indirgenir.
- Progres: `generate-case-document` edge fonksiyonunun adımları client'ta zamanlayıcıyla simüle edilir; gerçek tamamlanma `await` sonrası yeşil tikle son adımı kapatır.

### Performans
- 600+ şablon → tek seferlik `registerTemplates` ~300 KB. Kabul edilebilir; istenirse alan başına lazy import (route düzeyinde) sonradan eklenir.
- Önizleme iframe sandbox + `allow-same-origin` yok.

### Migrasyon
Yok — `lawyer_case_documents` zaten `template_id`, `production_mode`, `case_file_id` alanlarını içeriyor (Faz 5 migrasyonunda eklendi).

## Çıktılar
1. ~600 yeni AI şablonu + ~250 upload şablonu (alan dosyalarına bölünmüş).
2. `TemplatePreviewDialog` ve sihirbaz/CaseDocumentPreviewCard'a göz butonu.
3. `AiGenerationProgress` + `AiGenerationSuccess` bileşenleri ve sihirbaza entegrasyon.
4. `CaseDocumentPreviewCard`'da bağımsız sıralama, checklist, tamamlanma yüzdesi.

## Kapsam Dışı
- Şablonların gerçek hukuki revizyonu (ilk sürüm AAÜT/temel kanun atıfları).
- Sunucu tarafı PDF render (mevcut `window.print` yeterli).
- Şablon arama/etiket gelişmiş arayüzü (mevcut filtre korunur).