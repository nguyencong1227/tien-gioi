#!/usr/bin/env python3
# Dựng THÂN NPC trên bản đồ từ **Wuxia RTS Pixel Asset Pack, Free Lite v1.0 (DQYYY)** cho NPC-02 / NPC-05 / NPC-08 (người dùng duyệt phương án A ngày 1/12/2026: "A cho chân dung + B cho thân";
# `~/TT/orchestra/DUYET_DO_HOA.json`). Đây là GÓI RIÊNG (AGENTS.md nguồn 4, QUYET_DINH_M3 mục 63, docs/THIET_KE_GOI_TAI_NGUYEN_RIENG.md, docs/GIAY_PHEP_TAI_NGUYEN_RIENG.md mục F):
# cấm phân phối lại / đóng gói lại / dùng huấn luyện AI. Vì vậy:
#   - script này chỉ là MÃ; gói gốc đọc từ /mnt/data/assets-private/src và ĐẦU RA ghi vào /mnt/data/assets-private/dist/wuxia_npc (phục vụ ở /assets-private/ qua ASSETS_PRIVATE_DIR),
#     KHÔNG BAO GIỜ vào git / client/public / dist / Docker / APK: script TỪ CHỐI ghi vào bất kỳ chỗ nào nằm trong kho mã này;
#   - tất định (cùng gói gốc + cùng script -> cùng từng byte), kiểm SHA-256 của zip gốc trước khi đọc.
#
#   python3 -I client/scripts/art/dung-than-npc-wuxia.py [--zip <gói.zip>] [--out /mnt/data/assets-private/dist/wuxia_npc]
#   rồi: npm run assets-private:manifest -w server -- --title wuxia_npc="Wuxia RTS Pixel Lite (DQYYY)" --url wuxia_npc=https://dqyyy.itch.io/wuxia-rts-pixel-asset-pack --license wuxia_npc="Tài sản riêng, cấm phân phối lại"
#   (nhớ KHỞI ĐỘNG LẠI máy chủ để nạp manifest mới)
#
# Mỗi NPC một ảnh PNG 36 x 42 (đúng cỡ khung chibi hiện tại `npc-<id>` của atlas chính nên không đổi bố cục): khung ĐỨNG quay xuống (South) của vai, cắt sát hình, thu về cao <= 40 điểm bằng lọc diện tích (BOX),
# ngưỡng độ đục (viền sắc), nén 32 màu (cắt trung vị), căn giữa ngang và sát đáy. Hai lái buôn dùng cùng vai Nông dân (Farmer); Phó Quang đổi màu áo xanh sang nâu đỏ để phân biệt với Mạc Thông.
import argparse
import colorsys
import hashlib
import io
import os
import sys
import zipfile

from PIL import Image

ZIP_DEFAULT = "/mnt/data/assets-private/src/wuxia-rts-lite-dqyyy/Wuxia_RTS_Pixel_Lite_v1.0.zip"
ZIP_SHA256 = "2212ddb7924272564a5c04f9b066807ce6213cc8dd32160e986bbc87d79434ce"
OUT_DEFAULT = "/mnt/data/assets-private/dist/wuxia_npc"
REPO = os.path.realpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", ".."))
CELL_W, CELL_H = 36, 42
FIG_H = 40  # cao tối đa của hình (chibi cũ cao 41 gồm bóng)
FIG_W = 34
MAU = 32
NGUONG_ALPHA = 128
BASE = "Wuxia_RTS_Pixel_Lite_v1.0/01_Characters"
# id NPC -> (nhóm đơn vị, vai, hoạt ảnh, hướng, số khung, đổi màu áo?)
NPCS = {
    "duoc_su": ("Special_Units", "Herbalist", "Walk", "South", 1, None),  # NPC-02 Hà lão (vai Herbalist không có khung Idle: khung đi đầu tiên là tư thế đứng)
    "lai_buon": ("Core_Units", "Farmer", "Idle", "South", 1, None),  # NPC-05 Mạc Thông
    "lai_buon_suong": ("Core_Units", "Farmer", "Idle", "South", 1, "nau_do"),  # NPC-08 Phó Quang
}
# đổi màu áo: dải màu sắc (độ) -> màu sắc đích (độ)
RECOLOR = {"nau_do": ((190, 260), 14)}


