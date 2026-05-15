
# Mobil Uygulama Rehberi — Avukat Paneli (Expo + Supabase)

Bu rehber, mevcut web projesindeki **avukat tarafının** her sayfasını, hangi dosyalardan beslendiğini, hangi Supabase tablosu/edge function'ı çağırdığını ve **Expo (React Native)** uygulamanızda nasıl yeniden inşa edeceğinizi anlatır. Web projesine **hiç dokunmadan**, ortak Supabase backend'i kullanarak mobil uygulama kurulur.

---

## 1) Genel Mimari — Web vs. Mobil

```text
┌─────────────────────────┐        ┌──────────────────────────┐
│  Web (React + Vite)     │        │  Mobil (Expo + RN)       │
│  src/pages, components  │        │  app/ veya screens/      │
└──────────┬──────────────┘        └────────────┬─────────────┘
           │                                    │
           └──────────────► SUPABASE ◄──────────┘
              Postgres + RLS + Edge Functions + Storage + Realtime
```

**Kritik kural:** İş mantığı, RLS, validasyon ve fiyat hesabı **Supabase tarafında** (DB + edge functions). Mobil app sadece **UI + çağrı** yapar. Aynı edge function'ları çağırırsanız davranış birebir aynı olur.

---

## 2) Expo Projesi Kurulumu (1 kez)

```bash
npx create-expo-app@latest avukatimdan-mobile -t expo-template-blank-typescript
cd avukatimdan-mobile
npx expo install expo-router expo-secure-store expo-notifications expo-file-system \
  expo-document-picker expo-image-picker expo-av expo-camera \
  @react-native-async-storage/async-storage react-native-url-polyfill
npm i @supabase/supabase-js @tanstack/react-query zustand date-fns \
  react-native-mmkv react-native-reanimated react-native-gesture-handler \
  react-hook-form zod @hookform/resolvers nativewind
```

**Supabase client** (`lib/supabase.ts`):
```ts
import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL!,        // crlseucbcjeqpgrvlnzl.supabase.co
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!,
  { auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false } }
);
```

> Web'deki anon key (eyJ...) ve URL'yi `.env` dosyasına `EXPO_PUBLIC_*` olarak koyarsanız aynı backend'e bağlanırsınız.

---

## 3) Avukat Sidebar — Sayfa Haritası

Kaynak: `src/components/LawyerSidebar.tsx` (287 satır). Aşağıdaki tüm tab'lar **`LawyerDashboard.tsx`** içinde `activeTab` state'iyle render edilir. Mobilde her birini ayrı **route/screen** yapın.

