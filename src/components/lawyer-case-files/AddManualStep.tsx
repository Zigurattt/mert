import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Plus, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface AddManualStepProps {
  isOpen: boolean;
  onClose: () => void;
  caseFileId: string;
  currentMaxOrder: number;
  onCreated: () => void;
}

export const AddManualStep = ({
  isOpen,
  onClose,
  caseFileId,
  currentMaxOrder,
  onCreated,
}: AddManualStepProps) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    isOptional: false,
    requiredDocuments: [] as string[],
  });
  const [newDocument, setNewDocument] = useState("");

  const handleAddDocument = () => {
    if (newDocument.trim() && !formData.requiredDocuments.includes(newDocument.trim())) {
      setFormData({
        ...formData,
        requiredDocuments: [...formData.requiredDocuments, newDocument.trim()],
      });
      setNewDocument("");
    }
  };

  const handleRemoveDocument = (doc: string) => {
    setFormData({
      ...formData,
      requiredDocuments: formData.requiredDocuments.filter((d) => d !== doc),
    });
  };

  const handleCreate = async () => {
    if (!formData.title.trim()) {
      toast.error("Adım başlığı gereklidir");
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.from("case_file_steps").insert({
        case_file_id: caseFileId,
        step_order: currentMaxOrder + 1,
        title: formData.title.trim(),
        description: formData.description.trim() || null,
        required_documents: formData.requiredDocuments.length > 0 ? formData.requiredDocuments : null,
        is_optional: formData.isOptional,
        is_manual: true,
      });

      if (error) throw error;

      toast.success("Adım eklendi");
      setFormData({
        title: "",
        description: "",
        isOptional: false,
        requiredDocuments: [],
      });
      onCreated();
      onClose();
    } catch (error) {
      console.error("Error creating step:", error);
      toast.error("Adım eklenirken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[450px]">
        <DialogHeader>
          <DialogTitle>Yeni Adım Ekle</DialogTitle>
          <DialogDescription>
            İş akışına manuel bir adım ekleyin
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="stepTitle">Adım Başlığı *</Label>
            <Input
              id="stepTitle"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              placeholder="Örn: Ek Delil Sunumu"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="stepDescription">Açıklama</Label>
            <Textarea
              id="stepDescription"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder="Bu adım hakkında kısa açıklama..."
              rows={2}
            />
          </div>

          <div className="grid gap-2">
            <Label>Gerekli Belgeler</Label>
            <div className="flex gap-2">
              <Input
                value={newDocument}
                onChange={(e) => setNewDocument(e.target.value)}
                placeholder="Belge adı"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddDocument();
                  }
                }}
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={handleAddDocument}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            {formData.requiredDocuments.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.requiredDocuments.map((doc) => (
                  <Badge key={doc} variant="secondary" className="gap-1">
                    {doc}
                    <button
                      type="button"
                      onClick={() => handleRemoveDocument(doc)}
                      className="ml-1 hover:text-destructive"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="isOptional">Opsiyonel Adım</Label>
              <p className="text-xs text-muted-foreground">
                Bu adım zorunlu değilse işaretleyin
              </p>
            </div>
            <Switch
              id="isOptional"
              checked={formData.isOptional}
              onCheckedChange={(checked) =>
                setFormData({ ...formData, isOptional: checked })
              }
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={loading}>
            İptal
          </Button>
          <Button onClick={handleCreate} disabled={loading}>
            {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Ekle
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
