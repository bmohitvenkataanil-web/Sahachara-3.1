export * from "./types";
export * from "./MapLibreProvider";
export * from "./PhotonSearchProvider";
export * from "./NominatimSearchProvider";
export * from "./OSRMRoutingProvider";
export * from "./BrowserLocationProvider";
export * from "./ValhallaRoutingProvider";
export * from "./NavigationAPI";
export * from "./GeolocationManager";
export * from "./NavigationEngine";

import { PhotonSearchProvider } from "./PhotonSearchProvider";
import { ValhallaRoutingProvider } from "./ValhallaRoutingProvider";
import { BrowserLocationProvider } from "./BrowserLocationProvider";

// Singleton default provider instances for application use
export const searchProvider = new PhotonSearchProvider();
export const routingProvider = new ValhallaRoutingProvider();
export const locationProvider = new BrowserLocationProvider();
