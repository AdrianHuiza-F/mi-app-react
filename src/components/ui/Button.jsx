import React from "react";
import "./ui.css"; // Opcional: puedes poner sus estilos aquí o en App.css

export default function Button({
  children,
  variant = "primary",
  onClick,
  disabled,
  type = "button",
  className = "",
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`ui-btn ui-btn-${variant} ${className}`}
    >
      {children}
    </button>
  );
}
