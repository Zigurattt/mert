// ─── Randomized Demo Data Generator ──────────────────────────────
// Generates realistic Turkish lawyer profiles, fees, and mock items
// for all dashboard modules. Data is re-generated on each app load.
import { getWorkflowForCase } from "@/constants/caseWorkflows";


const FIRST_NAMES_MALE = ["Mehmet", "Ahmet", "Burak", "Can", "Emre", "Oğuz", "Serkan", "Tarık", "Uğur", "Volkan", "Kerem", "Barış", "Deniz", "Hakan", "İlker"];
const FIRST_NAMES_FEMALE = ["Ayşe", "Elif", "Fatma", "Selin", "Zeynep", "Derya", "Gülşen", "Nihan", "Pınar", "Rana", "Başak", "Ceren", "Damla", "İrem", "Merve"];
const LAST_NAMES = ["Yılmaz", "Kaya", "Demir", "Arslan", "Çelik", "Şahin", "Öztürk", "Aydın", "Koç", "Kurt", "Erdoğan", "Polat", "Aksoy", "Korkmaz", "Yıldırım"];

const SPECIALIZATIONS = [
  "Aile Hukuku", "İş Hukuku", "Ceza Hukuku", "Ticaret Hukuku",
  "Gayrimenkul Hukuku", "Borçlar Hukuku", "İdare Hukuku", "Miras Hukuku",
  "Tüketici Hukuku", "Fikri Mülkiyet Hukuku", "İcra ve İflas Hukuku",
];

const CITIES = [
  { city: "İstanbul", districts: ["Beşiktaş", "Kadıköy", "Şişli", "Bakırköy", "Üsküdar", "Ataşehir", "Levent"] },
  { city: "Ankara", districts: ["Çankaya", "Kızılay", "Bahçelievler", "Ümitköy", "Kavakdere"] },
  { city: "İzmir", districts: ["Konak", "Karşıyaka", "Bornova", "Alsancak", "Bayraklı"] },
  { city: "Bursa", districts: ["Osmangazi", "Nilüfer", "Yıldırım"] },
  { city: "Antalya", districts: ["Muratpaşa", "Konyaaltı", "Lara"] },
];

const UNIVERSITIES = [
  "İstanbul Üniversitesi", "Ankara Üniversitesi", "Galatasaray Üniversitesi",
  "Marmara Üniversitesi", "Hacettepe Üniversitesi", "Dokuz Eylül Üniversitesi",
  "Bilkent Üniversitesi", "Koç Üniversitesi", "Yeditepe Üniversitesi",
  "Bahçeşehir Üniversitesi", "İstanbul Bilgi Üniversitesi",
];

const BAR_ASSOCIATIONS = [
  "İstanbul Barosu", "Ankara Barosu", "İzmir Barosu", "Bursa Barosu",
  "Antalya Barosu", "Gaziantep Barosu", "Konya Barosu",
];

const CASE_NOTES = [
  "Boşanma davası ön görüşme", "İş hukuku danışmanlık", "Ceza davası savunma",
  "Ticari uyuşmazlık arabuluculuğu", "Gayrimenkul tapu işlemleri",
  "Miras paylaşımı danışmanlığı", "Tüketici hakem heyeti başvurusu",
  "İcra takibi başlatma", "Kira uyuşmazlığı çözüm", "Şirket kuruluş danışmanlığı",
];

const CASE_TITLES = [
  "Anlaşmalı Boşanma Davası", "İşe İade Davası", "Tazminat Davası",
  "Kira Alacağı Davası", "İtirazın İptali Davası", "Tapu İptal Davası",
  "Miras Taksim Davası", "Ticari Alacak Davası", "İş Kazası Tazminat Davası",
  "Haksız Fesih Davası",
];

// ─── Popular Turkish legal practice areas (one per demo client) ──
// Her demo müvekkili FARKLI ve POPÜLER bir hukuk alanına atanır → iş akışı checklist'leri test edilir.
// (case_type ve case_subtype, src/constants/caseWorkflows.ts içindeki SUBTYPE_WORKFLOWS anahtarlarıyla birebir eşleşir)
export const POPULAR_LEGAL_AREAS = [
  { case_type: "civil_case",     case_subtype: "divorce",      label: "Boşanma Davası",        note: "Çekişmeli boşanma davası takibi" },
  { case_type: "civil_case",     case_subtype: "labor",        label: "İşçi Alacağı Davası",   note: "Kıdem ve ihbar tazminatı talebi" },
  { case_type: "execution",      case_subtype: "general",      label: "Genel Haciz Takibi",    note: "İlamsız icra takibi başlatma" },
  { case_type: "criminal",       case_subtype: "bodily_harm",  label: "Kasten Yaralama",       note: "Basit yaralama suçu savunması" },
  { case_type: "civil_case",     case_subtype: "compensation", label: "Trafik Tazminat",       note: "Trafik kazası maddi/manevi tazminat" },
  { case_type: "civil_case",     case_subtype: "consumer",     label: "Tüketici Davası",       note: "Ayıplı mal — bedel iadesi" },
  { case_type: "execution",      case_subtype: "rental",       label: "Kira Tahliye İcrası",   note: "Kira borcundan kaynaklı tahliye" },
  { case_type: "civil_case",     case_subtype: "inheritance",  label: "Miras Davası",          note: "Mirasta tenkis ve taksim" },
] as const;

// ─── Helpers ─────────────────────────────────────────────────────

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickN<T>(arr: T[], n: number): T[] {
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, n);
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randPrice(min: number, max: number, step = 500): number {
  const steps = Math.floor((max - min) / step);
  return min + Math.floor(Math.random() * (steps + 1)) * step;
}

// ─── Unique full-name pool (her isim+soyisim kombinasyonu benzersiz) ───
function buildUniqueNames(count: number): { first: string; last: string; gender: "m" | "f" }[] {
  const used = new Set<string>();
  const result: { first: string; last: string; gender: "m" | "f" }[] = [];
  let safety = 0;
  while (result.length < count && safety < 500) {
    safety++;
    const gender: "m" | "f" = Math.random() > 0.5 ? "m" : "f";
    const first = gender === "m" ? pick(FIRST_NAMES_MALE) : pick(FIRST_NAMES_FEMALE);
    const last = pick(LAST_NAMES);
    const key = `${first} ${last}`;
    if (used.has(key)) continue;
    used.add(key);
    result.push({ first, last, gender });
  }
  return result;
}

function generateLawyerName(): { name: string; gender: "m" | "f" } {
  const gender = Math.random() > 0.5 ? "m" : "f";
  const first = gender === "m" ? pick(FIRST_NAMES_MALE) : pick(FIRST_NAMES_FEMALE);
  const last = pick(LAST_NAMES);
  return { name: `Av. ${first} ${last}`, gender };
}

function generateLocation() {
  const cityData = pick(CITIES);
  const district = pick(cityData.districts);
  return { city: cityData.city, district, full: `${district}, ${cityData.city}` };
}

function generateClientName(): string {
  const gender = Math.random() > 0.5 ? "m" : "f";
  const first = gender === "m" ? pick(FIRST_NAMES_MALE) : pick(FIRST_NAMES_FEMALE);
  return `${first} ${pick(LAST_NAMES)}`;
}

// ─── Profile Generator ──────────────────────────────────────────

