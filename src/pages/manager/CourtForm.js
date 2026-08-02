import React, { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import { courtAPI, managerAPI } from "../../services/api";
import { useToast } from "../../contexts/ToastContext";
import { titleCase } from "../../utils/format";
import ImageUploader from "../../components/common/ImageUploader";
import Loader from "../../components/common/Loader";

const SPORTS = ["football", "cricket", "badminton", "tennis", "basketball"];
const METHODS = ["cash", "easypaisa", "jazzcash", "bank"];

const emptyCourt = {
  name: "",
  sportType: "football",
  length: "",
  width: "",
  pricePerSlot: "",
  paymentMethods: ["cash"],
  accountDetails: {
    bankName: "",
    accountTitle: "",
    accountNumber: "",
    easypaisaNumber: "",
    jazzcashNumber: "",
  },
  images: [],
};

const CourtForm = () => {
  const { courtId } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const isEdit = !!courtId;
  const venueId = params.get("venueId");

  const [form, setForm] = useState(emptyCourt);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    courtAPI
      .get(courtId)
      .then((court) =>
        setForm({
          name: court.name || "",
          sportType: (court.sportType || "football").toLowerCase(),
          length: court.dimensions?.length ?? "",
          width: court.dimensions?.width ?? "",
          pricePerSlot: court.pricePerSlot ?? "",
          paymentMethods: court.paymentMethods?.length
            ? court.paymentMethods
            : ["cash"],
          accountDetails: {
            ...emptyCourt.accountDetails,
            ...(court.accountDetails || {}),
          },
          images: court.images || [],
        }),
      )
      .catch((error) => toast.error(error.message || "Could not load court."))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courtId]);

  const toggleMethod = (method) => {
    setForm((f) => {
      const has = f.paymentMethods.includes(method);
      const next = has
        ? f.paymentMethods.filter((m) => m !== method)
        : [...f.paymentMethods, method];
      return { ...f, paymentMethods: next.length ? next : ["cash"] };
    });
  };

  const setAccount = (key) => (e) =>
    setForm((f) => ({
      ...f,
      accountDetails: { ...f.accountDetails, [key]: e.target.value },
    }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error("Give the court a name.");
    if (!form.length || !form.width)
      return toast.error("Enter the court dimensions.");
    if (!form.pricePerSlot) return toast.error("Set an hourly price.");
    if (!isEdit && !venueId)
      return toast.error("No venue selected for this court.");

    const length = Number(form.length);
    const width = Number(form.width);

    const payload = {
      name: form.name.trim(),
      sportType: form.sportType,
      dimensions: { length, width, totalArea: length * width },
      pricePerSlot: Number(form.pricePerSlot),
      paymentMethods: form.paymentMethods,
      accountDetails: form.accountDetails,
      images: form.images,
    };

    setSaving(true);
    try {
      if (isEdit) {
        await managerAPI.updateCourt(courtId, payload);
        toast.success("Court updated.");
      } else {
        await managerAPI.createCourt({ ...payload, venueId });
        toast.success("Court added.");
      }
      navigate(venueId ? `/manager/venues/${venueId}` : "/manager/venues");
    } catch (error) {
      toast.error(error.message || "Could not save the court.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader full label="Loading court..." />;

  const needsBank = form.paymentMethods.includes("bank");
  const needsEasypaisa = form.paymentMethods.includes("easypaisa");
  const needsJazzcash = form.paymentMethods.includes("jazzcash");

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
          <h1>{isEdit ? "Edit court" : "Add a court"}</h1>
          <p>Courts are what players actually book, hour by hour.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="stack" style={{ maxWidth: 780 }}>
        <section className="card card-pad">
          <div className="form-grid">
            <div className="form-grid form-grid-2">
              <div className="field">
                <label htmlFor="court-name">Court name *</label>
                <input
                  id="court-name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Court A"
                />
              </div>
              <div className="field">
                <label htmlFor="court-sport">Sport *</label>
                <select
                  id="court-sport"
                  value={form.sportType}
                  onChange={(e) =>
                    setForm({ ...form, sportType: e.target.value })
                  }
                >
                  {SPORTS.map((s) => (
                    <option key={s} value={s}>
                      {titleCase(s)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-grid form-grid-2">
              <div className="field">
                <label htmlFor="court-length">Length (ft) *</label>
                <input
                  id="court-length"
                  type="number"
                  min="1"
                  value={form.length}
                  onChange={(e) => setForm({ ...form, length: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="court-width">Width (ft) *</label>
                <input
                  id="court-width"
                  type="number"
                  min="1"
                  value={form.width}
                  onChange={(e) => setForm({ ...form, width: e.target.value })}
                />
              </div>
            </div>

            <div className="field" style={{ maxWidth: 240 }}>
              <label htmlFor="court-price">Price per hour (PKR) *</label>
              <input
                id="court-price"
                type="number"
                min="0"
                value={form.pricePerSlot}
                onChange={(e) =>
                  setForm({ ...form, pricePerSlot: e.target.value })
                }
              />
            </div>
          </div>
        </section>

        <section className="card card-pad">
          <h2 className="section-title">Accepted payment methods</h2>
          <div className="chip-group">
            {METHODS.map((m) => (
              <button
                type="button"
                key={m}
                className={`chip ${form.paymentMethods.includes(m) ? "active" : ""}`}
                onClick={() => toggleMethod(m)}
              >
                {titleCase(m)}
              </button>
            ))}
          </div>

          {(needsBank || needsEasypaisa || needsJazzcash) && (
            <>
              <div className="divider" />
              <h3 className="section-title">Account details</h3>
              <p className="field-hint" style={{ marginBottom: 14 }}>
                Shown to customers when they submit payment proof.
              </p>
              <div className="form-grid form-grid-2">
                {needsEasypaisa && (
                  <div className="field">
                    <label htmlFor="acc-ep">EasyPaisa number</label>
                    <input
                      id="acc-ep"
                      value={form.accountDetails.easypaisaNumber}
                      onChange={setAccount("easypaisaNumber")}
                      placeholder="03xxxxxxxxx"
                    />
                  </div>
                )}
                {needsJazzcash && (
                  <div className="field">
                    <label htmlFor="acc-jc">JazzCash number</label>
                    <input
                      id="acc-jc"
                      value={form.accountDetails.jazzcashNumber}
                      onChange={setAccount("jazzcashNumber")}
                      placeholder="03xxxxxxxxx"
                    />
                  </div>
                )}
                {needsBank && (
                  <>
                    <div className="field">
                      <label htmlFor="acc-bank">Bank name</label>
                      <input
                        id="acc-bank"
                        value={form.accountDetails.bankName}
                        onChange={setAccount("bankName")}
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="acc-num">Account number / IBAN</label>
                      <input
                        id="acc-num"
                        value={form.accountDetails.accountNumber}
                        onChange={setAccount("accountNumber")}
                      />
                    </div>
                  </>
                )}
                <div className="field">
                  <label htmlFor="acc-title">Account title</label>
                  <input
                    id="acc-title"
                    value={form.accountDetails.accountTitle}
                    onChange={setAccount("accountTitle")}
                    placeholder="Name on the account"
                  />
                </div>
              </div>
            </>
          )}
        </section>

        <section className="card card-pad">
          <h2 className="section-title">Photos</h2>
          <ImageUploader
            images={form.images}
            onChange={(images) => setForm({ ...form, images })}
            uploadFn={async (file) => {
              const res = await managerAPI.uploadCourtImage(file);
              return res.imageUrl;
            }}
            max={4}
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
            {saving ? "Saving..." : isEdit ? "Save changes" : "Add court"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CourtForm;
