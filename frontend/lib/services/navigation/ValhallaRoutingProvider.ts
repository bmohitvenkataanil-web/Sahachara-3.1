import { IRoutingProvider } from "./types";
import { LatLng, RouteOption } from "@/lib/types/navigation";
import { navigationAPI } from "./NavigationAPI";

export class ValhallaRoutingProvider implements IRoutingProvider {
  async fetchRouteOptions(origin: LatLng, destination: LatLng): Promise<RouteOption[]> {
    return await navigationAPI.calculateRoutes(origin, destination, "auto");
  }
}

export const valhallaRoutingProvider = new ValhallaRoutingProvider();
