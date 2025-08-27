import { useState, useEffect } from "react";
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
import { LawyerAvailability } from "@/components/LawyerAvailability";
import { LawyerProfileForm } from "@/components/LawyerProfileForm";
import { useAuth } from "@/contexts/AuthContext";
import { Navigate } from "react-router-dom";

const LawyerDashboard = () => {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");

  // Redirect to auth if not logged in
  if (!loading && !user) {
    return <Navigate to="/giris-yap" replace />;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Yükleniyor...</p>
        </div>
      </div>
    );
  }

  const userName = user?.user_metadata?.name || "Avukat";
  const userEmail = user?.email || "";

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
          <h1 className="text-4xl font-bold text-foreground mb-2">
            Panel
          </h1>
          <p className="text-lg text-muted-foreground">
            Hoş geldin, Sayın {userName}!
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
              {/* Yeni Talepler */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-xl font-semibold">Yeni Talepler</CardTitle>
                  <CardDescription>
                    Size ulaşan en son 3 danışmanlık talebi.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-secondary/50 transition-colors">
                    <div>
                      <p className="font-medium text-foreground">Ticaret Hukuku</p>
                      <p className="text-sm text-muted-foreground">İzmir</p>
                    </div>
                    <Button size="sm" className="bg-amber-500 hover:bg-amber-600 text-white">
                      Görüntüle
                    </Button>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-secondary/50 transition-colors">
                    <div>
                      <p className="font-medium text-foreground">İş Hukuku</p>
                      <p className="text-sm text-muted-foreground">Ankara</p>
                    </div>
                    <Button size="sm" className="bg-amber-500 hover:bg-amber-600 text-white">
                      Görüntüle
                    </Button>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-secondary/50 transition-colors">
                    <div>
                      <p className="font-medium text-foreground">Ceza Hukuku</p>
                      <p className="text-sm text-muted-foreground">İstanbul</p>
                    </div>
                    <Button size="sm" className="bg-amber-500 hover:bg-amber-600 text-white">
                      Görüntüle
                    </Button>
                  </div>
                  
                  <div className="mt-4 pt-4 border-t">
                    <Button variant="ghost" className="w-full text-primary hover:text-primary/90">
                      Tüm Talepleri Gör →
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Aylık Performans ve Gelir Özeti */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-xl font-semibold">Aylık Performans ve Gelir Özeti</CardTitle>
                  <CardDescription>
                    Bu aykı finansal performansınızın dökümü.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="mb-6">
                    <p className="text-sm text-muted-foreground mb-1">Bu Aykı Brüt Gelir</p>
                    <p className="text-4xl font-bold text-foreground">45.000 TL</p>
                    <p className="text-sm text-green-600 flex items-center mt-1">
                      <span className="mr-1">↗</span>
                      Geçen aya göre %12.5 artış
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                      <div className="w-8 h-8 bg-blue-500 rounded-lg mx-auto mb-2 flex items-center justify-center">
                        <Briefcase className="w-4 h-4 text-white" />
                      </div>
                      <p className="text-sm text-muted-foreground">Tamamlanan İş</p>
                      <p className="text-2xl font-bold">8</p>
                    </div>
                    
                    <div className="text-center p-4 bg-red-50 dark:bg-red-950/20 rounded-lg">
                      <div className="w-8 h-8 bg-red-500 rounded-lg mx-auto mb-2 flex items-center justify-center">
                        <CreditCard className="w-4 h-4 text-white" />
                      </div>
                      <p className="text-sm text-muted-foreground">Platform Kesintisi</p>
                      <p className="text-2xl font-bold">6.750 TL</p>
                    </div>
                    
                    <div className="text-center p-4 bg-green-50 dark:bg-green-950/20 rounded-lg">
                      <div className="w-8 h-8 bg-green-500 rounded-lg mx-auto mb-2 flex items-center justify-center">
                        <CheckCircle className="w-4 h-4 text-white" />
                      </div>
                      <p className="text-sm text-muted-foreground">Net Gelir</p>
                      <p className="text-2xl font-bold">38.250 TL</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
              {/* Hızlı Eylemler */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-xl font-semibold">Hızlı Eylemler</CardTitle>
                  <CardDescription>
                    Sık kullandığınız işlemlere anında erişin.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-6 border rounded-lg hover:bg-secondary/50 transition-colors cursor-pointer">
                      <div className="w-12 h-12 bg-blue-500 rounded-lg mx-auto mb-3 flex items-center justify-center">
                        <Plus className="w-6 h-6 text-white" />
                      </div>
                      <p className="font-medium">Yeni Talepleri</p>
                      <p className="font-medium">Görüntüle</p>
                    </div>
                    
                    <div className="text-center p-6 border rounded-lg hover:bg-secondary/50 transition-colors cursor-pointer">
                      <div className="w-12 h-12 bg-purple-500 rounded-lg mx-auto mb-3 flex items-center justify-center">
                        <Calendar className="w-6 h-6 text-white" />
                      </div>
                      <p className="font-medium">Takvimi Aç</p>
                    </div>
                    
                    <div className="text-center p-6 border rounded-lg hover:bg-secondary/50 transition-colors cursor-pointer">
                      <div className="w-12 h-12 bg-green-500 rounded-lg mx-auto mb-3 flex items-center justify-center">
                        <User className="w-6 h-6 text-white" />
                      </div>
                      <p className="font-medium">Profilini</p>
                      <p className="font-medium">Düzenle</p>
                    </div>
                    
                    <div className="text-center p-6 border rounded-lg hover:bg-secondary/50 transition-colors cursor-pointer">
                      <div className="w-12 h-12 bg-orange-500 rounded-lg mx-auto mb-3 flex items-center justify-center">
                        <CreditCard className="w-6 h-6 text-white" />
                      </div>
                      <p className="font-medium">Ücretleri</p>
                      <p className="font-medium">Yönet</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Talep İstatistikleri */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-xl font-semibold">Talep İstatistikleri</CardTitle>
                  <CardDescription>
                    Bu ay uzmanlık alanına göre gelen taleplerin dağılımı.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-end justify-between h-48">
                      <div className="flex flex-col items-center">
                        <div className="bg-foreground/80 rounded-t-md mb-2" style={{height: '60px', width: '32px'}}></div>
                        <span className="text-xs text-muted-foreground">Aile H.</span>
                        <span className="text-xs font-medium">7</span>
                      </div>
                      <div className="flex flex-col items-center">
                        <div className="bg-foreground/90 rounded-t-md mb-2" style={{height: '90px', width: '32px'}}></div>
                        <span className="text-xs text-muted-foreground">Ticaret</span>
                        <span className="text-xs font-medium">14</span>
                      </div>
                      <div className="flex flex-col items-center">
                        <div className="bg-foreground/70 rounded-t-md mb-2" style={{height: '45px', width: '32px'}}></div>
                        <span className="text-xs text-muted-foreground">Ceza</span>
                        <span className="text-xs font-medium">7</span>
                      </div>
                      <div className="flex flex-col items-center">
                        <div className="bg-foreground rounded-t-md mb-2" style={{height: '120px', width: '32px'}}></div>
                        <span className="text-xs text-muted-foreground">İş</span>
                        <span className="text-xs font-medium">21</span>
                      </div>
                      <div className="flex flex-col items-center">
                        <div className="bg-foreground/60 rounded-t-md mb-2" style={{height: '30px', width: '32px'}}></div>
                        <span className="text-xs text-muted-foreground">Miras</span>
                        <span className="text-xs font-medium">5</span>
                      </div>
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
            <LawyerAvailability />
          </TabsContent>

          <TabsContent value="profile" className="mt-6">
            <LawyerProfileForm />
          </TabsContent>
        </Tabs>
      </div>
      <Footer />
    </div>
  );
};

export default LawyerDashboard;