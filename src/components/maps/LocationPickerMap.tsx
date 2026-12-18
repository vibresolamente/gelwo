"use client";

import { useState } from "react";
import { MapPin, Crosshair, Search } from "lucide-react";

interface LocationPickerMapProps {
  lat: number;
  lng: number;
  onChange: (lat: number, lng: number, placeLabel?: string) => void;
  label?: string;
}

const PRESET_LOCATIONS = [
  { name: "Kakamega CBD", lat: 0.282731, lng: 34.751863 },
  { name: "Lwande / Muliro", lat: 0.268965, lng: 34.750483 },
  { name: "Kisumu CBD", lat: -0.091702, lng: 34.767956 },
  { name: "Eldoret CBD", lat: 0.514277, lng: 35.26978 },
  { name: "Nairobi CBD", lat: -1.286389, lng: 36.817223 },
];

export default function LocationPickerMap({
  lat,
  lng,
  onChange,
  label = "Pin Exact Delivery / Site Coordinates",
}: LocationPickerMapProps) {
  const [searchText, setSearchText] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchStatus, setSearchStatus] = useState<string | null>(null);

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onChange(
          Number(pos.coords.latitude.toFixed(6)),
          Number(pos.coords.longitude.toFixed(6)),
          "Current Device GPS"
        );
        setSearchStatus("Pinned your current GPS location.");
      },
      () => {
        setSearchStatus("Location permission denied. Search a place or enter coordinates.");
      }
    );
  };

  const handleSearchPlace = async () => {
    if (!searchText.trim()) return;
    setSearching(true);
    setSearchStatus(null);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(
          `${searchText.trim()}, Kenya`
        )}`
      );
      const results = await res.json();
      if (Array.isArray(results) && results.length > 0) {
        const top = results[0];
        const foundLat = Number(Number(top.lat).toFixed(6));
        const foundLng = Number(Number(top.lon).toFixed(6));
        onChange(foundLat, foundLng, top.display_name);
        setSearchStatus(`Pinned: ${top.display_name}`);
      } else {
        setSearchStatus("Place not found. Try a nearby town or enter coordinates directly.");
      }
    } catch {
      setSearchStatus("Search unavailable offline. Enter coordinates or pick a quick hub.");
    } finally {
      setSearching(false);
    }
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

      {/* Place Search */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleSearchPlace();
              }
            }}
            placeholder="Search town, estate or landmark in Kenya (e.g. Milimani Kakamega)..."
            className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
          />
        </div>
        <button
          type="button"
          onClick={handleSearchPlace}
          disabled={searching}
          className="px-3.5 py-2 rounded-xl bg-brand-gradient text-white text-xs font-semibold disabled:opacity-50"
        >
          {searching ? "Finding..." : "Pin Place"}
        </button>
      </div>

      {/* Quick Town Presets */}
      <div className="flex flex-wrap gap-1.5">
        {PRESET_LOCATIONS.map((loc) => (
          <button
            key={loc.name}
            type="button"
            onClick={() => {
              onChange(loc.lat, loc.lng, loc.name);
              setSearchStatus(`Pinned: ${loc.name}`);
            }}
            className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-semibold text-slate-600 hover:border-brand-violet hover:text-brand-violet"
          >
            {loc.name}
          </button>
        ))}
      </div>

      {searchStatus && (
        <div className="text-[11px] text-emerald-700 font-medium">{searchStatus}</div>
      )}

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
        className="w-full h-48 rounded-xl border border-slate-200"
        loading="lazy"
      />
    </div>
  );
}
