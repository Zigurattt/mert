import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CreditCard, ArrowRight, Clock } from "lucide-react";
import { format, parseISO } from "date-fns";
import { tr } from "date-fns/locale";

interface Req {
  id: string;
  amount: number;
  description: string;
  status: string;
  expires_at: string;
  created_at: string;
  lawyer_id: string;
  lawyer_name?: string;
}

const PendingPaymentRequests = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState<Req[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) load();
  }, [user]);

  const load = async () => {
    setLoading(true);
    try {
      const { data: client } = await supabase
        .from("clients")
        .select("id")
        .eq("user_id", user!.id)
        .maybeSingle();
      if (!client) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("client_payment_requests")
        .select("*, lawyers(name)")
        .eq("client_id", client.id)
        .eq("status", "pending")
        .gte("expires_at", new Date().toISOString())
        .order("created_at", { ascending: false });

      if (!error && data) {
        setRequests(
          data.map((r: any) => ({
            ...r,
            lawyer_name: r.lawyers?.name,
          })),
        );
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading || requests.length === 0) return null;

  return (
    <Card className="border-amber-500/30 bg-amber-50/50 dark:bg-amber-950/10">
      <CardHeader>
        <div className="flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-amber-600" />
          <CardTitle className="text-amber-700 dark:text-amber-400">
            Bekleyen Ödeme Talepleri
          </CardTitle>
          <Badge className="bg-amber-500 text-white ml-auto">{requests.length}</Badge>
        </div>
        <CardDescription>
          Avukatınız size ödeme talebi gönderdi. Tıklayarak güvenle ödeme yapabilirsiniz.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {requests.map((r) => (
          <div
            key={r.id}
            className="flex items-center justify-between gap-3 p-4 bg-background rounded-lg border hover:border-primary transition-colors"
          >
            <div className="min-w-0 flex-1">
              <p className="font-medium text-sm truncate">{r.description}</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {r.lawyer_name && <>Av. {r.lawyer_name} · </>}
                <Clock className="w-3 h-3 inline-block mr-1" />
                {format(parseISO(r.created_at), "dd MMM yyyy", { locale: tr })}
              </p>
            </div>
            <div className="text-right">
              <p className="font-bold text-primary">
                {Number(r.amount).toLocaleString("tr-TR")} ₺
              </p>
            </div>
            <Button asChild size="sm">
              <Link to={`/odeme-talebi/${r.id}`}>
                Öde <ArrowRight className="w-3 h-3 ml-1" />
              </Link>
            </Button>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

export default PendingPaymentRequests;