export interface DemoLawyerProfile {
  id: string;
  name: string;
  specialization: string;
  experience: number;
  location: string;
  city: string;
  district: string;
  price: number;
  university: string;
  barAssociation: string;
  barRegistryNumber: string;
  consultationType: string;
  avatar_url: null;
  office_lat: null;
  office_lng: null;
  address_full: string;
}

export function generateDemoLawyerProfile(id: string): DemoLawyerProfile {
  const { name } = generateLawyerName();
  const loc = generateLocation();
  const experience = randInt(3, 25);
  const basePrice = randPrice(3500, 12000);

  return {
    id,
    name,
    specialization: pick(SPECIALIZATIONS),
    experience,
    location: loc.full,
    city: loc.city,
    district: loc.district,
    price: basePrice,
    university: pick(UNIVERSITIES),
    barAssociation: pick(BAR_ASSOCIATIONS),
    barRegistryNumber: `${randInt(10000, 99999)}`,
    consultationType: pick(["online", "office", "hybrid"]),
    avatar_url: null,
    office_lat: null,
    office_lng: null,
    address_full: loc.full,
  };
}

// ─── Mock Data Generators ────────────────────────────────────────

const now = new Date();
const todayStr = now.toISOString().split("T")[0];
const tomorrowStr = new Date(now.getTime() + 86400000).toISOString().split("T")[0];
const yesterdayStr = new Date(now.getTime() - 86400000).toISOString().split("T")[0];
const twoDaysAgo = new Date(now.getTime() - 172800000).toISOString().split("T")[0];

export function generateClientAppointments() {
  const workflowExamples = [
    { status: "confirmed", workflow: "awaiting_lawyer_response", payment: "deposit_paid" },
    { status: "confirmed", workflow: "awaiting_payment_plan", payment: "deposit_paid" },
    { status: "confirmed", workflow: "awaiting_payment_plan_acceptance", payment: "deposit_paid" },
    { status: "confirmed", workflow: "awaiting_payment_plan_revision", payment: "deposit_paid" },
    { status: "confirmed", workflow: "awaiting_remaining_payment", payment: "deposit_paid" },
    { status: "confirmed", workflow: "awaiting_documents", payment: "completed" },
    { status: "confirmed", workflow: "awaiting_admin_approval", payment: "completed" },
    { status: "confirmed", workflow: "awaiting_document_correction", payment: "completed" },
    { status: "completed", workflow: "completed", payment: "completed" },
    { status: "cancelled", workflow: "cancelled", payment: "refunded" },
  ] as const;

  const lawyers = Array.from({ length: workflowExamples.length }, (_, i) =>
    generateDemoLawyerProfile(`test-lawyer-${i + 1}`)
  );

  const baseDate = new Date();
  const times = [
    ["09:00", "10:00"], ["10:00", "11:00"], ["11:00", "12:00"],
    ["13:00", "14:00"], ["14:00", "15:00"], ["15:00", "16:00"],
    ["16:00", "17:00"], ["09:30", "10:30"], ["10:30", "11:30"],
    ["14:30", "15:30"],
  ];

  return workflowExamples.map((ex, i) => {
    const dateOffset = i < 5 ? i + 1 : -(i - 4);
    const date = new Date(baseDate.getTime() + dateOffset * 86400000);
    const lawyer = lawyers[i];
    return {
      id: `test-apt-${i + 1}`,
      client_id: "test-client-1",
      lawyer_id: lawyer.id,
      appointment_date: date.toISOString().split("T")[0],
      start_time: times[i][0],
      end_time: times[i][1],
      status: ex.status,
      workflow_status: ex.workflow,
      consultation_type: lawyer.consultationType === "hybrid" ? "online" : lawyer.consultationType,
      lawyer_net_amount: lawyer.price,
      grand_total: Math.round(lawyer.price * 1.1),
      notes: pick(CASE_NOTES),
      meet_link: ex.status === "completed" ? "https://meet.test.example/completed" : null,
      payment_status: ex.payment,
      created_at: now.toISOString(),
      updated_at: now.toISOString(),
      lawyers: {
        id: lawyer.id,
        name: lawyer.name,
        specialization: lawyer.specialization,
        experience: lawyer.experience,
        location: lawyer.location,
        university: lawyer.university,
        barAssociation: lawyer.barAssociation,
        barRegistryNumber: lawyer.barRegistryNumber,
        consultationType: lawyer.consultationType,
        price: lawyer.price,
      },
    };
  });
}

export function generateLawyerAppointments() {
  const clients = [
    { name: generateClientName(), email: "test1@example.com", phone: `+90 555 ${randInt(100, 999)} ${randInt(1000, 9999)}` },
    { name: generateClientName(), email: "test2@example.com", phone: `+90 555 ${randInt(100, 999)} ${randInt(1000, 9999)}` },
    { name: generateClientName(), email: "test3@example.com", phone: `+90 555 ${randInt(100, 999)} ${randInt(1000, 9999)}` },
  ];
  const statuses = ["pending", "confirmed", "completed"] as const;
  const workflows = ["pending_lawyer_response", "documents_uploaded", "completed"] as const;
  const dates = [tomorrowStr, todayStr, yesterdayStr];
  const times = [["10:00", "11:00"], ["14:00", "15:00"], ["11:00", "12:00"]];
  const specs = ["Aile Hukuku", "İş Hukuku", "Ticaret Hukuku"];
  const subjects = ["Anlaşmalı Boşanma Davası", "İşe İade Davası", "Ticari Alacak Davası"];

  return clients.map((client, i) => ({
    id: `test-lapt-${i + 1}`,
    client_id: `test-client-${i + 1}`,
    lawyer_id: "test-lawyer-1",
    appointment_date: dates[i],
    start_time: times[i][0],
    end_time: times[i][1],
    status: statuses[i],
    workflow_status: workflows[i],
    consultation_type: pick(["online", "office"]),
    lawyer_net_amount: randPrice(2000, 5000),
    grand_total: randPrice(2500, 6000),
    notes: pick(CASE_NOTES),
    specialization: specs[i],
    case_subject: subjects[i],
    meet_link: statuses[i] === "completed" ? "https://meet.test.example/done" : null,
    payment_status: statuses[i] === "completed" ? "completed" : "deposit_paid",
    created_at: now.toISOString(),
    updated_at: now.toISOString(),
    clients: client,
  }));
}

export function generateTransactions() {
  return [
    {
      id: "test-tx-1",
      amount: randPrice(500, 5000),
      transaction_type: "deposit" as const,
      status: "completed" as const,
      description: "Bakiye yükleme",
      created_at: now.toISOString(),
      metadata: null,
    },
    {
      id: "test-tx-2",
      amount: -randPrice(2000, 4000),
      transaction_type: "session_payment" as const,
      status: "completed" as const,
      description: `Danışmanlık ücreti - ${generateLawyerName().name}`,
      created_at: new Date(now.getTime() - 3600000).toISOString(),
      metadata: { appointment_id: "test-apt-3" },
    },
    {
      id: "test-tx-3",
      amount: randPrice(1000, 3000),
      transaction_type: "refund" as const,
      status: "completed" as const,
      description: `İptal iadesi - ${generateLawyerName().name}`,
      created_at: new Date(now.getTime() - 7200000).toISOString(),
      metadata: { appointment_id: "test-apt-4" },
    },
    {
      id: "test-tx-4",
      amount: randPrice(2000, 8000),
      transaction_type: "deposit" as const,
      status: "pending" as const,
      description: "Bekleyen bakiye yükleme",
      created_at: new Date(now.getTime() - 10800000).toISOString(),
      metadata: null,
    },
  ];
}

