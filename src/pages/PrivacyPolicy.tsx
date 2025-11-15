import Header from "@/components/Header";
import Footer from "@/components/Footer";

const PrivacyPolicy = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-foreground mb-8">Gizlilik Politikası</h1>
          
          <div className="prose prose-lg max-w-none text-muted-foreground space-y-6">
            <p className="text-sm text-muted-foreground mb-8">
              Son güncelleme: 1 Ocak 2025
            </p>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">1. Giriş</h2>
              <p>
                Avukatımdan olarak, kişisel verilerinizin güvenliği ve gizliliği bizim için son derece önemlidir. 
                Bu Gizlilik Politikası, platformumuz üzerinden toplanan kişisel verilerin nasıl işlendiğini, 
                saklandığını ve korunduğunu açıklamaktadır. 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) 
                ve ilgili mevzuata tam uyum sağlamaktayız.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">2. Veri Sorumlusu</h2>
              <div className="bg-muted/50 p-4 rounded-lg">
                <p><strong>Şirket Adı:</strong> Avukatımdan Teknoloji A.Ş.</p>
                <p><strong>Adres:</strong> Maslak Mahallesi, Büyükdere Cd. No:123, Sarıyer/İstanbul</p>
                <p><strong>E-posta:</strong> kvkk@avukatimdan.com</p>
                <p><strong>Telefon:</strong> +90 (212) 123 45 67</p>
                <p><strong>Mersis No:</strong> 0123456789000001</p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">3. Toplanan Kişisel Veriler</h2>
              
              <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">3.1. Kimlik ve İletişim Bilgileri</h3>
              <ul className="list-disc pl-6 space-y-2">
                <li>Ad, soyad</li>
                <li>T.C. kimlik numarası (avukatlar için)</li>
                <li>E-posta adresi</li>
                <li>Telefon numarası</li>
                <li>Adres bilgisi</li>
                <li>Doğum tarihi</li>
              </ul>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">3.2. Mesleki Bilgiler (Avukatlar İçin)</h3>
              <ul className="list-disc pl-6 space-y-2">
                <li>Baro sicil numarası</li>
                <li>Baro kaydı bilgileri</li>
                <li>Uzmanlık alanları</li>
                <li>Eğitim bilgileri</li>
                <li>Deneyim bilgileri</li>
                <li>Diploma ve sertifikalar</li>
                <li>Mesleki belgeler</li>
              </ul>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">3.3. İşlem ve Kullanım Verileri</h3>
              <ul className="list-disc pl-6 space-y-2">
                <li>Platform kullanım geçmişi</li>
                <li>Randevu kayıtları</li>
                <li>Mesajlaşma içerikleri</li>
                <li>Ödeme bilgileri (kart bilgileri şifreli saklanır)</li>
                <li>IP adresi ve cihaz bilgileri</li>
                <li>Çerez verileri</li>
                <li>Oturum kayıtları</li>
              </ul>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">3.4. Hukuki İşlem Verileri</h3>
              <ul className="list-disc pl-6 space-y-2">
                <li>Dava ve talep bilgileri</li>
                <li>Hukuki danışmanlık talepleri</li>
                <li>Paylaşılan belgeler ve dokümanlar</li>
                <li>Video görüşme kayıtları (onay dahilinde)</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">4. Kişisel Verilerin İşlenme Amaçları</h2>
              <ul className="list-disc pl-6 space-y-2">
                <li>Platform üyeliğinin oluşturulması ve yönetilmesi</li>
                <li>Avukat-müvekkil eşleştirme hizmetinin sunulması</li>
                <li>Randevu ve danışmanlık hizmetlerinin koordinasyonu</li>
                <li>Ödeme işlemlerinin gerçekleştirilmesi</li>
                <li>Yasal yükümlülüklerin yerine getirilmesi</li>
                <li>Platform güvenliğinin sağlanması</li>
                <li>Hizmet kalitesinin artırılması</li>
                <li>İstatistiksel analizler ve raporlamalar</li>
                <li>Müşteri destek hizmetlerinin sunulması</li>
                <li>Bilgilendirme ve pazarlama faaliyetleri (onay dahilinde)</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">5. Kişisel Verilerin Aktarılması</h2>
              
              <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">5.1. Yurt İçi Aktarımlar</h3>
              <p>Kişisel verileriniz aşağıdaki durumlarda üçüncü kişilerle paylaşılabilir:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Hizmet sağlayıcılar (bulut depolama, ödeme sistemleri, vb.)</li>
                <li>İş ortakları ve tedarikçiler</li>
                <li>Denetim ve danışmanlık firmaları</li>
                <li>Yasal yükümlülükler gereği resmi kurumlar</li>
              </ul>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">5.2. Yurt Dışı Aktarımlar</h3>
              <p>
                Kişisel verileriniz, sunucu ve bulut depolama hizmetleri kapsamında yurt dışına aktarılabilir. 
                Bu durumda KVKK'nın 9. maddesi uyarınca gerekli güvenlik önlemleri alınır ve veri sahibinin 
                açık rızası istenir.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">6. Kişisel Verilerin Saklanma Süresi</h2>
              <p>
                Kişisel verileriniz, işlenme amacının gerektirdiği süre boyunca ve yasal saklama 
                yükümlülüklerine uygun olarak saklanır. Saklama süreleri:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li><strong>Kimlik ve iletişim bilgileri:</strong> Üyelik süresince + 10 yıl</li>
                <li><strong>İşlem kayıtları:</strong> 10 yıl (Vergi mevzuatı gereği)</li>
                <li><strong>Ödeme bilgileri:</strong> 10 yıl</li>
                <li><strong>Mesajlaşma kayıtları:</strong> 2 yıl</li>
                <li><strong>Video görüşme kayıtları:</strong> 6 ay (onay dahilinde)</li>
                <li><strong>Çerez verileri:</strong> 12 ay</li>
              </ul>
              <p className="mt-4">
                Saklama süreleri dolduktan sonra veriler silinir, yok edilir veya anonimleştirilir.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">7. Kişisel Verilerin Güvenliği</h2>
              <p>
                Kişisel verilerinizin güvenliğini sağlamak için aşağıdaki teknik ve idari önlemleri almaktayız:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>SSL/TLS şifreleme teknolojisi</li>
                <li>Güvenli veri merkezi altyapısı</li>
                <li>Düzenli güvenlik testleri ve denetimleri</li>
                <li>Çalışan eğitimleri ve gizlilik taahhütleri</li>
                <li>Erişim yetkilendirme ve loglama sistemleri</li>
                <li>Veri yedekleme ve kurtarma prosedürleri</li>
                <li>Güvenlik duvarı ve antivirüs koruması</li>
                <li>İki faktörlü kimlik doğrulama</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">8. KVKK Kapsamında Haklarınız</h2>
              <p>
                KVKK'nın 11. maddesi uyarınca aşağıdaki haklara sahipsiniz:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Kişisel verilerinizin işlenip işlenmediğini öğrenme</li>
                <li>İşlenmişse buna ilişkin bilgi talep etme</li>
                <li>İşlenme amacını ve bunların amacına uygun kullanılıp kullanılmadığını öğrenme</li>
                <li>Yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri bilme</li>
                <li>Eksik veya yanlış işlenmiş olması halinde düzeltilmesini isteme</li>
                <li>KVKK'nın 7. maddesinde öngörülen şartlar çerçevesinde silinmesini veya yok edilmesini isteme</li>
                <li>Düzeltme, silme ve yok edilme işlemlerinin aktarıldığı üçüncü kişilere bildirilmesini isteme</li>
                <li>Münhasıran otomatik sistemler ile analiz edilmesi nedeniyle aleyhinize bir sonucun ortaya çıkmasına itiraz etme</li>
                <li>Kanuna aykırı olarak işlenmesi sebebiyle zarara uğramanız halinde zararın giderilmesini talep etme</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">9. Başvuru Yöntemleri</h2>
              <p>
                KVKK kapsamındaki haklarınızı kullanmak için aşağıdaki yöntemlerle başvurabilirsiniz:
              </p>
              
              <div className="bg-muted/50 p-4 rounded-lg mt-4">
                <p className="mb-2"><strong>1. Yazılı Başvuru:</strong></p>
                <p className="pl-4">
                  Avukatımdan Teknoloji A.Ş.<br />
                  Maslak Mahallesi, Büyükdere Cd. No:123, Sarıyer/İstanbul<br />
                  (Zarfın üzerine "Kişisel Verilerin Korunması Kanunu Bilgi Talebi" yazılmalıdır)
                </p>

                <p className="mt-4 mb-2"><strong>2. Kayıtlı Elektronik Posta (KEP):</strong></p>
                <p className="pl-4">avukatimdan@hs03.kep.tr</p>

                <p className="mt-4 mb-2"><strong>3. Güvenli E-posta:</strong></p>
                <p className="pl-4">kvkk@avukatimdan.com (Başvuru formu doldurulmalıdır)</p>

                <p className="mt-4 mb-2"><strong>4. Platform Üzerinden:</strong></p>
                <p className="pl-4">Ayarlar → Gizlilik → KVKK Başvuru Formu</p>
              </div>

              <p className="mt-4">
                Başvurularınız en geç 30 gün içinde ücretsiz olarak yanıtlanacaktır. İşlemin maliyet 
                gerektirmesi halinde Kişisel Verileri Koruma Kurulu tarafından belirlenen tarifedeki ücret 
                alınabilir.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">10. Çocukların Gizliliği</h2>
              <p>
                Platformumuz 18 yaşından küçük kişilere yönelik değildir. 18 yaşından küçük kişilerden 
                bilerek kişisel veri toplamıyoruz. Eğer bir ebeveyn veya vasinin, çocuğunun kişisel 
                verilerini sağladığını fark etmesi durumunda bizimle iletişime geçmesi gerekmektedir.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">11. Çerezler ve İzleme Teknolojileri</h2>
              <p>
                Platformumuzda çerezler ve benzeri izleme teknolojileri kullanılmaktadır. Detaylı bilgi 
                için lütfen Çerez Politikamızı inceleyiniz.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">12. Veri İhlali Bildirimi</h2>
              <p>
                Kişisel verilerin güvenliğini tehlikeye atacak bir veri ihlali tespit edilmesi durumunda, 
                KVKK'nın 12. maddesi uyarınca:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Durum 72 saat içinde Kişisel Verileri Koruma Kurulu'na bildirilir</li>
                <li>Etkilenen ilgili kişiler en kısa sürede bilgilendirilir</li>
                <li>Gerekli güvenlik önlemleri derhal alınır</li>
                <li>İhlalin nedenleri ve sonuçları araştırılır</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">13. Politika Değişiklikleri</h2>
              <p>
                Bu Gizlilik Politikası, yasal düzenlemeler ve hizmet değişiklikleri doğrultusunda 
                güncellenebilir. Önemli değişiklikler platform üzerinden ve e-posta yoluyla duyurulacaktır. 
                Politikayı düzenli olarak gözden geçirmenizi öneririz.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">14. İletişim</h2>
              <p>
                Gizlilik politikamız hakkında sorularınız için:
              </p>
              <div className="bg-muted/50 p-4 rounded-lg mt-4">
                <p><strong>E-posta:</strong> kvkk@avukatimdan.com</p>
                <p><strong>Telefon:</strong> +90 (212) 123 45 67</p>
                <p><strong>Adres:</strong> Maslak Mahallesi, Büyükdere Cd. No:123, Sarıyer/İstanbul</p>
                <p><strong>Çalışma Saatleri:</strong> Hafta içi 09:00 - 18:00</p>
              </div>
            </section>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default PrivacyPolicy;