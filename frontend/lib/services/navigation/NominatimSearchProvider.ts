import { ISearchProvider } from "./types";
import { SearchDestination, LatLng } from "@/lib/types/navigation";

export class NominatimSearchProvider implements ISearchProvider {
  async searchPlaces(query: string, proximity?: LatLng): Promise<SearchDestination[]> {
    if (!query || query.trim().length < 2) return [];

    const cleanQuery = encodeURIComponent(query.trim());
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${cleanQuery}&countrycodes=in&limit=6&addressdetails=1`;

    try {
      const res = await fetch(url, {
        headers: {
          "User-Agent": "Sahachaara-Navigation-App/1.0",
        },
      });

      if (!res.ok) return [];

      const data = await res.json();
      return data.map((item: any, idx: number) => {
        const lat = parseFloat(item.lat);
        const lng = parseFloat(item.lon);
        const title = item.display_name.split(",")[0] || item.name || "Location";
        const subtitle = item.display_name || "India";

        return {
          id: `nom-${item.place_id || idx}`,
          title,
          subtitle,
          category: item.type === "hospital" ? "Safety Hub" : item.type === "bus_stop" ? "Transit" : "Landmark",
          coordinates: { lat, lng },
          distanceFromUser: calculateApproxDistance(proximity, { lat, lng }),
        };
      });
    } catch (err) {
      console.warn("[NominatimProvider] Search failed:", err);
      return [];
    }
  }
}

function calculateApproxDistance(origin?: LatLng, dest?: LatLng): string {
  if (!origin || !dest) return "Live GPS";
  const R = 6371; // Earth radius km
  const dLat = ((dest.lat - origin.lat) * Math.PI) / 180;
  const dLng = ((dest.lng - origin.lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((origin.lat * Math.PI) / 180) *
      Math.cos((dest.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c;
  return d < 1 ? `${Math.round(d * 1000)} m` : `${d.toFixed(1)} km`;
}
