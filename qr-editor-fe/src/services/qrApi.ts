import type {
  BatchQrEditResult,
  BatchSummary,
  HealthResponse,
  SingleQrEditResponse,
} from "../types/qr";

function normalizeBaseUrl(baseUrl: string): string {
  return baseUrl.trim().replace(/\/+$/, "");
}

async function extractApiErrorMessage(response: Response): Promise<string> {
  const fallback = `Permintaan gagal dengan status HTTP ${response.status}`;
  try {
    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      const payload = await response.json();
      if (typeof payload?.detail === "string") {
        return payload.detail;
      }
      if (typeof payload?.detail?.message === "string") {
        return payload.detail.message;
      }
      if (typeof payload?.message === "string") {
        return payload.message;
      }
    } else {
      const text = await response.text();
      if (text.trim()) {
        return text.trim().slice(0, 240);
      }
    }
  } catch {
    // Abaikan error parsing dan gunakan pesan fallback
  }
  return fallback;
}

function parseFilenameFromDisposition(disposition: string | null, fallback: string): string {
  if (!disposition) return fallback;
  const utf8Match = disposition.match(/filename\*=UTF-8''([^;]+)/i);
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1].replace(/["']/g, ""));
    } catch {
      return utf8Match[1].replace(/["']/g, "");
    }
  }
  const plainMatch = disposition.match(/filename="?([^";]+)"?/i);
  if (plainMatch?.[1]) {
    return plainMatch[1].trim();
  }
  return fallback;
}

export async function checkApiHealth(baseUrl: string): Promise<HealthResponse> {
  const cleanUrl = normalizeBaseUrl(baseUrl);
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 6000);

  try {
    const response = await fetch(`${cleanUrl}/health`, {
      method: "GET",
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(await extractApiErrorMessage(response));
    }
    return (await response.json()) as HealthResponse;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export async function editSingleQr(
  baseUrl: string,
  file: File,
  labelText: string,
  uppercase: boolean
): Promise<SingleQrEditResponse> {
  const cleanUrl = normalizeBaseUrl(baseUrl);
  const formData = new FormData();
  formData.append("file", file);
  formData.append("label_text", labelText);
  formData.append("uppercase", String(uppercase));

  const response = await fetch(`${cleanUrl}/api/edit-qr`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error(await extractApiErrorMessage(response));
  }

  return (await response.json()) as SingleQrEditResponse;
}

export async function editSingleQrRaw(
  baseUrl: string,
  file: File,
  labelText: string,
  uppercase: boolean
): Promise<{ blob: Blob; filename: string }> {
  const cleanUrl = normalizeBaseUrl(baseUrl);
  const formData = new FormData();
  formData.append("file", file);
  formData.append("label_text", labelText);
  formData.append("uppercase", String(uppercase));

  const response = await fetch(`${cleanUrl}/api/edit-qr/raw`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error(await extractApiErrorMessage(response));
  }

  const blob = await response.blob();
  const filename = parseFilenameFromDisposition(
    response.headers.get("Content-Disposition"),
    "QR_EDITED.png"
  );
  return { blob, filename };
}

export async function editBatchQr(
  baseUrl: string,
  files: File[],
  uppercase: boolean
): Promise<BatchQrEditResult> {
  const cleanUrl = normalizeBaseUrl(baseUrl);
  const formData = new FormData();

  for (const f of files) {
    formData.append("files", f);
  }
  formData.append("uppercase", String(uppercase));

  const response = await fetch(`${cleanUrl}/api/edit-qr/batch`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error(await extractApiErrorMessage(response));
  }

  const blob = await response.blob();
  const zipFilename = parseFilenameFromDisposition(
    response.headers.get("Content-Disposition"),
    `QR_BATCH_${Date.now()}.zip`
  );

  let summary: BatchSummary | null = null;
  const rawSummaryHeader = response.headers.get("X-Batch-Summary");
  if (rawSummaryHeader) {
    try {
      summary = JSON.parse(rawSummaryHeader) as BatchSummary;
    } catch {
      summary = null;
    }
  }

  return { blob, zipFilename, summary };
}
