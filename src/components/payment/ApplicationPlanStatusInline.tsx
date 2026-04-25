import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Wallet, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  STATUS_LABEL,
  STATUS_TONE,
  type PaymentPlanProposal,
  type ProposalStatus,
} from "@/components/payment/paymentPlanProposalTypes";

interface Props {
  applicationId: string;
}

/**
 * Compact, accessible status row shown under each application card.
 * Lists existing payment-plan proposals (draft / proposed / accepted / rejected / withdrawn)
 * and links to the dedicated "Ödeme Planlarım" page.
 */
const ApplicationPlanStatusInline = ({ applicationId }: Props) => {
  const navigate = useNavigate();
  const [items, setItems] = useState<PaymentPlanProposal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const { data, error } = await supabase
        .from("payment_plan_proposals" as never)
        .select("id,status,total_amount,updated_at,case_title")
        .eq("application_id", applicationId)
        .order("updated_at", { ascending: false });
      if (!cancelled) {
        if (!error && data) setItems(data as unknown as PaymentPlanProposal[]);
        setLoading(false);
      }
    };
    load();

    const channel = supabase
      .channel(`app-plan-${applicationId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "payment_plan_proposals",
          filter: `application_id=eq.${applicationId}`,
        },
        () => load()
      )
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, [applicationId]);

  if (loading || items.length === 0) return null;

  return (
    <div
      className="mt-3 rounded-lg border border-border bg-muted/20 p-3"
      role="region"
      aria-label="Bu başvuruya ait ödeme planı durumu"
    >
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Wallet className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          <span>Ödeme planı durumu</span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate("/odeme-planlarim")}
          className="h-7 text-xs gap-1"
        >
          Tüm planlarım <ArrowRight className="h-3 w-3" aria-hidden="true" />
        </Button>
      </div>
      <ul className="mt-2 flex flex-wrap gap-1.5" role="list">
        {items.map((p) => (
          <li key={p.id}>
            <Badge
              variant="outline"
              className={`gap-1 text-[11px] ${STATUS_TONE[p.status as ProposalStatus]}`}
            >
              <span className="font-semibold tabular-nums">
                {p.total_amount?.toLocaleString("tr-TR")} ₺
              </span>
              · {STATUS_LABEL[p.status as ProposalStatus]}
            </Badge>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ApplicationPlanStatusInline;
