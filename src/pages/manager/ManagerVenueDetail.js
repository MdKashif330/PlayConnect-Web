import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  FiArrowLeft,
  FiCalendar,
  FiEdit2,
  FiImage,
  FiMapPin,
  FiPlus,
  FiTrash2,
} from "react-icons/fi";
import { courtAPI, managerAPI } from "../../services/api";
import { useToast } from "../../contexts/ToastContext";
import { getImageUrl } from "../../config";
import { money, titleCase } from "../../utils/format";
import Loader from "../../components/common/Loader";
import EmptyState from "../../components/common/EmptyState";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import "./ManagerVenueDetail.css";

const ManagerVenueDetail = () => {
  const { venueId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [venue, setVenue] = useState(null);
  const [courts, setCourts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteVenueOpen, setDeleteVenueOpen] = useState(false);
  const [courtToDelete, setCourtToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const [venueData, courtData] = await Promise.all([
        managerAPI.venue(venueId),
        courtAPI.byVenue(venueId).catch(() => []),
      ]);
      setVenue(venueData);
      setCourts(Array.isArray(courtData) ? courtData : []);
    } catch (error) {
      toast.error(error.message || "Could not load this venue.");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [venueId]);

  useEffect(() => {
    load();
  }, [load]);

  const removeVenue = async () => {
    setBusy(true);
    try {
      await managerAPI.deleteVenue(venueId);
      toast.success("Venue deleted.");
      navigate("/manager/venues");
    } catch (error) {
      toast.error(error.message || "Could not delete this venue.");
    } finally {
      setBusy(false);
      setDeleteVenueOpen(false);
    }
  };

  const removeCourt = async () => {
    setBusy(true);
    try {
      await managerAPI.deleteCourt(courtToDelete._id);
      toast.success("Court deleted.");
      setCourtToDelete(null);
      await load();
    } catch (error) {
      toast.error(error.message || "Could not delete this court.");
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Loader full label="Loading venue..." />;
  if (!venue)
    return (
      <EmptyState
        title="Venue not found"
        action={
          <Link to="/manager/venues" className="btn btn-role">
            My venues
          </Link>
        }
      />
    );

  const facilities = Object.entries(venue.facilities || {}).filter(
    ([, on]) => on,
  );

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
          <h1>{venue.name}</h1>
          <p>
            <FiMapPin size={12} />{" "}
            {venue.location?.address || venue.address || "No address set"}
          </p>
        </div>
        <div className="page-head-actions">
          <Link
            to={`/manager/venues/${venueId}/edit`}
            className="btn btn-outline"
          >
            <FiEdit2 /> Edit venue
          </Link>
          <button
            type="button"
            className="btn btn-red"
            onClick={() => setDeleteVenueOpen(true)}
          >
            <FiTrash2 /> Delete
          </button>
        </div>
      </div>

      {venue.images?.length > 0 && (
        <div className="mgr-detail-gallery">
          {venue.images.map((img) => (
            <img key={img} src={getImageUrl(img)} alt="" className="thumb" />
          ))}
        </div>
      )}

      {(venue.description || facilities.length > 0) && (
        <section className="card card-pad" style={{ marginBottom: 24 }}>
          {venue.description && (
            <p className="mgr-detail-desc">{venue.description}</p>
          )}
          {facilities.length > 0 && (
            <>
              {venue.description && <div className="divider" />}
              <div className="chip-group">
                {facilities.map(([key]) => (
                  <span key={key} className="chip active">
                    {titleCase(key)}
                  </span>
                ))}
              </div>
            </>
          )}
        </section>
      )}

      <div className="section-title">
        <h2>Courts ({courts.length})</h2>
        <Link
          to={`/manager/courts/new?venueId=${venueId}`}
          className="btn btn-role btn-sm"
        >
          <FiPlus /> Add court
        </Link>
      </div>

      {courts.length ? (
        <div className="stack">
          {courts.map((court) => (
            <div className="mgr-court card" key={court._id}>
              <div className="mgr-court-media">
                {court.images?.[0] ? (
                  <img src={getImageUrl(court.images[0])} alt="" className="thumb" />
                ) : (
                  <div className="media-placeholder mgr-court-empty">
                    <FiImage size={18} />
                  </div>
                )}
              </div>

              <div className="mgr-court-body">
                <h3>{court.name}</h3>
                <p className="muted">
                  {titleCase(court.sportType)}
                  {court.dimensions?.length
                    ? ` · ${court.dimensions.length}×${court.dimensions.width} ft`
                    : ""}
                </p>
                <div className="chip-group">
                  {(court.paymentMethods || ["cash"]).map((m) => (
                    <span key={m} className="badge badge-neutral">
                      {titleCase(m)}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mgr-court-actions">
                <span className="mgr-court-price">
                  {money(court.pricePerSlot)}
                  <small>/hr</small>
                </span>
                <div className="row wrap">
                  <Link
                    to={`/manager/courts/${court._id}/bookings`}
                    className="btn btn-outline btn-sm"
                  >
                    <FiCalendar /> Bookings
                  </Link>
                  <Link
                    to={`/manager/courts/${court._id}/edit?venueId=${venueId}`}
                    className="btn btn-outline btn-sm"
                  >
                    <FiEdit2 />
                  </Link>
                  <button
                    type="button"
                    className="btn btn-red btn-sm"
                    onClick={() => setCourtToDelete(court)}
                  >
                    <FiTrash2 />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No courts yet"
          description="Players can only book once you've added at least one court."
          action={
            <Link
              to={`/manager/courts/new?venueId=${venueId}`}
              className="btn btn-role"
            >
              <FiPlus /> Add court
            </Link>
          }
        />
      )}

      <ConfirmDialog
        open={deleteVenueOpen}
        title="Delete this venue?"
        message="Venues can only be deleted once all their courts are removed. This cannot be undone."
        confirmLabel="Delete venue"
        danger
        busy={busy}
        onConfirm={removeVenue}
        onClose={() => setDeleteVenueOpen(false)}
      />

      <ConfirmDialog
        open={!!courtToDelete}
        title={`Delete ${courtToDelete?.name}?`}
        message="Existing bookings for this court will remain, but nobody will be able to book it again."
        confirmLabel="Delete court"
        danger
        busy={busy}
        onConfirm={removeCourt}
        onClose={() => setCourtToDelete(null)}
      />
    </div>
  );
};

export default ManagerVenueDetail;
