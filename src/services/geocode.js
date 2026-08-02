/**
 * Place search and reverse geocoding through OpenStreetMap's Nominatim, the
 * same free service the mobile app uses — no API key or billing account.
 * Nominatim's usage policy asks for at most one request per second, so callers
 * should search on submit rather than on every keystroke.
 */
const NOMINATIM = "https://nominatim.openstreetmap.org";

const request = async (path) => {
  const res = await fetch(`${NOMINATIM}${path}`, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) throw new Error("Location service is unavailable right now.");
  return res.json();
};

/** Up to five matches for a typed query, newest search wins. */
export const searchPlaces = async (query) => {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const data = await request(
    `/search?format=json&limit=5&addressdetails=1&q=${encodeURIComponent(trimmed)}`,
  );
  return (Array.isArray(data) ? data : []).map((place) => ({
    id: place.place_id,
    label: place.display_name,
    latitude: Number(place.lat),
    longitude: Number(place.lon),
  }));
};

/** Human-readable address for a pin, falling back to the raw coordinates. */
export const reverseGeocode = async (latitude, longitude) => {
  const fallback = `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
  try {
    const data = await request(
      `/reverse?format=json&zoom=18&addressdetails=1&lat=${latitude}&lon=${longitude}`,
    );
    return data?.display_name || fallback;
  } catch {
    return fallback;
  }
};
