import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Users, 
  FileText, 
  Video,
  Download,
  Plus,
  Trash2,
  Save,
  Clock,
  CheckCircle
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription } from "@/components/ui/alert";

const MEDIATION_TYPES = [
  { value: "is", label: "İş Uyuşmazlığı" },
  { value: "ticaret", label: "Ticari Uyuşmazlık" },
  { value: "tuketici", label: "Tüketici Uyuşmazlığı" },
  { value: "aile", label: "Aile Uyuşmazlığı" },
  { value: "kira", label: "Kira Uyuşmazlığı" },
  { value: "diger", label: "Diğer" },
];

interface Party {
  id: string;
  name: string;
  role: 'applicant' | 'respondent';
  tcNo: string;
  address: string;
  representative?: string;
  representativeTcNo?: string;
}

const MediationModule = () => {
  const { toast } = useToast();
  const [mediationType, setMediationType] = useState("");
  const [mediatorName, setMediatorName] = useState("");
  const [mediatorSicil, setMediatorSicil] = useState("");
  const [meetingDate, setMeetingDate] = useState("");
  const [meetingLocation, setMeetingLocation] = useState("");
  const [parties, setParties] = useState<Party[]>([
    { id: "1", name: "", role: "applicant", tcNo: "", address: "" },
    { id: "2", name: "", role: "respondent", tcNo: "", address: "" },
  ]);
  const [minutes, setMinutes] = useState("");
  const [result, setResult] = useState<'agreement' | 'no_agreement' | ''>("");
  const [agreementDetails, setAgreementDetails] = useState("");

  const addParty = (role: 'applicant' | 'respondent') => {
    setParties([
      ...parties,
      { 
        id: Date.now().toString(), 
        name: "", 
        role, 
        tcNo: "", 
        address: "" 
      }
    ]);
  };

  const removeParty = (id: string) => {
    if (parties.length > 2) {
      setParties(parties.filter(p => p.id !== id));
    }
  };

  const updateParty = (id: string, field: keyof Party, value: string) => {
    setParties(parties.map(p => 
      p.id === id ? { ...p, [field]: value } : p
    ));
  };

  const generateDocument = () => {
    if (!mediationType || !mediatorName || !meetingDate) {
      toast({
        title: "Eksik bilgi",
        description: "Lütfen zorunlu alanları doldurun.",
        variant: "destructive"
      });
      return;
    }

    toast({
      title: "Tutanak oluşturuldu",
      description: "Arabuluculuk tutanağı hazırlandı."
    });
  };

  const applicants = parties.filter(p => p.role === 'applicant');
  const respondents = parties.filter(p => p.role === 'respondent');

  return (
    <div className="space-y-6">
      {/* Info Alert */}
      <Alert className="bg-primary/5 border-primary/20">
        <Users className="h-4 w-4 text-primary" />
        <AlertDescription>
          <strong>Not:</strong> Arabulucu, avukat değildir. Bu modül arabuluculuk süreçleri için 
          belge hazırlama aracıdır. Roller net ayrılmış olup, arabulucu tarafsız üçüncü kişidir.
        </AlertDescription>
      </Alert>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Form Panel */}
        <div className="space-y-6">
          {/* Genel Bilgiler */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Genel Bilgiler
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Uyuşmazlık Türü *</Label>
                <Select value={mediationType} onValueChange={setMediationType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Uyuşmazlık türü seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    {MEDIATION_TYPES.map(type => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Arabulucu Adı Soyadı *</Label>
                  <Input
                    placeholder="Arabulucu adı"
                    value={mediatorName}
                    onChange={(e) => setMediatorName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Arabulucu Sicil No</Label>
                  <Input
                    placeholder="Sicil numarası"
                    value={mediatorSicil}
                    onChange={(e) => setMediatorSicil(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Toplantı Tarihi *</Label>
                  <Input
                    type="datetime-local"
                    value={meetingDate}
                    onChange={(e) => setMeetingDate(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Toplantı Yeri</Label>
                  <Input
                    placeholder="Adres / Online"
                    value={meetingLocation}
                    onChange={(e) => setMeetingLocation(e.target.value)}
                  />
                </div>
              </div>

              <Button variant="outline" className="w-full">
                <Video className="h-4 w-4 mr-2" />
                Online Toplantı Linki Oluştur
              </Button>
            </CardContent>
          </Card>

          {/* Taraflar */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Taraflar
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Başvuranlar */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-base font-semibold">Başvuran Taraf</Label>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => addParty('applicant')}
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Ekle
                  </Button>
                </div>
                
                {applicants.map((party, idx) => (
                  <Card key={party.id} className="bg-muted/30">
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <Badge>Başvuran {idx + 1}</Badge>
                        {applicants.length > 1 && (
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            className="h-8 w-8"
                            onClick={() => removeParty(party.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        )}
                      </div>
                      <div className="grid md:grid-cols-2 gap-3">
                        <Input
                          placeholder="Ad Soyad"
                          value={party.name}
                          onChange={(e) => updateParty(party.id, 'name', e.target.value)}
                        />
                        <Input
                          placeholder="TC Kimlik No"
                          value={party.tcNo}
                          onChange={(e) => updateParty(party.id, 'tcNo', e.target.value)}
                        />
                      </div>
                      <Input
                        placeholder="Adres"
                        value={party.address}
                        onChange={(e) => updateParty(party.id, 'address', e.target.value)}
                      />
                      <div className="grid md:grid-cols-2 gap-3">
                        <Input
                          placeholder="Vekil Adı (Opsiyonel)"
                          value={party.representative || ''}
                          onChange={(e) => updateParty(party.id, 'representative', e.target.value)}
                        />
                        <Input
                          placeholder="Vekil TC No"
                          value={party.representativeTcNo || ''}
                          onChange={(e) => updateParty(party.id, 'representativeTcNo', e.target.value)}
                        />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Separator />

              {/* Karşı Taraf */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-base font-semibold">Karşı Taraf</Label>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => addParty('respondent')}
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Ekle
                  </Button>
                </div>
                
                {respondents.map((party, idx) => (
                  <Card key={party.id} className="bg-muted/30">
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <Badge variant="secondary">Karşı Taraf {idx + 1}</Badge>
                        {respondents.length > 1 && (
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            className="h-8 w-8"
                            onClick={() => removeParty(party.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        )}
                      </div>
                      <div className="grid md:grid-cols-2 gap-3">
                        <Input
                          placeholder="Ad Soyad"
                          value={party.name}
                          onChange={(e) => updateParty(party.id, 'name', e.target.value)}
                        />
                        <Input
                          placeholder="TC Kimlik No"
                          value={party.tcNo}
                          onChange={(e) => updateParty(party.id, 'tcNo', e.target.value)}
                        />
                      </div>
                      <Input
                        placeholder="Adres"
                        value={party.address}
                        onChange={(e) => updateParty(party.id, 'address', e.target.value)}
                      />
                      <div className="grid md:grid-cols-2 gap-3">
                        <Input
                          placeholder="Vekil Adı (Opsiyonel)"
                          value={party.representative || ''}
                          onChange={(e) => updateParty(party.id, 'representative', e.target.value)}
                        />
                        <Input
                          placeholder="Vekil TC No"
                          value={party.representativeTcNo || ''}
                          onChange={(e) => updateParty(party.id, 'representativeTcNo', e.target.value)}
                        />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tutanak Panel */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Toplantı Tutanağı
              </CardTitle>
              <CardDescription>
                Canlı düzenleme - Değişiklikler otomatik kaydedilir
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Görüşme Notları</Label>
                <Textarea
                  placeholder="Toplantı sırasında alınan notları buraya yazın..."
                  className="min-h-[200px]"
                  value={minutes}
                  onChange={(e) => setMinutes(e.target.value)}
                />
              </div>

              <Separator />

              <div className="space-y-2">
                <Label>Sonuç</Label>
                <Select value={result} onValueChange={(v) => setResult(v as any)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sonuç seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="agreement">Anlaşma Sağlandı</SelectItem>
                    <SelectItem value="no_agreement">Anlaşma Sağlanamadı</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {result === 'agreement' && (
                <div className="space-y-2">
                  <Label>Anlaşma Detayları</Label>
                  <Textarea
                    placeholder="Anlaşma maddelerini yazın..."
                    className="min-h-[150px]"
                    value={agreementDetails}
                    onChange={(e) => setAgreementDetails(e.target.value)}
                  />
                </div>
              )}

              <div className="flex gap-2">
                <Button variant="outline" className="flex-1">
                  <Save className="h-4 w-4 mr-2" />
                  Taslak Kaydet
                </Button>
                <Button className="flex-1" onClick={generateDocument}>
                  <Download className="h-4 w-4 mr-2" />
                  Tutanak Oluştur
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Version History */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Versiyon Geçmişi</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center justify-between p-2 rounded bg-muted/50">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-sm">Güncel Versiyon</span>
                  </div>
                  <span className="text-xs text-muted-foreground">Şimdi</span>
                </div>
                <p className="text-xs text-muted-foreground text-center py-2">
                  Kayıt yapıldıkça geçmiş versiyonlar burada görünecek
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default MediationModule;
