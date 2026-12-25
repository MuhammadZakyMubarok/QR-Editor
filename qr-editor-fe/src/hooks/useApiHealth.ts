import { useCallback, useEffect, useState } from "react";
import { checkApiHealth } from "../services/qrApi";
import type { ApiConnectionStatus, HealthResponse } from "../types/qr";

const STORAGE_KEY = "qr_editor_api_base_url";

function getInitialApiUrl(): string {
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (saved && saved.trim()) {
    return saved.trim();
  }
  const envUrl = import.meta.env.VITE_API_BASE_URL;
  if (typeof envUrl === "string" && envUrl.trim()) {
    return envUrl.trim();
  }
  return "http://localhost:8000";
}

export function useApiHealth() {
  const [apiBaseUrl, setApiBaseUrlState] = useState<string>(getInitialApiUrl);
  const [status, setStatus] = useState<ApiConnectionStatus>("checking");
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const verifyConnection = useCallback(async (targetUrl: string) => {
    setStatus("checking");
    setErrorMessage(null);
    try {
      const data = await checkApiHealth(targetUrl);
      setHealth(data);
      setStatus("online");
    } catch (err) {
      setHealth(null);
      setStatus("offline");
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Tidak dapat terhubung ke server API FastAPI."
      );
    }
  }, []);

  const updateApiBaseUrl = useCallback(
    (nextUrl: string) => {
      const trimmed = nextUrl.trim();
      setApiBaseUrlState(trimmed);
      window.localStorage.setItem(STORAGE_KEY, trimmed);
      void verifyConnection(trimmed);
    },
    [verifyConnection]
  );

  useEffect(() => {
    void verifyConnection(apiBaseUrl);
  }, [apiBaseUrl, verifyConnection]);

  return {
    apiBaseUrl,
    updateApiBaseUrl,
    status,
    health,
    errorMessage,
    recheck: () => verifyConnection(apiBaseUrl),
  };
}
