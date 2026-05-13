import React from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { TestModeProvider } from "@/contexts/TestModeContext";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { ThemeProvider } from "next-themes";

import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import LawyerDashboard from "./pages/LawyerDashboard";
import ClientDashboard from "./pages/ClientDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import SearchResults from "./pages/SearchResults";
import PricingPlans from "./pages/PricingPlans";
import Auth from "./pages/Auth";
import ResetPassword from "./pages/ResetPassword";
import About from "./pages/About";
import Mission from "./pages/Mission";
import Features from "./pages/Features";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import TermsOfService from "./pages/TermsOfService";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import CookiePolicy from "./pages/CookiePolicy";
import DistanceSalesAgreement from "./pages/DistanceSalesAgreement";
import LawyerSearch from "./pages/LawyerSearch";
import LawyerGuideProfile from "./pages/LawyerGuideProfile";
// Faz 6: CaseListingsPage / CreateCaseListing (havuz) kaldırıldı
import MyCaseListings from "./pages/MyCaseListings";
import LawyerIncomingRequests from "./pages/LawyerIncomingRequests";
import ClientLawyerPicker from "./pages/ClientLawyerPicker";
import ClientMyRequests from "./pages/ClientMyRequests";
import LawyerMyCases from "./pages/LawyerMyCases";
import LawyerDocumentAutomation from "./pages/LawyerDocumentAutomation";
import { GoogleCalendarCallback } from "./pages/GoogleCalendarCallback";
import ProfileSettings from "./pages/ProfileSettings";
import Settings from "./pages/Settings";
import LegalResearch from "./pages/LegalResearch";
import DocumentGenerator from "./pages/DocumentGenerator";
import VideoMeeting from "./pages/VideoMeeting";
import Mediation from "./pages/Mediation";
import MyMeetings from "./pages/MyMeetings";
import TranscriptVerification from "./pages/TranscriptVerification";
import MyAppointments from "./pages/MyAppointments";
// Faz 6: MyApplications kaldırıldı (avukat başvurusu yok)
import MyCaseTracker from "./pages/MyCaseTracker";
import ClientCases from "./pages/ClientCases";
import ClientNewCaseListing from "./pages/ClientNewCaseListing";
import ClientAppointments from "./pages/ClientAppointments";
import ClientMessages from "./pages/ClientMessages";
import ClientFinance from "./pages/ClientFinance";
import ClientCalendarPage from "./pages/ClientCalendarPage";
import ClientHelp from "./pages/ClientHelp";
import ClientLawyerSearch from "./pages/ClientLawyerSearch";
import PaymentSuccess from "./pages/PaymentSuccess";
import PaymentFailed from "./pages/PaymentFailed";
import PaymentRequest from "./pages/PaymentRequest";
import ClientPaymentPlans from "./pages/ClientPaymentPlans";
import LegalLiteracy from "./pages/LegalLiteracy";
import ClientStrategySessions from "./pages/ClientStrategySessions";
import ClientLegalRequests from "./pages/ClientLegalRequests";
import { CookiePanel } from "./components/ui/cookie-banner";
import ClientLayout from "./components/ClientLayout";
import ScrollToTop from "./components/ScrollToTop";

