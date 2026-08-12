"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { LatLng, GPSStatus } from "@/lib/types/navigation";

export interface UseLiveGpsReturn {
  gpsLocation: LatLng | null;
  heading: number | null;
  speed: number | null;
  accuracy: number | null;
  gpsStatus: GPSStatus;
  error: string | null;
  startWatching: () => void;
  stopWatching: () => void;
}

export function useLiveGps(enabled: boolean = false): UseLiveGpsReturn {
  const [gpsLocation, setGpsLocation] = useState<LatLng | null>(null);
  const [heading, setHeading] = useState<number | null>(null);
  const [speed, setSpeed] = useState<number | null>(null);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [gpsStatus, setGpsStatus] = useState<GPSStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  const watchIdRef = useRef<number | null>(null);

  const stopWatching = useCallback(() => {
    if (watchIdRef.current !== null && typeof window !== "undefined" && "geolocation" in navigator) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setGpsStatus("idle");
  }, []);

  const startWatching = useCallback(() => {
    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      setGpsStatus("unavailable");
      setError("Geolocation is not supported by your device or browser.");
      return;
    }

    if (watchIdRef.current !== null) {
      // Already watching
      return;
    }

    setGpsStatus("requesting");
    setError(null);

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, heading: hdg, speed: spd, accuracy: acc } = pos.coords;
        setGpsLocation({ lat: latitude, lng: longitude });
        setHeading(hdg !== null && !isNaN(hdg) ? hdg : null);
        setSpeed(spd !== null && !isNaN(spd) ? spd : null);
        setAccuracy(acc);

        if (acc > 100) {
          setGpsStatus("low_accuracy");
        } else {
          setGpsStatus("active");
        }
        setError(null);
      },
      (err) => {
        console.warn("[useLiveGps] Watch error:", err.message);
        if (err.code === err.PERMISSION_DENIED) {
          setGpsStatus("denied");
          setError("Location permission is required for Live Navigation.");
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          setGpsStatus("unavailable");
          setError("Unable to determine your current location.");
        } else if (err.code === err.TIMEOUT) {
          setGpsStatus("unavailable");
          setError("Location request timed out. Retrying...");
        } else {
          setGpsStatus("unavailable");
          setError(err.message || "GPS location error.");
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 2000,
      }
    );
  }, []);

  // Sync lifecycle with `enabled` prop
  useEffect(() => {
    if (enabled) {
      startWatching();
    } else {
      stopWatching();
    }

    return () => {
      stopWatching();
    };
  }, [enabled, startWatching, stopWatching]);

  return {
    gpsLocation,
    heading,
    speed,
    accuracy,
    gpsStatus,
    error,
    startWatching,
    stopWatching,
  };
}
