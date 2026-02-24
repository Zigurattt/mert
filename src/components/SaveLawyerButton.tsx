import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

interface SaveLawyerButtonProps {
  lawyerId: string;
  className?: string;
  size?: "sm" | "md";
}

const SaveLawyerButton = ({ lawyerId, className = "", size = "md" }: SaveLawyerButtonProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [clientId, setClientId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    const fetchClientId = async () => {
      const { data } = await supabase.from("clients").select("id").eq("user_id", user.id).maybeSingle();
      if (data) setClientId(data.id);
    };
    fetchClientId();
  }, [user]);

  useEffect(() => {
    if (!clientId || !lawyerId) return;
    const checkSaved = async () => {
      const { data } = await supabase
        .from("saved_lawyers")
        .select("id")
        .eq("client_id", clientId)
        .eq("lawyer_id", lawyerId)
        .maybeSingle();
      setIsSaved(!!data);
    };
    checkSaved();
  }, [clientId, lawyerId]);

  const toggleSave = async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();

    if (!clientId) {
      // Demo mode fallback
      setIsSaved(!isSaved);
      toast({ title: isSaved ? "Kaydedilenlerden çıkarıldı" : "Avukat kaydedildi", description: !user ? "(Demo)" : undefined });
      return;
    }

    setLoading(true);
    try {
      if (isSaved) {
        await supabase.from("saved_lawyers").delete().eq("client_id", clientId).eq("lawyer_id", lawyerId);
        setIsSaved(false);
        toast({ title: "Kaydedilenlerden çıkarıldı" });
      } else {
        await supabase.from("saved_lawyers").insert({ client_id: clientId, lawyer_id: lawyerId });
        setIsSaved(true);
        toast({ title: "Avukat kaydedildi" });
      }
    } catch {
      toast({ title: "Hata", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const iconSize = size === "sm" ? "16px" : "20px";

  return (
    <label
      className={`ui-bookmark ${className}`}
      style={{ "--icon-size": iconSize } as React.CSSProperties}
      onClick={toggleSave}
    >
      <input type="checkbox" checked={isSaved} readOnly />
      <div className="bookmark">
        <svg viewBox="0 0 32 32">
          <path d="M27 4v27a1 1 0 0 1-1.625.781L16 24.281l-9.375 7.5A1 1 0 0 1 5 31V4a4 4 0 0 1 4-4h14a4 4 0 0 1 4 4z" />
        </svg>
      </div>
    </label>
  );
};

export default SaveLawyerButton;
