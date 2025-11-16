import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SafeLegalBackground from "@/components/ui/safe-legal-background";
import { Shield, FileText, Lock, Eye, UserCheck, Database } from "lucide-react";

const KVKKAydinlatmaMetni = () => {
  return (
    <SafeLegalBackground>
      <Header />
      
      <div className="min-h-screen py-20">
        <div className="container mx-auto px-4 max-w-5xl">
          {/* Hero Section */}
          <div className="text-center mb-16">
            <div className="flex justify-center mb-6">
              <Shield className="w-16 h-16 text-legal-gold" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">
              KVKK Aydınlatma Metni
            </h1>
            <p className="text-xl text-white/80 leading-relaxed">
              Kişisel Verilerinizin İşlenmesine İlişkin Aydınlatma Metni
            </p>
            <p className="text-sm text-white/60 mt-4">
              Son Güncelleme: 1 Ocak 2025
            </p>
          </div>

          <div className="prose prose-lg max-w-none text-muted-foreground space-y-8">
            {/* Giriş */}
            <div className="bg-white/5 backdrop-blur-sm border border-legal-gold/20 rounded-xl p-8">
              <p className="text-white/90 leading-relaxed">
                6698 sayılı Kişisel Verilerin Koruması Kanunu ("KVKK") uyarınca, Avukatımdan olarak kişisel 
                verilerinizin işlenmesine ilişkin olarak sizi bilgilendirmek isteriz. İşbu Aydınlatma Metni, 
                kişisel verilerinizin hangi amaçlarla işleneceği, kimlere ve hangi amaçlarla aktarılabileceği, 
                veri işleme yöntemimiz ve hukuki sebeplerimiz ile KVKK kapsamındaki haklarınız konusunda 
                bilgilendirme yapmak amacıyla hazırlanmıştır.
              </p>
            </div>

            {/* 1. Veri Sorumlusu */}
            <section>
              <div className="flex items-center gap-3 mb-4">
                <FileText className="w-8 h-8 text-legal-gold" />
                <h2 className="text-3xl font-bold text-white m-0">1. Veri Sorumlusu</h2>
              </div>
              <p className="text-white/80">
                KVKK uyarınca kişisel verileriniz, veri sorumlusu sıfatıyla Avukatımdan tarafından aşağıda 
                açıklanan kapsamda işlenebilecektir.
              </p>
              <div className="bg-muted/50 p-6 rounded-lg mt-4">
                <p className="font-semibold text-white mb-2">Şirket Bilgileri:</p>
                <ul className="space-y-1 text-white/80">
                  <li><strong>Ünvan:</strong> Avukatımdan Teknoloji A.Ş.</li>
                  <li><strong>Adres:</strong> Maslak Mahallesi, Büyükdere Cd. No:123, Sarıyer/İstanbul</li>
                  <li><strong>E-posta:</strong> kvkk@avukatimdan.com</li>
                  <li><strong>Telefon:</strong> +90 (212) 123 45 67</li>
                  <li><strong>Mersis No:</strong> 0123456789012345</li>
                </ul>
              </div>
            </section>

            {/* 2. İşlenen Kişisel Veriler */}
            <section>
              <div className="flex items-center gap-3 mb-4">
                <Database className="w-8 h-8 text-trust-blue" />
                <h2 className="text-3xl font-bold text-white m-0">2. İşlenen Kişisel Veriler</h2>
              </div>
              
              <h3 className="text-xl font-semibold text-white mb-3 mt-6">2.1. Müvekkiller İçin</h3>
              <ul className="list-disc pl-6 space-y-2 text-white/80">
                <li><strong>Kimlik Bilgileri:</strong> Ad, soyad, T.C. kimlik numarası, doğum tarihi</li>
                <li><strong>İletişim Bilgileri:</strong> E-posta adresi, telefon numarası, adres bilgisi</li>
                <li><strong>Hukuki Vaka Bilgileri:</strong> Dava konusu, hukuki ihtiyaç detayları, belge ve dosyalar</li>
                <li><strong>Finansal Bilgiler:</strong> Ödeme bilgileri, fatura bilgileri, banka hesap numarası (IBAN)</li>
                <li><strong>İşlem Güvenliği Bilgileri:</strong> IP adresi, çerez kayıtları, oturum bilgileri</li>
                <li><strong>Görsel ve İşitsel Kayıtlar:</strong> Profil fotoğrafı, video görüşme kayıtları (izninizle)</li>
                <li><strong>Mesajlaşma Verileri:</strong> Platform üzerinden gönderilen mesajlar ve belgeler</li>
              </ul>

              <h3 className="text-xl font-semibold text-white mb-3 mt-6">2.2. Avukatlar İçin</h3>
              <ul className="list-disc pl-6 space-y-2 text-white/80">
                <li><strong>Kimlik Bilgileri:</strong> Ad, soyad, T.C. kimlik numarası</li>
                <li><strong>İletişim Bilgileri:</strong> E-posta adresi, telefon numarası, ofis adresi</li>
                <li><strong>Mesleki Bilgiler:</strong> Baro sicil numarası, mezuniyet bilgileri, uzmanlık alanları, deneyim</li>
                <li><strong>Finansal Bilgiler:</strong> Banka hesap bilgileri, ücretlendirme bilgileri</li>
                <li><strong>Belge Bilgileri:</strong> Diploma, baro belgesi, CV, kimlik fotokopisi</li>
                <li><strong>Performans Bilgileri:</strong> Müvekkil değerlendirmeleri, tamamlanan dava sayısı</li>
              </ul>

              <h3 className="text-xl font-semibold text-white mb-3 mt-6">2.3. Platform Ziyaretçileri İçin</h3>
              <ul className="list-disc pl-6 space-y-2 text-white/80">
                <li><strong>Teknik Bilgiler:</strong> IP adresi, tarayıcı bilgisi, cihaz bilgisi</li>
                <li><strong>Kullanım Bilgileri:</strong> Ziyaret edilen sayfalar, tıklama verileri, oturum süresi</li>
                <li><strong>Çerez Verileri:</strong> Tercih bilgileri, oturum çerezleri, analitik çerezler</li>
              </ul>
            </section>

            {/* 3. Kişisel Verilerin İşlenme Amaçları */}
            <section>
              <div className="flex items-center gap-3 mb-4">
                <Eye className="w-8 h-8 text-legal-gold" />
                <h2 className="text-3xl font-bold text-white m-0">3. Kişisel Verilerin İşlenme Amaçları</h2>
              </div>
              <p className="text-white/80 mb-4">
                Kişisel verileriniz aşağıdaki amaçlarla işlenmektedir:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-white/80">
                <li>Platform üyelik işlemlerinin gerçekleştirilmesi</li>
                <li>Avukat-müvekkil eşleştirme hizmetinin sunulması</li>
                <li>Online görüşme ve mesajlaşma hizmetlerinin sağlanması</li>
                <li>Randevu ve takvim yönetimi hizmetlerinin sunulması</li>
                <li>Ödeme işlemlerinin gerçekleştirilmesi ve faturalandırma</li>
                <li>Müşteri memnuniyeti ve hizmet kalitesinin ölçülmesi</li>
                <li>Platform güvenliğinin sağlanması ve dolandırıcılığın önlenmesi</li>
                <li>Yasal yükümlülüklerin yerine getirilmesi</li>
                <li>İstatistiksel analiz ve raporlama faaliyetlerinin yürütülmesi</li>
                <li>Pazarlama ve tanıtım faaliyetlerinin gerçekleştirilmesi (izninizle)</li>
                <li>Kullanıcı deneyiminin iyileştirilmesi</li>
                <li>Müşteri hizmetleri ve destek süreçlerinin yönetimi</li>
              </ul>
            </section>

            {/* 4. İşleme Yöntemi ve Hukuki Sebep */}
            <section>
              <div className="flex items-center gap-3 mb-4">
                <Lock className="w-8 h-8 text-trust-blue" />
                <h2 className="text-3xl font-bold text-white m-0">4. Kişisel Verilerin İşlenmesinin Yöntemi ve Hukuki Sebebi</h2>
              </div>
              
              <h3 className="text-xl font-semibold text-white mb-3 mt-4">4.1. İşleme Yöntemi</h3>
              <p className="text-white/80">
                Kişisel verileriniz, KVKK'nın 4. maddesinde belirtilen genel ilkelere uygun olarak, 
                otomatik veya otomatik olmayan yollarla, fiziksel veya dijital ortamda toplanmakta, 
                kaydedilmekte, saklanmakta, güncellenmekte ve işlenmektedir.
              </p>

              <h3 className="text-xl font-semibold text-white mb-3 mt-6">4.2. Hukuki Sebepler</h3>
              <p className="text-white/80 mb-3">
                Kişisel verileriniz KVKK'nın 5. ve 6. maddelerinde belirtilen aşağıdaki hukuki sebeplere dayalı olarak işlenmektedir:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-white/80">
                <li>Açık rızanızın bulunması</li>
                <li>Kanunlarda açıkça öngörülmesi</li>
                <li>Bir sözleşmenin kurulması veya ifasıyla doğrudan doğruya ilgili olması</li>
                <li>Hukuki yükümlülüğün yerine getirilmesi için zorunlu olması</li>
                <li>İlgili kişinin kendisi tarafından alenileştirilmiş olması</li>
                <li>Bir hakkın tesisi, kullanılması veya korunması için veri işlemenin zorunlu olması</li>
                <li>Veri sorumlusunun meşru menfaatleri için veri işlenmesinin zorunlu olması</li>
              </ul>
            </section>

            {/* 5. Veri Aktarımı */}
            <section>
              <div className="flex items-center gap-3 mb-4">
                <UserCheck className="w-8 h-8 text-legal-gold" />
                <h2 className="text-3xl font-bold text-white m-0">5. Kişisel Verilerin Aktarılması</h2>
              </div>
              
              <h3 className="text-xl font-semibold text-white mb-3 mt-4">5.1. Yurt İçi Aktarım</h3>
              <p className="text-white/80 mb-3">
                Kişisel verileriniz, yukarıda belirtilen amaçların gerçekleştirilmesi doğrultusunda 
                KVKK'nın 8. ve 9. maddelerinde belirtilen kişisel veri işleme şartları ve amaçları 
                çerçevesinde aşağıdaki taraflara aktarılabilir:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-white/80">
                <li>Platformumuza kayıtlı avukatlara (hizmet sunumu için)</li>
                <li>Ödeme hizmeti sağlayıcılarına (ödeme işlemleri için)</li>
                <li>İş ortaklarımıza ve tedarikçilerimize (hizmet kalitesinin artırılması için)</li>
                <li>Bulut hizmet sağlayıcılarına (veri saklama ve güvenlik için)</li>
                <li>Denetim ve danışmanlık firmalarına (uyumluluk ve denetim için)</li>
                <li>Yetkili kamu kurum ve kuruluşlarına (yasal yükümlülükler için)</li>
              </ul>

              <h3 className="text-xl font-semibold text-white mb-3 mt-6">5.2. Yurt Dışı Aktarım</h3>
              <p className="text-white/80">
                Kişisel verileriniz, bulut hizmet sağlayıcıları ve teknoloji altyapısı nedeniyle 
                yurt dışına aktarılabilir. Bu durumda, KVKK'nın 9. maddesinde öngörülen şartlar 
                ve Kişisel Verileri Koruma Kurulu tarafından belirlenen yeterli önlemler alınır.
              </p>
            </section>

            {/* 6. Veri Saklama Süresi */}
            <section>
              <h2 className="text-3xl font-bold text-white mb-4">6. Kişisel Verilerin Saklanma Süresi</h2>
              <p className="text-white/80 mb-4">
                Kişisel verileriniz, işlendikleri amaç için gerekli olan süre boyunca ve/veya 
                mevzuatta belirtilen süreler boyunca saklanmaktadır:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-white/80">
                <li><strong>Üyelik Bilgileri:</strong> Üyelik aktif olduğu sürece + 10 yıl (zamanaşımı süresi)</li>
                <li><strong>Finansal Kayıtlar:</strong> Vergi Usul Kanunu gereği 10 yıl</li>
                <li><strong>İletişim Kayıtları:</strong> 3 yıl (yasal saklama yükümlülüğü)</li>
                <li><strong>Video Görüşme Kayıtları:</strong> Açık rızanızla 1 yıl</li>
                <li><strong>Mesajlaşma Verileri:</strong> Hesap silinene kadar + 1 yıl</li>
                <li><strong>Çerez Verileri:</strong> Çerez politikasında belirtilen süreler</li>
              </ul>
              <p className="text-white/80 mt-4">
                Saklama sürelerinin sona ermesi durumunda kişisel verileriniz, Şirketimizin 
                Kişisel Verilerin İmha Politikası'na uygun olarak silinir, yok edilir veya 
                anonim hale getirilir.
              </p>
            </section>

            {/* 7. KVKK Hakları */}
            <section>
              <h2 className="text-3xl font-bold text-white mb-4">7. Kişisel Veri Sahibinin Hakları</h2>
              <p className="text-white/80 mb-4">
                KVKK'nın 11. maddesi uyarınca, kişisel veri sahipleri olarak aşağıdaki haklara sahipsiniz:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-white/80">
                <li>Kişisel verilerinizin işlenip işlenmediğini öğrenme</li>
                <li>Kişisel verileriniz işlenmişse buna ilişkin bilgi talep etme</li>
                <li>Kişisel verilerinizin işlenme amacını ve bunların amacına uygun kullanılıp kullanılmadığını öğrenme</li>
                <li>Yurt içinde veya yurt dışında kişisel verilerinizin aktarıldığı üçüncü kişileri bilme</li>
                <li>Kişisel verilerinizin eksik veya yanlış işlenmiş olması hâlinde bunların düzeltilmesini isteme</li>
                <li>KVKK'nın 7. maddesinde öngörülen şartlar çerçevesinde kişisel verilerinizin silinmesini veya yok edilmesini isteme</li>
                <li>Düzeltme, silme ve yok edilme işlemlerinin kişisel verilerinizin aktarıldığı üçüncü kişilere bildirilmesini isteme</li>
                <li>İşlenen verilerin münhasıran otomatik sistemler vasıtasıyla analiz edilmesi suretiyle aleyhinize bir sonucun ortaya çıkmasına itiraz etme</li>
                <li>Kişisel verilerinizin kanuna aykırı olarak işlenmesi sebebiyle zarara uğramanız hâlinde zararın giderilmesini talep etme</li>
              </ul>
            </section>

            {/* 8. Başvuru Yöntemi */}
            <section>
              <h2 className="text-3xl font-bold text-white mb-4">8. Haklarınızı Kullanma ve Başvuru Yöntemi</h2>
              <p className="text-white/80 mb-4">
                KVKK'nın 13. maddesi kapsamındaki haklarınızı kullanmak için başvurunuzu aşağıdaki yöntemlerden biriyle tarafımıza iletebilirsiniz:
              </p>

              <div className="bg-muted/50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold text-white mb-3">Başvuru Kanalları:</h3>
                <ul className="space-y-3 text-white/80">
                  <li>
                    <strong>E-posta:</strong> kvkk@avukatimdan.com adresine "KVKK Başvurusu" başlığıyla
                  </li>
                  <li>
                    <strong>Posta:</strong> Maslak Mahallesi, Büyükdere Cd. No:123, Sarıyer/İstanbul adresine ıslak imzalı başvuru
                  </li>
                  <li>
                    <strong>Platform:</strong> Ayarlar → Gizlilik → KVKK Başvurusu menüsünden
                  </li>
                  <li>
                    <strong>KEP:</strong> avukatimdan@hs03.kep.tr
                  </li>
                  <li>
                    <strong>Şahsen Başvuru:</strong> Yukarıdaki adrese elden teslim
                  </li>
                </ul>
              </div>

              <div className="bg-yellow-500/10 border border-yellow-500/20 p-6 rounded-lg mt-6">
                <h3 className="text-lg font-semibold text-white mb-3">Başvuruda Bulunması Gerekenler:</h3>
                <ul className="list-disc pl-6 space-y-2 text-white/80">
                  <li>Ad, soyad ve başvuru yazılı ise imza</li>
                  <li>T.C. kimlik numarası (yoksa pasaport numarası)</li>
                  <li>Tebligata esas yerleşim yeri veya iş yeri adresi</li>
                  <li>Varsa bildirime esas elektronik posta adresi, telefon veya faks numarası</li>
                  <li>Talep konusu</li>
                  <li>Kimlik teyidini sağlayacak belgeler (nüfus cüzdanı sureti, imza sirküleri vb.)</li>
                </ul>
              </div>

              <p className="text-white/80 mt-6">
                <strong>Yanıt Süresi:</strong> Başvurularınız, talebin niteliğine göre en geç 30 (otuz) 
                gün içinde ücretsiz olarak sonuçlandırılacaktır. Ancak, işlemin ayrıca bir maliyeti 
                gerektirmesi hâlinde, Kişisel Verileri Koruma Kurulu tarafından belirlenen tarifedeki 
                ücret talep edilebilir.
              </p>
            </section>

            {/* 9. Güvenlik */}
            <section>
              <h2 className="text-3xl font-bold text-white mb-4">9. Kişisel Verilerin Güvenliği</h2>
              <p className="text-white/80 mb-4">
                Avukatımdan olarak, kişisel verilerinizin güvenliğini sağlamak için teknik ve idari 
                tedbirler almaktayız:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-white/80">
                <li>SSL sertifikası ile şifreli veri iletimi</li>
                <li>Güçlü şifre politikaları ve çok faktörlü kimlik doğrulama</li>
                <li>Düzenli güvenlik testleri ve penetrasyon testleri</li>
                <li>Veri tabanı şifreleme ve yedekleme sistemleri</li>
                <li>Erişim kontrol ve yetkilendirme mekanizmaları</li>
                <li>Güvenlik duvarı ve antivirüs koruma sistemleri</li>
                <li>Çalışan eğitimleri ve gizlilik sözleşmeleri</li>
                <li>Veri işleme envanteri ve log kayıtları</li>
                <li>Veri ihlali bildirim prosedürleri</li>
              </ul>
            </section>

            {/* 10. Değişiklikler */}
            <section>
              <h2 className="text-3xl font-bold text-white mb-4">10. Aydınlatma Metni Güncellemeleri</h2>
              <p className="text-white/80">
                İşbu Aydınlatma Metni, yasal düzenlemelerdeki değişiklikler veya Şirketimizin 
                uygulamalarındaki güncellemeler nedeniyle zaman zaman revize edilebilir. 
                Güncellemeler platform üzerinden ve kayıtlı e-posta adresinize bildirim gönderilerek 
                duyurulacaktır.
              </p>
              <p className="text-white/80 mt-4">
                Bu metni düzenli olarak gözden geçirmenizi ve güncellemelerden haberdar olmanızı öneririz.
              </p>
            </section>

            {/* İletişim */}
            <section>
              <h2 className="text-3xl font-bold text-white mb-4">11. İletişim</h2>
              <p className="text-white/80 mb-4">
                KVKK ve kişisel verilerinizin korunması ile ilgili her türlü soru, görüş ve 
                önerileriniz için bizimle iletişime geçebilirsiniz:
              </p>
              <div className="bg-muted/50 p-6 rounded-lg">
                <p className="text-white/80"><strong>Veri Sorumlusu:</strong> Avukatımdan Teknoloji A.Ş.</p>
                <p className="text-white/80"><strong>E-posta:</strong> kvkk@avukatimdan.com</p>
                <p className="text-white/80"><strong>Telefon:</strong> +90 (212) 123 45 67</p>
                <p className="text-white/80"><strong>Adres:</strong> Maslak Mahallesi, Büyükdere Cd. No:123, Sarıyer/İstanbul</p>
                <p className="text-white/80"><strong>KEP:</strong> avukatimdan@hs03.kep.tr</p>
                <p className="text-white/80"><strong>Mesai Saatleri:</strong> Hafta içi 09:00-18:00</p>
              </div>
            </section>

            {/* Son Notlar */}
            <div className="bg-legal-gold/10 border border-legal-gold/30 p-6 rounded-lg mt-8">
              <p className="text-white/90 leading-relaxed">
                <strong>Önemli Not:</strong> Platformumuzu kullanmaya devam ederek, işbu KVKK Aydınlatma 
                Metni'nde belirtilen şartları kabul etmiş sayılırsınız. Kişisel verilerinizin işlenmesine 
                ilişkin detaylı bilgi için{" "}
                <a href="/gizlilik-politikasi" className="text-legal-gold hover:underline font-semibold">
                  Gizlilik Politikamızı
                </a>{" "}
                inceleyebilirsiniz.
              </p>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </SafeLegalBackground>
  );
};

export default KVKKAydinlatmaMetni;
