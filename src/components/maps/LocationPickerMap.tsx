"use client";

import { MapPin, Crosshair } from "lucide-react";

interface LocationPickerMapProps {
  lat: number;
  lng: number;
  onChange: (lat: number, lng: number) => void;
  label?: string;
}

export default function LocationPickerMap({
  lat,
  lng,
  onChange,
  label = "Pin Exact Delivery / Site Coordinates",
}: LocationPickerMapProps) {
  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onChange(
          Number(pos.coords.latitude.toFixed(6)),
          Number(pos.coords.longitude.toFixed(6))
        );
      },
      () => {}
    );
  };

  return (
    <div className="p-4 rounded-2xl bg-brand-cloud border border-slate-200 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-navy">
          <MapPin className="w-4 h-4 text-brand-violet" />
          {label}
        </span>
        <button
          type="button"
          onClick={handleUseCurrentLocation}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-navy text-white text-[11px] font-semibold hover:bg-brand-violet transition-colors"
        >
          <Crosshair className="w-3.5 h-3.5 text-brand-emerald" />
          Use My Current GPS
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
            Latitude
          </label>
          <input
            type="number"
            step="0.000001"
            value={lat}
            onChange={(e) => onChange(Number(e.target.value) || 0, lng)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-mono"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
            Longitude
          </label>
          <input
            type="number"
            step="0.000001"
            value={lng}
            onChange={(e) => onChange(lat, Number(e.target.value) || 0)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-mono"
          />
        </div>
      </div>

      <iframe
        title="Selected Delivery Location Map"
        src={`https://maps.google.com/maps?q=${lat},${lng}&t=k&z=16&ie=UTF8&iwloc=&output=embed`}
        className="w-full h-44 rounded-xl border border-slate-200"
        loading="lazy"
      />
    </div>
  );
}
