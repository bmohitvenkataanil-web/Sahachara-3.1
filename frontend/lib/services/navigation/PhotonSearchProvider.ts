import { ISearchProvider } from "./types";
import { NominatimSearchProvider } from "./NominatimSearchProvider";
import { SearchDestination, LatLng } from "@/lib/types/navigation";

// Pre-seeded Indian popular landmarks & corridors for instant lookup fallback
const SEEDED_INDIAN_DESTINATIONS: SearchDestination[] = [
  {
    id: "dest-1",
    title: "Bengaluru → Mysuru Expressway (NH275)",
    subtitle: "Kengeri Toll Plaza, Karnataka",
    category: "Transit",
    coordinates: { lat: 12.9237, lng: 77.4987 },
    distanceFromUser: "8.5 km",
  },
  {
    id: "dest-2",
    title: "Kempegowda International Airport",
    subtitle: "Devanahalli, Bengaluru",
    category: "Transit",
    coordinates: { lat: 13.1986, lng: 77.7066 },
    distanceFromUser: "32 km",
  },
  {
    id: "dest-3",
    title: "Coorg Hill Station & Abbey Falls",
    subtitle: "Madikeri, Kodagu, Karnataka",
    category: "Landmark",
    coordinates: { lat: 12.4244, lng: 75.7382 },
    distanceFromUser: "245 km",
  },
  {
    id: "dest-4",
    title: "Manipal Hospital & Emergency Hub",
    subtitle: "HAL Old Airport Rd, Kodihalli, Bengaluru",
    category: "Safety Hub",
    coordinates: { lat: 12.9582, lng: 77.6482 },
    distanceFromUser: "4.2 km",
  },
  {
    id: "dest-5",
    title: "Mumbai → Pune Expressway Corridor",
    subtitle: "Khopoli Toll Plaza, Maharashtra",
    category: "Transit",
    coordinates: { lat: 18.7844, lng: 73.3242 },
    distanceFromUser: "850 km",
  },
];

export class PhotonSearchProvider implements ISearchProvider {
  private fallbackProvider: ISearchProvider;

  constructor() {
    this.fallbackProvider = new NominatimSearchProvider();
  }

  async searchPlaces(query: string, proximity?: LatLng): Promise<SearchDestination[]> {
    if (!query || query.trim().length < 2) {
      return SEEDED_INDIAN_DESTINATIONS;
    }

    const cleanQuery = encodeURIComponent(query.trim());
    let proximityQuery = "";
    if (proximity) {
      proximityQuery = `&lat=${proximity.lat}&lon=${proximity.lng}`;
    }

    const photonUrl = `https://photon.komoot.io/api/?q=${cleanQuery}&limit=6${proximityQuery}`;

    try {
      const res = await fetch(photonUrl);
      if (res.ok) {
        const data = await res.json();
        if (data.features && data.features.length > 0) {
          const results: SearchDestination[] = data.features.map((feat: any, idx: number) => {
            const [lng, lat] = feat.geometry.coordinates;
            const props = feat.properties || {};
            const title = props.name || props.street || props.city || "Location";
            const parts = [props.street, props.city, props.state, props.country].filter(Boolean);
            const subtitle = parts.join(", ") || "India";

            return {
              id: `photon-${props.osm_id || idx}`,
              title,
              subtitle,
              category: props.osm_value === "hospital" ? "Safety Hub" : props.osm_key === "highway" ? "Transit" : "Landmark",
              coordinates: { lat, lng },
              distanceFromUser: calculateApproxDistance(proximity, { lat, lng }),
            };
          });

          if (results.length > 0) return results;
        }
      }
    } catch (err) {
      console.warn("[PhotonSearchProvider] Primary lookup failed, switching to Nominatim fallback:", err);
    }

    // Silent fallback to Nominatim API
    const fallbackResults = await this.fallbackProvider.searchPlaces(query, proximity);
    if (fallbackResults.length > 0) return fallbackResults;

    // Filter seeded destinations as final offline fallback
    return SEEDED_INDIAN_DESTINATIONS.filter(
      (d) =>
        d.title.toLowerCase().includes(query.toLowerCase()) ||
        d.subtitle.toLowerCase().includes(query.toLowerCase())
    );
  }
}

function calculateApproxDistance(origin?: LatLng, dest?: LatLng): string {
  if (!origin || !dest) return "Live GPS";
  const R = 6371;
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
