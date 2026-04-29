import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useTestMode } from "@/contexts/TestModeContext";
import { IconTabs, IconTabsList, IconTabsContent, type TabItem } from "@/components/ui/icon-tabs";
import {
  Scale,
  FileText,
  CalendarClock,
  ListTodo,
  StickyNote,
  History,
} from "lucide-react";
import { CaseTracker } from "@/components/DashboardExtensions";
import CaseListings from "@/components/CaseListings";
import HearingsDeadlinesTab from "@/components/cases-hub/HearingsDeadlinesTab";
import TasksTab from "@/components/cases-hub/TasksTab";
import NotesTab from "@/components/cases-hub/NotesTab";
import TimelineTab from "@/components/cases-hub/TimelineTab";
import BackendMigrationCard from "@/components/cases-hub/BackendMigrationCard";
import CaseContextSwitcher from "@/components/cases-hub/CaseContextSwitcher";

const ClientCases = () => {
  const { isTestMode } = useTestMode();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get("tab") || "aktif";
  const [casesTab, setCasesTab] = useState(initialTab);
  const [hubAppointmentId, setHubAppointmentId] = useState<string | "all">("all");

  useEffect(() => {
    const t = searchParams.get("tab");
    if (t && t !== casesTab) setCasesTab(t);
  }, [searchParams]);

  const handleTabChange = (val: string) => {
    setCasesTab(val);
    setSearchParams(val === "aktif" ? {} : { tab: val });
  };


  const casesTabItems: TabItem[] = [
    { value: "aktif", label: "Aktif Davalar", icon: <Scale className="h-4 w-4" /> },
    { value: "ilanlarim", label: "İlanlarım", icon: <FileText className="h-4 w-4" /> },
    { value: "hearings", label: "Duruşmalar & Süreler", icon: <CalendarClock className="h-4 w-4" /> },
    { value: "tasks", label: "Görevler", icon: <ListTodo className="h-4 w-4" /> },
    { value: "notes", label: "Notlar", icon: <StickyNote className="h-4 w-4" /> },
    { value: "timeline", label: "Zaman Çizelgesi", icon: <History className="h-4 w-4" /> },
  ];

  return (
    <div className="container mx-auto px-4 pt-6 pb-20 lg:pb-8">
      <div className="max-w-5xl mx-auto">
        <section className="mb-6 text-center">
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2 flex items-center justify-center gap-2">
            <Scale className="w-6 h-6 text-primary" />
            Davalarım
          </h1>
          <p className="text-muted-foreground text-sm">Dava ilanlarınızı, ilerleyişinizi ve takip süreçlerinizi yönetin.</p>
        </section>

        <IconTabs value={casesTab} onValueChange={handleTabChange}>
          <IconTabsList
            items={casesTabItems}
            selectedValue={casesTab}
            onValueChange={handleTabChange}
          />

          <IconTabsContent value="aktif">
            <CaseTracker />
          </IconTabsContent>

          <IconTabsContent value="ilanlarim">
            <CaseListings userType="client" />
          </IconTabsContent>

          <IconTabsContent value="hearings">
            <div className="space-y-4">
              <BackendMigrationCard />
              <CaseContextSwitcher viewerRole="client" value={hubAppointmentId} onChange={setHubAppointmentId} />
              <HearingsDeadlinesTab viewerRole="client" appointmentId={hubAppointmentId} />
            </div>
          </IconTabsContent>

          <IconTabsContent value="tasks">
            <div className="space-y-4">
              <BackendMigrationCard />
              <CaseContextSwitcher viewerRole="client" value={hubAppointmentId} onChange={setHubAppointmentId} />
              <TasksTab viewerRole="client" appointmentId={hubAppointmentId} />
            </div>
          </IconTabsContent>

          <IconTabsContent value="notes">
            <div className="space-y-4">
              <BackendMigrationCard />
              <CaseContextSwitcher viewerRole="client" value={hubAppointmentId} onChange={setHubAppointmentId} />
              <NotesTab viewerRole="client" appointmentId={hubAppointmentId} />
            </div>
          </IconTabsContent>

          <IconTabsContent value="timeline">
            <div className="space-y-4">
              <BackendMigrationCard />
              <CaseContextSwitcher viewerRole="client" value={hubAppointmentId} onChange={setHubAppointmentId} />
              <TimelineTab viewerRole="client" appointmentId={hubAppointmentId} />
            </div>
          </IconTabsContent>
        </IconTabs>
      </div>
    </div>
  );
};

export default ClientCases;
