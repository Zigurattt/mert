import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const PaymentSuccess = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md text-center">
        <CardHeader className="pb-4">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
            <CheckCircle className="h-10 w-10 text-green-600" />
          </div>
          <CardTitle className="text-2xl">Ödeme Başarılı!</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            Ödemeniz başarıyla alınmıştır. Randevunuz onaylanmış ve toplantı
            linkiniz aktif edilmiştir.
          </p>
          {token && (
            <p className="text-xs text-muted-foreground/60">
              İşlem Ref: {token.slice(0, 12)}…
            </p>
          )}
          <div className="flex flex-col gap-2 pt-4">
            <Button onClick={() => navigate("/musvekkil-randevular")}>
              Randevularıma Git
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate("/musvekkil-dashboard")}
            >
              Dashboard'a Dön
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentSuccess;
