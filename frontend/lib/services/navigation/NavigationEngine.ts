import { LatLng, RouteOption } from "@/lib/types/navigation";
import { navigationAPI } from "./NavigationAPI";

export type NavigationEngineState = "idle" | "preview" | "navigating" | "off_route" | "recalculating" | "arrived";

export interface NavigationEngineConfig {
  arrivalThresholdMeters?: number;
  offRouteThresholdMeters?: number;
  offRouteConsecutiveCount?: number;
}

export class NavigationEngine {
  private state: NavigationEngineState = "idle";
  private activeRoute: RouteOption | null = null;
  private currentPosition: LatLng | null = null;
  private currentStepIndex: number = 0;
  private offRouteCount: number = 0;
  private config: Required<NavigationEngineConfig>;

  private onStateChangeCb?: (state: NavigationEngineState) => void;
  private onStepChangeCb?: (stepIndex: number) => void;
  private onRerouteCb?: (newRoutes: RouteOption[]) => void;
  private onArrivalCb?: () => void;

  constructor(config?: NavigationEngineConfig) {
    this.config = {
      arrivalThresholdMeters: config?.arrivalThresholdMeters ?? 30.0,
      offRouteThresholdMeters: config?.offRouteThresholdMeters ?? 50.0,
      offRouteConsecutiveCount: config?.offRouteConsecutiveCount ?? 2,
    };
  }

  setCallbacks(listeners: {
    onStateChange?: (state: NavigationEngineState) => void;
    onStepChange?: (stepIndex: number) => void;
    onReroute?: (newRoutes: RouteOption[]) => void;
    onArrival?: () => void;
  }) {
    this.onStateChangeCb = listeners.onStateChange;
    this.onStepChangeCb = listeners.onStepChange;
    this.onRerouteCb = listeners.onReroute;
    this.onArrivalCb = listeners.onArrival;
  }

  startNavigation(route: RouteOption, initialPosition?: LatLng) {
    this.activeRoute = route;
    this.currentPosition = initialPosition || route.coordinates[0] || null;
    this.currentStepIndex = 0;
    this.offRouteCount = 0;
    this.setState("navigating");

    if (route.coordinates.length > 0) {
      navigationAPI.createSession(route.id, route.coordinates[0], route.coordinates[route.coordinates.length - 1]);
    }
  }

  stopNavigation() {
    this.activeRoute = null;
    this.currentStepIndex = 0;
    this.offRouteCount = 0;
    this.setState("idle");
  }

  updateUserPosition(position: LatLng) {
    this.currentPosition = position;
    if (this.state !== "navigating" && this.state !== "off_route") return;

    if (!this.activeRoute || this.activeRoute.coordinates.length === 0) return;

    // 1. Check destination arrival
    const dest = this.activeRoute.coordinates[this.activeRoute.coordinates.length - 1];
    const distToDest = this.calculateDistanceMeters(position, dest);

    if (distToDest <= this.config.arrivalThresholdMeters) {
      this.setState("arrived");
      if (this.onArrivalCb) this.onArrivalCb();
      return;
    }

    // 2. Check current step maneuver progress
    if (this.activeRoute.steps && this.activeRoute.steps.length > 0) {
      const nextStepIdx = Math.min(this.currentStepIndex + 1, this.activeRoute.steps.length - 1);
      const nextStepLoc = this.activeRoute.steps[nextStepIdx]?.location || this.activeRoute.steps[nextStepIdx]?.coordinates;

      if (nextStepLoc) {
        const distToNextStep = this.calculateDistanceMeters(position, nextStepLoc);
        if (distToNextStep <= 25.0 && this.currentStepIndex !== nextStepIdx) {
          this.currentStepIndex = nextStepIdx;
          if (this.onStepChangeCb) this.onStepChangeCb(this.currentStepIndex);
        }
      }
    }

    // 3. Off-route detection check
    const minPolylineDistance = this.calculateMinDistanceToPolyline(position, this.activeRoute.coordinates);

    if (minPolylineDistance > this.config.offRouteThresholdMeters) {
      this.offRouteCount += 1;
      if (this.offRouteCount >= this.config.offRouteConsecutiveCount) {
        this.handleOffRoute(position);
      }
    } else {
      this.offRouteCount = 0;
    }
  }

  private async handleOffRoute(currentPos: LatLng) {
    if (this.state === "recalculating" || !this.activeRoute) return;
    this.setState("recalculating");

    const dest = this.activeRoute.coordinates[this.activeRoute.coordinates.length - 1];
    try {
      const freshRoutes = await navigationAPI.reroute(currentPos, dest);
      if (freshRoutes && freshRoutes.length > 0) {
        this.activeRoute = freshRoutes[0];
        this.currentStepIndex = 0;
        this.offRouteCount = 0;
        this.setState("navigating");
        if (this.onRerouteCb) this.onRerouteCb(freshRoutes);
      } else {
        this.setState("navigating");
      }
    } catch {
      this.setState("navigating");
    }
  }

  private calculateDistanceMeters(p1: LatLng, p2: LatLng): number {
    const R = 6371000.0;
    const dLat = ((p2.lat - p1.lat) * Math.PI) / 180.0;
    const dLng = ((p2.lng - p1.lng) * Math.PI) / 180.0;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((p1.lat * Math.PI) / 180.0) *
        Math.cos((p2.lat * Math.PI) / 180.0) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private calculateMinDistanceToPolyline(point: LatLng, polyline: LatLng[]): number {
    let minMeters = Infinity;
    for (const pt of polyline) {
      const d = this.calculateDistanceMeters(point, pt);
      if (d < minMeters) minMeters = d;
    }
    return minMeters;
  }

  private setState(newState: NavigationEngineState) {
    this.state = newState;
    if (this.onStateChangeCb) this.onStateChangeCb(newState);
  }

  getState(): NavigationEngineState {
    return this.state;
  }

  getActiveRoute(): RouteOption | null {
    return this.activeRoute;
  }

  getCurrentStepIndex(): number {
    return this.currentStepIndex;
  }
}
