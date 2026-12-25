from __future__ import annotations

from PIL import Image, ImageDraw

try:
    from .font_utils import DEFAULT_SERIF_FONT_PATH, load_label_font
except ImportError:
    from font_utils import DEFAULT_SERIF_FONT_PATH, load_label_font


# Konstanta rasio kalibrasi proporsional (berbasis lebar acuan 360 px)
REF_QR_WIDTH = 360.0

BASE_FRAME_PX = 4.0        # ~1,11% dari W_QR
BASE_PAD_X_PX = 18.0       # ~5,00% dari W_QR
BASE_PAD_TOP_PX = 12.0     # ~3,33% dari W_QR
BASE_PAD_BOTTOM_PX = 16.0  # ~4,44% dari W_QR
BASE_GAP_TEXT_PX = 10.0    # ~2,78% dari W_QR
BASE_FONT_PX = 26.0        # ~7,22% dari W_QR

# Batas minimum piksel (floor threshold) agar elemen tetap tajam di resolusi kecil
MIN_FRAME_PX = 2
MIN_PAD_X_PX = 8
MIN_PAD_TOP_PX = 6
MIN_PAD_BOTTOM_PX = 8
MIN_GAP_TEXT_PX = 6
MIN_BASE_FONT_PX = 11
MIN_SHRINK_FONT_PX = 7     # Batas bawah saat auto-shrink untuk teks panjang


def calculate_proportional_layout(
    qr_width: int,
    qr_height: int,
    label_text: str,
    font_path: str | None = None,
) -> dict:
    """
    Menghitung seluruh geometri kanvas, ketebalan bingkai, margin, ukuran font,
    serta koordinat presisi penempelan teks dan QR code berdasarkan dimensi asli QR.
    """
    if qr_width <= 0 or qr_height <= 0:
        raise ValueError("Dimensi gambar QR mentah harus lebih besar dari 0 piksel.")

    clean_text = label_text.strip()
    if not clean_text:
        raise ValueError("Teks nama label tidak boleh kosong.")

    # 1. Hitung faktor skala proporsional terhadap lebar QR asli
    scale = qr_width / REF_QR_WIDTH

    frame_thickness = max(MIN_FRAME_PX, round(BASE_FRAME_PX * scale))
    pad_x = max(MIN_PAD_X_PX, round(BASE_PAD_X_PX * scale))
    pad_top = max(MIN_PAD_TOP_PX, round(BASE_PAD_TOP_PX * scale))
    pad_bottom = max(MIN_PAD_BOTTOM_PX, round(BASE_PAD_BOTTOM_PX * scale))
    gap_text_qr = max(MIN_GAP_TEXT_PX, round(BASE_GAP_TEXT_PX * scale))
    font_size = max(MIN_BASE_FONT_PX, round(BASE_FONT_PX * scale))

    # 2. Ukur dimensi bounding box teks & terapkan Auto-Shrink jika melebihi lebar QR
    resolved_path = font_path if font_path is not None else DEFAULT_SERIF_FONT_PATH
    dummy_draw = ImageDraw.Draw(Image.new("RGB", (16, 16)))

    font = load_label_font(font_size, resolved_path)
    bbox = dummy_draw.textbbox((0, 0), clean_text, font=font)
    text_w = bbox[2] - bbox[0]
    text_h = bbox[3] - bbox[1]

    auto_shrunk = False
    while text_w > qr_width and font_size > MIN_SHRINK_FONT_PX and resolved_path:
        font_size -= 1
        auto_shrunk = True
        font = load_label_font(font_size, resolved_path)
        bbox = dummy_draw.textbbox((0, 0), clean_text, font=font)
        text_w = bbox[2] - bbox[0]
        text_h = bbox[3] - bbox[1]

    # 3. Kalkulasi dimensi bidang putih dalam (inner canvas) & kanvas akhir berbingkai
    inner_w = qr_width + (pad_x * 2)
    inner_h = pad_top + text_h + gap_text_qr + qr_height + pad_bottom

    canvas_w = inner_w + (frame_thickness * 2)
    canvas_h = inner_h + (frame_thickness * 2)

    # 4. Koordinat relatif di dalam inner canvas (kompensasi bbox[0] & bbox[1] agar tidak terpotong)
    text_x_inner = pad_x - bbox[0]
    text_y_inner = pad_top - bbox[1]

    qr_x_inner = pad_x
    qr_y_inner = pad_top + text_h + gap_text_qr

    # 5. Koordinat absolut pada kanvas akhir (untuk verifikasi integritas piksel)
    qr_x_abs = frame_thickness + qr_x_inner
    qr_y_abs = frame_thickness + qr_y_inner

    return {
        "label_text": clean_text,
        "qr_width": qr_width,
        "qr_height": qr_height,
        "scale": scale,
        "frame_thickness": frame_thickness,
        "pad_x": pad_x,
        "pad_top": pad_top,
        "pad_bottom": pad_bottom,
        "gap_text_qr": gap_text_qr,
        "font_size": font_size,
        "auto_shrunk": auto_shrunk,
        "font": font,
        "text_bbox": bbox,
        "text_w": text_w,
        "text_h": text_h,
        "inner_w": inner_w,
        "inner_h": inner_h,
        "canvas_w": canvas_w,
        "canvas_h": canvas_h,
        "text_x_inner": text_x_inner,
        "text_y_inner": text_y_inner,
        "qr_x_inner": qr_x_inner,
        "qr_y_inner": qr_y_inner,
        "qr_box_abs": (qr_x_abs, qr_y_abs, qr_x_abs + qr_width, qr_y_abs + qr_height),
    }