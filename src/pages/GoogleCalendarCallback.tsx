import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

export const GoogleCalendarCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<'processing' | 'success' | 'error'>('processing');
  const [message, setMessage] = useState('Processing your Google Calendar connection...');

  useEffect(() => {
    const handleCallback = async () => {
      try {
        const code = searchParams.get('code');
        const state = searchParams.get('state');
        const error = searchParams.get('error');

        if (error) {
          setStatus('error');
          setMessage(`Authorization failed: ${error}`);
          toast({
            title: 'Authorization Failed',
            description: 'You denied access to your Google Calendar',
            variant: 'destructive',
          });
          return;
        }

        if (!code || !state) {
          setStatus('error');
          setMessage('Invalid callback parameters');
          return;
        }

        // Exchange code for tokens via our edge function
        const { data, error: authError } = await supabase.functions.invoke('google-calendar-auth', {
          body: { code, state },
        });

        if (authError || data.error) {
          throw new Error(data?.error || authError?.message || 'Authentication failed');
        }

        setStatus('success');
        setMessage('Google Calendar connected successfully!');
        
        toast({
          title: 'Success!',
          description: 'Your Google Calendar has been connected',
        });

        // Redirect after a brief delay
        setTimeout(() => {
          navigate('/lawyer-dashboard');
        }, 2000);

      } catch (error) {
        console.error('Google Calendar callback error:', error);
        setStatus('error');
        setMessage(error instanceof Error ? error.message : 'Connection failed');
        
        toast({
          title: 'Connection Failed',
          description: 'Failed to connect your Google Calendar',
          variant: 'destructive',
        });
      }
    };

    handleCallback();
  }, [searchParams, navigate]);

  const getIcon = () => {
    switch (status) {
      case 'processing':
        return <Loader2 className="h-8 w-8 animate-spin text-primary" />;
      case 'success':
        return <CheckCircle className="h-8 w-8 text-green-600" />;
      case 'error':
        return <XCircle className="h-8 w-8 text-red-600" />;
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-center">Google Calendar Integration</CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <div className="flex justify-center">
            {getIcon()}
          </div>
          <p className="text-muted-foreground">{message}</p>
          {status === 'error' && (
            <p className="text-sm text-muted-foreground">
              You will be redirected back to your dashboard shortly.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};