| # | Sidebar maddesi | Web tab key | Mobil route önerisi | Render eden web bileşeni |
|---|-----------------|-------------|---------------------|--------------------------|
| 1 | Genel Bakış | `overview` | `/(lawyer)/overview` | `LawyerDashboardOverview.tsx` |
| 2 | İş Akışı → Müvekkillerim | `workspace-clients` | `/(lawyer)/clients` | `LawyerClientsGrid.tsx` |
| 2b | Müvekkil 360 (detay) | `workspace-clients` + seçim | `/(lawyer)/clients/[id]` | `lawyer-clients/ClientFullDetailView.tsx` (894 satır) |
| 2c | Davalar & Dosyalar | `workspace-cases` | `/(lawyer)/cases` | `lawyer-case-files/AllCaseFilesList.tsx` |
| 2d | Duruşmalar & Süreler | `workspace-hearings` | `/(lawyer)/hearings` | `cases-hub/HearingsDeadlinesTab.tsx` |
| 2e | Hizmet Kataloğum | `workspace-services` | `/(lawyer)/services` | `LawyerServicesManager.tsx` |
| 3 | Danışmanlık Talepleri | `listings-hub` | `/(lawyer)/requests` | `pages/LawyerIncomingRequests.tsx` |
| 3b | Ön Değerlendirmelerim | `listings-hub-offers` | `/(lawyer)/requests/offers` | `MyApplications` mantığı |
| 3c | Stratejik Görüşmeler | `listings-hub-strategy` | `/(lawyer)/strategy` | `payment/LawyerStrategySessionsPanel.tsx` |
| 3d | Plan Önerileri | `listings-hub-plans` | `/(lawyer)/plans` | `payment/LawyerPaymentPlanProposalsPanel.tsx` |
| 4 | Görüşmelerim | `appointments-hub` | `/(lawyer)/meetings` | `LawyerAppointmentsManager.tsx` + `MeetingsPanel.tsx` |
| 4b | Takvim | `appointments-hub-calendar` | `/(lawyer)/calendar` | `LawyerCalendar.tsx` |
| 4c | Google Takvim | `appointments-hub-gcal` | `/(lawyer)/calendar/google` | `GoogleCalendarIntegration.tsx` |
| 4d | Müsaitlik | `appointments-hub-availability` | `/(lawyer)/availability` | `LawyerAvailabilityManager.tsx` |
| 5 | Mesajlar | `clients` | `/(lawyer)/messages` | `LawyerMessagesPanel.tsx` |
| 6 | Dilekçe & Sözleşme (Belge Üretici) | `tools-hub` | `/(lawyer)/tools/documents` | `legal-tools/DocumentWizard.tsx` (691 satır) |
| 6b | Emsal Karar Arama | `tools-hub-research` | `/(lawyer)/tools/research` | `pages/LegalResearch.tsx` + `lib/yargi-mcp/client.ts` |
| 6c | Sözleşme Analizi | `tools-hub-contract` | `/(lawyer)/tools/contract` | `legal-tools/ContractModule.tsx` |
| 6d | Transkript Doğrula | `tools-hub-transcript` | `/(lawyer)/tools/transcript` | `pages/TranscriptVerification.tsx` |
| 6e | Duruşma Dinleyici | `tools-hub-hearing` | `/(lawyer)/tools/hearing` | `components/hearing/HearingTranscriber.tsx` |
| 6f | Akademik Bilgi Notu | `tools-hub-academic` | `/(lawyer)/tools/academic` | `legal-tools/AcademicNoteModule.tsx` |
| 6g | Arabuluculuk | `tools-hub-mediation` | `/(lawyer)/tools/mediation` | `legal-tools/MediationModule.tsx` |
| 7 | Gelir & Kazanç | `finance` | `/(lawyer)/finance` | `LawyerFinancialProfile.tsx` |
| 7b | Haftalık Hakediş | `finance-payouts` | `/(lawyer)/finance/payouts` | `LawyerPayoutPanel.tsx` |
| 7c | KYC / Finansal Profil | `finance-kyc` | `/(lawyer)/finance/kyc` | `LawyerFinancialProfile.tsx` |
| 7d | Abonelik & Paketler | `finance-subscription` | `/(lawyer)/finance/subscription` | `LawyerSubscriptionPanel.tsx` |
| 8 | Profil & Büro | `profile` | `/(lawyer)/profile` | `LawyerProfileForm.tsx` |
| 9 | Hesap Ayarları | `settings` | `/(lawyer)/settings` | `pages/Settings.tsx` |
| 10 | Yardım | `help` | `/(lawyer)/help` | `HelpCenter.tsx` |

---

## 4) Sayfa Sayfa — Veri Akışı ve Mobil Karşılığı

### 4.1 Genel Bakış (`LawyerDashboardOverview.tsx`)
**Widget'lar** (`src/components/dashboard/widgets/lawyerWidgets.tsx`):
ActionAlerts, TodayTasks, KPI, Upcoming, Messages, Cases, Finance, ProfileScore, QuickActions.

**Veri kaynağı:** `appointments`, `cases`, `messages`, `lawyer_earnings`, `lawyer_profiles` tabloları.

**Mobilde:** Tek `<ScrollView>`, her widget bağımsız `useQuery` ile çekilsin.
```ts
const { data } = useQuery({
  queryKey: ['lawyer','overview', userId],
  queryFn: async () => {
    const [appts, msgs, earnings] = await Promise.all([
      supabase.from('appointments').select('*').eq('lawyer_id', userId).gte('appointment_date', today),
      supabase.from('messages').select('*').eq('recipient_id', userId).eq('is_read', false),
      supabase.from('lawyer_earnings').select('*').eq('lawyer_id', userId).single(),
    ]);
    return { appts: appts.data, msgs: msgs.data, earnings: earnings.data };
  }
});
```

