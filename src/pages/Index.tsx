import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Silk from "@/components/ui/silk";
import TechnologySection from "@/components/TechnologySection";
import { FAQ } from "@/components/ui/faq-tabs";
import AboutSection from "@/components/AboutSection";
import Home from "./Home";

const Index = () => {
  const location = useLocation();
  
  useEffect(() => {
    // Handle hash navigation when component mounts
    if (location.hash) {
      const elementId = location.hash.substring(1);
      const element = document.getElementById(elementId);
      if (element) {
        // Delay scrolling to ensure all components are rendered
        setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    }
  }, [location.hash]);

  const faqCategories = {
    "platform": "Platform",
    "lawyers": "Avukatlar",
    "payment": "Ödeme",
    "legal": "Hukuki Süreç"
  };

  const faqData = {
    "platform": [
      {
        question: "Avukatımdan platformu nasıl çalışır?",
        answer: "Avukatımdan, müvekkiller ile baro sicilli avukatları güvenli bir şekilde buluşturan dijital bir platformdur. Şehir, uzmanlık alanı ve deneyim gibi kriterlere göre avukat arayabilir, güvenli ödeme sistemi ile hizmet alabilirsiniz."
      },
      {
        question: "Platformda kayıtlı avukatların güvenilirliği nasıl sağlanıyor?",
        answer: "Tüm avukatlarımız baro sicilli ve doğrulanmış profesyonellerdir. Kimlik ve mesleki belgeler titizlikle kontrol edilir. Ayrıca müvekkil değerlendirmeleri ve platform içi güvenli iletişim sistemi ile şeffaflık sağlanır."
      },
      {
        question: "Platform ücretsiz mi kullanılıyor?",
        answer: "Platform kullanımı ücretsizdir. Sadece avukat hizmetini aldığınızda, tamamlanan işlem üzerinden %15 standart hizmet bedeli alınır. Gizli ücret bulunmamaktadır."
      },
      {
        question: "Avukat arama kriterleri nelerdir?",
        answer: "Şehir, uzmanlık alanı, deneyim yılı, müvekkil değerlendirmeleri ve uygunluk durumu gibi objektif kriterlere göre arama yapabilirsiniz. Reklam veya yanıltıcı sıralama bulunmaz."
      }
    ],
    "lawyers": [
      {
        question: "Avukatımdan'a nasıl avukat olarak katılabilirim?",
        answer: "Baro sicilli avukatlar, kimlik ve mesleki belgelerini yükleyerek başvuru yapabilir. Belgeler doğrulandıktan sonra profil oluşturarak hizmet vermeye başlayabilirsiniz."
      },
      {
        question: "Avukat olarak nasıl fiyat belirleyebilirim?",
        answer: "Hizmet bedellerinizi serbest piyasa koşullarında kendiniz belirlersiniz. Bu rekabeti artırır ve müvekkillere en uygun fiyat-kalite dengesini bulma imkanı tanır."
      },
      {
        question: "Müvekkillerle iletişim nasıl sağlanır?",
        answer: "Tüm iletişim platform içinde güvenli mesajlaşma sistemi ile gerçekleşir. Görüşme tutanakları kaydedilebilir ve fatura-makbuz sistemi platform üzerinden yönetilir."
      },
      {
        question: "Avukat olarak hangi destek hizmetlerinden yararlanabilirim?",
        answer: "Dijital dava takibi, otomatik fatura sistemi, müvekkil yönetimi, randevu sistemi ve 7/24 teknik destek hizmetlerinden yararlanabilirsiniz."
      }
    ],
    "payment": [
      {
        question: "Güvenli ödeme sistemi (Escrow) nasıl çalışır?",
        answer: "Hizmet bedeli, iş tamamlanana kadar platformun güvenli hesabında tutulur. Hizmet onayınızla birlikte avukata aktarılır. Bu sistem hem müvekkil hem de avukat için güvence sağlar."
      },
      {
        question: "Hangi ödeme yöntemlerini kullanabilirim?",
        answer: "Kredi kartı, banka kartı, havale/EFT ve dijital cüzdan seçenekleri mevcuttur. Tüm ödemeler 256-bit SSL şifreleme ile korunur."
      },
      {
        question: "Ödeme iade politikası nedir?",
        answer: "Hizmet alınmadan önce ödemenizi iade edebilirsiniz. Hizmet başladıktan sonra iade koşulları, hizmet türü ve ilerleme durumuna göre değerlendirilir."
      },
      {
        question: "Fatura ve makbuz nasıl alınır?",
        answer: "Tüm işlemler için otomatik olarak e-fatura ve e-makbuz düzenlenir. Belgelerinizi hesabınızdan kolayca indirebilirsiniz."
      }
    ],
    "legal": [
      {
        question: "Hukuki sorunumda hangi avukat türüne ihtiyacım var?",
        answer: "Sorunuzun türüne göre (boşanma, ceza, iş hukuku, gayrimenkul vb.) ilgili uzmanlık alanındaki avukatları filtreleyebilirsiniz. Tercihi ve seçimi tamamen siz yaparsınız; platform yönlendirme yapmaz."
      },
      {
        question: "Online danışmanlık güvenli mi?",
        answer: "Evet, tüm online görüşmeler end-to-end şifreleme ile korunur. Görüşme kayıtları güvenli sunucularda saklanır ve sadece taraflar erişebilir."
      },
      {
        question: "Acil hukuki durumlar için hizmet var mı?",
        answer: "7/24 acil hukuki destek hizmeti mevcuttur. Acil durumlar için özel müdahale protokolü ve anında avukat bağlantısı sağlanır."
      },
      {
        question: "Dava süreci nasıl takip edilir?",
        answer: "Dijital dava takibi sistemi ile davanızın her aşamasını real-time olarak takip edebilirsiniz. Otomatik bildirimler ve durum güncellemeleri alırsınız."
      }
    ]
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Silk Background */}
      <div className="fixed inset-0 w-full h-full -z-10">
        <Silk
          speed={2}
          scale={1.5}
          color="#1e293b"
          noiseIntensity={0.5}
          rotation={0}
        />
      </div>
      
      {/* Content */}
      <div className="relative z-10 min-h-screen bg-transparent flex flex-col">
        <Header />
        <Home />
        <div id="faq">
          <FAQ 
            title="Sıkça Sorulan Sorular"
            subtitle="Merak Ettikleriniz"
            categories={faqCategories}
            faqData={faqData}
            className="bg-transparent"
          />
        </div>
        <section className="relative">
          <AboutSection />
        </section>
        <TechnologySection />
        <Footer />
      </div>
    </div>
  );
};

export default Index;
