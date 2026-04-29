import { useState, useEffect, useCallback, lazy, Suspense } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MapPin, Navigation, Car, Loader2, AlertCircle, Footprints, Bike, Bus, ArrowRight, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import "leaflet/dist/leaflet.css";

// Map app icons
import appleMapsIcon from "@/assets/apple-maps-icon.png";
import yandexMapsIcon from "@/assets/yandex-maps-icon.png";

// Lazy load the map component
const LazyMap = lazy(() => import("./LazyLeafletMap"));

// Import route colors
import { ROUTE_COLORS } from "./LazyLeafletMap";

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
  summary?: string;
  walkingDistance?: number;
}

interface RouteSegment {
  type: string;
  typeName: string;
  from: string;
  to: string;
  duration: number;
  distance: number;
  coordinates: [number, number][];
}

interface TransitRouteResponse {
  success: boolean;
  duration: number;
  distance: number;
  segments: RouteSegment[];
  walkingDistance: number;
  summary: string;
}

type TransportMode = "driving" | "walking" | "cycling" | "transit";

// Average speeds for different transport modes (km/h)
const TRANSPORT_SPEEDS: Record<TransportMode, number> = {
  driving: 35,   // Urban driving average
  walking: 5,    // Average walking speed
  cycling: 15,   // Average cycling speed
  transit: 20,   // Average transit speed (handled by edge function)
};

const transportModeConfig: Record<TransportMode, { label: string; icon: React.ElementType; googleMode: string }> = {
  driving: { label: "Araç ile", icon: Car, googleMode: "driving" },
  walking: { label: "Yürüyerek", icon: Footprints, googleMode: "walking" },
  cycling: { label: "Bisiklet ile", icon: Bike, googleMode: "bicycling" },
  transit: { label: "Toplu Taşıma (İstanbul)", icon: Bus, googleMode: "transit" },
};

// Segment type colors for transit
const SEGMENT_COLORS: Record<string, string> = {
  walking: "#22C55E",
  metro: "#FF0000",
  marmaray: "#0066CC",
  metrobus: "#FF6600",
  tram: "#009933",
  bus: "#666666",
  ferry: "#003366",
};

// Helper to format duration in hours and minutes
const formatDuration = (minutes: number): string => {
  if (minutes < 60) {
    return `${minutes} dk`;
  }
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (mins === 0) {
    return `${hours} saat`;
  }
  return `${hours} saat ${mins} dk`;
};

