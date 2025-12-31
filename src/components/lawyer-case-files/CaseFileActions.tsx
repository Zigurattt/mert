import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import {
  MoreVertical,
  CheckCircle,
  Archive,
  RotateCcw,
  Trash2,
  Loader2,
} from "lucide-react";

interface CaseFileActionsProps {
  caseFileId: string;
  currentStatus: string;
  onStatusChange: () => void;
}

export const CaseFileActions = ({
  caseFileId,
  currentStatus,
  onStatusChange,
}: CaseFileActionsProps) => {
  const [loading, setLoading] = useState(false);
  const [showCloseDialog, setShowCloseDialog] = useState(false);
  const [showArchiveDialog, setShowArchiveDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [closeNotes, setCloseNotes] = useState("");

  const handleClose = async () => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from("lawyer_case_files")
        .update({
          status: "closed",
          closed_at: new Date().toISOString(),
          general_notes: closeNotes.trim() 
            ? `${closeNotes.trim()}\n\n---\nDosya kapatıldı: ${new Date().toLocaleDateString("tr-TR")}`
            : `Dosya kapatıldı: ${new Date().toLocaleDateString("tr-TR")}`,
          updated_at: new Date().toISOString(),
        })
        .eq("id", caseFileId);

      if (error) throw error;

      toast.success("Dosya kapatıldı");
      setShowCloseDialog(false);
      setCloseNotes("");
      onStatusChange();
    } catch (error) {
      console.error("Error closing case file:", error);
      toast.error("Dosya kapatılırken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  const handleArchive = async () => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from("lawyer_case_files")
        .update({
          status: "archived",
          updated_at: new Date().toISOString(),
        })
        .eq("id", caseFileId);

      if (error) throw error;

      toast.success("Dosya arşivlendi");
      setShowArchiveDialog(false);
      onStatusChange();
    } catch (error) {
      console.error("Error archiving case file:", error);
      toast.error("Dosya arşivlenirken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  const handleReopen = async () => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from("lawyer_case_files")
        .update({
          status: "active",
          closed_at: null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", caseFileId);

      if (error) throw error;

      toast.success("Dosya yeniden açıldı");
      onStatusChange();
    } catch (error) {
      console.error("Error reopening case file:", error);
      toast.error("Dosya yeniden açılırken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    setLoading(true);
    try {
      // Önce belgeleri sil (storage'dan)
      const { data: docs } = await supabase
        .from("case_file_documents")
        .select("file_path")
        .eq("case_file_id", caseFileId);

      if (docs && docs.length > 0) {
        const paths = docs.map((d) => d.file_path);
        await supabase.storage.from("case-file-documents").remove(paths);
      }

      // Dosyayı sil (cascade ile adımlar, belgeler, notlar da silinir)
      const { error } = await supabase
        .from("lawyer_case_files")
        .delete()
        .eq("id", caseFileId);

      if (error) throw error;

      toast.success("Dosya silindi");
      setShowDeleteDialog(false);
      onStatusChange();
    } catch (error) {
      console.error("Error deleting case file:", error);
      toast.error("Dosya silinirken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon">
            <MoreVertical className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {currentStatus === "active" && (
            <>
              <DropdownMenuItem onClick={() => setShowCloseDialog(true)}>
                <CheckCircle className="h-4 w-4 mr-2 text-green-500" />
                Dosyayı Kapat
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setShowArchiveDialog(true)}>
                <Archive className="h-4 w-4 mr-2 text-blue-500" />
                Arşivle
              </DropdownMenuItem>
            </>
          )}
          {currentStatus === "closed" && (
            <>
              <DropdownMenuItem onClick={handleReopen} disabled={loading}>
                <RotateCcw className="h-4 w-4 mr-2 text-orange-500" />
                Yeniden Aç
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setShowArchiveDialog(true)}>
                <Archive className="h-4 w-4 mr-2 text-blue-500" />
                Arşivle
              </DropdownMenuItem>
            </>
          )}
          {currentStatus === "archived" && (
            <DropdownMenuItem onClick={handleReopen} disabled={loading}>
              <RotateCcw className="h-4 w-4 mr-2 text-orange-500" />
              Arşivden Çıkar
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => setShowDeleteDialog(true)}
            className="text-destructive focus:text-destructive"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Dosyayı Sil
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Dosya Kapatma Dialog */}
      <Dialog open={showCloseDialog} onOpenChange={setShowCloseDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Dosyayı Kapat</DialogTitle>
            <DialogDescription>
              Bu dosya kapatılacak. İsterseniz kapanış notu ekleyebilirsiniz.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Kapanış Notu (Opsiyonel)</Label>
              <Textarea
                placeholder="Dosya kapanışı hakkında not..."
                value={closeNotes}
                onChange={(e) => setCloseNotes(e.target.value)}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowCloseDialog(false)}
              disabled={loading}
            >
              İptal
            </Button>
            <Button onClick={handleClose} disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Dosyayı Kapat
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Arşivleme Dialog */}
      <Dialog open={showArchiveDialog} onOpenChange={setShowArchiveDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Dosyayı Arşivle</DialogTitle>
            <DialogDescription>
              Bu dosya arşive taşınacak. Arşivlenen dosyalar liste görünümünde
              gizlenir ancak istediğiniz zaman tekrar erişebilirsiniz.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowArchiveDialog(false)}
              disabled={loading}
            >
              İptal
            </Button>
            <Button onClick={handleArchive} disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Arşivle
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Silme Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-destructive">Dosyayı Sil</DialogTitle>
            <DialogDescription>
              Bu işlem geri alınamaz! Dosya ve tüm içeriği (adımlar, belgeler,
              notlar) kalıcı olarak silinecektir.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
              disabled={loading}
            >
              İptal
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={loading}
            >
              {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Kalıcı Olarak Sil
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
