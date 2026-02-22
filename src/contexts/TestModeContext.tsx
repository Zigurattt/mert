import React, { createContext, useContext, useState, useCallback, useMemo } from "react";
import {
  generateClientAppointments,
  generateLawyerAppointments,
  generateTransactions,
  generateMeetings,
  generateCaseFiles,
  generateAvailability,
  generateCaseApplications,
  generateCaseTracker,
  generateClientDemoCaseListings,
  GENERATED_BALANCE,
} from "@/utils/demoDataGenerator";

// ─── Generated Mock Data (randomized on each app load) ──────────

export const MOCK_CLIENT_APPOINTMENTS = generateClientAppointments();
export const MOCK_LAWYER_APPOINTMENTS = generateLawyerAppointments();
export const MOCK_TRANSACTIONS = generateTransactions();
export const MOCK_MEETINGS = generateMeetings();
export const MOCK_CASE_FILES = generateCaseFiles();
export const MOCK_AVAILABILITY = generateAvailability();
export const MOCK_BALANCE = GENERATED_BALANCE;
export const MOCK_CASE_APPLICATIONS = generateCaseApplications();
export const MOCK_CASE_TRACKER = generateCaseTracker();
export const MOCK_CASE_LISTINGS = generateClientDemoCaseListings();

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
  const [isTestMode, setIsTestMode] = useState(true);
  const toggleTestMode = useCallback(() => setIsTestMode((prev) => !prev), []);

  return (
    <TestModeContext.Provider value={{ isTestMode, toggleTestMode }}>
      {children}
    </TestModeContext.Provider>
  );
};
