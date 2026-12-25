import { useCallback, useState } from "react";
import { editBatchQr } from "../services/qrApi";
import type { BatchQrEditResult } from "../types/qr";

const ALLOWED_EXTS = [".png", ".jpg", ".jpeg", ".bmp", ".webp", ".zip"];

function isAllowedBatchFile(file: File): boolean {
  const lower = file.name.toLowerCase();
  return ALLOWED_EXTS.some((ext) => lower.endsWith(ext));
}

export function useBatchQrEditor(apiBaseUrl: string) {
  const [files, setFiles] = useState<File[]>([]);
  const [uppercase, setUppercase] = useState<boolean>(true);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<BatchQrEditResult | null>(null);

  const addFiles = useCallback((incoming: FileList | File[]) => {
    setError(null);
    setResult(null);

    const validIncoming = Array.from(incoming).filter(isAllowedBatchFile);
    if (validIncoming.length === 0) {
      setError("Tidak ada berkas valid. Unggah gambar (PNG/JPG/WEBP/BMP) atau arsip .zip.");
      return;
    }

    setFiles((prev) => {
      const existingKeys = new Set(prev.map((f) => `${f.name}::${f.size}::${f.lastModified}`));
      const merged = [...prev];
      for (const f of validIncoming) {
        const key = `${f.name}::${f.size}::${f.lastModified}`;
        if (!existingKeys.has(key)) {
          existingKeys.add(key);
          merged.push(f);
        }
      }
      return merged;
    });
  }, []);

  const removeFile = useCallback((index: number) => {
    setResult(null);
    setFiles((prev) => prev.filter((_, idx) => idx !== index));
  }, []);

  const clearBatch = useCallback(() => {
    setFiles([]);
    setError(null);
    setResult(null);
  }, []);

  const submitBatch = useCallback(async () => {
    setError(null);

    if (files.length === 0) {
      setError("Pilih minimal satu gambar QR atau satu berkas .zip terlebih dahulu.");
      return;
    }

    setIsProcessing(true);
    try {
      const res = await editBatchQr(apiBaseUrl, files, uppercase);
      setResult(res);
    } catch (err) {
      setResult(null);
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat memproses antrean batch."
      );
    } finally {
      setIsProcessing(false);
    }
  }, [apiBaseUrl, files, uppercase]);

  return {
    files,
    uppercase,
    setUppercase,
    isProcessing,
    error,
    result,
    addFiles,
    removeFile,
    clearBatch,
    submitBatch,
  };
}
