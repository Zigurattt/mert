import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Silk from "@/components/ui/silk";

const TermsOfService = () => {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="fixed inset-0 w-full h-full -z-10">
        <Silk speed={2} scale={1.5} color="#1e293b" noiseIntensity={0.5} rotation={0} />
      </div>

      <div className="relative z-10 min-h-screen bg-transparent flex flex-col">
        <Header />

        <div className="container mx-auto px-4 pt-24 pb-12 flex-1">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl font-bold text-foreground mb-2">Kullanım Sözleşmesi</h1>
            <p className="text-sm text-muted-foreground mb-8">Son güncelleme: 12 Nisan 2026 | Yürürlük tarihi: 12 Nisan 2026</p>

            <div className="prose prose-lg max-w-none text-muted-foreground space-y-8">
              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">1. Taraflar ve Konu</h2>
                <p>
                  İşbu Kullanım Sözleşmesi ("Sözleşme"), Türkiye Cumhuriyeti kanunlarına göre kurulmuş
                  <strong> Avukatımdan Teknoloji A.Ş.</strong> ("Şirket", "Platform") ile Avukatımdan
                  platformunu kullanan tüm gerçek ve tüzel kişiler ("Kullanıcı") arasında, 6098 sayılı
                  Türk Borçlar Kanunu ve 6563 sayılı Elektronik Ticaretin Düzenlenmesi Hakkında Kanun
                  hükümleri çerçevesinde akdedilmiştir.
                </p>
                <p className="mt-3">
                  Platform'a erişim sağlayarak, hesap oluşturarak veya herhangi bir hizmeti kullanarak
                  işbu Sözleşme'nin tüm hükümlerini okuduğunuzu, anladığınızı ve kabul ettiğinizi beyan
                  ve taahhüt etmiş sayılırsınız.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">2. Tanımlar</h2>
                <ul className="list-disc pl-6 space-y-2">
                  <li><strong>Platform:</strong> www.avukatimdan.com alan adı üzerinden erişilebilen web uygulaması, mobil uygulamalar ve tüm alt hizmetler.</li>
                  <li><strong>Avukat Kullanıcı:</strong> Türkiye Barolar Birliği'ne kayıtlı, aktif baro üyeliği bulunan ve Platform üzerinden hukuki hizmet sunan avukatlar.</li>
                  <li><strong>Müvekkil Kullanıcı:</strong> Platform üzerinden bir avukata erişmek isteyen ve dijital ofis araçlarını kullanan gerçek veya tüzel kişiler.</li>
                  <li><strong>Escrow Sistemi:</strong> Avukatın talimatıyla müvekkilden tahsil edilen ücretin, iş tamamlanana kadar güvenli ödeme altyapısında tutulduğu teknik mekanizma.</li>
                  <li><strong>Yazılım ve Güvenli Ödeme Hizmet Bedeli:</strong> Platform tarafından sunulan dijital ofis yazılımı, güvenli ödeme altyapısı ve sunucu hizmetleri karşılığında tahsil edilen %12 oranındaki teknik hizmet bedelidir. Bu bedel, 1136 sayılı Avukatlık Kanunu m.48 anlamında bir "iş getirme/aracılık ücreti" değildir.</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">3. Platform'un Hukuki Niteliği</h2>
                <p>
                  Avukatımdan, 1136 sayılı Avukatlık Kanunu, TBB Meslek Kuralları ve Avukatlık Reklam Yasağı
                  Yönetmeliği çerçevesinde avukatlık hizmeti sunmaz, avukat–müvekkil arasında <strong>aracılık etmez</strong>
                  ve hiçbir avukatı diğerinin önüne geçirecek şekilde tanıtmaz. Platform; avukatlara yönelik bir
                  <strong> dijital ofis ve hukuki yazılım (SaaS) hizmeti</strong> ile, müvekkillere yönelik bir
                  <strong> bilgilendirme ve iletişim altyapısı</strong> sunar. Bu kapsamda Platform:
                </p>
                <ul className="list-disc pl-6 space-y-2 mt-3">
                  <li>Hukuki danışmanlık veya avukatlık hizmeti vermez; hukuki görüş üretmez.</li>
                  <li>Avukat–müvekkil sözleşmesinin tarafı değildir; vekâlet ilişkisi yalnızca taraflar arasında AAÜT çerçevesinde kurulur.</li>
                  <li>Avukatların mesleki performansı, davanın kabulü veya sonuçlarından sorumlu tutulamaz.</li>
                  <li>Avukatları listelemede tarafsızlık esastır; ücretli "öne çıkarma", "premium sıralama" veya sponsorlu yerleştirme uygulanmaz. Premium abonelikler yalnızca yazılım özelliklerini (AI kullanımı, depolama vb.) genişletir.</li>
                  <li>Müvekkil ücretinden pay/komisyon almaz; yalnızca yazılım ve güvenli ödeme altyapısı için sabit oranlı teknik hizmet bedeli tahsil eder.</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">4. Üyelik ve Hesap Güvenliği</h2>
                <h3 className="text-xl font-semibold text-foreground mb-3">4.1. Üyelik Koşulları</h3>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Müvekkil üyeliği için 18 yaşını doldurmuş olmak gereklidir.</li>
                  <li>Avukat üyeliği için Türkiye Barolar Birliği'ne kayıtlı ve aktif baro üyeliğinin bulunması zorunludur.</li>
                  <li>Kayıt sırasında verilen tüm bilgilerin doğru, güncel ve eksiksiz olması gerekmektedir.</li>
                  <li>Her kullanıcı yalnızca bir hesap oluşturabilir.</li>
                </ul>

                <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">4.2. Avukat Doğrulama Süreci</h3>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Baro sicil belgesi ve kimlik doğrulaması zorunludur.</li>
                  <li>Diploma ve mesleki yeterlilik belgeleri sisteme yüklenmelidir.</li>
                  <li>Doğrulama süreci en fazla 5 iş günü içinde tamamlanır.</li>
                  <li>Doğrulanmayan hesaplar hizmet sunamaz.</li>
                </ul>

                <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">4.3. Hesap Güvenliği</h3>
                <p>
                  Kullanıcılar hesap bilgilerinin ve şifrelerinin güvenliğinden bizzat sorumludur.
                  İki faktörlü kimlik doğrulama (2FA) kullanılması önerilir. Yetkisiz erişim şüphesi
                  durumunda derhal Platform'a bildirilmelidir.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">5. Kullanıcı Yükümlülükleri</h2>
                <h3 className="text-xl font-semibold text-foreground mb-3">5.1. Genel Yükümlülükler</h3>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Platform'u yalnızca yasal amaçlarla kullanmak.</li>
                  <li>Diğer kullanıcıların haklarına saygı göstermek.</li>
                  <li>Yanıltıcı, sahte veya aldatıcı bilgi paylaşmamak.</li>
                  <li>Platform'un teknik altyapısına zarar verecek eylemlerden kaçınmak.</li>
                  <li>Fikri mülkiyet haklarını ihlal etmemek.</li>
                  <li>Spam, zararlı yazılım veya istenmeyen içerik paylaşmamak.</li>
                </ul>

                <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">5.2. Avukat Kullanıcı Özel Yükümlülükleri</h3>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Avukatlık Kanunu ve meslek kurallarına uygun davranmak.</li>
                  <li>Baro üyeliğindeki değişiklikleri derhal bildirmek.</li>
                  <li>Müvekkil bilgilerinin gizliliğini korumak.</li>
                  <li>Belirlenen randevu saatlerine uymak.</li>
                  <li>Hizmet bedellerini dürüst ve şeffaf belirlemek.</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">6. Ödeme Koşulları ve Escrow Sistemi</h2>
                <h3 className="text-xl font-semibold text-foreground mb-3">6.1. Ödeme Sistemi</h3>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Tüm ödemeler Platform'un güvenli ödeme altyapısı üzerinden gerçekleştirilir.</li>
                  <li>Kabul edilen ödeme yöntemleri: kredi kartı, banka kartı, havale/EFT.</li>
                  <li>Tüm fiyatlar KDV dahildir (aksi belirtilmedikçe).</li>
                </ul>

                <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">6.2. Escrow (Güvenli Ödeme) Sistemi</h3>
                <p>
                  Hizmet bedeli, müvekkil tarafından ödendikten sonra Platform'un güvenli hesabında
                  tutulur. Hizmetin tamamlanması ve müvekkil onayının ardından avukata aktarılır.
                  Uyuşmazlık halinde Platform arabuluculuk yapar.
                </p>

                <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">6.3. Yazılım ve Güvenli Ödeme Hizmet Bedeli</h3>
                <p>
                  Platform, müvekkilden tahsil edilen tutar üzerinden <strong>%12 oranında</strong> "Yazılım ve Güvenli
                  Ödeme Hizmet Bedeli" alır. Bu bedel; dijital ofis yazılımı kullanımı, güvenli ödeme (escrow)
                  altyapısı, sunucu, KVKK uyumlu veri saklama ve teknik destek karşılığıdır. Avukatlık Kanunu m.48
                  anlamında "iş getirme" ya da "aracılık" payı değildir; avukatın kazancından kesilen bir komisyon
                  niteliği taşımaz. Oran değişiklikleri en az 30 gün öncesinden duyurulur.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">7. İptal ve İade Politikası</h2>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Randevu saatinden <strong>24 saat öncesine</strong> kadar ücretsiz iptal yapılabilir.</li>
                  <li>24 saat içindeki iptallerde hizmet bedelinin %25'i ceza olarak kesilir.</li>
                  <li>Avukatın randevuya katılmaması halinde ödeme tamamen iade edilir.</li>
                  <li>Hizmet başladıktan sonra iade talepleri, hizmetin ilerleme durumuna göre değerlendirilir.</li>
                  <li>İade işlemleri en geç 14 iş günü içinde tamamlanır.</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">8. Fikri Mülkiyet Hakları</h2>
                <p>
                  Platform'da yer alan yazılım, tasarım, metin, grafik, logo, ikon, görsel ve işitsel
                  materyal dahil ancak bunlarla sınırlı olmamak üzere tüm içerik ve materyaller,
                  5846 sayılı Fikir ve Sanat Eserleri Kanunu ve ilgili uluslararası mevzuat kapsamında
                  Şirket'in fikri mülkiyetindedir. Yazılı izin olmaksızın çoğaltılamaz, dağıtılamaz,
                  değiştirilemez veya ticari amaçla kullanılamaz.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">9. Gizlilik, Veri Koruma ve Çerez Kullanımı</h2>
                <p>
                  Kullanıcı verilerinin toplanması, işlenmesi ve korunması{" "}
                  <a href="/gizlilik-politikasi" className="text-primary hover:underline">Gizlilik Politikamız</a>{" "}
                  kapsamında düzenlenmiştir. Platform, 6698 sayılı Kişisel Verilerin Korunması Kanunu
                  (KVKK) ve ilgili mevzuata tam uyum sağlamaktadır.
                </p>
                <p className="mt-3">
                  Platform çerez kullanımında KVKK Kurulu'nun "Çerez Uygulamaları Hakkında Rehber"
                  ilkelerine uyar. Çerez tercihleri <strong>12 ayda bir</strong> yenilenir ve kullanıcı
                  onayı tarih, kategori ve tarayıcı bilgisi ile kayıt altına alınır. Detaylı bilgi için{" "}
                  <a href="/cerez-politikasi" className="text-primary hover:underline">Çerez Politikamızı</a>{" "}
                  inceleyebilirsiniz.
                </p>
                <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">9.1. Veri Saklama Süreleri</h3>
                <ul className="list-disc pl-6 space-y-2">
                  <li><strong>Çerez onayları:</strong> 12 ay (sonra yeniden sorulur)</li>
                  <li><strong>Trafik logları:</strong> 2 yıl (5651 sayılı Kanun)</li>
                  <li><strong>Finansal veriler:</strong> 10 yıl (VUK m.253)</li>
                  <li><strong>Kimlik ve iletişim:</strong> Üyelik + 10 yıl (TTK m.82)</li>
                  <li><strong>Analitik çerez verileri:</strong> 13 ay</li>
                  <li><strong>Pazarlama çerez verileri:</strong> Maks. 12 ay</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">10. Sorumluluk Sınırlamaları</h2>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Şirket, avukatların sundukları hizmetlerin kalitesi, doğruluğu veya hukuki sonuçları konusunda herhangi bir sorumluluk kabul etmez.</li>
                  <li>Platform üzerinden yürütülen hukuki işlemlerin sonuçlarından avukat ve müvekkil müştereken sorumludur.</li>
                  <li>Şirket, mücbir sebeplerden (doğal afet, savaş, pandemi, teknik arıza vb.) kaynaklanan hizmet kesintilerinden sorumlu tutulamaz.</li>
                  <li>Şirket'in toplam sorumluluğu, ilgili işlem bedelini aşamaz.</li>
                  <li>Kullanıcının Platform dışında gerçekleştirdiği işlemlerden Şirket sorumlu değildir.</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">11. Hesap Askıya Alma ve İptal</h2>
                <h3 className="text-xl font-semibold text-foreground mb-3">11.1. Şirket Tarafından</h3>
                <p>Şirket, aşağıdaki durumlarda kullanıcı hesaplarını geçici veya kalıcı olarak askıya alabilir veya kapatabilir:</p>
                <ul className="list-disc pl-6 space-y-2 mt-2">
                  <li>Sözleşme hükümlerinin ihlali</li>
                  <li>Sahte veya yanıltıcı bilgi verilmesi</li>
                  <li>Yasadışı faaliyet tespiti</li>
                  <li>Diğer kullanıcıların haklarını ihlal eden davranışlar</li>
                  <li>Platform güvenliğini tehdit eden eylemler</li>
                </ul>

                <h3 className="text-xl font-semibold text-foreground mb-3 mt-4">11.2. Kullanıcı Tarafından</h3>
                <p>
                  Kullanıcılar hesaplarını istedikleri zaman kapatabilir. Devam eden işlemlerin
                  tamamlanması beklenir. Hesap kapatma talebi 7 iş günü içinde işleme alınır.
                  Yasal saklama yükümlülükleri saklıdır.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">12. Uyuşmazlık Çözümü</h2>
                <p>
                  İşbu Sözleşme'den doğan uyuşmazlıklar öncelikle Platform'un iç uyuşmazlık çözüm
                  mekanizması ile çözülmeye çalışılır. Çözülemeyen uyuşmazlıklarda 6502 sayılı
                  Tüketicinin Korunması Hakkında Kanun'un ilgili hükümleri uygulanır.
                </p>
                <ul className="list-disc pl-6 space-y-2 mt-3">
                  <li>Tüketici uyuşmazlıklarında il ve ilçe tüketici hakem heyetleri yetkilidir.</li>
                  <li>Hakem heyeti sınırlarını aşan uyuşmazlıklarda <strong>İstanbul Mahkemeleri ve İcra Daireleri</strong> yetkilidir.</li>
                  <li>Uygulanacak hukuk: Türkiye Cumhuriyeti hukukudur.</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">12.A TBB Reklam Yasağı Uyumluluğu (Avukat Kullanıcılar)</h2>
                <p>
                  Avukat Kullanıcı, Platform'a yüklediği tüm metinlerin (profil, biyografi, isim,
                  mesajlar, başvuru/ön değerlendirme yazışmaları) <strong>Türkiye Barolar Birliği
                  Meslek Kuralları</strong> ve <strong>Avukatlık Reklam Yasağı Yönetmeliği
                  (9 Ağustos 2024 güncel)</strong>'ne uygun olduğunu kabul ve taahhüt eder.
                </p>
                <p className="mt-3">
                  Avukat Kullanıcı; "eski savcı / emekli hakim / eski noter / eski milletvekili"
                  gibi geçmiş kamu görevi unvanlarını, "referanslar / başarı oranı / kazandığı dava
                  istatistikleri", "en iyi / garanti / %100 kazanç / lider avukat" türü iddiaları
                  ve müvekkil isim/bilgilerini paylaşamaz.
                </p>
                <p className="mt-3">
                  Platform; bu yasakları ihlal eden ifadeleri otomatik filtreler (client + server
                  düzeyinde regex tabanlı engelleme) aracılığıyla engelleme hakkına sahiptir. Bu
                  teknik filtreler, Avukat Kullanıcı'nın kendi disiplin sorumluluğunu ortadan
                  kaldırmaz; nihai sorumluluk Avukat Kullanıcı'ya aittir. Platform ayrıca avukat
                  sıralamasında ücretli öne çıkarma uygulamaz; sıralama tarafsız (günlük rotasyon
                  / alfabetik / mesafe) kriterlerle yapılır.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">13. Sözleşme Değişiklikleri</h2>
                <p>
                  Şirket, işbu Sözleşme'yi tek taraflı olarak değiştirme hakkını saklı tutar.
                  Değişiklikler, yürürlüğe girmeden en az <strong>30 gün</strong> önce Platform
                  üzerinden ve kayıtlı e-posta adresi aracılığıyla duyurulur. Değişiklik sonrası
                  Platform'u kullanmaya devam eden Kullanıcı, yeni hükümleri kabul etmiş sayılır.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">14. Yürürlük</h2>
                <p>
                  İşbu Sözleşme, Kullanıcı'nın Platform'a üye olması veya Platform'u kullanmaya başlaması
                  ile yürürlüğe girer ve hesap kapatılana kadar yürürlükte kalır. Hesap kapatılsa dahi
                  gizlilik, fikri mülkiyet ve sorumluluk sınırlamalarına ilişkin hükümler geçerliliğini
                  korur.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-4">15. İletişim</h2>
                <div className="bg-card/50 backdrop-blur-sm border border-border p-4 rounded-lg">
                  <p><strong>Şirket:</strong> Avukatımdan Teknoloji A.Ş.</p>
                  <p><strong>Adres:</strong> Maslak Mahallesi, Büyükdere Cd. No:123, Sarıyer/İstanbul</p>
                  <p><strong>E-posta:</strong> legal@avukatimdan.com</p>
                  <p><strong>Telefon:</strong> +90 (212) 123 45 67</p>
                  <p><strong>KEP:</strong> avukatimdan@hs03.kep.tr</p>
                  <p><strong>Mersis No:</strong> 0123456789000001</p>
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

export default TermsOfService;