export function generateMeetings() {
  const lawyerName = generateLawyerName().name;
  return [
    {
      id: "test-meet-1",
      appointment_id: "test-apt-1",
      lawyer_id: "test-lawyer-1",
      client_id: "test-client-1",
      meeting_type: "consultation",
      room_id: "test-room-1",
      join_url: "#test-disabled",
      start_at: new Date(now.getTime() + 86400000).toISOString(),
      open_at: new Date(now.getTime() + 85800000).toISOString(),
      status: "scheduled",
      started_at: null,
      ended_at: null,
      created_at: now.toISOString(),
      other_name: lawyerName,
    },
    {
      id: "test-meet-2",
      appointment_id: "test-apt-3",
      lawyer_id: "test-lawyer-1",
      client_id: "test-client-1",
      meeting_type: "consultation",
      room_id: "test-room-2",
      join_url: "#test-disabled",
      start_at: new Date(now.getTime() - 86400000).toISOString(),
      open_at: new Date(now.getTime() - 86400000).toISOString(),
      status: "ended",
      started_at: new Date(now.getTime() - 86400000).toISOString(),
      ended_at: new Date(now.getTime() - 82800000).toISOString(),
      created_at: now.toISOString(),
      other_name: lawyerName,
    },
  ];
}

export function generateCaseFiles() {
  const clientNames = [generateClientName(), generateClientName()];
  return [
    {
      id: "test-cf-1",
      lawyer_id: "test-lawyer-1",
      client_id: "test-client-1",
      title: pick(CASE_TITLES),
      case_type: pick(SPECIALIZATIONS),
      case_subtype: "Anlaşmalı Boşanma",
      status: "active",
      progress_percentage: randInt(40, 80),
      file_number: `TEST-2026/${String(randInt(1, 999)).padStart(3, "0")}`,
      lawyer_role: "davacı_vekili",
      description: "Demo dava dosyası örneği",
      general_notes: "Bu bir demo dava dosyasıdır",
      created_at: now.toISOString(),
      updated_at: now.toISOString(),
      closed_at: null,
      clients: { name: clientNames[0] },
    },
    {
      id: "test-cf-2",
      lawyer_id: "test-lawyer-1",
      client_id: "test-client-2",
      title: pick(CASE_TITLES),
      case_type: pick(SPECIALIZATIONS),
      case_subtype: "İşe İade",
      status: "active",
      progress_percentage: randInt(15, 50),
      file_number: `TEST-2026/${String(randInt(1, 999)).padStart(3, "0")}`,
      lawyer_role: "davacı_vekili",
      description: "Demo iş hukuku dosyası",
      general_notes: null,
      created_at: now.toISOString(),
      updated_at: now.toISOString(),
      closed_at: null,
      clients: { name: clientNames[1] },
    },
  ];
}

export function generateAvailability() {
  return [
    { id: "test-avl-1", lawyer_id: "test-lawyer-1", date: tomorrowStr, start_time: "09:00", end_time: "12:00", is_available: true, created_at: now.toISOString(), updated_at: now.toISOString() },
    { id: "test-avl-2", lawyer_id: "test-lawyer-1", date: tomorrowStr, start_time: "14:00", end_time: "18:00", is_available: true, created_at: now.toISOString(), updated_at: now.toISOString() },
  ];
}

export function generateCaseApplications() {
  const lawyers = Array.from({ length: 3 }, (_, i) => generateDemoLawyerProfile(`test-lawyer-app-${i + 1}`));
  const titles = pickN(CASE_TITLES, 2);
  const messages = [
    "Bu konuda mesleki tecrübem bulunmaktadır. Dosyayı detaylı inceleyip mesleki değerlendirmemi sunabilirim.",
    "İlgili hukuk dalında çalışmalarım mevcuttur. Süreç hakkında bilgi vermekten memnuniyet duyarım.",
    "Dosyanızı titizlikle inceleyip mesleki yükümlülüklerim çerçevesinde takip edeceğim.",
  ];

  return lawyers.map((lawyer, i) => ({
    id: `test-app-${i + 1}`,
    message: messages[i],
    status: "pending",
    created_at: new Date(now.getTime() - (i + 1) * 3600000).toISOString(),
    case_listing_id: `test-cl-${i < 2 ? 1 : 2}`,
    lawyer_id: lawyer.id,
    lawyers: {
      id: lawyer.id,
      name: lawyer.name,
      specialization: lawyer.specialization,
      experience: lawyer.experience,
      location: lawyer.location,
      price: lawyer.price,
      profile_image: "",
      university: lawyer.university,
      barAssociation: lawyer.barAssociation,
      barRegistryNumber: lawyer.barRegistryNumber,
      consultationType: lawyer.consultationType,
    },
    case_listings: {
      title: titles[i < 2 ? 0 : 1],
      budget: randPrice(10000, 30000, 5000),
      specialization: lawyer.specialization,
      client_id: "test-client-1",
    },
  }));
}

export function generateCaseTracker() {
  const lawyerProfiles = Array.from({ length: 3 }, (_, i) => generateDemoLawyerProfile(`test-ct-lawyer-${i + 1}`));
  const statuses = ["in_progress", "assigned", "completed"] as const;

  return lawyerProfiles.map((lawyer, i) => ({
    id: `test-ct-${i + 1}`,
    title: pick(CASE_TITLES),
    client_name: generateClientName(),
    lawyer_name: lawyer.name,
    lawyer,
    status: statuses[i],
    budget: randPrice(10000, 25000, 5000),
    specialization: pick(SPECIALIZATIONS),
    created_at: new Date(now.getTime() - (i + 1) * 604800000).toISOString(),
    updated_at: new Date(now.getTime() - i * 86400000).toISOString(),
    progress_notes: i === 0 ? ["Dava dilekçesi hazırlandı", "Mahkemeye başvuruldu"] : i === 2 ? ["Dava sonuçlandı", "Tazminat tahsil edildi"] : [],
  }));
}

export const GENERATED_BALANCE = randPrice(2000, 15000, 500);

// ─── MeetingsPanel Demo Data ─────────────────────────────────────
// 2 video meetings (1 upcoming, 1 past) + 2 workflow appointments

