import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Navigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Users, Briefcase, FileText, Calendar, Activity, Shield, FileCheck } from "lucide-react";
import Header from "@/components/Header";
import { useToast } from "@/hooks/use-toast";
import { AuditLogViewer } from "@/components/AuditLogViewer";
import AdminDocumentVerification from "@/components/AdminDocumentVerification";

interface Stats {
  totalLawyers: number;
  totalClients: number;
  totalAppointments: number;
  totalCaseListings: number;
  pendingLawyers: number;
}

const AdminDashboard = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<Stats>({
    totalLawyers: 0,
    totalClients: 0,
    totalAppointments: 0,
    totalCaseListings: 0,
    pendingLawyers: 0,
  });
  const [lawyers, setLawyers] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [caseListings, setCaseListings] = useState<any[]>([]);

  useEffect(() => {
    const checkAdminRole = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      const { data: roleData } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .eq("role", "admin")
        .single();

      if (roleData) {
        setIsAdmin(true);
        await loadDashboardData();
      }
      setLoading(false);
    };

    checkAdminRole();
  }, [user]);

  const loadDashboardData = async () => {
    try {
      // Load stats
      const [lawyersRes, clientsRes, appointmentsRes, caseListingsRes, pendingLawyersRes] =
        await Promise.all([
          supabase.from("lawyers").select("*", { count: "exact" }),
          supabase.from("clients").select("*", { count: "exact" }),
          supabase.from("appointments").select("*", { count: "exact" }),
          supabase.from("case_listings").select("*", { count: "exact" }),
          supabase
            .from("lawyers")
            .select("*", { count: "exact" })
            .eq("approval_status", "pending"),
        ]);

      setStats({
        totalLawyers: lawyersRes.count || 0,
        totalClients: clientsRes.count || 0,
        totalAppointments: appointmentsRes.count || 0,
        totalCaseListings: caseListingsRes.count || 0,
        pendingLawyers: pendingLawyersRes.count || 0,
      });

      // Load detailed data
      setLawyers(lawyersRes.data || []);
      setClients(clientsRes.data || []);
      setAppointments(appointmentsRes.data || []);
      setCaseListings(caseListingsRes.data || []);
    } catch (error) {
      console.error("Error loading dashboard data");
      toast({
        title: "Hata",
        description: "Veriler yüklenirken bir hata oluştu",
        variant: "destructive",
      });
    }
  };

  const approveLawyer = async (lawyerId: string) => {
    try {
      const { error } = await supabase
        .from("lawyers")
        .update({
          approval_status: "approved",
          approved_at: new Date().toISOString(),
          approved_by: user?.email,
        })
        .eq("id", lawyerId);

      if (error) throw error;

      toast({
        title: "Başarılı",
        description: "Avukat onaylandı",
      });

      await loadDashboardData();
    } catch (error) {
      toast({
        title: "Hata",
        description: "Avukat onaylanırken bir hata oluştu",
        variant: "destructive",
      });
    }
  };

  const rejectLawyer = async (lawyerId: string, reason: string) => {
    try {
      const { error } = await supabase
        .from("lawyers")
        .update({
          approval_status: "rejected",
          rejection_reason: reason,
        })
        .eq("id", lawyerId);

      if (error) throw error;

      toast({
        title: "Başarılı",
        description: "Avukat reddedildi",
      });

      await loadDashboardData();
    } catch (error) {
      toast({
        title: "Hata",
        description: "Avukat reddedilirken bir hata oluştu",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Activity className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return <Navigate to="/auth" replace />;
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-8">
          <Shield className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold">Admin Paneli</h1>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Toplam Avukat</CardTitle>
              <Briefcase className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalLawyers}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Toplam Müvekkil</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalClients}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Toplam Randevu</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalAppointments}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Toplam Vaka</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalCaseListings}</div>
            </CardContent>
          </Card>

          <Card className="border-orange-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Bekleyen Onay</CardTitle>
              <Activity className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-500">{stats.pendingLawyers}</div>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Data Tabs */}
        <Tabs defaultValue="lawyers" className="space-y-4">
          <TabsList>
            <TabsTrigger value="lawyers">Avukatlar</TabsTrigger>
            <TabsTrigger value="clients">Müvekkiller</TabsTrigger>
            <TabsTrigger value="appointments">Randevular</TabsTrigger>
            <TabsTrigger value="cases">Vakalar</TabsTrigger>
            <TabsTrigger value="documents">Belge Doğrulama</TabsTrigger>
            <TabsTrigger value="audit">Audit Logları</TabsTrigger>
          </TabsList>

          <TabsContent value="lawyers" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Avukat Listesi</CardTitle>
                <CardDescription>Tüm avukatları görüntüleyin ve onaylayın</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Ad</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Uzmanlık</TableHead>
                      <TableHead>Deneyim</TableHead>
                      <TableHead>Durum</TableHead>
                      <TableHead>İşlemler</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {lawyers.map((lawyer) => (
                      <TableRow key={lawyer.id}>
                        <TableCell className="font-medium">{lawyer.name}</TableCell>
                        <TableCell>{lawyer.phone}</TableCell>
                        <TableCell>{lawyer.specialization}</TableCell>
                        <TableCell>{lawyer.experience} yıl</TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              lawyer.approval_status === "approved"
                                ? "default"
                                : lawyer.approval_status === "pending"
                                ? "secondary"
                                : "destructive"
                            }
                          >
                            {lawyer.approval_status === "approved"
                              ? "Onaylı"
                              : lawyer.approval_status === "pending"
                              ? "Bekliyor"
                              : "Reddedildi"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {lawyer.approval_status === "pending" && (
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                onClick={() => approveLawyer(lawyer.id)}
                              >
                                Onayla
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() =>
                                  rejectLawyer(lawyer.id, "Yetersiz bilgi")
                                }
                              >
                                Reddet
                              </Button>
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="clients" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Müvekkil Listesi</CardTitle>
                <CardDescription>Tüm müvekkilleri görüntüleyin</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Ad</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Telefon</TableHead>
                      <TableHead>Kayıt Tarihi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {clients.map((client) => (
                      <TableRow key={client.id}>
                        <TableCell className="font-medium">{client.name}</TableCell>
                        <TableCell>{client.email}</TableCell>
                        <TableCell>{client.phone}</TableCell>
                        <TableCell>
                          {new Date(client.created_at).toLocaleDateString("tr-TR")}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="appointments" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Randevu Listesi</CardTitle>
                <CardDescription>Tüm randevuları görüntüleyin</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tarih</TableHead>
                      <TableHead>Saat</TableHead>
                      <TableHead>Tür</TableHead>
                      <TableHead>Durum</TableHead>
                      <TableHead>Fiyat</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {appointments.map((appointment) => (
                      <TableRow key={appointment.id}>
                        <TableCell>
                          {new Date(appointment.appointment_date).toLocaleDateString("tr-TR")}
                        </TableCell>
                        <TableCell>{appointment.start_time}</TableCell>
                        <TableCell>{appointment.consultation_type}</TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              appointment.status === "confirmed"
                                ? "default"
                                : appointment.status === "pending"
                                ? "secondary"
                                : "destructive"
                            }
                          >
                            {appointment.status}
                          </Badge>
                        </TableCell>
                        <TableCell>{appointment.price} ₺</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="cases" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Vaka Listesi</CardTitle>
                <CardDescription>Tüm vaka ilanlarını görüntüleyin</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Başlık</TableHead>
                      <TableHead>Uzmanlık</TableHead>
                      <TableHead>Bütçe</TableHead>
                      <TableHead>Durum</TableHead>
                      <TableHead>Tarih</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {caseListings.map((caseItem) => (
                      <TableRow key={caseItem.id}>
                        <TableCell className="font-medium">{caseItem.title}</TableCell>
                        <TableCell>{caseItem.specialization}</TableCell>
                        <TableCell>{caseItem.budget} ₺</TableCell>
                        <TableCell>
                          <Badge variant={caseItem.status === "active" ? "default" : "secondary"}>
                            {caseItem.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {new Date(caseItem.created_at).toLocaleDateString("tr-TR")}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="documents" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileCheck className="h-5 w-5" />
                  UYAP Belge Doğrulama
                </CardTitle>
                <CardDescription>
                  Avukatların yüklediği zorunlu belgeleri inceleyin ve onaylayın
                </CardDescription>
              </CardHeader>
              <CardContent>
                <AdminDocumentVerification />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="audit" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Audit Log Yönetimi</CardTitle>
                <CardDescription>
                  Sistem aktivitelerini ve kullanıcı işlemlerini görüntüleyin
                </CardDescription>
              </CardHeader>
              <CardContent>
                <AuditLogViewer />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminDashboard;
