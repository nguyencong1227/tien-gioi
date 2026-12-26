#!/usr/bin/env python3
"""Đưa 27 chân dung NPC vẽ bằng FLUX.3 Klein (QUYET_DINH_M3 mục 109, 113) vào gói `art:npc`, TẤT ĐỊNH.

Ảnh giao (256x256, nền trong) nằm NGOÀI repo, băm phải khớp `webpSha256` của tệp nguồn giao kèm. Phần lớn chép NGUYÊN BYTE. Bảy ảnh có lỗi nhỏ thì sửa bằng ba phép ở `SUA`
rồi mã hoá lại WebP sạch (tham số ghi vào `postProcess` của `docs/art/nguon/<tên>.json`):
  - `nen`: gỡ mảng nền xám còn sót cạnh tóc / đèn (loang từ vùng trong suốt qua điểm gần màu nền xám);
  - `mo`: làm phẳng ký hiệu lạ trên đồng tiền / băng trán (lấy trung vị trong ô tròn / chữ nhật): luật "không chữ lạ trên hình";
  - `phu`: xoá nét đỏ giống chữ trên lá phù rồi vẽ hai nét sóng trơn.

Dùng:  python3 -I client/scripts/art/chan-dung-flux.py --giao <thư mục ban-giao> --ra <thư mục ảnh ra>
In một dòng JSON: { "<cdNN>": { sha256, bytes, giaoSha256, sua } }.
"""
import argparse
import hashlib
import io
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFilter

# Hai chân dung nữ chọn phương án V1 (mục 113 điểm 4)
V1 = ("cd18", "cd24")
SUA = {
    "cd04": [["mo", "tron", 240, 128, 7], ["mo", "tron", 240, 153, 5]],
    "cd06": [["nen", 40, 34, [[224, 72], [251, 74]], [192, 40, 256, 176]]],
    "cd10": [["mo", "tron", 214, 150, 8]],
    "cd11": [["mo", "o", 139, 53, 161, 64]],
    "cd14": [["phu"]],
    "cd18": [["nen", 26, 2, [[190, 190], [202, 252]]]],
    "cd24": [["nen", 26, 2, []]],
}


def sha(b):
    return hashlib.sha256(b).hexdigest()


def go_nen(im, nguong, am, giong, o=(0, 0, 256, 256)):
    """Loang từ vùng trong suốt (và các điểm `giong` nằm trong khe kín) sang điểm XÁM của nền (chênh kênh <= `nguong`, đỏ hơn lam tối đa `am`, sáng vừa) trong ô `o`; dừng ở nét tối và màu tươi.
    Sau đó bỏ các mẩu rời dưới 14 điểm (tóc bay bị đứt vụn)."""
    p = im.load()

    def xam(c):
        r, g, b, a = c
        return a > 0 and 48 <= (r + g + b) / 3 <= 112 and max(r, g, b) - min(r, g, b) <= nguong and b >= r - am

    hang = [(x, y) for y in range(o[1], o[3]) for x in range(o[0], o[2]) if p[x, y][3] == 0]
    for x, y in giong:
        if not xam(p[x, y]):
            sys.exit(f"giống ({x}, {y}) không phải nền: {p[x, y]}")
        p[x, y] = (0, 0, 0, 0)
        hang.append((x, y))
    while hang:
        x, y = hang.pop()
        for u, v in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if o[0] <= u < o[2] and o[1] <= v < o[3] and xam(p[u, v]):
                p[u, v] = (0, 0, 0, 0)
                hang.append((u, v))
    _mau_roi(im, 14)


def _mau_roi(im, it):
    w, h = im.size
    p = im.load()
    xem = set()
    for y in range(h):
        for x in range(w):
            if p[x, y][3] == 0 or (x, y) in xem:
                continue
            xem.add((x, y))
            hang, khoi = [(x, y)], []
            while hang:
                a, b = hang.pop()
                khoi.append((a, b))
                for u in (a - 1, a, a + 1):
                    for v in (b - 1, b, b + 1):
                        if 0 <= u < w and 0 <= v < h and p[u, v][3] and (u, v) not in xem:
                            xem.add((u, v))
                            hang.append((u, v))
            if len(khoi) < it:
                for q in khoi:
                    p[q] = (0, 0, 0, 0)


