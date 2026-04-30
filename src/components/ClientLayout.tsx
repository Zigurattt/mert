import { Outlet, useLocation } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import { ClientSidebar } from "@/components/ClientSidebar";
import ClientMobileBottomTab from "@/components/client/ClientMobileBottomTab";

/**
 * Persistent layout for all client (müvekkil) pages.
 * Keeps MeshGradientBackground, Header and ClientSidebar mounted across
 * route changes so navigation feels smooth (no flash / WebGL re-init).
 */
const ClientLayout = () => {
  const location = useLocation();

  return (
    <MeshGradientBackground className="min-h-screen">
      <div className="min-h-screen bg-transparent flex flex-col pt-16">
        <Header />
        <div className="flex min-h-screen w-full">
          <div className="hidden md:block"><ClientSidebar /></div>
          <div className="flex-1 flex flex-col w-full min-w-0">
            {/* key triggers a soft fade per route change */}
            <div key={location.pathname} className="flex-1 animate-fade-in pb-20 md:pb-0">
              <Outlet />
            </div>
          </div>
        </div>
        <Footer />
        <ClientMobileBottomTab />
      </div>
    </MeshGradientBackground>
  );
};

export default ClientLayout;
