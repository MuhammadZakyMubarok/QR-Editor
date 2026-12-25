export type EditorMode = "single" | "batch";

export type ApiConnectionStatus = "checking" | "online" | "offline";

export interface HealthResponse {
  status: string;
  service: string;
  serif_font_loaded: boolean;
  serif_font_path: string | null;
}

export interface QrLayoutMetadata {
  label_text: string;
  qr_width: number;
  qr_height: number;
  canvas_w: number;
  canvas_h: number;
  frame_thickness: number;
  pad_x: number;
  pad_top: number;
  pad_bottom: number;
  gap_text_qr: number;
  font_size: number;
  auto_shrunk: boolean;
}

export interface QrAuditReport {
  is_valid: boolean;
  diff_pixels: number;
  total_pixels: number;
  qr_box_abs: [number, number, number, number];
  sha256_raw: string;
  sha256_out: string;
}

export interface SingleQrEditResponse {
  status: string;
  filename: string;
  data_url: string;
  raw_data_url: string;
  layout: QrLayoutMetadata;
  audit: QrAuditReport;
}

export interface BatchItemLog {
  input: string;
  output: string | null;
  label: string;
  status: "ok" | "error";
  diff_pixels?: number;
  error?: string;
}

export interface BatchSummary {
  ok: number;
  failed: number;
  items: BatchItemLog[];
}

export interface BatchQrEditResult {
  blob: Blob;
  zipFilename: string;
  summary: BatchSummary | null;
}