def cam_ghi_trong_kho(path):
    """Thoát nếu `path` nằm trong kho mã (gói riêng KHÔNG BAO GIỜ vào git / client/public / dist)."""
    real = os.path.realpath(path)
    if real == REPO or real.startswith(REPO + os.sep):
        sys.exit(f"TỪ CHỐI: {real} nằm trong kho mã ({REPO}). Tệp của gói riêng KHÔNG được vào kho (mục 63).")


def doc_zip(path):
    data = open(path, "rb").read()
    got = hashlib.sha256(data).hexdigest()
    if got != ZIP_SHA256:
        sys.exit(f"Gói gốc sai SHA-256 (cần {ZIP_SHA256}, có {got}): không dựng từ gói lạ.")
    return zipfile.ZipFile(io.BytesIO(data))


def khung(z, group, role, anim, direction, i):
    name = f"{BASE}/{group}/{role}/Game_Ready_Frames/{role}_{anim}_{direction}_{i:02d}.png"
    return Image.open(io.BytesIO(z.read(name))).convert("RGBA")


def thu(im):
    """Cắt sát hình, thu BOX về vừa FIG_W x FIG_H, nhân alpha trước khi thu, ngưỡng alpha."""
    c = im.crop(im.getbbox())
    s = min(FIG_H / c.height, FIG_W / c.width)
    w, h = max(1, round(c.width * s)), max(1, round(c.height * s))
    r, g, b, a = c.split()
    zero = Image.new("L", a.size, 0)
    pm = Image.merge("RGBA", tuple(Image.composite(ch, zero, a) for ch in (r, g, b)) + (a,))
    small = pm.resize((w, h), Image.BOX)
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    pin, pout = small.load(), out.load()
    for y in range(h):
        for x in range(w):
            r_, g_, b_, a_ = pin[x, y]
            if a_ >= NGUONG_ALPHA:
                k = 255.0 / a_
                pout[x, y] = (min(255, int(r_ * k + 0.5)), min(255, int(g_ * k + 0.5)), min(255, int(b_ * k + 0.5)), 255)
    return out


def nen_mau(im):
    pixels = [p[:3] for p in im.getdata() if p[3]]
    w = 64
    h = (len(pixels) + w - 1) // w
    sheet = Image.new("RGB", (w, h), pixels[0])
    sheet.putdata(pixels + [pixels[0]] * (w * h - len(pixels)))
    pal = sheet.quantize(colors=MAU, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    rgb = Image.new("RGB", im.size, (0, 0, 0))
    rgb.paste(im.convert("RGB"), (0, 0))
    out = rgb.quantize(palette=pal, dither=Image.Dither.NONE).convert("RGBA")
    out.putalpha(im.split()[3])
    return out


def doi_mau_ao(im, kind):
    (lo, hi), target = RECOLOR[kind]
    out = im.copy()
    px = out.load()
    for y in range(out.height):
        for x in range(out.width):
            r, g, b, a = px[x, y]
            if a != 255:
                continue
            h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
            if lo <= h * 360 <= hi and s >= 0.25:
                nr, ng, nb = colorsys.hsv_to_rgb(target / 360, s, v)
                px[x, y] = (round(nr * 255), round(ng * 255), round(nb * 255), 255)
    return out


def dat_o(fig):
    cell = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
    cell.paste(fig, ((CELL_W - fig.width) // 2, CELL_H - 1 - fig.height), fig)
    return cell


def dung(z, npc_id):
    group, role, anim, direction, i, recolor = NPCS[npc_id]
    fig = nen_mau(thu(khung(z, group, role, anim, direction, i)))
    if recolor:
        fig = doi_mau_ao(fig, recolor)
    return dat_o(fig)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--zip", default=ZIP_DEFAULT)
    ap.add_argument("--out", default=OUT_DEFAULT)
    args = ap.parse_args()
    cam_ghi_trong_kho(args.out)
    z = doc_zip(args.zip)
    os.makedirs(args.out, exist_ok=True)
    for npc_id in NPCS:
        cell = dung(z, npc_id)
        cell.save(os.path.join(args.out, f"{npc_id}.png"), optimize=True, compress_level=9)
        print(f"{npc_id}: {NPCS[npc_id][1]} -> {cell.size}")


if __name__ == "__main__":
    main()
