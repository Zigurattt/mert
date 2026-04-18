

User wants:
1. Make "Aylık Ödeme Dağılımı" (Monthly Payment Distribution) chart more functional and visually better
2. Clarification on payment flow: when client pays installment, does full cash go directly to lawyer?

Let me check the current chart implementation in ClientFullDetailView.tsx.

The escrow model from memory: Payment held until resolution, auto-releases in 48h if no dispute. So NO — money doesn't go directly to lawyer when client pays. It goes to escrow first.

I need to:
1. Explain the escrow flow clearly
2. Improve the monthly payment chart

## Plan — Aylık Ödeme Grafiği İyileştirme + Ödeme Akışı Açıklaması

### A) Ödeme Akışı Netleştirmesi (UI'a Eklenecek)

**Mevcut sistem (escrow modeli):**
- Müvekkil taksiti öder → Para **Avukatımdan havuzuna** girer (escrow)
- Bağlı dava aşaması (case_file_step) tamamlanır → Taksit `payable` olur
- Avukat dava aşamasını "tamamlandı" işaretler + 48 saat itiraz süresi geçer
- Para avukatın IBAN'ına aktarılır (`transferred_to_lawyer`)

**Yani:** Taksit ödemesi = anında nakit avukata DEĞİL. Aşama bazlı serbest bırakma var. Bu güven mekanizmasının özü.

→ Ödemeler sekmesine **"Para Akışı" bilgi kutusu** ekleyeceğim:
```
💰 Bu Taksit Nasıl Akar?
1. Müvekkil öder → Avukatımdan Güvenli Havuzu (escrow)
2. İlgili dava aşaması tamamlanır → Taksit "Aktarılabilir" olur  
3. 48 saat itiraz süresi geçer → IBAN'ınıza aktarılır
```
Her taksit satırında mevcut durumu gösteren mini akış göstergesi (Havuzda → Onay Bekliyor → Aktarıldı).

### B) Aylık Ödeme Dağılımı Grafiği — Yeniden Tasarım

**Mevcut:** Basit BarChart, tek metrik, az bilgi.

**Yeni — `MonthlyPaymentChart.tsx`:**
- **Stacked Bar + Line ComposedChart** (recharts):
  - Yeşil bar: Tahsil edilen (paid)
  - Amber bar: Beklenen (pending/payable, vadesi o ayda)
  - Mavi line: Kümülatif ödenen (cumulative)
- **Üst KPI mini şerit (3 küçük metrik):**
  - Bu ay tahsil: X ₺
  - Bu ay beklenen: Y ₺
  - Ortalama aylık: Z ₺
- **İnteraktif tooltip** — ay üstüne gelince: ödenen taksit sayısı + tutar + bekleyen + net avukat payı (escrow'dan çözülen)
- **Alt legend** — renk kodları + "Aktarılan vs Havuzda" toggle
- **Boş ay** placeholder yerine son 6 ay sürekli timeline (eksik aylar 0 değerle)
- **Responsive** — mobilde compact mode (sadece bar, line gizli)

Veri kaynağı: mevcut `installments` (paid_at, due_date, grand_total, status) — yeni sorgu yok.

### C) Dosya Değişiklikleri

| Dosya | İşlem |
|---|---|
| `src/components/lawyer-clients/MonthlyPaymentChart.tsx` | **Yeni** — gelişmiş ComposedChart |
| `src/components/lawyer-clients/PaymentFlowInfo.tsx` | **Yeni** — escrow akış bilgi kartı + per-installment durum göstergesi |
| `src/components/lawyer-clients/ClientFullDetailView.tsx` | Mevcut basit BarChart yerine yeni 2 bileşeni embed et |

**DB / migration:** Gerekmez. Mevcut alanlar yeterli.

### Tahmin
Tek iterasyon · 3 dosya.

