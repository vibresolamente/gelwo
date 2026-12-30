"use client";

import { useEffect, useRef, useState } from "react";

interface LiveRouteMapProps {
  originLat: number;
  originLng: number;
  currentLat: number;
  currentLng: number;
  destLat?: number;
  destLng?: number;
  currentLabel?: string;
}

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    L?: any;
  }
}

function loadLeaflet(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.L) return Promise.resolve(true);

  return new Promise((resolve) => {
    if (!document.getElementById("leaflet-css")) {
      const link = document.createElement("link");
      link.id = "leaflet-css";
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }

    const existingScript = document.getElementById("leaflet-js") as HTMLScriptElement | null;
    if (existingScript) {
      existingScript.addEventListener("load", () => resolve(Boolean(window.L)));
      existingScript.addEventListener("error", () => resolve(false));
      return;
    }

    const script = document.createElement("script");
    script.id = "leaflet-js";
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.async = true;
    script.onload = () => resolve(Boolean(window.L));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function LiveRouteMap({
  originLat,
  originLng,
  currentLat,
  currentLng,
  destLat,
  destLng,
  currentLabel = "Current Location",
}: LiveRouteMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapRef = useRef<any>(null);
  const [routeDistanceKm, setRouteDistanceKm] = useState<number | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    loadLeaflet().then(async (ok) => {
      if (cancelled || !ok || !containerRef.current || !window.L) {
        if (!ok) setLoadFailed(true);
        return;
      }

      const L = window.L;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }

      const map = L.map(containerRef.current).setView([currentLat, currentLng], 13);
      mapRef.current = map;

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 19,
      }).addTo(map);

      const waypoints: [number, number][] = [
        [originLat, originLng],
        [currentLat, currentLng],
      ];
      const hasDest =
        typeof destLat === "number" &&
        typeof destLng === "number" &&
        Number.isFinite(destLat) &&
        Number.isFinite(destLng) &&
        (destLat !== originLat || destLng !== originLng);
      if (hasDest) {
        waypoints.push([destLat as number, destLng as number]);
      }

      // Draw colored circle markers
      L.circleMarker([originLat, originLng], {
        radius: 7,
        fillColor: "#7C3AED",
        color: "#ffffff",
        weight: 2,
        fillOpacity: 1,
      })
        .addTo(map)
        .bindPopup("Origin: GELWO HQ");

      L.circleMarker([currentLat, currentLng], {
        radius: 8,
        fillColor: "#10B981",
        color: "#ffffff",
        weight: 2.5,
        fillOpacity: 1,
      })
        .addTo(map)
        .bindPopup(`Current: ${currentLabel}`);

      if (hasDest) {
        L.circleMarker([destLat as number, destLng as number], {
          radius: 7,
          fillColor: "#087CFF",
          color: "#ffffff",
          weight: 2,
          fillOpacity: 1,
        })
          .addTo(map)
          .bindPopup("Customer Destination");
      }

      // Fetch real road route geometry from OSRM and draw blue line
      try {
        const coordsParam = waypoints.map(([la, ln]) => `${ln},${la}`).join(";");
        const res = await fetch(
          `https://router.project-osrm.org/route/v1/driving/${coordsParam}?overview=full&geometries=geojson`
        );
        const data = await res.json();
        const route = data?.routes?.[0];
        if (!cancelled && route?.geometry?.coordinates?.length) {
          const latLngs: [number, number][] = route.geometry.coordinates.map(
            (c: [number, number]) => [c[1], c[0]]
          );
          const poly = L.polyline(latLngs, {
            color: "#087CFF",
            weight: 5,
            opacity: 0.9,
          }).addTo(map);
          map.fitBounds(poly.getBounds(), { padding: [30, 30] });
          if (typeof route.distance === "number") {
            setRouteDistanceKm(Number((route.distance / 1000).toFixed(2)));
          }
          return;
        }
      } catch {
        // Fallback to simple dashed connector if OSRM is unreachable
      }

      if (!cancelled) {
        const fallbackLine = L.polyline(waypoints, {
          color: "#087CFF",
          weight: 4,
          dashArray: "8, 6",
        }).addTo(map);
        map.fitBounds(fallbackLine.getBounds(), { padding: [30, 30] });
      }
    });

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [originLat, originLng, currentLat, currentLng, destLat, destLng, currentLabel]);

  if (loadFailed) {
    return (
      <div className="p-4 rounded-xl bg-white border border-slate-200 text-xs text-slate-600">
        Interactive route map could not load. Use the &ldquo;Open Live Route in Google Maps&rdquo; link above.
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <div
        ref={containerRef}
        className="w-full h-64 rounded-xl border border-slate-200 overflow-hidden bg-slate-100 z-0"
      />
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 px-1">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-brand-violet inline-block" /> Origin
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-brand-emerald inline-block" /> Current
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-brand-azure inline-block" /> Destination
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-4 h-1 rounded-full bg-brand-azure inline-block" /> Blue Road Path
          </span>
        </div>
        {routeDistanceKm !== null && (
          <span className="font-semibold text-brand-navy">
            Road route: {routeDistanceKm} km
          </span>
        )}
      </div>
    </div>
  );
}
