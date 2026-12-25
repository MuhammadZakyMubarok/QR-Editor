import React from "react";
import { FileText, RotateCcw, Wand2 } from "lucide-react";

interface LabelControlsProps {
  labelText: string;
  onLabelChange: (val: string) => void;
  uppercase: boolean;
  onUppercaseChange: (val: boolean) => void;
  hasFile: boolean;
  onFillFromFilename: () => void;
  isProcessing: boolean;
  onEdit: () => void;
  onReset: () => void;
}

export const LabelControls: React.FC<LabelControlsProps> = ({
  labelText,
  onLabelChange,
  uppercase,
  onUppercaseChange,
  hasFile,
  onFillFromFilename,
  isProcessing,
  onEdit,
  onReset,
}) => {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !isProcessing) {
      e.preventDefault();
      onEdit();
    }
  };

  return (
    <div className="controls-stack">
      <div className="field-group">
        <div className="label-row-header">
          <label htmlFor="qr-label-text" className="field-label">
            2. Nama Label (Tampil di Atas QR)
          </label>
          {hasFile && (
            <button
              type="button"
              onClick={onFillFromFilename}
              className="link-action-btn"
              title="Isi otomatis dari nama berkas gambar yang diunggah"
            >
              <FileText size={13} />
              <span>Gunakan nama file</span>
            </button>
          )}
        </div>

        <input
          id="qr-label-text"
          type="text"
          value={labelText}
          onChange={(e) => onLabelChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Contoh: SARI RUKMA SABTU"
          className="text-input"
          autoComplete="off"
        />
      </div>

      <label className="checkbox-row">
        <input
          type="checkbox"
          checked={uppercase}
          onChange={(e) => onUppercaseChange(e.target.checked)}
        />
        <span>Otomatis ubah menjadi huruf KAPITAL semua</span>
      </label>

      <div className="action-bar">
        <button
          type="button"
          onClick={onEdit}
          disabled={isProcessing}
          className="btn btn-primary"
        >
          <Wand2 size={16} />
          <span>{isProcessing ? "Memproses..." : "Edit"}</span>
        </button>

        <button
          type="button"
          onClick={onReset}
          disabled={isProcessing}
          className="btn btn-secondary"
        >
          <RotateCcw size={16} />
          <span>Bersihkan</span>
        </button>
      </div>
    </div>
  );
};
