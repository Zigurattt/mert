import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Istanbul GTFS stops data (embedded subset for performance)
// In production, this would be loaded from a database
const ISTANBUL_STOPS = [
  { stop_id: "18926", stop_name: "Anadolu Hisarı İH.", lat: 41.083287780558, lon: 29.0665429954959 },
  { stop_id: "18917", stop_name: "Çengelköy İH.", lat: 41.0510321851052, lon: 29.0514175572015 },
  { stop_id: "18939", stop_name: "Kadıköy-Beşiktaş-Adalar İH.", lat: 40.9917168827583, lon: 29.021731384099 },
  { stop_id: "18908", stop_name: "Eminönü-Boğaz İH.", lat: 41.0179947226792, lon: 28.9740817118888 },
  { stop_id: "18920", stop_name: "Karaköy İH.", lat: 41.0217608046809, lon: 28.9765707068861 },
  { stop_id: "18910", stop_name: "Beşiktaş-Üsküdar İH.", lat: 41.0410405054671, lon: 29.0073618373518 },
  { stop_id: "18915", stop_name: "Yeni Kadıköy İH.", lat: 40.992993378716, lon: 29.0227098868733 },
  { stop_id: "87063", stop_name: "İstinye İH.", lat: 41.113481697445, lon: 29.0573095161876 },
  // Metro stations
  { stop_id: "M1001", stop_name: "Yenikapı Metro", lat: 41.0053, lon: 28.9497, type: "metro" },
  { stop_id: "M1002", stop_name: "Aksaray Metro", lat: 41.0117, lon: 28.9514, type: "metro" },
  { stop_id: "M1003", stop_name: "Taksim Metro", lat: 41.0369, lon: 28.9850, type: "metro" },
  { stop_id: "M1004", stop_name: "Şişhane Metro", lat: 41.0275, lon: 28.9772, type: "metro" },
  { stop_id: "M1005", stop_name: "Levent Metro", lat: 41.0791, lon: 29.0109, type: "metro" },
  { stop_id: "M1006", stop_name: "4.Levent Metro", lat: 41.0837, lon: 29.0065, type: "metro" },
  { stop_id: "M1007", stop_name: "Kadıköy Metro", lat: 40.9909, lon: 29.0268, type: "metro" },
  { stop_id: "M1008", stop_name: "Ayrılık Çeşmesi Metro", lat: 40.9975, lon: 29.0392, type: "metro" },
  { stop_id: "M1009", stop_name: "Üsküdar Metro", lat: 41.0262, lon: 29.0153, type: "metro" },
  // Marmaray
  { stop_id: "MR001", stop_name: "Sirkeci Marmaray", lat: 41.0167, lon: 28.9778, type: "marmaray" },
  { stop_id: "MR002", stop_name: "Üsküdar Marmaray", lat: 41.0262, lon: 29.0153, type: "marmaray" },
  { stop_id: "MR003", stop_name: "Ayrılık Çeşmesi Marmaray", lat: 40.9975, lon: 29.0392, type: "marmaray" },
  // Metrobus stops
  { stop_id: "MB001", stop_name: "Söğütlüçeşme Metrobüs", lat: 40.9885, lon: 29.0368, type: "metrobus" },
  { stop_id: "MB002", stop_name: "Zincirlikuyu Metrobüs", lat: 41.0677, lon: 29.0141, type: "metrobus" },
  { stop_id: "MB003", stop_name: "Mecidiyeköy Metrobüs", lat: 41.0682, lon: 29.0089, type: "metrobus" },
  { stop_id: "MB004", stop_name: "Avcılar Metrobüs", lat: 40.9793, lon: 28.7188, type: "metrobus" },
  // Tram
  { stop_id: "T1001", stop_name: "Sultanahmet Tramvay", lat: 41.0055, lon: 28.9768, type: "tram" },
  { stop_id: "T1002", stop_name: "Eminönü Tramvay", lat: 41.0179, lon: 28.9741, type: "tram" },
  { stop_id: "T1003", stop_name: "Karaköy Tramvay", lat: 41.0218, lon: 28.9766, type: "tram" },
  { stop_id: "T1004", stop_name: "Kabataş Tramvay", lat: 41.0332, lon: 28.9876, type: "tram" },
  { stop_id: "T1005", stop_name: "Zeytinburnu Tramvay", lat: 40.9944, lon: 28.9029, type: "tram" },
];

// Istanbul transit route types
const TRANSIT_TYPES: Record<string, { name: string; avgSpeed: number; color: string }> = {
  metro: { name: "Metro", avgSpeed: 35, color: "#FF0000" },
  marmaray: { name: "Marmaray", avgSpeed: 40, color: "#0066CC" },
  metrobus: { name: "Metrobüs", avgSpeed: 25, color: "#FF6600" },
  tram: { name: "Tramvay", avgSpeed: 18, color: "#009933" },
  bus: { name: "Otobüs", avgSpeed: 15, color: "#666666" },
  ferry: { name: "Vapur", avgSpeed: 20, color: "#003366" },
};

