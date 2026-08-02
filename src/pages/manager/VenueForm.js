import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FiArrowLeft, FiMapPin } from "react-icons/fi";
import { managerAPI } from "../../services/api";
import { useToast } from "../../contexts/ToastContext";
import ImageUploader from "../../components/common/ImageUploader";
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

  return (
    <div>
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

      <form onSubmit={handleSubmit} className="stack" style={{ maxWidth: 780 }}>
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

            <button
              type="button"
              className="btn btn-outline btn-sm"
              style={{ alignSelf: "flex-start" }}
              onClick={useMyLocation}
              disabled={locating}
            >
              <FiMapPin /> {locating ? "Locating..." : "Use my current location"}
            </button>
            <span className="field-hint">
              Coordinates power the &quot;venues near me&quot; search for players.
            </span>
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
    </div>
  );
};

export default VenueForm;
