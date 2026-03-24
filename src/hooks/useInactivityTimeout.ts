import { useEffect, useRef, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const INACTIVITY_TIMEOUT_MS = 15 * 60 * 1000; // 15 minutes
const WARNING_BEFORE_MS = 2 * 60 * 1000;       // warn 2 minutes before

/**
 * Tracks user activity (mouse, keyboard, touch, scroll).
 * Auto-signs out after INACTIVITY_TIMEOUT_MS of no activity.
 */
export const useInactivityTimeout = () => {
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const warnTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const warnToastRef = useRef<{ dismiss: () => void } | null>(null);

  const clearTimers = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (warnTimerRef.current) clearTimeout(warnTimerRef.current);
  }, []);

  const handleAutoLogout = useCallback(async () => {
    clearTimers();
    await signOut();
    toast({
      title: '⏱ Oturum Süresi Doldu',
      description: '15 dakika işlem yapılmadığı için oturumunuz güvenlik nedeniyle kapatıldı.',
      variant: 'destructive',
    });
    // Log security event
    try {
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      if (currentUser) {
        await supabase.rpc('log_security_event', {
          p_user_id: currentUser.id,
          p_event_type: 'auto_logout_inactivity',
          p_severity: 'info',
          p_description: 'User auto-logged out due to 15 minutes of inactivity',
        });
      }
    } catch { /* silent */ }
  }, [signOut, toast, clearTimers]);

  const resetTimer = useCallback(() => {
    if (!user) return;
    clearTimers();

    // Warning toast 2 min before logout
    warnTimerRef.current = setTimeout(() => {
      toast({
        title: '⚠️ Oturum Uyarısı',
        description: 'Hareketsizlik nedeniyle oturumunuz 2 dakika içinde kapanacak.',
      });
    }, INACTIVITY_TIMEOUT_MS - WARNING_BEFORE_MS);

    timerRef.current = setTimeout(handleAutoLogout, INACTIVITY_TIMEOUT_MS);
  }, [user, clearTimers, handleAutoLogout, toast]);

  useEffect(() => {
    if (!user) {
      clearTimers();
      return;
    }

    const EVENTS = [
      'mousemove',
      'mousedown',
      'keydown',
      'touchstart',
      'scroll',
      'click',
      'wheel',
    ] as const;

    const handleActivity = () => resetTimer();

    EVENTS.forEach((event) =>
      window.addEventListener(event, handleActivity, { passive: true })
    );

    // Start the initial timer
    resetTimer();

    return () => {
      EVENTS.forEach((event) =>
        window.removeEventListener(event, handleActivity)
      );
      clearTimers();
    };
  }, [user, resetTimer, clearTimers]);
};
