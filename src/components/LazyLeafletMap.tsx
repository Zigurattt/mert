import { useEffect, useMemo, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix for default marker icons in Leaflet with bundlers
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

// Custom office marker icon
const officeIcon = new L.Icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

// Custom user marker icon
const userIcon = new L.Icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

// Transport mode colors
export const ROUTE_COLORS: Record<string, string> = {
  driving: "#3B82F6",   // Blue
  walking: "#22C55E",   // Green
  cycling: "#F97316",   // Orange
  transit: "#8B5CF6",   // Purple
};

interface RouteSegment {
  coordinates: [number, number][];
  color?: string;
  dashed?: boolean;
}

interface LazyLeafletMapProps {
  officeLat: number;
  officeLng: number;
  lawyerName: string;
  addressText: string;
  userLocation: [number, number] | null;
  routeCoordinates: [number, number][] | null;
  routeColor?: string;
  routeSegments?: RouteSegment[];
}

/**
 * NOTE:
 * We intentionally use Leaflet directly (not react-leaflet) here.
 * react-leaflet + React 18 StrictMode can lead to lifecycle edge-cases and runtime errors
 * like "render2 is not a function" / "Map container is already initialized" in some setups.
 * Direct Leaflet gives us full control of init/cleanup, making the modal map reliable.
 */
const LazyLeafletMap = ({
  officeLat,
  officeLng,
  lawyerName,
  addressText,
  userLocation,
  routeCoordinates,
  routeColor = ROUTE_COLORS.driving,
  routeSegments,
}: LazyLeafletMapProps) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  const officeMarkerRef = useRef<L.Marker | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const routeRef = useRef<L.Polyline | null>(null);
  const segmentsRef = useRef<L.Polyline[]>([]);

  const officePosition = useMemo<[number, number]>(
    () => [officeLat, officeLng],
    [officeLat, officeLng]
  );

  // Init / cleanup
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Avoid double-init
    if (mapRef.current) return;

    const map = L.map(container, {
      center: officePosition,
      zoom: 15,
      zoomControl: true,
      scrollWheelZoom: true,
    });

    // Use OSM tiles for maximum reliability
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    // Office marker
    const officeMarker = L.marker(officePosition, { icon: officeIcon }).addTo(map);
    officeMarker.bindPopup(
      `<div style="font-size:14px;">
        <div style="font-weight:600;">${escapeHtml(lawyerName)}</div>
        <div style="margin-top:4px; opacity:0.8;">Avukat Ofisi</div>
        <div style="margin-top:8px; font-size:12px; opacity:0.75; max-width:220px;">${escapeHtml(
          addressText
        )}</div>
      </div>`
    );

    mapRef.current = map;
    officeMarkerRef.current = officeMarker;

    // Fix sizing when used inside Dialog/Portal
    const invalidate = () => {
      try {
        map.invalidateSize();
      } catch {
        // ignore
      }
    };

    requestAnimationFrame(invalidate);
    const invalidateTimer = window.setTimeout(invalidate, 350);

    return () => {
      window.clearTimeout(invalidateTimer);
      try {
        map.off();
        map.remove();
      } catch {
        // ignore
      } finally {
        mapRef.current = null;
        officeMarkerRef.current = null;
        userMarkerRef.current = null;
        routeRef.current = null;
        segmentsRef.current = [];
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [officePosition, lawyerName, addressText]);

  // Update markers/route + fit bounds
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Office marker position (safe)
    if (officeMarkerRef.current) {
      officeMarkerRef.current.setLatLng(officePosition);
    }

    // User marker
    if (userLocation) {
      if (!userMarkerRef.current) {
        userMarkerRef.current = L.marker(userLocation, { icon: userIcon }).addTo(map);
        userMarkerRef.current.bindPopup(
          `<div style="font-size:14px; font-weight:600;">Konumunuz</div>`
        );
      } else {
        userMarkerRef.current.setLatLng(userLocation);
      }
    } else if (userMarkerRef.current) {
      userMarkerRef.current.remove();
      userMarkerRef.current = null;
    }

    // Clear existing segments
    segmentsRef.current.forEach((seg) => {
      try {
        seg.remove();
      } catch {
        // ignore
      }
    });
    segmentsRef.current = [];

    // Clear existing route
    if (routeRef.current) {
      routeRef.current.remove();
      routeRef.current = null;
    }

    // Draw route segments if provided (for transit with multiple segments)
    if (routeSegments && routeSegments.length > 0) {
      routeSegments.forEach((segment) => {
        const polyline = L.polyline(segment.coordinates, {
          color: segment.color || routeColor,
          weight: 5,
          opacity: 0.85,
          lineCap: "round",
          lineJoin: "round",
          dashArray: segment.dashed ? "10, 10" : undefined,
        }).addTo(map);
        segmentsRef.current.push(polyline);
      });
    } else if (routeCoordinates && routeCoordinates.length > 0) {
      // Single color route
      routeRef.current = L.polyline(routeCoordinates, {
        color: routeColor,
        weight: 5,
        opacity: 0.85,
        lineCap: "round",
        lineJoin: "round",
      }).addTo(map);
    }

    // Fit bounds
    try {
      if (segmentsRef.current.length > 0) {
        const allCoords = segmentsRef.current.flatMap((seg) => seg.getLatLngs() as L.LatLng[]);
        if (allCoords.length > 0) {
          const bounds = L.latLngBounds(allCoords);
          map.fitBounds(bounds, { padding: [50, 50] });
        }
      } else if (routeRef.current) {
        map.fitBounds(routeRef.current.getBounds(), { padding: [50, 50] });
      } else if (userLocation) {
        const bounds = L.latLngBounds([userLocation, officePosition]);
        map.fitBounds(bounds, { padding: [50, 50] });
      } else {
        map.setView(officePosition, 15);
      }
    } catch {
      // ignore
    }
  }, [officePosition, userLocation, routeCoordinates, routeColor, routeSegments]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full min-h-[400px]"
      style={{ height: "100%", width: "100%" }}
    />
  );
};

function escapeHtml(input: string) {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export default LazyLeafletMap;
