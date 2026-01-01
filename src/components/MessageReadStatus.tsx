import { useState } from "react";
import { Check, CheckCheck, Eye, Clock } from "lucide-react";
import { format } from "date-fns";
import { tr } from "date-fns/locale";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface MessageReadStatusProps {
  isRead: boolean;
  sentAt: string;
  readAt?: string | null;
  isOwnMessage: boolean;
  otherUserName?: string;
}

export const MessageReadStatus = ({
  isRead,
  sentAt,
  readAt,
  isOwnMessage,
  otherUserName = "Karşı taraf",
}: MessageReadStatusProps) => {
  const [isOpen, setIsOpen] = useState(false);

  if (!isOwnMessage) return null;

  const formatDetailedTime = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return format(date, "d MMMM yyyy, HH:mm:ss", { locale: tr });
    } catch {
      return dateString;
    }
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <button
          className="inline-flex items-center gap-0.5 hover:opacity-70 transition-opacity"
          onClick={(e) => {
            e.stopPropagation();
            setIsOpen(true);
          }}
        >
          {isRead ? (
            <CheckCheck className="h-3.5 w-3.5 text-blue-400" />
          ) : (
            <Check className="h-3.5 w-3.5" />
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent 
        className="w-72 p-3" 
        align="end"
        side="top"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-3">
          <h4 className="text-sm font-semibold flex items-center gap-2">
            <Eye className="h-4 w-4" />
            Mesaj Durumu
          </h4>
          
          <div className="space-y-2">
            {/* Sent status */}
            <div className="flex items-start gap-3 p-2 rounded-lg bg-muted/50">
              <div className="h-8 w-8 rounded-full bg-green-500/10 flex items-center justify-center flex-shrink-0">
                <Check className="h-4 w-4 text-green-500" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">Gönderildi</p>
                <p className="text-xs text-muted-foreground">
                  {formatDetailedTime(sentAt)}
                </p>
              </div>
            </div>
            
            {/* Read status */}
            <div className={`flex items-start gap-3 p-2 rounded-lg ${
              isRead ? "bg-blue-500/10" : "bg-muted/50"
            }`}>
              <div className={`h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                isRead ? "bg-blue-500/20" : "bg-muted"
              }`}>
                {isRead ? (
                  <CheckCheck className="h-4 w-4 text-blue-500" />
                ) : (
                  <Clock className="h-4 w-4 text-muted-foreground" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">
                  {isRead ? `${otherUserName} tarafından okundu` : "Henüz okunmadı"}
                </p>
                {isRead && readAt ? (
                  <p className="text-xs text-muted-foreground">
                    {formatDetailedTime(readAt)}
                  </p>
                ) : !isRead ? (
                  <p className="text-xs text-muted-foreground">
                    Karşı taraf mesajı henüz görmedi
                  </p>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Okunma zamanı kaydedilmedi
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
};
