import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FiArrowLeft, FiMap, FiMapPin } from "react-icons/fi";
import { managerAPI } from "../../services/api";
import { useToast } from "../../contexts/ToastContext";
import ImageUploader from "../../components/common/ImageUploader";
import LocationPicker from "../../components/common/LocationPicker";
import Loader from "../../components/common/Loader";

const FACILITIES = [
  ["lights", "Floodlights"],
  ["parking", "Parking"],
  ["cafeteria", "Cafeteria"],
  ["coaching", "Coaching available"],
  ["sportsGoods", "Sports goods on site"],
];

const emptyVenue = {
  name: "",
  description: "",
  address: "",
  latitude: "",
  longitude: "",
  images: [],
  facilities: {
    lights: false,
    parking: false,
    cafeteria: false,
    coaching: false,
    sportsGoods: false,
  },
};

const VenueForm = () => {
  const { venueId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const isEdit = !!venueId;

  const [form, setForm] = useState(emptyVenue);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [locating, setLocating] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    managerAPI
      .venue(venueId)
      .then((venue) =>
        setForm({
          name: venue.name || "",
          description: venue.description || "",
          address: venue.location?.address || venue.address || "",
          latitude: venue.location?.latitude ?? "",
          longitude: venue.location?.longitude ?? "",
          images: venue.images || [],
          facilities: { ...emptyVenue.facilities, ...(venue.facilities || {}) },
        }),
      )
      .catch((error) => toast.error(error.message || "Could not load venue."))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [venueId]);

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Location lookup isn't supported in this browser.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((f) => ({
          ...f,
          latitude: pos.coords.latitude.toFixed(6),
          longitude: pos.coords.longitude.toFixed(6),
        }));
        setLocating(false);
        toast.success("Coordinates filled in.");
      },
      () => {
        setLocating(false);
        toast.error("Could not read your location.");
      },
    );
  };

  const applyPickedLocation = ({ latitude, longitude, address }) => {
    setForm((f) => ({
      ...f,
      latitude: latitude.toFixed(6),
      longitude: longitude.toFixed(6),
      // Keep a manually typed address; only fill it when it is still blank.
      address: f.address.trim() || address || "",
    }));
    setPickerOpen(false);
    toast.success("Location set from the map.");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Give the venue a name.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      address: form.address.trim(),
      location: {
        address: form.address.trim(),
        latitude: form.latitude === "" ? undefined : Number(form.latitude),
        longitude: form.longitude === "" ? undefined : Number(form.longitude),
      },
      facilities: form.facilities,
      images: form.images,
    };

    setSaving(true);
    try {
      if (isEdit) {
        await managerAPI.updateVenue(venueId, payload);
        toast.success("Venue updated.");
        navigate(`/manager/venues/${venueId}`);
      } else {
        const res = await managerAPI.createVenue(payload);
        toast.success("Venue created.");
        navigate(`/manager/venues/${res.venue?._id || ""}`);
      }
    } catch (error) {
      toast.error(error.message || "Could not save the venue.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader full label="Loading venue..." />;

  const hasCoords = form.latitude !== "" && form.longitude !== "";

  return (
    <div className="form-page">
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        onClick={() => navigate(-1)}
      >
        <FiArrowLeft /> Back
      </button>

      <div className="page-head" style={{ marginTop: 12 }}>
        <div>
          <h1>{isEdit ? "Edit venue" : "Add a venue"}</h1>
          <p>
            Give players the details they need — photos, location and what the
            ground offers.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="stack">
        <section className="card card-pad">
          <div className="form-grid">
            <div className="field">
              <label htmlFor="venue-name">Venue name *</label>
              <input
                id="venue-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Greenfield Sports Arena"
              />
            </div>

            <div className="field">
              <label htmlFor="venue-desc">Description</label>
              <textarea
                id="venue-desc"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="What makes this venue worth booking?"
              />
            </div>

            <div className="field">
              <label htmlFor="venue-address">Address</label>
              <input
                id="venue-address"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Street, area, city"
              />
              <span className="field-hint">
                This is the address players see in the venue list.
              </span>
            </div>

            <div className="field">
              <label>Map location</label>
              <div className="row wrap">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setPickerOpen(true)}
                >
                  <FiMap />{" "}
                  {hasCoords ? "Change location on map" : "Pick location on map"}
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={useMyLocation}
                  disabled={locating}
                >
                  <FiMapPin />{" "}
                  {locating ? "Locating..." : "Use my current location"}
                </button>
              </div>
              <span className="field-hint">
                {hasCoords
                  ? `Pinned at ${form.latitude}, ${form.longitude}.`
                  : "Search for the ground on the map — coordinates power the \u201Cvenues near me\u201D search for players."}
              </span>
            </div>

            <div className="form-grid form-grid-2">
              <div className="field">
                <label htmlFor="venue-lat">Latitude</label>
                <input
                  id="venue-lat"
                  value={form.latitude}
                  onChange={(e) =>
                    setForm({ ...form, latitude: e.target.value })
                  }
                  placeholder="31.520370"
                />
              </div>
              <div className="field">
                <label htmlFor="venue-lng">Longitude</label>
                <input
                  id="venue-lng"
                  value={form.longitude}
                  onChange={(e) =>
                    setForm({ ...form, longitude: e.target.value })
                  }
                  placeholder="74.358749"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="card card-pad">
          <h2 className="section-title">Facilities</h2>
          <div className="form-grid form-grid-2">
            {FACILITIES.map(([key, label]) => (
              <label className="checkbox-row" key={key}>
                <input
                  type="checkbox"
                  checked={form.facilities[key]}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      facilities: {
                        ...form.facilities,
                        [key]: e.target.checked,
                      },
                    })
                  }
                />
                {label}
              </label>
            ))}
          </div>
        </section>

        <section className="card card-pad">
          <h2 className="section-title">Photos</h2>
          <ImageUploader
            images={form.images}
            onChange={(images) => setForm({ ...form, images })}
            uploadFn={async (file) => {
              const res = await managerAPI.uploadVenueImage(file);
              return res.imageUrl;
            }}
          />
        </section>

        <div className="form-actions">
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => navigate(-1)}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn-role" disabled={saving}>
            {saving ? "Saving..." : isEdit ? "Save changes" : "Create venue"}
          </button>
        </div>
      </form>

      <LocationPicker
        open={pickerOpen}
        initial={{
          latitude: form.latitude,
          longitude: form.longitude,
          address: form.address,
        }}
        onClose={() => setPickerOpen(false)}
        onConfirm={applyPickedLocation}
      />
    </div>
  );
};

export default VenueForm;
