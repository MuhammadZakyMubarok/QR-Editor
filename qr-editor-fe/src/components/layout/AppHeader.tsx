import React, { useEffect, useState } from "react";
import { Layers, QrCode, RefreshCw, Server, ShieldCheck } from "lucide-react";
import type {
  ApiConnectionStatus,
  EditorMode,
  HealthResponse,
} from "../../types/qr";

interface AppHeaderProps {
  mode: EditorMode;
  onModeChange: (mode: EditorMode) => void;
  apiBaseUrl: string;
  onSaveApiUrl: (url: string) => void;
  status: ApiConnectionStatus;
  health: HealthResponse | null;
  healthError: string | null;
  onRecheck: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  mode,
  onModeChange,
  apiBaseUrl,
  onSaveApiUrl,
  status,
  health,
  healthError,
  onRecheck,
}) => {
  const [draftUrl, setDraftUrl] = useState(apiBaseUrl);

  useEffect(() => {
    setDraftUrl(apiBaseUrl);
  }, [apiBaseUrl]);

  const handleSubmitUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (draftUrl.trim()) {
      onSaveApiUrl(draftUrl);
    }
  };

  return (
    <header className="app-header">
      <div className="header-inner">
        <div className="header-top">
          <div className="brand-block">
            <div className="brand-icon">
              <QrCode size={26} />
            </div>
            <div>
              <h1 className="brand-title">QR Frame &amp; Label Editor</h1>
              <p className="brand-subtitle">
                Resolusi Asli Tanpa Resize • Bingkai &amp; Tipografi Serif Proporsional •{" "}
                <span className="pill-inline">
                  <ShieldCheck size={13} /> 100% Zero-Mutation QR
                </span>
              </p>
            </div>
          </div>

          <nav className="mode-tabs" aria-label="Mode Pemrosesan">
            <button
              type="button"
              className={`mode-tab ${mode === "single" ? "active" : ""}`}
              onClick={() => onModeChange("single")}
            >
              <QrCode size={16} />
              <span>Mode Satuan</span>
            </button>
            <button
              type="button"
              className={`mode-tab ${mode === "batch" ? "active" : ""}`}
              onClick={() => onModeChange("batch")}
            >
              <Layers size={16} />
              <span>Mode Batch / ZIP</span>
            </button>
          </nav>
        </div>

        <form className="api-bar" onSubmit={handleSubmitUrl}>
          <div className="api-input-group">
            <Server size={15} className="api-server-icon" />
            <label htmlFor="api-url-input" className="api-label">
              Backend API:
            </label>
            <input
              id="api-url-input"
              type="text"
              value={draftUrl}
              onChange={(e) => setDraftUrl(e.target.value)}
              placeholder="http://localhost:8000 atau URL tunnel Colab"
              className="api-url-input"
            />
            <button type="submit" className="btn btn-outline-light btn-sm">
              Hubungkan
            </button>
            <button
              type="button"
              onClick={onRecheck}
              className="btn btn-outline-light btn-sm"
              title="Cek ulang koneksi server"
            >
              <RefreshCw size={14} className={status === "checking" ? "spin" : ""} />
            </button>
          </div>

          <div className="api-status-group">
            <span className={`status-badge status-${status}`}>
              <span className="status-dot" />
              {status === "online" && "API Terhubung"}
              {status === "checking" && "Memeriksa Koneksi..."}
              {status === "offline" && "API Tidak Terjangkau"}
            </span>
            {status === "online" && health && (
              <span className="font-badge">
                Font: {health.serif_font_loaded ? "Bold Serif Aktif" : "Default PIL"}
              </span>
            )}
            {status === "offline" && healthError && (
              <span className="api-error-hint" title={healthError}>
                Pastikan uvicorn / tunnel Colab aktif
              </span>
            )}
          </div>
        </form>
      </div>
    </header>
  );
};
