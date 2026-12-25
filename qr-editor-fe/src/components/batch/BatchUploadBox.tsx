import React, { useCallback, useRef, useState } from "react";
import { FileArchive, Image as ImageIcon, Play, RotateCcw, Upload, X } from "lucide-react";

interface BatchUploadBoxProps {
  files: File[];
  uppercase: boolean;
  onUppercaseChange: (val: boolean) => void;
  isProcessing: boolean;
  onAddFiles: (files: FileList | File[]) => void;
  onRemoveFile: (index: number) => void;
  onClearBatch: () => void;
  onSubmitBatch: () => void;
}

export const BatchUploadBox: React.FC<BatchUploadBoxProps> = ({
  files,
  uppercase,
  onUppercaseChange,
  isProcessing,
  onAddFiles,
  onRemoveFile,
  onClearBatch,
  onSubmitBatch,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onAddFiles(e.target.files);
    }
    e.target.value = "";
  };

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        onAddFiles(e.dataTransfer.files);
      }
    },
    [onAddFiles]
  );

  return (
    <div className="controls-stack">
      <div className="field-group">
        <label className="field-label">
          Pilih Banyak Gambar QR sekaligus atau 1 Arsip .ZIP
        </label>
        <div
          className={`dropzone ${isDragging ? "dragging" : ""} ${files.length > 0 ? "has-file" : ""}`}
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
            multiple
            accept="image/png,image/jpeg,image/jpg,image/bmp,image/webp,.zip"
            onChange={handleFileChange}
            className="hidden-input"
          />
          <div className="dropzone-icon">
            <Upload size={24} />
          </div>
          <div className="dropzone-text">
            <strong>Klik untuk memilih beberapa file QR / ZIP</strong> atau seret ke sini
            <span className="dropzone-hint">
              Nama masing-masing file otomatis dijadikan label teks di atas QR
            </span>
          </div>
        </div>
      </div>

      {files.length > 0 && (
        <div className="batch-queue-box">
          <div className="batch-queue-header">
            <span>
              Antrean Siap Proses: <strong>{files.length} berkas</strong>
            </span>
          </div>
          <ul className="batch-file-list">
            {files.map((f, idx) => {
              const isZip = f.name.toLowerCase().endsWith(".zip");
              return (
                <li key={`${f.name}-${idx}`} className="batch-file-item">
                  <span className="batch-file-info">
                    {isZip ? <FileArchive size={15} /> : <ImageIcon size={15} />}
                    <span className="batch-file-name">{f.name}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemoveFile(idx)}
                    className="icon-remove-btn"
                    title="Hapus dari antrean"
                  >
                    <X size={14} />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <label className="checkbox-row">
        <input
          type="checkbox"
          checked={uppercase}
          onChange={(e) => onUppercaseChange(e.target.checked)}
        />
        <span>Otomatis ubah semua label menjadi huruf KAPITAL</span>
      </label>

      <div className="action-bar">
        <button
          type="button"
          onClick={onSubmitBatch}
          disabled={isProcessing || files.length === 0}
          className="btn btn-primary"
        >
          <Play size={16} />
          <span>{isProcessing ? "Memproses Batch..." : "Proses Batch"}</span>
        </button>

        <button
          type="button"
          onClick={onClearBatch}
          disabled={isProcessing}
          className="btn btn-secondary"
        >
          <RotateCcw size={16} />
          <span>Bersihkan Batch</span>
        </button>
      </div>
    </div>
  );
};
