import { useEffect, useRef, useState } from 'react';
import { MapPin } from 'lucide-react';

export interface SelectedPlace {
  label: string;
  latitude: number;
  longitude: number;
  ianaTimezone: string;
}

interface PlaceAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  onSelectPlace?: (place: SelectedPlace) => void;
  placeholder?: string;
  className?: string;
}

// Instant offline/local seed list covering major Indian & global cities (incl. smaller towns like Koath)
const SEED_PLACES: SelectedPlace[] = [
  { label: 'New Delhi, Delhi, India', latitude: 28.6139, longitude: 77.209, ianaTimezone: 'Asia/Kolkata' },
  { label: 'Mumbai, Maharashtra, India', latitude: 19.076, longitude: 72.8777, ianaTimezone: 'Asia/Kolkata' },
  { label: 'Bengaluru, Karnataka, India', latitude: 12.9716, longitude: 77.5946, ianaTimezone: 'Asia/Kolkata' },
  { label: 'Kolkata, West Bengal, India', latitude: 22.5726, longitude: 88.3639, ianaTimezone: 'Asia/Kolkata' },
  { label: 'Chennai, Tamil Nadu, India', latitude: 13.0827, longitude: 80.2707, ianaTimezone: 'Asia/Kolkata' },
  { label: 'Hyderabad, Telangana, India', latitude: 17.385, longitude: 78.4867, ianaTimezone: 'Asia/Kolkata' },
  { label: 'Pune, Maharashtra, India', latitude: 18.5204, longitude: 73.8567, ianaTimezone: 'Asia/Kolkata' },
  { label: 'Ahmedabad, Gujarat, India', latitude: 23.0225, longitude: 72.5714, ianaTimezone: 'Asia/Kolkata' },
  { label: 'Jaipur, Rajasthan, India', latitude: 26.9124, longitude: 75.7873, ianaTimezone: 'Asia/Kolkata' },
  { label: 'Lucknow, Uttar Pradesh, India', latitude: 26.8467, longitude: 80.9462, ianaTimezone: 'Asia/Kolkata' },
  { label: 'Patna, Bihar, India', latitude: 25.5941, longitude: 85.1376, ianaTimezone: 'Asia/Kolkata' },
  { label: 'Koath, Rohtas, Bihar, India', latitude: 25.3186, longitude: 84.2624, ianaTimezone: 'Asia/Kolkata' },
  { label: 'Sasaram, Rohtas, Bihar, India', latitude: 24.9489, longitude: 84.0314, ianaTimezone: 'Asia/Kolkata' },
  { label: 'Varanasi, Uttar Pradesh, India', latitude: 25.3176, longitude: 82.9739, ianaTimezone: 'Asia/Kolkata' },
  { label: 'Greater Noida West, Uttar Pradesh, India', latitude: 28.5998, longitude: 77.4414, ianaTimezone: 'Asia/Kolkata' },
  { label: 'Noida, Uttar Pradesh, India', latitude: 28.5355, longitude: 77.391, ianaTimezone: 'Asia/Kolkata' },
  { label: 'Gurugram, Haryana, India', latitude: 28.4595, longitude: 77.0266, ianaTimezone: 'Asia/Kolkata' },
  { label: 'Bhopal, Madhya Pradesh, India', latitude: 23.2599, longitude: 77.4126, ianaTimezone: 'Asia/Kolkata' },
  { label: 'Indore, Madhya Pradesh, India', latitude: 22.7196, longitude: 75.8577, ianaTimezone: 'Asia/Kolkata' },
  { label: 'Surat, Gujarat, India', latitude: 21.1702, longitude: 72.8311, ianaTimezone: 'Asia/Kolkata' },
  { label: 'Chandigarh, India', latitude: 30.7333, longitude: 76.7794, ianaTimezone: 'Asia/Kolkata' },
  { label: 'Guwahati, Assam, India', latitude: 26.1445, longitude: 91.7362, ianaTimezone: 'Asia/Kolkata' },
  { label: 'Bhubaneswar, Odisha, India', latitude: 20.2961, longitude: 85.8245, ianaTimezone: 'Asia/Kolkata' },
  { label: 'Kochi, Kerala, India', latitude: 9.9312, longitude: 76.2673, ianaTimezone: 'Asia/Kolkata' },
  { label: 'London, United Kingdom', latitude: 51.5074, longitude: -0.1278, ianaTimezone: 'Europe/London' },
  { label: 'New York, United States', latitude: 40.7128, longitude: -74.006, ianaTimezone: 'America/New_York' },
  { label: 'Toronto, Canada', latitude: 43.6532, longitude: -79.3832, ianaTimezone: 'America/Toronto' },
  { label: 'Dubai, UAE', latitude: 25.2048, longitude: 55.2708, ianaTimezone: 'Asia/Dubai' },
  { label: 'Singapore', latitude: 1.3521, longitude: 103.8198, ianaTimezone: 'Asia/Singapore' },
  { label: 'Sydney, Australia', latitude: -33.8688, longitude: 151.2093, ianaTimezone: 'Australia/Sydney' },
];

