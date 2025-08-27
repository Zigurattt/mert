import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CalendarIcon, ExternalLink, RefreshCw } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

interface GoogleEvent {
  id: string;
  summary: string;
  description?: string;
  start: {
    dateTime?: string;
    date?: string;
  };
  end: {
    dateTime?: string;
    date?: string;
  };
  htmlLink: string;
  hangoutLink?: string;
  attendees?: Array<{
    email: string;
    displayName?: string;
    responseStatus: string;
  }>;
}

export const GoogleCalendarIntegration = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState<GoogleEvent[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (user) {
      checkConnection();
    }
  }, [user]);

  const checkConnection = async () => {
    try {
      // Check if user has Google Calendar access by trying to fetch events
      const session = await supabase.auth.getSession();
      if (!session.data.session?.access_token) {
        setIsConnected(false);
        return;
      }

      const { data, error } = await supabase.functions.invoke('google-calendar-events', {
        headers: {
          Authorization: `Bearer ${session.data.session.access_token}`,
        },
      });

      // If we successfully get events, user is connected
      const hasConnection = !error && data && !data.error;
      setIsConnected(hasConnection);
      
      if (hasConnection && data?.items) {
        setEvents(data.items || []);
      }
    } catch (error) {
      console.error('Error checking Google Calendar connection:', error);
      setIsConnected(false);
    }
  };

  const initiateGoogleAuth = () => {
    const CLIENT_ID = '315636279107-rc59m40th6tcuf0p9f0v1pc25ubm68f6.apps.googleusercontent.com';
    const redirectUri = `${window.location.origin}/auth/callback`;
    const scope = 'https://www.googleapis.com/auth/calendar';
    
    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
      `client_id=${CLIENT_ID}&` +
      `redirect_uri=${encodeURIComponent(redirectUri)}&` +
      `scope=${encodeURIComponent(scope)}&` +
      `response_type=code&` +
      `access_type=offline&` +
      `prompt=consent&` +
      `state=${user?.id}`;

    window.location.href = authUrl;
  };

  const fetchEvents = async () => {
    if (!user) return;

    setRefreshing(true);
    try {
      const { data, error } = await supabase.functions.invoke('google-calendar-events', {
        headers: {
          Authorization: `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`,
        },
      });

      if (error) throw error;

      setEvents(data.items || []);
      toast({
        title: 'Events refreshed',
        description: `Loaded ${data.items?.length || 0} upcoming events`,
      });
    } catch (error) {
      console.error('Error fetching events:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch calendar events',
        variant: 'destructive',
      });
    } finally {
      setRefreshing(false);
    }
  };

  const formatEventDate = (event: GoogleEvent) => {
    const startDate = event.start.dateTime || event.start.date;
    const endDate = event.end.dateTime || event.end.date;
    
    if (!startDate) return 'No date';

    const start = new Date(startDate);
    const end = new Date(endDate || startDate);
    
    const isAllDay = !event.start.dateTime;
    
    if (isAllDay) {
      return start.toLocaleDateString();
    }
    
    const isSameDay = start.toDateString() === end.toDateString();
    
    if (isSameDay) {
      return `${start.toLocaleDateString()} ${start.toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit' 
      })} - ${end.toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit' 
      })}`;
    }
    
    return `${start.toLocaleDateString()} ${start.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    })} - ${end.toLocaleDateString()} ${end.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    })}`;
  };

  if (!user) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarIcon className="h-5 w-5" />
            Google Calendar Integration
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Please log in to connect your Google Calendar.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarIcon className="h-5 w-5" />
            Google Calendar Integration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {!isConnected ? (
            <div className="text-center py-6">
              <p className="text-muted-foreground mb-4">
                Connect your Google Calendar to view and manage your events
              </p>
              <Button onClick={initiateGoogleAuth} disabled={loading}>
                {loading ? 'Connecting...' : 'Connect Google Calendar'}
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-green-600">✓ Google Calendar connected</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={fetchEvents}
                  disabled={refreshing}
                >
                  <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                  Refresh Events
                </Button>
              </div>
              
              <div className="space-y-3">
                <h3 className="font-medium">Upcoming Events ({events.length})</h3>
                
                {events.length === 0 ? (
                  <p className="text-muted-foreground">No upcoming events found.</p>
                ) : (
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {events.map((event) => (
                      <div
                        key={event.id}
                        className="border rounded-lg p-3 hover:bg-accent transition-colors"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="font-medium">{event.summary}</h4>
                            <p className="text-sm text-muted-foreground">
                              {formatEventDate(event)}
                            </p>
                            {event.description && (
                              <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                                {event.description}
                              </p>
                            )}
                            {event.attendees && event.attendees.length > 0 && (
                              <p className="text-sm text-muted-foreground mt-1">
                                {event.attendees.length} attendee{event.attendees.length > 1 ? 's' : ''}
                              </p>
                            )}
                          </div>
                          <div className="flex gap-1 ml-2">
                            {event.hangoutLink && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => window.open(event.hangoutLink, '_blank')}
                              >
                                Meet
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => window.open(event.htmlLink, '_blank')}
                            >
                              <ExternalLink className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};