import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { Clock, CheckCircle2, AlertCircle, FileText, UserCheck } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { tr } from 'date-fns/locale';
import { Badge } from '@/components/ui/badge';

interface TimelineEvent {
  id: string;
  case_listing_id: string;
  event_type: string;
  title: string;
  description: string;
  created_at: string;
  case_title?: string;
}

interface CaseTimelineProps {
  caseId?: string;
  showAll?: boolean;
}

export const CaseTimeline = ({ caseId, showAll = true }: CaseTimelineProps) => {
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTimeline();
  }, [caseId]);

  const fetchTimeline = async () => {
    try {
      let query = supabase
        .from('case_timeline')
        .select(`
          *,
          case_listings(title)
        `)
        .order('created_at', { ascending: false });

      if (caseId && !showAll) {
        query = query.eq('case_listing_id', caseId);
      }

      const { data, error } = await query.limit(20);

      if (error) {
        // If no data found, just set empty array
        console.log('No timeline data:', error.message);
        setEvents([]);
        setLoading(false);
        return;
      }

      const formattedEvents = data?.map(event => ({
        ...event,
        case_title: event.case_listings?.title
      })) || [];

      setEvents(formattedEvents);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching timeline:', error);
      setEvents([]);
      setLoading(false);
    }
  };

  const getEventIcon = (eventType: string) => {
    switch (eventType) {
      case 'case_created':
        return FileText;
      case 'status_change':
        return AlertCircle;
      case 'lawyer_assigned':
        return UserCheck;
      default:
        return Clock;
    }
  };

  const getEventColor = (eventType: string) => {
    switch (eventType) {
      case 'case_created':
        return 'text-blue-600 bg-blue-100';
      case 'status_change':
        return 'text-amber-600 bg-amber-100';
      case 'lawyer_assigned':
        return 'text-green-600 bg-green-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  if (loading) {
    return null;
  }

  if (events.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Dava Zaman Çizelgesi
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-8">
            Henüz zaman çizelgesi etkinliği yok
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Dava Zaman Çizelgesi
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {events.map((event, index) => {
            const Icon = getEventIcon(event.event_type);
            const colorClass = getEventColor(event.event_type);
            
            return (
              <div key={event.id} className="flex gap-4 relative">
                {/* Timeline line */}
                {index < events.length - 1 && (
                  <div className="absolute left-5 top-10 bottom-0 w-0.5 bg-border" />
                )}
                
                {/* Icon */}
                <div className={`${colorClass} p-2 rounded-full h-10 w-10 flex items-center justify-center flex-shrink-0 relative z-10`}>
                  <Icon className="h-5 w-5" />
                </div>
                
                {/* Content */}
                <div className="flex-1 pb-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-semibold text-sm">{event.title}</h4>
                      {showAll && event.case_title && (
                        <Badge variant="outline" className="text-xs mt-1">
                          {event.case_title}
                        </Badge>
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">
                      {formatDistanceToNow(new Date(event.created_at), {
                        addSuffix: true,
                        locale: tr,
                      })}
                    </span>
                  </div>
                  {event.description && (
                    <p className="text-sm text-muted-foreground mt-1">
                      {event.description}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};