interface Coordinates {
  lat: number;
  lon: number;
}

interface Stop {
  stop_id: string;
  stop_name: string;
  lat: number;
  lon: number;
  type?: string;
}

// Haversine distance in km
function haversineDistance(c1: Coordinates, c2: Coordinates): number {
  const R = 6371;
  const dLat = ((c2.lat - c1.lat) * Math.PI) / 180;
  const dLon = ((c2.lon - c1.lon) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((c1.lat * Math.PI) / 180) *
      Math.cos((c2.lat * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Find nearest stops to a location
function findNearestStops(loc: Coordinates, stops: Stop[], limit = 3): Array<Stop & { distance: number }> {
  return stops
    .map((stop) => ({
      ...stop,
      distance: haversineDistance(loc, { lat: stop.lat, lon: stop.lon }),
    }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, limit);
}

// Calculate transit route
function calculateTransitRoute(
  origin: Coordinates,
  destination: Coordinates
): {
  duration: number;
  distance: number;
  segments: Array<{
    type: string;
    typeName: string;
    from: string;
    to: string;
    duration: number;
    distance: number;
    coordinates: [number, number][];
  }>;
  walkingDistance: number;
  summary: string;
} {
  const nearestOriginStops = findNearestStops(origin, ISTANBUL_STOPS, 3);
  const nearestDestStops = findNearestStops(destination, ISTANBUL_STOPS, 3);

  const originStop = nearestOriginStops[0];
  const destStop = nearestDestStops[0];

  const walkToStopDistance = originStop.distance;
  const walkFromStopDistance = destStop.distance;
  const walkingSpeed = 5; // km/h

  const walkToStopTime = (walkToStopDistance / walkingSpeed) * 60;
  const walkFromStopTime = (walkFromStopDistance / walkingSpeed) * 60;

  // Transit distance (straight line with detour factor)
  const transitDistance = haversineDistance(
    { lat: originStop.lat, lon: originStop.lon },
    { lat: destStop.lat, lon: destStop.lon }
  ) * 1.3;

  // Determine transit type based on stops
  const originType = originStop.type || "bus";
  const destType = destStop.type || "bus";

  // Use the faster transit type if different
  let transitType = originType;
  if (originType !== destType) {
    const originSpeed = TRANSIT_TYPES[originType]?.avgSpeed || 15;
    const destSpeed = TRANSIT_TYPES[destType]?.avgSpeed || 15;
    transitType = originSpeed > destSpeed ? originType : destType;
  }

  const transitInfo = TRANSIT_TYPES[transitType] || TRANSIT_TYPES.bus;
  const transitTime = (transitDistance / transitInfo.avgSpeed) * 60;
  const waitTime = 5; // average wait time in minutes

  const totalDuration = Math.round(walkToStopTime + waitTime + transitTime + walkFromStopTime);
  const totalDistance = Math.round((walkToStopDistance + transitDistance + walkFromStopDistance) * 10) / 10;

  const segments = [
    {
      type: "walking",
      typeName: "Yürüyüş",
      from: "Konumunuz",
      to: originStop.stop_name,
      duration: Math.round(walkToStopTime),
      distance: Math.round(walkToStopDistance * 100) / 100,
      coordinates: [
        [origin.lat, origin.lon] as [number, number],
        [originStop.lat, originStop.lon] as [number, number],
      ],
    },
    {
      type: transitType,
      typeName: transitInfo.name,
      from: originStop.stop_name,
      to: destStop.stop_name,
      duration: Math.round(transitTime + waitTime),
      distance: Math.round(transitDistance * 10) / 10,
      coordinates: [
        [originStop.lat, originStop.lon] as [number, number],
        [destStop.lat, destStop.lon] as [number, number],
      ],
    },
    {
      type: "walking",
      typeName: "Yürüyüş",
      from: destStop.stop_name,
      to: "Hedef",
      duration: Math.round(walkFromStopTime),
      distance: Math.round(walkFromStopDistance * 100) / 100,
      coordinates: [
        [destStop.lat, destStop.lon] as [number, number],
        [destination.lat, destination.lon] as [number, number],
      ],
    },
  ];

  const summary = `${originStop.stop_name} → ${transitInfo.name} → ${destStop.stop_name}`;

  return {
    duration: totalDuration,
    distance: totalDistance,
    segments,
    walkingDistance: Math.round((walkToStopDistance + walkFromStopDistance) * 100) / 100,
    summary,
  };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { origin_lat, origin_lon, dest_lat, dest_lon } = await req.json();

    if (!origin_lat || !origin_lon || !dest_lat || !dest_lon) {
      return new Response(
        JSON.stringify({ error: "Missing coordinates" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const origin = { lat: origin_lat, lon: origin_lon };
    const destination = { lat: dest_lat, lon: dest_lon };

    const route = calculateTransitRoute(origin, destination);

    return new Response(
      JSON.stringify({
        success: true,
        ...route,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Transit route error:", error);
    return new Response(
      JSON.stringify({ error: "Failed to calculate transit route" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
