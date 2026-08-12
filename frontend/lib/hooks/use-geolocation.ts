"use client";

import { useState, useEffect, useCallback, useRef } from "react";

export interface LocationState {
  coordinates: { lat: number; lng: number } | null;
  accuracy: number | null;
  heading: number | null;
  speed: number | null;
  loading: boolean;
  error: string | null;
  permissionState: "prompt" | "granted" | "denied" | "unknown";
}

// Default fallback coordinates: Bengaluru Indian Tech & Expressway Corridor
const DEFAULT_INDIAN_COORDINATES = { lat: 12.9716, lng: 77.5946 };

export function useGeolocation(options?: PositionOptions) {
  const [state, setState] = useState<LocationState>({
    coordinates: DEFAULT_INDIAN_COORDINATES,
    accuracy: null,
    heading: 0,
    speed: null,
    loading: false,
    error: null,
    permissionState: "unknown",
  });

  const watchIdRef = useRef<number | null>(null);

  // Check geolocation permission state
  useEffect(() => {
    if (typeof window !== "undefined" && "permissions" in navigator) {
      navigator.permissions
        .query({ name: "geolocation" })
        .then((status) => {
          setState((prev) => ({ ...prev, permissionState: status.state }));
          status.onchange = () => {
            setState((prev) => ({ ...prev, permissionState: status.state }));
          };
        })
        .catch(() => {});
    }
  }, []);

  // Continuous watchPosition for live GPS movement tracking
  useEffect(() => {
    if (typeof window !== "undefined" && "geolocation" in navigator) {
      watchIdRef.current = navigator.geolocation.watchPosition(
        (position) => {
          setState((prev) => ({
            ...prev,
            coordinates: {
              lat: position.coords.latitude,
              lng: position.coords.longitude,
            },
            accuracy: position.coords.accuracy,
            heading: position.coords.heading || prev.heading || 0,
            speed: position.coords.speed,
            loading: false,
            error: null,
            permissionState: "granted",
          }));
        },
        (error) => {
          if (error.code === error.PERMISSION_DENIED) {
            setState((prev) => ({ ...prev, permissionState: "denied" }));
          }
        },
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 1000,
          ...options,
        }
      );
    }

    return () => {
      if (watchIdRef.current !== null && typeof window !== "undefined" && "geolocation" in navigator) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, [options]);

  const requestLocation = useCallback(() => {
    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      setState((prev) => ({
        ...prev,
        error: "Geolocation is not supported by your browser.",
        loading: false,
      }));
      return;
    }

    setState((prev) => ({ ...prev, loading: true, error: null }));

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setState({
          coordinates: {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          },
          accuracy: position.coords.accuracy,
          heading: position.coords.heading || 0,
          speed: position.coords.speed,
          loading: false,
          error: null,
          permissionState: "granted",
        });
      },
      (error) => {
        let errorMsg = "Unable to retrieve GPS location.";
        if (error.code === error.PERMISSION_DENIED) {
          errorMsg = "Location permission denied by user.";
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          errorMsg = "Location information unavailable.";
        } else if (error.code === error.TIMEOUT) {
          errorMsg = "Location request timed out.";
        }

        setState((prev) => ({
          ...prev,
          loading: false,
          error: errorMsg,
          permissionState: error.code === error.PERMISSION_DENIED ? "denied" : prev.permissionState,
        }));
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
        ...options,
      }
    );
  }, [options]);

  return {
    ...state,
    requestLocation,
  };
}
