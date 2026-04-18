import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import {
  LAWYER_ROLES,
  CASE_TYPES,
  CASE_SUBTYPES,
  getWorkflowForCase,
} from "@/constants/caseWorkflows";
import { Loader2 } from "lucide-react";

interface CaseFileCreatorProps {
  isOpen: boolean;
  onClose: () => void;
  lawyerId: string;
  clientId: string;
  clientName: string;
  onCreated: () => void;
}

export const CaseFileCreator = ({
  isOpen,
  onClose,
  lawyerId,
  clientId,
  clientName,
  onCreated,
}: CaseFileCreatorProps) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    fileNumber: "",
    description: "",
    lawyerRole: "lawyer",
    caseType: "",
    caseSubtype: "",
  });

  const availableSubtypes = formData.caseType
    ? CASE_SUBTYPES[formData.caseType] || []
    : [];

  const handleCreate = async () => {
    if (!formData.title.trim()) {
      toast.error("Dosya başlığı gereklidir");
      return;
    }
    if (!formData.caseType) {
      toast.error("Dosya türü seçiniz");
      return;
    }

    setLoading(true);
    try {
      // 1. Dosyayı oluştur
      const { data: caseFile, error: caseError } = await supabase
        .from("lawyer_case_files")
        .insert({
          lawyer_id: lawyerId,
          client_id: clientId,
          title: formData.title.trim(),
          file_number: formData.fileNumber.trim() || null,
          description: formData.description.trim() || null,
          lawyer_role: formData.lawyerRole,
          case_type: formData.caseType,
          case_subtype: formData.caseSubtype || null,
        })
        .select()
        .single();

      if (caseError) throw caseError;

      // 2. Otomatik iş akışı adımlarını oluştur (alt türe özel varsa onu kullan)
      const workflowSteps = getWorkflowForCase(formData.caseType, formData.caseSubtype);
      
      if (workflowSteps.length > 0) {
        const stepsToInsert = workflowSteps.map((step, index) => ({
          case_file_id: caseFile.id,
          step_order: index + 1,
          title: step.title,
          description: step.description,
          required_documents: step.requiredDocuments,
          is_optional: step.isOptional,
          is_manual: false,
        }));

        const { error: stepsError } = await supabase
          .from("case_file_steps")
          .insert(stepsToInsert);

        if (stepsError) throw stepsError;
      }

      toast.success("Dosya başarıyla oluşturuldu");
      setFormData({
        title: "",
        fileNumber: "",
        description: "",
        lawyerRole: "lawyer",
        caseType: "",
        caseSubtype: "",
      });
      onCreated();
      onClose();
    } catch (error) {
      console.error("Error creating case file:", error);
      toast.error("Dosya oluşturulurken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Yeni Dosya Oluştur</DialogTitle>
          <DialogDescription>
            {clientName} için yeni bir dava/dosya oluşturun
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="title">Dosya Başlığı *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              placeholder="Örn: Alacak Davası - ABC Ltd."
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="fileNumber">Dosya/Esas Numarası</Label>
            <Input
              id="fileNumber"
              value={formData.fileNumber}
              onChange={(e) =>
                setFormData({ ...formData, fileNumber: e.target.value })
              }
              placeholder="Örn: 2024/1234"
            />
          </div>

          <div className="grid gap-2">
            <Label>Bu Dosyadaki Rolünüz *</Label>
            <Select
              value={formData.lawyerRole}
              onValueChange={(value) =>
                setFormData({ ...formData, lawyerRole: value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Rol seçin" />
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

          <div className="grid gap-2">
            <Label>Dosya Türü *</Label>
            <Select
              value={formData.caseType}
              onValueChange={(value) =>
                setFormData({ ...formData, caseType: value, caseSubtype: "" })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Dosya türü seçin" />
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

          {availableSubtypes.length > 0 && (
            <div className="grid gap-2">
              <Label>Alt Tür</Label>
              <Select
                value={formData.caseSubtype}
                onValueChange={(value) =>
                  setFormData({ ...formData, caseSubtype: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Alt tür seçin" />
                </SelectTrigger>
                <SelectContent>
                  {availableSubtypes.map((subtype) => (
                    <SelectItem key={subtype.value} value={subtype.value}>
                      {subtype.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="grid gap-2">
            <Label htmlFor="description">Açıklama</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder="Dosya hakkında kısa açıklama..."
              rows={3}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={loading}>
            İptal
          </Button>
          <Button onClick={handleCreate} disabled={loading}>
            {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Oluştur
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
