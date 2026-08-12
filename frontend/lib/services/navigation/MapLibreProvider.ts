import { Map as MapLibreMapInstance, Marker, LngLatBounds, StyleSpecification } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { IMapProvider, MapInitOptions } from "./types";
import { LatLng, RouteOption, RouteProfileType } from "@/lib/types/navigation";

const CARTO_LIGHT_STYLE: StyleSpecification = {
  version: 8,
  name: "Carto Positron Light",
  sources: {
    "carto-raster-light": {
      type: "raster",
      tiles: [
        "https://a.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png",
        "https://b.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png",
        "https://c.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png",
        "https://d.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png",
      ],
      tileSize: 256,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
    },
  },
  layers: [
    {
      id: "carto-light-layer",
      type: "raster",
      source: "carto-raster-light",
      minzoom: 0,
      maxzoom: 19,
    },
  ],
};

const CARTO_DARK_STYLE: StyleSpecification = {
  version: 8,
  name: "Carto Dark Matter",
  sources: {
    "carto-raster-dark": {
      type: "raster",
      tiles: [
        "https://a.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png",
        "https://b.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png",
        "https://c.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png",
        "https://d.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png",
      ],
      tileSize: 256,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
    },
  },
  layers: [
    {
      id: "carto-dark-layer",
      type: "raster",
      source: "carto-raster-dark",
      minzoom: 0,
      maxzoom: 19,
    },
  ],
};

const COLOR_MAP: Record<RouteProfileType, string> = {
  fastest: "#6B8CFF",
  safest: "#0D9488",
  scenic: "#7C3AED",
  fuel_efficient: "#0284C7",
  balanced: "#6366f1",
};

export class MapLibreProvider implements IMapProvider {
  private map: MapLibreMapInstance | null = null;
  private userMarker: Marker | null = null;
  private destMarker: Marker | null = null;
  private isLoaded = false;
  private pendingRoutes: {
    routes: RouteOption[];
    activeRouteId: RouteProfileType;
    onSelectRoute?: (id: RouteProfileType) => void;
    isNavigating?: boolean;
    currentPosition?: LatLng | null;
  } | null = null;

  initializeMap(container: HTMLElement, options: MapInitOptions): void {
    const styleObj = process.env.NEXT_PUBLIC_MAP_STYLE_URL || (options.theme === "dark" ? CARTO_DARK_STYLE : CARTO_LIGHT_STYLE);

    this.map = new MapLibreMapInstance({
      container,
      style: styleObj as any,
      center: [options.center.lng, options.center.lat],
      zoom: options.zoom || 13,
      pitch: 35,
      bearing: 0,
      attributionControl: false,
    });

    this.map.on("load", () => {
      if (this.map) {
        this.map.resize();
        this.isLoaded = true;
        this.drawPendingRoutes();
      }
      if (options.onLoad) {
        options.onLoad();
      }
    });

    this.map.on("styledata", () => {
      if (this.isLoaded) {
        this.drawPendingRoutes();
      }
    });

    if (options.onError) {
      this.map.on("error", (e) => {
        if (options.onError) options.onError(e);
      });
    }
  }

  setStyle(theme: string): void {
    if (!this.map) return;
    if (process.env.NEXT_PUBLIC_MAP_STYLE_URL) {
      this.map.setStyle(process.env.NEXT_PUBLIC_MAP_STYLE_URL);
    } else {
      const styleObj = theme === "dark" ? CARTO_DARK_STYLE : CARTO_LIGHT_STYLE;
      this.map.setStyle(styleObj);
    }
  }

  flyTo(center: LatLng, zoom: number = 14, pitch: number = 35, bearing: number = 0): void {
    if (!this.map) return;
    this.map.flyTo({
      center: [center.lng, center.lat],
      zoom,
      pitch,
      bearing,
      essential: true,
    });
  }

  easeTo(center?: LatLng, zoom?: number, pitch?: number, bearing?: number): void {
    if (!this.map) return;
    const easeOptions: any = {};
    if (center) easeOptions.center = [center.lng, center.lat];
    if (zoom !== undefined) easeOptions.zoom = zoom;
    if (pitch !== undefined) easeOptions.pitch = pitch;
    if (bearing !== undefined) easeOptions.bearing = bearing;
    this.map.easeTo(easeOptions);
  }

  zoomIn(): void {
    if (this.map) this.map.zoomIn();
  }

  zoomOut(): void {
    if (this.map) this.map.zoomOut();
  }

  resetCompass(): void {
    if (this.map) {
      this.map.easeTo({ bearing: 0, pitch: 0, duration: 800 });
    }
  }

