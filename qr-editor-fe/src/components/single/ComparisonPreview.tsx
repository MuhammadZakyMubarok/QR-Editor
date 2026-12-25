import React from "react";
import type { SingleQrEditResponse } from "../../types/qr";
import { DownloadButton } from "../shared/DownloadButton";
import { AuditSummaryCard } from "./AuditSummaryCard";

interface ComparisonPreviewProps {
  result: SingleQrEditResponse;
}

export const ComparisonPreview: React.FC<ComparisonPreviewProps> = ({
  result,
}) => {
  const { layout, audit, raw_data_url, data_url, filename } = result;

  return (
    <section className="result-section" aria-label="Pratinjau Hasil Edit">
      <AuditSummaryCard layout={layout} audit={audit} />

      <div className="comparison-grid">
        <div className="preview-card">
          <div className="preview-card-header">
            <span className="preview-badge badge-muted">QR Mentah</span>
            <span className="preview-dim">
              {layout.qr_width} × {layout.qr_height} px
            </span>
          </div>
          <div className="preview-stage">
            <img
              src={raw_data_url}
              alt="QR Code Mentah"
              className="qr-pixelated-img raw-outline"
            />
          </div>
        </div>

        <div className="preview-card highlight-card">
          <div className="preview-card-header">
            <span className="preview-badge badge-primary">Hasil Edit (PNG Lossless)</span>
            <span className="preview-dim">
              {layout.canvas_w} × {layout.canvas_h} px
            </span>
          </div>
          <div className="preview-stage">
            <img
              src={data_url}
              alt={`Hasil Edit ${layout.label_text}`}
              className="qr-pixelated-img"
            />
          </div>
        </div>
      </div>

      <div className="download-footer">
        <DownloadButton
          filename={filename}
          dataUrl={data_url}
          label={`Unduh PNG (${filename})`}
          variant="success"
        />
      </div>
    </section>
  );
};
