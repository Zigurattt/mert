import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Silk from "@/components/ui/silk";

const PrivacyPolicy = () => {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="fixed inset-0 w-full h-full -z-10">
        <Silk speed={2} scale={1.5} color="#1e293b" noiseIntensity={0.5} rotation={0} />
      </div>

      <div className="relative z-10 min-h-screen bg-transparent flex flex-col">
        <Header />

        <div className="container mx-auto px-4 pt-24 pb-12 flex-1">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl font-bold text-foreground mb-2">Gizlilik Politikası ve KVKK Aydınlatma Metni</h1>
            <p className="text-sm text-muted-foreground mb-8">Son güncelleme: 12 Nisan 2026 | 6698 sayılı KVKK ve Kişisel Verileri Koruma Kurulu "Çerez Uygulamaları Hakkında Rehber" uyarınca hazırlanmıştır.</p>

            <div className="prose prose-lg max-w-none text-muted-foreground space-y-8">
              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">1. Veri Sorumlusu</h2>
                <p>
                  6698 sayılı Kişisel Verilerin Korunması Kanunu ("KVKK") uyarınca, kişisel verileriniz
                  aşağıda bilgileri verilen veri sorumlusu tarafından işlenmektedir:
                </p>
                <div className="bg-card/50 backdrop-blur-sm border border-border p-4 rounded-lg mt-3">
                  <p><strong>Şirket Adı:</strong> Avukatımdan Teknoloji A.Ş.</p>
                  <p><strong>Adres:</strong> Maslak Mahallesi, Büyükdere Cd. No:123, Sarıyer/İstanbul</p>
                  <p><strong>E-posta:</strong> kvkk@avukatimdan.com</p>
                  <p><strong>Telefon:</strong> +90 (212) 123 45 67</p>
                  <p><strong>KEP:</strong> avukatimdan@hs03.kep.tr</p>
                  <p><strong>Mersis No:</strong> 0123456789000001</p>
                  <p><strong>VERBİS Sicil No:</strong> Başvuru sürecindedir</p>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">2. İşlenen Kişisel Veriler</h2>

                <h3 className="text-xl font-semibold text-foreground mb-3">2.1. Kimlik Bilgileri</h3>
                <p>Ad, soyad, T.C. kimlik numarası (avukatlar için), doğum tarihi, profil fotoğrafı.</p>

                <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">2.2. İletişim Bilgileri</h3>
                <p>E-posta adresi, telefon numarası, adres bilgileri.</p>

                <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">2.3. Mesleki Bilgiler (Avukatlar)</h3>
                <p>Baro sicil numarası, baro kaydı, uzmanlık alanları, diploma, sertifikalar, mesleki deneyim bilgileri.</p>

                <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">2.4. Finansal Bilgiler</h3>
                <p>Ödeme bilgileri (kart bilgileri iyzico güvenli ödeme altyapısında saklanır, Platform'da tutulmaz), fatura bilgileri, IBAN.</p>

                <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">2.5. Hukuki İşlem Verileri</h3>
                <p>Dava ve talep bilgileri, paylaşılan belgeler, randevu kayıtları, mesajlaşma içerikleri, video görüşme kayıtları (onay dahilinde).</p>

                <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">2.6. Teknik Veriler</h3>
                <p>IP adresi, tarayıcı türü ve sürümü, cihaz bilgileri, işletim sistemi, oturum bilgileri, çerez verileri, log kayıtları.</p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">3. Kişisel Verilerin İşlenme Amaçları ve Hukuki Dayanakları</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
                    <thead>
                      <tr className="bg-card/50">
                        <th className="text-left py-3 px-4 text-foreground border-b border-border">Amaç</th>
                        <th className="text-left py-3 px-4 text-foreground border-b border-border">Hukuki Dayanak (KVKK m.5)</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-border"><td className="py-2 px-4">Üyelik oluşturma ve yönetimi</td><td className="py-2 px-4">Sözleşmenin ifası</td></tr>
                      <tr className="border-b border-border"><td className="py-2 px-4">Avukat-müvekkil eşleştirmesi</td><td className="py-2 px-4">Sözleşmenin ifası</td></tr>
                      <tr className="border-b border-border"><td className="py-2 px-4">Randevu ve görüşme koordinasyonu</td><td className="py-2 px-4">Sözleşmenin ifası</td></tr>
                      <tr className="border-b border-border"><td className="py-2 px-4">Ödeme işlemleri ve faturalama</td><td className="py-2 px-4">Kanuni yükümlülük</td></tr>
                      <tr className="border-b border-border"><td className="py-2 px-4">Avukat kimlik doğrulaması</td><td className="py-2 px-4">Meşru menfaat</td></tr>
                      <tr className="border-b border-border"><td className="py-2 px-4">Platform güvenliği (2FA, log kaydı)</td><td className="py-2 px-4">Meşru menfaat</td></tr>
                      <tr className="border-b border-border"><td className="py-2 px-4">Hata izleme ve performans (Sentry)</td><td className="py-2 px-4">Açık rıza</td></tr>
                      <tr className="border-b border-border"><td className="py-2 px-4">Çerez kullanımı (işlevsel, analitik, pazarlama)</td><td className="py-2 px-4">Açık rıza</td></tr>
                      <tr className="border-b border-border"><td className="py-2 px-4">Bilgilendirme ve pazarlama</td><td className="py-2 px-4">Açık rıza</td></tr>
                      <tr><td className="py-2 px-4">Yasal yükümlülüklerin yerine getirilmesi</td><td className="py-2 px-4">Kanuni yükümlülük</td></tr>
                    </tbody>
                  </table>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">4. Kişisel Verilerin Aktarılması</h2>
                <h3 className="text-xl font-semibold text-foreground mb-3">4.1. Yurt İçi Aktarımlar</h3>
                <ul className="list-disc pl-6 space-y-2">
                  <li><strong>iyzico:</strong> Ödeme işlemleri için (BDDK lisanslı ödeme kuruluşu)</li>
                  <li><strong>Hukuki danışmanlar ve denetim firmaları:</strong> Yasal yükümlülükler kapsamında</li>
                  <li><strong>Resmi kurumlar:</strong> Mahkeme kararları ve yasal talepler gereği</li>
                </ul>

                <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">4.2. Yurt Dışı Aktarımlar</h3>
                <ul className="list-disc pl-6 space-y-2">
                  <li><strong>Supabase (ABD):</strong> Veritabanı ve kimlik doğrulama hizmetleri — KVKK m.9 uyarınca açık rıza alınarak</li>
                  <li><strong>Sentry (ABD):</strong> Hata izleme ve performans takibi — Açık rıza ile</li>
                  <li><strong>Jitsi:</strong> Video görüşme altyapısı — Şifreli iletişim kanalları ile</li>
                </ul>
                <p className="mt-3">
                  Yurt dışı aktarımlarda KVKK m.9 uyarınca yeterli koruma sağlanmakta, ek güvenlik
                  önlemleri (şifreleme, erişim kontrolü, veri minimizasyonu) uygulanmaktadır.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">5. Veri Saklama Süreleri</h2>
                <p className="mb-3">
                  KVKK'nın "amacın gerektirdiği süre kadar" (ölçülülük) ilkesi doğrultusunda,
                  verileriniz aşağıdaki sürelerde saklanır:
                </p>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
                    <thead>
                      <tr className="bg-card/50">
                        <th className="text-left py-3 px-4 text-foreground border-b border-border">Veri Kategorisi</th>
                        <th className="text-left py-3 px-4 text-foreground border-b border-border">Saklama Süresi</th>
                        <th className="text-left py-3 px-4 text-foreground border-b border-border">Yasal Dayanak</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-border"><td className="py-2 px-4">Kimlik ve iletişim bilgileri</td><td className="py-2 px-4">Üyelik + 10 yıl</td><td className="py-2 px-4">TTK m.82, VUK</td></tr>
                      <tr className="border-b border-border"><td className="py-2 px-4">Finansal veriler ve faturalar</td><td className="py-2 px-4">10 yıl</td><td className="py-2 px-4">VUK m.253</td></tr>
                      <tr className="border-b border-border"><td className="py-2 px-4">Mesajlaşma kayıtları</td><td className="py-2 px-4">2 yıl</td><td className="py-2 px-4">Sözleşmenin ifası</td></tr>
                      <tr className="border-b border-border"><td className="py-2 px-4">Video görüşme kayıtları</td><td className="py-2 px-4">6 ay</td><td className="py-2 px-4">Açık rıza</td></tr>
                      <tr className="border-b border-border"><td className="py-2 px-4">Trafik logları ve sunucu kayıtları</td><td className="py-2 px-4">2 yıl</td><td className="py-2 px-4">5651 sayılı Kanun</td></tr>
                      <tr className="border-b border-border"><td className="py-2 px-4">Çerez onay kayıtları (ispat)</td><td className="py-2 px-4">2 yıl</td><td className="py-2 px-4">5651 sayılı Kanun, KVKK ispat yükümlülüğü</td></tr>
                      <tr className="border-b border-border"><td className="py-2 px-4">Çerez verileri (tarayıcı)</td><td className="py-2 px-4">Maks. 12 ay (sonra yeniden onay)</td><td className="py-2 px-4">KVKK Çerez Rehberi</td></tr>
                      <tr className="border-b border-border"><td className="py-2 px-4">Analitik çerez verileri</td><td className="py-2 px-4">13 ay</td><td className="py-2 px-4">Açık rıza</td></tr>
                      <tr className="border-b border-border"><td className="py-2 px-4">KVKK açık rıza kayıtları</td><td className="py-2 px-4">Üyelik + 10 yıl</td><td className="py-2 px-4">KVKK m.3, TTK m.82</td></tr>
                      <tr><td className="py-2 px-4">Dava belgeleri ve dosyaları</td><td className="py-2 px-4">Dava süresince + 10 yıl</td><td className="py-2 px-4">Avukatlık Kanunu, TTK</td></tr>
                    </tbody>
                  </table>
                </div>
                <p className="mt-3">Saklama süreleri dolduktan sonra veriler silinir, yok edilir veya anonim hale getirilir.</p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">6. Veri Güvenliği Tedbirleri</h2>
                <h3 className="text-xl font-semibold text-foreground mb-3">6.1. Teknik Tedbirler</h3>
                <ul className="list-disc pl-6 space-y-2">
                  <li>SSL/TLS 256-bit şifreleme ile veri iletimi</li>
                  <li>AES-256 şifreleme ile hassas verilerin saklanması (TCKN, telefon, IBAN)</li>
                  <li>İki faktörlü kimlik doğrulama (TOTP)</li>
                  <li>Row Level Security (RLS) ile veritabanı erişim kontrolü</li>
                  <li>CSRF ve XSS koruması</li>
                  <li>Dosya yükleme güvenlik taraması ve magic-bytes doğrulaması</li>
                  <li>Oturum zaman aşımı ve inaktivite kontrolü</li>
                  <li>Düzenli güvenlik denetimleri ve penetrasyon testleri</li>
                </ul>

                <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">6.2. İdari Tedbirler</h3>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Çalışan gizlilik taahhütleri</li>
                  <li>Erişim yetkilendirme ve en az yetki prensibi</li>
                  <li>Veri işleme envanteri ve VERBİS kaydı</li>
                  <li>Periyodik risk değerlendirmeleri</li>
                  <li>Veri ihlali müdahale prosedürleri</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">7. Çerez Kullanımı</h2>
                <p>
                  Platform, çeşitli çerezler ve yerel depolama mekanizmaları kullanmaktadır. Çerez türleri,
                  saklama süreleri ve yönetim seçenekleri hakkında detaylı bilgi için{" "}
                  <a href="/cerez-politikasi" className="text-primary hover:underline">Çerez Politikası</a>{" "}
                  sayfamızı inceleyebilirsiniz.
                </p>
                <p className="mt-2">
                  Çerez tercihleri KVKK Rehberi uyarınca <strong>12 ayda bir</strong> yenilenir. Zorunlu çerezler
                  hariç tüm kategoriler açık rıza ile işlenir ve istediğiniz zaman reddedilebilir.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">8. KVKK Kapsamında Haklarınız (m.11)</h2>
                <p>KVKK'nın 11. maddesi uyarınca aşağıdaki haklara sahipsiniz:</p>
                <ul className="list-disc pl-6 space-y-2 mt-3">
                  <li>Kişisel verilerinizin işlenip işlenmediğini öğrenme</li>
                  <li>İşlenmişse buna ilişkin bilgi talep etme</li>
                  <li>İşlenme amacını ve bunların amacına uygun kullanılıp kullanılmadığını öğrenme</li>
                  <li>Yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri bilme</li>
                  <li>Eksik veya yanlış işlenmiş olması halinde düzeltilmesini isteme</li>
                  <li>KVKK m.7'deki şartlar çerçevesinde silinmesini veya yok edilmesini isteme</li>
                  <li>Düzeltme/silme/yok etme işlemlerinin aktarıldığı üçüncü kişilere bildirilmesini isteme</li>
                  <li>Münhasıran otomatik sistemler ile analiz edilmesi nedeniyle aleyhinize bir sonucun ortaya çıkmasına itiraz etme</li>
                  <li>Kanuna aykırı işlenme sebebiyle zarara uğramanız halinde zararın giderilmesini talep etme</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">9. Başvuru Yöntemleri</h2>
                <p>KVKK kapsamındaki haklarınızı kullanmak için:</p>
                <div className="bg-card/50 backdrop-blur-sm border border-border p-4 rounded-lg mt-3 space-y-3">
                  <div>
                    <p className="font-semibold text-foreground">1. Yazılı Başvuru</p>
                    <p className="pl-4 text-sm">Avukatımdan Teknoloji A.Ş., Maslak Mah., Büyükdere Cd. No:123, Sarıyer/İstanbul<br/>(Zarfın üzerine "KVKK Bilgi Talebi" yazılmalıdır)</p>
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">2. KEP ile Başvuru</p>
                    <p className="pl-4 text-sm">avukatimdan@hs03.kep.tr</p>
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">3. E-posta ile Başvuru</p>
                    <p className="pl-4 text-sm">kvkk@avukatimdan.com (Kimlik doğrulaması gereklidir)</p>
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">4. Platform Üzerinden</p>
                    <p className="pl-4 text-sm">Ayarlar → Gizlilik → KVKK Başvuru Formu</p>
                  </div>
                </div>
                <p className="mt-3">Başvurular en geç <strong>30 gün</strong> içinde ücretsiz olarak yanıtlanır. Maliyet gerektirmesi halinde Kurul tarifesi uygulanır.</p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">10. Veri İhlali Bildirimi</h2>
                <p>KVKK m.12 uyarınca veri ihlali tespit edilmesi halinde:</p>
                <ul className="list-disc pl-6 space-y-2 mt-2">
                  <li><strong>72 saat</strong> içinde Kişisel Verileri Koruma Kurulu'na bildirilir</li>
                  <li>Etkilenen ilgili kişiler en kısa sürede bilgilendirilir</li>
                  <li>Gerekli teknik ve idari önlemler derhal alınır</li>
                  <li>İhlalin kapsamı, etkileri ve alınan önlemler raporlanır</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">11. Çocukların Gizliliği</h2>
                <p>
                  Platform 18 yaşından küçük bireylere yönelik değildir. 18 yaşından küçüklerden bilerek
                  kişisel veri toplanmaz. Ebeveyn veya vasilerin bu durumu fark etmesi halinde derhal
                  kvkk@avukatimdan.com adresine bildirimde bulunması gerekmektedir.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">12. Politika Değişiklikleri</h2>
                <p>
                  Bu Gizlilik Politikası, yasal düzenlemeler ve hizmet değişiklikleri doğrultusunda
                  güncellenebilir. Önemli değişiklikler Platform üzerinden ve e-posta ile en az
                  <strong> 30 gün</strong> öncesinden duyurulur. Güncel versiyona her zaman{" "}
                  <a href="/gizlilik-politikasi" className="text-primary hover:underline">bu sayfadan</a> ulaşabilirsiniz.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">13. İlgili Bağlantılar</h2>
                <ul className="list-disc pl-6 space-y-2">
                  <li><a href="/cerez-politikasi" className="text-primary hover:underline">Çerez Politikası</a> — Platform'da kullanılan çerezler ve yönetimi</li>
                  <li><a href="/kullanim-sozlesmesi" className="text-primary hover:underline">Kullanım Sözleşmesi</a> — Platform kullanım koşulları</li>
                  <li><a href="/mesafeli-satis-sozlesmesi" className="text-primary hover:underline">Mesafeli Satış Sözleşmesi</a> — Ödeme ve iade koşulları</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">14. İletişim</h2>
                <div className="bg-card/50 backdrop-blur-sm border border-border p-4 rounded-lg">
                  <p><strong>KVKK Sorumlusu:</strong> kvkk@avukatimdan.com</p>
                  <p><strong>Telefon:</strong> +90 (212) 123 45 67</p>
                  <p><strong>Adres:</strong> Maslak Mahallesi, Büyükdere Cd. No:123, Sarıyer/İstanbul</p>
                  <p><strong>Çalışma Saatleri:</strong> Hafta içi 09:00 – 18:00</p>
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

export default PrivacyPolicy;
