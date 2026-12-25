from __future__ import annotations

import base64
import hashlib
import io
import re
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

try:
    from .layout import calculate_proportional_layout
except ImportError:
    from layout import calculate_proportional_layout


def prepare_raw_qr_image(image_source: str | Path | bytes | bytearray | io.BytesIO | Image.Image) -> Image.Image:
    """
    Membaca citra QR mentah dari path file, bytes, BytesIO, atau objek PIL.Image
    tanpa mengubah dimensi maupun nilai piksel modul QR.
    Jika citra memiliki kanal transparansi (RGBA/LA/P), area transparan dilapisi
    latar putih murni (#FFFFFF) secara lossless.
    """
    if isinstance(image_source, Image.Image):
        img = image_source.copy()
    elif isinstance(image_source, (bytes, bytearray)):
        img = Image.open(io.BytesIO(image_source))
    elif isinstance(image_source, io.BytesIO):
        image_source.seek(0)
        img = Image.open(image_source)
    else:
        img = Image.open(image_source)

    img.load()

    has_transparency = (
        img.mode in ("RGBA", "LA")
        or (img.mode == "P" and "transparency" in img.info)
    )
    if has_transparency:
        rgba = img.convert("RGBA")
        white_bg = Image.new("RGBA", rgba.size, (255, 255, 255, 255))
        return Image.alpha_composite(white_bg, rgba).convert("RGB")

    return img.convert("RGB")


def compose_framed_qr(
    image_source: str | Path | bytes | bytearray | io.BytesIO | Image.Image,
    label_text: str,
    font_path: str | None = None,
) -> tuple[Image.Image, Image.Image, dict]:
    """
    Merakit kanvas akhir berbingkai hitam dan teks nama serif proporsional
    dengan menempelkan citra QR mentah secara murni (bit-for-bit paste).

    Returns:
        (final_canvas, raw_qr_rgb, layout_metadata)
    """
    raw_qr_rgb = prepare_raw_qr_image(image_source)
    qr_w, qr_h = raw_qr_rgb.size

    layout = calculate_proportional_layout(
        qr_width=qr_w,
        qr_height=qr_h,
        label_text=label_text,
        font_path=font_path,
    )

    # 1. Buat bidang putih bagian dalam (inner canvas)
    inner_canvas = Image.new(
        "RGB",
        (layout["inner_w"], layout["inner_h"]),
        (255, 255, 255),
    )
    draw = ImageDraw.Draw(inner_canvas)

    # 2. Gambar teks nama dengan kompensasi bounding box agar tidak terpotong
    draw.text(
        (layout["text_x_inner"], layout["text_y_inner"]),
        layout["label_text"],
        fill=(0, 0, 0),
        font=layout["font"],
    )

    # 3. Tempelkan citra QR mentah tanpa resize dan tanpa filter apa pun
    inner_canvas.paste(
        raw_qr_rgb,
        (layout["qr_x_inner"], layout["qr_y_inner"]),
    )

    # 4. Buat kanvas terluar berwarna hitam sebagai bingkai dan tempel inner_canvas
    final_canvas = Image.new(
        "RGB",
        (layout["canvas_w"], layout["canvas_h"]),
        (0, 0, 0),
    )
    final_canvas.paste(
        inner_canvas,
        (layout["frame_thickness"], layout["frame_thickness"]),
    )

    return final_canvas, raw_qr_rgb, layout


def verify_qr_pixel_integrity(
    raw_qr_rgb: Image.Image,
    final_canvas: Image.Image,
    layout: dict,
) -> dict:
    """
    Memotong sub-area QR pada gambar hasil akhir sesuai koordinat penempelan,
    lalu membandingkan seluruh matriks piksel serta hash SHA-256 terhadap
    citra QR mentah awal untuk menjamin 0% mutasi piksel.
    """
    qr_box = layout["qr_box_abs"]
    extracted_qr = final_canvas.crop(qr_box)

    arr_raw = np.asarray(raw_qr_rgb, dtype=np.uint8)
    arr_out = np.asarray(extracted_qr, dtype=np.uint8)

    same_shape = arr_raw.shape == arr_out.shape
    exact_match = bool(same_shape and np.array_equal(arr_raw, arr_out))

    if same_shape:
        diff_pixels = int(np.count_nonzero(np.any(arr_raw != arr_out, axis=-1)))
    else:
        diff_pixels = -1

    sha256_raw = hashlib.sha256(arr_raw.tobytes()).hexdigest()
    sha256_out = hashlib.sha256(arr_out.tobytes()).hexdigest()

    return {
        "is_valid": exact_match and (sha256_raw == sha256_out),
        "diff_pixels": diff_pixels,
        "total_pixels": int(arr_raw.shape[0] * arr_raw.shape[1]),
        "qr_box_abs": list(qr_box),
        "sha256_raw": sha256_raw,
        "sha256_out": sha256_out,
    }


def process_and_verify_qr(
    image_source: str | Path | bytes | bytearray | io.BytesIO | Image.Image,
    label_text: str,
    uppercase: bool = True,
    font_path: str | None = None,
) -> tuple[Image.Image, dict, dict]:
    """
    Pipeline terpadu untuk merakit gambar QR berbingkai sekaligus menjalankan
    audit piksel otomatis sebelum hasil dikirimkan ke klien/API.
    """
    formatted_text = label_text.strip().upper() if uppercase else label_text.strip()

    final_canvas, raw_qr_rgb, layout = compose_framed_qr(
        image_source=image_source,
        label_text=formatted_text,
        font_path=font_path,
    )

    audit = verify_qr_pixel_integrity(raw_qr_rgb, final_canvas, layout)
    if not audit["is_valid"]:
        raise RuntimeError(
            f"GAGAL AUDIT INTEGRITAS QR: Ditemukan {audit['diff_pixels']} piksel berubah!"
        )

    return final_canvas, layout, audit


def image_to_png_bytes(pil_img: Image.Image) -> bytes:
    """Mengonversi objek PIL.Image menjadi byte PNG lossless tanpa kompresi destruktif."""
    buf = io.BytesIO()
    pil_img.save(buf, format="PNG", optimize=False)
    return buf.getvalue()


def image_to_base64_png(pil_img: Image.Image) -> str:
    """Mengonversi objek PIL.Image menjadi string Base64 PNG lossless."""
    return base64.b64encode(image_to_png_bytes(pil_img)).decode("utf-8")


def sanitize_filename(text: str) -> str:
    """Mengubah teks label menjadi nama berkas yang aman untuk sistem file."""
    cleaned = re.sub(r"[^A-Za-z0-9_\-]+", "_", text.strip()).strip("_")
    return cleaned if cleaned else "QR_EDITED"


def label_from_filename(filename: str) -> str:
    """Mengekstrak label teks dari nama berkas (mis. 'Nur_rukma_sabtu.jpeg' -> 'Nur rukma sabtu')."""
    stem = Path(filename).stem
    return re.sub(r"[_\-]+", " ", stem).strip()