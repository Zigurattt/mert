import { Badge } from "@/components/ui/badge";
import { CalendarPlus, FileSearch } from "lucide-react";

interface Props {
  source: "direct" | "case_listing";
  listingTitle?: string | null;
}

export const ClientSourceBadge = ({ source, listingTitle }: Props) => {
  if (source === "case_listing") {
    return (
      <Badge
        variant="outline"
        className="bg-purple-500/10 text-purple-400 border-purple-500/30 gap-1.5"
      >
        <FileSearch className="w-3 h-3" />
        Dava İlanı
        {listingTitle && (
          <span className="text-[10px] opacity-80 truncate max-w-[140px]">
            · {listingTitle}
          </span>
        )}
      </Badge>
    );
  }
  return (
    <Badge
      variant="outline"
      className="bg-blue-500/10 text-blue-400 border-blue-500/30 gap-1.5"
    >
      <CalendarPlus className="w-3 h-3" />
      Doğrudan Randevu
    </Badge>
  );
};

export default ClientSourceBadge;