export function generateDemoMeetingsForPanel(userRole: "lawyer" | "client") {
  const name1 = generateClientName();
  const name2 = generateClientName();

  // Generate lawyer profiles for client view
  const lawyerProfile1 = userRole === "client" ? generateDemoLawyerProfile("demo-lawyer-mp-1") : null;
  const lawyerProfile2 = userRole === "client" ? generateDemoLawyerProfile("demo-lawyer-mp-2") : null;

  const otherName1 = userRole === "client" ? (lawyerProfile1?.name || name1) : name1;
  const otherName2 = userRole === "client" ? (lawyerProfile2?.name || name2) : name2;

  // --- Meeting 1: Aktif bugün (zaten açılmış, katılıma hazır) ---
  const todayMeetingStart = new Date(now);
  todayMeetingStart.setMinutes(now.getMinutes() + randInt(15, 45));
  const todayMeetingOpen = new Date(now.getTime() - 5 * 60000); // 5 dk önce açılmış

  // --- Meeting 2: Planlı (ileri tarih, 2-5 gün sonra) ---
  const futureDayOffset = randInt(2, 5);
  const futureMeetingDate = new Date(now.getTime() + futureDayOffset * 86400000);
  futureMeetingDate.setHours(randInt(10, 16), 0, 0, 0);
  const futureMeetingOpen = new Date(futureMeetingDate.getTime() - 3 * 60000);

  const meetings = [
    {
      id: "demo-meet-p-1",
      appointment_id: "demo-apt-p-1",
      lawyer_id: userRole === "client" ? (lawyerProfile1?.id || "demo-lawyer-1") : "demo-lawyer-1",
      client_id: "demo-client-1",
      meeting_type: "danismanlik",
      room_id: "demo-room-active",
      join_url: "#demo-disabled",
      start_at: todayMeetingStart.toISOString(),
      open_at: todayMeetingOpen.toISOString(),
      status: "active",
      started_at: null,
      ended_at: null,
      created_at: now.toISOString(),
      other_name: otherName1,
      lawyerProfile: lawyerProfile1,
    },
    {
      id: "demo-meet-p-2",
      appointment_id: "demo-apt-p-2",
      lawyer_id: userRole === "client" ? (lawyerProfile2?.id || "demo-lawyer-1") : "demo-lawyer-1",
      client_id: "demo-client-2",
      meeting_type: "dava",
      room_id: "demo-room-planned",
      join_url: "#demo-disabled",
      start_at: futureMeetingDate.toISOString(),
      open_at: futureMeetingOpen.toISOString(),
      status: "scheduled",
      started_at: null,
      ended_at: null,
      created_at: now.toISOString(),
      other_name: otherName2,
      lawyerProfile: lawyerProfile2,
    },
  ];

  // İş akışı durumu randevuları - görüntülü görüşme tarihleriyle senkronize
  const appointmentDates = [
    todayMeetingStart, // Bugünkü aktif görüşmeyle eşleşsin
    futureMeetingDate,  // Planlı görüşmeyle eşleşsin
  ];

  const workflowStatuses = userRole === "lawyer"
    ? ["awaiting_lawyer_response", "awaiting_documents"] as const
    : ["deposit_pending", "awaiting_payment_plan_acceptance"] as const;

  const appointments = workflowStatuses.map((ws, i) => {
    const clientFirst = pick([...FIRST_NAMES_MALE, ...FIRST_NAMES_FEMALE]);
    const dateObj = appointmentDates[i];
    const lp = i === 0 ? lawyerProfile1 : lawyerProfile2;
    return {
      id: meetings[i]?.appointment_id || `demo-wf-apt-${i + 1}`,
      lawyer_id: userRole === "client" ? (lp?.id || "demo-lawyer-1") : "demo-lawyer-1",
      client_id: `demo-client-${i + 1}`,
      appointment_date: dateObj.toISOString().split("T")[0],
      start_time: `${String(dateObj.getHours()).padStart(2, "0")}:${String(dateObj.getMinutes()).padStart(2, "0")}`,
      end_time: `${String(dateObj.getHours() + 1).padStart(2, "0")}:${String(dateObj.getMinutes()).padStart(2, "0")}`,
      status: ws === "deposit_pending" ? "pending" : "confirmed",
      workflow_status: ws,
      consultation_type: pick(["online", "office"]),
      lawyer_net_amount: randPrice(2000, 8000),
      grand_total: randPrice(2500, 9000),
      other_name: userRole === "client" ? (lp?.name || `${clientFirst} ${pick(LAST_NAMES)}`) : `${clientFirst} ${pick(LAST_NAMES)}`,
      hasMeeting: true,
      lawyerProfile: lp,
    };
  });

  return { meetings, appointments };
}

// ─── Lawyer "Davalarım" Demo Data ────────────────────────────────
// One appointment per workflow_status + one case application per status

const LAWYER_MY_CASES_WORKFLOW_STATUSES = [
  "awaiting_lawyer_response",
  "awaiting_payment_plan",
  "awaiting_payment_plan_acceptance",
  "awaiting_remaining_payment",
  "awaiting_documents",
  "awaiting_admin_approval",
  "awaiting_document_correction",
  "completed",
  "cancelled",
] as const;

const STATUS_FOR_WORKFLOW: Record<string, string> = {
  awaiting_lawyer_response: "pending",
  awaiting_payment_plan: "confirmed",
  awaiting_payment_plan_acceptance: "confirmed",
  awaiting_remaining_payment: "confirmed",
  awaiting_documents: "confirmed",
  awaiting_admin_approval: "confirmed",
  awaiting_document_correction: "confirmed",
  completed: "completed",
  cancelled: "cancelled",
};

const PAYMENT_FOR_WORKFLOW: Record<string, string> = {
  awaiting_lawyer_response: "deposit_paid",
  awaiting_payment_plan: "deposit_paid",
  awaiting_payment_plan_acceptance: "deposit_paid",
  awaiting_remaining_payment: "deposit_paid",
  awaiting_documents: "completed",
  awaiting_admin_approval: "completed",
  awaiting_document_correction: "completed",
  completed: "completed",
  cancelled: "refunded",
};

// ─── Fixed demo clients (so multiple appointments cluster per client) ────
export interface DemoClient {
  id: string;
  name: string;
  email: string;
  phone: string;
  case_type: string;
  case_subtype: string;
  case_label: string;
  case_note: string;
}

let _demoClients: DemoClient[] | null = null;
function getDemoClients(): DemoClient[] {
  if (_demoClients) return _demoClients;
  // BENZERSİZ isim+soyisim — duplicate olmasın
  const names = buildUniqueNames(4);
  // Her müvekkile FARKLI popüler hukuk alanı ata (workflow checklist'i test edilebilsin)
  const areas = [...POPULAR_LEGAL_AREAS].sort(() => Math.random() - 0.5).slice(0, 4);
  _demoClients = names.map((n, idx) => {
    const area = areas[idx];
    return {
      id: `demo-client-lmc-${idx + 1}`,
      name: `${n.first} ${n.last}`,
      email: `${n.first.toLowerCase()}.${n.last.toLowerCase()}@example.com`,
      phone: `+90 555 ${randInt(100, 999)} ${randInt(1000, 9999)}`,
      case_type: area.case_type,
      case_subtype: area.case_subtype,
      case_label: area.label,
      case_note: area.note,
    };
  });
  return _demoClients;
}

export function getDemoClientById(id: string): DemoClient | null {
  return getDemoClients().find((c) => c.id === id) || null;
}

