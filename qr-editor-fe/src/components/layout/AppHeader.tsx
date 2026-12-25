import { useState } from "react";

const TUTORIAL_URL = "https://youtu.be/opuuOncz3t8";

export interface AppHeaderProps {
  [key: string]: unknown;
}

export function AppHeader(_props: AppHeaderProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(TUTORIAL_URL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = TUTORIAL_URL;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <header className="app-header">
      <div className="app-header-inner">
        <div className="header-top-row">
          <div className="header-brand">
            <div className="header-logo-box" aria-hidden="true">
              <svg
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect width="5" height="5" x="3" y="3" rx="1" />
                <rect width="5" height="5" x="16" y="3" rx="1" />
                <rect width="5" height="5" x="3" y="16" rx="1" />
                <path d="M21 16h-3a2 2 0 0 0-2 2v3" />
                <path d="M21 21v.01" />
                <path d="M12 7v3a2 2 0 0 1-2 2H7" />
                <path d="M3 12h.01" />
                <path d="M12 3h.01" />
                <path d="M12 16v.01" />
                <path d="M16 12h1" />
                <path d="M21 12v.01" />
                <path d="M12 21v-1" />
              </svg>
            </div>

            <div>
              <h1 className="header-title">QR Frame &amp; Label Editor</h1>
              <div className="header-subtitle-row">
                <span className="header-subtitle">
                  Resolusi Asli Tanpa Resize &bull; Bingkai &amp; Tipografi Serif Proporsional &bull;
                </span>
                <span className="header-badge-safe">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
                    <path d="m9 12 2 2 4-4" />
                  </svg>
                  100% Zero-Mutation QR
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="header-divider" />

        <div className="header-guide-bar">
          <span className="header-guide-label">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polygon points="6 3 20 12 6 21 6 3" />
            </svg>
            Cara pemakaian :
          </span>

          <a
            href={TUTORIAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="header-guide-link"
          >
            {TUTORIAL_URL}
          </a>

          <button
            type="button"
            onClick={handleCopyUrl}
            className="header-copy-btn"
            title="Salin tautan video tutorial"
          >
            {copied ? "Tersalin ✓" : "Salin"}
          </button>
        </div>
      </div>
    </header>
  );
}

export default AppHeader;