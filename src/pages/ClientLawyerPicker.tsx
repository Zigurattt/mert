import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ListSkeleton } from "@/components/ui/list-skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { ShieldCheck, Search, MapPin, Send, BookOpen, Info, ArrowLeft } from "lucide-react";
import { PROVINCE_LIST } from "@/constants/turkishLocations";

interface DirectoryLawyer {
  id: string;
  name: string;
  specialization: string;
  location: string | null;
  bar_association: string | null;
  profile_image: string | null;
  experience: number | null;
}

interface CaseListingRow {
  id: string;
  title: string;
  description: string;
  specialization: string;
  client_id: string;
}

const ClientLawyerPicker = () => {
  const { caseId } = useParams<{ caseId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();

  const [caseRow, setCaseRow] = useState<CaseListingRow | null>(null);
  const [lawyers, setLawyers] = useState<DirectoryLawyer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [city, setCity] = useState<string>("all");
  const [selectedLawyerId, setSelectedLawyerId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!caseId || !user) return;
    (async () => {
      setLoading(true);
      try {
        // 1) Case row (RLS: only owner client can read)
        const { data: caseData, error: caseErr } = await supabase
          .from("case_listings")
          .select("id, title, description, specialization, client_id")
          .eq("id", caseId)
          .maybeSingle();
        if (caseErr) throw caseErr;
        if (!caseData) {
          toast({
            title: "Vaka bulunamadı",
            description: "Bu vakaya erişim yetkiniz yok ya da kayıt silinmiş.",
            variant: "destructive",
          });
          navigate("/musvekkil-davalarim");
          return;
        }
        setCaseRow(caseData as CaseListingRow);

        // 2) Lawyer directory matching specialization, alphabetical
        const spec = (caseData as CaseListingRow).specialization;
        const { data: lawyerData, error: lawyerErr } = await supabase
          .from("lawyers")
          .select(
            "id, name, specialization, location, bar_association, profile_image, experience, status"
          )
          .eq("status", "active")
          .order("name", { ascending: true });
        if (lawyerErr) throw lawyerErr;

        // Spec match (substring match for compound specs)
        const filtered = (lawyerData ?? []).filter((l: any) => {
          if (!spec) return true;
          const s = String(l.specialization ?? "").toLowerCase();
          return s.includes(spec.toLowerCase()) || spec.toLowerCase().includes(s);
        });
        setLawyers(filtered as DirectoryLawyer[]);
      } catch (e) {
        console.error("LawyerPicker load error", e);
        toast({
          title: "Yükleme hatası",
          description: "Avukat rehberi yüklenemedi.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    })();
  }, [caseId, user, navigate, toast]);

  const visible = useMemo(() => {
    let out = lawyers;
    if (city !== "all") {
      out = out.filter((l) =>
        (l.location ?? "").toLowerCase().includes(city.toLowerCase())
      );
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      out = out.filter(
        (l) =>
          l.name.toLowerCase().includes(q) ||
          (l.bar_association ?? "").toLowerCase().includes(q)
      );
    }
    return out;
  }, [lawyers, city, search]);

  const sendRequest = async () => {
    if (!caseRow || !selectedLawyerId) return;
    setSubmitting(true);
    try {
      const { error } = await supabase.from("consultation_requests").insert({
        case_listing_id: caseRow.id,
        client_id: caseRow.client_id,
        lawyer_id: selectedLawyerId,
        client_message: message.trim() || null,
      });
      if (error) throw error;

      toast({
        title: "Talep gönderildi",
        description:
          "Strateji Görüşmesi Talebiniz seçtiğiniz avukata iletildi. 72 saat içinde yanıt gelecek.",
      });
      navigate("/musvekkil-hukuki-talepler");
    } catch (e: any) {
      const msg = String(e?.message ?? e);
      const dup = msg.toLowerCase().includes("duplicate") || msg.toLowerCase().includes("unique");
      toast({
        title: dup ? "Zaten bekleyen bir talebiniz var" : "Talep gönderilemedi",
        description: dup
          ? "Bu vaka için bekleyen bir talebiniz mevcut. Yanıt gelmeden yenisi gönderilemez."
          : msg,
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 pt-6 pb-24 lg:pb-12">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(-1)}
            className="gap-1"
          >
            <ArrowLeft className="w-4 h-4" /> Geri
          </Button>
        </div>

        <header className="text-center">
          <h1 className="text-2xl sm:text-3xl font-bold flex items-center justify-center gap-2">
            <BookOpen className="w-6 h-6 text-primary" />
            Avukat Seçin
          </h1>
          <p className="text-muted-foreground text-sm mt-2 max-w-2xl mx-auto">
            Vakanız yalnızca size ve seçeceğiniz avukata özel olarak saklanır. Aşağıdaki rehberden
            tek bir avukatı seçip <strong>Strateji Görüşmesi Talebi</strong> gönderirsiniz.
            Avukatlar talebi <em>kabul ya da reddedebilir</em>; teklif veremez ve pazarlık yapamaz.
          </p>
        </header>

        <Alert>
          <ShieldCheck className="h-4 w-4" />
          <AlertDescription className="text-xs">
            Avukatlar bu rehberde alfabetik sırayla gösterilir. Hiçbir avukat ücret karşılığı
            öne çıkarılmaz, sıralanmaz veya önerilmez. Seçim tamamen sizin özgür iradenizdedir
            (TBB Reklam Yasağı Yönetmeliği — 09.08.2024).
          </AlertDescription>
        </Alert>

        {caseRow && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Vaka Özeti</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="font-medium">{caseRow.title}</div>
              <Badge variant="secondary">{caseRow.specialization}</Badge>
              <p className="text-sm text-muted-foreground line-clamp-3">
                {caseRow.description}
              </p>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Search className="w-4 h-4" /> Rehberde Filtrele
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Input
              placeholder="İsim veya baro ara…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Select value={city} onValueChange={setCity}>
              <SelectTrigger>
                <SelectValue placeholder="Şehir seçin" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm şehirler</SelectItem>
                {PROVINCE_LIST.map((p) => (
                  <SelectItem key={p} value={p}>
                    {p}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">
              Avukatlar (Alfabetik) — {visible.length}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <ListSkeleton count={5} />
            ) : visible.length === 0 ? (
              <EmptyState
                icon={Search}
                title="Eşleşen avukat bulunamadı"
                description="Filtrelerinizi gevşeterek tekrar deneyin."
              />
            ) : (
              <ScrollArea className="h-[440px] pr-2">
                <div className="space-y-2">
                  {visible.map((l) => {
                    const selected = selectedLawyerId === l.id;
                    return (
                      <button
                        key={l.id}
                        type="button"
                        onClick={() => setSelectedLawyerId(l.id)}
                        className={`w-full text-left rounded-lg border p-3 transition-colors ${
                          selected
                            ? "border-primary bg-primary/5"
                            : "border-border hover:bg-accent/30"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-sm font-semibold shrink-0">
                            {l.name?.[0] ?? "?"}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-medium truncate">{l.name}</div>
                            <div className="text-xs text-muted-foreground flex flex-wrap items-center gap-2 mt-0.5">
                              <Badge variant="outline" className="text-[10px]">
                                {l.specialization}
                              </Badge>
                              {l.location && (
                                <span className="flex items-center gap-1">
                                  <MapPin className="w-3 h-3" /> {l.location}
                                </span>
                              )}
                              {l.bar_association && <span>• {l.bar_association}</span>}
                            </div>
                          </div>
                          {selected && (
                            <Badge className="shrink-0">Seçildi</Badge>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Send className="w-4 h-4" /> Strateji Görüşmesi Talebi
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <Label htmlFor="msg" className="text-xs">
                Avukata kısa not (opsiyonel)
              </Label>
              <Textarea
                id="msg"
                rows={3}
                maxLength={500}
                placeholder="Görüşme tercihiniz veya kısa bir bilgi notu yazabilirsiniz."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              <div className="text-[10px] text-muted-foreground text-right mt-1">
                {message.length}/500
              </div>
            </div>
            <Alert variant="default" className="bg-muted/40">
              <Info className="h-4 w-4" />
              <AlertDescription className="text-xs">
                Talebiniz seçtiğiniz tek avukata gider; havuza atılmaz, başka avukatlara
                gösterilmez. Avukat 72 saat içinde Kabul/Ret yanıtı verir.
              </AlertDescription>
            </Alert>
            <div className="flex justify-end">
              <Button
                onClick={sendRequest}
                disabled={!selectedLawyerId || submitting}
                className="gap-2"
              >
                <Send className="w-4 h-4" />
                {submitting ? "Gönderiliyor…" : "Talebi Gönder"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ClientLawyerPicker;
