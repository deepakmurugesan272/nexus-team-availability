export default function Toast({ toast, onDismiss }) {
  if (!toast) return null;

  return (
    <div
      className={`toast-container ${toast.type === "error" ? "is-error" : "is-success"}`}
      role="status"
      aria-live="polite"
    >
      <span
        className={`status-dot ${
          toast.type === "error" ? "is-error" : "is-available"
        }`}
        aria-hidden="true"
      />
      <span className="toast-message">{toast.message}</span>
      <button
        type="button"
        className="toast-dismiss"
        onClick={onDismiss}
        aria-label="Dismiss notification"
      >
        ×
      </button>
    </div>
  );
}
