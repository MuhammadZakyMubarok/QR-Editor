import React from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import type { BatchQrEditResult } from "../../types/qr";
import { DownloadButton } from "../shared/DownloadButton";

interface BatchReportTableProps {
  result: BatchQrEditResult;
}

export const BatchReportTable: React.FC<BatchReportTableProps> = ({ result }) => {
  const { blob, zipFilename, summary } = result;

  return (
    <section className="result-section" aria-label="Hasil Pemrosesan Batch">
      <div className="batch-summary-bar">
        <div>
          <strong>Arsip Batch Siap Diunduh: {zipFilename}</strong>
          {summary && (
            <p className="batch-counts">
              Berhasil: <b className="text-ok">{summary.ok}</b> • Gagal:{" "}
              <b className={summary.failed > 0 ? "text-err" : ""}>{summary.failed}</b>
            </p>
          )}
        </div>

        <DownloadButton
          filename={zipFilename}
          blob={blob}
          label="Unduh ZIP Hasil"
          variant="success"
        />
      </div>

      {summary && summary.items.length > 0 && (
        <div className="table-wrapper">
          <table className="report-table">
            <thead>
              <tr>
                <th>Berkas Input</th>
                <th>Label Teks</th>
                <th>Berkas Output</th>
                <th>Audit Piksel</th>
              </tr>
            </thead>
            <tbody>
              {summary.items.map((item, idx) => (
                <tr key={`${item.input}-${idx}`}>
                  <td>{item.input}</td>
                  <td>
                    <strong>{item.label}</strong>
                  </td>
                  <td>{item.output ?? "-"}</td>
                  <td>
                    {item.status === "ok" ? (
                      <span className="status-pill-ok">
                        <CheckCircle2 size={14} /> OK ({item.diff_pixels ?? 0} px berubah)
                      </span>
                    ) : (
                      <span className="status-pill-err">
                        <XCircle size={14} /> {item.error || "Gagal"}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
