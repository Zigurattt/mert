import Header from "@/components/Header";
import Footer from "@/components/Footer";

const TermsOfService = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-foreground mb-8">Kullanım Sözleşmesi</h1>
          
          <div className="prose prose-lg max-w-none text-muted-foreground space-y-6">
            <p className="text-sm text-muted-foreground mb-8">
              Son güncelleme: 1 Ocak 2024
            </p>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">1. Genel Hükümler</h2>
              <p>
                Bu kullanım sözleşmesi ("Sözleşme"), Avukatımdan platformunu ("Platform") kullanan 
                tüm kullanıcılar ("Kullanıcı") ile Avukatımdan şirketi ("Şirket") arasında akdedilmiştir. 
                Platform'u kullanarak bu sözleşmeyi kabul etmiş sayılırsınız.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">2. Platform Tanımı</h2>
              <p>
                Avukatımdan, avukatlar ile hukuki danışmanlık hizmeti arayan kişileri bir araya getiren 
                dijital bir platformdur. Platform, aracılık hizmeti sunmakta olup, doğrudan hukuki 
                danışmanlık hizmeti vermemektedir.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">3. Kullanıcı Yükümlülükleri</h2>
              <ul className="list-disc pl-6 space-y-2">
                <li>Kayıt sırasında doğru ve güncel bilgiler vermek</li>
                <li>Hesap güvenliğini sağlamak ve şifrenizi korumak</li>
                <li>Platform'u yasal amaçlar doğrultusunda kullanmak</li>
                <li>Diğer kullanıcılara saygılı davranmak</li>
                <li>Platform kurallarına uymak</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">4. Avukat Üyelik Şartları</h2>
              <p>
                Platform'a avukat olarak üye olmak isteyen kişilerin:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Türkiye Barolar Birliği'ne kayıtlı olması</li>
                <li>Aktif baro üyeliğinin bulunması</li>
                <li>Kimlik doğrulamasını tamamlaması</li>
                <li>Mesleki belgelerini sisteme yüklemesi gereklidir</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">5. Hizmet Bedelleri</h2>
              <p>
                Platform üzerinden sunulan hizmetlerin bedelleri ilgili sayfalarda belirtilmiştir. 
                Fiyatlar KDV dahildir ve önceden haber verilmeksizin değiştirilebilir. 
                Ödeme işlemleri güvenli ödeme sistemleri üzerinden gerçekleştirilir.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">6. Gizlilik ve Veri Koruma</h2>
              <p>
                Kullanıcı verilerinin korunması ve işlenmesi Gizlilik Politikamız kapsamında 
                düzenlenmiştir. KVKK ve diğer ilgili mevzuata uygun olarak kişisel verileriniz 
                işlenmektedir.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">7. Sorumluluk Sınırları</h2>
              <p>
                Şirket, Platform üzerinden sunulan hukuki danışmanlık hizmetlerinin kalitesi, 
                doğruluğu veya sonuçları konusunda sorumluluk kabul etmez. Avukat-müvekkil 
                ilişkisi doğrudan taraflar arasında kurulur.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">8. Fikri Mülkiyet</h2>
              <p>
                Platform'da yer alan tüm içerik, tasarım, yazılım ve diğer materyaller 
                Şirket'in fikri mülkiyetindedir. İzinsiz kullanımı yasaktır.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">9. Hesap İptali</h2>
              <p>
                Şirket, sözleşme ihlali durumunda kullanıcı hesaplarını askıya alabilir 
                veya iptal edebilir. Kullanıcılar da hesaplarını istediği zaman kapatabilir.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">10. Uyuşmazlık Çözümü</h2>
              <p>
                Bu sözleşmeden doğan uyuşmazlıklar öncelikle dostane yollarla çözülmeye 
                çalışılır. Çözülemediği takdirde İstanbul Mahkemeleri yetkilidir.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">11. Değişiklik Hakkı</h2>
              <p>
                Şirket, bu sözleşmeyi önceden bildirimde bulunarak değiştirme hakkını saklı tutar. 
                Değişiklikler Platform üzerinden duyurulur ve yürürlüğe girer.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">12. İletişim</h2>
              <p>
                Bu sözleşme ile ilgili sorularınız için:
              </p>
              <div className="bg-muted/50 p-4 rounded-lg">
                <p><strong>E-posta:</strong> legal@avukatimdan.com</p>
                <p><strong>Telefon:</strong> +90 (212) 123 45 67</p>
                <p><strong>Adres:</strong> Maslak Mahallesi, Büyükdere Cd. No:123, Sarıyer/İstanbul</p>
              </div>
            </section>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default TermsOfService;