import { useCallback, useEffect, useState } from "react";
import { editSingleQr } from "../services/qrApi";
import type { SingleQrEditResponse } from "../types/qr";

export interface ImageDimensions {
  width: number;
  height: number;
}

export function useSingleQrEditor(apiBaseUrl: string) {
  const [file, setFile] = useState<File | null>(null);
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
  const [naturalSize, setNaturalSize] = useState<ImageDimensions | null>(null);
  const [labelText, setLabelText] = useState<string>("");
  const [uppercase, setUppercase] = useState<boolean>(true);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SingleQrEditResponse | null>(null);

  // Bersihkan ObjectURL setiap kali berubah atau komponen unmount
  useEffect(() => {
    return () => {
      if (localPreviewUrl) {
        URL.revokeObjectURL(localPreviewUrl);
      }
    };
  }, [localPreviewUrl]);

  const selectFile = useCallback((selectedFile: File | null) => {
    setError(null);
    setResult(null);

    if (!selectedFile) {
      setFile(null);
      setLocalPreviewUrl(null);
      setNaturalSize(null);
      return;
    }

    if (!selectedFile.type.startsWith("image/")) {
      setError("Berkas yang dipilih bukan gambar valid (gunakan PNG, JPG, JPEG, BMP, atau WEBP).");
      return;
    }

    const objectUrl = URL.createObjectURL(selectedFile);
    setFile(selectedFile);
    setLocalPreviewUrl(objectUrl);

    // Baca dimensi asli gambar di browser sebelum dikirim ke backend
    const probeImg = new Image();
    probeImg.onload = () => {
      setNaturalSize({
        width: probeImg.naturalWidth,
        height: probeImg.naturalHeight,
      });
    };
    probeImg.onerror = () => {
      setNaturalSize(null);
    };
    probeImg.src = objectUrl;
  }, []);

  const fillLabelFromFilename = useCallback(() => {
    if (!file) return;
    const stem = file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();
    if (stem) {
      setLabelText(stem);
    }
  }, [file]);

  const submitEdit = useCallback(async () => {
    setError(null);

    if (!file) {
      setError("Silakan pilih atau unggah gambar QR code mentah terlebih dahulu.");
      return;
    }

    if (!labelText.trim()) {
      setError("Kolom Nama Label tidak boleh kosong.");
      return;
    }

    setIsProcessing(true);
    try {
      const response = await editSingleQr(apiBaseUrl, file, labelText, uppercase);

      // Verifikasi lapis kedua di frontend sesuai kontrak Zero-Mutation
      if (!response.audit?.is_valid || response.audit.diff_pixels !== 0) {
        throw new Error(
          `Peringatan Integritas: Audit mendeteksi ${response.audit?.diff_pixels ?? "beberapa"} piksel berubah pada area QR!`
        );
      }

      setResult(response);
    } catch (err) {
      setResult(null);
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat memproses gambar QR."
      );
    } finally {
      setIsProcessing(false);
    }
  }, [apiBaseUrl, file, labelText, uppercase]);

  const resetEditor = useCallback(() => {
    setFile(null);
    setLocalPreviewUrl(null);
    setNaturalSize(null);
    setLabelText("");
    setError(null);
    setResult(null);
  }, []);

  return {
    file,
    localPreviewUrl,
    naturalSize,
    labelText,
    setLabelText,
    uppercase,
    setUppercase,
    isProcessing,
    error,
    result,
    selectFile,
    fillLabelFromFilename,
    submitEdit,
    resetEditor,
  };
}
