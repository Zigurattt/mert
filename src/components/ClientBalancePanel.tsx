import { useState, useEffect } from "react";
import { useCaseRealtime } from "@/hooks/useCaseRealtime";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Wallet, ArrowUpRight, ArrowDownRight, Clock, RefreshCw, CreditCard, History } from "lucide-react";
import { useTestMode, MOCK_TRANSACTIONS, MOCK_BALANCE } from "@/contexts/TestModeContext";
import { format, parseISO } from "date-fns";
import { tr } from "date-fns/locale";

interface Transaction {
  id: string;
  amount: number;
  transaction_type: 'deposit' | 'session_payment' | 'refund' | 'withdrawal';
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  description: string | null;
  created_at: string;
  metadata: any;
}

const DEPOSIT_AMOUNT = 1000;

const ClientBalancePanel = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { isTestMode } = useTestMode();
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [clientId, setClientId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchClientData();
    }
  }, [user]);

  const fetchClientData = async () => {
    setLoading(true);
    try {
      // Get client ID
      const { data: clientData, error: clientError } = await supabase
        .from('clients')
        .select('id')
        .eq('user_id', user?.id)
        .single();

      if (clientError || !clientData) {
        setLoading(false);
        return;
      }

      setClientId(clientData.id);

      // Get balance
      const { data: balanceData } = await supabase
        .from('client_balances')
        .select('balance')
        .eq('client_id', clientData.id)
        .single();

      if (balanceData) {
        setBalance(Number(balanceData.balance) || 0);
      }

      // Get transactions
      const { data: transactionsData, error: transactionsError } = await supabase
        .from('payment_transactions')
        .select('*')
        .eq('client_id', clientData.id)
        .order('created_at', { ascending: false })
        .limit(20);

      if (!transactionsError && transactionsData) {
        setTransactions(transactionsData as Transaction[]);
      }
    } catch (error) {
      console.error('Error fetching client data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Realtime: balance and transaction changes
  useCaseRealtime({
    table: "client_balances",
    filter: clientId ? `client_id=eq.${clientId}` : undefined,
    onChange: fetchClientData,
    enabled: !!clientId,
  });

  const getTransactionTypeLabel = (type: string) => {
    switch (type) {
      case 'deposit': return 'Depozito';
      case 'session_payment': return 'Seans Ödemesi';
      case 'refund': return 'İade';
      case 'withdrawal': return 'Çekim';
      default: return type;
    }
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'deposit':
      case 'refund':
        return <ArrowDownRight className="w-4 h-4 text-green-500" />;
      case 'session_payment':
      case 'withdrawal':
        return <ArrowUpRight className="w-4 h-4 text-red-500" />;
      default:
        return <CreditCard className="w-4 h-4" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-500 text-white">Tamamlandı</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-500 text-white">Bekliyor</Badge>;
      case 'failed':
        return <Badge className="bg-red-500 text-white">Başarısız</Badge>;
      case 'refunded':
        return <Badge className="bg-blue-500 text-white">İade Edildi</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const isPositiveTransaction = (type: string) => {
    return type === 'deposit' || type === 'refund';
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Balance Card */}
      <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wallet className="w-6 h-6 text-primary" />
              <CardTitle>Bakiyem {isTestMode && <span className="text-xs font-normal text-amber-500">(Demo)</span>}</CardTitle>
            </div>
            <Button variant="ghost" size="sm" onClick={fetchClientData}>
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-4xl font-bold text-primary mb-4">
            {(isTestMode ? MOCK_BALANCE : balance).toLocaleString('tr-TR')} TL
          </div>
          
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="bg-background/50 rounded-lg p-3">
              <p className="text-muted-foreground mb-1">Depozito Tutarı</p>
              <p className="font-semibold">{DEPOSIT_AMOUNT.toLocaleString('tr-TR')} TL</p>
            </div>
            <div className="bg-background/50 rounded-lg p-3">
              <p className="text-muted-foreground mb-1">Toplam İşlem</p>
              <p className="font-semibold">{transactions.length}</p>
            </div>
          </div>

          <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-950/30 rounded-lg border border-blue-200 dark:border-blue-800">
            <p className="text-xs text-blue-700 dark:text-blue-300">
              <strong>Bilgi:</strong> Her randevu için {DEPOSIT_AMOUNT.toLocaleString('tr-TR')} TL depozito ödemeniz gerekmektedir. 
              Depozito, seans tamamlandıktan sonra hizmet bedelinden düşülür. 
              Avukat randevuyu reddettiğinde bakiyenize iade edilir.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Transaction History */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <History className="w-5 h-5" />
            <CardTitle>İşlem Geçmişi {isTestMode && <span className="text-xs font-normal text-amber-500">(Demo)</span>}</CardTitle>
          </div>
          <CardDescription>
            Son ödeme ve bakiye hareketleriniz
          </CardDescription>
        </CardHeader>
        <CardContent>
          {(() => { const displayTransactions = isTestMode ? MOCK_TRANSACTIONS : transactions; return displayTransactions.length === 0 ? (
            <div className="text-center py-8">
              <CreditCard className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">Henüz işlem geçmişiniz bulunmuyor</p>
            </div>
          ) : (
            <div className="space-y-3">
              {displayTransactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      isPositiveTransaction(transaction.transaction_type) 
                        ? 'bg-green-100 dark:bg-green-900/30' 
                        : 'bg-red-100 dark:bg-red-900/30'
                    }`}>
                      {getTransactionIcon(transaction.transaction_type)}
                    </div>
                    <div>
                      <p className="font-medium">{getTransactionTypeLabel(transaction.transaction_type)}</p>
                      <p className="text-sm text-muted-foreground line-clamp-1">
                        {transaction.description || 'İşlem'}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <Clock className="w-3 h-3 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">
                          {format(parseISO(transaction.created_at), 'dd MMM yyyy HH:mm', { locale: tr })}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <p className={`font-bold ${
                      isPositiveTransaction(transaction.transaction_type) 
                        ? 'text-green-600' 
                        : 'text-red-600'
                    }`}>
                      {isPositiveTransaction(transaction.transaction_type) ? '+' : '-'}
                      {transaction.amount.toLocaleString('tr-TR')} TL
                    </p>
                    {getStatusBadge(transaction.status)}
                  </div>
                </div>
              ))}
            </div>
          ); })()}
        </CardContent>
      </Card>
    </div>
  );
};

export default ClientBalancePanel;
