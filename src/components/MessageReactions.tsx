import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { SmilePlus } from "lucide-react";
import { cn } from "@/lib/utils";

interface MessageReactionsProps {
  messageId: string;
  reactions: { [emoji: string]: string[] }; // emoji -> array of user IDs
  currentUserId: string;
  onReact: (messageId: string, emoji: string) => void;
}

const COMMON_EMOJIS = ["👍", "❤️", "😊", "😂", "😮", "😢", "🎉", "🙏"];

export const MessageReactions = ({
  messageId,
  reactions,
  currentUserId,
  onReact,
}: MessageReactionsProps) => {
  const [open, setOpen] = useState(false);

  const handleReact = (emoji: string) => {
    onReact(messageId, emoji);
    setOpen(false);
  };

  const reactionEntries = Object.entries(reactions).filter(
    ([_, users]) => users.length > 0
  );

  return (
    <div className="flex items-center gap-1 flex-wrap mt-1">
      {reactionEntries.map(([emoji, users]) => (
        <button
          key={emoji}
          onClick={() => handleReact(emoji)}
          className={cn(
            "inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-xs transition-colors",
            users.includes(currentUserId)
              ? "bg-primary/20 border border-primary/40"
              : "bg-muted hover:bg-muted/80 border border-transparent"
          )}
        >
          <span>{emoji}</span>
          <span className="text-muted-foreground">{users.length}</span>
        </button>
      ))}
      
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <SmilePlus className="h-3 w-3" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-2" align="start">
          <div className="flex gap-1">
            {COMMON_EMOJIS.map((emoji) => (
              <button
                key={emoji}
                onClick={() => handleReact(emoji)}
                className="p-1.5 hover:bg-muted rounded transition-colors text-lg"
              >
                {emoji}
              </button>
            ))}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
};

export default MessageReactions;