const queryClient = new QueryClient();

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem storageKey="lp-theme">
        <LanguageProvider>
          <AuthProvider>
            <TestModeProvider>
            <TooltipProvider>
              <Toaster />
              <Sonner />

              <BrowserRouter>
                <ScrollToTop />
                <Routes>
                  <Route path="/" element={<Index />} />
                  <Route path="/avukat-dashboard" element={<LawyerDashboard />} />
                  <Route path="/avukat-belge-otomasyonu" element={<LawyerDocumentAutomation />} />
                  <Route path="/musvekkil-dashboard" element={<ClientDashboard />} />
                  <Route path="/admin-dashboard" element={<AdminDashboard />} />
                  <Route path="/arama-sonuclari" element={<SearchResults />} />
                  <Route path="/abonelik-paketleri" element={<PricingPlans />} />
                  <Route path="/auth" element={<Auth />} />
                  <Route path="/reset-password" element={<ResetPassword />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/misyonumuz" element={<Mission />} />
                  <Route path="/ozellikler" element={<Features />} />
                  <Route path="/blog" element={<Blog />} />
                  <Route path="/blog/:id" element={<BlogPost />} />
                  <Route path="/kullanim-sozlesmesi" element={<TermsOfService />} />
                  <Route path="/gizlilik-politikasi" element={<PrivacyPolicy />} />
                  <Route path="/cerez-politikasi" element={<CookiePolicy />} />
                  <Route path="/mesafeli-satis-sozlesmesi" element={<DistanceSalesAgreement />} />
                  <Route path="/avukat-ara" element={<LawyerSearch />} />
                  <Route path="/rehber/:slug" element={<LawyerGuideProfile />} />
                  {/* Faz 6: /dava-ilanlari ve /dava-ilani-olustur kaldırıldı (havuz modeli sona erdi) */}
                  <Route path="/dava-ilanlarim" element={<MyCaseListings />} />
                  <Route path="/davalarim" element={<LawyerMyCases />} />
                  <Route path="/avukat-gelen-talepler" element={<LawyerIncomingRequests />} />
                  <Route path="/auth/callback" element={<GoogleCalendarCallback />} />
                  {/* /profil now lives inside ClientLayout (see below) */}
                  <Route path="/ayarlar" element={<Settings />} />
                  <Route path="/emsal-karar-arama" element={<LegalResearch />} />
                  <Route path="/belge-olusturucu" element={<DocumentGenerator />} />
                  <Route path="/gorusme" element={<VideoMeeting />} />
                  <Route path="/gorusmelerim" element={<MyMeetings />} />
                  <Route path="/arabuluculuk" element={<Mediation />} />
                  <Route path="/transkript-dogrula" element={<TranscriptVerification />} />
                  <Route path="/hukuki-yol-haritasi" element={<LegalLiteracy />} />
                  <Route path="/profil" element={<ProfileSettings />} />
                  {/* Client (Müvekkil) routes share a persistent layout for smooth transitions */}
                  <Route element={<ClientLayout />}>
                    <Route path="/musvekkil-davalarim" element={<ClientCases />} />
                    <Route path="/musvekkil-dava-talebi" element={<ClientNewCaseListing />} />
                    <Route path="/musvekkil-randevular" element={<ClientAppointments />} />
                    <Route path="/musvekkil-mesajlar" element={<ClientMessages />} />
                    <Route path="/musvekkil-finans" element={<ClientFinance />} />
                    <Route path="/musvekkil-takvim" element={<ClientCalendarPage />} />
                    <Route path="/musvekkil-yardim" element={<ClientHelp />} />
                    <Route path="/musvekkil-avukat-ara" element={<ClientLawyerSearch />} />
                    {/* Faz 6: /basvurularim kaldırıldı; yerine birleşik talepler sayfası */}
                    <Route path="/musvekkil-hukuki-talepler" element={<ClientLegalRequests />} />
                    <Route path="/musvekkil-taleplerim" element={<Navigate to="/musvekkil-hukuki-talepler" replace />} />
                    <Route path="/musvekkil-avukat-sec/:caseId" element={<ClientLawyerPicker />} />
                    <Route path="/odeme-planlarim" element={<ClientPaymentPlans />} />
                    <Route path="/stratejik-gorusmelerim" element={<Navigate to="/musvekkil-hukuki-talepler" replace />} />
                    <Route path="/dava-takip" element={<MyCaseTracker />} />
                    <Route path="/randevularim" element={<MyAppointments />} />
                  </Route>
                  <Route path="/payment/success" element={<PaymentSuccess />} />
                  <Route path="/payment/failed" element={<PaymentFailed />} />
                  <Route path="/odeme-talebi/:id" element={<PaymentRequest />} />
                  {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </BrowserRouter>
              <CookiePanel />
            </TooltipProvider>
            </TestModeProvider>
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