export function generateLawyerMyCasesAppointments() {
  const clients = getDemoClients();
  // Distribute 9 workflow statuses across 4 clients (so most have 2-3 cases)
  const distribution = [0, 0, 0, 1, 1, 1, 2, 2, 3]; // client index per status
  return LAWYER_MY_CASES_WORKFLOW_STATUSES.map((ws, i) => {
    const client = clients[distribution[i]];
    const dayOffset = randInt(-10, 10);
    const dateObj = new Date(now.getTime() + dayOffset * 86400000);
    const dateStr = dateObj.toISOString().split("T")[0];
    const startHour = randInt(9, 16);
    // First appointment per client = consultation, additional = full case
    const isPrimary = distribution.indexOf(distribution[i]) === i;
    const consultType = isPrimary ? "online" : pick(["online", "office"]);

    return {
      __isDemo: true,
      id: `demo-lmc-${i + 1}`,
      appointment_date: dateStr,
      start_time: `${String(startHour).padStart(2, "0")}:00`,
      end_time: `${String(startHour + 1).padStart(2, "0")}:00`,
      consultation_type: consultType,
      lawyer_net_amount: randPrice(2000, 8000),
      grand_total: randPrice(2500, 9000),
      status: STATUS_FOR_WORKFLOW[ws] || "pending",
      workflow_status: ws,
      payment_status: PAYMENT_FOR_WORKFLOW[ws] || "pending",
      meet_link: ws === "completed" ? "https://meet.test.example/done" : null,
      notes: client.case_note,
      case_type: client.case_type,
      case_subtype: client.case_subtype,
      client: { ...client },
    };
  });
}

// ─── Full 360° detail demo data for a single client ─────────────────
export function generateDemoClientFullDetails(clientId: string) {
  const client = getDemoClientById(clientId);
  if (!client) return null;

  const all = generateLawyerMyCasesAppointments();
  // Re-cluster: filter appointments belonging to this demo client
  const appointments = all
    .filter((a) => a.client.id === clientId)
    .map((a) => ({
      id: a.id,
      appointment_date: a.appointment_date,
      start_time: a.start_time,
      end_time: a.end_time,
      status: a.status,
      workflow_status: a.workflow_status,
      payment_status: a.payment_status,
      consultation_type: a.consultation_type,
      grand_total: a.grand_total,
      lawyer_net_amount: a.lawyer_net_amount,
      meet_link: a.meet_link,
      notes: a.notes,
      lawyer_response_deadline: null,
      document_upload_deadline: null,
      document_correction_deadline: null,
      remaining_payment_deadline: null,
      created_at: now.toISOString(),
    }));

  // Pick the most "advanced" appointment to attach a payment plan to
  const planTarget =
    appointments.find((a) =>
      ["awaiting_remaining_payment", "awaiting_documents", "awaiting_admin_approval", "completed"].includes(
        a.workflow_status || "",
      ),
    ) || appointments[0];

  const paymentPlans: any[] = [];
  const installments: any[] = [];
  const receipts: any[] = [];

  if (planTarget) {
    const total = randPrice(15000, 40000, 1000);
    const upfront = Math.round(total * 0.3);
    const installmentCount = randInt(4, 8);
    const remaining = total - upfront;
    const perInstallment = Math.round(remaining / installmentCount);
    const planId = `demo-plan-${planTarget.id}`;
    const method = pick(["credit_card", "bank_transfer"]);

    paymentPlans.push({
      id: planId,
      appointment_id: planTarget.id,
      total_amount: total,
      upfront_amount: upfront,
      installment_count: installmentCount,
      installment_amount: perInstallment,
      payment_method: method,
      status: "active",
      created_at: now.toISOString(),
    });

    // Mark a portion as paid
    const paidCount = Math.floor(installmentCount * (Math.random() * 0.6 + 0.2));
    for (let i = 1; i <= installmentCount; i++) {
      const due = new Date(now.getTime() + (i - paidCount) * 30 * 86400000);
      const isPaid = i <= paidCount;
      const isOverdue = !isPaid && due.getTime() < now.getTime();
      const instMethod = method === "bank_transfer" ? "bank_transfer" : pick(["credit_card", "bank_transfer"]);
      const id = `demo-inst-${planTarget.id}-${i}`;
      installments.push({
        id,
        appointment_id: planTarget.id,
        payment_plan_id: planId,
        installment_number: i,
        amount: perInstallment,
        grand_total: Math.round(perInstallment * 1.05),
        due_date: due.toISOString().split("T")[0],
        status: isPaid ? "paid" : isOverdue ? "overdue" : "pending",
        paid_at: isPaid ? new Date(due.getTime() - 86400000).toISOString() : null,
        payment_method: instMethod,
        eft_receipt_url: isPaid && instMethod === "bank_transfer" ? `demo://receipt-${i}.pdf` : null,
        linked_step_title: i % 2 === 0 ? `Aşama ${i / 2}: Belge Hazırlama` : null,
      });

      if (isPaid && instMethod === "bank_transfer") {
        receipts.push({
          id: `demo-rec-${planTarget.id}-${i}`,
          appointment_id: planTarget.id,
          installment_payment_id: id,
          amount: perInstallment,
          file_path: `demo://receipt-${i}.pdf`,
          file_name: `dekont_${i}.pdf`,
          status: "verified",
          transfer_date: new Date(due.getTime() - 86400000).toISOString().split("T")[0],
          created_at: new Date(due.getTime() - 86400000).toISOString(),
        });
      }
    }
  }

  // Case file with pizza tracker steps
  const caseFiles: any[] = [];
  const caseFileSteps: any[] = [];
  if (planTarget) {
    const cfId = `demo-cf-${clientId}`;
    caseFiles.push({
      id: cfId,
      title: client?.case_label || pick(CASE_TITLES),
      case_type: client?.case_type || "civil_case",
      case_subtype: client?.case_subtype || null,
      status: "active",
      progress_percentage: randInt(30, 80),
      file_number: `2026/${randInt(1000, 9999)}`,
      created_at: now.toISOString(),
      updated_at: now.toISOString(),
    });
    const stepTitles = [
      "Dilekçe Hazırlama",
      "Mahkeme Başvurusu",
      "Belge Toplama",
      "Duruşma Hazırlığı",
      "Karar Aşaması",
      "Tebligat",
    ];
    stepTitles.forEach((title, idx) => {
      const completed = idx < Math.floor(stepTitles.length * 0.5);
      caseFileSteps.push({
        id: `demo-step-${cfId}-${idx + 1}`,
        case_file_id: cfId,
        title,
        description: null,
        step_order: idx + 1,
        is_completed: completed,
        completed_at: completed ? new Date(now.getTime() - (stepTitles.length - idx) * 5 * 86400000).toISOString() : null,
      });
    });
  }

  const notes = [
    {
      id: `demo-note-${clientId}-1`,
      content: "Müvekkil çok titiz, her aşamada bilgilendirilmek istiyor.",
      created_at: new Date(now.getTime() - 7 * 86400000).toISOString(),
      updated_at: new Date(now.getTime() - 7 * 86400000).toISOString(),
    },
    {
      id: `demo-note-${clientId}-2`,
      content: "Sonraki görüşmede UYAP üzerinden tebligat kontrolü yapılacak.",
      created_at: new Date(now.getTime() - 2 * 86400000).toISOString(),
      updated_at: new Date(now.getTime() - 2 * 86400000).toISOString(),
    },
  ];

  // Compute KPIs
  const ACTIVE = new Set([
    "deposit_pending",
    "awaiting_lawyer_response",
    "awaiting_payment_plan",
    "awaiting_payment_plan_acceptance",
    "awaiting_payment_plan_revision",
    "awaiting_remaining_payment",
    "awaiting_documents",
    "awaiting_admin_approval",
    "awaiting_document_correction",
  ]);
  const activeCases = appointments.filter((a) => ACTIVE.has(a.workflow_status || "")).length;
  const totalPaid = installments
    .filter((i) => i.status === "paid")
    .reduce((s, i) => s + Number(i.grand_total ?? i.amount ?? 0), 0);
  const pendingPayment = installments
    .filter((i) => i.status !== "paid")
    .reduce((s, i) => s + Number(i.grand_total ?? i.amount ?? 0), 0);
  const upcoming = appointments
    .filter((a) => new Date(a.appointment_date) >= new Date(new Date().toDateString()) && a.status !== "cancelled")
    .sort((a, b) => new Date(a.appointment_date).getTime() - new Date(b.appointment_date).getTime());

  return {
    client,
    appointments,
    paymentPlans,
    installments,
    caseFiles,
    caseFileSteps,
    documents: [],
    notes,
    receipts,
    timeline: [],
    kpis: {
      activeCases,
      totalPaid,
      pendingPayment,
      nextAppointment: upcoming[0] || null,
    },
  };
}

