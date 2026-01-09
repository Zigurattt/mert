import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Info, HelpCircle, ChevronDown, ChevronUp, Calculator, FileQuestion, AlertCircle } from 'lucide-react';
import { 
  ClientQuestion, 
  getQuestionsForSpecialization, 
  AAUT_SPECIALIZATION_NOTES,
  GENERAL_QUESTIONS 
} from '@/constants/clientQuestions';
import { calculateNispiFee, LEGAL_DISCLAIMER } from '@/constants/feeRules';

interface ClientQuestionAnswer {
  questionId: string;
  value: string | number | boolean | string[];
}

interface ClientQuestionsFormProps {
  selectedSpecialization: string;
  answers: Record<string, ClientQuestionAnswer>;
  onAnswerChange: (questionId: string, value: string | number | boolean | string[]) => void;
  onCalculatedImpact?: (totalImpactPercent: number, nispiAmount: number) => void;
  showCompactMode?: boolean;
  className?: string;
}

const ClientQuestionsForm: React.FC<ClientQuestionsFormProps> = ({
  selectedSpecialization,
  answers,
  onAnswerChange,
  onCalculatedImpact,
  showCompactMode = false,
  className = ''
}) => {
  const [isExpanded, setIsExpanded] = React.useState(!showCompactMode);
  
  // Get questions for the selected specialization
  const questions = React.useMemo(() => {
    if (!selectedSpecialization || selectedSpecialization === 'all') {
      return GENERAL_QUESTIONS;
    }
    return getQuestionsForSpecialization(selectedSpecialization);
  }, [selectedSpecialization]);

  // Calculate total impact and nispi amount
  const { totalImpactPercent, nispiAmount, answeredCount } = React.useMemo(() => {
    let totalImpact = 0;
    let nispi = 0;
    let answered = 0;

    questions.forEach(q => {
      const answer = answers[q.id];
      if (!answer) return;

      answered++;

      if (q.affectedModifier === 'NISPI_HESAP' && typeof answer.value === 'number' && answer.value > 0) {
        nispi = calculateNispiFee(answer.value);
      } else if (q.questionType === 'BOOLEAN' && answer.value === true) {
        totalImpact += q.defaultImpactPercent;
      } else if (q.questionType === 'SELECT' && answer.value) {
        // For select questions, apply impact based on specific values
        if (q.id.includes('cekismeli') || q.id.includes('sirket') || q.id.includes('kurumsal')) {
          totalImpact += q.defaultImpactPercent;
        }
      } else if (q.questionType === 'NUMERIC' && typeof answer.value === 'number' && answer.value > 1) {
        // For numeric questions like party count
        if (q.id.includes('davali') || q.id.includes('mirasci') || q.id.includes('islem')) {
          totalImpact += (answer.value - 1) * q.defaultImpactPercent;
        }
      }
    });

    return { totalImpactPercent: totalImpact, nispiAmount: nispi, answeredCount: answered };
  }, [answers, questions]);

  // Notify parent of calculated impact
  React.useEffect(() => {
    onCalculatedImpact?.(totalImpactPercent, nispiAmount);
  }, [totalImpactPercent, nispiAmount, onCalculatedImpact]);

  // Get AAÜT note for the specialization
  const aautNote = selectedSpecialization && selectedSpecialization !== 'all' 
    ? AAUT_SPECIALIZATION_NOTES[selectedSpecialization] 
    : null;

  // Render individual question
  const renderQuestion = (question: ClientQuestion) => {
    const currentAnswer = answers[question.id];
    const currentValue = currentAnswer?.value;

    return (
      <div 
        key={question.id} 
        className="p-4 rounded-lg border bg-card hover:bg-accent/5 transition-colors"
      >
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <Label className="text-sm font-medium cursor-pointer">
                {question.question}
              </Label>
              <Tooltip>
                <TooltipTrigger>
                  <Info className="h-3.5 w-3.5 text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent className="max-w-sm">
                  <p className="text-xs">{question.helpText}</p>
                  <p className="text-xs text-primary mt-1 font-medium">{question.impactDescription}</p>
                </TooltipContent>
              </Tooltip>
            </div>
            {question.helpText && (
              <p className="text-xs text-muted-foreground">{question.helpText}</p>
            )}
          </div>
          {currentValue !== undefined && currentValue !== '' && currentValue !== false && (
            <Badge variant="secondary" className="text-xs shrink-0">
              {question.affectedModifier === 'NISPI_HESAP' 
                ? `${typeof currentValue === 'number' ? currentValue.toLocaleString('tr-TR') : currentValue} TL` 
                : question.defaultImpactPercent > 0 
                  ? `+%${question.defaultImpactPercent}` 
                  : 'Belirlendi'}
            </Badge>
          )}
        </div>

        {/* Question Input */}
        <div className="mt-2">
          {question.questionType === 'BOOLEAN' && (
            <div className="flex items-center gap-3">
              <Switch
                id={question.id}
                checked={currentValue === true}
                onCheckedChange={(checked) => onAnswerChange(question.id, checked)}
              />
              <Label htmlFor={question.id} className="text-sm cursor-pointer">
                {currentValue === true ? 'Evet' : 'Hayır'}
              </Label>
            </div>
          )}

          {question.questionType === 'NUMERIC' && (
            <div className="flex items-center gap-2 max-w-xs">
              <Input
                type="number"
                value={typeof currentValue === 'number' ? currentValue : ''}
                onChange={(e) => onAnswerChange(question.id, parseFloat(e.target.value) || 0)}
                placeholder={question.affectedModifier === 'NISPI_HESAP' ? 'Tutar girin (TL)' : 'Sayı girin'}
                min="0"
                className="w-full"
              />
              {question.affectedModifier === 'NISPI_HESAP' && (
                <span className="text-sm text-muted-foreground">TL</span>
              )}
            </div>
          )}

          {question.questionType === 'SELECT' && question.options && (
            <Select
              value={typeof currentValue === 'string' ? currentValue : ''}
              onValueChange={(value) => onAnswerChange(question.id, value)}
            >
              <SelectTrigger className="w-full max-w-sm">
                <SelectValue placeholder="Seçiniz..." />
              </SelectTrigger>
              <SelectContent>
                {question.options.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {question.questionType === 'MULTI_SELECT' && question.options && (
            <div className="space-y-2">
              {question.options.map((opt) => {
                const selectedValues = Array.isArray(currentValue) ? currentValue : [];
                const isChecked = selectedValues.includes(opt.value);
                
                return (
                  <div key={opt.value} className="flex items-center gap-2">
                    <Checkbox
                      id={`${question.id}-${opt.value}`}
                      checked={isChecked}
                      onCheckedChange={(checked) => {
                        const newValues = checked
                          ? [...selectedValues, opt.value]
                          : selectedValues.filter(v => v !== opt.value);
                        onAnswerChange(question.id, newValues);
                      }}
                    />
                    <label 
                      htmlFor={`${question.id}-${opt.value}`}
                      className="text-sm cursor-pointer"
                    >
                      {opt.label}
                    </label>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  };

  // Separate specialization-specific and general questions
  const specializationQuestions = questions.filter(q => !GENERAL_QUESTIONS.find(gq => gq.id === q.id));
  const generalQuestions = questions.filter(q => GENERAL_QUESTIONS.find(gq => gq.id === q.id));

  if (questions.length === 0) {
    return null;
  }

  const formContent = (
    <div className="space-y-4">
      {/* AAÜT Note */}
      {aautNote && (
        <div className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg">
          <div className="flex items-start gap-2">
            <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-amber-800 dark:text-amber-200">{aautNote}</p>
          </div>
        </div>
      )}

      {/* Specialization-specific Questions */}
      {specializationQuestions.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <FileQuestion className="h-4 w-4" />
            {selectedSpecialization} ile İlgili Sorular
          </h4>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {specializationQuestions.map(renderQuestion)}
          </div>
        </div>
      )}

      {/* General Questions */}
      {generalQuestions.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <HelpCircle className="h-4 w-4" />
            Genel Faktörler
          </h4>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {generalQuestions.map(renderQuestion)}
          </div>
        </div>
      )}

      {/* Summary */}
      {answeredCount > 0 && (
        <div className="p-4 bg-primary/10 border border-primary/30 rounded-lg">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2">
              <Calculator className="h-5 w-5 text-primary" />
              <span className="font-medium">Hesaplama Özeti</span>
            </div>
            <div className="flex items-center gap-4 text-sm">
              {nispiAmount > 0 && (
                <div className="flex items-center gap-1">
                  <span className="text-muted-foreground">Nispi AAÜT:</span>
                  <Badge variant="secondary">{nispiAmount.toLocaleString('tr-TR')} TL</Badge>
                </div>
              )}
              {totalImpactPercent > 0 && (
                <div className="flex items-center gap-1">
                  <span className="text-muted-foreground">Ek Faktörler:</span>
                  <Badge variant="secondary">+%{totalImpactPercent}</Badge>
                </div>
              )}
              <span className="text-muted-foreground">{answeredCount} soru yanıtlandı</span>
            </div>
          </div>
        </div>
      )}

      {/* Disclaimer */}
      <p className="text-xs text-muted-foreground">{LEGAL_DISCLAIMER}</p>
    </div>
  );

  if (showCompactMode) {
    return (
      <TooltipProvider>
        <Collapsible open={isExpanded} onOpenChange={setIsExpanded} className={className}>
          <CollapsibleTrigger asChild>
            <Button variant="outline" className="w-full justify-between">
              <span className="flex items-center gap-2">
                <FileQuestion className="h-4 w-4" />
                Dava Detayları ({answeredCount} soru yanıtlandı)
                {totalImpactPercent > 0 && (
                  <Badge variant="secondary" className="ml-2">+%{totalImpactPercent}</Badge>
                )}
              </span>
              {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="pt-4">
            {formContent}
          </CollapsibleContent>
        </Collapsible>
      </TooltipProvider>
    );
  }

  return (
    <TooltipProvider>
      <Card className={className}>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <FileQuestion className="h-5 w-5" />
            Dava Detaylarını Belirleyin
          </CardTitle>
          <CardDescription>
            Aşağıdaki soruları yanıtlayarak size en uygun fiyat hesaplaması yapılmasını sağlayın.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {formContent}
        </CardContent>
      </Card>
    </TooltipProvider>
  );
};

export default ClientQuestionsForm;
