import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Navigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import {
  Users, Briefcase, FileText, Calendar, Activity, Shield, FileCheck,
  Mail, Search, RefreshCw, AlertCircle, Eye, EyeOff, Check, GraduationCap
} from "lucide-react";
import Header from "@/components/Header";
import { useToast } from "@/hooks/use-toast";
import { AuditLogViewer } from "@/components/AuditLogViewer";
import AdminDocumentVerification from "@/components/AdminDocumentVerification";
import AdminLawyerVerificationPanel from "@/components/AdminLawyerVerificationPanel";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";

// ---- Admin 2FA Gate ----
const ADMIN_2FA_SESSION_KEY = "admin_2fa_verified";

const Admin2FAGate = ({ userEmail, userId, onVerified }: { userEmail: string; userId: string; onVerified: () => void }) => {
  const { toast } = useToast();
  const [otpCode, setOtpCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown > 0) {
      const t = setTimeout(() => setCooldown(c => c - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [cooldown]);

  const sendOTP = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.rpc("generate_admin_otp", {
        p_user_id: userId,
        p_email: userEmail,
      });
      if (error) throw error;

      // Send OTP via Supabase email (OTP is stored in DB; in production use Resend)
      await supabase.auth.signInWithOtp({ email: userEmail, options: { shouldCreateUser: false } });

      // For dev: show OTP in toast (remove in production)
      if (data) {
        toast({
          title: "📧 Doğrulama Kodu Gönderildi",
          description: `${userEmail} adresine 6 haneli kod gönderildi. (Test: ${data})`,
        });
      }

      setSent(true);
      setCooldown(60);
    } catch (err: any) {
      toast({ title: "Hata", description: err.message || "Kod gönderilemedi", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const verifyOTP = async () => {
    if (otpCode.length !== 6) return;
    setLoading(true);
    try {
      const { data, error } = await supabase.rpc("verify_admin_otp", {
        p_user_id: userId,
        p_otp: otpCode,
      });
      if (error) throw error;

      if (data) {
        sessionStorage.setItem(ADMIN_2FA_SESSION_KEY, "true");
        toast({ title: "✅ Doğrulama Başarılı", description: "Admin paneline hoş geldiniz" });
        onVerified();
      } else {
        toast({ title: "Hatalı Kod", description: "Kod yanlış veya süresi dolmuş", variant: "destructive" });
        setOtpCode("");
      }
    } catch (err: any) {
      toast({ title: "Hata", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Card className="w-full max-w-md shadow-2xl border-2 border-primary/20">
        <CardHeader className="text-center space-y-2">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
            <Shield className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="text-2xl">Admin Güvenlik Doğrulama</CardTitle>
          <CardDescription>
            {sent
              ? `${userEmail} adresine gönderilen 6 haneli kodu girin`
              : "Güvenliğiniz için e-posta doğrulaması gerekiyor"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {!sent ? (
            <div className="space-y-4">
              <div className="p-4 bg-muted/50 rounded-lg text-sm text-muted-foreground flex items-start gap-2">
                <AlertCircle className="h-4 w-4 mt-0.5 text-primary flex-shrink-0" />
                <span>
                  Admin paneline erişim için e-posta ile iki faktörlü doğrulama zorunludur.
                  <strong className="block mt-1">{userEmail}</strong>
                </span>
              </div>
              <Button className="w-full" onClick={sendOTP} disabled={loading}>
                <Mail className="h-4 w-4 mr-2" />
                {loading ? "Gönderiliyor..." : "Doğrulama Kodu Gönder"}
              </Button>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-col items-center gap-4">
                <p className="text-sm text-muted-foreground text-center">
                  <Mail className="h-4 w-4 inline mr-1" />
                  E-postanıza gönderilen 6 haneli kodu girin
                </p>
                <InputOTP
                  maxLength={6}
                  value={otpCode}
                  onChange={setOtpCode}
                >
                  <InputOTPGroup>
                    <InputOTPSlot index={0} />
                    <InputOTPSlot index={1} />
                    <InputOTPSlot index={2} />
                    <InputOTPSlot index={3} />
                    <InputOTPSlot index={4} />
                    <InputOTPSlot index={5} />
                  </InputOTPGroup>
                </InputOTP>
              </div>

              <Button
                className="w-full"
                onClick={verifyOTP}
                disabled={loading || otpCode.length !== 6}
              >
                {loading ? (
                  <Activity className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Check className="h-4 w-4 mr-2" />
                )}
                Doğrula & Giriş Yap
              </Button>

              <div className="text-center">
                {cooldown > 0 ? (
                  <p className="text-xs text-muted-foreground">{cooldown}s sonra tekrar gönderebilirsiniz</p>
                ) : (
                  <Button variant="link" size="sm" onClick={sendOTP} disabled={loading} className="text-xs">
                    Kodu Yeniden Gönder
                  </Button>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

// ---- Main Admin Dashboard ----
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
  const [twoFAVerified, setTwoFAVerified] = useState(false);
  const [stats, setStats] = useState<Stats>({
    totalLawyers: 0, totalClients: 0, totalAppointments: 0, totalCaseListings: 0, pendingLawyers: 0,
  });
  const [lawyers, setLawyers] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [caseListings, setCaseListings] = useState<any[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [searchUsers, setSearchUsers] = useState("");
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [selectedLawyerId, setSelectedLawyerId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  useEffect(() => {
    const checkAdminRole = async () => {
      if (!user) { setLoading(false); return; }
      const { data: roleData } = await supabase
        .from("user_roles").select("role").eq("user_id", user.id).eq("role", "admin").single();
      if (roleData) {
        setIsAdmin(true);
        // Check session storage for 2FA
        const verified = sessionStorage.getItem(ADMIN_2FA_SESSION_KEY);
        if (verified === "true") setTwoFAVerified(true);
      }
      setLoading(false);
    };
    checkAdminRole();
  }, [user]);

  const loadDashboardData = useCallback(async () => {
    try {
      const [lawyersRes, clientsRes, appointmentsRes, caseListingsRes, pendingLawyersRes] =
        await Promise.all([
          supabase.from("lawyers").select("*", { count: "exact" }),
          supabase.from("clients").select("*", { count: "exact" }),
          supabase.from("appointments").select("*", { count: "exact" }),
          supabase.from("case_listings").select("*", { count: "exact" }),
          supabase.from("lawyers").select("*", { count: "exact" }).eq("approval_status", "pending"),
        ]);

      setStats({
        totalLawyers: lawyersRes.count || 0,
        totalClients: clientsRes.count || 0,
        totalAppointments: appointmentsRes.count || 0,
        totalCaseListings: caseListingsRes.count || 0,
        pendingLawyers: pendingLawyersRes.count || 0,
      });
      setLawyers(lawyersRes.data || []);
      setClients(clientsRes.data || []);
      setAppointments(appointmentsRes.data || []);
      setCaseListings(caseListingsRes.data || []);

      // All users: merge lawyers and clients with roles
      const lawyerUsers = (lawyersRes.data || []).map((l: any) => ({
        id: l.id, name: l.name, email: l.email || l.phone, role: "Avukat",
        status: l.approval_status, is_banned: l.is_banned, created_at: l.created_at,
        specialization: l.specialization,
      }));
      const clientUsers = (clientsRes.data || []).map((c: any) => ({
        id: c.id, name: c.name, email: c.email, role: "Müvekkil",
        status: "active", is_banned: false, created_at: c.created_at,
        specialization: null,
      }));
      setAllUsers([...lawyerUsers, ...clientUsers]);
    } catch (error) {
      toast({ title: "Hata", description: "Veriler yüklenirken bir hata oluştu", variant: "destructive" });
    }
  }, [toast]);

  useEffect(() => {
    if (twoFAVerified && isAdmin) {
      loadDashboardData();

      // Real-time subscriptions
      const channel = supabase.channel("admin-realtime")
        .on("postgres_changes", { event: "*", schema: "public", table: "lawyers" }, loadDashboardData)
        .on("postgres_changes", { event: "*", schema: "public", table: "clients" }, loadDashboardData)
        .on("postgres_changes", { event: "*", schema: "public", table: "appointments" }, loadDashboardData)
        .subscribe();
      return () => { supabase.removeChannel(channel); };
    }
  }, [twoFAVerified, isAdmin, loadDashboardData]);

  const approveLawyer = async (lawyerId: string) => {
    const { error } = await supabase.from("lawyers").update({
      approval_status: "approved",
      approved_at: new Date().toISOString(),
      approved_by: user?.email,
    }).eq("id", lawyerId);

    if (!error) {
      toast({ title: "✅ Başarılı", description: "Avukat onaylandı" });
      loadDashboardData();
    } else {
      toast({ title: "Hata", description: "Onaylama başarısız", variant: "destructive" });
    }
  };

  const rejectLawyer = async () => {
    if (!selectedLawyerId || !rejectReason) return;
    const { error } = await supabase.from("lawyers").update({
      approval_status: "rejected", rejection_reason: rejectReason,
    }).eq("id", selectedLawyerId);

    if (!error) {
      toast({ title: "Reddedildi", description: "Avukat reddedildi" });
      setRejectDialogOpen(false);
      setRejectReason("");
      setSelectedLawyerId(null);
      loadDashboardData();
    }
  };

  const filteredUsers = allUsers.filter(u =>
    !searchUsers || u.name?.toLowerCase().includes(searchUsers.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchUsers.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Activity className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user || !isAdmin) return <Navigate to="/auth" replace />;

  if (!twoFAVerified) {
    return (
      <Admin2FAGate
        userEmail={user.email || ""}
        userId={user.id}
        onVerified={() => setTwoFAVerified(true)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <Shield className="h-8 w-8 text-primary" />
            <div>
              <h1 className="text-3xl font-bold">Admin Paneli</h1>
              <p className="text-sm text-muted-foreground">
                ✅ 2FA Doğrulandı — {user.email}
              </p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={loadDashboardData}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Yenile
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          {[
            { label: "Toplam Avukat", value: stats.totalLawyers, icon: Briefcase, color: "text-primary" },
            { label: "Toplam Müvekkil", value: stats.totalClients, icon: Users, color: "text-primary" },
            { label: "Randevular", value: stats.totalAppointments, icon: Calendar, color: "text-primary" },
            { label: "Vakalar", value: stats.totalCaseListings, icon: FileText, color: "text-primary" },
            { label: "Bekleyen Onay", value: stats.pendingLawyers, icon: Activity, color: "text-destructive", highlight: true },
          ].map(s => (
            <Card key={s.label} className={s.highlight ? "border-destructive/50" : ""}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{s.label}</CardTitle>
                <s.icon className={`h-4 w-4 ${s.color}`} />
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${s.highlight ? "text-destructive" : ""}`}>{s.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Main Tabs */}
        <Tabs defaultValue="users" className="space-y-4">
          <TabsList className="flex flex-wrap gap-1 h-auto">
            <TabsTrigger value="users">
              <Users className="h-4 w-4 mr-1" /> Tüm Kullanıcılar
            </TabsTrigger>
            <TabsTrigger value="lawyers">
              <Briefcase className="h-4 w-4 mr-1" /> Avukatlar
            </TabsTrigger>
            <TabsTrigger value="verification">
              <GraduationCap className="h-4 w-4 mr-1" /> Belge Doğrulama
              {stats.pendingLawyers > 0 && (
                <Badge variant="destructive" className="ml-1 text-xs h-4 px-1">{stats.pendingLawyers}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="clients">
              <Users className="h-4 w-4 mr-1" /> Müvekkiller
            </TabsTrigger>
            <TabsTrigger value="appointments">
              <Calendar className="h-4 w-4 mr-1" /> Randevular
            </TabsTrigger>
            <TabsTrigger value="cases">
              <FileText className="h-4 w-4 mr-1" /> Vakalar
            </TabsTrigger>
            <TabsTrigger value="documents">
              <FileCheck className="h-4 w-4 mr-1" /> UYAP Belgeler
            </TabsTrigger>
            <TabsTrigger value="audit">
              <Shield className="h-4 w-4 mr-1" /> Audit Log
            </TabsTrigger>
          </TabsList>

          {/* ALL USERS */}
          <TabsContent value="users">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" /> Tüm Kullanıcılar
                </CardTitle>
                <CardDescription>Sisteme kayıtlı tüm avukat ve müvekkillerin e-posta ve durum bilgileri</CardDescription>
                <div className="flex gap-2 mt-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Ad veya e-posta ile ara..."
                      value={searchUsers}
                      onChange={(e) => setSearchUsers(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Ad Soyad</TableHead>
                      <TableHead>E-posta</TableHead>
                      <TableHead>Rol</TableHead>
                      <TableHead>Uzmanlık</TableHead>
                      <TableHead>Durum</TableHead>
                      <TableHead>Kayıt Tarihi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                          Kullanıcı bulunamadı
                        </TableCell>
                      </TableRow>
                    ) : filteredUsers.map((u) => (
                      <TableRow key={`${u.role}-${u.id}`}>
                        <TableCell className="font-medium">{u.name}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Mail className="h-3 w-3 text-muted-foreground" />
                            <span className="text-sm">{u.email || "—"}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={u.role === "Avukat" ? "default" : "secondary"}>
                            {u.role}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">{u.specialization || "—"}</TableCell>
                        <TableCell>
                          {u.is_banned ? (
                            <Badge variant="destructive">Banlı</Badge>
                          ) : u.status === "approved" ? (
                            <Badge className="bg-green-600">Aktif</Badge>
                          ) : u.status === "pending" ? (
                            <Badge variant="secondary">Bekliyor</Badge>
                          ) : u.status === "rejected" ? (
                            <Badge variant="destructive">Reddedildi</Badge>
                          ) : (
                            <Badge className="bg-green-600">Aktif</Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {new Date(u.created_at).toLocaleDateString("tr-TR")}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* LAWYERS */}
          <TabsContent value="lawyers">
            <Card>
              <CardHeader>
                <CardTitle>Avukat Listesi</CardTitle>
                <CardDescription>Tüm avukatları görüntüleyin, onaylayın veya reddedin</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Ad</TableHead>
                      <TableHead>Telefon</TableHead>
                      <TableHead>Uzmanlık</TableHead>
                      <TableHead>Deneyim</TableHead>
                      <TableHead>Durum</TableHead>
                      <TableHead>İşlemler</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {lawyers.map((lawyer) => (
                      <TableRow key={lawyer.id} className={lawyer.is_banned ? "opacity-50" : ""}>
                        <TableCell className="font-medium">
                          {lawyer.name}
                          {lawyer.is_banned && <Badge variant="destructive" className="ml-2 text-xs">Banlı</Badge>}
                        </TableCell>
                        <TableCell>{lawyer.phone}</TableCell>
                        <TableCell>{lawyer.specialization}</TableCell>
                        <TableCell>{lawyer.experience} yıl</TableCell>
                        <TableCell>
                          <Badge variant={
                            lawyer.approval_status === "approved" ? "default" :
                            lawyer.approval_status === "pending" ? "secondary" : "destructive"
                          }>
                            {lawyer.approval_status === "approved" ? "Onaylı" :
                             lawyer.approval_status === "pending" ? "Bekliyor" : "Reddedildi"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {lawyer.approval_status === "pending" && (
                            <div className="flex gap-2">
                              <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white h-7 text-xs"
                                onClick={() => approveLawyer(lawyer.id)}>
                                Onayla
                              </Button>
                              <Button size="sm" variant="destructive" className="h-7 text-xs"
                                onClick={() => { setSelectedLawyerId(lawyer.id); setRejectDialogOpen(true); }}>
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

          {/* VERIFICATION */}
          <TabsContent value="verification">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <GraduationCap className="h-5 w-5" />
                  Avukat Belge Doğrulama
                </CardTitle>
                <CardDescription>
                  Baro sicil kayıtları, QR kodlu mezuniyet belgeleri inceleme, onay/red/banlama
                </CardDescription>
              </CardHeader>
              <CardContent>
                <AdminLawyerVerificationPanel />
              </CardContent>
            </Card>
          </TabsContent>

          {/* CLIENTS */}
          <TabsContent value="clients">
            <Card>
              <CardHeader>
                <CardTitle>Müvekkil Listesi</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Ad</TableHead>
                      <TableHead>E-posta</TableHead>
                      <TableHead>Telefon</TableHead>
                      <TableHead>Kayıt Tarihi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {clients.map((client) => (
                      <TableRow key={client.id}>
                        <TableCell className="font-medium">{client.name}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Mail className="h-3 w-3 text-muted-foreground" />
                            {client.email}
                          </div>
                        </TableCell>
                        <TableCell>{client.phone || "—"}</TableCell>
                        <TableCell>{new Date(client.created_at).toLocaleDateString("tr-TR")}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* APPOINTMENTS */}
          <TabsContent value="appointments">
            <Card>
              <CardHeader>
                <CardTitle>Randevu Listesi</CardTitle>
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
                    {appointments.map((a) => (
                      <TableRow key={a.id}>
                        <TableCell>{new Date(a.appointment_date).toLocaleDateString("tr-TR")}</TableCell>
                        <TableCell>{a.start_time}</TableCell>
                        <TableCell>{a.consultation_type}</TableCell>
                        <TableCell>
                          <Badge variant={a.status === "confirmed" ? "default" : a.status === "pending" ? "secondary" : "destructive"}>
                            {a.status}
                          </Badge>
                        </TableCell>
                        <TableCell>{a.price} ₺</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* CASES */}
          <TabsContent value="cases">
            <Card>
              <CardHeader><CardTitle>Vaka Listesi</CardTitle></CardHeader>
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
                    {caseListings.map((c) => (
                      <TableRow key={c.id}>
                        <TableCell className="font-medium">{c.title}</TableCell>
                        <TableCell>{c.specialization}</TableCell>
                        <TableCell>{c.budget} ₺</TableCell>
                        <TableCell>
                          <Badge variant={c.status === "active" ? "default" : "secondary"}>{c.status}</Badge>
                        </TableCell>
                        <TableCell>{new Date(c.created_at).toLocaleDateString("tr-TR")}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* UYAP DOCUMENTS */}
          <TabsContent value="documents">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileCheck className="h-5 w-5" /> UYAP Belge Doğrulama
                </CardTitle>
              </CardHeader>
              <CardContent>
                <AdminDocumentVerification />
              </CardContent>
            </Card>
          </TabsContent>

          {/* AUDIT */}
          <TabsContent value="audit">
            <Card>
              <CardHeader>
                <CardTitle>Audit Log Yönetimi</CardTitle>
                <CardDescription>Sistem aktiviteleri ve kullanıcı işlemleri</CardDescription>
              </CardHeader>
              <CardContent>
                <AuditLogViewer />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Reject Dialog */}
      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Avukat Reddetme</DialogTitle>
            <DialogDescription>Red nedenini belirtin</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Input
              placeholder="Red nedeni..."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            />
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setRejectDialogOpen(false)} className="flex-1">İptal</Button>
              <Button variant="destructive" onClick={rejectLawyer} disabled={!rejectReason} className="flex-1">Reddet</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminDashboard;
