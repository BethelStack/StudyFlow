import { AlertTriangle, X } from "lucide-react";
import "./Modal.css";

function ConfirmModal({
  isOpen,
  title = "Confirm action",
  message,
  confirmLabel = "Delete",
  loading = false,
  onConfirm,
  onCancel,
}) {
  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget && !loading) onCancel();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="modal-card modal-card-sm">
        <div className="modal-header">
          <h2 id="confirm-modal-title" className="modal-title">
            {title}
          </h2>
          <button
            type="button"
            className="btn-icon"
            onClick={onCancel}
            disabled={loading}
            aria-label="Close confirmation dialog"
          >
            <X size={18} />
          </button>
        </div>
        <div className="modal-body">
          <div className="confirm-icon-wrap">
            <AlertTriangle size={22} />
          </div>
          <p className="confirm-message">{message}</p>
        </div>
        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? "Deleting..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;