def lam_mo(im, kieu, *o):
    mem = im.filter(ImageFilter.MedianFilter(9)).filter(ImageFilter.GaussianBlur(1.6))
    mat_na = Image.new("L", im.size, 0)
    d = ImageDraw.Draw(mat_na)
    if kieu == "tron":
        x, y, r = o
        d.ellipse((x - r, y - r, x + r, y + r), fill=255)
    else:
        d.rectangle(o, fill=255)
    a = im.getchannel("A")
    im.paste(mem, (0, 0), mat_na)
    im.putalpha(a)


def ve_phu(im):
    """Lá phù CD-14: nét đỏ -> màu giấy lấy cùng hàng, rồi hai nét sóng son."""
    p = im.load()
    o = (198, 126, 247, 212)

    def do(c):
        return c[3] > 0 and c[0] - c[1] > 42 and c[1] < 150 and c[0] < 215

    def giay(c):
        return c[3] > 0 and c[0] > 195 and c[1] > 160 and c[2] > 90

    xoa = set()
    for y in range(o[1], o[3]):
        for x in range(o[0], o[2]):
            if y > 190 and x > 214:  # ngón tay
                continue
            if do(p[x, y]):
                xoa.update((x + i, y + j) for i in (-2, -1, 0, 1, 2) for j in (-1, 0, 1))
    goc = im.copy().load()
    for x, y in xoa:
        if (y > 189 and x > 215) or goc[x, y][3] == 0:
            continue
        gan = [goc[u, y] for u in range(x - 26, x + 27) if 0 <= u < 256 and (u, y) not in xoa and giay(goc[u, y])]
        if gan:
            gan.sort(key=sum)
            p[x, y] = gan[len(gan) // 2]
    d = ImageDraw.Draw(im)
    song = [(226, 137), (231, 143), (224, 150), (229, 157), (221, 164), (226, 171), (218, 178)]
    d.line(song, fill=(168, 52, 44, 255), width=3, joint="curve")
    d.line([(x - 9, y + 3) for x, y in song[1:-1]], fill=(168, 52, 44, 255), width=2, joint="curve")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--giao", required=True)
    ap.add_argument("--ra", required=True)
    a = ap.parse_args()
    nguon = json.load(open(os.path.join(a.giao, "chan-dung/nguon.json"), encoding="utf8"))
    nu = json.load(open(os.path.join(a.giao, "chan-dung-nu/nguon.json"), encoding="utf8"))
    os.makedirs(a.ra, exist_ok=True)
    kq = {}
    for i in range(1, 28):
        ten = f"cd{i:02d}"
        if ten in V1:
            tep, bam = f"chan-dung-nu/{ten}-V1.webp", nu[f"{ten}-V1"]["webpSha256"]
        else:
            tep, bam = f"chan-dung/{ten}.webp", nguon[ten]["webpSha256"]
        b = goc = open(os.path.join(a.giao, tep), "rb").read()
        if sha(goc) != bam:
            sys.exit(f"{tep}: băm không khớp tệp nguồn")
        if ten in SUA:
            im = Image.open(io.BytesIO(goc)).convert("RGBA")
            for viec, *ts in SUA[ten]:
                {"nen": go_nen, "mo": lam_mo, "phu": ve_phu}[viec](im, *ts)
            ra = io.BytesIO()
            im.save(ra, "WEBP", quality=90, method=6)
            b = ra.getvalue()
        open(os.path.join(a.ra, f"{ten}.webp"), "wb").write(b)
        kq[ten] = {"sha256": sha(b), "bytes": len(b), "giaoSha256": bam, "sua": SUA.get(ten, [])}
    print(json.dumps(kq))


main()
