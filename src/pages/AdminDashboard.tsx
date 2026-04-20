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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import {
  Users, Briefcase, FileText, Calendar, Activity, Shield, FileCheck,
  Mail, Search, RefreshCw, AlertCircle, Check, GraduationCap,
  UserPlus, Lock, Eye, EyeOff, TrendingUp, ServerCrash, LogOut,
  ShieldCheck, Zap, BarChart3, CheckCircle2, XCircle, Clock, Wallet, Banknote, CreditCard
} from "lucide-react";
import Header from "@/components/Header";
import { useToast } from "@/hooks/use-toast";
import { AuditLogViewer } from "@/components/AuditLogViewer";
import AdminDocumentVerification from "@/components/AdminDocumentVerification";
import AdminLawyerVerificationPanel from "@/components/AdminLawyerVerificationPanel";
import AdminDisputeCenter from "@/components/AdminDisputeCenter";
import AdminPayoutBatchManager from "@/components/AdminPayoutBatchManager";
import AdminEftMatchingPanel from "@/components/AdminEftMatchingPanel";
import IyzicoConnectionTest from "@/components/admin/IyzicoConnectionTest";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { MFASetupModal } from "@/components/MFASetupModal";
import { MFAVerificationGate } from "@/components/MFAVerificationGate";
import { useMFAStatus } from "@/hooks/useMFAStatus";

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
      const { data, error } = await supabase.functions.invoke("send-admin-otp", {
        body: { userId, email: userEmail },
      });
      if (error) throw error;
      if (data?.devOtp) {
        toast({
          title: "📧 Doğrulama Kodu",
          description: `E-posta gönderilemedi. Test kodu: ${data.devOtp}`,
          variant: "destructive",
        });
      } else {
        toast({ title: "📧 Kod Gönderildi", description: `${userEmail} adresine doğrulama kodu gönderildi` });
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
      const { data, error } = await supabase.rpc("verify_admin_otp", { p_user_id: userId, p_otp: otpCode });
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
    <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden">
      {/* Decorative background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-secondary/10 pointer-events-none" />
      <div className="absolute top-20 left-10 w-72 h-72 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-secondary/10 rounded-full blur-3xl pointer-events-none" />

      <Card className="w-full max-w-md shadow-2xl border border-border/60 bg-card/90 backdrop-blur-sm relative z-10">
        <CardHeader className="text-center space-y-3 pb-4">
          <div className="w-16 h-16 bg-primary/10 border border-primary/20 rounded-2xl flex items-center justify-center mx-auto">
            <Shield className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="text-2xl font-bold">Admin Güvenlik Doğrulama</CardTitle>
          <CardDescription>
            {sent
              ? `${userEmail} adresine gönderilen 6 haneli kodu girin`
              : "Güvenliğiniz için e-posta doğrulaması gerekiyor"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {!sent ? (
            <div className="space-y-4">
              <div className="p-4 bg-primary/5 border border-primary/10 rounded-xl text-sm text-muted-foreground flex items-start gap-3">
                <AlertCircle className="h-4 w-4 mt-0.5 text-primary flex-shrink-0" />
                <span>
                  Admin paneline erişim için iki faktörlü e-posta doğrulaması zorunludur.
                  <strong className="block mt-1 text-foreground">{userEmail}</strong>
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
                <p className="text-sm text-muted-foreground text-center flex items-center gap-1">
                  <Mail className="h-4 w-4" />
                  E-postanıza gönderilen 6 haneli kodu girin
                </p>
                <InputOTP maxLength={6} value={otpCode} onChange={setOtpCode}>
                  <InputOTPGroup>
                    {[0,1,2,3,4,5].map(i => <InputOTPSlot key={i} index={i} />)}
                  </InputOTPGroup>
                </InputOTP>
              </div>
              <Button className="w-full" onClick={verifyOTP} disabled={loading || otpCode.length !== 6}>
                {loading ? <Activity className="h-4 w-4 mr-2 animate-spin" /> : <Check className="h-4 w-4 mr-2" />}
                Doğrula & Giriş Yap
              </Button>
              <div className="text-center">
                {cooldown > 0 ? (
                  <p className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                    <Clock className="h-3 w-3" /> {cooldown}s sonra tekrar gönderebilirsiniz
                  </p>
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

// ---- Add Lawyer Form ----
interface AddLawyerForm {
  name: string;
  phone: string;
  specialization: string;
  experience: string;
  address_city: string;
  bar_registry_number: string;
  bio: string;
}

const SPECIALIZATIONS = [
  "Aile Hukuku", "Ceza Hukuku", "İş Hukuku", "Gayrimenkul Hukuku",
  "Ticaret Hukuku", "İdare Hukuku", "Miras Hukuku", "İcra Hukuku",
  "Sigorta Hukuku", "Vergi Hukuku", "Sözleşme Hukuku", "Diğer"
];

const AddLawyerPanel = ({ onSuccess }: { onSuccess: () => void }) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<AddLawyerForm>({
    name: "", phone: "", specialization: "", experience: "",
    address_city: "", bar_registry_number: "", bio: ""
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.phone || !form.specialization) {
      toast({ title: "Eksik Alan", description: "Ad, telefon ve uzmanlık alanı zorunludur.", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.from("lawyers").insert([{
        name: form.name,
        phone: form.phone,
        specialization: form.specialization,
        experience: parseInt(form.experience) || 0,
        address_city: form.address_city || null,
        bar_registry_number: form.bar_registry_number || null,
        bio: form.bio || null,
        approval_status: "approved",
        approved_at: new Date().toISOString(),
        approved_by: "admin_manual",
        user_id: crypto.randomUUID(),
        // Required fields with defaults
        location: form.address_city || "Belirtilmedi",
        bar_association: form.bar_registry_number ? `Baro No: ${form.bar_registry_number}` : "Belirtilmedi",
        university: "Belirtilmedi",
        price: 0,
        consultation_type: "online",
      }]);
      if (error) throw error;
      toast({ title: "✅ Avukat Eklendi", description: `${form.name} başarıyla sisteme eklendi ve onaylandı.` });
      setForm({ name: "", phone: "", specialization: "", experience: "", address_city: "", bar_registry_number: "", bio: "" });
      onSuccess();
    } catch (err: any) {
      toast({ title: "Hata", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label>Ad Soyad <span className="text-destructive">*</span></Label>
          <Input placeholder="Av. Ahmet Yılmaz" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
        </div>
        <div className="space-y-1.5">
          <Label>Telefon <span className="text-destructive">*</span></Label>
          <Input placeholder="+90 555 000 0000" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
        </div>
        <div className="space-y-1.5">
          <Label>Uzmanlık Alanı <span className="text-destructive">*</span></Label>
          <Select value={form.specialization} onValueChange={v => setForm(f => ({ ...f, specialization: v }))}>
            <SelectTrigger><SelectValue placeholder="Seçin..." /></SelectTrigger>
            <SelectContent>
              {SPECIALIZATIONS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Deneyim (yıl)</Label>
          <Input type="number" placeholder="5" min="0" value={form.experience} onChange={e => setForm(f => ({ ...f, experience: e.target.value }))} />
        </div>
        <div className="space-y-1.5">
          <Label>Şehir</Label>
          <Input placeholder="İstanbul" value={form.address_city} onChange={e => setForm(f => ({ ...f, address_city: e.target.value }))} />
        </div>
        <div className="space-y-1.5">
          <Label>Baro Sicil No</Label>
          <Input placeholder="12345" value={form.bar_registry_number} onChange={e => setForm(f => ({ ...f, bar_registry_number: e.target.value }))} />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label>Biyografi</Label>
        <Textarea placeholder="Avukat hakkında kısa bilgi..." rows={3} value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))} />
      </div>
      <Button type="submit" disabled={loading} className="w-full md:w-auto">
        <UserPlus className="h-4 w-4 mr-2" />
        {loading ? "Ekleniyor..." : "Avukatı Sisteme Ekle"}
      </Button>
    </form>
  );
};

// ---- Main Admin Dashboard ----
interface Stats {
  totalLawyers: number;
  totalClients: number;
  totalAppointments: number;
  totalCaseListings: number;
  pendingLawyers: number;
  approvedLawyers: number;
  activeAppointments: number;
}

// ---- Admin IP Whitelist Panel ----
const AdminIPWhitelistPanel = ({ currentIp, setupMode }: { currentIp: string; setupMode: boolean }) => {
  const { toast } = useToast();
  const [whitelist, setWhitelist] = useState<any[]>([]);
  const [loadingWl, setLoadingWl] = useState(true);
  const [newIp, setNewIp] = useState("");
  const [newLabel, setNewLabel] = useState("");
  const [adding, setAdding] = useState(false);

  const fetchWhitelist = useCallback(async () => {
    setLoadingWl(true);
    try {
      const { data } = await supabase.functions.invoke("verify-admin-ip", {
        body: { action: "list_whitelist" },
      });
      setWhitelist(data?.whitelist || []);
    } catch { /* ignore */ }
    setLoadingWl(false);
  }, []);

  useEffect(() => { fetchWhitelist(); }, [fetchWhitelist]);

  const addIp = async () => {
    if (!newIp.trim()) return;
    setAdding(true);
    try {
      const { error } = await supabase.functions.invoke("verify-admin-ip", {
        body: { action: "add_ip", ip_address: newIp.trim(), label: newLabel.trim() || "Manuel" },
      });
      if (error) throw error;
      toast({ title: "Eklendi", description: `${newIp} whitelist'e eklendi.` });
      setNewIp(""); setNewLabel("");
      fetchWhitelist();
    } catch (e: any) {
      toast({ title: "Hata", description: e.message, variant: "destructive" });
    }
    setAdding(false);
  };

  const removeIp = async (id: string) => {
    try {
      await supabase.functions.invoke("verify-admin-ip", {
        body: { action: "remove_ip", id },
      });
      toast({ title: "Kaldırıldı", description: "IP adresi devre dışı bırakıldı." });
      fetchWhitelist();
    } catch (e: any) {
      toast({ title: "Hata", description: e.message, variant: "destructive" });
    }
  };

  return (
    <Card className="border-border/60">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Lock className="h-5 w-5 text-primary" /> IP Whitelist Yönetimi
        </CardTitle>
        <CardDescription>
          Admin paneline sadece yetkili IP adreslerinden erişilebilir.
          {setupMode && (
            <Badge variant="outline" className="ml-2 border-amber-500 text-amber-600">
              Kurulum Modu — Tüm IP&apos;ler izinli
            </Badge>
          )}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center gap-3 p-3 bg-primary/5 border border-primary/10 rounded-xl">
          <Shield className="h-5 w-5 text-primary" />
          <div>
            <p className="text-sm font-medium">Mevcut IP Adresiniz</p>
            <code className="text-xs font-mono text-muted-foreground">{currentIp}</code>
          </div>
          {!whitelist.some((w: any) => w.ip_address === currentIp) && (
            <Button size="sm" variant="outline" className="ml-auto" onClick={() => { setNewIp(currentIp); setNewLabel("Admin mevcut IP"); }}>
              Bu IP&apos;yi Ekle
            </Button>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <Label className="text-xs mb-1 block">IP Adresi veya CIDR</Label>
            <Input placeholder="192.168.1.0/24 veya 85.100.50.25" value={newIp} onChange={e => setNewIp(e.target.value)} />
          </div>
          <div className="flex-1">
            <Label className="text-xs mb-1 block">Etiket</Label>
            <Input placeholder="Ofis VPN, Ev IP vb." value={newLabel} onChange={e => setNewLabel(e.target.value)} />
          </div>
          <div className="flex items-end">
            <Button onClick={addIp} disabled={adding || !newIp.trim()}>
              {adding ? <Activity className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4 mr-1" />}
              Ekle
            </Button>
          </div>
        </div>

        {loadingWl ? (
          <div className="flex justify-center py-8">
            <Activity className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : whitelist.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <AlertCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Henüz IP adresi eklenmemiş. Tüm IP&apos;ler izinli (kurulum modu).</p>
            <p className="text-xs mt-1">İlk IP eklendiğinde whitelist aktif olacaktır.</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>IP Adresi</TableHead>
                <TableHead>Etiket</TableHead>
                <TableHead>Durum</TableHead>
                <TableHead>Eklenme</TableHead>
                <TableHead className="text-right">İşlem</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {whitelist.map((entry: any) => (
                <TableRow key={entry.id}>
                  <TableCell className="font-mono text-sm">{entry.ip_address}</TableCell>
                  <TableCell>{entry.label}</TableCell>
                  <TableCell>
                    <Badge variant={entry.is_active ? "default" : "secondary"}>
                      {entry.is_active ? "Aktif" : "Devre Dışı"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {new Date(entry.created_at).toLocaleDateString("tr-TR")}
                  </TableCell>
                  <TableCell className="text-right">
                    {entry.is_active && (
                      <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => removeIp(entry.id)}>
                        <XCircle className="h-4 w-4" />
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        <div className="p-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-xl text-xs space-y-1">
          <p className="font-medium text-amber-800 dark:text-amber-300 flex items-center gap-1">
            <ShieldCheck className="h-4 w-4" /> Güvenlik Notu
          </p>
          <ul className="list-disc list-inside text-amber-700 dark:text-amber-400 space-y-1">
            <li>İlk IP eklendiğinde whitelist otomatik aktif olur</li>
            <li>Whitelist boşsa tüm IP&apos;ler izin verilir (kurulum modu)</li>
            <li>CIDR notasyonu desteklenir (ör: 192.168.1.0/24)</li>
            <li>Tüm erişim denemeleri audit log&apos;a kaydedilir</li>
            <li>VPN veya sabit IP kullanmanız önerilir</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};

const AdminDashboard = () => {
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [twoFAVerified, setTwoFAVerified] = useState(false);
  const [totpVerified, setTotpVerified] = useState(false);
  const [ipVerified, setIpVerified] = useState<null | boolean>(null);
  const [ipAddress, setIpAddress] = useState<string>("");
  const [ipSetupMode, setIpSetupMode] = useState(false);
  const [stats, setStats] = useState<Stats>({
    totalLawyers: 0, totalClients: 0, totalAppointments: 0,
    totalCaseListings: 0, pendingLawyers: 0, approvedLawyers: 0, activeAppointments: 0
  });
  const [lawyers, setLawyers] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [caseListings, setCaseListings] = useState<any[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [searchUsers, setSearchUsers] = useState("");
  const [searchLawyers, setSearchLawyers] = useState("");
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [selectedLawyerId, setSelectedLawyerId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [lastRefreshed, setLastRefreshed] = useState<Date>(new Date());

  // TOTP MFA status for admin (second factor on top of email OTP)
  const mfaStatus = useMFAStatus(twoFAVerified ? user : null);

  useEffect(() => {
    const checkAdminRole = async () => {
      if (!user) { setLoading(false); return; }
      const { data: roleData } = await supabase
        .from("user_roles").select("role").eq("user_id", user.id).eq("role", "admin").single();
      if (roleData) {
        setIsAdmin(true);
        const verified = sessionStorage.getItem(ADMIN_2FA_SESSION_KEY);
        if (verified === "true") setTwoFAVerified(true);

        // IP whitelist check
        try {
          const { data: ipData, error: ipErr } = await supabase.functions.invoke("verify-admin-ip", {
            body: { action: "check" },
          });
          if (ipErr) {
            setIpVerified(false);
          } else if (ipData?.allowed) {
            setIpVerified(true);
            setIpAddress(ipData.ip || "");
            setIpSetupMode(!!ipData.setup_mode);
          } else {
            setIpVerified(false);
            setIpAddress(ipData?.ip || "");
          }
        } catch {
          setIpVerified(false);
        }
      }
      setLoading(false);
    };
    checkAdminRole();
  }, [user]);

  const loadDashboardData = useCallback(async () => {
    try {
      const [lawyersRes, clientsRes, appointmentsRes, caseListingsRes, pendingRes, approvedRes, activeAptRes] =
        await Promise.all([
          supabase.from("lawyers").select("*", { count: "exact" }),
          supabase.from("clients").select("*", { count: "exact" }),
          supabase.from("appointments").select("*", { count: "exact" }),
          supabase.from("case_listings").select("*", { count: "exact" }),
          supabase.from("lawyers").select("*", { count: "exact" }).eq("approval_status", "pending"),
          supabase.from("lawyers").select("*", { count: "exact" }).eq("approval_status", "approved"),
          supabase.from("appointments").select("*", { count: "exact" }).in("status", ["confirmed", "pending"]),
        ]);

      setStats({
        totalLawyers: lawyersRes.count || 0,
        totalClients: clientsRes.count || 0,
        totalAppointments: appointmentsRes.count || 0,
        totalCaseListings: caseListingsRes.count || 0,
        pendingLawyers: pendingRes.count || 0,
        approvedLawyers: approvedRes.count || 0,
        activeAppointments: activeAptRes.count || 0,
      });
      setLawyers(lawyersRes.data || []);
      setClients(clientsRes.data || []);
      setAppointments(appointmentsRes.data || []);
      setCaseListings(caseListingsRes.data || []);

      const lawyerUsers = (lawyersRes.data || []).map((l: any) => ({
        id: l.id, name: l.name, email: l.email || l.phone, role: "Avukat",
        status: l.approval_status, is_banned: l.is_banned, created_at: l.created_at,
        specialization: l.specialization,
      }));
      const clientUsers = (clientsRes.data || []).map((c: any) => ({
        id: c.id, name: c.name, email: c.email, role: "Müvekkil",
        status: "active", is_banned: false, created_at: c.created_at, specialization: null,
      }));
      setAllUsers([...lawyerUsers, ...clientUsers]);
      setLastRefreshed(new Date());
    } catch (error) {
      toast({ title: "Hata", description: "Veriler yüklenirken bir hata oluştu", variant: "destructive" });
    }
  }, [toast]);

  useEffect(() => {
    if (twoFAVerified && isAdmin) {
      loadDashboardData();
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
      toast({ title: "✅ Onaylandı", description: "Avukat başarıyla onaylandı" });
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

  const banLawyer = async (lawyerId: string) => {
    const { error } = await supabase.from("lawyers").update({
      is_banned: true, banned_at: new Date().toISOString(),
    }).eq("id", lawyerId);
    if (!error) {
      toast({ title: "🚫 Banlı", description: "Avukat hesabı banlandı" });
      loadDashboardData();
    }
  };

  const filteredUsers = allUsers.filter(u =>
    !searchUsers ||
    u.name?.toLowerCase().includes(searchUsers.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchUsers.toLowerCase())
  );

  const filteredLawyers = lawyers.filter(l =>
    !searchLawyers ||
    l.name?.toLowerCase().includes(searchLawyers.toLowerCase()) ||
    l.specialization?.toLowerCase().includes(searchLawyers.toLowerCase())
  );

  const handleSignOut = async () => {
    sessionStorage.removeItem(ADMIN_2FA_SESSION_KEY);
    await signOut();
    window.location.href = "/";
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <Activity className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (!user || !isAdmin) return <Navigate to="/auth" replace />;

  // Layer 0: IP Whitelist verification
  if (ipVerified === false) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden">
        <div className="absolute top-10 left-10 w-72 h-72 bg-destructive/5 rounded-full blur-3xl pointer-events-none" />
        <Card className="w-full max-w-md shadow-2xl border border-destructive/30 bg-card/90 backdrop-blur-sm relative z-10">
          <CardHeader className="text-center space-y-3 pb-4">
            <div className="w-16 h-16 bg-destructive/10 border border-destructive/20 rounded-2xl flex items-center justify-center mx-auto">
              <ServerCrash className="h-8 w-8 text-destructive" />
            </div>
            <CardTitle className="text-2xl font-bold">Erişim Engellendi</CardTitle>
            <CardDescription>
              Bu IP adresi admin paneline erişim için yetkilendirilmemiş.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-destructive/5 border border-destructive/20 rounded-xl text-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">IP Adresiniz:</span>
                <code className="font-mono text-foreground bg-muted px-2 py-0.5 rounded">{ipAddress || "Bilinmiyor"}</code>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Admin paneline yalnızca yetkili IP adreslerinden erişilebilir. 
                Lütfen şirket VPN'inize bağlanın veya sistem yöneticisiyle iletişime geçin.
              </p>
            </div>
            <Button variant="outline" className="w-full" onClick={() => window.location.href = "/"}>
              Ana Sayfaya Dön
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (ipVerified === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <Shield className="h-8 w-8 animate-pulse text-primary" />
          <p className="text-sm text-muted-foreground">IP doğrulaması yapılıyor...</p>
        </div>
      </div>
    );
  }

  // Layer 1: Email OTP verification
  if (!twoFAVerified) {
    return (
      <Admin2FAGate
        userEmail={user.email || ""}
        userId={user.id}
        onVerified={() => setTwoFAVerified(true)}
      />
    );
  }

  // Layer 2: TOTP MFA (Authenticator App) – mandatory for admins
  if (mfaStatus.state === "not_enrolled") {
    return (
      <MFASetupModal
        open={true}
        mandatory={true}
        userType="admin"
        onSuccess={() => { mfaStatus.refresh(); setTotpVerified(true); }}
      />
    );
  }

  if (mfaStatus.state === "needs_challenge" && mfaStatus.factorId) {
    return (
      <MFAVerificationGate
        factorId={mfaStatus.factorId}
        userEmail={user.email}
        userType="admin"
        onSuccess={() => { mfaStatus.refresh(); setTotpVerified(true); }}
        onSignOut={async () => {
          sessionStorage.removeItem(ADMIN_2FA_SESSION_KEY);
          await signOut();
          window.location.href = "/";
        }}
      />
    );
  }

  const statCards = [
    { label: "Toplam Avukat", value: stats.totalLawyers, icon: Briefcase, sub: `${stats.approvedLawyers} onaylı`, color: "text-primary" },
    { label: "Toplam Müvekkil", value: stats.totalClients, icon: Users, sub: "kayıtlı kullanıcı", color: "text-primary" },
    { label: "Aktif Randevular", value: stats.activeAppointments, icon: Calendar, sub: "devam eden", color: "text-primary" },
    { label: "Vakalar", value: stats.totalCaseListings, icon: FileText, sub: "toplam ilan", color: "text-primary" },
    { label: "Onay Bekleyen", value: stats.pendingLawyers, icon: Clock, sub: "avukat", color: "text-destructive", highlight: true },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      {/* Admin header bar */}
      <div className="fixed top-0 left-0 right-0 z-40 h-1 bg-gradient-to-r from-primary via-primary/70 to-primary/30" />

      <div className="container mx-auto px-4 pt-24 pb-8">
        {/* Page Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary/10 border border-primary/20 rounded-xl flex items-center justify-center">
              <ShieldCheck className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Admin Paneli</h1>
              <div className="flex items-center gap-2 mt-0.5">
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                <p className="text-xs text-muted-foreground">
                  2FA aktif — {user.email} — Son güncelleme: {lastRefreshed.toLocaleTimeString("tr-TR")}
                </p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={loadDashboardData}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Yenile
            </Button>
            <Button variant="ghost" size="sm" onClick={handleSignOut} className="text-destructive hover:text-destructive">
              <LogOut className="h-4 w-4 mr-2" />
              Çıkış
            </Button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          {statCards.map(s => (
            <Card key={s.label} className={`${s.highlight ? "border-destructive/40 bg-destructive/5" : "border-border/60"} transition-all hover:shadow-md`}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs font-medium text-muted-foreground">{s.label}</CardTitle>
                <s.icon className={`h-4 w-4 ${s.color}`} />
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${s.highlight ? "text-destructive" : "text-foreground"}`}>{s.value}</div>
                <p className="text-xs text-muted-foreground mt-1">{s.sub}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Security Status Bar */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-8">
          <Card className="border-border/60 bg-muted/20">
            <CardContent className="py-3 px-4 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <Lock className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-xs font-semibold text-foreground">AES-256 Şifreleme</p>
                <p className="text-xs text-muted-foreground">TCKN ve hassas veriler şifrelenmiş</p>
              </div>
              <Badge variant="outline" className="ml-auto text-xs">Aktif</Badge>
            </CardContent>
          </Card>
          <Card className="border-border/60 bg-muted/20">
            <CardContent className="py-3 px-4 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <ShieldCheck className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-xs font-semibold text-foreground">2FA + OTP Doğrulama</p>
                <p className="text-xs text-muted-foreground">Admin girişi çift faktörlü</p>
              </div>
              <Badge variant="outline" className="ml-auto text-xs">Aktif</Badge>
            </CardContent>
          </Card>
          <Card className="border-border/60 bg-muted/20">
            <CardContent className="py-3 px-4 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <Activity className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-xs font-semibold text-foreground">RLS + IDOR Koruması</p>
                <p className="text-xs text-muted-foreground">Tüm tablolar satır güvenliğinde</p>
              </div>
              <Badge variant="outline" className="ml-auto text-xs">Aktif</Badge>
            </CardContent>
          </Card>
        </div>

        {/* Main Tabs */}
        <Tabs defaultValue="users" className="space-y-4">
          <div className="overflow-x-auto">
            <TabsList className="flex gap-1 h-auto bg-muted/50 p-1 rounded-xl w-max min-w-full md:w-auto">
              <TabsTrigger value="users" className="rounded-lg text-xs md:text-sm">
                <Users className="h-4 w-4 mr-1.5" /> Kullanıcılar
              </TabsTrigger>
              <TabsTrigger value="lawyers" className="rounded-lg text-xs md:text-sm">
                <Briefcase className="h-4 w-4 mr-1.5" /> Avukatlar
                {stats.pendingLawyers > 0 && (
                  <Badge variant="destructive" className="ml-1.5 text-xs h-4 px-1">{stats.pendingLawyers}</Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="add-lawyer" className="rounded-lg text-xs md:text-sm">
                <UserPlus className="h-4 w-4 mr-1.5" /> Avukat Ekle
              </TabsTrigger>
              <TabsTrigger value="verification" className="rounded-lg text-xs md:text-sm">
                <GraduationCap className="h-4 w-4 mr-1.5" /> Belge Doğrulama
              </TabsTrigger>
              <TabsTrigger value="clients" className="rounded-lg text-xs md:text-sm">
                <Users className="h-4 w-4 mr-1.5" /> Müvekkiller
              </TabsTrigger>
              <TabsTrigger value="appointments" className="rounded-lg text-xs md:text-sm">
                <Calendar className="h-4 w-4 mr-1.5" /> Randevular
              </TabsTrigger>
              <TabsTrigger value="cases" className="rounded-lg text-xs md:text-sm">
                <FileText className="h-4 w-4 mr-1.5" /> Vakalar
              </TabsTrigger>
              <TabsTrigger value="documents" className="rounded-lg text-xs md:text-sm">
                <FileCheck className="h-4 w-4 mr-1.5" /> UYAP Belgeler
              </TabsTrigger>
              <TabsTrigger value="audit" className="rounded-lg text-xs md:text-sm">
                <Shield className="h-4 w-4 mr-1.5" /> Audit Log
              </TabsTrigger>
              <TabsTrigger value="disputes" className="rounded-lg text-xs md:text-sm">
                <AlertCircle className="h-4 w-4 mr-1.5" /> Uyuşmazlıklar
              </TabsTrigger>
              <TabsTrigger value="payouts" className="rounded-lg text-xs md:text-sm">
                <Wallet className="h-4 w-4 mr-1.5" /> Hakediş
              </TabsTrigger>
              <TabsTrigger value="eft-matching" className="rounded-lg text-xs md:text-sm">
                <Banknote className="h-4 w-4 mr-1.5" /> EFT Eşleştirme
              </TabsTrigger>
              <TabsTrigger value="ip-whitelist" className="rounded-lg text-xs md:text-sm">
                <Lock className="h-4 w-4 mr-1.5" /> IP Güvenliği
              </TabsTrigger>
              <TabsTrigger value="iyzico" className="rounded-lg text-xs md:text-sm">
                <CreditCard className="h-4 w-4 mr-1.5" /> Iyzico
              </TabsTrigger>
            </TabsList>
          </div>

          {/* ALL USERS */}
          <TabsContent value="users">
            <Card className="border-border/60">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Users className="h-5 w-5 text-primary" /> Tüm Kullanıcılar
                </CardTitle>
                <CardDescription>Sisteme kayıtlı tüm avukat ve müvekkiller — {allUsers.length} kayıt</CardDescription>
                <div className="relative mt-2">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Ad veya e-posta ile ara..."
                    value={searchUsers}
                    onChange={(e) => setSearchUsers(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg border border-border/40 overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/30">
                        <TableHead>Ad Soyad</TableHead>
                        <TableHead>E-posta</TableHead>
                        <TableHead>Rol</TableHead>
                        <TableHead>Uzmanlık</TableHead>
                        <TableHead>Durum</TableHead>
                        <TableHead>Kayıt</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredUsers.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center text-muted-foreground py-12">
                            <Users className="h-8 w-8 mx-auto mb-2 opacity-30" />
                            Kullanıcı bulunamadı
                          </TableCell>
                        </TableRow>
                      ) : filteredUsers.map((u) => (
                        <TableRow key={`${u.role}-${u.id}`} className="hover:bg-muted/20">
                          <TableCell className="font-medium">{u.name}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                              <Mail className="h-3 w-3" />
                              {u.email || "—"}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant={u.role === "Avukat" ? "default" : "secondary"} className="text-xs">
                              {u.role}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">{u.specialization || "—"}</TableCell>
                          <TableCell>
                            {u.is_banned ? (
                              <Badge variant="destructive" className="text-xs">Banlı</Badge>
                            ) : u.status === "approved" || u.status === "active" ? (
                              <Badge className="bg-primary text-primary-foreground text-xs">Aktif</Badge>
                            ) : u.status === "pending" ? (
                              <Badge variant="secondary" className="text-xs">Bekliyor</Badge>
                            ) : (
                              <Badge variant="destructive" className="text-xs">Reddedildi</Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {new Date(u.created_at).toLocaleDateString("tr-TR")}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* LAWYERS */}
          <TabsContent value="lawyers">
            <Card className="border-border/60">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Briefcase className="h-5 w-5 text-primary" /> Avukat Listesi
                </CardTitle>
                <CardDescription>Tüm avukatları görüntüleyin, onaylayın, reddedin veya banlayin — {lawyers.length} kayıt</CardDescription>
                <div className="relative mt-2">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Ad veya uzmanlık ile ara..."
                    value={searchLawyers}
                    onChange={(e) => setSearchLawyers(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg border border-border/40 overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/30">
                        <TableHead>Ad</TableHead>
                        <TableHead>Telefon</TableHead>
                        <TableHead>Uzmanlık</TableHead>
                        <TableHead>Deneyim</TableHead>
                        <TableHead>Durum</TableHead>
                        <TableHead>İşlemler</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredLawyers.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center text-muted-foreground py-12">
                            <Briefcase className="h-8 w-8 mx-auto mb-2 opacity-30" />
                            Avukat bulunamadı
                          </TableCell>
                        </TableRow>
                      ) : filteredLawyers.map((lawyer) => (
                        <TableRow key={lawyer.id} className={`hover:bg-muted/20 ${lawyer.is_banned ? "opacity-50" : ""}`}>
                          <TableCell className="font-medium">
                            <div>
                              {lawyer.name}
                              {lawyer.is_banned && <Badge variant="destructive" className="ml-2 text-xs">Banlı</Badge>}
                            </div>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">{lawyer.phone}</TableCell>
                          <TableCell className="text-sm">{lawyer.specialization}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">{lawyer.experience} yıl</TableCell>
                          <TableCell>
                            <Badge variant={
                              lawyer.approval_status === "approved" ? "default" :
                              lawyer.approval_status === "pending" ? "secondary" : "destructive"
                            } className="text-xs">
                              {lawyer.approval_status === "approved" ? "Onaylı" :
                               lawyer.approval_status === "pending" ? "Bekliyor" : "Reddedildi"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1.5 flex-wrap">
                              {lawyer.approval_status === "pending" && (
                                <>
                                  <Button size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground h-7 text-xs"
                                    onClick={() => approveLawyer(lawyer.id)}>
                                    <CheckCircle2 className="h-3 w-3 mr-1" /> Onayla
                                  </Button>
                                  <Button size="sm" variant="destructive" className="h-7 text-xs"
                                    onClick={() => { setSelectedLawyerId(lawyer.id); setRejectDialogOpen(true); }}>
                                    <XCircle className="h-3 w-3 mr-1" /> Reddet
                                  </Button>
                                </>
                              )}
                              {!lawyer.is_banned && lawyer.approval_status === "approved" && (
                                <Button size="sm" variant="outline" className="h-7 text-xs border-destructive/40 text-destructive hover:bg-destructive/10"
                                  onClick={() => banLawyer(lawyer.id)}>
                                  🚫 Banla
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ADD LAWYER */}
          <TabsContent value="add-lawyer">
            <Card className="border-border/60">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <UserPlus className="h-5 w-5 text-primary" /> Manuel Avukat Ekleme
                </CardTitle>
                <CardDescription>
                  Sisteme doğrudan onaylı avukat ekleyin. Bu işlem audit loguna kaydedilir.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-4 p-3 bg-primary/5 border border-primary/10 rounded-xl text-sm text-muted-foreground flex items-start gap-2">
                  <ShieldCheck className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                  <span>Manuel eklenen avukatlar otomatik olarak <strong>onaylı</strong> statüsünde oluşturulur. Baro sicil ve belge doğrulaması sonradan tamamlanabilir.</span>
                </div>
                <AddLawyerPanel onSuccess={loadDashboardData} />
              </CardContent>
            </Card>
          </TabsContent>

          {/* VERIFICATION */}
          <TabsContent value="verification">
            <Card className="border-border/60">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <GraduationCap className="h-5 w-5 text-primary" /> Avukat Belge Doğrulama
                </CardTitle>
                <CardDescription>
                  Baro sicil kayıtları, QR kodlu mezuniyet belgeleri — onay/red/banlama
                </CardDescription>
              </CardHeader>
              <CardContent>
                <AdminLawyerVerificationPanel />
              </CardContent>
            </Card>
          </TabsContent>

          {/* CLIENTS */}
          <TabsContent value="clients">
            <Card className="border-border/60">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Users className="h-5 w-5 text-primary" /> Müvekkil Listesi
                </CardTitle>
                <CardDescription>{clients.length} kayıtlı müvekkil</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg border border-border/40 overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/30">
                        <TableHead>Ad</TableHead>
                        <TableHead>E-posta</TableHead>
                        <TableHead>Telefon</TableHead>
                        <TableHead>Kayıt</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {clients.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={4} className="text-center text-muted-foreground py-12">
                            <Users className="h-8 w-8 mx-auto mb-2 opacity-30" />
                            Müvekkil bulunamadı
                          </TableCell>
                        </TableRow>
                      ) : clients.map((client) => (
                        <TableRow key={client.id} className="hover:bg-muted/20">
                          <TableCell className="font-medium">{client.name}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                              <Mail className="h-3 w-3" /> {client.email}
                            </div>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">{client.phone || "—"}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {new Date(client.created_at).toLocaleDateString("tr-TR")}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* APPOINTMENTS */}
          <TabsContent value="appointments">
            <Card className="border-border/60">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Calendar className="h-5 w-5 text-primary" /> Randevu Listesi
                </CardTitle>
                <CardDescription>{appointments.length} toplam randevu</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg border border-border/40 overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/30">
                        <TableHead>Tarih</TableHead>
                        <TableHead>Saat</TableHead>
                        <TableHead>Tür</TableHead>
                        <TableHead>Durum</TableHead>
                        <TableHead>Fiyat</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {appointments.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center text-muted-foreground py-12">
                            <Calendar className="h-8 w-8 mx-auto mb-2 opacity-30" />
                            Randevu bulunamadı
                          </TableCell>
                        </TableRow>
                      ) : appointments.map((a) => (
                        <TableRow key={a.id} className="hover:bg-muted/20">
                          <TableCell className="text-sm">{new Date(a.appointment_date).toLocaleDateString("tr-TR")}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">{a.start_time}</TableCell>
                          <TableCell className="text-sm">{a.consultation_type}</TableCell>
                          <TableCell>
                            <Badge variant={a.status === "confirmed" ? "default" : a.status === "pending" ? "secondary" : "destructive"} className="text-xs">
                              {a.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm font-medium">{((a as any).grand_total ?? (a as any).lawyer_net_amount ?? 0).toLocaleString("tr-TR")} ₺</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* CASES */}
          <TabsContent value="cases">
            <Card className="border-border/60">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <FileText className="h-5 w-5 text-primary" /> Vaka Listesi
                </CardTitle>
                <CardDescription>{caseListings.length} toplam vaka ilanı</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg border border-border/40 overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/30">
                        <TableHead>Başlık</TableHead>
                        <TableHead>Uzmanlık</TableHead>
                        <TableHead>Bütçe</TableHead>
                        <TableHead>Durum</TableHead>
                        <TableHead>Tarih</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {caseListings.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center text-muted-foreground py-12">
                            <FileText className="h-8 w-8 mx-auto mb-2 opacity-30" />
                            Vaka bulunamadı
                          </TableCell>
                        </TableRow>
                      ) : caseListings.map((c) => (
                        <TableRow key={c.id} className="hover:bg-muted/20">
                          <TableCell className="font-medium text-sm">{c.title}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">{c.specialization}</TableCell>
                          <TableCell className="text-sm font-medium">{c.budget} ₺</TableCell>
                          <TableCell>
                            <Badge variant={c.status === "active" ? "default" : "secondary"} className="text-xs">{c.status}</Badge>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">{new Date(c.created_at).toLocaleDateString("tr-TR")}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* UYAP DOCUMENTS */}
          <TabsContent value="documents">
            <Card className="border-border/60">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <FileCheck className="h-5 w-5 text-primary" /> UYAP Belge Doğrulama
                </CardTitle>
              </CardHeader>
              <CardContent>
                <AdminDocumentVerification />
              </CardContent>
            </Card>
          </TabsContent>

          {/* AUDIT */}
          <TabsContent value="audit">
            <Card className="border-border/60">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Shield className="h-5 w-5 text-primary" /> Audit Log Yönetimi
                </CardTitle>
                <CardDescription>Sistem aktiviteleri ve kullanıcı işlemleri güvenlik kaydı</CardDescription>
              </CardHeader>
              <CardContent>
                <AuditLogViewer />
              </CardContent>
            </Card>
          </TabsContent>

          {/* DISPUTES */}
          <TabsContent value="disputes">
            <AdminDisputeCenter />
          </TabsContent>

          {/* PAYOUTS */}
          <TabsContent value="payouts">
            <AdminPayoutBatchManager />
          </TabsContent>

          {/* EFT MATCHING */}
          <TabsContent value="eft-matching">
            <AdminEftMatchingPanel />
          </TabsContent>

          {/* IP WHITELIST */}
          <TabsContent value="ip-whitelist">
            <AdminIPWhitelistPanel currentIp={ipAddress} setupMode={ipSetupMode} />
          </TabsContent>

          {/* IYZICO CONNECTION TEST */}
          <TabsContent value="iyzico">
            <IyzicoConnectionTest />
          </TabsContent>
        </Tabs>
      </div>

      {/* Reject Dialog */}
      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Avukat Reddetme</DialogTitle>
            <DialogDescription>Avukatın red nedeni kayıt altına alınacaktır.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Textarea
              placeholder="Red nedenini detaylı açıklayın..."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={3}
            />
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setRejectDialogOpen(false)} className="flex-1">İptal</Button>
              <Button variant="destructive" onClick={rejectLawyer} disabled={!rejectReason} className="flex-1">
                <XCircle className="h-4 w-4 mr-2" /> Reddet
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminDashboard;
