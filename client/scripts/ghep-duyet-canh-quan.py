#!/usr/bin/env python3
"""Ghép cặp TẮT | BẬT (đầu ra của `chup-duyet-canh-quan.mjs`) thành webp có nhãn cho trang duyệt đồ hoạ.

    python3 client/scripts/ghep-duyet-canh-quan.py <thư mục PNG> <thư mục webp ra> [--mode scenery|fx]

Đọc mọi `<id>-<WxH>-tat.png` có `-bat.png` cùng tên; ghi `<id>-<WxH>.webp` (nhãn ở góc, theo chế độ chụp):
  scenery: TẮT (hôm nay) | BẬT (cảnh quan mới)
  fx (#2628 / #2633, cả hai nửa đều có cảnh quan, nửa BẬT chỉ thêm hiệu ứng): TẮT (hôm nay) | BẬT (thêm hiệu ứng)
Chế độ lấy từ `--mode`, không có thì từ tệp `mode.txt` mà `chup-duyet-canh-quan.mjs` ghi vào thư mục PNG (để không ai quên cờ và dán nhầm nhãn), không có nữa thì `scenery`.
"""
import os
import sys

from PIL import Image, ImageDraw, ImageFont

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
# Tên tệp dấu chế độ do `chup-duyet-canh-quan.mjs` ghi (test `ghep-duyet-canh-quan.test.ts` canh hai bên cùng một tên).
MODE_MARKER = "mode.txt"
# Nhãn (trái, phải) theo chế độ chụp: khớp `DUYET_MODES` của `chup-duyet-url.mjs`.
LABELS = {
    "scenery": ("TẮT (hôm nay)", "BẬT (cảnh quan mới)"),
    "fx": ("TẮT (hôm nay)", "BẬT (thêm hiệu ứng)"),
}


def read_mode(src: str, flag: str | None) -> str:
    """`--mode` thắng; không có thì đọc dấu `mode.txt` trong thư mục PNG; không có nữa thì `scenery`. Chế độ lạ thì dừng (không dán nhầm nhãn)."""
    mode = flag
    if mode is None:
        marker = os.path.join(src, MODE_MARKER)
        if os.path.exists(marker):
            with open(marker, encoding="utf-8") as f:
                mode = f.read().strip()
    mode = mode or "scenery"
    if mode not in LABELS:
        print(f"--mode phải là {' | '.join(LABELS)} (nhận {mode!r})", file=sys.stderr)
        sys.exit(2)
    return mode


def main(src: str, dst: str, flag: str | None = None) -> int:
    mode = read_mode(src, flag)
    left, right = LABELS[mode]
    print(f"nhãn ({mode}): {left} | {right}")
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
        for x, t in ((6, left), (w + 14, right)):
            tw = d.textlength(t, font=font)
            d.rectangle([x - 4, 6, x + tw + 8, 34], fill=(0, 0, 0, 170))
            d.text((x + 2, 8), t, font=font, fill=(255, 236, 170))
        out = os.path.join(dst, base + ".webp")
        c.save(out, "WEBP", quality=78, method=6)
        print(base, os.path.getsize(out) // 1024, "KB")
        n += 1
    return 0 if n > 0 else 1


if __name__ == "__main__":
    args = sys.argv[1:]
    flag = None
    if "--mode" in args:
        i = args.index("--mode")
        flag = args[i + 1] if i + 1 < len(args) else ""
        del args[i : i + 2]
    if len(args) != 2:
        print(__doc__)
        sys.exit(2)
    sys.exit(main(args[0], args[1], flag))