declare global {
  interface Window {
    google?: {
      maps?: {
        places?: {
          AutocompleteService?: new () => {
            getPlacePredictions: (
              req: { input: string; types?: string[] },
              cb: (
                results: Array<{ description: string; place_id: string }> | null,
                status: string,
              ) => void,
            ) => void;
          };
          PlacesService?: new (el: HTMLElement) => {
            getDetails: (
              req: { placeId: string; fields: string[] },
              cb: (
                place: {
                  formatted_address?: string;
                  geometry?: { location?: { lat: () => number; lng: () => number } };
                } | null,
                status: string,
              ) => void,
            ) => void;
          };
        };
      };
    };
  }
}

let googleScriptLoading: Promise<void> | null = null;

function loadGooglePlacesScript(apiKey: string): Promise<void> {
  if (window.google?.maps?.places?.AutocompleteService) return Promise.resolve();
  if (googleScriptLoading) return googleScriptLoading;
  googleScriptLoading = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&libraries=places`;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Google Maps script failed to load'));
    document.head.appendChild(script);
  });
  return googleScriptLoading;
}

function guessTimezone(lat: number, lon: number, label: string): string {
  const lower = label.toLowerCase();
  if (lower.includes('india')) return 'Asia/Kolkata';
  if (lower.includes('united kingdom') || lower.includes('london')) return 'Europe/London';
  if (lower.includes('dubai') || lower.includes('uae')) return 'Asia/Dubai';
  if (lower.includes('singapore')) return 'Asia/Singapore';
  if (lower.includes('australia') || lower.includes('sydney')) return 'Australia/Sydney';
  if (lon >= 68 && lon <= 97 && lat >= 6 && lat <= 37) return 'Asia/Kolkata';
  if (lon < -30) return 'America/New_York';
  return 'UTC';
}

export function PlaceAutocomplete({
  value,
  onChange,
  onSelectPlace,
  placeholder = 'Type city, town, or village (e.g. Koath, Delhi)...',
  className = 'min-h-[42px] w-full rounded-xl border border-gold/25 bg-white pl-9 pr-3 text-xs text-ivory outline-none focus:border-gold',
}: PlaceAutocompleteProps) {
  const [open, setOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<Array<SelectedPlace & { placeId?: string }>>([]);
  const [loading, setLoading] = useState(false);
  const [usingGoogle, setUsingGoogle] = useState(false);
  const googleKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) || '';
  const dummyDivRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const q = value.trim();
    if (q.length < 2) {
      setSuggestions([]);
      return;
    }

    const localMatches = SEED_PLACES.filter((p) =>
      p.label.toLowerCase().includes(q.toLowerCase()),
    ).slice(0, 6);

    const timer = window.setTimeout(async () => {
      // 1. Live Google Maps Places API when VITE_GOOGLE_MAPS_API_KEY is configured
      if (googleKey) {
        try {
          setLoading(true);
          await loadGooglePlacesScript(googleKey);
          const svc = window.google?.maps?.places?.AutocompleteService;
          if (svc) {
            setUsingGoogle(true);
            new svc().getPlacePredictions(
              { input: q, types: ['(cities)'] },
              (preds, status) => {
                setLoading(false);
                if (status === 'OK' && preds && preds.length > 0) {
                  setSuggestions(
                    preds.slice(0, 6).map((p) => ({
                      label: p.description,
                      placeId: p.place_id,
                      latitude: 28.6139,
                      longitude: 77.209,
                      ianaTimezone: 'Asia/Kolkata',
                    })),
                  );
                } else {
                  setSuggestions(localMatches);
                }
              },
            );
            return;
          }
        } catch {
          setUsingGoogle(false);
        } finally {
          setLoading(false);
        }
      }

      // 2. Smart zero-key fallback: instant local matches + live OpenStreetMap Nominatim for small towns
      setSuggestions(localMatches);
      if (q.length >= 3) {
        try {
          setLoading(true);
          const res = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&limit=5&addressdetails=1&q=${encodeURIComponent(q)}`,
          );
          if (res.ok) {
            const rows = (await res.json()) as Array<{
              display_name: string;
              lat: string;
              lon: string;
            }>;
            const remote = rows.map((r) => {
              const lat = Number(r.lat);
              const lon = Number(r.lon);
              return {
                label: r.display_name,
                latitude: lat,
                longitude: lon,
                ianaTimezone: guessTimezone(lat, lon, r.display_name),
              };
            });
            // Deduplicate by lowercased label, preferring local curated matches first
            const seen = new Set(localMatches.map((m) => m.label.toLowerCase()));
            const merged = [
              ...localMatches,
              ...remote.filter((r) => !seen.has(r.label.toLowerCase())),
            ].slice(0, 6);
            setSuggestions(merged);
          }
        } catch {
          // Offline / blocked — keep localMatches cleanly
        } finally {
          setLoading(false);
        }
      }
    }, 300);

    return () => window.clearTimeout(timer);
  }, [value, googleKey]);

  function handlePick(item: SelectedPlace & { placeId?: string }) {
    onChange(item.label);
    setOpen(false);

    // If Google Maps place_id is present, resolve exact lat/lng via PlacesService
    if (item.placeId && window.google?.maps?.places?.PlacesService && dummyDivRef.current) {
      try {
        new window.google.maps.places.PlacesService(dummyDivRef.current).getDetails(
          { placeId: item.placeId, fields: ['formatted_address', 'geometry'] },
          (details, status) => {
            if (status === 'OK' && details?.geometry?.location) {
              const lat = details.geometry.location.lat();
              const lng = details.geometry.location.lng();
              const finalLabel = details.formatted_address || item.label;
              onSelectPlace?.({
                label: finalLabel,
                latitude: lat,
                longitude: lng,
                ianaTimezone: guessTimezone(lat, lng, finalLabel),
              });
            } else {
              onSelectPlace?.(item);
            }
          },
        );
        return;
      } catch {
        // fall through
      }
    }
    onSelectPlace?.(item);
  }

  return (
    <div className="relative w-full">
      <div ref={dummyDivRef} className="hidden" />
      <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gold" />
      <input
        value={value}
        onFocus={() => setOpen(true)}
        onBlur={() => window.setTimeout(() => setOpen(false), 180)}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
        }}
        placeholder={placeholder}
        autoComplete="off"
        className={className}
      />
      {open && (loading || suggestions.length > 0) && (
        <div className="absolute left-0 right-0 z-40 mt-1 max-h-56 overflow-y-auto rounded-xl border border-gold/25 bg-white shadow-lg">
          {loading && suggestions.length === 0 && (
            <div className="px-3 py-2 text-xs text-muted">Searching locations...</div>
          )}
          {suggestions.map((s) => (
            <button
              key={s.placeId || `${s.label}-${s.latitude}`}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                handlePick(s);
              }}
              className="flex w-full items-start gap-2 border-b border-gold/10 px-3 py-2 text-left text-xs text-ivory last:border-b-0 hover:bg-elevated"
            >
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
              <span className="line-clamp-2">{s.label}</span>
            </button>
          ))}
          <div className="bg-obsidian px-3 py-1 text-[10px] text-muted">
            {usingGoogle
              ? 'Autocomplete powered by Google Maps Places'
              : 'Location search active · Set VITE_GOOGLE_MAPS_API_KEY for live Google Maps Places'}
          </div>
        </div>
      )}
    </div>
  );
}
