# QR Frame & Label Editor (React + TypeScript Frontend)

Antarmuka web modern untuk menambahkan bingkai hitam luar dan label nama *Bold Serif* secara proporsional pada citra QR code mentah tanpa mengubah satu piksel pun pada area kode QR (**Zero-Mutation Pixel Policy**).

## Fitur Utama
- **Mode Satuan (`POST /api/edit-qr`)**: Unggah 1 gambar QR mentah, isi teks nama, pratinjau berdampingan dengan `image-rendering: pixelated`, verifikasi audit matriks & SHA-256, dan unduh PNG *lossless*.
- **Mode Batch / ZIP (`POST /api/edit-qr/batch`)**: Unggah banyak gambar sekaligus atau satu arsip `.zip`, gunakan nama file sebagai label otomatis, pantau laporan audit per file, dan unduh hasilnya dalam satu `.zip`.
- **Koneksi Fleksibel (Lokal & Tunnel Google Colab)**: URL backend dapat diatur lewat `.env` (`VITE_API_BASE_URL`) maupun diubah langsung dari bilah header aplikasi saat memakai URL *tunnel* seperti `cloudflared` atau `ngrok`.

## Cara Menjalankan

1. **Pastikan backend FastAPI (`api/main.py`) sudah berjalan:**
   ```bash
   uvicorn api.main:app --host 0.0.0.0 --port 8000 --reload
   ```
2. **Instal dependensi dan jalankan frontend React:**
   ```bash
   npm install
   cp .env.example .env
   npm run dev
   ```
3. Buka browser di `http://localhost:5173`.
