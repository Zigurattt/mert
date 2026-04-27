import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * Route değişiminde sayfayı en üste kaydırır.
 * Hash (#anchor) varsa o öğeye scroll yapılır, aksi halde en üste gider.
 * BrowserRouter içine yerleştirilmelidir.
 */
const ScrollToTop = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      // Hash'li navigasyonda Index.tsx zaten kendi scroll mantığını çalıştırıyor.
      return;
    }
    // requestAnimationFrame ile DOM güncellemesini bekle, sonra en üste kaydır.
    const id = window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      // Bazı iç scroll container'lar için body/html garantisi
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    });
    return () => window.cancelAnimationFrame(id);
  }, [pathname, hash]);

  return null;
};

export default ScrollToTop;
