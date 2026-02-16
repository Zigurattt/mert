import React, { createContext, useContext, useState, useCallback } from "react";

// ─── Mock / Demo Data ────────────────────────────────────────────

const now = new Date();
const todayStr = now.toISOString().split("T")[0];
const tomorrowStr = new Date(now.getTime() + 86400000).toISOString().split("T")[0];
const yesterdayStr = new Date(now.getTime() - 86400000).toISOString().split("T")[0];

export const MOCK_CLIENT_APPOINTMENTS = [
  {
    id: "test-apt-1",
    client_id: "test-client-1",
    lawyer_id: "test-lawyer-1",
    appointment_date: tomorrowStr,
    start_time: "10:00",
    end_time: "11:00",
    status: "confirmed",
    workflow_status: "deposit_paid",
    consultation_type: "online",
    price: 2500,
    notes: "Boşanma davası ön görüşme (Demo)",
    meet_link: null,
    payment_status: "deposit_paid",
    created_at: now.toISOString(),
    updated_at: now.toISOString(),
    lawyers: {
      name: "Av. Mehmet Yılmaz (Demo)",
      specialization: "Aile Hukuku",
      city: "İstanbul",
      avatar_url: null,
      office_lat: null,
      office_lng: null,
      address_full: "Beşiktaş, İstanbul",
    },
  },
  {
    id: "test-apt-2",
    client_id: "test-client-1",
    lawyer_id: "test-lawyer-2",
    appointment_date: todayStr,
    start_time: "14:00",
    end_time: "15:00",
    status: "pending",
    workflow_status: "pending_lawyer_response",
    consultation_type: "office",
    price: 3000,
    notes: "İş hukuku danışmanlık (Demo)",
    meet_link: null,
    payment_status: "pending",
    created_at: now.toISOString(),
    updated_at: now.toISOString(),
    lawyers: {
      name: "Av. Ayşe Kaya (Demo)",
      specialization: "İş Hukuku",
      city: "Ankara",
      avatar_url: null,
      office_lat: null,
      office_lng: null,
      address_full: "Çankaya, Ankara",
    },
  },
  {
    id: "test-apt-3",
    client_id: "test-client-1",
    lawyer_id: "test-lawyer-1",
    appointment_date: yesterdayStr,
    start_time: "09:00",
    end_time: "10:00",
    status: "completed",
    workflow_status: "completed",
    consultation_type: "online",
    price: 2000,
    notes: "Tamamlanmış ceza davası görüşme (Demo)",
    meet_link: "https://meet.test.example/completed",
    payment_status: "completed",
    created_at: now.toISOString(),
    updated_at: now.toISOString(),
    lawyers: {
      name: "Av. Mehmet Yılmaz (Demo)",
      specialization: "Ceza Hukuku",
      city: "İstanbul",
      avatar_url: null,
      office_lat: null,
      office_lng: null,
      address_full: "Kadıköy, İstanbul",
    },
  },
  {
    id: "test-apt-4",
    client_id: "test-client-1",
    lawyer_id: "test-lawyer-3",
    appointment_date: yesterdayStr,
    start_time: "16:00",
    end_time: "17:00",
    status: "cancelled",
    workflow_status: "cancelled",
    consultation_type: "online",
    price: 1500,
    notes: "İptal edilmiş randevu örneği (Demo)",
    meet_link: null,
    payment_status: "refunded",
    created_at: now.toISOString(),
    updated_at: now.toISOString(),
    lawyers: {
      name: "Av. Ali Demir (Demo)",
      specialization: "Ticaret Hukuku",
      city: "İzmir",
      avatar_url: null,
      office_lat: null,
      office_lng: null,
      address_full: "Konak, İzmir",
    },
  },
];

export const MOCK_LAWYER_APPOINTMENTS = [
  {
    id: "test-lapt-1",
    client_id: "test-client-1",
    lawyer_id: "test-lawyer-1",
    appointment_date: tomorrowStr,
    start_time: "10:00",
    end_time: "11:00",
    status: "pending",
    workflow_status: "pending_lawyer_response",
    consultation_type: "online",
    price: 2500,
    notes: "Onay bekleyen randevu (Demo)",
    meet_link: null,
    payment_status: "deposit_paid",
    created_at: now.toISOString(),
    updated_at: now.toISOString(),
    clients: { name: "Müvekkil Ahmet (Demo)", email: "test@example.com", phone: "+90 555 000 0001" },
  },
  {
    id: "test-lapt-2",
    client_id: "test-client-2",
    lawyer_id: "test-lawyer-1",
    appointment_date: todayStr,
    start_time: "14:00",
    end_time: "15:00",
    status: "confirmed",
    workflow_status: "documents_uploaded",
    consultation_type: "office",
    price: 3500,
    notes: "Onaylanmış ofis randevusu (Demo)",
    meet_link: null,
    payment_status: "deposit_paid",
    created_at: now.toISOString(),
    updated_at: now.toISOString(),
    clients: { name: "Müvekkil Fatma (Demo)", email: "fatma@example.com", phone: "+90 555 000 0002" },
  },
  {
    id: "test-lapt-3",
    client_id: "test-client-3",
    lawyer_id: "test-lawyer-1",
    appointment_date: yesterdayStr,
    start_time: "11:00",
    end_time: "12:00",
    status: "completed",
    workflow_status: "completed",
    consultation_type: "online",
    price: 2000,
    notes: "Tamamlanmış görüşme (Demo)",
    meet_link: "https://meet.test.example/done",
    payment_status: "completed",
    created_at: now.toISOString(),
    updated_at: now.toISOString(),
    clients: { name: "Müvekkil Can (Demo)", email: "can@example.com", phone: "+90 555 000 0003" },
  },
];

