#!/usr/bin/env python3
# Dựng CHÂN DUNG NPC ở hộp thoại từ Xianxia Pixel Pack 2.1 (willYEE, CC0 1.0), người dùng duyệt NPC-01 / 02 / 03 / 05 / 06 / 07 / 08 phương án A ngày 1/12/2026
# (`~/TT/orchestra/DUYET_DO_HOA.json`: "A cho chân dung"). Tất định: cùng gói gốc + cùng script -> cùng từng byte.
#
#   python3 -I client/scripts/art/dung-chan-dung-xianxia.py [--zip <gói.zip>] [--out client/public/packs/atlas-chan_dung_xianxia]
#
# Mỗi chân dung: khung `xf_npc_<vai>_neutral.png` (cao 128, rộng 119-177) cắt / đệm về VUÔNG 128 x 128 quanh khuôn mặt (điểm giữa mặt theo FACE_X), giữ NGUYÊN điểm ảnh (không thu phóng, không đổi màu):
# hộp thoại hiện ảnh vuông ở 64 px CSS nên màn mật độ 2 (điện thoại) thấy 1:1, màn thường thu một nửa. Đặt trong gói loại `atlas` (không phải `art`: gói `art-*` là ảnh AI của nhóm, bị `check-credits` đòi JSON nguồn).
import argparse
import hashlib
import io
import os
import sys
import zipfile

from PIL import Image

ZIP_DEFAULT = "/mnt/data/assets-src/xianxia-pixel-pack-willyee/Xianxia_Pixel_Pack_v2.1.zip"
ZIP_SHA256 = "76b73304cb3f961fc071b5cb4e15d9da9ab247c1e68bb98dd97211f5b50b2d8f"
BASE = "Xianxia_Pixel_Pack/characters"
SIZE = 128
# vai trong gói -> hoành độ (điểm ảnh gốc) của giữa khuôn mặt, để cắt vuông 128 quanh đó
FACE_X = {"elder": 62, "herbalist": 60, "blacksmith": 80, "peddler": 105, "constable": 62, "general": 64}


def doc_zip(path):
    data = open(path, "rb").read()
    got = hashlib.sha256(data).hexdigest()
    if got != ZIP_SHA256:
        sys.exit(f"Gói gốc sai SHA-256 (cần {ZIP_SHA256}, có {got}): không dựng từ gói lạ.")
    return zipfile.ZipFile(io.BytesIO(data))


def vuong(im, face_x):
    """Cắt / đệm về SIZE x SIZE quanh hoành độ face_x (chiều cao gốc đã là SIZE)."""
    w, h = im.size
    assert h == SIZE, f"chiều cao gốc {h} != {SIZE}"
    left = max(0, min(w - SIZE, face_x - SIZE // 2)) if w >= SIZE else 0
    box = im.crop((left, 0, min(w, left + SIZE), SIZE))
    out = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    out.paste(box, ((SIZE - box.width) // 2, 0), box)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--zip", default=ZIP_DEFAULT)
    ap.add_argument("--out", default="client/public/packs/atlas-chan_dung_xianxia")
    args = ap.parse_args()
    z = doc_zip(args.zip)
    os.makedirs(args.out, exist_ok=True)
    for role, fx in FACE_X.items():
        im = Image.open(io.BytesIO(z.read(f"{BASE}/xf_npc_{role}_neutral.png"))).convert("RGBA")
        out = vuong(im, fx)
        out.save(os.path.join(args.out, f"{role}.png"), optimize=True, compress_level=9)
        print(f"{role}: {im.size} -> {out.size}")


if __name__ == "__main__":
    main()
