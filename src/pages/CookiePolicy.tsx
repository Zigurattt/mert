import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Silk from "@/components/ui/silk";

const CookiePolicy = () => {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="fixed inset-0 w-full h-full -z-10">
        <Silk speed={2} scale={1.5} color="#1e293b" noiseIntensity={0.5} rotation={0} />
      </div>

      <div className="relative z-10 min-h-screen bg-transparent flex flex-col">
        <Header />

        <div className="container mx-auto px-4 pt-24 pb-12 flex-1">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl font-bold text-foreground mb-2">Çerez (Cookie) Politikası</h1>
            <p className="text-sm text-muted-foreground mb-8">Son güncelleme: 12 Nisan 2026 | 6698 sayılı KVKK ve 5809 sayılı Elektronik Haberleşme Kanunu uyarınca hazırlanmıştır.</p>

            <div className="prose prose-lg max-w-none text-muted-foreground space-y-8">
              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">1. Çerez Nedir?</h2>
                <p>
                  Çerezler (cookies), web sitelerini ziyaret ettiğinizde tarayıcınız aracılığıyla
                  cihazınıza (bilgisayar, akıllı telefon, tablet) kaydedilen küçük metin dosyalarıdır.
                  Çerezler, web sitesinin düzgün çalışmasını sağlamak, kullanıcı deneyimini iyileştirmek
                  ve site kullanımını analiz etmek amacıyla yaygın olarak kullanılmaktadır.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">2. Avukatımdan Platformunda Çerez Kullanımı</h2>
                <p>
                  Avukatımdan platformu, hizmetlerini sunabilmek ve güvenliğinizi sağlamak için çeşitli
                  çerezler kullanmaktadır. Aşağıda platformumuzda kullanılan çerez kategorileri ve her
                  birinin amacı detaylı olarak açıklanmaktadır.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">3. Zorunlu Çerezler (Kapatılamaz)</h2>
                <p>
                  Bu çerezler platformun temel işlevlerinin çalışması için zorunludur. Bu çerezler olmadan
                  oturum açma, güvenli ödeme yapma ve temel navigasyon işlemleri gerçekleştirilemez.
                  KVKK m.5/2-c ve m.5/2-f uyarınca açık rıza gerekmeksizin işlenir.
                </p>
                <div className="overflow-x-auto mt-4">
                  <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
                    <thead>
                      <tr className="bg-card/50">
                        <th className="text-left py-3 px-4 text-foreground border-b border-border">Çerez / Depolama</th>
                        <th className="text-left py-3 px-4 text-foreground border-b border-border">Sağlayıcı</th>
                        <th className="text-left py-3 px-4 text-foreground border-b border-border">Amaç</th>
                        <th className="text-left py-3 px-4 text-foreground border-b border-border">Süre</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-border">
                        <td className="py-2 px-4">sb-*-auth-token</td>
                        <td className="py-2 px-4">Supabase</td>
                        <td className="py-2 px-4">Oturum kimlik doğrulama ve JWT token yönetimi</td>
                        <td className="py-2 px-4">7 gün</td>
                      </tr>
                      <tr className="border-b border-border">
                        <td className="py-2 px-4">cookie-consent</td>
                        <td className="py-2 px-4">Avukatımdan</td>
                        <td className="py-2 px-4">Çerez onay durumunun kaydedilmesi</td>
                        <td className="py-2 px-4">12 ay</td>
                      </tr>
                      <tr className="border-b border-border">
                        <td className="py-2 px-4">cookie-preferences</td>
                        <td className="py-2 px-4">Avukatımdan</td>
                        <td className="py-2 px-4">Çerez tercihlerinin saklanması</td>
                        <td className="py-2 px-4">12 ay</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-4">KVKK onay verileri</td>
                        <td className="py-2 px-4">Avukatımdan</td>
                        <td className="py-2 px-4">KVKK aydınlatma ve açık rıza kayıtları</td>
                        <td className="py-2 px-4">Üyelik + 10 yıl</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">4. İşlevsel Çerezler</h2>
                <p>
                  Bu çerezler platformu daha kişisel ve kullanışlı hale getirmek için kullanılır. Dil
                  tercihinizi, tema ayarınızı ve diğer kişisel tercihlerinizi hatırlar. Kapatılması
                  halinde bu tercihler her ziyarette yeniden seçilmek zorunda kalınır.
                </p>
                <div className="overflow-x-auto mt-4">
                  <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
                    <thead>
                      <tr className="bg-card/50">
                        <th className="text-left py-3 px-4 text-foreground border-b border-border">Çerez / Depolama</th>
                        <th className="text-left py-3 px-4 text-foreground border-b border-border">Amaç</th>
                        <th className="text-left py-3 px-4 text-foreground border-b border-border">Süre</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-border">
                        <td className="py-2 px-4">theme</td>
                        <td className="py-2 px-4">Açık/koyu tema tercihi (next-themes)</td>
                        <td className="py-2 px-4">12 ay</td>
                      </tr>
                      <tr className="border-b border-border">
                        <td className="py-2 px-4">language</td>
                        <td className="py-2 px-4">Dil tercihi (Türkçe/İngilizce)</td>
                        <td className="py-2 px-4">12 ay</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-4">dashboard-tour-completed</td>
                        <td className="py-2 px-4">Tanıtım turunu tamamlama durumu</td>
                        <td className="py-2 px-4">Kalıcı</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">5. Analitik Çerezler</h2>
                <p>
                  Bu çerezler platformun nasıl kullanıldığını anlamamıza yardımcı olur. Hata takibi,
                  performans izleme ve kullanıcı deneyimi iyileştirme amaçlı kullanılır. Toplanan
                  veriler anonimleştirilir veya takma adla işlenir.
                </p>
                <div className="overflow-x-auto mt-4">
                  <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
                    <thead>
                      <tr className="bg-card/50">
                        <th className="text-left py-3 px-4 text-foreground border-b border-border">Çerez / Hizmet</th>
                        <th className="text-left py-3 px-4 text-foreground border-b border-border">Sağlayıcı</th>
                        <th className="text-left py-3 px-4 text-foreground border-b border-border">Amaç</th>
                        <th className="text-left py-3 px-4 text-foreground border-b border-border">Süre</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-border">
                        <td className="py-2 px-4">Sentry SDK</td>
                        <td className="py-2 px-4">Sentry (ABD)</td>
                        <td className="py-2 px-4">Uygulama hatalarının tespiti ve performans izleme</td>
                        <td className="py-2 px-4">Oturum süresi</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-4">Supabase Analytics</td>
                        <td className="py-2 px-4">Supabase (ABD)</td>
                        <td className="py-2 px-4">API kullanım istatistikleri</td>
                        <td className="py-2 px-4">90 gün</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">6. Pazarlama Çerezleri</h2>
                <p>
                  Bu çerezler, size daha kişiselleştirilmiş avukat önerileri ve hizmet tavsiyeleri sunmak
                  amacıyla kullanılır. Şu anda Platform üzerinde üçüncü taraf reklam ağları bulunmamaktadır.
                  Pazarlama çerezleri yalnızca platform içi öneri sistemi için kullanılır.
                </p>
                <div className="overflow-x-auto mt-4">
                  <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
                    <thead>
                      <tr className="bg-card/50">
                        <th className="text-left py-3 px-4 text-foreground border-b border-border">Depolama</th>
                        <th className="text-left py-3 px-4 text-foreground border-b border-border">Amaç</th>
                        <th className="text-left py-3 px-4 text-foreground border-b border-border">Süre</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="py-2 px-4">saved-lawyers</td>
                        <td className="py-2 px-4">Kaydedilen avukat listesi ve öneri geçmişi</td>
                        <td className="py-2 px-4">12 ay</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">7. Çerez Tercihlerinizi Yönetme</h2>

                <h3 className="text-xl font-semibold text-foreground mb-3">7.1. Platform Çerez Paneli</h3>
                <p>
                  Sayfanın sağ alt köşesinde görünen çerez bildirim paneli aracılığıyla tercihlerinizi
                  istediğiniz zaman yönetebilirsiniz. "Özelleştir" butonuna tıklayarak hangi çerez
                  kategorilerini kabul edeceğinizi seçebilirsiniz. Zorunlu çerezler dışındaki tüm
                  kategoriler isteğe bağlıdır.
                </p>

                <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">7.2. Tarayıcı Ayarları</h3>
                <p>Tarayıcınızın ayarlarından çerezleri kontrol edebilirsiniz:</p>
                <div className="bg-card/50 backdrop-blur-sm border border-border p-4 rounded-lg mt-3">
                  <ul className="space-y-1 text-sm">
                    <li><strong>Chrome:</strong> Ayarlar → Gizlilik ve güvenlik → Üçüncü taraf çerezleri</li>
                    <li><strong>Firefox:</strong> Ayarlar → Gizlilik ve Güvenlik → Çerezler ve Site Verileri</li>
                    <li><strong>Safari:</strong> Tercihler → Gizlilik → Web Sitesi Verilerini Yönet</li>
                    <li><strong>Edge:</strong> Ayarlar → Gizlilik, arama ve hizmetler → Çerezler</li>
                  </ul>
                </div>

                <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">7.3. Mobil Cihazlar</h3>
                <ul className="list-disc pl-6 space-y-2">
                  <li><strong>iOS:</strong> Ayarlar → Safari → Gizlilik ve Güvenlik → Tüm Çerezleri Engelle</li>
                  <li><strong>Android:</strong> Chrome → Ayarlar → Site Ayarları → Çerezler</li>
                </ul>

                <div className="bg-primary/10 border border-primary/20 p-4 rounded-lg mt-4">
                  <p className="text-sm">
                    <strong>⚠️ Önemli:</strong> Zorunlu çerezlerin engellenmesi durumunda oturum açma,
                    güvenli ödeme ve temel platform fonksiyonları çalışmayacaktır.
                  </p>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">8. LocalStorage ve SessionStorage Kullanımı</h2>
                <p>
                  Çerezlere ek olarak, Platform bazı verileri tarayıcınızın yerel depolama alanında
                  (localStorage/sessionStorage) saklar. Bu veriler sunucuya otomatik olarak gönderilmez
                  ve yalnızca tarayıcınızda kalır:
                </p>
                <ul className="list-disc pl-6 space-y-2 mt-3">
                  <li><strong>cookie-consent / cookie-preferences:</strong> Çerez onay ve tercih bilgileri</li>
                  <li><strong>theme:</strong> Tema tercihi</li>
                  <li><strong>language:</strong> Dil tercihi</li>
                  <li><strong>Supabase auth token:</strong> Oturum bilgileri (şifreli)</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">9. Üçüncü Taraf Hizmetler ve Veri Aktarımı</h2>
                <p>
                  Platformumuzda kullanılan bazı üçüncü taraf hizmetler, kendi çerez ve izleme
                  politikalarına sahiptir:
                </p>
                <ul className="list-disc pl-6 space-y-2 mt-3">
                  <li><strong>Supabase:</strong> Kimlik doğrulama ve veritabanı — <a href="https://supabase.com/privacy" className="text-primary hover:underline" target="_blank" rel="noopener">Gizlilik Politikası</a></li>
                  <li><strong>Sentry:</strong> Hata izleme — <a href="https://sentry.io/privacy/" className="text-primary hover:underline" target="_blank" rel="noopener">Gizlilik Politikası</a></li>
                  <li><strong>iyzico:</strong> Ödeme işlemleri — <a href="https://www.iyzico.com/gizlilik-politikasi" className="text-primary hover:underline" target="_blank" rel="noopener">Gizlilik Politikası</a></li>
                  <li><strong>Jitsi:</strong> Video görüşme — <a href="https://jitsi.org/privacy/" className="text-primary hover:underline" target="_blank" rel="noopener">Gizlilik Politikası</a></li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">10. Politika Güncellemeleri</h2>
                <p>
                  Bu Çerez Politikası, kullanılan teknolojilerdeki değişiklikler veya yasal düzenlemeler
                  nedeniyle güncellenebilir. Önemli değişiklikler Platform üzerinden ve e-posta ile
                  duyurulur. Güncel versiyona her zaman bu sayfadan ulaşabilirsiniz.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">11. İlgili Bağlantılar</h2>
                <ul className="list-disc pl-6 space-y-2">
                  <li><a href="/gizlilik-politikasi" className="text-primary hover:underline">Gizlilik Politikası ve KVKK Aydınlatma Metni</a></li>
                  <li><a href="/kullanim-sozlesmesi" className="text-primary hover:underline">Kullanım Sözleşmesi</a></li>
                  <li><a href="/mesafeli-satis-sozlesmesi" className="text-primary hover:underline">Mesafeli Satış Sözleşmesi</a></li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">12. İletişim</h2>
                <div className="bg-card/50 backdrop-blur-sm border border-border p-4 rounded-lg">
                  <p><strong>E-posta:</strong> kvkk@avukatimdan.com</p>
                  <p><strong>Telefon:</strong> +90 (212) 123 45 67</p>
                  <p><strong>Adres:</strong> Maslak Mahallesi, Büyükdere Cd. No:123, Sarıyer/İstanbul</p>
                </div>
              </section>
            </div>
          </div>
        </div>

        <Footer />
      </div>
    </div>
  );
};

export default CookiePolicy;
