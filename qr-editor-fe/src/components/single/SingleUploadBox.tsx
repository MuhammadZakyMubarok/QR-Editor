import React, { useCallback, useRef, useState } from "react";
import { Image as ImageIcon, Upload } from "lucide-react";
import type { ImageDimensions } from "../../hooks/useSingleQrEditor";

interface SingleUploadBoxProps {
  file: File | null;
  naturalSize: ImageDimensions | null;
  onSelectFile: (file: File | null) => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const SingleUploadBox: React.FC<SingleUploadBoxProps> = ({
  file,
  naturalSize,
  onSelectFile,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] ?? null;
    onSelectFile(selected);
    // Reset nilai input agar file yang sama bisa dipilih ulang setelah tombol Bersihkan
    e.target.value = "";
  };

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);
      const dropped = e.dataTransfer.files?.[0] ?? null;
      if (dropped) {
        onSelectFile(dropped);
      }
    },
    [onSelectFile]
  );

  return (
    <div className="field-group">
      <label className="field-label">1. Gambar QR Code Mentah</label>
      <div
        className={`dropzone ${isDragging ? "dragging" : ""} ${file ? "has-file" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/jpg,image/bmp,image/webp"
          onChange={handleFileChange}
          className="hidden-input"
        />

        <div className="dropzone-icon">
          {file ? <ImageIcon size={24} /> : <Upload size={24} />}
        </div>

        {!file ? (
          <div className="dropzone-text">
            <strong>Klik untuk memilih gambar QR</strong> atau seret &amp; lepas ke area ini
            <span className="dropzone-hint">
              Mendukung PNG, JPG, JPEG, BMP, WEBP (dimensi bebas, mis. 123×123 px)
            </span>
          </div>
        ) : (
          <div className="dropzone-text">
            <strong className="file-selected-name">{file.name}</strong>
            <span className="dropzone-hint">
              Ukuran berkas: {formatBytes(file.size)}
              {naturalSize
                ? ` • Dimensi Asli: ${naturalSize.width} × ${naturalSize.height} px`
                : ""}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
