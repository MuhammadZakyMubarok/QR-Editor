from __future__ import annotations

import os
from functools import lru_cache
from PIL import ImageFont


@lru_cache(maxsize=1)
def detect_bold_serif_font() -> str | None:
    """
    Memindai direktori font sistem (Linux/Google Colab, Windows, maupun macOS)
    untuk menemukan font Serif tebal (Bold Serif) yang menyerupai gaya acuan.
    Hasil pemindaian di-cache agar tidak memindai disk berulang kali.
    """
    priority_paths = [
        # Linux / Google Colab
        "/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf",
        "/usr/share/fonts/truetype/freefont/FreeSerifBold.ttf",
        "/usr/share/fonts/truetype/liberation2/LiberationSerif-Bold.ttf",
        "/usr/share/fonts/truetype/noto/NotoSerif-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf",
        # Windows
        r"C:\Windows\Fonts\timesbd.ttf",
        r"C:\Windows\Fonts\georgiab.ttf",
        r"C:\Windows\Fonts\cambriab.ttf",
        r"C:\Windows\Fonts\palab.ttf",
        r"C:\Windows\Fonts\times.ttf",
        # macOS
        "/System/Library/Fonts/Supplemental/Times New Roman Bold.ttf",
        "/Library/Fonts/Times New Roman Bold.ttf",
    ]

    for font_path in priority_paths:
        if os.path.exists(font_path):
            try:
                ImageFont.truetype(font_path, 20)
                return font_path
            except Exception:
                continue

    # Pencarian dinamis pada direktori font Linux jika lokasi berbeda
    font_root = "/usr/share/fonts"
    if os.path.exists(font_root):
        for root, _, filenames in os.walk(font_root):
            for fname in sorted(filenames):
                lower_name = fname.lower()
                if lower_name.endswith(".ttf") and "serif" in lower_name and "bold" in lower_name:
                    candidate = os.path.join(root, fname)
                    try:
                        ImageFont.truetype(candidate, 20)
                        return candidate
                    except Exception:
                        continue

    return None


DEFAULT_SERIF_FONT_PATH: str | None = detect_bold_serif_font()


def load_label_font(
    font_size: int,
    font_path: str | None = None,
) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    """
    Memuat objek font Serif TrueType sesuai ukuran yang diminta,
    dengan fallback aman ke font default PIL jika TrueType tidak tersedia.
    """
    resolved_path = font_path if font_path is not None else DEFAULT_SERIF_FONT_PATH
    if resolved_path:
        try:
            return ImageFont.truetype(resolved_path, font_size)
        except Exception:
            pass
    return ImageFont.load_default()