### 4.2 Müvekkillerim & Müvekkil 360
- **Liste:** `LawyerClientsGrid.tsx` → `lawyer_clients` view veya `appointments` üzerinden distinct client.
- **Detay (Müvekkil 360):** `ClientFullDetailView.tsx` 894 satırlık dev bileşen. İçinde **2 tab grubu** var (recent fix sonrası tek seçim mantığına geçiyor):
  - Üst tab: Genel / Davalar / Belgeler / Mali / Aktivite / AI Özet
  - Hook: `useClientFullDetails.ts` → `cases`, `appointments`, `payments`, `documents`, `messages` tablolarını paralel çeker.

**Mobilde:**
1. `app/(lawyer)/clients/index.tsx` → grid `<FlatList>`
2. `app/(lawyer)/clients/[id].tsx` → segmented control + `<FlatList>` per tab.
3. AI Özet butonu → `supabase.functions.invoke('lovable-ai-summary', { body: { clientId } })`.

### 4.3 Davalar & Dosyalar (Cases Hub)
`AllCaseFilesList.tsx` + `cases-hub/*Tab.tsx`. Veri çift modlu: `localStorage` veya `cases_tasks/cases_notes/cases_hearings/cases_timeline` tabloları (memory: cases-hub-storage).

**Mobil:** `AsyncStorage` veya doğrudan Supabase. `BackendMigrationCard` ile kullanıcı tek tıkla cloud'a geçirebilir; mobil için **direkt Supabase** önerilir.

### 4.4 Talepler & Stratejik Görüşmeler
- `LawyerIncomingRequests.tsx` → `case_listings` (status='active' veya 'open').
- `LawyerStrategySessionsPanel.tsx` → `strategy_sessions`.
- `LawyerPaymentPlanProposalsPanel.tsx` → `payment_plan_proposals`.

Her birinde realtime subscribe:
```ts
supabase.channel('listings').on('postgres_changes',
  { event:'*', schema:'public', table:'case_listings' }, refetch).subscribe();
```

### 4.5 Randevular & Görüşmeler
- Tablo: `appointments` (stage: pending → confirmed → contract_sent → paid → completed → rated).
- Edge: `create-meeting`, `join-meeting`, `appointment-reminders`.
- Video: web'de Jitsi (`JitsiMeet.tsx`). **Expo'da `react-native-jitsi-meet` veya WebView** kullanılır.

