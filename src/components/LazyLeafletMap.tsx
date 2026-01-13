import { useEffect, useRef, useMemo } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix for default marker icons in Leaflet with bundlers
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

// Custom office marker icon
const officeIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

// Custom user marker icon
const userIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

interface LazyLeafletMapProps {
  officeLat: number;
  officeLng: number;
  lawyerName: string;
  addressText: string;
  userLocation: [number, number] | null;
  routeCoordinates: [number, number][] | null;
}

// Component to handle map view updates
const MapViewUpdater = ({
  officeLat,
  officeLng,
  userLocation,
  routeCoordinates,
}: {
  officeLat: number;
  officeLng: number;
  userLocation: [number, number] | null;
  routeCoordinates: [number, number][] | null;
}) => {
  const map = useMap();
  const hasSetInitialView = useRef(false);

  useEffect(() => {
    // Fit bounds to show route
    if (routeCoordinates && routeCoordinates.length > 0) {
      const bounds = L.latLngBounds(routeCoordinates);
      map.fitBounds(bounds, { padding: [50, 50] });
    }
    // Fit bounds to show both user and office
    else if (userLocation) {
      const bounds = L.latLngBounds([
        userLocation,
        [officeLat, officeLng],
      ]);
      map.fitBounds(bounds, { padding: [50, 50] });
    }
    // Initial view - center on office
    else if (!hasSetInitialView.current) {
      map.setView([officeLat, officeLng], 15);
      hasSetInitialView.current = true;
    }
  }, [map, officeLat, officeLng, userLocation, routeCoordinates]);

  return null;
};

const LazyLeafletMap = ({
  officeLat,
  officeLng,
  lawyerName,
  addressText,
  userLocation,
  routeCoordinates,
}: LazyLeafletMapProps) => {
  // React 18 StrictMode + Leaflet can throw "Map container is already initialized"
  // on mount/unmount cycles. Keep a ref and force cleanup on unmount.
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    return () => {
      const map = mapRef.current;
      if (!map) return;

      try {
        map.off();
        map.remove();

        const container = map.getContainer?.();
        if (container) {
          // @ts-expect-error - leaflet internal
          container._leaflet_id = null;
        }
      } catch {
        // ignore cleanup errors
      } finally {
        mapRef.current = null;
      }
    };
  }, []);

  const officePosition = useMemo<[number, number]>(
    () => [officeLat, officeLng],
    [officeLat, officeLng]
  );

  // Tile layer options - Primary: OpenTopoMap, Fallback: Standard OSM
  const tileLayerConfig = useMemo(
    () => ({
      primary: {
        url: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
        attribution:
          'Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, <a href="http://viewfinderpanoramas.org">SRTM</a> | Map style: &copy; <a href="https://opentopomap.org">OpenTopoMap</a>',
      },
      fallback: {
        url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      },
    }),
    []
  );

  return (
    <MapContainer
      center={officePosition}
      zoom={15}
      className="w-full h-full min-h-[400px]"
      style={{ height: "100%", width: "100%" }}
      zoomControl={true}
      scrollWheelZoom={true}
      whenReady={() => {
        // no-op; keeps map lifecycle predictable
      }}
      ref={(map) => {
        // react-leaflet forwards Leaflet map instance here
        mapRef.current = (map as unknown as L.Map) ?? null;
      }}
    >
      {/* Primary: OpenTopoMap tile layer */}
      <TileLayer
        url={tileLayerConfig.primary.url}
        attribution={tileLayerConfig.primary.attribution}
        maxZoom={17}
        errorTileUrl={tileLayerConfig.fallback.url}
      />

      {/* Map view controller */}
      <MapViewUpdater
        officeLat={officeLat}
        officeLng={officeLng}
        userLocation={userLocation}
        routeCoordinates={routeCoordinates}
      />

      {/* Office Marker */}
      <Marker position={officePosition} icon={officeIcon}>
        <Popup>
          <div className="text-sm">
            <p className="font-semibold text-foreground">{lawyerName}</p>
            <p className="text-muted-foreground mt-1">Avukat Ofisi</p>
            <p className="text-xs text-muted-foreground mt-2 max-w-[200px]">{addressText}</p>
          </div>
        </Popup>
      </Marker>

      {/* User Location Marker */}
      {userLocation && (
        <Marker position={userLocation} icon={userIcon}>
          <Popup>
            <div className="text-sm">
              <p className="font-semibold text-foreground">Konumunuz</p>
            </div>
          </Popup>
        </Marker>
      )}

      {/* Route Polyline */}
      {routeCoordinates && routeCoordinates.length > 0 && (
        <Polyline
          positions={routeCoordinates}
          pathOptions={{
            color: "hsl(var(--primary))",
            weight: 5,
            opacity: 0.8,
            lineCap: "round",
            lineJoin: "round",
          }}
        />
      )}
    </MapContainer>
  );
};

export default LazyLeafletMap;
