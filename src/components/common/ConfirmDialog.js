import React from "react";
import Modal from "./Modal";

const ConfirmDialog = ({
  open,
  title = "Are you sure?",
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  danger = false,
  busy = false,
  onConfirm,
  onClose,
}) => (
  <Modal
    open={open}
    title={title}
    onClose={onClose}
    size="sm"
    footer={
      <>
        <button type="button" className="btn btn-outline" onClick={onClose}>
          {cancelLabel}
        </button>
        <button
          type="button"
          className={`btn ${danger ? "btn-red" : "btn-role"}`}
          onClick={onConfirm}
          disabled={busy}
        >
          {busy ? "Working..." : confirmLabel}
        </button>
      </>
    }
  >
    <p style={{ fontSize: 14, lineHeight: 1.6 }}>{message}</p>
  </Modal>
);

export default ConfirmDialog;
