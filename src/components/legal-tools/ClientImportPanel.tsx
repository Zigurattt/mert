// Müvekkil bilgilerini Belge Sihirbazına aktarma paneli.
// - Mevcut 360 müvekkili tek tıkla Davacı/Davalı olarak aktarır.
// - "+" ile diğer müvekkilleri seçip aktarır veya 360 sayfasına yönlendirir.
// - Test modunda demo verilerle de doldurabilir.
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useTestMode } from "@/contexts/TestModeContext";
import { generateDemoLawyerClients } from "@/utils/demoDataGenerator";
import { TURKISH_PROVINCES } from "@/constants/turkishLocations";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UserPlus, Users, Sparkles, ExternalLink, Search, Wand2, CheckCircle2, Building2, Briefcase } from "lucide-react";
import { toast } from "sonner";

interface MiniClient {
  id: string;
  name: string;
  email?: string | null;
  phone?: string | null;
}

interface Props {
  currentClientId?: string | null;
  // mevcut alan değerleri ve setter
  fieldKeys: string[];
  onApply: (patch: Record<string, string>) => void;
}

const TR_CITIES = ["İstanbul", "Ankara", "İzmir", "Bursa", "Antalya", "Konya", "Adana", "Gaziantep"];
const TR_STREETS = ["Atatürk Cad.", "Cumhuriyet Mah. Bahar Sk.", "İnönü Cad.", "Barbaros Bulv.", "Mithatpaşa Cad."];

function fakeTc(): string {
  // 11 haneli plausible TC (gerçek değil)
  let s = String(Math.floor(1 + Math.random() * 9));
  for (let i = 0; i < 10; i++) s += Math.floor(Math.random() * 10);
  return s;
}
function fakeAddress(): string {
  const c = TR_CITIES[Math.floor(Math.random() * TR_CITIES.length)];
  const st = TR_STREETS[Math.floor(Math.random() * TR_STREETS.length)];
  return `${st} No:${Math.floor(1 + Math.random() * 120)} D:${Math.floor(1 + Math.random() * 20)} ${c}`;
}

function buildPatch(
  c: MiniClient,
  role: "plaintiff" | "defendant",
  fieldKeys: string[],
  withFake = false,
): Record<string, string> {
  const out: Record<string, string> = {};
  const hasName = fieldKeys.includes(`${role}_name`);
  if (hasName) out[`${role}_name`] = c.name;
  if (fieldKeys.includes(`${role}_address`) && withFake) out[`${role}_address`] = fakeAddress();
  if (fieldKeys.includes(`${role}_tc`) && withFake) out[`${role}_tc`] = fakeTc();
  if (fieldKeys.includes(`${role}_phone`)) out[`${role}_phone`] = c.phone || "";
  if (fieldKeys.includes(`${role}_email`)) out[`${role}_email`] = c.email || "";
  return out;
}

