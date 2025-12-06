import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { AlertTriangle, Clock, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const SessionExpiryWarning = () => {
  const { session, user } = useAuth();
  const { toast } = useToast();
  const [showWarning, setShowWarning] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const refreshSession = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const { error } = await supabase.auth.refreshSession();
      if (error) {
        toast({
          title: 'Oturum Yenileme Hatası',
          description: 'Oturum yenilenemedi. Lütfen tekrar giriş yapın.',
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Oturum Yenilendi',
          description: 'Oturumunuz başarıyla yenilendi.',
        });
        setShowWarning(false);
      }
    } catch (error) {
      console.error('Session refresh error');
    } finally {
      setIsRefreshing(false);
    }
  }, [toast]);

  useEffect(() => {
    if (!session?.expires_at) return;

    const checkExpiry = () => {
      const expiresAt = session.expires_at * 1000;
      const now = Date.now();
      const remaining = Math.floor((expiresAt - now) / 1000);

      setTimeRemaining(remaining);

      // Show warning 5 minutes before expiry
      if (remaining <= 300 && remaining > 0) {
        setShowWarning(true);
      } else {
        setShowWarning(false);
      }

      // Auto sign out when expired
      if (remaining <= 0) {
        supabase.auth.signOut();
        toast({
          title: 'Oturum Süresi Doldu',
          description: 'Güvenliğiniz için oturumunuz sonlandırıldı.',
          variant: 'destructive',
        });
      }
    };

    // Initial check
    checkExpiry();

    // Check every 10 seconds
    const interval = setInterval(checkExpiry, 10000);

    return () => clearInterval(interval);
  }, [session, toast]);

  if (!user || !showWarning || timeRemaining === null) {
    return null;
  }

  return (
    <Dialog open={showWarning} onOpenChange={setShowWarning}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-amber-600">
            <AlertTriangle className="h-5 w-5" />
            Oturum Süresi Bitiyor
          </DialogTitle>
          <DialogDescription className="space-y-2">
            <p>
              Güvenliğiniz için oturumunuz yakında sona erecek.
            </p>
            <div className="flex items-center gap-2 text-lg font-semibold text-foreground">
              <Clock className="h-5 w-5" />
              Kalan süre: {formatTime(timeRemaining)}
            </div>
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex gap-2 sm:gap-0">
          <Button
            variant="outline"
            onClick={() => setShowWarning(false)}
          >
            Kapat
          </Button>
          <Button
            onClick={refreshSession}
            disabled={isRefreshing}
            className="gap-2"
          >
            {isRefreshing ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" />
                Yenileniyor...
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4" />
                Oturumu Uzat
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default SessionExpiryWarning;
