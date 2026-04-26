import { CreditCard } from "lucide-react";
import ClientBalancePanel from "@/components/ClientBalancePanel";
import PendingPaymentRequests from "@/components/PendingPaymentRequests";
import ClientFinanceOverview from "@/components/finance/ClientFinanceOverview";

const ClientFinance = () => {
  return (
    <div className="container mx-auto px-4 pt-6 pb-20 lg:pb-8">
      <div className="max-w-5xl mx-auto">
        <section className="mb-6 text-center">
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2 flex items-center justify-center gap-2">
            <CreditCard className="w-6 h-6 text-green-500" />
            Finans
          </h1>
          <p className="text-muted-foreground text-sm">
            Bakiyenizi, ödeme planlarınızı ve geçmişinizi görüntüleyin.
          </p>
        </section>
        <div className="space-y-6">
          <PendingPaymentRequests />
          <ClientBalancePanel />
          <ClientFinanceOverview />
        </div>
      </div>
    </div>
  );
};

export default ClientFinance;