export const MOCK_TRANSACTIONS = [
  {
    id: "test-tx-1",
    amount: 1000,
    transaction_type: "deposit" as const,
    status: "completed" as const,
    description: "Bakiye yükleme (Demo)",
    created_at: now.toISOString(),
    metadata: null,
  },
  {
    id: "test-tx-2",
    amount: -2500,
    transaction_type: "session_payment" as const,
    status: "completed" as const,
    description: "Danışmanlık ücreti - Av. Mehmet Yılmaz (Demo)",
    created_at: new Date(now.getTime() - 3600000).toISOString(),
    metadata: { appointment_id: "test-apt-3" },
  },
  {
    id: "test-tx-3",
    amount: 1500,
    transaction_type: "refund" as const,
    status: "completed" as const,
    description: "İptal iadesi - Av. Ali Demir (Demo)",
    created_at: new Date(now.getTime() - 7200000).toISOString(),
    metadata: { appointment_id: "test-apt-4" },
  },
  {
    id: "test-tx-4",
    amount: 5000,
    transaction_type: "deposit" as const,
    status: "pending" as const,
    description: "Bekleyen bakiye yükleme (Demo)",
    created_at: new Date(now.getTime() - 10800000).toISOString(),
    metadata: null,
  },
];

export const MOCK_MEETINGS = [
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
    other_name: "Av. Mehmet Yılmaz (Demo)",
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
    other_name: "Av. Mehmet Yılmaz (Demo)",
  },
];

export const MOCK_CASE_FILES = [
  {
    id: "test-cf-1",
    lawyer_id: "test-lawyer-1",
    client_id: "test-client-1",
    title: "Boşanma Davası - Ahmet vs Ayşe (Demo)",
    case_type: "Aile Hukuku",
    case_subtype: "Anlaşmalı Boşanma",
    status: "active",
    progress_percentage: 60,
    file_number: "TEST-2026/001",
    lawyer_role: "davacı_vekili",
    description: "Demo dava dosyası örneği",
    general_notes: "Bu bir demo dava dosyasıdır",
    created_at: now.toISOString(),
    updated_at: now.toISOString(),
    closed_at: null,
    clients: { name: "Müvekkil Ahmet (Demo)" },
  },
  {
    id: "test-cf-2",
    lawyer_id: "test-lawyer-1",
    client_id: "test-client-2",
    title: "İşe İade Davası - Fatma (Demo)",
    case_type: "İş Hukuku",
    case_subtype: "İşe İade",
    status: "active",
    progress_percentage: 30,
    file_number: "TEST-2026/002",
    lawyer_role: "davacı_vekili",
    description: "Demo iş hukuku dosyası",
    general_notes: null,
    created_at: now.toISOString(),
    updated_at: now.toISOString(),
    closed_at: null,
    clients: { name: "Müvekkil Fatma (Demo)" },
  },
];

export const MOCK_AVAILABILITY = [
  { id: "test-avl-1", lawyer_id: "test-lawyer-1", date: tomorrowStr, start_time: "09:00", end_time: "12:00", is_available: true, created_at: now.toISOString(), updated_at: now.toISOString() },
  { id: "test-avl-2", lawyer_id: "test-lawyer-1", date: tomorrowStr, start_time: "14:00", end_time: "18:00", is_available: true, created_at: now.toISOString(), updated_at: now.toISOString() },
];

export const MOCK_BALANCE = 4500;

// ─── Context ─────────────────────────────────────────────────────

interface TestModeContextType {
  isTestMode: boolean;
  toggleTestMode: () => void;
}

const TestModeContext = createContext<TestModeContextType>({
  isTestMode: false,
  toggleTestMode: () => {},
});

export const useTestMode = () => useContext(TestModeContext);

export const TestModeProvider = ({ children }: { children: React.ReactNode }) => {
  const [isTestMode, setIsTestMode] = useState(false);
  const toggleTestMode = useCallback(() => setIsTestMode((prev) => !prev), []);

  return (
    <TestModeContext.Provider value={{ isTestMode, toggleTestMode }}>
      {children}
    </TestModeContext.Provider>
  );
};