// ─── Case Listings Page Demo Data ────────────────────────────────

const CASE_LISTING_TITLES = [
  "Aile Hukuku - Boşanma Davası",
  "İş Hukuku - İşe İade Davası",
  "Ceza Hukuku - Dolandırıcılık Suçlaması",
  "Ticaret Hukuku - Ortaklık Uyuşmazlığı",
  "Gayrimenkul Hukuku - Tapu İptal Davası",
  "Borçlar Hukuku - Alacak Davası",
  "İdare Hukuku - İdari İşlem İptali",
  "Miras Hukuku - Miras Taksim Davası",
  "Tüketici Hukuku - Ayıplı Mal İadesi",
  "İcra ve İflas Hukuku - İtirazın İptali",
];

const CASE_LISTING_DESCRIPTIONS = [
  "Anlaşmalı boşanma sürecinde velayet ve nafaka konularında hukuki destek aranmaktadır.",
  "Haksız fesih sonrası işe iade talebi için tecrübeli bir avukat aranmaktadır.",
  "Online alışveriş sitesinden kaynaklanan dolandırıcılık iddiası için savunma avukatı gereklidir.",
  "Şirket ortakları arasındaki hisse devri ve kâr paylaşımı uyuşmazlığı için arabuluculuk ve dava süreci yönetimi.",
  "Tapu kayıtlarındaki hatalı tescil nedeniyle tapu iptal ve tescil davası açılması gerekmektedir.",
  "Ticari ilişkiden doğan alacağın tahsili için icra takibi ve dava süreci yönetimi.",
  "Belediye kararına karşı idari yargıda iptal davası açılması gerekmektedir.",
  "Miras paylaşımı konusunda anlaşmazlık yaşanmakta olup sulh veya dava yoluyla çözüm aranmaktadır.",
  "Satın alınan üründe ortaya çıkan ayıp nedeniyle tüketici hakem heyeti ve mahkeme süreci.",
  "Borçlunun itirazının iptali ve icra takibinin devamı için avukat aranmaktadır.",
];

export function generateDemoCaseListings() {
  const count = randInt(5, 8);
  const titles = pickN(CASE_LISTING_TITLES, count);

  return titles.map((title, i) => {
    const spec = title.split(" - ")[0] || pick(SPECIALIZATIONS);
    const dayOffset = randInt(0, 14);
    const createdDate = new Date(now.getTime() - dayOffset * 86400000);
    const expiresDate = new Date(createdDate.getTime() + randInt(14, 30) * 86400000);
    const clientGender = Math.random() > 0.5 ? "m" : "f";
    const clientFirst = clientGender === "m" ? pick(FIRST_NAMES_MALE) : pick(FIRST_NAMES_FEMALE);
    const clientLast = pick(LAST_NAMES);

    return {
      id: `demo-cl-page-${i + 1}`,
      title: `${title}`,
      description: CASE_LISTING_DESCRIPTIONS[CASE_LISTING_TITLES.indexOf(title)] || pick(CASE_LISTING_DESCRIPTIONS),
      specialization: spec,
      budget: randPrice(5000, 50000, 2500),
      status: "active",
      created_at: createdDate.toISOString(),
      expires_at: expiresDate.toISOString(),
      client_id: `demo-client-cl-${i + 1}`,
      clients: { name: `${clientFirst} ${clientLast}` },
    };
  });
}

export function generateDemoCaseListingAppliedIds(): Set<string> {
  // Randomly mark 1-2 as applied
  const appliedCount = randInt(1, 2);
  const ids = new Set<string>();
  for (let i = 0; i < appliedCount; i++) {
    ids.add(`demo-cl-page-${randInt(1, 8)}`);
  }
  return ids;
}

const APP_STATUSES = ["pending", "accepted", "rejected"] as const;

export function generateLawyerMyCasesCaseApplications() {
  return APP_STATUSES.map((status, i) => {
    const clientName = generateClientName();
    return {
      __isDemo: true,
      id: `demo-lmc-app-${i + 1}`,
      case_listing_id: `demo-cl-${i + 1}`,
      message: pick([
        "Bu dava için deneyimimle en iyi sonucu alacağımdan eminim.",
        "Alanında uzmanlaşmış bir avukat olarak başarı oranım yüksektir.",
        "Titizlikle takip edeceğim ve davanızı en iyi şekilde yürüteceğim.",
      ]),
      status,
      created_at: new Date(now.getTime() - (i + 1) * 86400000).toISOString(),
      case_listing: {
        id: `demo-cl-${i + 1}`,
        title: pick(CASE_TITLES),
        description: `Bu bir demo dava ilanıdır. ${pick(CASE_NOTES)}.`,
        specialization: pick(SPECIALIZATIONS),
        budget: randPrice(10000, 30000, 5000),
        status: "active",
        client: { name: `${clientName}` },
      },
    };
  });
}

// ─── Demo Client Case Listings (for MyCaseListings page) ─────────

const CLIENT_CASE_DESCRIPTIONS = [
  "Kiracımız 6 aydır kira ödemesi yapmamaktadır. Tahliye davası ve alacak takibi için avukat arıyorum.",
  "İş yerinde haksız nedenle fesih yapıldı. Kıdem ve ihbar tazminatı talep ediyorum.",
  "Miras paylaşımında anlaşmazlık yaşıyoruz. Sulh yoluyla çözüm veya dava yoluna gidilmesi gerekiyor.",
  "Boşanma sürecinde velayet ve nafaka konularında hukuki destek almak istiyorum.",
  "Ticari ortağım sözleşmeye aykırı davranmaktadır. Tazminat davası açılması gerekmektedir.",
  "Satın aldığım gayrimenkulün tapu kaydında sorun tespit edildi. Tapu iptal ve tescil davası açmak istiyorum.",
];

