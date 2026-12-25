from __future__ import annotations

import io
import json
import os
import sys
import zipfile
from datetime import datetime
from pathlib import Path

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, Response
from fastapi.staticfiles import StaticFiles
from PIL import UnidentifiedImageError

# Pastikan root proyek (MyDrive/QR-Editor) masuk ke sys.path agar paket `src` selalu ditemukan
PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from src import (  # noqa: E402
    DEFAULT_SERIF_FONT_PATH,
    image_to_base64_png,
    image_to_png_bytes,
    label_from_filename,
    prepare_raw_qr_image,
    process_and_verify_qr,
    sanitize_filename,
)

IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".bmp", ".webp"}

app = FastAPI(
    title="QR Frame & Label Editor API",
    description="Backend API pemrosesan QR Code lossless dengan audit integritas piksel 100%.",
    version="1.0.0",
)

# Konfigurasi CORS agar frontend React (lokal maupun tunnel Colab) dapat mengakses API
cors_origins_env = os.getenv("CORS_ORIGINS", "*")
allow_origins = [o.strip() for o in cors_origins_env.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allow_origins,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["Content-Disposition", "X-Batch-Summary"],
)


def _serialize_layout(layout: dict) -> dict:
    """Mengambil metadata layout yang aman untuk diserialisasi ke JSON (tanpa objek PIL Font)."""
    return {
        "label_text": layout["label_text"],
        "qr_width": layout["qr_width"],
        "qr_height": layout["qr_height"],
        "canvas_w": layout["canvas_w"],
        "canvas_h": layout["canvas_h"],
        "frame_thickness": layout["frame_thickness"],
        "pad_x": layout["pad_x"],
        "pad_top": layout["pad_top"],
        "pad_bottom": layout["pad_bottom"],
        "gap_text_qr": layout["gap_text_qr"],
        "font_size": layout["font_size"],
        "auto_shrunk": layout["auto_shrunk"],
    }


@app.get("/")
@app.get("/health")
@app.get("/health")
def health_check() -> dict:
    """Endpoint pengecekan status server dan ketersediaan font Serif sistem."""
    return {
        "status": "ok",
        "service": "qr-editor-api",
        "serif_font_loaded": DEFAULT_SERIF_FONT_PATH is not None,
        "serif_font_path": DEFAULT_SERIF_FONT_PATH,
    }


@app.post("/api/edit-qr")
async def edit_single_qr(
    file: UploadFile = File(..., description="Berkas gambar QR code mentah"),
    label_text: str = Form(..., description="Teks nama yang ditampilkan di atas QR"),
    uppercase: bool = Form(True, description="Ubah teks menjadi huruf kapital semua"),
) -> dict:
    """
    Memproses 1 gambar QR mentah menjadi PNG lossless berbingkai hitam dan berlabel nama,
    lalu mengembalikan hasil dalam format Base64 Data URL beserta laporan audit piksel.
    """
    if not label_text or not label_text.strip():
        raise HTTPException(status_code=400, detail="Kolom label_text tidak boleh kosong.")

    raw_bytes = await file.read()
    if not raw_bytes:
        raise HTTPException(status_code=400, detail="Berkas gambar yang diunggah kosong.")

    try:
        final_img, layout, audit = process_and_verify_qr(
            image_source=raw_bytes,
            label_text=label_text,
            uppercase=uppercase,
        )
        raw_preview_img = prepare_raw_qr_image(raw_bytes)
    except UnidentifiedImageError:
        raise HTTPException(status_code=400, detail="File yang diunggah bukan format gambar yang valid.")
    except ValueError as err:
        raise HTTPException(status_code=400, detail=str(err))
    except RuntimeError as err:
        raise HTTPException(status_code=500, detail=str(err))

    out_filename = f"{sanitize_filename(layout['label_text'])}_QR.png"
    b64_output = image_to_base64_png(final_img)
    b64_raw = image_to_base64_png(raw_preview_img)

    return {
        "status": "success",
        "filename": out_filename,
        "data_url": f"data:image/png;base64,{b64_output}",
        "raw_data_url": f"data:image/png;base64,{b64_raw}",
        "layout": _serialize_layout(layout),
        "audit": audit,
    }


