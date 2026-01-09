import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Info, ChevronDown, ChevronUp, Settings2, Calculator, AlertCircle } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { 
  ClientQuestion, 
  SPECIALIZATION_QUESTIONS, 
  GENERAL_QUESTIONS,
  AAUT_SPECIALIZATION_NOTES 
} from '@/constants/clientQuestions';
import { MODIFIER_PERCENTAGE_OPTIONS, LEGAL_DISCLAIMER } from '@/constants/feeRules';

interface FactorPercentageSettings {
  questionId: string;
  isEnabled: boolean;
  percentage: number;
}

interface LawyerFactorSettingsProps {
  specialization: string;
  factorSettings: Record<string, FactorPercentageSettings>;
  onSettingsChange: (settings: Record<string, FactorPercentageSettings>) => void;
  className?: string;
}

const LawyerFactorSettings: React.FC<LawyerFactorSettingsProps> = ({
  specialization,
  factorSettings,
  onSettingsChange,
  className = ''
}) => {
  const [isExpanded, setIsExpanded] = React.useState(true);
  
  // Get all questions for this specialization
  const specializationQuestions = SPECIALIZATION_QUESTIONS[specialization] || [];
  const allQuestions = [...specializationQuestions, ...GENERAL_QUESTIONS];
  
  // Get AAÜT note
  const aautNote = AAUT_SPECIALIZATION_NOTES[specialization];

  // Toggle factor enabled state
  const handleToggleFactor = (questionId: string, isEnabled: boolean) => {
    const currentSetting = factorSettings[questionId] || {
      questionId,
      isEnabled: false,
      percentage: allQuestions.find(q => q.id === questionId)?.defaultImpactPercent || 15
    };
    
    onSettingsChange({
      ...factorSettings,
      [questionId]: { ...currentSetting, isEnabled }
    });
  };

  // Change percentage for a factor
  const handlePercentageChange = (questionId: string, percentage: number) => {
    const currentSetting = factorSettings[questionId] || {
      questionId,
      isEnabled: true,
      percentage
    };
    
    onSettingsChange({
      ...factorSettings,
      [questionId]: { ...currentSetting, percentage, isEnabled: true }
    });
  };

  // Apply same percentage to all factors
  const handleApplyToAll = (percentage: number) => {
    const newSettings: Record<string, FactorPercentageSettings> = {};
    
    allQuestions.forEach(q => {
      if (q.affectedModifier !== 'NISPI_HESAP') { // Don't apply to nispi questions
        newSettings[q.id] = {
          questionId: q.id,
          isEnabled: true,
          percentage
        };
      }
    });
    
    onSettingsChange({ ...factorSettings, ...newSettings });
  };

  // Render question setting row
  const renderQuestionSetting = (question: ClientQuestion) => {
    const setting = factorSettings[question.id];
    const isEnabled = setting?.isEnabled ?? false;
    const percentage = setting?.percentage ?? question.defaultImpactPercent;
    
    // Skip nispi calculation questions (they're automatic)
    if (question.affectedModifier === 'NISPI_HESAP') {
      return (
        <div 
          key={question.id}
          className="flex items-center justify-between p-3 rounded-lg border bg-muted/30 opacity-60"
        >
          <div className="flex items-center gap-2 flex-1">
            <Badge variant="outline" className="text-xs">Otomatik</Badge>
            <span className="text-sm text-muted-foreground line-clamp-1">{question.question}</span>
          </div>
          <Tooltip>
            <TooltipTrigger>
              <Info className="h-4 w-4 text-muted-foreground" />
            </TooltipTrigger>
            <TooltipContent className="max-w-xs">
              <p className="text-xs">{question.impactDescription}</p>
            </TooltipContent>
          </Tooltip>
        </div>
      );
    }

    return (
      <div 
        key={question.id}
        className={`flex items-center justify-between gap-3 p-3 rounded-lg border transition-colors ${
          isEnabled ? 'bg-primary/5 border-primary/20' : 'bg-card hover:bg-muted/50'
        }`}
      >
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <Switch
            id={`enable-${question.id}`}
            checked={isEnabled}
            onCheckedChange={(checked) => handleToggleFactor(question.id, checked)}
          />
          <div className="flex-1 min-w-0">
            <label 
              htmlFor={`enable-${question.id}`}
              className={`text-sm cursor-pointer block truncate ${!isEnabled && 'text-muted-foreground'}`}
            >
              {question.question}
            </label>
            <p className="text-xs text-muted-foreground truncate">{question.helpText}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2 shrink-0">
          <Select
            value={percentage.toString()}
            onValueChange={(value) => handlePercentageChange(question.id, parseInt(value))}
            disabled={!isEnabled}
          >
            <SelectTrigger className="w-24 h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MODIFIER_PERCENTAGE_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value.toString()} className="text-xs">
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Tooltip>
            <TooltipTrigger>
              <Info className="h-4 w-4 text-muted-foreground" />
            </TooltipTrigger>
            <TooltipContent className="max-w-xs">
              <p className="text-xs font-medium mb-1">{question.impactDescription}</p>
              <p className="text-xs text-muted-foreground">Varsayılan: %{question.defaultImpactPercent}</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </div>
    );
  };

  // Count enabled factors
  const enabledCount = Object.values(factorSettings).filter(s => s.isEnabled).length;
  const totalFactors = allQuestions.filter(q => q.affectedModifier !== 'NISPI_HESAP').length;

  return (
    <TooltipProvider>
      <Card className={className}>
        <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
          <CardHeader className="pb-3">
            <CollapsibleTrigger asChild>
              <div className="flex items-center justify-between cursor-pointer hover:opacity-80 transition-opacity">
                <div className="flex items-center gap-3">
                  <Settings2 className="h-5 w-5 text-primary" />
                  <div>
                    <CardTitle className="text-base">Fiyat Faktörleri Ayarları</CardTitle>
                    <CardDescription className="text-xs mt-0.5">
                      Müvekkillerin yanıtlarına göre uygulanacak yüzde oranlarını belirleyin
                    </CardDescription>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="text-xs">
                    {enabledCount}/{totalFactors} aktif
                  </Badge>
                  {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </div>
              </div>
            </CollapsibleTrigger>
          </CardHeader>
          
          <CollapsibleContent>
            <CardContent className="space-y-4">
              {/* AAÜT Note */}
              {aautNote && (
                <div className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-amber-800 dark:text-amber-200">{aautNote}</p>
                  </div>
                </div>
              )}

              {/* Quick Actions */}
              <div className="flex items-center justify-between flex-wrap gap-2 p-3 bg-muted/50 rounded-lg">
                <Label className="text-sm">Toplu Yüzde Uygula:</Label>
                <div className="flex items-center gap-2 flex-wrap">
                  {[10, 15, 20, 25].map(pct => (
                    <Button 
                      key={pct}
                      variant="outline" 
                      size="sm"
                      onClick={() => handleApplyToAll(pct)}
                      className="h-7 text-xs"
                    >
                      %{pct}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Specialization Questions */}
              {specializationQuestions.length > 0 && (
                <div className="space-y-2">
                  <Label className="text-sm text-muted-foreground flex items-center gap-2">
                    <Calculator className="h-4 w-4" />
                    {specialization} Soruları
                  </Label>
                  <div className="space-y-2">
                    {specializationQuestions.map(renderQuestionSetting)}
                  </div>
                </div>
              )}

              {/* General Questions */}
              <div className="space-y-2">
                <Label className="text-sm text-muted-foreground flex items-center gap-2">
                  <Settings2 className="h-4 w-4" />
                  Genel Faktörler
                </Label>
                <div className="space-y-2">
                  {GENERAL_QUESTIONS.map(renderQuestionSetting)}
                </div>
              </div>

              {/* Summary */}
              {enabledCount > 0 && (
                <div className="p-3 bg-primary/10 border border-primary/30 rounded-lg">
                  <div className="flex items-center gap-2 text-sm">
                    <Calculator className="h-4 w-4 text-primary" />
                    <span className="font-medium">
                      {enabledCount} faktör aktif - Müvekkil "Evet" yanıtlarsa fiyata yansıyacak
                    </span>
                  </div>
                </div>
              )}

              {/* Disclaimer */}
              <p className="text-xs text-muted-foreground">{LEGAL_DISCLAIMER}</p>
            </CardContent>
          </CollapsibleContent>
        </Collapsible>
      </Card>
    </TooltipProvider>
  );
};

export default LawyerFactorSettings;
