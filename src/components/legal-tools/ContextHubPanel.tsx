// ContextHubPanel — Belge sihirbazında 4 sekmeli birleşik "Bağlam Merkezi":
// İçtihat · Duruşma · Önceki Belgeler · Notlar. Hepsi tek `selectedPrecedents`
// listesini paylaşır. Yan tarafta küçük nöral graf önizlemesi.
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Network, Gavel, AudioLines, FileStack, StickyNote } from "lucide-react";
import AutoPrecedentAssistant from "./AutoPrecedentAssistant";
import HearingCitationPanel from "./HearingCitationPanel";
import PriorDocumentsPanel from "./PriorDocumentsPanel";
import NotesContextPanel from "./NotesContextPanel";
import DocumentNeuralGraph from "./DocumentNeuralGraph";
import type { PrecedentChoice } from "./PrecedentContextStep";
import type { DocumentTemplate } from "@/constants/documentTemplates";
import { kindFor } from "@/lib/legal/contextKinds";

interface Props {
  template: DocumentTemplate;
  fieldValues?: Record<string, string>;
  caseFileId?: string;
  clientId?: string;
  selected: PrecedentChoice[];
  onSelectedChange: (s: PrecedentChoice[]) => void;
}

const ContextHubPanel = ({ template, fieldValues, caseFileId, clientId, selected, onSelectedChange }: Props) => {
  const [tab, setTab] = useState<"emsal" | "hearing" | "prior" | "note">("emsal");

  const counts = selected.reduce<Record<string, number>>((acc, p) => {
    const k = kindFor(p.documentId);
    acc[k] = (acc[k] || 0) + 1;
    return acc;
  }, {});

  return (
    <Card className="overflow-hidden border-primary/30 bg-gradient-to-br from-primary/5 via-background to-transparent">
      <div className="px-4 pt-4 pb-3 border-b border-border/60 bg-background/40 flex items-start justify-between gap-3 flex-wrap">
        <div className="min-w-0">
          <h3 className="text-base md:text-lg font-bold tracking-tight flex items-center gap-2">
            <Network className="w-4 h-4 text-primary" />
            Katmanlı Bağlam Merkezi
          </h3>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            İçtihat, duruşma kaydı, önceki belge ve müvekkil notlarını seçin — tek bir nöral bağlamda yeni belgeye işlenir.
          </p>
        </div>
        <Badge variant="default" className="text-[10px] shrink-0">{selected.length} seçili kaynak</Badge>
      </div>

      <div className="grid lg:grid-cols-[1fr,340px] gap-3 p-3">
        <div className="min-w-0">
          <Tabs value={tab} onValueChange={(v) => setTab(v as any)}>
            <TabsList className="h-9 mb-2">
              <TabsTrigger value="emsal" className="text-xs gap-1"><Gavel className="w-3.5 h-3.5" />İçtihat {counts.emsal ? <span className="ml-0.5 text-primary">·{counts.emsal}</span> : null}</TabsTrigger>
              <TabsTrigger value="hearing" className="text-xs gap-1"><AudioLines className="w-3.5 h-3.5" />Duruşma {counts.hearing ? <span className="ml-0.5 text-primary">·{counts.hearing}</span> : null}</TabsTrigger>
              <TabsTrigger value="prior" className="text-xs gap-1"><FileStack className="w-3.5 h-3.5" />Önceki Belgeler {counts.prior ? <span className="ml-0.5 text-primary">·{counts.prior}</span> : null}</TabsTrigger>
              <TabsTrigger value="note" className="text-xs gap-1"><StickyNote className="w-3.5 h-3.5" />Notlar {counts.note ? <span className="ml-0.5 text-primary">·{counts.note}</span> : null}</TabsTrigger>
            </TabsList>

            <TabsContent value="emsal" className="m-0">
              <AutoPrecedentAssistant
                template={template}
                fieldValues={fieldValues}
                selected={selected}
                onSelectedChange={onSelectedChange}
              />
            </TabsContent>
            <TabsContent value="hearing" className="m-0">
              <HearingCitationPanel
                caseFileId={caseFileId}
                clientId={clientId}
                selected={selected}
                onSelectedChange={onSelectedChange}
              />
            </TabsContent>
            <TabsContent value="prior" className="m-0">
              <PriorDocumentsPanel
                caseFileId={caseFileId}
                clientId={clientId}
                specialization={template.specialization}
                subSpecialization={template.subSpecialization}
                selected={selected}
                onSelectedChange={onSelectedChange}
              />
            </TabsContent>
            <TabsContent value="note" className="m-0">
              <NotesContextPanel selected={selected} onSelectedChange={onSelectedChange} />
            </TabsContent>
          </Tabs>
        </div>

        <div className="hidden lg:block">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1.5 px-1">Nöral bağlam önizlemesi</p>
          <DocumentNeuralGraph
            selected={selected}
            documentTitle={template.title}
            height={300}
          />
        </div>
      </div>
    </Card>
  );
};

export default ContextHubPanel;
