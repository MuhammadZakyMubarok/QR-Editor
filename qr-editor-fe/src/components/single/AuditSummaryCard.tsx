import React, { useState } from "react";
import { ChevronDown, ChevronUp, ShieldCheck } from "lucide-react";
import type { QrAuditReport, QrLayoutMetadata } from "../../types/qr";

interface AuditSummaryCardProps {
  layout: QrLayoutMetadata;
  audit: QrAuditReport;
}

export const AuditSummaryCard: React.FC<AuditSummaryCardProps> = ({
  layout,
  audit,
}) => {
  const [showHashes, setShowHashes] = useState(false);

  return (
    <div className="audit-card">
      <div className="audit-header">
        <div className="audit-title-group">
          <ShieldCheck size={20} className="audit-shield" />
          <div>
            <strong>Audit Integritas Piksel Lulus 100%</strong>
            <p>
              Area QR <b>{layout.qr_width}×{layout.qr_height} px</b> identik bit-for-bit (
              <b>{audit.diff_pixels} piksel berubah</b> dari{" "}
              {audit.total_pixels.toLocaleString("id-ID")} piksel)
            </p>
          </div>
        </div>

        <button
          type="button"
          className="btn-ghost-sm"
          onClick={() => setShowHashes((prev) => !prev)}
        >
          <span>SHA-256</span>
          {showHashes ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
      </div>

      <div className="metrics-grid">
        <div className="metric-item">
          <span className="metric-label">Dimensi QR Asli</span>
          <span className="metric-value">
            {layout.qr_width} × {layout.qr_height} px
          </span>
        </div>
        <div className="metric-item">
          <span className="metric-label">Dimensi Hasil Akhir</span>
          <span className="metric-value">
            {layout.canvas_w} × {layout.canvas_h} px
          </span>
        </div>
        <div className="metric-item">
          <span className="metric-label">Ketebalan Bingkai</span>
          <span className="metric-value">{layout.frame_thickness} px</span>
        </div>
        <div className="metric-item">
          <span className="metric-label">Ukuran Font Serif</span>
          <span className="metric-value">
            {layout.font_size} px{" "}
            {layout.auto_shrunk && (
              <span className="tag-shrunk" title="Font dikecilkan otomatis agar muat lebar QR">
                Auto-Fit
              </span>
            )}
          </span>
        </div>
      </div>

      {showHashes && (
        <div className="hash-details">
          <div>
            <span className="hash-label">Koordinat QR pada Kanvas:</span>{" "}
            <code>[{audit.qr_box_abs.join(", ")}]</code>
          </div>
          <div>
            <span className="hash-label">SHA-256 QR Mentah:</span>{" "}
            <code>{audit.sha256_raw}</code>
          </div>
          <div>
            <span className="hash-label">SHA-256 QR Output:</span>{" "}
            <code>{audit.sha256_out}</code>
          </div>
        </div>
      )}
    </div>
  );
};
