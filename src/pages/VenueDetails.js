import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAdmin } from "../contexts/AdminContext";
import apiService from "../services/apiService";
import {
  FiMapPin,
  FiInfo,
  FiCalendar,
  FiUser,
  FiImage,
  FiArrowLeft,
  FiSun,
  FiCoffee,
  FiDroplet,
  FiGrid,
  FiX,
  FiDollarSign,
  FiMaximize,
  FiFileText,
  FiClock,
  FiActivity,
  FiUsers,
  FiCreditCard,
  FiSmartphone,
} from "react-icons/fi";
import "./VenueDetails.css";

function VenueDetails() {
  const { venueId } = useParams();
  const navigate = useNavigate();
  const { token } = useAdmin();
  const [venue, setVenue] = useState(null);
  const [courts, setCourts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);

  useEffect(() => {
    fetchVenueDetails();
    fetchVenueCourts();
  }, [venueId]);

  const fetchVenueDetails = async () => {
    try {
      const data = await apiService.get(`/api/venues/${venueId}`, token);
      setVenue(data);
      console.log("Venue data:", data);
    } catch (error) {
      console.error("Error fetching venue:", error);
    }
  };

  const fetchVenueCourts = async () => {
    try {
      // Using the correct endpoint from your courtRoutes.js
      const courtsData = await apiService.get(
        `/api/courts/venue/${venueId}`,
        token,
      );
      setCourts(courtsData);
      console.log("Courts data:", courtsData);
    } catch (error) {
      console.error("Error fetching courts:", error);
    } finally {
      setLoading(false);
    }
  };

  const getImageUrl = (imagePath) => {
    if (!imagePath) return null;
    if (imagePath.startsWith("http")) return imagePath;
    if (imagePath.startsWith("data:")) return imagePath;
    return `http://10.26.142.68:5000${imagePath}`;
  };

  const getSportTypeIcon = (sportType) => {
    const sport = sportType?.toLowerCase();
    switch (sport) {
      case "cricket":
        return "🏏";
      case "football":
        return "⚽";
      case "tennis":
        return "🎾";
      case "badminton":
        return "🏸";
      case "basketball":
        return "🏀";
      default:
        return "🏅";
    }
  };

  const formatSportType = (sportType) => {
    if (!sportType) return "Not specified";
    return sportType.charAt(0).toUpperCase() + sportType.slice(1);
  };

  if (loading) {
    return <div className="venue-details">Loading venue details...</div>;
  }

  if (!venue) {
    return (
      <div className="venue-details">
        <div className="venue-details-header">
          <button className="back-btn" onClick={() => navigate(-1)}>
            <FiArrowLeft /> Back to Managers
          </button>
          <h1>Venue not found</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="venue-details">
      <div className="venue-details-header">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <FiArrowLeft /> Back to Managers
        </button>
        <h1>{venue.name}</h1>
      </div>

      {/* Venue Images Gallery */}
      <div className="venue-gallery">
        <h3>
          <FiImage /> Venue Images ({venue.images?.length || 0})
        </h3>
        <div className="gallery-grid">
          {venue.images && venue.images.length > 0 ? (
            venue.images.map((img, index) => (
              <div
                key={index}
                className="gallery-image"
                onClick={() => setSelectedImage(getImageUrl(img))}
              >
                <img
                  src={getImageUrl(img)}
                  alt={`${venue.name} ${index + 1}`}
                  onError={(e) => {
                    e.target.src =
                      "https://via.placeholder.com/200x150?text=No+Image";
                  }}
                />
              </div>
            ))
          ) : (
            <div className="gallery-image-placeholder">
              <div className="placeholder-content">
                <FiImage size={48} />
                <p>No images available</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Image Modal */}
      {selectedImage && (
        <div className="image-modal" onClick={() => setSelectedImage(null)}>
          <div className="image-modal-content">
            <button
              className="modal-close"
              onClick={() => setSelectedImage(null)}
            >
              <FiX />
            </button>
            <img src={selectedImage} alt="Full size" />
          </div>
        </div>
      )}

      {/* Venue Info */}
      <div className="venue-info-section">
        <div className="info-card">
          <h3>
            <FiInfo /> Venue Information
          </h3>
          <div className="info-grid">
            <div className="info-row">
              <strong>Description:</strong>
              <p>{venue.description || "No description available"}</p>
            </div>
            <div className="info-row">
              <strong>
                <FiMapPin /> Address:
              </strong>
              <p>
                {venue.address ||
                  venue.location?.address ||
                  "No address provided"}
              </p>
            </div>
            <div className="info-row">
              <strong>
                <FiCalendar /> Created:
              </strong>
              <p>{new Date(venue.createdAt).toLocaleDateString()}</p>
            </div>
            <div className="info-row">
              <strong>
                <FiUser /> Manager:
              </strong>
              <p>{venue.manager?.name || "Unknown"}</p>
            </div>
            {venue.location?.latitude && venue.location?.longitude && (
              <div className="info-row">
                <strong>Coordinates:</strong>
                <p>
                  Lat: {venue.location.latitude}, Lng:{" "}
                  {venue.location.longitude}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Facilities */}
        <div className="facilities-card">
          <h3>Facilities</h3>
          <div className="facilities-grid">
            {venue.facilities?.lights && (
              <div className="facility-item">
                <FiSun /> Lights
              </div>
            )}
            {venue.facilities?.parking && (
              <div className="facility-item">🅿️ Parking</div>
            )}
            {venue.facilities?.cafeteria && (
              <div className="facility-item">
                <FiCoffee /> Cafeteria
              </div>
            )}
            {venue.facilities?.coaching && (
              <div className="facility-item">
                <FiUser /> Coaching Available
              </div>
            )}
            {venue.facilities?.sportsGoods && (
              <div className="facility-item">
                <FiGrid /> Sports Goods Shop
              </div>
            )}
          </div>
          {(!venue.facilities ||
            Object.values(venue.facilities).every((v) => v === false)) && (
            <p className="no-facilities">No facilities information available</p>
          )}
        </div>
      </div>

      {/* Courts Section */}
      <div className="courts-section">
        <h3>Courts ({courts.length})</h3>
        {courts.length === 0 ? (
          <div className="no-courts">
            <p>🏸 No courts available for this venue</p>
            <p className="no-courts-sub">Courts will appear here once added</p>
          </div>
        ) : (
          <div className="courts-grid">
            {courts.map((court) => (
              <div key={court._id} className="court-card">
                <div className="court-header">
                  <div className="court-title">
                    <span className="sport-icon">
                      {getSportTypeIcon(court.sportType)}
                    </span>
                    <h4>{court.name}</h4>
                  </div>
                  <span
                    className={`court-status ${court.isActive ? "active" : "inactive"}`}
                  >
                    {court.isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                {/* Court Images */}
                {court.images && court.images.length > 0 && (
                  <div className="court-images">
                    {court.images.map((img, idx) => (
                      <img
                        key={idx}
                        src={getImageUrl(img)}
                        alt={`${court.name}`}
                        className="court-thumbnail"
                        onClick={() => setSelectedImage(getImageUrl(img))}
                        onError={(e) => {
                          e.target.src =
                            "https://via.placeholder.com/80x80?text=No+Image";
                        }}
                      />
                    ))}
                  </div>
                )}

                {/* Court Details */}
                <div className="court-details">
                  <div className="detail-row">
                    <FiActivity className="detail-icon" />
                    <strong>Sport Type:</strong>
                    <span>{formatSportType(court.sportType)}</span>
                  </div>

                  {/* Dimensions */}
                  {court.dimensions && (
                    <div className="dimensions-section">
                      <strong>Dimensions:</strong>
                      <div className="dimensions-grid">
                        {court.dimensions.length && (
                          <div className="dimension-item">
                            <FiMaximize />
                            <span>Length: {court.dimensions.length}m</span>
                          </div>
                        )}
                        {court.dimensions.width && (
                          <div className="dimension-item">
                            <FiMaximize />
                            <span>Width: {court.dimensions.width}m</span>
                          </div>
                        )}
                        {court.dimensions.totalArea && (
                          <div className="dimension-item">
                            <FiMaximize />
                            <span>
                              Total Area: {court.dimensions.totalArea} sqm
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Pricing */}
                  <div className="pricing-section">
                    <strong>Pricing:</strong>
                    <div className="pricing-grid">
                      {court.pricePerSlot && (
                        <div className="price-item">
                          <FiDollarSign />
                          <span>Price per Slot: PKR {court.pricePerSlot}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Payment Methods */}
                  {court.paymentMethods && court.paymentMethods.length > 0 && (
                    <div className="payment-section">
                      <strong>Payment Methods:</strong>
                      <div className="payment-methods">
                        {court.paymentMethods.includes("cash") && (
                          <span className="payment-badge">💵 Cash</span>
                        )}
                        {court.paymentMethods.includes("easypaisa") && (
                          <span className="payment-badge">📱 Easypaisa</span>
                        )}
                        {court.paymentMethods.includes("jazzcash") && (
                          <span className="payment-badge">📱 JazzCash</span>
                        )}
                        {court.paymentMethods.includes("bank") && (
                          <span className="payment-badge">
                            🏦 Bank Transfer
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Account Details for selected payment methods */}
                  {court.accountDetails && (
                    <div className="account-details">
                      <strong>Account Details:</strong>
                      <div className="account-info">
                        {court.accountDetails.bankName && (
                          <p>
                            <strong>Bank:</strong>{" "}
                            {court.accountDetails.bankName}
                          </p>
                        )}
                        {court.accountDetails.accountTitle && (
                          <p>
                            <strong>Account Title:</strong>{" "}
                            {court.accountDetails.accountTitle}
                          </p>
                        )}
                        {court.accountDetails.accountNumber && (
                          <p>
                            <strong>Account Number:</strong>{" "}
                            {court.accountDetails.accountNumber}
                          </p>
                        )}
                        {court.accountDetails.easypaisaNumber && (
                          <p>
                            <strong>Easypaisa:</strong>{" "}
                            {court.accountDetails.easypaisaNumber}
                          </p>
                        )}
                        {court.accountDetails.jazzcashNumber && (
                          <p>
                            <strong>JazzCash:</strong>{" "}
                            {court.accountDetails.jazzcashNumber}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default VenueDetails;