export function generateClientDemoCaseListings() {
  const activeListings = Array.from({ length: 3 }, (_, i) => ({
    id: `demo-listing-active-${i + 1}`,
    title: pick(CASE_TITLES),
    description: pick(CLIENT_CASE_DESCRIPTIONS),
    specialization: pick(SPECIALIZATIONS),
    budget: randPrice(8000, 50000, 5000),
    status: "open",
    created_at: new Date(now.getTime() - (i + 1) * 2 * 86400000).toISOString(),
    expires_at: new Date(now.getTime() + (30 - i * 5) * 86400000).toISOString(),
    metadata: {
      languages: ["tr"],
      estimatedPriceRange: {
        min: randPrice(5000, 15000, 1000),
        max: randPrice(20000, 60000, 5000),
      },
    } as any,
  }));

  const closedListings = Array.from({ length: 3 }, (_, i) => ({
    id: `demo-listing-closed-${i + 1}`,
    title: pick(CASE_TITLES),
    description: pick(CLIENT_CASE_DESCRIPTIONS),
    specialization: pick(SPECIALIZATIONS),
    budget: randPrice(10000, 40000, 5000),
    status: i === 0 ? "assigned" : i === 1 ? "closed" : "expired",
    created_at: new Date(now.getTime() - (i + 4) * 7 * 86400000).toISOString(),
    expires_at: new Date(now.getTime() - (i + 1) * 86400000).toISOString(),
    metadata: {
      languages: ["tr"],
    } as any,
  }));

  const demoApplications: Record<string, Array<{
    id: string;
    status: string;
    message: string | null;
    created_at: string;
    lawyers?: { id: string; name: string; specialization: string; profile_image: string | null } | null;
  }>> = {};

  activeListings.forEach((listing, li) => {
    const appCount = li + 1;
    demoApplications[listing.id] = Array.from({ length: appCount }, (_, ai) => {
      const isMale = Math.random() > 0.5;
      const fn = pick(isMale ? FIRST_NAMES_MALE : FIRST_NAMES_FEMALE);
      const ln = pick(LAST_NAMES);
      return {
        id: `demo-app-${li}-${ai}`,
        status: pick(["pending", "pending", "accepted"]),
        message: "Bu davayı kabul etmek istiyorum. Deneyimli bir avukat olarak en iyi sonucu alacağımdan eminim.",
        created_at: new Date(now.getTime() - ai * 86400000).toISOString(),
        lawyers: {
          id: `demo-lawyer-${li}-${ai}`,
          name: `Av. ${fn} ${ln}`,
          specialization: listing.specialization,
          profile_image: null,
        },
      };
    });
  });

  return { activeListings, closedListings, demoApplications };
}

// ─── Demo Lawyer Services Generator ─────────────────────────────
// Generates random services for demo lawyers in saved lawyers panel

const SERVICE_TEMPLATES: { name: string; descriptionTemplate: string }[] = [
  { name: "Hukuki Danışmanlık", descriptionTemplate: "Genel hukuki konularda profesyonel danışmanlık hizmeti" },
  { name: "Dava Takibi", descriptionTemplate: "Dava sürecinin başından sonuna kadar profesyonel takibi" },
  { name: "Sözleşme Hazırlama", descriptionTemplate: "Her türlü sözleşmenin hazırlanması ve incelenmesi" },
  { name: "Arabuluculuk", descriptionTemplate: "Taraflar arası uzlaşma ve arabuluculuk hizmeti" },
  { name: "İcra Takibi", descriptionTemplate: "Alacak tahsilatı ve icra takip işlemleri" },
  { name: "Boşanma Davası", descriptionTemplate: "Anlaşmalı ve çekişmeli boşanma davaları" },
  { name: "İş Davası", descriptionTemplate: "İşçi-işveren uyuşmazlıkları ve iş davaları" },
  { name: "Ceza Davası Savunma", descriptionTemplate: "Ceza davalarında savunma ve müdafilik" },
  { name: "Miras Hukuku Danışmanlık", descriptionTemplate: "Miras paylaşımı ve veraset işlemleri" },
  { name: "Gayrimenkul Hukuku", descriptionTemplate: "Tapu, kira ve gayrimenkul uyuşmazlıkları" },
  { name: "Tüketici Hakları", descriptionTemplate: "Tüketici şikayetleri ve hakem heyeti başvuruları" },
  { name: "Ticari Dava", descriptionTemplate: "Ticari uyuşmazlıklar ve şirket davaları" },
  { name: "İdari Dava", descriptionTemplate: "İdari işlemlere karşı iptal ve tam yargı davaları" },
  { name: "Yazılı Hukuki Görüş", descriptionTemplate: "Detaylı yazılı hukuki görüş ve rapor hazırlama" },
];

export function generateDemoLawyerServices(lawyerId: string): LawyerService[] {
  const count = randInt(3, 7);
  const selected = pickN(SERVICE_TEMPLATES, count);
  
  return selected.map((template, i) => ({
    id: `demo-service-${lawyerId}-${i + 1}`,
    service_name: template.name,
    description: template.descriptionTemplate,
    price: randPrice(2000, 15000, 500),
    duration: pick([30, 45, 60, 90, 120]),
    is_active: true,
  }));
}

export interface LawyerService {
  id: string;
  service_name: string;
  description: string | null;
  price: number;
  duration: number | null;
  is_active: boolean;
}

export function generateDemoAvailability(lawyerId: string): { date: string; start_time: string; end_time: string; is_available: boolean }[] {
  const slots: { date: string; start_time: string; end_time: string; is_available: boolean }[] = [];
  const baseDate = new Date();
  for (let d = 1; d <= 60; d++) {
    const date = new Date(baseDate.getTime() + d * 86400000);
    const dayOfWeek = date.getDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) continue;
    if (Math.random() > 0.7) continue; // skip some days randomly
    const dateStr = date.toISOString().split("T")[0];
    slots.push({ date: dateStr, start_time: "09:00", end_time: "12:00", is_available: true });
    slots.push({ date: dateStr, start_time: "14:00", end_time: "18:00", is_available: true });
  }
  return slots;
}

// ─── Demo Clients for LawyerClientsGrid ──────────────────────────
export function generateDemoLawyerClients() {
  // Davalar/Dava Takip ile AYNI müvekkil havuzunu kullan (demo-client-lmc-*)
  // ki "Müvekkillerim" → 360° detay → Davalar ekranlarındaki kayıtlar eşleşsin.
  const clients = getDemoClients();
  const appointments = generateLawyerMyCasesAppointments();

  return clients.map((c) => {
    const own = appointments.filter((a) => a.client.id === c.id);
    const lastAppt = own
      .map((a) => a.appointment_date)
      .sort()
      .reverse()[0];
    const totalPaid = own
      .filter((a) => a.payment_status === "paid")
      .reduce((sum, a) => sum + (Number(a.lawyer_net_amount) || 0), 0);

    return {
      id: c.id,
      name: c.name,
      email: c.email,
      phone: c.phone,
      appointmentCount: own.length || randInt(1, 3),
      lastAppointment: lastAppt ?? new Date(Date.now() - randInt(1, 30) * 86400000).toISOString().split("T")[0],
      totalPaid: totalPaid > 0 ? totalPaid : randPrice(2000, 15000, 500),
      unreadMessageCount: Math.random() > 0.7 ? randInt(1, 3) : 0,
      __isDemo: true,
    };
  });
}

// ─── Demo Case File Detail (steps + documents) ───────────────────

