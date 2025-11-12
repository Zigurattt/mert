import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Download, FileText, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface CaseReportExportProps {
  caseId: string;
  caseTitle: string;
}

export const CaseReportExport = ({ caseId, caseTitle }: CaseReportExportProps) => {
  const [exporting, setExporting] = useState(false);

  const exportAsJSON = async () => {
    try {
      setExporting(true);
      
      // Fetch case data
      const { data: caseData, error: caseError } = await supabase
        .from('case_listings')
        .select(`
          *,
          clients (*),
          lawyers (*),
          case_timeline (*),
          case_applications (*)
        `)
        .eq('id', caseId)
        .single();

      if (caseError) throw caseError;

      // Create JSON blob
      const jsonString = JSON.stringify(caseData, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      
      // Download
      const a = document.createElement('a');
      a.href = url;
      a.download = `dava-raporu-${caseTitle.replace(/\s+/g, '-')}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast.success('Dava raporu JSON olarak indirildi');
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Rapor oluşturulurken hata oluştu');
    } finally {
      setExporting(false);
    }
  };

  const exportAsCSV = async () => {
    try {
      setExporting(true);
      
      // Fetch case timeline
      const { data: timeline, error } = await supabase
        .from('case_timeline')
        .select('*')
        .eq('case_listing_id', caseId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      // Create CSV
      const headers = ['Tarih', 'Olay Türü', 'Başlık', 'Açıklama'];
      const rows = timeline?.map(event => [
        new Date(event.created_at || '').toLocaleString('tr-TR'),
        event.event_type,
        event.title,
        event.description || ''
      ]) || [];

      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
      ].join('\n');

      // Download CSV
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `dava-zaman-cizelgesi-${caseTitle.replace(/\s+/g, '-')}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast.success('Dava raporu CSV olarak indirildi');
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Rapor oluşturulurken hata oluştu');
    } finally {
      setExporting(false);
    }
  };

  const exportAsText = async () => {
    try {
      setExporting(true);
      
      // Fetch all data
      const { data: caseData, error: caseError } = await supabase
        .from('case_listings')
        .select(`
          *,
          clients (*),
          lawyers (*),
          case_timeline (*)
        `)
        .eq('id', caseId)
        .single();

      if (caseError) throw caseError;

      // Create text report
      let textContent = `DAVA RAPORU\n`;
      textContent += `=============\n\n`;
      textContent += `Başlık: ${caseData.title}\n`;
      textContent += `Uzmanlık Alanı: ${caseData.specialization}\n`;
      textContent += `Durum: ${caseData.status}\n`;
      textContent += `Bütçe: ₺${caseData.budget}\n`;
      textContent += `Oluşturulma Tarihi: ${new Date(caseData.created_at).toLocaleString('tr-TR')}\n`;
      textContent += `\nAçıklama:\n${caseData.description}\n\n`;
      
      if (caseData.case_timeline && caseData.case_timeline.length > 0) {
        textContent += `ZAMAN ÇİZELGESİ\n`;
        textContent += `================\n\n`;
        caseData.case_timeline.forEach((event: any) => {
          textContent += `[${new Date(event.created_at).toLocaleString('tr-TR')}] ${event.title}\n`;
          if (event.description) {
            textContent += `  ${event.description}\n`;
          }
          textContent += `\n`;
        });
      }

      // Download text file
      const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `dava-raporu-${caseTitle.replace(/\s+/g, '-')}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast.success('Dava raporu metin dosyası olarak indirildi');
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Rapor oluşturulurken hata oluştu');
    } finally {
      setExporting(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" disabled={exporting}>
          {exporting ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Hazırlanıyor...
            </>
          ) : (
            <>
              <Download className="w-4 h-4 mr-2" />
              Rapor İndir
            </>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={exportAsJSON}>
          <FileText className="w-4 h-4 mr-2" />
          JSON Formatında
        </DropdownMenuItem>
        <DropdownMenuItem onClick={exportAsCSV}>
          <FileText className="w-4 h-4 mr-2" />
          CSV Formatında
        </DropdownMenuItem>
        <DropdownMenuItem onClick={exportAsText}>
          <FileText className="w-4 h-4 mr-2" />
          Metin Dosyası
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
