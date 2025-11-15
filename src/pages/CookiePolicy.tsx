import Header from "@/components/Header";
import Footer from "@/components/Footer";

const CookiePolicy = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-foreground mb-8">Çerez Politikası</h1>
          
          <div className="prose prose-lg max-w-none text-muted-foreground space-y-6">
            <p className="text-sm text-muted-foreground mb-8">
              Son güncelleme: 1 Ocak 2025
            </p>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">1. Çerez Nedir?</h2>
              <p>
                Çerezler, web sitelerini ziyaret ettiğinizde bilgisayarınıza veya mobil cihazınıza 
                (akıllı telefon, tablet vb.) kaydedilen küçük metin dosyalarıdır. Çerezler, web sitesinin 
                işlevselliğini artırmak, kullanıcı deneyimini iyileştirmek ve siteyi ziyaret edenlerin 
                davranışlarını analiz etmek için yaygın olarak kullanılmaktadır.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">2. Çerez Kullanım Amacımız</h2>
              <p>
                Avukatımdan olarak, platformumuzda aşağıdaki amaçlarla çerez kullanmaktayız:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Platform işlevselliğini sağlamak ve geliştirmek</li>
                <li>Kullanıcı tercihlerini hatırlamak (dil, tema vb.)</li>
                <li>Oturum güvenliğini sağlamak ve kimlik doğrulama yapmak</li>
                <li>Platform kullanım istatistiklerini toplamak</li>
                <li>Kullanıcı deneyimini kişiselleştirmek</li>
                <li>Hizmet kalitesini artırmak</li>
                <li>Teknik sorunları tespit etmek ve çözmek</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">3. Kullandığımız Çerez Türleri</h2>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">3.1. Zorunlu Çerezler</h3>
              <p>
                Bu çerezler, platformun temel işlevlerinin çalışması için gereklidir ve kapatılamaz. 
                Genellikle gizlilik tercihleri, oturum açma veya form doldurma gibi işlemlerinize yanıt 
                olarak ayarlanır.
              </p>
              
              <div className="bg-muted/50 p-4 rounded-lg mt-4">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-2">Çerez Adı</th>
                      <th className="text-left py-2">Amaç</th>
                      <th className="text-left py-2">Süre</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-border">
                      <td className="py-2">auth_token</td>
                      <td className="py-2">Oturum kimlik doğrulaması</td>
                      <td className="py-2">7 gün</td>
                    </tr>
                    <tr className="border-b border-border">
                      <td className="py-2">session_id</td>
                      <td className="py-2">Oturum yönetimi</td>
                      <td className="py-2">Oturum süresi</td>
                    </tr>
                    <tr className="border-b border-border">
                      <td className="py-2">csrf_token</td>
                      <td className="py-2">Güvenlik (CSRF koruması)</td>
                      <td className="py-2">Oturum süresi</td>
                    </tr>
                    <tr>
                      <td className="py-2">cookie_consent</td>
                      <td className="py-2">Çerez tercih kaydı</td>
                      <td className="py-2">12 ay</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-6">3.2. İşlevsel Çerezler</h3>
              <p>
                Bu çerezler, gelişmiş işlevsellik ve kişiselleştirme sağlar. Dil tercihi, tema seçimi 
                gibi ayarlarınızı hatırlamak için kullanılır.
              </p>
              
              <div className="bg-muted/50 p-4 rounded-lg mt-4">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-2">Çerez Adı</th>
                      <th className="text-left py-2">Amaç</th>
                      <th className="text-left py-2">Süre</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-border">
                      <td className="py-2">theme_preference</td>
                      <td className="py-2">Tema tercihi (açık/koyu)</td>
                      <td className="py-2">12 ay</td>
                    </tr>
                    <tr className="border-b border-border">
                      <td className="py-2">language_pref</td>
                      <td className="py-2">Dil tercihi</td>
                      <td className="py-2">12 ay</td>
                    </tr>
                    <tr>
                      <td className="py-2">user_settings</td>
                      <td className="py-2">Kullanıcı ayarları</td>
                      <td className="py-2">12 ay</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-6">3.3. Analitik/Performans Çerezleri</h3>
              <p>
                Bu çerezler, platformun nasıl kullanıldığını anlamamıza yardımcı olur. Ziyaretçi sayısı, 
                en çok ziyaret edilen sayfalar ve hata mesajları gibi bilgileri toplar. Tüm veriler 
                anonimleştirilmiştir.
              </p>
              
              <div className="bg-muted/50 p-4 rounded-lg mt-4">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-2">Çerez Adı</th>
                      <th className="text-left py-2">Amaç</th>
                      <th className="text-left py-2">Süre</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-border">
                      <td className="py-2">_ga</td>
                      <td className="py-2">Google Analytics - Kullanıcı ayırımı</td>
                      <td className="py-2">2 yıl</td>
                    </tr>
                    <tr className="border-b border-border">
                      <td className="py-2">_gid</td>
                      <td className="py-2">Google Analytics - Kullanıcı ayırımı</td>
                      <td className="py-2">24 saat</td>
                    </tr>
                    <tr>
                      <td className="py-2">_gat</td>
                      <td className="py-2">Google Analytics - İstek oranı sınırlama</td>
                      <td className="py-2">1 dakika</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-6">3.4. Hedefleme/Reklam Çerezleri</h3>
              <p>
                Bu çerezler, size ve ilgi alanlarınıza daha uygun reklamlar göstermek için kullanılabilir. 
                Ayrıca bir reklamın kaç kez gösterildiğini sınırlamak ve reklam kampanyalarının etkinliğini 
                ölçmek için de kullanılır.
              </p>
              
              <div className="bg-muted/50 p-4 rounded-lg mt-4">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-2">Çerez Adı</th>
                      <th className="text-left py-2">Amaç</th>
                      <th className="text-left py-2">Süre</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-border">
                      <td className="py-2">fbp</td>
                      <td className="py-2">Facebook Pixel - Reklam hedefleme</td>
                      <td className="py-2">3 ay</td>
                    </tr>
                    <tr>
                      <td className="py-2">_fbq</td>
                      <td className="py-2">Facebook - Dönüşüm takibi</td>
                      <td className="py-2">Oturum süresi</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">4. Üçüncü Taraf Çerezleri</h2>
              <p>
                Platformumuzda aşağıdaki üçüncü taraf hizmet sağlayıcılarının çerezleri kullanılabilir:
              </p>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">4.1. Google Analytics</h3>
              <p>
                Platform kullanımını analiz etmek için Google Analytics kullanıyoruz. Google Analytics, 
                platform ziyaretçilerinin sayısı, hangi sayfaları ziyaret ettikleri ve ne kadar süre 
                kaldıkları gibi bilgileri toplar.
              </p>
              <p className="mt-2">
                Daha fazla bilgi: <a href="https://policies.google.com/privacy" className="text-primary hover:underline">Google Gizlilik Politikası</a>
              </p>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">4.2. Ödeme Sağlayıcıları</h3>
              <p>
                Ödeme işlemlerinin güvenli bir şekilde gerçekleştirilmesi için güvenilir üçüncü taraf 
                ödeme sağlayıcıları kullanıyoruz. Bu sağlayıcılar işlem güvenliği için çerezler kullanabilir.
              </p>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">4.3. Sosyal Medya Eklentileri</h3>
              <p>
                Platformumuzda Facebook, Twitter, LinkedIn gibi sosyal medya eklentileri bulunmaktadır. 
                Bu eklentiler, ilgili sosyal medya platformlarının çerezlerini kullanabilir.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">5. Çerez Yönetimi</h2>
              
              <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">5.1. Çerez Tercih Merkezi</h3>
              <p>
                Platformumuzda yer alan Çerez Tercih Merkezi'nden çerez tercihlerinizi yönetebilirsiniz:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Ayarlar → Gizlilik → Çerez Tercihleri</li>
                <li>Zorunlu çerezler dışındaki tüm çerezleri reddedebilirsiniz</li>
                <li>İstediğiniz zaman tercihlerinizi değiştirebilirsiniz</li>
              </ul>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">5.2. Tarayıcı Ayarları</h3>
              <p>
                Çoğu web tarayıcısı, çerezleri kontrol etmenize olanak tanır. Tarayıcı ayarlarınızdan:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Tüm çerezleri engelleyebilirsiniz</li>
                <li>Sadece üçüncü taraf çerezleri engelleyebilirsiniz</li>
                <li>Mevcut çerezleri silebilirsiniz</li>
                <li>Tarayıcıyı kapattığınızda çerezlerin otomatik silinmesini sağlayabilirsiniz</li>
              </ul>

              <div className="bg-muted/50 p-4 rounded-lg mt-4">
                <p className="font-semibold mb-2">Popüler Tarayıcılarda Çerez Yönetimi:</p>
                <ul className="space-y-1 text-sm">
                  <li><strong>Google Chrome:</strong> Ayarlar → Gizlilik ve güvenlik → Çerezler</li>
                  <li><strong>Mozilla Firefox:</strong> Ayarlar → Gizlilik ve Güvenlik → Çerezler ve Site Verileri</li>
                  <li><strong>Safari:</strong> Tercihler → Gizlilik → Çerezleri Yönet</li>
                  <li><strong>Microsoft Edge:</strong> Ayarlar → Gizlilik, arama ve hizmetler → Çerezler</li>
                </ul>
              </div>

              <p className="mt-4 text-sm bg-yellow-500/10 border border-yellow-500/20 p-4 rounded-lg">
                <strong>Önemli Not:</strong> Çerezleri tamamen engellemek veya silmek, platformun 
                bazı özelliklerinin çalışmamasına neden olabilir. Özellikle zorunlu çerezlerin 
                engellenmesi durumunda oturum açma ve güvenlik özellikleri işlevini yitirebilir.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">6. Mobil Cihazlarda Çerez Yönetimi</h2>
              <p>
                Mobil cihazlarda çerezleri yönetmek için cihazınızın ayarlar menüsünü kullanabilirsiniz:
              </p>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">iOS Cihazlar:</h3>
              <ul className="list-disc pl-6 space-y-2">
                <li>Ayarlar → Safari → Gizlilik ve Güvenlik</li>
                <li>"Siteler Arası İzlemeyi Engelle" seçeneğini açın</li>
                <li>"Tüm Çerezleri Engelle" seçeneğini işaretleyin</li>
              </ul>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">Android Cihazlar:</h3>
              <ul className="list-disc pl-6 space-y-2">
                <li>Chrome → Ayarlar → Site Ayarları → Çerezler</li>
                <li>Çerez tercihlerinizi buradan yönetebilirsiniz</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">7. Do Not Track (DNT)</h2>
              <p>
                Bazı web tarayıcıları "Do Not Track" (İzleme) özelliğine sahiptir. Ancak, şu anda 
                sektör genelinde DNT sinyallerinin nasıl yorumlanacağına dair standart bir uygulama 
                bulunmamaktadır. Platformumuz, DNT sinyallerini otomatik olarak tanıyıp yanıt vermese de, 
                Çerez Tercih Merkezi'nden izleme çerezlerini devre dışı bırakabilirsiniz.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">8. Çerez Politikası Güncellemeleri</h2>
              <p>
                Bu Çerez Politikası, kullandığımız çerezlerdeki değişiklikler veya yasal düzenlemeler 
                nedeniyle zaman zaman güncellenebilir. Önemli değişiklikler platform üzerinden ve 
                e-posta yoluyla duyurulacaktır. Bu politikayı düzenli olarak gözden geçirmenizi öneririz.
              </p>
              <p className="mt-2">
                <strong>Son Güncelleme Tarihi:</strong> 1 Ocak 2025
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">9. İletişim</h2>
              <p>
                Çerez politikamız hakkında sorularınız veya geri bildirimleriniz için:
              </p>
              <div className="bg-muted/50 p-4 rounded-lg mt-4">
                <p><strong>E-posta:</strong> cerez@avukatimdan.com</p>
                <p><strong>Telefon:</strong> +90 (212) 123 45 67</p>
                <p><strong>Adres:</strong> Maslak Mahallesi, Büyükdere Cd. No:123, Sarıyer/İstanbul</p>
                <p><strong>KVKK Başvuru:</strong> kvkk@avukatimdan.com</p>
              </div>
            </section>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default CookiePolicy;