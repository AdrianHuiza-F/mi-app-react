import React from "react";
import { CheckCircle, AlertCircle, X } from "lucide-react";

export default function Toast({ message, type, onClose }) {
  if (!message) return null;

  const isError = type === "error";

  return (
    <div
      className={`toast-container ${isError ? "toast-error" : "toast-success"}`}
    >
      <div className="toast-icon">
        {isError ? <AlertCircle size={20} /> : <CheckCircle size={20} />}
      </div>
      <p className="toast-message">{message}</p>
      <button
        className="toast-close"
        onClick={onClose}
        aria-label="Cerrar notificación"
      >
        <X size={16} />
      </button>
    </div>
  );
}