```ts
import { WebView } from 'react-native-webview';
<WebView source={{ uri: `https://meet.jit.si/${roomId}` }} mediaPlaybackRequiresUserAction={false} />
```

### 4.6 Mesajlar (`LawyerMessagesPanel.tsx` + `SecureMessaging.tsx`)
- Tablo: `messages`, `conversations`.
- Realtime: `messages` insert.
- Dosya: `supabase.storage.from('chat-attachments')`.
- Müvekkille mesaj **sadece eşleşme + ödeme sonrası açılır** (memory: secure-messaging-locked-model).

**Mobilde:** `FlatList` inverted, `expo-document-picker` ek dosya, push notif `expo-notifications` + `notification-scheduler` edge fonksiyonu.

### 4.7 Belge Otomasyonu (Şablonlar) — DocumentWizard

Bu, mobilin **en kritik** parçası. Sistem üç katmanlı:

1. **Şablon kataloğu** — `src/constants/documentTemplates/` (aile, is, icra, ceza, ticaret, ... 18+ dosya):
   - Tip: `DocumentTemplate` (`types.ts`).
   - Her şablon: id, title, category, specialization, sections[] (placeholder'lı), requiredFields[], legalBasis[], aiPromptHint.
   - Lazy register pattern: `index.ts` her dosyayı import eder, `registerTemplates()` çağrıları REGISTRY'yi doldurur.
   - `getAllTemplates()`, `getTemplate(id)`, `getTemplatesBySpecialization()` API'si.

2. **Wizard akışı** — `DocumentWizard.tsx`:
   - Adım 1: Müvekkil seç → Adım 2: Dava türü → Adım 3: Şablon seç → Adım 4: Bağlam (NotesContextPanel, PrecedentContextStep, PriorDocumentsPanel) → Adım 5: AI Üret → Adım 6: Önizleme + Edit (`RichDocEditor`).
   - "Şablonla Yine Üret" → `RegenerateBar` ile şablonu değiştirip aynı bağlamla tekrar üretir.

3. **AI üretim** — `supabase/functions/generate-case-document/index.ts` → Lovable AI Gateway (Gemini) → markdown/HTML döner → `lib/documents/exportService.ts` ile DOCX/PDF/UDF.

#### **Şablonları Expo'ya çekmenin 3 yolu**

**A) En temiz: paylaşılan paket (monorepo)**
```text
repo/
  apps/web/        ← mevcut Vite projesi
  apps/mobile/     ← yeni Expo
  packages/
    templates/     ← documentTemplates/* buraya taşı
    types/
    api/           ← supabase çağrıları
```
Her iki app aynı `@avukatimdan/templates` paketini import eder; tek kaynaktan beslenir.

**B) Pratik: tek JSON build çıktısı**
Web tarafında script:
```ts
// scripts/export-templates.ts (Node)
import { getAllTemplates } from '../src/constants/documentTemplates';
import fs from 'fs';
fs.writeFileSync('mobile/assets/templates.json',
  JSON.stringify(getAllTemplates()));
```
Mobil tarafta:
```ts
import templates from '@/assets/templates.json';
export const getAllTemplates = () => templates as DocumentTemplate[];
```
CI'da web build sonrası bu JSON Expo `assets/`'a kopyalanır. **Şablon mantığında değişiklik = tek script çalıştır = mobil güncel.**

**C) Server-side: şablonları Supabase'e taşı**
`document_templates` tablosu açın, web bir kez seed eder, mobil `supabase.from('document_templates').select('*')` ile her açılışta çeker. **Avantaj:** OTA güncelleme; **dezavantaj:** offline kullanımda cache gerekir.

#### Mobil Wizard ekranı (özet)
```tsx
// app/(lawyer)/tools/documents/index.tsx
const templates = useMemo(() => getAllTemplates(), []);
// step state: 'client' | 'type' | 'template' | 'context' | 'fields' | 'generate' | 'preview'
// Her adım ayrı <View>; bottom CTA "İleri".
// Generate adımı:
const { data } = await supabase.functions.invoke('generate-case-document', {
  body: { templateId, fields, contextRefs, lawyerId, clientId }
});
// Preview: <RichTextEditor> yerine react-native-pell-rich-editor veya WebView ile HTML.
// Export: data.html → expo-print → expo-sharing.
```

#### PDF/DOCX export (mobil)
```ts
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
const { uri } = await Print.printToFileAsync({ html: doc.html });
await Sharing.shareAsync(uri);
```
DOCX için `docx` npm paketi RN'de çalışır (`lib/documents/renderers/docxRenderer.ts` portlanabilir).

### 4.8 Emsal Karar Arama (Yargı MCP — Hibrit)
- Frontend: `lib/yargi-mcp/client.ts` → `precedent-hybrid-search` edge fonksiyonu (3 sağlayıcı: yargi-mcp, Veni v2, Veni v1).
- Mobilde aynı `client.ts`'i TS olarak kopyalayın; Supabase edge çağrısı RN'de çalışır.

### 4.9 Finans / KYC / Abonelik
- Tablolar: `lawyer_financial_profiles` (AES-256), `lawyer_payouts`, `lawyer_subscriptions`, `payments`.
- Edge: `iyzico-checkout`, `iyzico-subscription-checkout`, `build-weekly-payouts`.
- Mobilde Iyzico checkout sayfasını **WebView** ile açın (callback URL → derin link).

### 4.10 Profil & Büro
`LawyerProfileForm.tsx` → `lawyer_profiles` tablosu. TBB reklam yasağı filtresi (`lib/compliance/advertisingBan.ts`) **mobile portlanmalı** ve hem client hem DB trigger zaten validasyon yapıyor (memory).

---

## 5) Ortak Altyapı — Mobil Karşılıkları

| Web | Mobil |
|-----|-------|
| `react-router-dom` | `expo-router` (file-based) |
| `framer-motion` | `react-native-reanimated` + `moti` |
| Tailwind | `nativewind` (aynı className'ler) |
| `shadcn/ui` | El yazımı RN bileşenleri (`Button`, `Card`, `Sheet`) |
| `@tanstack/react-query` | Aynısı (RN destekli) |
| `lucide-react` | `lucide-react-native` |
| `MeshGradientBackground` | `expo-linear-gradient` ile fallback |
| `useToast` | `react-native-toast-message` |
| `localStorage` | `expo-secure-store` (gizli) + `AsyncStorage` (genel) |
| `window.print()` PDF | `expo-print` + `expo-sharing` |
| Jitsi web | WebView veya `react-native-jitsi-meet` |
| Push notif | `expo-notifications` + Supabase `push_tokens` tablosu |
| Koyu mod | `useColorScheme()` + nativewind dark variant |

---

## 6) Kimlik Doğrulama
Web ile aynı `auth.users`. RBAC için `user_roles` tablosu + `has_role()` SECURITY DEFINER (memory: rbac-role-system).

```ts
const { data: { user } } = await supabase.auth.getUser();
const { data: roles } = await supabase.from('user_roles').select('role').eq('user_id', user.id);
if (!roles?.some(r => r.role === 'lawyer')) router.replace('/(client)');
```

MFA (TOTP) için `supabase.auth.mfa.*` API'si RN'de aynen çalışır.

---

## 7) Önerilen İlk 4 Sprint

1. **Sprint 1 — İskelet:** Expo + expo-router + Supabase auth + Sidebar→Tab navigasyonu + Genel Bakış widget'ları (read-only).
2. **Sprint 2 — Müvekkil & Mesajlar:** Müvekkil listesi, Müvekkil 360, Realtime mesajlaşma, push notif.
3. **Sprint 3 — Belge Otomasyonu:** Şablonları monorepo paketine ya da JSON'a çıkar, Wizard akışı, AI üretim, PDF export.
4. **Sprint 4 — Randevu, Finans, Emsal:** Calendar, Jitsi WebView, Iyzico WebView, Yargı MCP araması.

---

## 8) Riskler ve Notlar

- **Şablonlar 18+ TS dosyasında lazy register ile yüklenir.** En sağlam yol: monorepo. JSON çıkartırsanız `aiExpand`, fonksiyonel alanlar düz veri olarak kalır — sorun olmaz.
- **DocumentWizard 691 satır, ClientFullDetailView 894 satır.** Bunları RN'de **bire bir** değil, ekran ekran bölerek yazın (her tab ayrı dosya).
- **Iyzico ve Jitsi**'yi WebView ile sarmak en hızlı yol; native SDK entegrasyonu Expo Dev Client gerektirir.
- **TBB reklam yasağı filtresi** (`advertisingBan.ts`) mobilde de input'larda çalışmalı — paylaşılan pakete koymak ideal.
- **Realtime + push notif**: Foreground'da realtime, background'da push (Supabase trigger → edge → Expo push).
- **Offline:** React Query `persistQueryClient` + AsyncStorage ile son veri cache'lenir.

---

## 9) Sonraki Adım — Sizden Onay

Bu rehber **dokümantasyon**; web koduna dokunmuyor. Onayladığınızda şunlardan birini başlatabilirim:

- **A)** Web repo içine `scripts/export-templates.ts` ve `packages/templates/` iskelet kurulumu (monorepo'ya geçiş).
- **B)** Ayrı Expo repo için başlangıç şablonu (auth + sidebar + 1-2 ekran) üretmek (ayrı repo olduğu için bu projede dosya açmam — size hazır kod bloklarını veririm).
- **C)** Sadece şablonları JSON'a çıkaran küçük script ekleyip mobil tarafa hazır hale getirmek.

Hangisinden başlayalım?
