import Header from "@/components/Header";
import Footer from "@/components/Footer";

const DistanceSalesAgreement = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-foreground mb-8">Mesafeli Satış Sözleşmesi</h1>
          
          <div className="prose prose-lg max-w-none text-muted-foreground space-y-6">
            <p className="text-sm text-muted-foreground mb-8">
              Son güncelleme: 1 Ocak 2025
            </p>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">1. Taraflar</h2>
              
              <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">1.1. SATICI BİLGİLERİ</h3>
              <div className="bg-muted/50 p-4 rounded-lg">
                <p><strong>Ünvan:</strong> Avukatımdan Teknoloji A.Ş.</p>
                <p><strong>Adres:</strong> Maslak Mahallesi, Büyükdere Cd. No:123, Sarıyer/İstanbul</p>
                <p><strong>E-posta:</strong> info@avukatimdan.com</p>
                <p><strong>Telefon:</strong> +90 (212) 123 45 67</p>
                <p><strong>Mersis No:</strong> 0123456789000001</p>
                <p><strong>Ticaret Sicil No:</strong> İstanbul 123456</p>
                <p><strong>Vergi Dairesi:</strong> Maslak Vergi Dairesi</p>
                <p><strong>Vergi No:</strong> 1234567890</p>
              </div>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">1.2. ALICI BİLGİLERİ</h3>
              <p>
                Alıcı, platformumuza üye olurken verdiği bilgilerle tanımlanır. Sözleşme, sipariş 
                onayı ile birlikte Alıcı tarafından kabul edilmiş sayılır.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">2. Sözleşmenin Konusu</h2>
              <p>
                İşbu sözleşmenin konusu, Alıcı'nın Satıcı'ya ait www.avukatimdan.com internet sitesi 
                üzerinden elektronik ortamda sipariş verdiği aşağıda nitelikleri ve satış fiyatı 
                belirtilen hizmetlerin satışı ve teslimi ile ilgili olarak 6502 sayılı Tüketicinin 
                Korunması Hakkında Kanun ve Mesafeli Sözleşmeler Yönetmeliği hükümleri gereğince 
                tarafların hak ve yükümlülüklerinin belirlenmesidir.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">3. Hizmet Bilgileri</h2>
              
              <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">3.1. Hizmet Türleri</h3>
              <p className="text-sm mb-3">
                Satıcı, bir <strong>dijital hukuk ofisi yazılımı (SaaS)</strong> ve güvenli ödeme altyapısı sağlar.
                Hukuki danışmanlık ve avukatlık hizmetleri doğrudan ilgili avukat tarafından verilir; Satıcı bu hizmetlerin
                tarafı değildir ve hukuki içerik üretmez.
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li><strong>Dijital Ofis Yazılımı:</strong> Dosya, randevu, takvim, taksit ve müvekkil yönetim modülleri (avukat aboneliği).</li>
                <li><strong>Güvenli Ödeme (Escrow) Altyapısı:</strong> Müvekkil ödemelerinin iş tamamlanana kadar güvenli havuzda tutulduğu teknik altyapı.</li>
                <li><strong>İletişim Altyapısı:</strong> Şifreli mesajlaşma, video görüşme ve belge paylaşım araçları.</li>
                <li><strong>Yazılım Aboneliği:</strong> Avukatlar için aylık/yıllık SaaS paketleri (yalnızca yazılım özelliklerini genişletir; sıralamada öncelik sağlamaz).</li>
              </ul>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">3.2. Hizmet Özellikleri</h3>
              <ul className="list-disc pl-6 space-y-2">
                <li>Hizmetler online platform üzerinden sunulmaktadır</li>
                <li>Hizmet süresi ve kapsamı seçilen pakete göre değişmektedir</li>
                <li>Tüm görüşmeler kayıt altına alınmaktadır (onay dahilinde)</li>
                <li>Hizmetler 7/24 platformumuz üzerinden erişilebilir</li>
                <li>Müşteri desteği çalışma saatleri içinde sunulmaktadır</li>
              </ul>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">3.3. Hizmet Bedeli</h3>
              <p>
                Hizmet bedelleri platform üzerinde her hizmet için ayrı ayrı belirtilmektedir. 
                Ödeme sırasında gösterilen toplam tutar, tüm vergiler dahil nihai tutardır.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">4. Ödeme ve Teslimat</h2>
              
              <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">4.1. Ödeme Yöntemleri</h3>
              <ul className="list-disc pl-6 space-y-2">
                <li>Kredi Kartı (Visa, Mastercard, American Express)</li>
                <li>Banka Kartı</li>
                <li>Havale/EFT</li>
                <li>Online ödeme sistemleri (PayPal, vb.)</li>
                <li>Taksit seçenekleri (kredi kartına özel)</li>
              </ul>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">4.2. Hizmet Sunumu</h3>
              <p>
                Hizmetler, ödeme onayını takiben en geç 24 saat içinde aktif hale gelir. Randevulu 
                hizmetler için belirlenen tarih ve saatte hizmet sunulur. Dijital içerikler (raporlar, 
                belgeler vb.) e-posta yoluyla veya platform üzerinden teslim edilir.
              </p>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">4.3. Fatura</h3>
              <p>
                Faturalar elektronik ortamda düzenlenir ve Alıcı'nın kayıtlı e-posta adresine 
                gönderilir. Kağıt fatura talep edilmesi halinde posta ile gönderilir.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">5. Cayma Hakkı</h2>
              
              <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">5.1. Cayma Hakkı Süresi</h3>
              <p>
                Alıcı, hizmetin ifasına başlanmadan önce herhangi bir gerekçe göstermeksizin ve 
                cezai şart ödemeksizin sözleşmeden cayma hakkına sahiptir. Cayma hakkı süresi, 
                sözleşmenin kurulduğu tarihten itibaren 14 (on dört) gündür.
              </p>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">5.2. Cayma Hakkının Kullanılması</h3>
              <p>
                Cayma hakkının kullanılması için bu süre içinde Satıcı'ya yazılı olarak veya 
                kalıcı veri saklayıcısı ile bildirimde bulunulması yeterlidir. Cayma bildirimi 
                aşağıdaki yollarla yapılabilir:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Platform üzerinden "Sipariş İptali" formu ile</li>
                <li>E-posta: iptal@avukatimdan.com</li>
                <li>Telefon: +90 (212) 123 45 67</li>
                <li>Yazılı bildirim (posta veya kargo ile)</li>
              </ul>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">5.3. Cayma Hakkının İstisnaları</h3>
              <p>
                Aşağıdaki durumlarda cayma hakkı kullanılamaz:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Tüketicinin onayı ile ifasına başlanan hizmetler (14 günlük cayma hakkı süresinden önce kullanılan hizmetler)</li>
                <li>Dijital içeriğin tüketiciye sunulması halinde (indirilen raporlar, belgeler vb.)</li>
                <li>Gerçekleştirilmiş video görüşme danışmanlıkları</li>
                <li>Gönderilmiş hukuki görüşler ve raporlar</li>
                <li>Tamamlanmış belge inceleme hizmetleri</li>
              </ul>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">5.4. Cayma Hakkının Sonuçları</h3>
              <p>
                Cayma hakkının kullanılması halinde, tahsil edilen tüm ödemeler cayma bildiriminin 
                Satıcı'ya ulaştığı tarihten itibaren 14 gün içinde Alıcı'ya iade edilir. İade, 
                Alıcı'nın ödeme yaptığı yöntem ile yapılır.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">6. Alıcının Hak ve Yükümlülükleri</h2>
              
              <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">6.1. Alıcının Hakları</h3>
              <ul className="list-disc pl-6 space-y-2">
                <li>Sözleşme öncesi ve sonrası bilgilendirme hakkı</li>
                <li>Cayma hakkı (14 gün)</li>
                <li>Hatalı hizmet sunumu halinde şikâyet ve itiraz hakkı</li>
                <li>Kişisel verilerin korunmasını talep hakkı</li>
                <li>Hizmet kalitesi konusunda geri bildirimde bulunma hakkı</li>
                <li>Müşteri hizmetlerinden destek alma hakkı</li>
              </ul>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">6.2. Alıcının Yükümlülükleri</h3>
              <ul className="list-disc pl-6 space-y-2">
                <li>Kayıt sırasında doğru ve eksiksiz bilgi vermek</li>
                <li>Platform kullanım kurallarına uymak</li>
                <li>Hizmet bedelini zamanında ödemek</li>
                <li>Randevulara zamanında katılmak</li>
                <li>İstenen belgeleri eksiksiz ve zamanında sağlamak</li>
                <li>Avukata karşı saygılı davranmak</li>
                <li>Platform üzerinden paylaşılan bilgilerin doğruluğundan sorumlu olmak</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">7. Satıcının Hak ve Yükümlülükleri</h2>
              
              <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">7.1. Satıcının Hakları</h3>
              <ul className="list-disc pl-6 space-y-2">
                <li>Platform kullanım kurallarını belirleme ve uygulama</li>
                <li>Kurallara uymayan üyelikleri askıya alma veya sonlandırma</li>
                <li>Hizmet bedellerini güncelleme (yeni siparişler için)</li>
                <li>Teknik bakım için platformu geçici olarak kapatma</li>
                <li>Hizmet kapsamını genişletme veya daraltma</li>
              </ul>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">7.2. Satıcının Yükümlülükleri</h3>
              <ul className="list-disc pl-6 space-y-2">
                <li>Hizmetleri eksiksiz ve zamanında sunmak</li>
                <li>Platform güvenliğini sağlamak</li>
                <li>Kişisel verileri korumak</li>
                <li>Müşteri şikâyetlerini değerlendirmek ve çözmek</li>
                <li>Yasal düzenlemelere uymak</li>
                <li>Alıcıyı bilgilendirmek</li>
                <li>Cayma hakkı kapsamında iadeleri yapmak</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">8. Temerrüt ve Hukuki Sonuçları</h2>
              
              <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">8.1. Alıcının Temerrüdü</h3>
              <p>
                Alıcı, hizmet bedelini ödememesi halinde temerrüde düşer. Bu durumda:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Hizmet sunumu durdurulabilir</li>
                <li>Yasal faiz işletilir</li>
                <li>Hesap askıya alınabilir</li>
                <li>Tahsilat için yasal yollara başvurulabilir</li>
              </ul>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">8.2. Satıcının Temerrüdü</h3>
              <p>
                Satıcı, hizmeti sözleşmeye uygun sunmaması halinde temerrüde düşer. Bu durumda 
                Alıcı, sözleşmeyi feshedebilir ve ödediği bedelin iadesini talep edebilir.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">9. Mücbir Sebepler</h2>
              <p>
                Doğal afet, savaş, terör, ayaklanma, işçi-işveren anlaşmazlıkları, internet ve 
                elektrik kesintileri, yasal düzenleme değişiklikleri gibi mücbir sebepler nedeniyle 
                taraflar yükümlülüklerini yerine getiremezse, bu süre boyunca sorumlu tutulamaz. 
                Mücbir sebep 30 günden fazla sürerse, taraflardan her biri sözleşmeyi feshedebilir.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">10. Uyuşmazlık Çözümü</h2>
              
              <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">10.1. Şikâyet ve İtiraz</h3>
              <p>
                Alıcı, hizmetle ilgili şikâyet ve itirazlarını aşağıdaki yollarla iletebilir:
              </p>
              <div className="bg-muted/50 p-4 rounded-lg">
                <p><strong>E-posta:</strong> destek@avukatimdan.com</p>
                <p><strong>Telefon:</strong> +90 (212) 123 45 67 (Çalışma saatleri: 09:00-18:00)</p>
                <p><strong>Platform:</strong> Ayarlar → Destek → Şikâyet Formu</p>
              </div>
              <p className="mt-4">
                Şikâyetler en geç 30 gün içinde değerlendirilerek sonuçlandırılır.
              </p>

              <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">10.2. Tüketici Hakem Heyeti ve Tüketici Mahkemeleri</h3>
              <p>
                İşbu sözleşmeden kaynaklanan uyuşmazlıkların çözümünde, Ticaret Bakanlığı tarafından 
                her yıl Aralık ayında belirlenen parasal sınırlar dâhilinde tüketicinin yerleşim 
                yerinin veya tüketici işleminin yapıldığı yerdeki Tüketici Hakem Heyetleri ile 
                Tüketici Mahkemeleri yetkilidir.
              </p>
              <div className="bg-muted/50 p-4 rounded-lg mt-4">
                <p><strong>2025 Yılı Parasal Sınırlar:</strong></p>
                <ul className="list-disc pl-6 space-y-1 mt-2">
                  <li>İl Tüketici Hakem Heyeti: 0 - 35.000 TL arası</li>
                  <li>İlçe Tüketici Hakem Heyeti: 0 - 20.000 TL arası</li>
                  <li>Bu tutarların üzerindeki uyuşmazlıklar için Tüketici Mahkemeleri yetkilidir</li>
                </ul>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">11. Fikri Mülkiyet Hakları</h2>
              <p>
                Platform üzerindeki tüm içerik, tasarım, yazılım, logo, marka ve diğer fikri mülkiyet 
                hakları Satıcı'ya aittir. Alıcı, bu hakları ihlal etmemeyi kabul eder. Platform 
                üzerinden sunulan hizmetler ve belgeler yalnızca kişisel kullanım içindir.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">12. Gizlilik</h2>
              <p>
                Taraflar, sözleşme kapsamında edindikleri tüm bilgileri gizli tutmayı ve üçüncü 
                kişilerle paylaşmamayı taahhüt eder. Avukat-müvekkil gizliliği ilkesi korunur. 
                Detaylı bilgi için Gizlilik Politikamızı inceleyiniz.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">13. Yürürlük ve Kabul</h2>
              <p>
                Alıcı, işbu sözleşmeyi platform üzerinden onayladığında, sözleşmenin tüm hükümlerini 
                okuduğunu, anladığını ve kabul ettiğini beyan eder. Sözleşme, sipariş onayı ile 
                birlikte yürürlüğe girer.
              </p>
              <p className="mt-4">
                <strong>Sözleşme Tarihi:</strong> {new Date().toLocaleDateString('tr-TR')}
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">14. İletişim</h2>
              <div className="bg-muted/50 p-4 rounded-lg">
                <p><strong>Satıcı Firma:</strong> Avukatımdan Teknoloji A.Ş.</p>
                <p><strong>Adres:</strong> Maslak Mahallesi, Büyükdere Cd. No:123, Sarıyer/İstanbul</p>
                <p><strong>Telefon:</strong> +90 (212) 123 45 67</p>
                <p><strong>E-posta:</strong> info@avukatimdan.com</p>
                <p><strong>Mesai Saatleri:</strong> Pazartesi-Cuma 09:00-18:00</p>
                <p><strong>Web:</strong> www.avukatimdan.com</p>
              </div>
            </section>

            <div className="bg-primary/10 border border-primary/20 p-6 rounded-lg mt-8">
              <p className="text-sm font-semibold mb-2">ONAY</p>
              <p className="text-sm">
                Bu sözleşmeyi okudum, anladım ve elektronik ortamda onaylıyorum. Cayma hakkım ve 
                kullanım koşulları hakkında bilgilendirildim.
              </p>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default DistanceSalesAgreement;