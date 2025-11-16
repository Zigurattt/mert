import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { X, Cookie } from "lucide-react";
import { Button } from "@/components/ui/button";

const CookieConsent = () => {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem("cookieConsent");
    if (!consent) {
      // Show banner after a short delay for better UX
      setTimeout(() => setShowBanner(true), 1000);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem("cookieConsent", "accepted");
    setShowBanner(false);
  };

  const handleReject = () => {
    localStorage.setItem("cookieConsent", "rejected");
    setShowBanner(false);
  };

  if (!showBanner) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4 md:p-6 animate-in slide-in-from-bottom duration-500">
      <div className="container mx-auto max-w-6xl">
        <div className="bg-background/95 backdrop-blur-lg border border-border rounded-lg shadow-2xl p-6">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
            <div className="flex items-start gap-3 flex-1">
              <Cookie className="w-6 h-6 text-legal-gold flex-shrink-0 mt-1" />
              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-foreground">
                  Çerez Kullanımı
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Web sitemizde deneyiminizi iyileştirmek, içerikleri kişiselleştirmek ve trafiği analiz etmek için çerezler kullanıyoruz. 
                  Sitemizi kullanmaya devam ederek çerez kullanımını kabul etmiş olursunuz.{" "}
                  <Link 
                    to="/cerez-politikasi" 
                    className="text-legal-gold hover:underline font-medium"
                  >
                    Detaylı bilgi
                  </Link>
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
              <Button
                variant="outline"
                onClick={handleReject}
                className="w-full sm:w-auto border-border hover:bg-muted"
              >
                Reddet
              </Button>
              <Button
                onClick={handleAccept}
                className="w-full sm:w-auto bg-legal-gold hover:bg-legal-gold/90 text-black font-semibold"
              >
                Kabul Et
              </Button>
            </div>

            <button
              onClick={handleReject}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Kapat"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CookieConsent;
