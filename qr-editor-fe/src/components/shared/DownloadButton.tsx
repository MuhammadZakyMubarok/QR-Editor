import React, { useCallback } from "react";
import { Download } from "lucide-react";

interface DownloadButtonProps {
  filename: string;
  dataUrl?: string;
  blob?: Blob;
  label?: string;
  variant?: "primary" | "success";
  disabled?: boolean;
}

export const DownloadButton: React.FC<DownloadButtonProps> = ({
  filename,
  dataUrl,
  blob,
  label = "Unduh Hasil",
  variant = "success",
  disabled = false,
}) => {
  const handleDownload = useCallback(() => {
    if (disabled) return;

    const anchor = document.createElement("a");
    anchor.download = filename;

    if (blob) {
      const objectUrl = URL.createObjectURL(blob);
      anchor.href = objectUrl;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
      return;
    }

    if (dataUrl) {
      anchor.href = dataUrl;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
    }
  }, [blob, dataUrl, disabled, filename]);

  return (
    <button
      type="button"
      onClick={handleDownload}
      disabled={disabled || (!dataUrl && !blob)}
      className={`btn btn-${variant}`}
    >
      <Download size={16} />
      <span>{label}</span>
    </button>
  );
};
