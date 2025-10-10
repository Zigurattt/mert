import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Search, 
  Calendar, 
  User, 
  Star,
  Clock,
  CheckCircle,
  XCircle,
  Video,
  CreditCard,
  Upload,
  Edit
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SafeLegalBackground from "@/components/ui/safe-legal-background";
import SearchForm from "@/components/SearchForm";
import AppointmentCancellation from "@/components/AppointmentCancellation";
import AppointmentRating from "@/components/AppointmentRating";
import DateChangeRequest from "@/components/DateChangeRequest";
import VideoMeetingLink from "@/components/VideoMeetingLink";
import PaymentModal from "@/components/PaymentModal";
import { ClientSidebar } from "@/components/ClientSidebar";
import CaseListingForm from "@/components/CaseListingForm";
import CaseListings from "@/components/CaseListings";
import CaseApplications from "@/components/CaseApplications";
import { NotificationSystem, CaseTracker, PaymentIntegration } from "@/components/DashboardExtensions";

const ClientDashboard = () => {
  const [activeTab, setActiveTab] = useState("case-listings");
  const [showCancellation, setShowCancellation] = useState<number | null>(null);
  const [showRating, setShowRating] = useState<number | null>(null);
  const [showDateChange, setShowDateChange] = useState<number | null>(null);
  const [showPayment, setShowPayment] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null);

  const mockData = {
    profile: {
      name: "Ayşe Yılmaz",
      email: "ayse.yilmaz@email.com",
      phone: "+90 555 123 4567",
      avatar: ""
    },
    appointments: [
      {
        id: 1,
        lawyer: "Av. Mehmet Demir",
        specialization: "Ceza Hukuku",
        service: "Ceza Davası Danışmanlığı",
        date: "25 Aralık 2024",
        time: "14:00",
        status: "confirmed",
        amount: "1.500₺",
        rating: null,
        meetingUrl: "https://meet.example.com/abc123",
        cancellationRight: true
      },
      {
        id: 2,
        lawyer: "Av. Fatma Kaya",
        specialization: "Aile Hukuku",
        service: "Boşanma Süreci",
        date: "20 Aralık 2024",
        time: "10:00",
        status: "completed",
        amount: "2.000₺",
        rating: 5,
        meetingUrl: "https://meet.example.com/xyz789",
        cancellationRight: false
      }
    ],
    recentSearches: [
      "Boşanma Avukatı - İstanbul",
      "Ceza Avukatı - Ankara",
      "İş Hukuku - İzmir"
    ],
    meetings: [
      {
        id: 1,
        title: "Ceza Davası Danışmanlığı",
        lawyer: "Av. Mehmet Demir",
        date: "25 Aralık 2024",
        time: "14:00",
        status: "scheduled",
        meetingUrl: "https://meet.example.com/abc123"
      }
    ]
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-yellow-500";
      case "confirmed": return "bg-blue-500";
      case "completed": return "bg-green-500";
      case "cancelled": return "bg-red-500";
      default: return "bg-gray-500";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending": return "Bekliyor";
      case "confirmed": return "Onaylandı";
      case "completed": return "Tamamlandı";
      case "cancelled": return "İptal";
      default: return "Bilinmiyor";
    }
  };

  return (
    <SafeLegalBackground className="min-h-screen">
      <div className="min-h-screen bg-transparent flex flex-col">
        <Header />
        <div className="flex min-h-screen w-full">
          <ClientSidebar activeTab={activeTab} setActiveTab={setActiveTab} />
          <div className="flex-1 flex flex-col">
            <div className="container mx-auto px-4 py-8 flex-1">
        {/* Dashboard Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Müvekkil Dashboard
          </h1>
          <p className="text-muted-foreground">
            Hoş geldiniz, {mockData.profile.name}
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <Calendar className="w-5 h-5 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">Toplam Randevu</p>
                  <p className="text-2xl font-bold">{mockData.appointments.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <div>
                  <p className="text-sm text-muted-foreground">Tamamlanan</p>
                  <p className="text-2xl font-bold">
                    {mockData.appointments.filter(a => a.status === "completed").length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <Clock className="w-5 h-5 text-blue-500" />
                <div>
                  <p className="text-sm text-muted-foreground">Yaklaşan</p>
                  <p className="text-2xl font-bold">
                    {mockData.appointments.filter(a => a.status === "confirmed").length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Dashboard Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-8">
            <TabsTrigger value="case-listings">Dava İlanlarım</TabsTrigger>
            <TabsTrigger value="caseListing">İlan Oluştur</TabsTrigger>
            <TabsTrigger value="applications">Başvurular</TabsTrigger>
            <TabsTrigger value="notifications">Bildirimler</TabsTrigger>
            <TabsTrigger value="case-tracker">Dava Takip</TabsTrigger>
            <TabsTrigger value="payments">Ödemeler</TabsTrigger>
            <TabsTrigger value="search">Avukat Ara</TabsTrigger>
            <TabsTrigger value="appointments">Randevularım</TabsTrigger>
          </TabsList>

          <TabsContent value="case-listings" className="mt-6">
            <CaseListings userType="client" />
          </TabsContent>

          <TabsContent value="caseListing" className="mt-6">
            <CaseListingForm />
          </TabsContent>

          <TabsContent value="applications" className="mt-6">
            <CaseApplications />
          </TabsContent>

          <TabsContent value="notifications" className="mt-6">
            <NotificationSystem />
          </TabsContent>

          <TabsContent value="case-tracker" className="mt-6">
            <CaseTracker />
          </TabsContent>

          <TabsContent value="payments" className="mt-6">
            <PaymentIntegration />
          </TabsContent>

          <TabsContent value="search" className="mt-6">
            <div className="space-y-6">
              {/* Search Section */}
              <Card>
                <CardHeader>
                  <CardTitle>Avukat Arama & Randevu</CardTitle>
                  <CardDescription>
                    İhtiyacınıza uygun avukatı bulun ve hemen randevu alın
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <SearchForm />
                  <div className="mt-6">
                    <Button 
                      onClick={() => window.location.href = '/avukat-ara'}
                      className="w-full"
                    >
                      Gelişmiş Avukat Arama ve Randevu Alma
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Recent Searches */}
              <Card>
                <CardHeader>
                  <CardTitle>Son Aramalarım</CardTitle>
                  <CardDescription>
                    Daha önce aradığınız avukat türleri
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {mockData.recentSearches.map((search, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-secondary rounded-lg">
                        <div className="flex items-center space-x-3">
                          <Search className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm">{search}</span>
                        </div>
                        <Button variant="ghost" size="sm">
                          Tekrar Ara
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="appointments" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Randevularım</CardTitle>
                <CardDescription>
                  Tüm randevu geçmişiniz ve yaklaşan randevularınız
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockData.appointments.map((appointment) => (
                    <div key={appointment.id} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h3 className="font-medium">{appointment.lawyer}</h3>
                          <p className="text-sm text-muted-foreground">{appointment.specialization}</p>
                        </div>
                        <Badge className={`${getStatusColor(appointment.status)} text-white`}>
                          {getStatusText(appointment.status)}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Hizmet</p>
                          <p className="font-medium">{appointment.service}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Tarih & Saat</p>
                          <p className="font-medium">{appointment.date} - {appointment.time}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Ücret</p>
                          <p className="font-medium text-primary">{appointment.amount}</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between mt-4">
                        <div className="flex items-center space-x-2">
                          {appointment.status === "completed" && appointment.rating && (
                            <div className="flex items-center space-x-1">
                              <span className="text-sm text-muted-foreground">Değerlendirme:</span>
                              <div className="flex">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`w-4 h-4 ${
                                      i < appointment.rating! ? "text-yellow-400 fill-current" : "text-gray-300"
                                    }`}
                                  />
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                        
                        <div className="flex flex-wrap gap-2">
                          {appointment.status === "completed" && !appointment.rating && (
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => setShowRating(appointment.id)}
                            >
                              <Star className="w-4 h-4 mr-1" />
                              Değerlendir
                            </Button>
                          )}
                          {appointment.status === "confirmed" && (
                            <>
                              <Button 
                                size="sm" 
                                className="bg-green-600 hover:bg-green-700"
                                onClick={() => window.open(appointment.meetingUrl, '_blank')}
                              >
                                <Video className="w-4 h-4 mr-1" />
                                Video Bağlantı
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => setShowDateChange(appointment.id)}
                              >
                                <Calendar className="w-4 h-4 mr-1" />
                                Tarih Değiştir
                              </Button>
                              {appointment.cancellationRight && (
                                <Button 
                                  size="sm" 
                                  variant="destructive"
                                  onClick={() => setShowCancellation(appointment.id)}
                                >
                                  <XCircle className="w-4 h-4 mr-1" />
                                  İptal Et
                                </Button>
                              )}
                            </>
                          )}
                          {appointment.status === "confirmed" && (
                            <Button 
                              size="sm" 
                              className="bg-blue-600 hover:bg-blue-700"
                            >
                              <CreditCard className="w-4 h-4 mr-1" />
                              Ödeme Detayları
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="meetings" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Toplantılarım</CardTitle>
                <CardDescription>
                  Video toplantı linkleriniz ve geçmiş toplantılarınız
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockData.meetings.map((meeting) => (
                    <VideoMeetingLink
                      key={meeting.id}
                      appointmentId={meeting.id.toString()}
                      meetingUrl={meeting.meetingUrl}
                      appointmentDate={meeting.date}
                      appointmentTime={meeting.time}
                      lawyerName={meeting.lawyer}
                      displayName="Ayşe Yılmaz"
                      userRole="client"
                      status={meeting.status as "scheduled" | "active" | "completed"}
                    />
                  ))}
                  {mockData.meetings.length === 0 && (
                    <div className="text-center py-12">
                      <Video className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">Henüz toplantınız bulunmuyor</p>
                      <Button className="mt-4 bg-primary hover:bg-primary/90">
                        Yeni Randevu Al
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="profile" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Profil Bilgileri</CardTitle>
                <CardDescription>
                  Hesap bilgilerinizi görüntüleyin ve güncelleyin
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6 max-w-md">
                  {/* Profile Picture */}
                  <div className="flex items-center space-x-4">
                    <Avatar className="w-20 h-20">
                      <AvatarImage src={mockData.profile.avatar} />
                      <AvatarFallback className="text-lg">
                        {mockData.profile.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div className="space-y-2">
                      <Button variant="outline" size="sm">
                        <Upload className="w-4 h-4 mr-2" />
                        Fotoğraf Yükle
                      </Button>
                      <p className="text-xs text-muted-foreground">
                        JPG, PNG veya GIF (max 5MB)
                      </p>
                    </div>
                  </div>

                  {/* Profile Form */}
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Ad Soyad</label>
                      <div className="flex space-x-2 mt-1">
                        <Input value={mockData.profile.name} className="flex-1" />
                        <Button variant="outline" size="icon">
                          <Edit className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">E-posta</label>
                      <Input value={mockData.profile.email} className="mt-1" disabled />
                      <p className="text-xs text-muted-foreground mt-1">
                        E-posta adresi değiştirilemez
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Telefon</label>
                      <div className="flex space-x-2 mt-1">
                        <Input value={mockData.profile.phone} className="flex-1" />
                        <Button variant="outline" size="icon">
                          <Edit className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    <Button className="w-full bg-primary hover:bg-primary/90">
                      Bilgileri Güncelle
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
            </div>
          </div>
        </div>
        <Footer />
      </div>

      {/* Modals */}
      {showCancellation && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <AppointmentCancellation
            appointmentId={showCancellation}
            lawyerName={mockData.appointments.find(a => a.id === showCancellation)?.lawyer || ""}
            appointmentDate={mockData.appointments.find(a => a.id === showCancellation)?.date + " - " + mockData.appointments.find(a => a.id === showCancellation)?.time || ""}
            onCancel={() => {
              // Handle cancellation logic
              console.log("Appointment cancelled");
            }}
            onClose={() => setShowCancellation(null)}
          />
        </div>
      )}

      {showRating && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <AppointmentRating
            appointmentId={showRating}
            lawyerName={mockData.appointments.find(a => a.id === showRating)?.lawyer || ""}
            onSubmit={(rating, comment) => {
              // Handle rating submission
              console.log("Rating submitted:", { rating, comment });
            }}
            onClose={() => setShowRating(null)}
          />
        </div>
      )}

      {showDateChange && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <DateChangeRequest
            appointmentId={showDateChange}
            currentDate={mockData.appointments.find(a => a.id === showDateChange)?.date || ""}
            currentTime={mockData.appointments.find(a => a.id === showDateChange)?.time || ""}
            lawyerName={mockData.appointments.find(a => a.id === showDateChange)?.lawyer || ""}
            onSubmit={(newDate, newTime) => {
              // Handle date change request
              console.log("Date change requested:", { newDate, newTime });
            }}
            onClose={() => setShowDateChange(null)}
          />
        </div>
      )}

      {showPayment && selectedAppointment && (
        <PaymentModal
          appointmentDetails={selectedAppointment}
          onPaymentSuccess={() => {
            setShowPayment(false);
            setSelectedAppointment(null);
          }}
          onClose={() => {
            setShowPayment(false);
            setSelectedAppointment(null);
          }}
        />
      )}
    </SafeLegalBackground>
  );
};

export default ClientDashboard;