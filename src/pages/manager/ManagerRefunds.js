import React, { useCallback, useEffect, useState } from "react";
import { FiRotateCcw } from "react-icons/fi";
import { refundAPI } from "../../services/api";
import { useToast } from "../../contexts/ToastContext";
import { formatDateTime, money, titleCase } from "../../utils/format";
import StatusBadge from "../../components/common/StatusBadge";
import Loader from "../../components/common/Loader";
import EmptyState from "../../components/common/EmptyState";
import Modal from "../../components/common/Modal";
import "./ManagerRefunds.css";

const TABS = ["PENDING", "APPROVED", "REJECTED", "COMPLETED"];

const ManagerRefunds = () => {
  const { toast } = useToast();

  const [refunds, setRefunds] = useState([]);
  const [tab, setTab] = useState("PENDING");
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(null);
  const [decision, setDecision] = useState("APPROVED");
  const [response, setResponse] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await refundAPI.managerList();
      setRefunds(data?.refunds || []);
    } catch (error) {
      toast.error(error.message || "Could not load refund requests.");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const visible = refunds.filter((r) => r.status === tab);

  const openReview = (refund, initial) => {
    setActive(refund);
    setDecision(initial);
    setResponse("");
  };

  const submit = async () => {
    setBusy(true);
    try {
      await refundAPI.updateStatus(active._id, decision, response.trim());
      toast.success(
        decision === "APPROVED"
          ? "Refund approved."
          : `Refund marked as ${titleCase(decision).toLowerCase()}.`,
      );
      setActive(null);
      await load();
    } catch (error) {
      toast.error(error.message || "Could not update the refund.");
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Loader full label="Loading refunds..." />;

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Refund requests</h1>
          <p>Review claims from players whose bookings didn&apos;t go ahead.</p>
        </div>
      </div>

      <div className="tabs">
        {TABS.map((t) => {
          const count = refunds.filter((r) => r.status === t).length;
          return (
            <button
              key={t}
              type="button"
              className={`tab ${tab === t ? "active" : ""}`}
              onClick={() => setTab(t)}
            >
              {titleCase(t)}
              {count > 0 && <span className="tab-count">{count}</span>}
            </button>
          );
        })}
      </div>

      {visible.length ? (
        <div className="stack">
          {visible.map((refund) => (
            <div className="refund-card card" key={refund._id}>
              <div className="refund-card-main">
                <div className="row-between wrap">
                  <div>
                    <strong>{refund.user?.name || "Player"}</strong>
                    <p className="muted">
                      {refund.venue?.name || "Venue"} ·{" "}
                      {formatDateTime(refund.createdAt)}
                    </p>
                  </div>
                  <StatusBadge status={refund.status} />
                </div>

                <p className="refund-card-reason">{refund.reason}</p>

                <div className="refund-card-account">
                  <span>
                    {titleCase(refund.accountDetails?.accountType)} ·{" "}
                    {refund.accountDetails?.accountNumber}
                  </span>
                  <span>{refund.accountDetails?.accountHolderName}</span>
                </div>

                {refund.adminResponse && (
                  <p className="refund-card-response">
                    Your response: {refund.adminResponse}
                  </p>
                )}
              </div>

              <div className="refund-card-side">
                <span className="refund-card-amount">
                  {money(refund.amount)}
                </span>
                {refund.status === "PENDING" && (
                  <div className="row wrap">
                    <button
                      type="button"
                      className="btn btn-red btn-sm"
                      onClick={() => openReview(refund, "REJECTED")}
                    >
                      Reject
                    </button>
                    <button
                      type="button"
                      className="btn btn-green btn-sm"
                      onClick={() => openReview(refund, "APPROVED")}
                    >
                      Approve
                    </button>
                  </div>
                )}
                {refund.status === "APPROVED" && (
                  <button
                    type="button"
                    className="btn btn-role btn-sm"
                    onClick={() => openReview(refund, "COMPLETED")}
                  >
                    Mark as paid
                  </button>
                )}
                {refund.proofImage && (
                  <a
                    href={refund.proofImage}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-outline btn-sm"
                  >
                    View proof
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<FiRotateCcw />}
          title={`No ${titleCase(tab).toLowerCase()} refunds`}
          description="Requests appear here when a player claims money back."
        />
      )}

      <Modal
        open={!!active}
        title={
          decision === "APPROVED"
            ? "Approve refund"
            : decision === "COMPLETED"
              ? "Mark refund as paid"
              : "Reject refund"
        }
        onClose={() => setActive(null)}
        size="sm"
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setActive(null)}
            >
              Cancel
            </button>
            <button
              type="button"
              className={`btn ${decision === "REJECTED" ? "btn-red" : "btn-green"}`}
              onClick={submit}
              disabled={busy}
            >
              {busy ? "Saving..." : "Confirm"}
            </button>
          </>
        }
      >
        <p style={{ fontSize: 14, marginBottom: 14 }}>
          {money(active?.amount)} to {active?.user?.name} via{" "}
          {titleCase(active?.accountDetails?.accountType)}{" "}
          {active?.accountDetails?.accountNumber}.
        </p>
        <div className="field">
          <label htmlFor="refund-response">Message to the player</label>
          <textarea
            id="refund-response"
            value={response}
            onChange={(e) => setResponse(e.target.value)}
            placeholder={
              decision === "REJECTED"
                ? "Explain why this refund can't be issued."
                : "Optional note, e.g. transfer reference."
            }
          />
        </div>
      </Modal>
    </div>
  );
};

export default ManagerRefunds;
