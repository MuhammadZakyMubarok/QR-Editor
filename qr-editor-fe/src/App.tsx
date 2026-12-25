import React, { useState } from "react";
import { AppHeader } from "./components/layout/AppHeader";
import { BatchReportTable } from "./components/batch/BatchReportTable";
import { BatchUploadBox } from "./components/batch/BatchUploadBox";
import { AlertBanner } from "./components/shared/AlertBanner";
import { ComparisonPreview } from "./components/single/ComparisonPreview";
import { LabelControls } from "./components/single/LabelControls";
import { SingleUploadBox } from "./components/single/SingleUploadBox";
import { useApiHealth } from "./hooks/useApiHealth";
import { useBatchQrEditor } from "./hooks/useBatchQrEditor";
import { useSingleQrEditor } from "./hooks/useSingleQrEditor";
import type { EditorMode } from "./types/qr";

export const App: React.FC = () => {
  const [mode, setMode] = useState<EditorMode>("single");

  const {
    apiBaseUrl,
    updateApiBaseUrl,
    status,
    health,
    errorMessage: healthError,
    recheck,
  } = useApiHealth();

  const single = useSingleQrEditor(apiBaseUrl);
  const batch = useBatchQrEditor(apiBaseUrl);

  return (
    <div className="app-shell">
      <AppHeader
        mode={mode}
        onModeChange={setMode}
        apiBaseUrl={apiBaseUrl}
        onSaveApiUrl={updateApiBaseUrl}
        status={status}
        health={health}
        healthError={healthError}
        onRecheck={recheck}
      />

      <main className="main-container">
        {mode === "single" ? (
          <div className="workspace-card">
            <div className="card-section-title">
              <h2>Editor Satuan QR Code</h2>
              <p>
                Unggah gambar QR mentah, masukkan nama label, lalu klik <b>Edit</b>.
                Dimensi asli QR dipertahankan utuh tanpa pengubahan piksel.
              </p>
            </div>

            <div className="editor-form-grid">
              <SingleUploadBox
                file={single.file}
                naturalSize={single.naturalSize}
                onSelectFile={single.selectFile}
              />

              <LabelControls
                labelText={single.labelText}
                onLabelChange={single.setLabelText}
                uppercase={single.uppercase}
                onUppercaseChange={single.setUppercase}
                hasFile={single.file !== null}
                onFillFromFilename={single.fillLabelFromFilename}
                isProcessing={single.isProcessing}
                onEdit={() => void single.submitEdit()}
                onReset={single.resetEditor}
              />
            </div>

            {single.error && (
              <AlertBanner variant="error" title="Perhatian" message={single.error} />
            )}

            {single.result && <ComparisonPreview result={single.result} />}
          </div>
        ) : (
          <div className="workspace-card">
            <div className="card-section-title">
              <h2>Pemrosesan Massal (Batch / ZIP)</h2>
              <p>
                Unggah banyak gambar QR sekaligus atau satu arsip <code>.zip</code>.
                Setiap file akan diaudit pikselnya dan dikemas dalam satu arsip PNG lossless.
              </p>
            </div>

            <BatchUploadBox
              files={batch.files}
              uppercase={batch.uppercase}
              onUppercaseChange={batch.setUppercase}
              isProcessing={batch.isProcessing}
              onAddFiles={batch.addFiles}
              onRemoveFile={batch.removeFile}
              onClearBatch={batch.clearBatch}
              onSubmitBatch={() => void batch.submitBatch()}
            />

            {batch.error && (
              <AlertBanner variant="error" title="Gagal Batch" message={batch.error} />
            )}

            {batch.result && <BatchReportTable result={batch.result} />}
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