  setUserMarker(location: LatLng, heading?: number | null): void {
    if (!this.map) return;

    if (!this.userMarker) {
      const el = document.createElement("div");
      el.className = "relative flex items-center justify-center h-8 w-8";
      el.innerHTML = `
        <div class="h-8 w-8 rounded-full bg-[rgba(37,99,235,0.15)] animate-ping absolute"></div>
        <div class="h-5 w-5 rounded-full bg-[#2563EB] border-2 border-white shadow-lg flex items-center justify-center text-white">
          <div class="transition-transform duration-200" style="width: 0; height: 0; border-left: 4px solid transparent; border-right: 4px solid transparent; border-bottom: 7px solid white; transform: translateY(-1px);"></div>
        </div>
      `;

      this.userMarker = new Marker({ element: el })
        .setLngLat([location.lng, location.lat])
        .addTo(this.map);
    } else {
      this.userMarker.setLngLat([location.lng, location.lat]);
      const innerIcon = this.userMarker.getElement().querySelector(".transition-transform") as HTMLElement;
      if (innerIcon && heading !== undefined && heading !== null) {
        innerIcon.style.transform = `rotate(${heading}deg) translateY(-1px)`;
      }
    }
  }

  removeUserMarker(): void {
    if (this.userMarker) {
      this.userMarker.remove();
      this.userMarker = null;
    }
  }

  setDestinationMarker(location: LatLng | null): void {
    if (!this.map) return;

    if (location) {
      if (!this.destMarker) {
        const el = document.createElement("div");
        el.className = "relative flex items-center justify-center h-10 w-10";
        el.innerHTML = `
          <div class="h-10 w-10 rounded-full bg-[rgba(255,126,126,0.2)] flex items-center justify-center animate-pulse absolute"></div>
          <div class="h-7 w-7 rounded-full bg-[#FF7E7E] border-2 border-white shadow-lg flex items-center justify-center text-white font-bold text-xs">
            📍
          </div>
        `;

        this.destMarker = new Marker({ element: el })
          .setLngLat([location.lng, location.lat])
          .addTo(this.map);
      } else {
        this.destMarker.setLngLat([location.lng, location.lat]);
      }
    } else {
      if (this.destMarker) {
        this.destMarker.remove();
        this.destMarker = null;
      }
    }
  }

  drawRoutes(
    routes: RouteOption[],
    activeRouteId: RouteProfileType,
    onSelectRoute?: (id: RouteProfileType) => void,
    isNavigating?: boolean,
    currentPosition?: LatLng | null
  ): void {
    this.pendingRoutes = { routes, activeRouteId, onSelectRoute, isNavigating, currentPosition };
    if (this.map && this.isLoaded) {
      this.drawPendingRoutes();
    }
  }

