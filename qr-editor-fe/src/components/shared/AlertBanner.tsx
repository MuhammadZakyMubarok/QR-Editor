import React from "react";
import { AlertCircle, AlertTriangle, CheckCircle2 } from "lucide-react";

interface AlertBannerProps {
  variant: "warning" | "error" | "success";
  title?: string;
  message: string;
}

export const AlertBanner: React.FC<AlertBannerProps> = ({
  variant,
  title,
  message,
}) => {
  const Icon =
    variant === "success"
      ? CheckCircle2
      : variant === "warning"
      ? AlertTriangle
      : AlertCircle;

  return (
    <div className={`alert-banner alert-${variant}`} role="alert">
      <Icon className="alert-icon" size={18} />
      <div className="alert-content">
        {title && <strong className="alert-title">{title}: </strong>}
        <span>{message}</span>
      </div>
    </div>
  );
};
