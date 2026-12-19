#!/usr/bin/env python3
"""Ghép cặp TẮT | BẬT (đầu ra của `chup-duyet-canh-quan.mjs`) thành webp có nhãn cho trang duyệt đồ hoạ.

    python3 client/scripts/ghep-duyet-canh-quan.py <thư mục PNG> <thư mục webp ra>

Đọc mọi `<id>-<WxH>-tat.png` có `-bat.png` cùng tên; ghi `<id>-<WxH>.webp` (nhãn ở góc: TẮT hôm nay | BẬT cảnh quan mới).
"""
import os
import sys

from PIL import Image, ImageDraw, ImageFont

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"


def main(src: str, dst: str) -> int:
    os.makedirs(dst, exist_ok=True)
    font = ImageFont.truetype(FONT, 20)
    n = 0
    for name in sorted(os.listdir(src)):
        if not name.endswith("-tat.png"):
            continue
        base = name[: -len("-tat.png")]
        bat = os.path.join(src, base + "-bat.png")
        if not os.path.exists(bat):
            continue
        a = Image.open(os.path.join(src, name)).convert("RGB")
        b = Image.open(bat).convert("RGB")
        w, h = a.size
        c = Image.new("RGB", (w * 2 + 8, h), (16, 16, 16))
        c.paste(a, (0, 0))
        c.paste(b, (w + 8, 0))
        d = ImageDraw.Draw(c, "RGBA")
        for x, t in ((6, "TẮT (hôm nay)"), (w + 14, "BẬT (cảnh quan mới)")):
            tw = d.textlength(t, font=font)
            d.rectangle([x - 4, 6, x + tw + 8, 34], fill=(0, 0, 0, 170))
            d.text((x + 2, 8), t, font=font, fill=(255, 236, 170))
        out = os.path.join(dst, base + ".webp")
        c.save(out, "WEBP", quality=78, method=6)
        print(base, os.path.getsize(out) // 1024, "KB")
        n += 1
    return 0 if n > 0 else 1


if __name__ == "__main__":
    if len(sys.argv) != 3:
        print(__doc__)
        sys.exit(2)
    sys.exit(main(sys.argv[1], sys.argv[2]))
