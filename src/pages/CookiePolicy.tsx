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
            <p className="text-sm text-muted-foreground mb-8">Son güncelleme: 12 Nisan 2026 | 6698 sayılı KVKK, 5651 sayılı Kanun ve Kişisel Verileri Koruma Kurulu "Çerez Uygulamaları Hakkında Rehber" uyarınca hazırlanmıştır.</p>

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
                <h2 className="text-2xl font-semibold text-foreground mb-4">2. Hukuki Dayanak ve İlkeler</h2>
                <p>
                  Bu Çerez Politikası, 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK), 5809 sayılı
                  Elektronik Haberleşme Kanunu m.51 ve Kişisel Verileri Koruma Kurulu'nun "Çerez Uygulamaları
                  Hakkında Rehber" (2022, 2025 güncellemesi) hükümleri doğrultusunda hazırlanmıştır.
                </p>
                <p className="mt-2">
                  Çerezler, <strong>ölçülülük ilkesi</strong> gereğince yalnızca amacın gerektirdiği süre kadar saklanır.
                  "Süresiz onay" kabul edilmez; çerez tercihleri <strong>12 ayda bir</strong> yenilenir.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">3. Çerez Türleri ve Saklama Süreleri</h2>
                <p>
                  Aşağıdaki tabloda Avukatımdan platformunda kullanılan tüm çerezlerin adı, amacı,
                  tarafı ve saklama süresi KVKK Rehberi'ne uygun olarak detaylandırılmıştır.
                </p>

                <h3 className="text-xl font-semibold text-foreground mb-3 mt-6">3.1. Zorunlu Çerezler (Kapatılamaz)</h3>
                <p className="text-sm mb-2">
                  Platformun temel işlevleri için zorunludur. KVKK m.5/2-c (sözleşmenin ifası) ve m.5/2-f
                  (meşru menfaat) uyarınca açık rıza gerekmeksizin işlenir.
                </p>
                <div className="overflow-x-auto mt-4">
                  <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
                    <thead>
                      <tr className="bg-card/50">
                        <th className="text-left py-3 px-4 text-foreground border-b border-border">Çerez / Depolama Adı</th>
                        <th className="text-left py-3 px-4 text-foreground border-b border-border">Sağlayıcı</th>
                        <th className="text-left py-3 px-4 text-foreground border-b border-border">Taraf</th>
                        <th className="text-left py-3 px-4 text-foreground border-b border-border">Amaç</th>
                        <th className="text-left py-3 px-4 text-foreground border-b border-border">Saklama Süresi</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-border">
                        <td className="py-2 px-4 font-mono text-xs">sb-*-auth-token</td>
                        <td className="py-2 px-4">Supabase</td>
                        <td className="py-2 px-4">3. Taraf</td>
                        <td className="py-2 px-4">Oturum kimlik doğrulama ve JWT token yönetimi</td>
                        <td className="py-2 px-4">Oturum süresi (Session)</td>
                      </tr>
                      <tr className="border-b border-border">
                        <td className="py-2 px-4 font-mono text-xs">cookie-consent</td>
                        <td className="py-2 px-4">Avukatımdan</td>
                        <td className="py-2 px-4">1. Taraf</td>
                        <td className="py-2 px-4">Çerez onay durumu (kabul/red)</td>
                        <td className="py-2 px-4">12 ay</td>
                      </tr>
                      <tr className="border-b border-border">
                        <td className="py-2 px-4 font-mono text-xs">cookie-preferences</td>
                        <td className="py-2 px-4">Avukatımdan</td>
                        <td className="py-2 px-4">1. Taraf</td>
                        <td className="py-2 px-4">Çerez kategorisi tercihlerinin saklanması</td>
                        <td className="py-2 px-4">12 ay</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-4 font-mono text-xs">cookie-consent-timestamp</td>
                        <td className="py-2 px-4">Avukatımdan</td>
                        <td className="py-2 px-4">1. Taraf</td>
                        <td className="py-2 px-4">Onay tarihinin kaydı (12 aylık yenileme için)</td>
                        <td className="py-2 px-4">12 ay</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <h3 className="text-xl font-semibold text-foreground mb-3 mt-6">3.2. İşlevsel Çerezler</h3>
                <p className="text-sm mb-2">
                  Kişiselleştirme amaçlıdır. Kapatılması halinde tercihler her ziyarette yeniden seçilmelidir.
                  Açık rıza ile işlenir.
                </p>
                <div className="overflow-x-auto mt-4">
                  <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
                    <thead>
                      <tr className="bg-card/50">
                        <th className="text-left py-3 px-4 text-foreground border-b border-border">Çerez / Depolama Adı</th>
                        <th className="text-left py-3 px-4 text-foreground border-b border-border">Taraf</th>
                        <th className="text-left py-3 px-4 text-foreground border-b border-border">Amaç</th>
                        <th className="text-left py-3 px-4 text-foreground border-b border-border">Saklama Süresi</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-border">
                        <td className="py-2 px-4 font-mono text-xs">theme</td>
                        <td className="py-2 px-4">1. Taraf</td>
                        <td className="py-2 px-4">Açık/koyu tema tercihi (next-themes)</td>
                        <td className="py-2 px-4">12 ay</td>
                      </tr>
                      <tr className="border-b border-border">
                        <td className="py-2 px-4 font-mono text-xs">language</td>
                        <td className="py-2 px-4">1. Taraf</td>
                        <td className="py-2 px-4">Dil tercihi (Türkçe/İngilizce)</td>
                        <td className="py-2 px-4">12 ay</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-4 font-mono text-xs">dashboard-tour-completed</td>
                        <td className="py-2 px-4">1. Taraf</td>
                        <td className="py-2 px-4">Tanıtım turunu tamamlama durumu</td>
                        <td className="py-2 px-4">12 ay</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <h3 className="text-xl font-semibold text-foreground mb-3 mt-6">3.3. Analitik Çerezler</h3>
                <p className="text-sm mb-2">
                  Hata takibi ve performans izleme amaçlıdır. Toplanan veriler anonimleştirilir.
                  Açık rıza ile işlenir. KVKK Rehberi'ne göre en fazla 13 ay saklanır.
                </p>
                <div className="overflow-x-auto mt-4">
                  <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
                    <thead>
                      <tr className="bg-card/50">
                        <th className="text-left py-3 px-4 text-foreground border-b border-border">Çerez / Hizmet</th>
                        <th className="text-left py-3 px-4 text-foreground border-b border-border">Sağlayıcı</th>
                        <th className="text-left py-3 px-4 text-foreground border-b border-border">Taraf</th>
                        <th className="text-left py-3 px-4 text-foreground border-b border-border">Amaç</th>
                        <th className="text-left py-3 px-4 text-foreground border-b border-border">Saklama Süresi</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-border">
                        <td className="py-2 px-4 font-mono text-xs">Sentry SDK</td>
                        <td className="py-2 px-4">Sentry (ABD)</td>
                        <td className="py-2 px-4">3. Taraf</td>
                        <td className="py-2 px-4">Uygulama hatalarının tespiti ve performans izleme</td>
                        <td className="py-2 px-4">Oturum süresi</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-4 font-mono text-xs">Supabase Analytics</td>
                        <td className="py-2 px-4">Supabase (ABD)</td>
                        <td className="py-2 px-4">3. Taraf</td>
                        <td className="py-2 px-4">API kullanım istatistikleri</td>
                        <td className="py-2 px-4">13 ay</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <h3 className="text-xl font-semibold text-foreground mb-3 mt-6">3.4. Pazarlama Çerezleri</h3>
                <p className="text-sm mb-2">
                  Platform içi öneri sistemi için kullanılır. Üçüncü taraf reklam ağları bulunmamaktadır.
                  Açık rıza ile işlenir. KVKK Rehberi'ne göre en fazla 12 ay saklanır.
                </p>
                <div className="overflow-x-auto mt-4">
                  <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
                    <thead>
                      <tr className="bg-card/50">
                        <th className="text-left py-3 px-4 text-foreground border-b border-border">Depolama Adı</th>
                        <th className="text-left py-3 px-4 text-foreground border-b border-border">Taraf</th>
                        <th className="text-left py-3 px-4 text-foreground border-b border-border">Amaç</th>
                        <th className="text-left py-3 px-4 text-foreground border-b border-border">Saklama Süresi</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="py-2 px-4 font-mono text-xs">saved-lawyers</td>
                        <td className="py-2 px-4">1. Taraf</td>
                        <td className="py-2 px-4">Kaydedilen avukat listesi ve öneri geçmişi</td>
                        <td className="py-2 px-4">12 ay</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">4. Saklama Süreleri Özet Tablosu (KVKK Rehberi Uyumlu)</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
                    <thead>
                      <tr className="bg-card/50">
                        <th className="text-left py-3 px-4 text-foreground border-b border-border">Çerez Türü</th>
                        <th className="text-left py-3 px-4 text-foreground border-b border-border">Saklama Süresi</th>
                        <th className="text-left py-3 px-4 text-foreground border-b border-border">Yasal Dayanak</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-border">
                        <td className="py-2 px-4">Zorunlu Çerezler</td>
                        <td className="py-2 px-4">Oturum (Session) sonuna kadar</td>
                        <td className="py-2 px-4">KVKK m.5/2-c, m.5/2-f</td>
                      </tr>
                      <tr className="border-b border-border">
                        <td className="py-2 px-4">İşlevsel Çerezler</td>
                        <td className="py-2 px-4">12 ay</td>
                        <td className="py-2 px-4">Açık rıza (KVKK m.5/1)</td>
                      </tr>
                      <tr className="border-b border-border">
                        <td className="py-2 px-4">Analitik Çerezler</td>
                        <td className="py-2 px-4">13 ay</td>
                        <td className="py-2 px-4">Açık rıza (KVKK m.5/1)</td>
                      </tr>
                      <tr className="border-b border-border">
                        <td className="py-2 px-4">Pazarlama Çerezleri</td>
                        <td className="py-2 px-4">Maksimum 12 ay</td>
                        <td className="py-2 px-4">Açık rıza (KVKK m.5/1)</td>
                      </tr>
                      <tr className="border-b border-border">
                        <td className="py-2 px-4">Çerez onay tercihi</td>
                        <td className="py-2 px-4">12 ay (sonra yeniden sorulur)</td>
                        <td className="py-2 px-4">KVKK Rehber — Ölçülülük ilkesi</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-4">Trafik/Sunucu logları</td>
                        <td className="py-2 px-4">2 yıl</td>
                        <td className="py-2 px-4">5651 sayılı Kanun</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">5. Onay Mekanizması ve İspat Yükümlülüğü</h2>
                <p>
                  KVKK Rehberi'ne göre, çerez onayınız aşağıdaki bilgilerle birlikte kayıt altına alınır:
                </p>
                <ul className="list-disc pl-6 space-y-2 mt-3">
                  <li><strong>Onay tarihi ve saati</strong></li>
                  <li><strong>Kabul/red edilen çerez kategorileri</strong></li>
                  <li><strong>Kullanıcı tarayıcı bilgisi (User-Agent)</strong></li>
                  <li><strong>Oturum açık ise kullanıcı kimliği</strong></li>
                </ul>
                <p className="mt-3">
                  Bu kayıtlar, olası bir KVKK denetiminde ispat yükümlülüğünü karşılamak amacıyla
                  sunucu tarafında <strong>en az 2 yıl</strong> süreyle saklanır (5651 sayılı Kanun gereği).
                </p>

                <div className="bg-primary/10 border border-primary/20 p-4 rounded-lg mt-4">
                  <p className="text-sm">
                    <strong>⚠️ Önemli:</strong> "Süresiz onay" uygulanmaz. Çerez tercihleriniz 12 ay sonra
                    otomatik olarak sıfırlanır ve yeniden onayınız istenir. Site'yi 12 ay boyunca ziyaret
                    etmemeniz halinde çerezleriniz otomatik olarak silinmiş kabul edilir.
                  </p>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">6. "Kabul Et" ve "Reddet" Eşitliği</h2>
                <p>
                  KVKK Kurulu'nun "Karanlık Tasarım (Dark Pattern)" ilkelerine uygun olarak, Avukatımdan
                  platformundaki çerez bildirim panelinde:
                </p>
                <ul className="list-disc pl-6 space-y-2 mt-3">
                  <li>"Tümünü Kabul Et" ve "Tümünü Reddet" butonları <strong>eşit görünürlükte</strong> sunulmaktadır.</li>
                  <li>Reddetme seçeneği gizlenmez, küçültülmez veya zorlaştırılmaz.</li>
                  <li>Kullanıcılar istedikleri zaman tercihlerini "Özelleştir" ile kategori bazında değiştirebilir.</li>
                  <li>Zorunlu çerezler dışındaki tüm kategoriler varsayılan olarak açıktır ancak reddetme hakkı saklıdır.</li>
                </ul>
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
                  <li><strong>cookie-consent / cookie-preferences / cookie-consent-timestamp:</strong> Çerez onay, tercih ve tarih bilgileri (12 ay)</li>
                  <li><strong>theme:</strong> Tema tercihi (12 ay)</li>
                  <li><strong>language:</strong> Dil tercihi (12 ay)</li>
                  <li><strong>Supabase auth token:</strong> Oturum bilgileri — şifreli (Oturum süresi)</li>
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
