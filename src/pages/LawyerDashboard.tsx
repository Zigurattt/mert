import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  User, 
  Briefcase, 
  Calendar, 
  CreditCard, 
  Settings,
  Plus,
  Clock,
  CheckCircle,
  XCircle
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const LawyerDashboard = () => {
  const [activeTab, setActiveTab] = useState("overview");

  const mockData = {
    profile: {
      name: "Av. Mehmet Demir",
      baroNo: "İstanbul Barosu / 12345",
      specializations: ["Ceza Hukuku", "Aile Hukuku"],
      experience: "8 yıl",
      plan: "Profesyonel"
    },
    stats: {
      totalAppointments: 24,
      completedAppointments: 18,
      pendingAppointments: 3,
      monthlyEarnings: "12.500₺"
    },
    appointments: [
      {
        id: 1,
        client: "Ahmet Y.",
        service: "Boşanma Danışmanlığı",
        date: "25 Aralık 2024",
        time: "14:00",
        status: "pending",
        amount: "1.500₺"
      },
      {
        id: 2,
        client: "Fatma K.",
        service: "Ceza Davası Temsili",
        date: "26 Aralık 2024",
        time: "10:00",
        status: "confirmed",
        amount: "3.000₺"
      }
    ],
    services: [
      {
        id: 1,
        name: "Boşanma Danışmanlığı",
        price: "1.500₺",
        duration: "60 dk",
        active: true
      },
      {
        id: 2,
        name: "Ceza Davası Temsili",
        price: "3.000₺",
        duration: "90 dk",
        active: true
      }
    ]
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-yellow-500";
      case "confirmed": return "bg-green-500";
      case "cancelled": return "bg-red-500";
      default: return "bg-gray-500";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending": return "Bekliyor";
      case "confirmed": return "Onaylandı";
      case "cancelled": return "İptal";
      default: return "Bilinmiyor";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="container mx-auto px-4 py-8">
        {/* Dashboard Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Avukat Dashboard
          </h1>
          <p className="text-muted-foreground">
            Hoş geldiniz, {mockData.profile.name}
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <Calendar className="w-5 h-5 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">Toplam Randevu</p>
                  <p className="text-2xl font-bold">{mockData.stats.totalAppointments}</p>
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
                  <p className="text-2xl font-bold">{mockData.stats.completedAppointments}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <Clock className="w-5 h-5 text-yellow-500" />
                <div>
                  <p className="text-sm text-muted-foreground">Bekleyen</p>
                  <p className="text-2xl font-bold">{mockData.stats.pendingAppointments}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <CreditCard className="w-5 h-5 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">Aylık Kazanç</p>
                  <p className="text-2xl font-bold">{mockData.stats.monthlyEarnings}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Dashboard Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Genel Bakış</TabsTrigger>
            <TabsTrigger value="appointments">Randevular</TabsTrigger>
            <TabsTrigger value="services">Hizmetler</TabsTrigger>
            <TabsTrigger value="calendar">Takvim</TabsTrigger>
            <TabsTrigger value="profile">Profil</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Appointments */}
              <Card>
                <CardHeader>
                  <CardTitle>Son Randevular</CardTitle>
                  <CardDescription>
                    Yaklaşan ve bekleyen randevularınız
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {mockData.appointments.map((appointment) => (
                      <div key={appointment.id} className="flex items-center justify-between p-4 bg-secondary rounded-lg">
                        <div>
                          <p className="font-medium">{appointment.client}</p>
                          <p className="text-sm text-muted-foreground">{appointment.service}</p>
                          <p className="text-sm text-muted-foreground">{appointment.date} - {appointment.time}</p>
                        </div>
                        <div className="text-right">
                          <Badge className={`${getStatusColor(appointment.status)} text-white`}>
                            {getStatusText(appointment.status)}
                          </Badge>
                          <p className="text-sm font-medium mt-1">{appointment.amount}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Profile Summary */}
              <Card>
                <CardHeader>
                  <CardTitle>Profil Özeti</CardTitle>
                  <CardDescription>
                    Hesap bilgileriniz ve paket durumu
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3">
                      <User className="w-5 h-5 text-primary" />
                      <div>
                        <p className="font-medium">{mockData.profile.name}</p>
                        <p className="text-sm text-muted-foreground">{mockData.profile.baroNo}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <Briefcase className="w-5 h-5 text-primary" />
                      <div>
                        <p className="font-medium">Uzmanlık Alanları</p>
                        <p className="text-sm text-muted-foreground">
                          {mockData.profile.specializations.join(", ")}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">Aktif Paket</p>
                        <Badge className="bg-primary text-primary-foreground">
                          {mockData.profile.plan}
                        </Badge>
                      </div>
                      <Button variant="outline" size="sm">
                        Paketi Yükselt
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="appointments" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Tüm Randevular</CardTitle>
                <CardDescription>
                  Randevu taleplerinizi yönetin
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockData.appointments.map((appointment) => (
                    <div key={appointment.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">{appointment.client}</p>
                        <p className="text-sm text-muted-foreground">{appointment.service}</p>
                        <p className="text-sm text-muted-foreground">{appointment.date} - {appointment.time}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge className={`${getStatusColor(appointment.status)} text-white`}>
                          {getStatusText(appointment.status)}
                        </Badge>
                        <p className="font-medium">{appointment.amount}</p>
                        {appointment.status === "pending" && (
                          <div className="space-x-2">
                            <Button size="sm" className="bg-green-500 hover:bg-green-600">
                              Onayla
                            </Button>
                            <Button size="sm" variant="outline">
                              Ertele
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="services" className="mt-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Hizmetlerim</CardTitle>
                  <CardDescription>
                    Sunduğunuz hizmetleri yönetin
                  </CardDescription>
                </div>
                <Button className="bg-primary hover:bg-primary/90">
                  <Plus className="w-4 h-4 mr-2" />
                  Yeni Hizmet Ekle
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockData.services.map((service) => (
                    <div key={service.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">{service.name}</p>
                        <p className="text-sm text-muted-foreground">Süre: {service.duration}</p>
                      </div>
                      <div className="flex items-center space-x-4">
                        <p className="font-bold text-primary">{service.price}</p>
                        <Badge variant={service.active ? "default" : "secondary"}>
                          {service.active ? "Aktif" : "Pasif"}
                        </Badge>
                        <Button variant="outline" size="sm">
                          Düzenle
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="calendar" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Takvim Yönetimi</CardTitle>
                <CardDescription>
                  Müsait olduğunuz saatleri ayarlayın
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">Takvim özelliği yakında eklenecek</p>
                  <Button className="mt-4 bg-primary hover:bg-primary/90">
                    Müsaitlik Ayarla
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="profile" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Profil Bilgileri</CardTitle>
                <CardDescription>
                  Hesap bilgilerinizi güncelleyin
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <Settings className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">Profil düzenleme özelliği yakında eklenecek</p>
                  <Button className="mt-4 bg-primary hover:bg-primary/90">
                    Profili Düzenle
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
      <Footer />
    </div>
  );
};

export default LawyerDashboard;