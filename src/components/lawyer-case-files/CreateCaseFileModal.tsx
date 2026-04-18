import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Search, User, Loader2, FolderPlus } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import {
  CASE_TYPES,
  CASE_SUBTYPES,
  LAWYER_ROLES,
  DEFAULT_WORKFLOWS,
  getWorkflowForCase,
} from "@/constants/caseWorkflows";

interface Client {
  id: string;
  name: string;
  email: string;
  phone: string | null;
}

interface CreateCaseFileModalProps {
  isOpen: boolean;
  onClose: () => void;
  lawyerId: string;
  onCreated: () => void;
}

export const CreateCaseFileModal = ({
  isOpen,
  onClose,
  lawyerId,
  onCreated,
}: CreateCaseFileModalProps) => {
  const [clients, setClients] = useState<Client[]>([]);
  const [loadingClients, setLoadingClients] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [step, setStep] = useState<1 | 2>(1);

  // Form fields
  const [title, setTitle] = useState("");
  const [fileNumber, setFileNumber] = useState("");
  const [description, setDescription] = useState("");
  const [lawyerRole, setLawyerRole] = useState("lawyer");
  const [caseType, setCaseType] = useState("");
  const [caseSubtype, setCaseSubtype] = useState("");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchClients();
    }
  }, [isOpen, lawyerId]);

  useEffect(() => {
    // Reset form when modal opens
    if (isOpen) {
      setStep(1);
      setSelectedClient(null);
      setSearchQuery("");
      setTitle("");
      setFileNumber("");
      setDescription("");
      setLawyerRole("lawyer");
      setCaseType("");
      setCaseSubtype("");
    }
  }, [isOpen]);

  const fetchClients = async () => {
    setLoadingClients(true);
    try {
      // Fetch clients that have active appointments with this lawyer
      const { data, error } = await supabase
        .from("appointments")
        .select(`
          client_id,
          clients (
            id,
            name,
            email,
            phone
          )
        `)
        .eq("lawyer_id", lawyerId)
        .in("status", ["confirmed", "completed"])
        .order("created_at", { ascending: false });

      if (error) throw error;

      // Deduplicate clients
      const uniqueClients = new Map<string, Client>();
      data?.forEach((item) => {
        if (item.clients && !uniqueClients.has(item.clients.id)) {
          uniqueClients.set(item.clients.id, item.clients as Client);
        }
      });

      setClients(Array.from(uniqueClients.values()));
    } catch (error) {
      console.error("Error fetching clients:", error);
      toast.error("Müvekkiller yüklenirken hata oluştu");
    } finally {
      setLoadingClients(false);
    }
  };

  const filteredClients = clients.filter((client) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      client.name.toLowerCase().includes(query) ||
      client.email.toLowerCase().includes(query)
    );
  });

  const selectedCaseType = caseType;
  const subtypes = CASE_SUBTYPES[caseType] || [];

  const handleCreate = async () => {
    if (!selectedClient || !title.trim() || !caseType) {
      toast.error("Lütfen gerekli alanları doldurun");
      return;
    }

    setCreating(true);
    try {
      // Create case file
      const { data: caseFile, error: caseError } = await supabase
        .from("lawyer_case_files")
        .insert({
          lawyer_id: lawyerId,
          client_id: selectedClient.id,
          title: title.trim(),
          file_number: fileNumber.trim() || null,
          description: description.trim() || null,
          lawyer_role: lawyerRole,
          case_type: caseType,
          case_subtype: caseSubtype || null,
          status: "active",
          progress_percentage: 0,
        })
        .select()
        .single();

      if (caseError) throw caseError;

      // Create default steps (alt türe özel workflow varsa onu kullan)
      const defaultSteps = getWorkflowForCase(caseType, caseSubtype);
      if (defaultSteps.length > 0) {
        const stepsToInsert = defaultSteps.map((step, index) => ({
          case_file_id: caseFile.id,
          step_order: index + 1,
          title: step.title,
          description: step.description || null,
          required_documents: step.requiredDocuments || null,
          is_completed: false,
          is_manual: false,
          is_optional: step.isOptional || false,
        }));

        const { error: stepsError } = await supabase
          .from("case_file_steps")
          .insert(stepsToInsert);

        if (stepsError) {
          console.error("Error creating steps:", stepsError);
        }
      }

      toast.success("Dosya başarıyla oluşturuldu");
      onCreated();
      onClose();
    } catch (error) {
      console.error("Error creating case file:", error);
      toast.error("Dosya oluşturulurken hata oluştu");
    } finally {
      setCreating(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FolderPlus className="h-5 w-5" />
            Yeni Dosya Oluştur
          </DialogTitle>
        </DialogHeader>

        {step === 1 ? (
          <div className="space-y-4">
            <div>
              <Label>Müvekkil Seç</Label>
              <p className="text-sm text-muted-foreground mb-3">
                Dosya oluşturmak istediğiniz müvekkili seçin
              </p>
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Müvekkil ara..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {loadingClients ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : filteredClients.length === 0 ? (
              <div className="text-center py-8">
                <User className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">
                  {clients.length === 0
                    ? "Henüz aktif müvekkiliniz yok"
                    : "Aramanızla eşleşen müvekkil bulunamadı"}
                </p>
              </div>
            ) : (
              <ScrollArea className="h-[280px] pr-4">
                <div className="space-y-2">
                  {filteredClients.map((client) => (
                    <div
                      key={client.id}
                      onClick={() => setSelectedClient(client)}
                      className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                        selectedClient?.id === client.id
                          ? "border-primary bg-primary/5"
                          : "hover:border-primary/50"
                      }`}
                    >
                      <Avatar className="h-10 w-10">
                        <AvatarFallback className="bg-primary/10 text-primary">
                          {client.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .toUpperCase()
                            .slice(0, 2)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{client.name}</p>
                        <p className="text-sm text-muted-foreground truncate">
                          {client.email}
                        </p>
                      </div>
                      {selectedClient?.id === client.id && (
                        <div className="h-5 w-5 rounded-full bg-primary flex items-center justify-center">
                          <svg
                            className="h-3 w-3 text-primary-foreground"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}

            <DialogFooter>
              <Button variant="outline" onClick={onClose}>
                İptal
              </Button>
              <Button
                onClick={() => setStep(2)}
                disabled={!selectedClient}
              >
                Devam Et
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
              <Avatar className="h-8 w-8">
                <AvatarFallback className="bg-primary/10 text-primary text-sm">
                  {selectedClient?.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .toUpperCase()
                    .slice(0, 2)}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-medium">{selectedClient?.name}</p>
                <p className="text-xs text-muted-foreground">
                  {selectedClient?.email}
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="ml-auto"
                onClick={() => setStep(1)}
              >
                Değiştir
              </Button>
            </div>

            <div className="grid gap-4">
              <div>
                <Label htmlFor="title">Dosya Başlığı *</Label>
                <Input
                  id="title"
                  placeholder="Örn: Boşanma Davası"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div>
                <Label htmlFor="fileNumber">Dosya Numarası</Label>
                <Input
                  id="fileNumber"
                  placeholder="Örn: 2025/1234"
                  value={fileNumber}
                  onChange={(e) => setFileNumber(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Avukat Rolü</Label>
                  <Select value={lawyerRole} onValueChange={setLawyerRole}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {LAWYER_ROLES.map((role) => (
                        <SelectItem key={role.value} value={role.value}>
                          {role.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Dosya Türü *</Label>
                  <Select
                    value={caseType}
                    onValueChange={(val) => {
                      setCaseType(val);
                      setCaseSubtype("");
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seçin" />
                    </SelectTrigger>
                    <SelectContent>
                      {CASE_TYPES.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {subtypes.length > 0 && (
                <div>
                  <Label>Alt Tür</Label>
                  <Select value={caseSubtype} onValueChange={setCaseSubtype}>
                    <SelectTrigger>
                      <SelectValue placeholder="Seçin (Opsiyonel)" />
                    </SelectTrigger>
                    <SelectContent>
                      {subtypes.map((sub) => (
                        <SelectItem key={sub.value} value={sub.value}>
                          {sub.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div>
                <Label htmlFor="description">Açıklama</Label>
                <Textarea
                  id="description"
                  placeholder="Dosya hakkında kısa açıklama..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setStep(1)}>
                Geri
              </Button>
              <Button onClick={handleCreate} disabled={creating || !title.trim() || !caseType}>
                {creating ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Oluşturuluyor...
                  </>
                ) : (
                  <>
                    <FolderPlus className="h-4 w-4 mr-2" />
                    Dosya Oluştur
                  </>
                )}
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