  private drawPendingRoutes(): void {
    const map = this.map;
    if (!map || !this.isLoaded || !this.pendingRoutes) return;

    if (!map.isStyleLoaded()) {
      // Style is not fully loaded yet, defer drawing until next 'styledata' event
      return;
    }

    const { routes, activeRouteId, onSelectRoute, isNavigating, currentPosition } = this.pendingRoutes;
    const currentRouteIds = new Set(routes.map((r) => r.id));

    // Clean up stale layers/sources that belong to route IDs no longer present
    const style = map.getStyle();
    const layers = style?.layers || [];
    layers.forEach((layer) => {
      if (layer.id.startsWith("route-layer-")) {
        const suffix = layer.id.replace("route-layer-", "");
        const routeId = suffix.startsWith("travelled-")
          ? suffix.replace("travelled-", "")
          : suffix;

        if (!currentRouteIds.has(routeId as RouteProfileType)) {
          if (map.getLayer(layer.id)) map.removeLayer(layer.id);
          const sourceId = layer.id.replace("route-layer-", "route-source-");
          if (map.getSource(sourceId)) map.removeSource(sourceId);
        }
      }
    });

    // Draw each route polyline
    routes.forEach((r) => {
      const isSelected = r.id === activeRouteId;
      const sourceId = `route-source-${r.id}`;
      const layerId = `route-layer-${r.id}`;
      const travelledSourceId = `route-source-travelled-${r.id}`;
      const travelledLayerId = `route-layer-travelled-${r.id}`;

      const geojsonCoords: [number, number][] = r.coordinates.map((c: any) => {
        if (Array.isArray(c)) {
          return [c[1], c[0]]; // [lng, lat]
        }
        return [c.lng, c.lat]; // [lng, lat]
      });

      if (geojsonCoords.length === 0) return;

      // Split coordinates if navigating and is selected route
      let remainingCoords = geojsonCoords;
      let travelledCoords: [number, number][] = [];

      if (isSelected && isNavigating && currentPosition && geojsonCoords.length >= 2) {
        let closestIdx = 0;
        let minDist = Infinity;
        for (let i = 0; i < geojsonCoords.length; i++) {
          const dLat = geojsonCoords[i][1] - currentPosition.lat;
          const dLng = geojsonCoords[i][0] - currentPosition.lng;
          const d = dLat * dLat + dLng * dLng;
          if (d < minDist) {
            minDist = d;
            closestIdx = i;
          }
        }
        travelledCoords = geojsonCoords.slice(0, closestIdx + 1);
        travelledCoords.push([currentPosition.lng, currentPosition.lat]);

        remainingCoords = [[currentPosition.lng, currentPosition.lat], ...geojsonCoords.slice(closestIdx + 1)];
      }

      const remainingGeoJSON = {
        type: "FeatureCollection",
        features: [
          {
            type: "Feature",
            properties: { id: r.id },
            geometry: {
              type: "LineString",
              coordinates: remainingCoords,
            },
          }
        ]
      };

      const travelledGeoJSON = {
        type: "FeatureCollection",
        features: travelledCoords.length >= 2 ? [
          {
            type: "Feature",
            properties: { id: r.id },
            geometry: {
              type: "LineString",
              coordinates: travelledCoords,
            },
          }
        ] : []
      };

      // Render remaining (full or remaining portion)
      const source = map.getSource(sourceId);
      if (source) {
        (source as any).setData(remainingGeoJSON as any);
      } else {
        map.addSource(sourceId, {
          type: "geojson",
          data: remainingGeoJSON as any,
        });
      }

      const layer = map.getLayer(layerId);
      if (!layer) {
        map.addLayer({
          id: layerId,
          type: "line",
          source: sourceId,
          layout: {
            "line-join": "round",
            "line-cap": "round",
          },
          paint: {
            "line-color": isSelected ? "#2563eb" : (COLOR_MAP[r.id] || "#6B8CFF"),
            "line-width": isSelected ? 8 : 4,
            "line-opacity": isSelected ? 0.95 : 0.4,
          },
        });

        map.on("click", layerId, () => {
          if (onSelectRoute) onSelectRoute(r.id);
        });
      } else {
        // Update paint properties if they changed dynamically
        map.setPaintProperty(layerId, "line-color", isSelected ? "#2563eb" : (COLOR_MAP[r.id] || "#6B8CFF"));
        map.setPaintProperty(layerId, "line-width", isSelected ? 8 : 4);
        map.setPaintProperty(layerId, "line-opacity", isSelected ? 0.95 : 0.4);
      }

      // Render travelled portion if selected and navigating
      const tSource = map.getSource(travelledSourceId);
      if (tSource) {
        (tSource as any).setData(travelledGeoJSON as any);
      } else {
        map.addSource(travelledSourceId, {
          type: "geojson",
          data: travelledGeoJSON as any,
        });
      }

      const tLayer = map.getLayer(travelledLayerId);
      if (!tLayer) {
        map.addLayer({
          id: travelledLayerId,
          type: "line",
          source: travelledSourceId,
          layout: {
            "line-join": "round",
            "line-cap": "round",
          },
          paint: {
            "line-color": "#94A3B8",
            "line-width": 6,
            "line-opacity": isSelected && isNavigating ? 0.6 : 0,
          },
        });
      } else {
        map.setPaintProperty(travelledLayerId, "line-opacity", isSelected && isNavigating ? 0.6 : 0);
      }
    });

    // Auto-fit bounds to active route
    const activeRouteObj = routes.find((r) => r.id === activeRouteId) || routes[0];
    if (activeRouteObj && activeRouteObj.coordinates.length >= 2 && !isNavigating) {
      let minLng = 180, maxLng = -180, minLat = 90, maxLat = -90;
      activeRouteObj.coordinates.forEach((c: any) => {
        const lng = Array.isArray(c) ? c[0] : c.lng;
        const lat = Array.isArray(c) ? c[1] : c.lat;
        if (lng < minLng) minLng = lng;
        if (lng > maxLng) maxLng = lng;
        if (lat < minLat) minLat = lat;
        if (lat > maxLat) maxLat = lat;
      });
      if (minLng < maxLng && minLat < maxLat) {
        try {
          map.fitBounds(
            [
              [minLng, minLat],
              [maxLng, maxLat],
            ],
            { padding: { top: 120, bottom: 220, left: 80, right: 80 }, maxZoom: 15, duration: 1000 }
          );
        } catch (e) {
          console.warn("[MapLibreProvider] fitBounds failed:", e);
        }
      }
    }
  }

  getMapInstance(): MapLibreMapInstance | null {
    return this.map;
  }

  destroy(): void {
    if (this.userMarker) {
      this.userMarker.remove();
      this.userMarker = null;
    }
    if (this.destMarker) {
      this.destMarker.remove();
      this.destMarker = null;
    }
    if (this.map) {
      this.map.remove();
      this.map = null;
    }
    this.isLoaded = false;
    this.pendingRoutes = null;
  }
}