@app.post("/api/edit-qr/raw")
async def edit_single_qr_binary(
    file: UploadFile = File(...),
    label_text: str = Form(...),
    uppercase: bool = Form(True),
) -> Response:
    """
    Alternatif endpoint satuan yang langsung mengembalikan file biner image/png
    (cocok jika frontend mengunduh langsung via Blob tanpa Base64).
    """
    if not label_text or not label_text.strip():
        raise HTTPException(status_code=400, detail="Kolom label_text tidak boleh kosong.")

    raw_bytes = await file.read()
    if not raw_bytes:
        raise HTTPException(status_code=400, detail="Berkas gambar yang diunggah kosong.")

    try:
        final_img, layout, _ = process_and_verify_qr(
            image_source=raw_bytes,
            label_text=label_text,
            uppercase=uppercase,
        )
    except UnidentifiedImageError:
        raise HTTPException(status_code=400, detail="File yang diunggah bukan format gambar yang valid.")
    except ValueError as err:
        raise HTTPException(status_code=400, detail=str(err))

    out_filename = f"{sanitize_filename(layout['label_text'])}_QR.png"
    png_bytes = image_to_png_bytes(final_img)

    return Response(
        content=png_bytes,
        media_type="image/png",
        headers={"Content-Disposition": f'attachment; filename="{out_filename}"'},
    )


@app.post("/api/edit-qr/batch")
async def edit_batch_qr(
    files: list[UploadFile] = File(..., description="Banyak gambar QR atau berkas .zip"),
    uppercase: bool = Form(True),
) -> Response:
    """
    Memproses banyak gambar QR sekaligus (atau arsip .zip) menggunakan nama file
    sebagai label nama, lalu mengembalikan satu arsip .zip berisi seluruh hasil PNG lossless.
    """
    extracted_items: list[tuple[str, bytes]] = []

    for upload in files:
        fname = upload.filename or "qr.png"
        content = await upload.read()
        if not content:
            continue

        ext = Path(fname).suffix.lower()
        if ext == ".zip":
            try:
                with zipfile.ZipFile(io.BytesIO(content), "r") as zf:
                    for info in zf.infolist():
                        if info.is_dir():
                            continue
                        inner_name = Path(info.filename).name
                        if inner_name.startswith("._") or "__MACOSX" in info.filename:
                            continue
                        if Path(inner_name).suffix.lower() in IMAGE_EXTS:
                            extracted_items.append((inner_name, zf.read(info.filename)))
            except zipfile.BadZipFile:
                raise HTTPException(status_code=400, detail=f"Arsip ZIP rusak: {fname}")
        elif ext in IMAGE_EXTS:
            extracted_items.append((Path(fname).name, content))

    if not extracted_items:
        raise HTTPException(
            status_code=400,
            detail="Tidak ditemukan file gambar valid (PNG/JPG/WEBP/BMP) dalam unggahan.",
        )

    zip_buffer = io.BytesIO()
    used_names: dict[str, int] = {}
    results_log: list[dict] = []
    ok_count = 0
    fail_count = 0

    with zipfile.ZipFile(zip_buffer, "w", compression=zipfile.ZIP_DEFLATED) as out_zip:
        for fname, raw_bytes in extracted_items:
            label = label_from_filename(fname)
            try:
                final_img, layout, audit = process_and_verify_qr(
                    image_source=raw_bytes,
                    label_text=label,
                    uppercase=uppercase,
                )
                base_stem = sanitize_filename(layout["label_text"])
                count = used_names.get(base_stem, 0) + 1
                used_names[base_stem] = count
                out_name = f"{base_stem}_QR.png" if count == 1 else f"{base_stem}_{count}_QR.png"

                out_zip.writestr(out_name, image_to_png_bytes(final_img))
                ok_count += 1
                results_log.append(
                    {
                        "input": fname,
                        "output": out_name,
                        "label": layout["label_text"],
                        "status": "ok",
                        "diff_pixels": audit["diff_pixels"],
                    }
                )
            except Exception as err:
                fail_count += 1
                results_log.append(
                    {
                        "input": fname,
                        "output": None,
                        "label": label,
                        "status": "error",
                        "error": str(err),
                    }
                )

    if ok_count == 0:
        raise HTTPException(
            status_code=400,
            detail={"message": "Semua berkas gagal diproses.", "items": results_log},
        )

    stamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    zip_filename = f"QR_BATCH_{stamp}.zip"
    summary_header = json.dumps(
        {"ok": ok_count, "failed": fail_count, "items": results_log},
        ensure_ascii=True,
    )

    return Response(
        content=zip_buffer.getvalue(),
        media_type="application/zip",
        headers={
            "Content-Disposition": f'attachment; filename="{zip_filename}"',
            "X-Batch-Summary": summary_header,
        },
    )

STATIC_DIR = PROJECT_ROOT / "static_dist"
if STATIC_DIR.exists():
    assets_dir = STATIC_DIR / "assets"
    if assets_dir.exists():
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

    @app.get("/{full_path:path}")
    def serve_spa(full_path: str):
        base_dir = STATIC_DIR.resolve()
        candidate = (STATIC_DIR / full_path).resolve()
        if full_path and candidate.is_file() and candidate.is_relative_to(base_dir):
            return FileResponse(candidate)
        return FileResponse(STATIC_DIR / "index.html")