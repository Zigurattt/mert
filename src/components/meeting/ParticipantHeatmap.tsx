import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Users } from 'lucide-react';

export interface ParticipantEvent {
  id: string;
  name: string;
  joinTime: number;
  leaveTime?: number;
}

interface ParticipantHeatmapProps {
  events: ParticipantEvent[];
  meetingStartTime: number;
  meetingDuration: number; // seconds
}

export const ParticipantHeatmap = ({ events, meetingStartTime, meetingDuration }: ParticipantHeatmapProps) => {
  if (events.length === 0) return null;

  const totalMs = Math.max(meetingDuration * 1000, 1);

  // Group events by participant name
  const grouped = events.reduce<Record<string, ParticipantEvent[]>>((acc, ev) => {
    if (!acc[ev.name]) acc[ev.name] = [];
    acc[ev.name].push(ev);
    return acc;
  }, {});

  const formatTime = (ms: number) => {
    const secs = Math.floor(ms / 1000);
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center gap-2">
          <Users className="h-4 w-4 text-primary" />
          Katılım Zaman Çizelgesi
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Time axis */}
        <div className="flex items-center justify-between text-[10px] text-muted-foreground px-1">
          <span>0:00</span>
          <span>{formatTime(totalMs / 4)}</span>
          <span>{formatTime(totalMs / 2)}</span>
          <span>{formatTime((totalMs * 3) / 4)}</span>
          <span>{formatTime(totalMs)}</span>
        </div>

        {Object.entries(grouped).map(([name, evts]) => {
          const initials = name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

          return (
            <div key={name} className="flex items-center gap-3">
              {/* Name */}
              <div className="w-24 shrink-0 flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-bold text-primary">
                  {initials}
                </div>
                <span className="text-xs font-medium text-foreground truncate">{name}</span>
              </div>

              {/* Timeline bar */}
              <div className="flex-1 h-6 bg-muted/30 rounded-md relative overflow-hidden">
                {evts.map((ev, i) => {
                  const startOffset = ev.joinTime - meetingStartTime;
                  const endOffset = (ev.leaveTime || Date.now()) - meetingStartTime;
                  const left = Math.max(0, (startOffset / totalMs) * 100);
                  const width = Math.min(100 - left, ((endOffset - startOffset) / totalMs) * 100);

                  return (
                    <div
                      key={`${ev.id}-${i}`}
                      className="absolute top-0.5 bottom-0.5 rounded-sm bg-primary/60"
                      style={{ left: `${left}%`, width: `${Math.max(width, 1)}%` }}
                      title={`${name}: ${formatTime(startOffset)} - ${ev.leaveTime ? formatTime(endOffset) : 'Aktif'}`}
                    />
                  );
                })}
                {/* Active indicator */}
                {evts.some(ev => !ev.leaveTime) && (
                  <div className="absolute right-1 top-1/2 -translate-y-1/2">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  </div>
                )}
              </div>

              {/* Duration badge */}
              <Badge variant="outline" className="text-[10px] shrink-0">
                {formatTime(evts.reduce((sum, ev) => sum + ((ev.leaveTime || Date.now()) - ev.joinTime), 0))}
              </Badge>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
};
