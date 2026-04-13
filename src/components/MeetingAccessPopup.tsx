import { useState, useEffect } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Video, Clock, Shield, AlertTriangle, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface MeetingAccessPopupProps {
  isOpen: boolean;
  onClose: () => void;
  onJoin: (joinUrl: string) => void;
  meetingId: string;
  userRole: "lawyer" | "client";
  actorId: string;
  actorName: string;
  isDemo?: boolean;
}

export const MeetingAccessPopup = ({
  isOpen,
  onClose,
  onJoin,
  meetingId,
  userRole,
  actorId,
  actorName,
  isDemo = false,
}: MeetingAccessPopupProps) => {
  const [isJoining, setIsJoining] = useState(false);
  const [timeError, setTimeError] = useState<string | null>(null);
  const { toast } = useToast();

  const handleJoinMeeting = async () => {
    setIsJoining(true);
    setTimeError(null);

    // Demo modda edge function çağırmadan doğrudan katıl
    if (isDemo) {
      const demoJoinUrl = `https://meet.jit.si/Avukatimdan-Demo-${Date.now()}`;
      setTimeout(() => {
        setIsJoining(false);
        onJoin(demoJoinUrl);
      }, 500);
      return;
    }

    try {
      const { data, error } = await supabase.functions.invoke('join-meeting', {
        body: {
          meetingId,
          actorRole: userRole,
          actorId,
          actorName
        }
      });

      if (error) throw error;

      if (data.error === "MEETING_NOT_OPEN_YET") {
        setTimeError(data.message);
        toast({
          variant: "destructive",
          title: "Toplantı henüz açılmadı",
          description: data.message,
        });
        return;
      }

      if (data.joinUrl) {
        onJoin(data.joinUrl);
      }
    } catch (error: any) {
      console.error("Join meeting error:", error);
      toast({
        variant: "destructive",
        title: "Hata",
        description: "Toplantıya katılırken bir hata oluştu.",
      });
    } finally {
      setIsJoining(false);
    }
  };

  const LawyerContent = () => (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
          <Shield className="w-3 h-3 mr-1" />
          Avukat Bilgilendirmesi
        </Badge>
      </div>
      
      <div className="space-y-3 text-sm text-muted-foreground">
        <div className="flex items-start gap-3">
          <Clock className="w-4 h-4 mt-0.5 text-primary shrink-0" />
          <p>
            Toplantı bağlantısı, randevu başlangıç saatinden <strong className="text-foreground">3 dakika önce</strong> aktif hale gelir. 
            Bu süre, toplantı öncesi teknik kontrollerinizi yapabilmeniz için ayrılmıştır.
          </p>
        </div>

        <div className="flex items-start gap-3">
          <Video className="w-4 h-4 mt-0.5 text-primary shrink-0" />
          <p>
            Müvekkil toplantıya giriş yaptığında tarafınıza <strong className="text-foreground">anlık bildirim</strong> gönderilir. 
            Gerekli görmeniz halinde, toplantı başladıktan sonra ekranın alt orta bölümünde yer alan "…" (üç nokta) menüsünü kullanarak 
            <strong className="text-foreground"> lokal kayıt başlatabilirsiniz</strong>.
          </p>
        </div>

        <Separator className="my-3" />

        <div className="flex items-start gap-3 bg-amber-500/10 p-3 rounded-lg border border-amber-500/20">
          <AlertTriangle className="w-4 h-4 mt-0.5 text-amber-500 shrink-0" />
          <div>
            <p className="font-medium text-foreground mb-1">KVKK ve Mevzuat Bilgilendirmesi</p>
            <p className="text-xs">
              Kayıt alma kararı tamamen sizin takdirinizdedir. Kayıtlar; müvekkilin görüşme içeriğine ilişkin olası itiraz veya 
              olumsuz iddiaları söz konusu olduğunda, kanıt niteliğinde kullanılabilmesi amacıyla alınabilir. 
              Kayıtların saklanması, korunması ve hukuka uygun şekilde kullanılması konusundaki <strong>sorumluluk avukata aittir</strong>.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Clock className="w-4 h-4 mt-0.5 text-primary shrink-0" />
          <p>
            Toplantıya giriş yapıp görüşmeyi başlattığınız anda, danışmanlık süresi randevu saatinden itibaren 
            <strong className="text-foreground"> otomatik olarak işlemeye başlar</strong>.
          </p>
        </div>
      </div>

      {timeError && (
        <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
          <p className="text-sm text-destructive">{timeError}</p>
        </div>
      )}
    </div>
  );

  const ClientContent = () => (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Badge variant="outline" className="bg-blue-500/10 text-blue-600 border-blue-500/20">
          <Video className="w-3 h-3 mr-1" />
          Müvekkil Bilgilendirmesi
        </Badge>
      </div>
      
      <div className="space-y-3 text-sm text-muted-foreground">
        <div className="flex items-start gap-3">
          <Clock className="w-4 h-4 mt-0.5 text-primary shrink-0" />
          <p>
            Toplantı bağlantısı, randevu başlangıç saatinden <strong className="text-foreground">3 dakika önce</strong> aktif olacaktır. 
            Bu süre içerisinde toplantıya giriş yaparak kamera ve mikrofon ayarlarınızı kontrol edebilirsiniz.
          </p>
        </div>

        <div className="flex items-start gap-3">
          <Video className="w-4 h-4 mt-0.5 text-primary shrink-0" />
          <p>
            Toplantıya giriş yaptığınızda, avukatınıza <strong className="text-foreground">otomatik bildirim</strong> gönderilir. 
            Avukatınız gerekli görürse, toplantı başladıktan sonra ekranın alt orta bölümünde bulunan "…" (üç nokta) menüsü üzerinden 
            lokal kayıt başlatabilir.
          </p>
        </div>

        <Separator className="my-3" />

        <div className="flex items-start gap-3 bg-blue-500/10 p-3 rounded-lg border border-blue-500/20">
          <Shield className="w-4 h-4 mt-0.5 text-blue-500 shrink-0" />
          <div>
            <p className="font-medium text-foreground mb-1">KVKK ve Mevzuat Bilgilendirmesi</p>
            <p className="text-xs">
              Kayıt alınması durumunda bu işlem yalnızca hukuki uyuşmazlıklarda kanıt niteliğinde kullanılabilmesi amacıyla yapılır. 
              Kayıt alınıp alınmamasına avukatınız karar verir ve bu süreçte kayıtların hukuka uygun şekilde saklanmasından 
              <strong> avukatınız sorumludur</strong>.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Clock className="w-4 h-4 mt-0.5 text-primary shrink-0" />
          <p>
            Toplantıya katılıp görüşme başladığında, danışmanlık süreniz randevu saatinden itibaren 
            <strong className="text-foreground"> işlemeye başlar</strong>.
          </p>
        </div>
      </div>

      {timeError && (
        <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
          <p className="text-sm text-destructive">{timeError}</p>
        </div>
      )}
    </div>
  );

  return (
    <AlertDialog open={isOpen} onOpenChange={(open) => {
      if (!open && !isJoining) onClose();
    }}>
      <AlertDialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <Video className="w-5 h-5 text-primary" />
            {userRole === "lawyer" ? "Toplantı Erişim ve Kayıt Bilgilendirmesi" : "Toplantı Erişim Bilgilendirmesi"}
          </AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div>
              {userRole === "lawyer" ? <LawyerContent /> : <ClientContent />}
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex-col sm:flex-row gap-2">
          <AlertDialogCancel onClick={onClose} disabled={isJoining}>
            Vazgeç
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault();
              handleJoinMeeting();
            }}
            disabled={isJoining}
          >
            {isJoining ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Bağlanıyor...
              </>
            ) : (
              <>
                <Video className="w-4 h-4 mr-2" />
                Toplantıya Katıl
              </>
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default MeetingAccessPopup;
