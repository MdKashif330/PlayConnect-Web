import React, { useCallback, useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import { FiCrosshair, FiMapPin, FiSearch } from "react-icons/fi";
import { reverseGeocode, searchPlaces } from "../../services/geocode";
import Modal from "./Modal";
import "./LocationPicker.css";

// Leaflet resolves its marker images by relative path, which breaks once the
// bundler fingerprints them, so point it at the imported URLs instead.
const ICON = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  shadowSize: [41, 41],
});

const LAHORE = { latitude: 31.5204, longitude: 74.3587 };

const LocationPicker = ({ open, initial, onClose, onConfirm }) => {
  const mapNode = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);

  const [point, setPoint] = useState(null);
  const [address, setAddress] = useState("");
  const [resolving, setResolving] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");

  /** Moves the pin, recentres the map and looks the address back up. */
  const placePin = useCallback(async (latitude, longitude, knownAddress) => {
    setPoint({ latitude, longitude });
    markerRef.current?.setLatLng([latitude, longitude]);
    mapRef.current?.panTo([latitude, longitude]);

    if (knownAddress) {
      setAddress(knownAddress);
      return;
    }
    setResolving(true);
    setAddress(await reverseGeocode(latitude, longitude));
    setResolving(false);
  }, []);

  // Leaflet needs a mounted node, so build the map once the modal is open.
  useEffect(() => {
    if (!open || mapRef.current || !mapNode.current) return undefined;

    const start = {
      latitude: Number(initial?.latitude) || LAHORE.latitude,
      longitude: Number(initial?.longitude) || LAHORE.longitude,
    };
    const hasInitial = Boolean(initial?.latitude && initial?.longitude);

    const map = L.map(mapNode.current).setView(
      [start.latitude, start.longitude],
      hasInitial ? 16 : 12,
    );
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    const marker = L.marker([start.latitude, start.longitude], {
      icon: ICON,
      draggable: true,
    }).addTo(map);

    mapRef.current = map;
    markerRef.current = marker;

    map.on("click", (e) => placePin(e.latlng.lat, e.latlng.lng));
    marker.on("dragend", () => {
      const { lat, lng } = marker.getLatLng();
      placePin(lat, lng);
    });

    if (hasInitial) {
      setPoint(start);
      setAddress(initial.address || "");
      if (!initial.address) placePin(start.latitude, start.longitude);
    }

    // The modal animates in, so measure again once it has settled.
    const timer = setTimeout(() => map.invalidateSize(), 220);

    return () => {
      clearTimeout(timer);
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [open, initial, placePin]);

  useEffect(() => {
    if (open) return;
    setQuery("");
    setResults([]);
    setSearched(false);
    setError("");
  }, [open]);

  const runSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    setError("");
    try {
      const found = await searchPlaces(query);
      setResults(found);
      setSearched(true);
      if (found.length) {
        const [first] = found;
        placePin(first.latitude, first.longitude, first.label);
        mapRef.current?.setView([first.latitude, first.longitude], 16);
      }
    } catch (err) {
      setError(err.message || "Could not search for that place.");
    } finally {
      setSearching(false);
    }
  };

  const chooseResult = (result) => {
    placePin(result.latitude, result.longitude, result.label);
    mapRef.current?.setView([result.latitude, result.longitude], 16);
    setResults([]);
    setSearched(false);
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setError("Location lookup isn't supported in this browser.");
      return;
    }
    setError("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        mapRef.current?.setView([latitude, longitude], 16);
        placePin(latitude, longitude);
      },
      () => setError("Could not read your location."),
    );
  };

  return (
    <Modal
      open={open}
      title="Pick location"
      onClose={onClose}
      size="lg"
      footer={
        <>
          <button type="button" className="btn btn-outline" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-role"
            disabled={!point}
            onClick={() => onConfirm({ ...point, address })}
          >
            Use this location
          </button>
        </>
      }
    >
      <div className="picker">
        <form className="picker-search" onSubmit={runSearch}>
          <div className="search-bar">
            <FiSearch />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for a place, area or city"
            />
          </div>
          <button type="submit" className="btn btn-role" disabled={searching}>
            {searching ? "Searching..." : "Search"}
          </button>
          <button
            type="button"
            className="btn btn-outline"
            onClick={useMyLocation}
            title="Use my current location"
          >
            <FiCrosshair />
          </button>
        </form>

        {error && <div className="alert alert-danger">{error}</div>}

        {results.length > 0 && (
          <ul className="picker-results">
            {results.map((result) => (
              <li key={result.id}>
                <button type="button" onClick={() => chooseResult(result)}>
                  <FiMapPin />
                  <span>{result.label}</span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {searched && !results.length && !searching && (
          <p className="muted">No places matched that search.</p>
        )}

        <div className="picker-map" ref={mapNode} />

        <div className="picker-selection">
          <FiMapPin />
          <div>
            <strong>
              {resolving
                ? "Looking up address..."
                : address || "Tap the map or drag the pin to choose a spot"}
            </strong>
            {point && (
              <p className="muted">
                {point.latitude.toFixed(6)}, {point.longitude.toFixed(6)}
              </p>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default LocationPicker;
