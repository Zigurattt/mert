import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useTheme } from "next-themes";
import { 
  Settings as SettingsIcon,
  Bell,
  Shield,
  Palette,
  Globe,
  Monitor,
  Moon,
  Sun,
  Volume2,
  VolumeX,
  Eye,
  EyeOff,
  Smartphone,
  Mail,
  Calendar,
  Users,
  FileText,
  CreditCard,
  HelpCircle,
  Info
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { PageTour } from "@/components/PageTour";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";

interface SettingsData {
  theme: "light" | "dark" | "system";
  language: "tr" | "en";
  notifications: {
    email: boolean;
    sms: boolean;
    push: boolean;
    appointments: boolean;
    applications: boolean;
    payments: boolean;
  };
  privacy: {
    profileVisibility: "public" | "private" | "professional";
    showPhone: boolean;
    showEmail: boolean;
    showLocation: boolean;
  };
  calendar: {
    defaultView: "month" | "week" | "day";
    workingHours: {
      start: string;
      end: string;
    };
    timezone: string;
  };
  sound: {
    enabled: boolean;
    volume: number;
  };
}

const Settings = ({ embedded = false }: { embedded?: boolean }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { theme: currentTheme, setTheme } = useTheme();
  
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState<SettingsData>({
    theme: "system",
    language: "tr",
    notifications: {
      email: true,
      sms: false,
      push: true,
      appointments: true,
      applications: true,
      payments: true
    },
    privacy: {
      profileVisibility: "professional",
      showPhone: true,
      showEmail: false,
      showLocation: true
    },
    calendar: {
      defaultView: "month",
      workingHours: {
        start: "09:00",
        end: "18:00"
      },
      timezone: "Europe/Istanbul"
    },
    sound: {
      enabled: true,
      volume: 50
    }
  });

  useEffect(() => {
    if (!user) {
      navigate("/auth");
      return;
    }
    
    // Load settings from database or localStorage
    loadSettings();
  }, [user, navigate]);

  // Apply theme whenever it changes in settings
  useEffect(() => {
    if (settings.theme && currentTheme !== settings.theme) {
      setTheme(settings.theme);
    }
  }, [settings.theme, setTheme]);

  const loadSettings = async () => {
    try {
      if (user) {
        // Try to load from database first
        const { data: userSettings } = await supabase
          .from("user_settings")
          .select("*")
          .eq("user_id", user.id)
          .maybeSingle();

        if (userSettings) {
          const loadedSettings = {
            theme: userSettings.theme as "light" | "dark" | "system",
            language: userSettings.language as "tr" | "en",
            notifications: userSettings.notifications as any,
            privacy: userSettings.privacy as any,
            calendar: userSettings.calendar as any,
            sound: userSettings.sound as any
          };
          setSettings(loadedSettings);
          // Apply theme immediately
          if (loadedSettings.theme) {
            setTheme(loadedSettings.theme);
          }
        } else {
          // Create default settings in database
          await supabase
            .from("user_settings")
            .insert([{ user_id: user.id }]);
        }
      } else {
        // Load from localStorage for non-authenticated users
        const savedSettings = localStorage.getItem("app-settings");
        if (savedSettings) {
          const parsed = JSON.parse(savedSettings);
          setSettings(parsed);
          if (parsed.theme) {
            setTheme(parsed.theme);
          }
        }
      }
    } catch (error) {
      console.error("Error loading settings:", error);
      // Fallback to localStorage
      const savedSettings = localStorage.getItem("app-settings");
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        setSettings(parsed);
        if (parsed.theme) {
          setTheme(parsed.theme);
        }
      }
    }
  };

  const saveSettings = async () => {
    try {
      setLoading(true);
      
      if (user) {
        // Save to database
        const { error } = await supabase
          .from("user_settings")
          .upsert({
            user_id: user.id,
            theme: settings.theme,
            language: settings.language,
            notifications: settings.notifications,
            privacy: settings.privacy,
            calendar: settings.calendar,
            sound: settings.sound
          });

        if (error) throw error;
      } else {
        // Save to localStorage for non-authenticated users
        localStorage.setItem("app-settings", JSON.stringify(settings));
      }
      
      toast.success("Ayarlar kaydedildi");
    } catch (error) {
      console.error("Error saving settings:", error);
      toast.error("Ayarlar kaydedilirken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  const updateSetting = (section: keyof SettingsData, key: string, value: any) => {
    if (section === 'theme' && key === 'theme') {
      // Handle theme separately - apply immediately
      setSettings(prev => ({
        ...prev,
        [key]: value
      }));
      setTheme(value);
    } else if (section === 'language' && key === 'language') {
      // Handle language separately  
      setSettings(prev => ({
        ...prev,
        [key]: value
      }));
    } else {
      setSettings(prev => ({
        ...prev,
        [section]: {
          ...(prev[section] as any),
          [key]: value
        }
      }));
    }
  };

  const resetToDefaults = () => {
    const defaultSettings = {
      theme: "system" as const,
      language: "tr" as const,
      notifications: {
        email: true,
        sms: false,
        push: true,
        appointments: true,
        applications: true,
        payments: true
      },
      privacy: {
        profileVisibility: "professional" as const,
        showPhone: true,
        showEmail: false,
        showLocation: true
      },
      calendar: {
        defaultView: "month" as const,
        workingHours: {
          start: "09:00",
          end: "18:00"
        },
        timezone: "Europe/Istanbul"
      },
      sound: {
        enabled: true,
        volume: 50
      }
    };
    setSettings(defaultSettings);
    setTheme("system");
    toast.success("Ayarlar varsayılan değerlere sıfırlandı");
  };

  const content = (
    <div className={embedded ? "" : "min-h-screen"}>
      {!embedded && <PageTour pageKey="settings" />}
      {!embedded && <Header />}
      <div data-tour="settings-welcome" className={`container mx-auto px-4 ${embedded ? "py-2" : "py-8"}`}>
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2 flex items-center gap-2">
              <SettingsIcon className="w-8 h-8" />
              Ayarlar
            </h1>
            <p className="text-muted-foreground">
              Uygulama tercihlerinizi ve sistem ayarlarınızı yönetin
            </p>
          </div>

          <div className="space-y-6">
            {/* Appearance Settings */}
            <Card data-tour="settings-appearance">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="w-5 h-5" />
                  Görünüm
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base font-medium">Tema</Label>
                    <p className="text-sm text-muted-foreground">
                      Arayüz görünümünü seçin
                    </p>
                  </div>
                  <Select
                    value={settings.theme}
                    onValueChange={(value: "light" | "dark" | "system") => 
                      updateSetting("theme", "theme", value)
                    }
                  >
                    <SelectTrigger className="w-[140px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="light" className="flex items-center">
                        <Sun className="w-4 h-4 mr-2" />
                        Açık
                      </SelectItem>
                      <SelectItem value="dark">
                        <Moon className="w-4 h-4 mr-2" />
                        Koyu
                      </SelectItem>
                      <SelectItem value="system">
                        <Monitor className="w-4 h-4 mr-2" />
                        Sistem
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base font-medium">Dil</Label>
                    <p className="text-sm text-muted-foreground">
                      Uygulama dilini seçin
                    </p>
                  </div>
                  <Select
                    value={settings.language}
                    onValueChange={(value: "tr" | "en") => 
                      updateSetting("language", "language", value)
                    }
                  >
                    <SelectTrigger className="w-[140px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="tr">
                        <Globe className="w-4 h-4 mr-2" />
                        Türkçe
                      </SelectItem>
                      <SelectItem value="en">
                        <Globe className="w-4 h-4 mr-2" />
                        English
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Notification Settings */}
            <Card data-tour="settings-notifications">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="w-5 h-5" />
                  Bildirimler
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base font-medium">E-posta Bildirimleri</Label>
                    <p className="text-sm text-muted-foreground">
                      Önemli güncellemeler ve duyurular
                    </p>
                  </div>
                  <Switch
                    checked={settings.notifications.email}
                    onCheckedChange={(checked) => 
                      updateSetting("notifications", "email", checked)
                    }
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base font-medium">SMS Bildirimleri</Label>
                    <p className="text-sm text-muted-foreground">
                      Acil durumlar ve önemli hatırlatmalar
                    </p>
                  </div>
                  <Switch
                    checked={settings.notifications.sms}
                    onCheckedChange={(checked) => 
                      updateSetting("notifications", "sms", checked)
                    }
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base font-medium">Push Bildirimleri</Label>
                    <p className="text-sm text-muted-foreground">
                      Tarayıcı bildirimleri
                    </p>
                  </div>
                  <Switch
                    checked={settings.notifications.push}
                    onCheckedChange={(checked) => 
                      updateSetting("notifications", "push", checked)
                    }
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base font-medium">Randevu Bildirimleri</Label>
                    <p className="text-sm text-muted-foreground">
                      Yaklaşan randevular için hatırlatma
                    </p>
                  </div>
                  <Switch
                    checked={settings.notifications.appointments}
                    onCheckedChange={(checked) => 
                      updateSetting("notifications", "appointments", checked)
                    }
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base font-medium">Başvuru Bildirimleri</Label>
                    <p className="text-sm text-muted-foreground">
                      Yeni başvurular ve durum güncellemeleri
                    </p>
                  </div>
                  <Switch
                    checked={settings.notifications.applications}
                    onCheckedChange={(checked) => 
                      updateSetting("notifications", "applications", checked)
                    }
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base font-medium">Ödeme Bildirimleri</Label>
                    <p className="text-sm text-muted-foreground">
                      Ödeme işlemleri ve fatura bildirimleri
                    </p>
                  </div>
                  <Switch
                    checked={settings.notifications.payments}
                    onCheckedChange={(checked) => 
                      updateSetting("notifications", "payments", checked)
                    }
                  />
                </div>
              </CardContent>
            </Card>

            {/* Privacy Settings */}
            <Card data-tour="settings-privacy">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5" />
                  Gizlilik
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base font-medium">Profil Görünürlüğü</Label>
                    <p className="text-sm text-muted-foreground">
                      Profilinizin kim tarafından görülebileceğini belirleyin
                    </p>
                  </div>
                  <Select
                    value={settings.privacy.profileVisibility}
                    onValueChange={(value: "public" | "private" | "professional") => 
                      updateSetting("privacy", "profileVisibility", value)
                    }
                  >
                    <SelectTrigger className="w-[160px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="public">
                        <Users className="w-4 h-4 mr-2" />
                        Herkese Açık
                      </SelectItem>
                      <SelectItem value="professional">
                        <FileText className="w-4 h-4 mr-2" />
                        Profesyonel
                      </SelectItem>
                      <SelectItem value="private">
                        <Eye className="w-4 h-4 mr-2" />
                        Gizli
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base font-medium">Telefon Numarası Göster</Label>
                    <p className="text-sm text-muted-foreground">
                      Telefon numaranızı profilinizde göster
                    </p>
                  </div>
                  <Switch
                    checked={settings.privacy.showPhone}
                    onCheckedChange={(checked) => 
                      updateSetting("privacy", "showPhone", checked)
                    }
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base font-medium">E-posta Adresi Göster</Label>
                    <p className="text-sm text-muted-foreground">
                      E-posta adresinizi profilinizde göster
                    </p>
                  </div>
                  <Switch
                    checked={settings.privacy.showEmail}
                    onCheckedChange={(checked) => 
                      updateSetting("privacy", "showEmail", checked)
                    }
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base font-medium">Konum Göster</Label>
                    <p className="text-sm text-muted-foreground">
                      Bulunduğunuz şehri profilinizde göster
                    </p>
                  </div>
                  <Switch
                    checked={settings.privacy.showLocation}
                    onCheckedChange={(checked) => 
                      updateSetting("privacy", "showLocation", checked)
                    }
                  />
                </div>
              </CardContent>
            </Card>

            {/* Calendar Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Takvim
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base font-medium">Varsayılan Görünüm</Label>
                    <p className="text-sm text-muted-foreground">
                      Takvim açıldığında gösterilecek görünüm
                    </p>
                  </div>
                  <Select
                    value={settings.calendar.defaultView}
                    onValueChange={(value: "month" | "week" | "day") => 
                      updateSetting("calendar", "defaultView", value)
                    }
                  >
                    <SelectTrigger className="w-[140px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="month">Aylık</SelectItem>
                      <SelectItem value="week">Haftalık</SelectItem>
                      <SelectItem value="day">Günlük</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Separator />

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-base font-medium">Çalışma Saatleri Başlangıç</Label>
                    <Select
                      value={settings.calendar.workingHours.start}
                      onValueChange={(value) => 
                        updateSetting("calendar", "workingHours", {
                          ...settings.calendar.workingHours,
                          start: value
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.from({ length: 24 }, (_, i) => {
                          const hour = i.toString().padStart(2, '0');
                          return (
                            <SelectItem key={hour} value={`${hour}:00`}>
                              {hour}:00
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="text-base font-medium">Çalışma Saatleri Bitiş</Label>
                    <Select
                      value={settings.calendar.workingHours.end}
                      onValueChange={(value) => 
                        updateSetting("calendar", "workingHours", {
                          ...settings.calendar.workingHours,
                          end: value
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.from({ length: 24 }, (_, i) => {
                          const hour = i.toString().padStart(2, '0');
                          return (
                            <SelectItem key={hour} value={`${hour}:00`}>
                              {hour}:00
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Sound Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {settings.sound.enabled ? (
                    <Volume2 className="w-5 h-5" />
                  ) : (
                    <VolumeX className="w-5 h-5" />
                  )}
                  Ses
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base font-medium">Ses Efektleri</Label>
                    <p className="text-sm text-muted-foreground">
                      Bildirim ve etkileşim seslerini etkinleştir
                    </p>
                  </div>
                  <Switch
                    checked={settings.sound.enabled}
                    onCheckedChange={(checked) => 
                      updateSetting("sound", "enabled", checked)
                    }
                  />
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-between">
              <Button
                variant="outline"
                onClick={resetToDefaults}
                className="order-2 sm:order-1"
              >
                Varsayılan Ayarlara Sıfırla
              </Button>

              <Button
                onClick={saveSettings}
                disabled={loading}
                className="order-1 sm:order-2"
              >
                {loading ? "Kaydediliyor..." : "Ayarları Kaydet"}
              </Button>
            </div>

            {/* Info Card */}
            <Card className="border-primary/20 bg-primary/5">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Info className="w-5 h-5 text-primary mt-0.5" />
                  <div className="text-sm">
                    <p className="font-medium text-primary mb-1">Bilgi</p>
                    <p className="text-muted-foreground">
                      Ayarlarınız tarayıcınızda güvenli bir şekilde saklanır. 
                      Farklı cihazlarda aynı ayarlara erişmek için hesabınızla giriş yapmayı unutmayın.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      {!embedded && <Footer />}
    </div>
  );

  return embedded ? content : <MeshGradientBackground className="min-h-screen">{content}</MeshGradientBackground>;
};

export default Settings;