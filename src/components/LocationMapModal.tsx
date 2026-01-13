import { useState, useEffect, useCallback, lazy, Suspense } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin, Navigation, Car, Loader2, AlertCircle, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import "leaflet/dist/leaflet.css";

// Lazy load the map component
const LazyMap = lazy(() => import("./LazyLeafletMap"));

interface LocationMapModalProps {
  isOpen: boolean;
  onClose: () => void;
  lawyerName: string;
  officeLat: number;
  officeLng: number;
  addressText: string;
}

interface RouteInfo {
  duration: number; // in minutes
  distance: number; // in km
}

export const LocationMapModal = ({
  isOpen,
  onClose,
  lawyerName,
  officeLat,
  officeLng,
  addressText,
}: LocationMapModalProps) => {
  const { toast } = useToast();
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [isLoadingRoute, setIsLoadingRoute] = useState(false);
  const [routeInfo, setRouteInfo] = useState<RouteInfo | null>(null);
  const [routeCoordinates, setRouteCoordinates] = useState<[number, number][] | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setUserLocation(null);
      setRouteInfo(null);
      setRouteCoordinates(null);
      setLocationError(null);
    }
  }, [isOpen]);

  // Handle ESC key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isOpen, onClose]);

  const handleGetUserLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationError("Tarayıcınız konum özelliğini desteklemiyor.");
      toast({
        title: "Konum Desteği Yok",
        description: "Tarayıcınız konum özelliğini desteklemiyor.",
        variant: "destructive",
      });
      return;
    }

    setIsLoadingLocation(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setUserLocation([latitude, longitude]);
        setIsLoadingLocation(false);
        toast({
          title: "Konum Alındı",
          description: "Konumunuz haritada gösteriliyor.",
        });
      },
      (error) => {
        setIsLoadingLocation(false);
        let errorMessage = "Konum alınamadı.";
        
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = "Konum izni verilmedi. Tarayıcı ayarlarından izin verebilirsiniz.";
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = "Konum bilgisi mevcut değil.";
            break;
          case error.TIMEOUT:
            errorMessage = "Konum alma işlemi zaman aşımına uğradı.";
            break;
        }
        
        setLocationError(errorMessage);
        toast({
          title: "Konum Hatası",
          description: errorMessage,
          variant: "destructive",
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  }, [toast]);

  const handleCalculateRoute = useCallback(async () => {
    if (!userLocation) return;

    setIsLoadingRoute(true);
    setRouteInfo(null);
    setRouteCoordinates(null);

    try {
      // OSRM public endpoint (can be configured via ENV for self-hosted)
      const osrmBaseUrl = "https://router.project-osrm.org";
      const url = `${osrmBaseUrl}/route/v1/driving/${userLocation[1]},${userLocation[0]};${officeLng},${officeLat}?overview=full&geometries=geojson`;

      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error("Rota hesaplanamadı");
      }

      const data = await response.json();

      if (data.code !== "Ok" || !data.routes?.length) {
        throw new Error("Rota bulunamadı");
      }

      const route = data.routes[0];
      const durationMinutes = Math.round(route.duration / 60);
      const distanceKm = Math.round(route.distance / 100) / 10; // Round to 1 decimal

      setRouteInfo({
        duration: durationMinutes,
        distance: distanceKm,
      });

      // Convert GeoJSON coordinates to Leaflet format [lat, lng]
      const coordinates = route.geometry.coordinates.map(
        (coord: [number, number]) => [coord[1], coord[0]] as [number, number]
      );
      setRouteCoordinates(coordinates);

    } catch (error) {
      console.error("Route calculation error:", error);
      toast({
        title: "Rota Hatası",
        description: "Rota hesaplanırken bir hata oluştu. Lütfen tekrar deneyin.",
        variant: "destructive",
      });
    } finally {
      setIsLoadingRoute(false);
    }
  }, [userLocation, officeLat, officeLng, toast]);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl w-[95vw] h-[85vh] max-h-[800px] p-0 gap-0 overflow-hidden">
        {/* Header */}
        <DialogHeader className="p-4 pb-3 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <MapPin className="w-5 h-5 text-primary" />
              </div>
              <div>
                <DialogTitle className="text-lg font-semibold">
                  {lawyerName}
                </DialogTitle>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Ofis Konumu
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="h-8 w-8 rounded-full"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        {/* Map Container */}
        <div className="relative flex-1 min-h-0">
          <Suspense
            fallback={
              <div className="absolute inset-0 flex items-center justify-center bg-muted/50">
                <div className="flex flex-col items-center gap-3">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  <p className="text-sm text-muted-foreground">Harita yükleniyor...</p>
                </div>
              </div>
            }
          >
            <LazyMap
              officeLat={officeLat}
              officeLng={officeLng}
              lawyerName={lawyerName}
              addressText={addressText}
              userLocation={userLocation}
              routeCoordinates={routeCoordinates}
            />
          </Suspense>

          {/* Controls Overlay */}
          <div className="absolute bottom-4 left-4 right-4 z-[1000]">
            <div className="bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 rounded-xl border shadow-lg p-4">
              {/* Address Display */}
              <div className="flex items-start gap-2 mb-4 pb-4 border-b">
                <MapPin className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                <p className="text-sm text-foreground leading-relaxed">{addressText}</p>
              </div>

              {/* Location Error */}
              {locationError && (
                <div className="flex items-center gap-2 p-3 mb-4 rounded-lg bg-destructive/10 text-destructive text-sm">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{locationError}</span>
                </div>
              )}

              {/* Route Info */}
              {routeInfo && (
                <div className="flex items-center gap-4 mb-4 p-3 rounded-lg bg-primary/10">
                  <Car className="w-5 h-5 text-primary" />
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      Tahmini sürüş: <span className="text-primary">{routeInfo.duration} dk</span>
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Mesafe: {routeInfo.distance} km
                    </p>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-2">
                <Button
                  onClick={handleGetUserLocation}
                  disabled={isLoadingLocation}
                  variant={userLocation ? "outline" : "default"}
                  className="flex-1"
                >
                  {isLoadingLocation ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Konum Alınıyor...
                    </>
                  ) : userLocation ? (
                    <>
                      <Navigation className="w-4 h-4 mr-2" />
                      Konumum Alındı
                    </>
                  ) : (
                    <>
                      <Navigation className="w-4 h-4 mr-2" />
                      Konumumu Göster
                    </>
                  )}
                </Button>

                <Button
                  onClick={handleCalculateRoute}
                  disabled={!userLocation || isLoadingRoute}
                  variant="secondary"
                  className="flex-1"
                  title={!userLocation ? "Önce Konumumu Göster" : ""}
                >
                  {isLoadingRoute ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Hesaplanıyor...
                    </>
                  ) : (
                    <>
                      <Car className="w-4 h-4 mr-2" />
                      Araçla Ne Kadar Sürer?
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default LocationMapModal;