const DEMO_STEP_SETS = [
  [
    { title: "Dava Dilekçesi Hazırlanması", description: "Dava dilekçesinin hazırlanması ve kontrol edilmesi", required_documents: ["Nüfus cüzdanı fotokopisi", "Vekaletname"] },
    { title: "Delil Toplama ve Dosyalama", description: "Davayla ilgili belge ve delillerin toplanması", required_documents: ["Banka dekontları", "Yazışma kayıtları"] },
    { title: "Mahkemeye Başvuru", description: "Dilekçenin mahkemeye sunulması", required_documents: ["Harç makbuzu", "Dava dilekçesi"] },
    { title: "Duruşma Hazırlığı", description: "İlk duruşma için hazırlık yapılması", required_documents: ["Tanık listesi", "Belge listesi"] },
    { title: "Duruşma", description: "Mahkeme duruşmasına katılım", required_documents: [] },
    { title: "Karar Bekleme", description: "Mahkeme kararının beklenmesi", required_documents: [] },
  ],
  [
    { title: "Müvekkil Görüşmesi", description: "Davanın detaylarının müvekkille konuşulması", required_documents: ["Kimlik fotokopisi"] },
    { title: "Arabuluculuk Başvurusu", description: "Zorunlu arabuluculuk sürecinin başlatılması", required_documents: ["Arabuluculuk başvuru formu"] },
    { title: "Arabuluculuk Görüşmeleri", description: "Taraflar arasında uzlaşı sağlanması", required_documents: [] },
    { title: "Anlaşma Tutanağı", description: "Uzlaşı sağlanırsa tutanak hazırlanması", required_documents: ["İmzalı tutanak"] },
    { title: "Dava Dosyasının Kapatılması", description: "Tüm belgelerin arşivlenmesi", required_documents: [] },
  ],
  [
    { title: "Belge Temini", description: "Gerekli tüm resmi belgelerin alınması", required_documents: ["Tapu senedi", "İmar durumu belgesi"] },
    { title: "Hukuki İnceleme", description: "Belgelerin hukuki açıdan incelenmesi", required_documents: [] },
    { title: "İtiraz Dilekçesi", description: "Gerekiyorsa itiraz dilekçesinin hazırlanması", required_documents: ["İtiraz gerekçeleri"] },
    { title: "Mahkeme Süreci", description: "Yargılama sürecinin takibi", required_documents: [] },
    { title: "Karar Tebligatı", description: "Kararın alınması ve tebligatın yapılması", required_documents: [] },
    { title: "İnfaz Aşaması", description: "Kararın uygulanması", required_documents: [] },
    { title: "Dosya Kapanışı", description: "Dosyanın kapatılması ve arşivlenmesi", required_documents: [] },
  ],
];

const DEMO_DOCS = [
  "Vekaletname.pdf", "Nüfus_Cüzdanı_Fotokopisi.pdf", "Tapu_Senedi.pdf",
  "Banka_Dekontu.pdf", "Tanık_Beyanı.docx", "İtiraz_Dilekçesi.pdf",
  "Mahkeme_Celbi.pdf", "Bilirkişi_Raporu.pdf", "Harç_Makbuzu.pdf",
];

export function generateDemoCaseFileDetail(caseFileId: string, caseFile: {
  title: string; case_type: string; case_subtype?: string | null; lawyer_role: string; progress_percentage: number;
  status: string; file_number: string | null; general_notes?: string;
}) {
  // ÖNCELİK: caseWorkflows.ts içindeki gerçek SUBTYPE_WORKFLOWS checklist'i kullan (Faz 1-6 testi)
  // Yoksa eskı statik DEMO_STEP_SETS'e düş
  let stepSet: { title: string; description: string | null; required_documents: string[]; isOptional?: boolean }[];
  const realWorkflow = getWorkflowForCase(caseFile.case_type, caseFile.case_subtype || undefined);
  if (realWorkflow.length > 0) {
    stepSet = realWorkflow.map((w) => ({
      title: w.title,
      description: w.description,
      required_documents: w.requiredDocuments || [],
      isOptional: w.isOptional,
    }));
  } else {
    stepSet = DEMO_STEP_SETS[parseInt(caseFileId.replace("demo-all-cf-", ""), 10) % DEMO_STEP_SETS.length] || DEMO_STEP_SETS[0];
  }
  const completedCount = Math.round((caseFile.progress_percentage / 100) * stepSet.length);

  const steps = stepSet.map((s, idx) => ({
    id: `${caseFileId}-step-${idx + 1}`,
    case_file_id: caseFileId,
    step_order: idx + 1,
    title: s.title,
    description: s.description,
    required_documents: s.required_documents,
    is_completed: idx < completedCount,
    completed_at: idx < completedCount ? new Date(Date.now() - (completedCount - idx) * 5 * 86400000).toISOString() : null,
    is_manual: false,
    is_optional: s.isOptional ?? false,
    lawyer_notes: idx < completedCount ? (Math.random() > 0.6 ? "Tamamlandı, belgeler dosyaya eklendi." : null) : null,
    created_at: new Date(Date.now() - 60 * 86400000).toISOString(),
    updated_at: new Date().toISOString(),
  }));

  const documents = steps
    .filter((s) => s.is_completed)
    .flatMap((s, sIdx) =>
      s.required_documents && s.required_documents.length > 0
        ? s.required_documents.slice(0, 1).map((_, dIdx) => ({
            id: `${caseFileId}-doc-${sIdx}-${dIdx}`,
            case_file_id: caseFileId,
            step_id: s.id,
            file_name: pick(DEMO_DOCS),
            file_path: `demo/${caseFileId}/${pick(DEMO_DOCS)}`,
            file_size: randInt(50000, 2000000),
            document_label: s.title,
            uploaded_at: s.completed_at || new Date().toISOString(),
            mime_type: "application/pdf",
          }))
        : []
    );

  return { steps, documents };
}

// ─── Demo Case Files for AllCaseFilesList ────────────────────────
const _ALL_FILE_STATUSES = ["active", "active", "active", "closed", "archived"] as const;
const _LAWYER_ROLES = ["davacı_vekili", "davalı_vekili", "mediator", "reconciler"];

export function generateDemoAllCaseFiles() {
  // Müvekkillerim ile AYNI havuzu kullan — her dava bir gerçek demo müvekkile bağlı
  const clients = getDemoClients();
  const areas = [...POPULAR_LEGAL_AREAS].sort(() => Math.random() - 0.5);
  // Her müvekkile 2 dosya üret (toplam 8) → Davalar listesi Müvekkillerim ile birebir uyumlu
  const files: any[] = [];
  clients.forEach((c, ci) => {
    for (let k = 0; k < 2; k++) {
      const i = ci * 2 + k;
      const status = _ALL_FILE_STATUSES[i % _ALL_FILE_STATUSES.length];
      const progress = status === "closed" ? 100 : randInt(10, 90);
      const createdDaysAgo = randInt(5, 120);
      const area = areas[i % areas.length];
      files.push({
        id: `demo-all-cf-${i + 1}`,
        title: area.label,
        file_number: `${2025}/${String(randInt(1, 999)).padStart(3, "0")}`,
        lawyer_role: pick(_LAWYER_ROLES),
        case_type: area.case_type,
        case_subtype: area.case_subtype,
        status,
        progress_percentage: progress,
        created_at: new Date(Date.now() - createdDaysAgo * 86400000).toISOString(),
        updated_at: new Date(Date.now() - randInt(0, createdDaysAgo) * 86400000).toISOString(),
        closed_at: status === "closed" ? new Date(Date.now() - randInt(1, 30) * 86400000).toISOString() : null,
        client_id: c.id,
        clients: { id: c.id, name: c.name },
        __isDemo: true,
      });
    }
  });
  return files;
}
