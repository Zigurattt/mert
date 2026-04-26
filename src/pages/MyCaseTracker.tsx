import { CaseAnalytics } from "@/components/CaseAnalytics";
import { CaseTimeline } from "@/components/CaseTimeline";
import { CalendarView } from "@/components/CalendarView";
import { CaseDocumentManager } from "@/components/CaseDocumentManager";
import { CaseReportExport } from "@/components/CaseReportExport";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { Check, Clock, DollarSign, FileText, User, ArrowRight, AlertCircle, MessageSquare } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { tr } from "date-fns/locale";
import { useTestMode, MOCK_CASE_TRACKER } from "@/contexts/TestModeContext";
import LawyerProfilePopup, { LawyerProfileData } from "@/components/LawyerProfilePopup";



interface CaseTrackerItem {
  id: string;
  title: string;
  client_name: string;
  lawyer_name: string;
  lawyer?: any;
  status: 'assigned' | 'in_progress' | 'completed' | 'cancelled';
  budget: number;
  specialization: string;
  created_at: string;
  updated_at: string;
  progress_notes: string[];
}

const MyCaseTracker = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { isTestMode, toggleTestMode } = useTestMode();
  const [cases, setCases] = useState<CaseTrackerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [clientId, setClientId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showLawyerProfile, setShowLawyerProfile] = useState(false);
  const [selectedLawyer, setSelectedLawyer] = useState<LawyerProfileData | null>(null);
  const [loadingLawyer, setLoadingLawyer] = useState(false);

  useEffect(() => {
    if (user) fetchClientId();
  }, [user]);

  useEffect(() => {
    if (clientId) fetchCases();
    else if (user) setLoading(false);
  }, [clientId, user]);

  const fetchClientId = async () => {
    try {
      const { data, error } = await supabase
        .from('clients').select('id').eq('user_id', user?.id).maybeSingle();
      if (error) throw error;
      if (data) setClientId(data.id);
      else setLoading(false);
    } catch { setLoading(false); }
  };

  const fetchCases = async () => {
    try {
      const { data, error } = await supabase
        .from('case_listings')
        .select('*, clients!case_listings_client_id_fkey (name), lawyers!case_listings_lawyer_id_fkey (id, name, specialization, experience, location, price, university, bar_association, consultation_type)')
        .eq('client_id', clientId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      setCases((data || []).map((item: any) => ({
        id: item.id, title: item.title,
        client_name: item.clients?.name || 'Müvekkil',
        lawyer_name: item.lawyers?.name || 'Avukat atanmadı',
        lawyer: item.lawyers ? {
          id: item.lawyers.id,
          name: item.lawyers.name,
          specialization: item.lawyers.specialization,
          experience: item.lawyers.experience,
          location: item.lawyers.location,
          price: item.lawyers.price,
          university: item.lawyers.university,
          barAssociation: item.lawyers.bar_association,
          consultationType: item.lawyers.consultation_type,
        } : null,
        status: item.lawyer_id ? 'in_progress' : 'assigned',
        budget: Number(item.budget), specialization: item.specialization,
        created_at: item.created_at, updated_at: item.updated_at, progress_notes: []
      })));
    } catch { toast({ title: "Hata", description: "Davalar yüklenemedi.", variant: "destructive" }); }
    finally { setLoading(false); }
  };

  const handleLawyerClick = async (caseItem: CaseTrackerItem) => {
    if (caseItem.lawyer) {
      setSelectedLawyer(caseItem.lawyer);
      setShowLawyerProfile(true);
      return;
    }
    // No lawyer data available
    if (caseItem.lawyer_name === 'Avukat atanmadı') return;
  };

  const getStatusColor = (s: string) => {
    const map: Record<string, string> = { assigned: 'bg-blue-500', in_progress: 'bg-yellow-500', completed: 'bg-green-500', cancelled: 'bg-red-500' };
    return map[s] || 'bg-gray-500';
  };
  const getStatusText = (s: string) => {
    const map: Record<string, string> = { assigned: 'Atandı', in_progress: 'Devam Ediyor', completed: 'Tamamlandı', cancelled: 'İptal Edildi' };
    return map[s] || 'Bilinmeyen';
  };

  // Pizza-tracker style progress
  const STAGES = ['Başvuru', 'Avukat Atandı', 'Devam Ediyor', 'Tamamlandı'];
  const getStageIndex = (s: string) => {
    if (s === 'completed') return 3;
    if (s === 'in_progress') return 2;
    if (s === 'assigned') return 1;
    return 0;
  };
  const getNextAction = (c: CaseTrackerItem): { label: string; tone: 'info' | 'warn' | 'success' } => {
    if (c.status === 'completed') return { label: 'Dava tamamlandı', tone: 'success' };
    if (c.status === 'cancelled') return { label: 'İptal edildi', tone: 'info' };
    if (c.status === 'assigned') return { label: 'Belge ve bilgi bekleniyor', tone: 'warn' };
    if (c.status === 'in_progress') return { label: 'Süreç ilerliyor — avukatınızla iletişimde kalın', tone: 'info' };
    return { label: 'Avukat ataması bekleniyor', tone: 'warn' };
  };

  const displayCases = isTestMode ? MOCK_CASE_TRACKER : cases;
  const filteredCases = displayCases.filter(c => {
    const matchesStatus = filterStatus === 'all' || c.status === filterStatus;
    const matchesSearch = c.title.toLowerCase().includes(searchQuery.toLowerCase()) || c.specialization.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <>
      <main className="container mx-auto px-4 pt-6 pb-20 lg:pb-8">
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-1">Dava Takip</h1>
              <p className="text-muted-foreground text-sm">Davalarınızın durumunu ve ilerlemesini takip edin.</p>
            </div>
          </div>

          <CaseAnalytics />
          <CalendarView />
          <CaseTimeline showAll={true} />

          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row gap-3">
                <input type="text" placeholder="Dava ara..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="flex-1 px-3 py-2 border rounded-md bg-background" />
                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-3 py-2 border rounded-md bg-background">
                  <option value="all">Tüm Durumlar</option>
                  <option value="assigned">Atandı</option>
                  <option value="in_progress">Devam Ediyor</option>
                  <option value="completed">Tamamlandı</option>
                  <option value="cancelled">İptal Edildi</option>
                </select>
              </div>
            </CardContent>
          </Card>

          {loading ? (
            <div className="space-y-4">{[1,2].map(i => <Card key={i} className="animate-pulse"><CardContent className="p-6"><div className="h-4 bg-muted rounded w-3/4 mb-2" /><div className="h-3 bg-muted rounded w-1/2 mb-4" /><div className="h-20 bg-muted rounded" /></CardContent></Card>)}</div>
          ) : filteredCases.length === 0 ? (
            <Card><CardContent className="p-6 text-center"><FileText className="w-12 h-12 mx-auto text-muted-foreground mb-4" /><p className="text-muted-foreground">{searchQuery || filterStatus !== 'all' ? 'Arama kriterlerine uygun dava bulunamadı' : 'Henüz dava yok'}</p></CardContent></Card>
          ) : (
            <div className="space-y-4">
              {filteredCases.map(caseItem => (
                <Card key={caseItem.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <CardTitle className="text-lg mb-2">{caseItem.title} {isTestMode && <span className="text-xs font-normal text-amber-500 ml-2">(Demo)</span>}</CardTitle>
                        <CardDescription className="flex flex-wrap gap-3">
                          <button
                            type="button"
                            onClick={() => handleLawyerClick(caseItem)}
                            className={`flex items-center gap-1 ${caseItem.lawyer_name !== 'Avukat atanmadı' ? 'text-primary hover:underline cursor-pointer' : ''}`}
                            disabled={caseItem.lawyer_name === 'Avukat atanmadı'}
                          >
                            <User className="w-4 h-4" /> Avukat: {caseItem.lawyer_name}
                          </button>
                          <span className="flex items-center gap-1"><DollarSign className="w-4 h-4" /> {caseItem.budget.toLocaleString('tr-TR')} TL</span>
                        </CardDescription>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">{caseItem.specialization}</Badge>
                        <div className={`px-3 py-1 rounded-full text-xs text-white ${getStatusColor(caseItem.status)}`}>{getStatusText(caseItem.status)}</div>
                        <CaseReportExport caseId={caseItem.id} caseTitle={caseItem.title} />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {/* Pizza-tracker progress */}
                    {(() => {
                      const idx = getStageIndex(caseItem.status);
                      const pct = Math.round(((idx + 1) / STAGES.length) * 100);
                      const next = getNextAction(caseItem);
                      const toneClass =
                        next.tone === 'warn'
                          ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30'
                          : next.tone === 'success'
                          ? 'bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30'
                          : 'bg-primary/10 text-primary border-primary/20';
                      return (
                        <div className="mb-4 space-y-3">
                          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                            {STAGES.map((label, i) => {
                              const done = i < idx;
                              const active = i === idx;
                              return (
                                <div key={i} className="flex items-center gap-1 flex-shrink-0">
                                  <div
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-medium whitespace-nowrap border ${
                                      done
                                        ? 'bg-primary/10 text-primary border-primary/30'
                                        : active
                                        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30 ring-1 ring-amber-400/40'
                                        : 'bg-muted text-muted-foreground border-border'
                                    }`}
                                  >
                                    {label}
                                  </div>
                                  {i < STAGES.length - 1 && (
                                    <div className={`w-3 h-px ${done ? 'bg-primary/40' : 'bg-border'}`} />
                                  )}
                                </div>
                              );
                            })}
                          </div>
                          <Progress value={pct} className="h-1.5" />
                          <div className={`text-xs px-3 py-2 rounded-md border flex items-center gap-2 ${toneClass}`}>
                            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                            <span>Sıradaki: {next.label}</span>
                          </div>
                        </div>
                      );
                    })()}

                    <CaseDocumentManager caseId={caseItem.id} />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm mt-4">
                      <div><p className="text-muted-foreground mb-1">Oluşturulma</p><p className="font-medium">{formatDistanceToNow(new Date(caseItem.created_at), { addSuffix: true, locale: tr })}</p></div>
                      <div><p className="text-muted-foreground mb-1">Son Güncelleme</p><p className="font-medium">{formatDistanceToNow(new Date(caseItem.updated_at), { addSuffix: true, locale: tr })}</p></div>
                    </div>
                    {caseItem.progress_notes.length > 0 && (
                      <div className="mt-4"><h4 className="font-medium mb-2 flex items-center gap-2"><FileText className="w-4 h-4" /> İlerleme Notları</h4>
                        <div className="space-y-2 bg-muted/50 p-3 rounded-md">{caseItem.progress_notes.map((note, i) => <div key={i} className="flex items-start gap-2 text-sm"><Check className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" /><span>{note}</span></div>)}</div>
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2 pt-4">
                      <Button variant="outline" size="sm" className="flex-1 min-w-[140px]" onClick={() => navigate('/musvekkil-randevular')}>
                        <FileText className="w-4 h-4 mr-2" /> Detaya Git
                      </Button>
                      {caseItem.lawyer_name !== 'Avukat atanmadı' && (
                        <>
                          <Button variant="outline" size="sm" className="flex-1 min-w-[140px]" onClick={() => navigate('/musvekkil-mesajlar')}>
                            <MessageSquare className="w-4 h-4 mr-2" /> Avukatla İletişim
                          </Button>
                          <Button size="sm" className="flex-1 min-w-[140px]" onClick={() => navigate('/musvekkil-randevular')}>
                            <ArrowRight className="w-4 h-4 mr-2" /> Randevu Al
                          </Button>
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Lawyer Profile Popup */}
      {selectedLawyer && (
        <LawyerProfilePopup
          isOpen={showLawyerProfile}
          onClose={() => {
            setShowLawyerProfile(false);
            setSelectedLawyer(null);
          }}
          lawyer={selectedLawyer}
          isDemo={isTestMode}
        />
      )}
    </>
  );
};

export default MyCaseTracker;
