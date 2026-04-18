

Kullanıcı, Türk hukuk sistemindeki TÜM ana dava türleri ve alt türleri için ayrı ayrı, gerçek mahkeme/UYAP iş akışına göre özelleştirilmiş checklist'ler istiyor. Mevcut `caseWorkflows.ts` dosyasında 6 ana tür ve 39 alt tür var ama hepsi için tek tip jenerik workflow var. Bu büyük bir iş, parça parça yapılmalı.

Mevcut durum:
- `civil_case` (9 alt tür) → tek workflow
- `execution` (6 alt tür) → tek workflow  
- `criminal` (7 alt tür) → tek workflow
- `administrative` (5 alt tür) → tek workflow
- `mediation` (5 alt tür) → tek workflow
- `reconciliation` (5 alt tür) → tek workflow

Toplam: **37 benzersiz alt tür** için ayrı workflow gerekecek (her ana türde "Diğer" var, onlar default'a düşer).

# Plan: Türk Hukukuna Özel Dava İş Akışları (Faz 1/6)

## Genel Strateji

Mevcut `DEFAULT_WORKFLOWS` sistemini koruyacağım ama yanına yeni bir `SUBTYPE_WORKFLOWS: Record<string, Record<string, WorkflowStep[]>>` haritası ekleyeceğim. Önce alt türe bakılır, yoksa ana türe düşülür. Bu sayede hiçbir mevcut iş akışı kırılmaz.

```ts
// caseWorkflows.ts içine eklenecek
export const SUBTYPE_WORKFLOWS: Record<string, Record<string, WorkflowStep[]>> = {
  civil_case: {
    debt: [...],      // Alacak Davası — özel adımlar
    divorce: [...],   // Boşanma — Aile Mahkemesi süreci
    inheritance: [...], // Miras — veraset, taksim
    // ...
  },
  execution: { ... },
  // ...
};

export const getWorkflowForCase = (caseType: string, subtype?: string) => {
  return SUBTYPE_WORKFLOWS[caseType]?.[subtype || ''] 
    ?? DEFAULT_WORKFLOWS[caseType] 
    ?? [];
};
```

## Parça Parça Plan (6 Faz)

Toplam 37 alt tür var. Her fazda 1 ana hukuk alanı tamamlanacak, kullanıcıdan onay alınacak, sonra diğerine geçilecek.

| Faz | Ana Tür | Alt Tür Sayısı | Kaynak |
|---|---|---|---|
| **1 (Şu an)** | `civil_case` (Hukuk Davası) | 8 (debt, divorce, inheritance, property, compensation, contract, labor, consumer) | HMK + UYAP Hukuk Mahkemesi akışı |
| 2 | `execution` (İcra) | 5 (general, mortgage, pledge, bill, rental) | İİK + UYAP İcra Dairesi |
| 3 | `criminal` (Ceza) | 6 (bodily_harm, threat, insult, theft, fraud, traffic) | CMK + UYAP Ceza Mahkemesi |
| 4 | `administrative` (İdari) | 4 (cancellation, full_remedy, tax, disciplinary) | İYUK + Danıştay/İdare Mahkemesi |
| 5 | `mediation` (Arabuluculuk) | 4 (labor, commercial, consumer, family) | Arabuluculuk Daire Başkanlığı yönetmelikleri |
| 6 | `reconciliation` (Uzlaştırma) | 4 (theft, bodily_harm, threat, damage) | CMK m.253 + Uzlaştırma Yönetmeliği |

## Faz 1 Kapsamı (Şimdi Yapılacak) — Hukuk Davaları

8 alt tür için Türk usul hukukuna (HMK) uygun, UYAP'taki gerçek dava aşamalarını yansıtan checklist'ler. Her workflow farklı olacak:

### 1. Alacak Davası (`debt`)
Tensip → Dava Dilekçesi → Cevap → İkinci Dilekçeler (Cevaba Cevap/İkinci Cevap) → Ön İnceleme → Tahkikat (Bilirkişi/Tanık) → Sözlü Yargılama → Karar → Gerekçeli Karar → İstinaf

### 2. Boşanma Davası (`divorce`)
Vekalet (Aile Mahkemesi özel vekaleti) → Dava Dilekçesi (anlaşmalı/çekişmeli ayrımı) → Tedbir Talepleri (nafaka/velayet) → Tarafların Dinlenmesi (anlaşmalı için zorunlu) → Tanık → Sosyal İnceleme Raporu (varsa çocuk) → SEGBİS/Karar → Kesinleşme → Nüfusa Tescil

### 3. Miras Davası (`inheritance`)
Veraset İlamı Çıkartma → Mirasçılık Belgesi → Tereke Tespiti → Dava Dilekçesi (izale-i şüyu / tenkis / mirasta iade) → Bilirkişi (kıymet takdiri) → Keşif → Karar → Tapu/Tescil

### 4. Tapu İptal ve Tescil (`property`)
Tapu Kayıt İncelemesi → Dava Dilekçesi → Tedbir (ihtiyati tedbir tapuya şerh) → Cevap → Ön İnceleme → Keşif ve Bilirkişi (zorunlu) → Komşu/Tanık Beyanları → Karar → Tapuya Tescil

### 5. Tazminat Davası (`compensation`)
İhtarname (varsa) → Dava Dilekçesi → Cevap → Ön İnceleme → Bilirkişi (kusur/zarar hesabı) → Tanık → Sözlü Yargılama → Karar → İcra Takibi

### 6. Sözleşme Davası (`contract`)
Sözleşme İncelemesi → İhtarname → Dava Dilekçesi → Cevap → Ön İnceleme → Bilirkişi (sözleşme yorumu/hesap) → Tanık → Karar → İstinaf

### 7. İş Davası (`labor`)
**Zorunlu Arabuluculuk** (7036 s.k.) → Anlaşmama Tutanağı → Dava Dilekçesi → Cevap → Ön İnceleme → Bilirkişi (işçilik alacakları hesabı) → Tanık → SGK/Hizmet Cetveli → Karar → İstinaf (kesin sınır altında değilse)

### 8. Tüketici Davası (`consumer`)
Tüketici Hakem Heyeti Başvurusu (parasal sınır altıysa zorunlu) → Hakem Heyeti Kararı → İtiraz/Tüketici Mahkemesi Davası → Bilirkişi → Karar → Kesinleşme

## Değiştirilecek Dosya

**Tek dosya:** `src/constants/caseWorkflows.ts`
- `SUBTYPE_WORKFLOWS` haritası eklenecek (civil_case için 8 detaylı workflow)
- `getWorkflowForCase(caseType, subtype)` helper'ı eklenecek
- `DEFAULT_WORKFLOWS` aynen kalacak (geriye dönük uyumluluk + "Diğer" alt türü için)

## CreateCaseFileModal Entegrasyonu

`src/components/lawyer-case-files/CreateCaseFileModal.tsx` (varsa) içinde dava oluşturulurken `DEFAULT_WORKFLOWS[caseType]` yerine `getWorkflowForCase(caseType, subtype)` çağrılacak — böylece avukat alt türü seçtiğinde otomatik özel checklist gelir.

## Onay Akışı

1. **Şimdi:** Sadece Faz 1 (`civil_case` 8 alt tür) implement edilecek
2. Sen test edip onaylayınca **Faz 2** (`execution`) için yeni plan sunacağım
3. Tüm fazlar tamamlanana kadar bu döngü devam edecek

## Kaynak Doğrulama Stratejisi

Her workflow için kullanılan kaynaklar:
- **HMK** (Hukuk Muhakemeleri Kanunu) — usul aşamaları
- **UYAP Avukat Portal** dava aşaması ekranları (genel bilinen akış)
- **TBB** (Türkiye Barolar Birliği) dava takip rehberleri
- **İİK, CMK, İYUK** — özel kanunlar

Bilmediğim/şüpheli olduğum noktalar için (örn. 2025 güncel parasal sınırlar, son içtihat değişiklikleri) implementasyon sırasında web araması yapacağım.

---

Faz 1'i (Hukuk Davaları — 8 alt tür) onaylıyor musun? Onaylarsan implementasyona başlayayım, sonra Faz 2 (İcra) için yeni plan sunarım.