// Haversine distance calculation
const calculateHaversineDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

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
  const [locationAccuracy, setLocationAccuracy] = useState<number | null>(null);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [isLoadingRoute, setIsLoadingRoute] = useState(false);
  const [routeInfo, setRouteInfo] = useState<RouteInfo | null>(null);
  const [routeCoordinates, setRouteCoordinates] = useState<[number, number][] | null>(null);
  const [routeSegments, setRouteSegments] = useState<Array<{ coordinates: [number, number][]; color: string; dashed?: boolean }> | null>(null);
  const [transitSegments, setTransitSegments] = useState<RouteSegment[] | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [transportMode, setTransportMode] = useState<TransportMode>("driving");

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setUserLocation(null);
      setLocationAccuracy(null);
      setRouteInfo(null);
      setRouteCoordinates(null);
      setRouteSegments(null);
      setTransitSegments(null);
      setLocationError(null);
      setTransportMode("driving");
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
    setLocationAccuracy(null);

    // Use watchPosition for more accurate location with multiple readings
    let bestAccuracy = Infinity;
    let bestPosition: GeolocationPosition | null = null;
    let attempts = 0;
    const maxAttempts = 5;
    const timeout = setTimeout(() => {
      // After timeout, use the best position we got
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
      }
      if (bestPosition) {
        const { latitude, longitude, accuracy } = bestPosition.coords;
        setUserLocation([latitude, longitude]);
        setLocationAccuracy(accuracy);
        setIsLoadingLocation(false);
        toast({
          title: "Konum Alındı",
          description: `Konumunuz alındı. Doğruluk: ±${Math.round(accuracy)}m`,
        });
      } else {
        setIsLoadingLocation(false);
        setLocationError("Konum alınamadı. Lütfen tekrar deneyin.");
      }
    }, 15000); // 15 second overall timeout

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        attempts++;
        const { latitude, longitude, accuracy } = position.coords;
        
        console.log(`Konum alındı (deneme ${attempts}): accuracy=${accuracy}m, lat=${latitude}, lng=${longitude}`);
        
        // Keep the best (most accurate) position
        if (accuracy < bestAccuracy) {
          bestAccuracy = accuracy;
          bestPosition = position;
        }
        
        // If we get a very accurate reading (< 20m) or enough attempts, stop
        if (accuracy < 20 || attempts >= maxAttempts) {
          navigator.geolocation.clearWatch(watchId);
          clearTimeout(timeout);
          
          // Use the best position we found
          if (bestPosition) {
            setUserLocation([bestPosition.coords.latitude, bestPosition.coords.longitude]);
            setLocationAccuracy(bestPosition.coords.accuracy);
          }
          
          setIsLoadingLocation(false);
          toast({
            title: "Konum Alındı",
            description: `Konumunuz alındı. Doğruluk: ±${Math.round(bestPosition?.coords.accuracy || accuracy)}m`,
          });
        }
      },
      (error) => {
        navigator.geolocation.clearWatch(watchId);
        clearTimeout(timeout);
        setIsLoadingLocation(false);
        
        let errorMessage = "Konum alınamadı.";
        
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = "Konum izni verilmedi. Tarayıcı ayarlarından izin verebilirsiniz.";
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = "Konum bilgisi mevcut değil. GPS'inizi kontrol edin.";
            break;
          case error.TIMEOUT:
            errorMessage = "Konum alma işlemi zaman aşımına uğradı. Tekrar deneyin.";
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

  // Open in Google Maps
  // https://www.google.com/maps/dir/?api=1&origin=LAT,LNG&destination=LAT,LNG&travelmode=MODE
  // MODE: driving, walking, bicycling, transit
  const openInGoogleMaps = useCallback(() => {
    if (!userLocation) return;
    
    const googleModeMap: Record<TransportMode, string> = {
      driving: "driving",
      walking: "walking",
      cycling: "bicycling",
      transit: "transit",
    };
    
    const url = `https://www.google.com/maps/dir/?api=1&origin=${userLocation[0]},${userLocation[1]}&destination=${officeLat},${officeLng}&travelmode=${googleModeMap[transportMode]}`;
    window.open(url, "_blank");
  }, [userLocation, officeLat, officeLng, transportMode]);

  // Open in Apple Maps
  // https://maps.apple.com/?saddr=LAT,LNG&daddr=LAT,LNG&dirflg=FLAG
  // FLAG: d (driving), w (walking), b (bicycling), r (transit)
  const openInAppleMaps = useCallback(() => {
    if (!userLocation) return;
    
    const appleModeMap: Record<TransportMode, string> = {
      driving: "d",
      walking: "w",
      cycling: "b",
      transit: "r",
    };
    
    const url = `https://maps.apple.com/?saddr=${userLocation[0]},${userLocation[1]}&daddr=${officeLat},${officeLng}&dirflg=${appleModeMap[transportMode]}`;
    window.open(url, "_blank");
  }, [userLocation, officeLat, officeLng, transportMode]);

  // Open in Yandex Maps
  // https://yandex.com/maps/?rtext=LAT1,LNG1~LAT2,LNG2&rtt=MODE
  // MODE: auto (driving), pedestrian (walking), bicycle, mt (transit)
  const openInYandexMaps = useCallback(() => {
    if (!userLocation) return;
    
    const yandexModeMap: Record<TransportMode, string> = {
      driving: "auto",
      walking: "pd",
      cycling: "bc",
      transit: "mt",
    };
    
    const url = `https://yandex.com/maps/?rtext=${userLocation[0]},${userLocation[1]}~${officeLat},${officeLng}&rtt=${yandexModeMap[transportMode]}`;
    window.open(url, "_blank");
  }, [userLocation, officeLat, officeLng, transportMode]);

  const handleCalculateRoute = useCallback(async () => {
    if (!userLocation) return;

    setIsLoadingRoute(true);
    setRouteInfo(null);
    setRouteCoordinates(null);
    setRouteSegments(null);
    setTransitSegments(null);

    try {
      // For transit, use our edge function
      if (transportMode === "transit") {
        const { data, error } = await supabase.functions.invoke<TransitRouteResponse>("transit-route", {
          body: {
            origin_lat: userLocation[0],
            origin_lon: userLocation[1],
            dest_lat: officeLat,
            dest_lon: officeLng,
          },
        });

        if (error) {
          throw new Error("Transit route calculation failed");
        }

        if (data && data.success) {
          setRouteInfo({
            duration: data.duration,
            distance: data.distance,
            summary: data.summary,
            walkingDistance: data.walkingDistance,
          });

          setTransitSegments(data.segments);

          const mapSegments = data.segments.map((seg) => ({
            coordinates: seg.coordinates,
            color: SEGMENT_COLORS[seg.type] || ROUTE_COLORS.transit,
            dashed: seg.type === "walking",
          }));

          setRouteSegments(mapSegments);
        }

        setIsLoadingRoute(false);
        return;
      }

      // For driving, use OSRM for accurate road distance
      if (transportMode === "driving") {
        const osrmBaseUrl = "https://router.project-osrm.org";
        const url = `${osrmBaseUrl}/route/v1/driving/${userLocation[1]},${userLocation[0]};${officeLng},${officeLat}?overview=full&geometries=geojson`;

        const response = await fetch(url);
        
        if (response.ok) {
          const data = await response.json();

          if (data.code === "Ok" && data.routes?.length) {
            const route = data.routes[0];
            const durationMinutes = Math.round(route.duration / 60);
            const distanceKm = Math.round(route.distance / 100) / 10;

            setRouteInfo({
              duration: durationMinutes,
              distance: distanceKm,
            });

            const coordinates = route.geometry.coordinates.map(
              (coord: [number, number]) => [coord[1], coord[0]] as [number, number]
            );
            setRouteCoordinates(coordinates);
            setIsLoadingRoute(false);
            return;
          }
        }
      }

      // For walking and cycling (or if driving OSRM fails), calculate based on straight-line distance
      const straightLineDistance = calculateHaversineDistance(
        userLocation[0],
        userLocation[1],
        officeLat,
        officeLng
      );

      // Apply detour factors based on mode
      const detourFactors: Record<TransportMode, number> = {
        driving: 1.4,   // Roads are ~40% longer than straight line
        walking: 1.3,   // Walking paths are ~30% longer
        cycling: 1.35,  // Bike routes are ~35% longer
        transit: 1.5,   // Transit is handled separately
      };

      const actualDistance = straightLineDistance * detourFactors[transportMode];
      const speed = TRANSPORT_SPEEDS[transportMode];
      const durationMinutes = Math.round((actualDistance / speed) * 60);

      setRouteInfo({
        duration: durationMinutes,
        distance: Math.round(actualDistance * 10) / 10,
      });

      // Show straight line for non-driving modes
      setRouteCoordinates([userLocation, [officeLat, officeLng]]);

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
  }, [userLocation, officeLat, officeLng, transportMode, toast]);

  // Recalculate route when transport mode changes
  useEffect(() => {
    if (userLocation && routeInfo) {
      handleCalculateRoute();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transportMode]);

  const CurrentModeIcon = transportModeConfig[transportMode].icon;
  const currentRouteColor = ROUTE_COLORS[transportMode];

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl w-[95vw] h-[85vh] max-h-[800px] p-0 !flex !flex-col !gap-0 overflow-hidden max-md:!h-auto max-md:!max-h-[90vh] max-md:!w-full">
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
                <DialogDescription className="sr-only">
                  Avukat ofis konumunu haritada görüntüleyin. Konumunuzu alabilir ve
                  farklı ulaşım modlarıyla rota süresini hesaplayabilirsiniz.
                </DialogDescription>
                <p className="text-sm text-muted-foreground mt-0.5">Ofis Konumu</p>
              </div>
            </div>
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
              routeColor={currentRouteColor}
              routeSegments={routeSegments || undefined}
            />
          </Suspense>

          {/* Controls Overlay */}
          <div className="absolute bottom-4 left-4 right-4 z-[1000]">
            <div className="bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 rounded-xl border shadow-lg p-4 max-h-[45vh] overflow-y-auto">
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

              {/* Location Accuracy Info */}
              {userLocation && locationAccuracy && (
                <div className="flex items-center gap-2 p-3 mb-4 rounded-lg bg-primary/10 text-sm">
                  <Navigation className="w-4 h-4 text-primary shrink-0" />
                  <span>
                    Konumunuz alındı. Doğruluk: <strong>±{Math.round(locationAccuracy)}m</strong>
                    {locationAccuracy > 100 && (
                      <span className="text-amber-600 dark:text-amber-400 ml-2">
                        (Daha iyi doğruluk için açık alana çıkın)
                      </span>
                    )}
                  </span>
                </div>
              )}

              {/* Transport Mode Selector */}
              {userLocation && (
                <div className="mb-4">
                  <label className="text-xs font-medium text-muted-foreground mb-2 block">
                    Ulaşım Şekli
                  </label>
                  <Select
                    value={transportMode}
                    onValueChange={(value) => setTransportMode(value as TransportMode)}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="driving">
                        <div className="flex items-center gap-2">
                          <Car className="w-4 h-4" style={{ color: ROUTE_COLORS.driving }} />
                          <span>Araç ile</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="walking">
                        <div className="flex items-center gap-2">
                          <Footprints className="w-4 h-4" style={{ color: ROUTE_COLORS.walking }} />
                          <span>Yürüyerek</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="cycling">
                        <div className="flex items-center gap-2">
                          <Bike className="w-4 h-4" style={{ color: ROUTE_COLORS.cycling }} />
                          <span>Bisiklet ile</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="transit">
                        <div className="flex items-center gap-2">
                          <Bus className="w-4 h-4" style={{ color: ROUTE_COLORS.transit }} />
                          <span>Toplu Taşıma (İstanbul)</span>
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Route Info */}
              {routeInfo && (
                <div className="mb-4 p-3 rounded-lg bg-primary/10">
                  <div className="flex items-center gap-4 mb-2">
                    <CurrentModeIcon className="w-5 h-5" style={{ color: currentRouteColor }} />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">
                        Tahmini süre: <span style={{ color: currentRouteColor }}>{formatDuration(routeInfo.duration)}</span>
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Mesafe: {routeInfo.distance} km
                        {routeInfo.walkingDistance && (
                          <span className="ml-2">(Yürüyüş: {routeInfo.walkingDistance} km)</span>
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Transit route summary */}
                  {routeInfo.summary && (
                    <p className="text-xs text-muted-foreground mt-1 italic">
                      {routeInfo.summary}
                    </p>
                  )}

                  {/* Transit segments detail */}
                  {transitSegments && transitSegments.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-primary/20">
                      <p className="text-xs font-medium text-muted-foreground mb-2">Rota Detayı:</p>
                      <div className="space-y-2">
                        {transitSegments.map((segment, index) => (
                          <div
                            key={index}
                            className="flex items-center gap-2 text-xs"
                          >
                            <div
                              className="w-3 h-3 rounded-full shrink-0"
                              style={{ backgroundColor: SEGMENT_COLORS[segment.type] || ROUTE_COLORS.transit }}
                            />
                            <span className="font-medium" style={{ color: SEGMENT_COLORS[segment.type] || ROUTE_COLORS.transit }}>
                              {segment.typeName}
                            </span>
                            <ArrowRight className="w-3 h-3 text-muted-foreground" />
                            <span className="text-muted-foreground truncate">
                              {segment.from} → {segment.to}
                            </span>
                            <span className="ml-auto text-muted-foreground shrink-0">
                              {segment.duration} dk
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Open in external maps */}
                  <div className="mt-3 pt-3 border-t border-primary/20">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm" className="w-full">
                          <ExternalLink className="w-4 h-4 mr-2" />
                          Harita Uygulamasında Aç
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="center" className="w-52">
                        <DropdownMenuItem onClick={openInGoogleMaps} className="cursor-pointer">
                          <img 
                            src="https://www.google.com/images/branding/product/ico/maps15_bnuw3a_32dp.ico" 
                            alt="Google Maps" 
                            className="w-5 h-5 mr-2"
                          />
                          Google Maps
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={openInAppleMaps} className="cursor-pointer">
                          <img 
                            src={appleMapsIcon}
                            alt="Apple Maps" 
                            className="w-5 h-5 mr-2 rounded"
                          />
                          Apple Maps
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={openInYandexMaps} className="cursor-pointer">
                          <img 
                            src={yandexMapsIcon}
                            alt="Yandex Maps" 
                            className="w-5 h-5 mr-2 rounded"
                          />
                          Yandex Haritalar
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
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
                      <CurrentModeIcon className="w-4 h-4 mr-2" />
                      Rota Hesapla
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
