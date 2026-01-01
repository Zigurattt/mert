import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Gauge } from '@/components/ui/gauge';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

interface LawyerProfileCompletionProps {
  lawyerData: {
    name?: string;
    bar_association?: string;
    bar_registry_number?: string;
    location?: string;
    university?: string;
    experience?: number;
    bio?: string;
    phone?: string;
    profile_image?: string;
    cv_file?: string;
  } | null;
  servicesCount: number;
}

interface ProfileField {
  key: string;
  label: string;
  weight: number;
  isComplete: boolean;
}

export const LawyerProfileCompletion: React.FC<LawyerProfileCompletionProps> = ({
  lawyerData,
  servicesCount
}) => {
  // Define profile fields with their completion status
  const profileFields: ProfileField[] = [
    { key: 'name', label: 'Ad Soyad', weight: 15, isComplete: !!lawyerData?.name },
    { key: 'bar_association', label: 'Baro', weight: 15, isComplete: !!lawyerData?.bar_association },
    { key: 'bar_registry_number', label: 'Sicil No', weight: 10, isComplete: !!lawyerData?.bar_registry_number },
    { key: 'location', label: 'Konum', weight: 10, isComplete: !!lawyerData?.location },
    { key: 'university', label: 'Üniversite', weight: 10, isComplete: !!lawyerData?.university },
    { key: 'experience', label: 'Deneyim', weight: 10, isComplete: !!lawyerData?.experience },
    { key: 'bio', label: 'Biyografi', weight: 5, isComplete: !!lawyerData?.bio },
    { key: 'phone', label: 'Telefon', weight: 5, isComplete: !!lawyerData?.phone },
    { key: 'profile_image', label: 'Profil Fotoğrafı', weight: 5, isComplete: !!lawyerData?.profile_image },
    { key: 'cv_file', label: 'CV Dosyası', weight: 5, isComplete: !!lawyerData?.cv_file },
    { key: 'services', label: 'Hizmetler', weight: 10, isComplete: servicesCount > 0 },
  ];

  // Calculate completion percentage
  const completedWeight = profileFields
    .filter(field => field.isComplete)
    .reduce((sum, field) => sum + field.weight, 0);

  const completionPercentage = Math.round(completedWeight);

  // Missing fields
  const missingFields = profileFields.filter(field => !field.isComplete);

  // Color scale: red (0-33), orange (34-67), green (68-100)
  const gaugeColors = {
    "0": "#e2162a",    // Red
    "34": "#ffae00",   // Orange
    "68": "#00ac3a"    // Green
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Profil Tamamlama</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-6">
          {/* Gauge with percentage */}
          <div className="flex-shrink-0">
            <Gauge 
              value={completionPercentage} 
              size="large" 
              showValue 
              colors={gaugeColors}
            />
          </div>

          {/* Missing fields info */}
          <div className="flex-1 min-w-0">
            {completionPercentage === 100 ? (
              <div className="flex items-center gap-2 text-green-500">
                <CheckCircle2 className="w-5 h-5" />
                <span className="font-medium">Profiliniz tamamlandı!</span>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <AlertCircle className="w-4 h-4" />
                  <span className="text-sm">
                    Eksik alanlar ({missingFields.length})
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {missingFields.slice(0, 5).map((field) => (
                    <span
                      key={field.key}
                      className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-destructive/10 text-destructive border border-destructive/20"
                    >
                      {field.label}
                    </span>
                  ))}
                  {missingFields.length > 5 && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-muted text-muted-foreground">
                      +{missingFields.length - 5} daha
                    </span>
                  )}
                </div>
                <button 
                  onClick={() => {
                    // Navigate to lawyer dashboard profile tab
                    const event = new CustomEvent('switchTab', { detail: 'profile' });
                    window.dispatchEvent(event);
                  }}
                  className="inline-block text-sm text-primary hover:underline mt-1 cursor-pointer"
                >
                  Profili tamamla →
                </button>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