export const ClientImportPanel = ({ currentClientId, fieldKeys, onApply }: Props) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isTestMode } = useTestMode();
  const [clients, setClients] = useState<MiniClient[]>([]);
  const [current, setCurrent] = useState<MiniClient | null>(null);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [lawyerCity, setLawyerCity] = useState<string>("");
  const lawyerAutoFilledRef = useRef(false);

  const PROVINCES = useMemo(() => Object.keys(TURKISH_PROVINCES).sort((a, b) => a.localeCompare(b, "tr-TR")), []);

  // Avukatın kendi bilgilerini otomatik aktar (lawyer_name, lawyer_bar_no, lawyer_address, court_city)
  useEffect(() => {
    if (lawyerAutoFilledRef.current) return;
    const apply = (patch: Record<string, string>, city: string) => {
      lawyerAutoFilledRef.current = true;
      if (city) setLawyerCity(city);
      if (Object.keys(patch).length) onApply(patch);
    };
    if (isTestMode) {
      const patch: Record<string, string> = {};
      if (fieldKeys.includes("lawyer_name")) patch.lawyer_name = "Av. Demo Hesap";
      if (fieldKeys.includes("lawyer_bar_no")) patch.lawyer_bar_no = "İstanbul Barosu / 12345";
      if (fieldKeys.includes("lawyer_address")) patch.lawyer_address = "Levent Mah. Büyükdere Cad. No:185 Şişli / İstanbul";
      if (fieldKeys.includes("court_city")) patch.court_city = "İstanbul";
      apply(patch, "İstanbul");
      return;
    }
    if (!user?.id) return;
    supabase.from("lawyers")
      .select("name,bar_association,bar_registry_number,address_city,address_full,firm_address,location")
      .eq("user_id", user.id).maybeSingle()
      .then(({ data }) => {
        if (!data) return;
        const patch: Record<string, string> = {};
        if (fieldKeys.includes("lawyer_name")) patch.lawyer_name = `Av. ${data.name || ""}`.trim();
        if (fieldKeys.includes("lawyer_bar_no")) {
          patch.lawyer_bar_no = [data.bar_association, data.bar_registry_number].filter(Boolean).join(" / ");
        }
        if (fieldKeys.includes("lawyer_address")) {
          patch.lawyer_address = data.address_full || data.firm_address || data.location || "";
        }
        const city = data.address_city || "";
        if (city && fieldKeys.includes("court_city")) patch.court_city = city;
        apply(patch, city);
      });
  }, [user?.id, isTestMode, fieldKeys, onApply]);

  const onCityChange = (city: string) => {
    setLawyerCity(city);
    if (fieldKeys.includes("court_city")) onApply({ court_city: city });
  };


  // Listeyi getir (real veya demo)
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        if (isTestMode) {
          const demo = generateDemoLawyerClients() as any[];
          const list: MiniClient[] = demo.map((d) => ({
            id: d.id, name: d.name, email: d.email, phone: d.phone,
          }));
          if (!cancelled) setClients(list);
        } else if (user?.id) {
          const { data: apts } = await supabase
            .from("appointments")
            .select("client_id, clients(id,name,email,phone)")
            .eq("lawyer_id", user.id)
            .order("appointment_date", { ascending: false })
            .limit(500);
          const map = new Map<string, MiniClient>();
          (apts || []).forEach((a: any) => {
            const c = a.clients;
            if (c?.id) map.set(c.id, { id: c.id, name: c.name || "İsimsiz", email: c.email, phone: c.phone });
          });
          if (!cancelled) setClients(Array.from(map.values()));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [user?.id, isTestMode]);

  // Mevcut müvekkili belirle
  useEffect(() => {
    if (!currentClientId) { setCurrent(null); return; }
    const found = clients.find((c) => c.id === currentClientId);
    if (found) { setCurrent(found); return; }
    if (isTestMode) return;
    // DB'den çek
    supabase.from("clients").select("id,name,email,phone").eq("id", currentClientId).maybeSingle()
      .then(({ data }) => { if (data) setCurrent(data as MiniClient); });
  }, [currentClientId, clients, isTestMode]);

  const filtered = useMemo(() => {
    const q = search.trim().toLocaleLowerCase("tr-TR");
    if (!q) return clients;
    return clients.filter((c) => c.name.toLocaleLowerCase("tr-TR").includes(q) || (c.email || "").toLowerCase().includes(q));
  }, [clients, search]);

  const apply = (c: MiniClient, role: "plaintiff" | "defendant") => {
    const patch = buildPatch(c, role, fieldKeys, isTestMode);
    if (Object.keys(patch).length === 0) {
      toast.info(`Bu şablonda ${role === "plaintiff" ? "davacı" : "davalı"} alanları yok.`);
      return;
    }
    onApply(patch);
    toast.success(`${c.name} → ${role === "plaintiff" ? "Davacı" : "Davalı"} olarak aktarıldı.`);
  };

  const goTo360 = (c: MiniClient) => {
    setOpen(false);
    navigate("/avukat-dashboard");
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent("switchTab", { detail: { tab: "workspace-clients", clientId: c.id } }));
    }, 100);
  };

  const fillDemo = () => {
    const patch: Record<string, string> = {};
    const [a, b] = clients.length >= 2 ? [clients[0], clients[1]] : [
      { id: "x1", name: "Ayşe Yılmaz", email: "ayse@ornek.com", phone: "+90 555 111 22 33" },
      { id: "x2", name: "Mehmet Demir Ltd. Şti.", email: "info@demirltd.com", phone: "+90 312 444 55 66" },
    ];
    Object.assign(patch, buildPatch(a, "plaintiff", fieldKeys, true));
    Object.assign(patch, buildPatch(b, "defendant", fieldKeys, true));
    if (fieldKeys.includes("court_city")) patch.court_city = "İstanbul";
    if (fieldKeys.includes("lawyer_name")) patch.lawyer_name = "Av. Demo Hesap";
    if (fieldKeys.includes("lawyer_bar_no")) patch.lawyer_bar_no = "İstanbul Barosu / 12345";
    if (fieldKeys.includes("lawyer_address")) patch.lawyer_address = fakeAddress();
    onApply(patch);
    toast.success("Demo verilerle dolduruldu — değiştirebilirsiniz.");
  };

  const hasPlaintiff = fieldKeys.includes("plaintiff_name");
  const hasDefendant = fieldKeys.includes("defendant_name");

  return (
    <Card className="p-3 bg-primary/5 border-primary/20">
      <div className="flex items-center justify-between gap-2 flex-wrap mb-2">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-primary" />
          <span className="text-xs font-medium">Müvekkil Aktarımı</span>
          {isTestMode && <Badge variant="outline" className="text-[9px]">Demo</Badge>}
        </div>
        <Button size="sm" variant="outline" className="h-7 text-[11px] gap-1" onClick={fillDemo}>
          <Wand2 className="w-3 h-3" /> Demo verilerle doldur
        </Button>
      </div>

      {/* Avukat bilgisi + Mahkeme şehri (81 il) */}
      {fieldKeys.includes("court_city") && (
        <div className="flex items-center gap-2 flex-wrap mb-2 pb-2 border-b border-primary/10">
          <Briefcase className="w-3.5 h-3.5 text-muted-foreground" />
          <span className="text-[11px] text-muted-foreground">Avukat bilgileriniz otomatik dolduruldu.</span>
          <div className="flex items-center gap-1.5 ml-auto">
            <Building2 className="w-3.5 h-3.5 text-muted-foreground" />
            <Label className="text-[11px]">Mahkeme şehri:</Label>
            <Select value={lawyerCity} onValueChange={onCityChange}>
              <SelectTrigger className="h-7 w-40 text-[11px]"><SelectValue placeholder="İl seçin" /></SelectTrigger>
              <SelectContent className="max-h-72">
                {PROVINCES.map((p) => <SelectItem key={p} value={p} className="text-xs">{p}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
      )}

      <div className="flex items-center gap-2 flex-wrap">
        {current ? (
          <>
            <Badge variant="secondary" className="text-[11px] gap-1">
              <CheckCircle2 className="w-3 h-3" /> Aktif: {current.name}
            </Badge>
            {hasPlaintiff && (
              <Button size="sm" className="h-7 text-[11px]" onClick={() => apply(current, "plaintiff")}>
                Davacı olarak doldur
              </Button>
            )}
            {hasDefendant && (
              <Button size="sm" variant="outline" className="h-7 text-[11px]" onClick={() => apply(current, "defendant")}>
                Davalı olarak doldur
              </Button>
            )}
          </>
        ) : (
          <span className="text-[11px] text-muted-foreground">
            Bir müvekkilin 360° sayfasından açtıysanız bilgileri otomatik aktarılır.
          </span>
        )}

        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button size="sm" variant="outline" className="h-7 text-[11px] gap-1 ml-auto">
              <UserPlus className="w-3.5 h-3.5" /> Müvekkil bilgilerini aktar
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-[340px] p-2">
            <div className="relative mb-2">
              <Search className="w-3.5 h-3.5 absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Müvekkil ara…"
                className="h-8 pl-7 text-xs"
              />
            </div>
            <div className="max-h-72 overflow-y-auto divide-y">
              {loading && <div className="text-xs text-muted-foreground p-2">Yükleniyor…</div>}
              {!loading && filtered.length === 0 && (
                <div className="text-xs text-muted-foreground p-2">Müvekkil bulunamadı.</div>
              )}
              {filtered.map((c) => (
                <div key={c.id} className="py-2">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="text-xs font-medium truncate">{c.name}</div>
                    {c.id === currentClientId && <Badge variant="secondary" className="text-[9px]">Aktif</Badge>}
                  </div>
                  {c.email && <div className="text-[10px] text-muted-foreground truncate">{c.email}</div>}
                  <div className="flex items-center gap-1 mt-1.5 flex-wrap">
                    {hasPlaintiff && (
                      <Button size="sm" variant="outline" className="h-6 text-[10px] px-2"
                        onClick={() => { apply(c, "plaintiff"); setOpen(false); }}>
                        Davacı
                      </Button>
                    )}
                    {hasDefendant && (
                      <Button size="sm" variant="outline" className="h-6 text-[10px] px-2"
                        onClick={() => { apply(c, "defendant"); setOpen(false); }}>
                        Davalı
                      </Button>
                    )}
                    {c.id !== currentClientId && (
                      <Button size="sm" variant="ghost" className="h-6 text-[10px] px-2 ml-auto gap-1"
                        onClick={() => goTo360(c)}>
                        <ExternalLink className="w-3 h-3" /> 360°
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </Card>
  );
};

export default ClientImportPanel;
