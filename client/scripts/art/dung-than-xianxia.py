#!/usr/bin/env python3
# Dựng thân người chơi Xianxia (NV-01 nam swordsman / NV-02 nữ heroine; docs/THIET_KE_THAN_XIANXIA.md) từ Xianxia Pixel Pack 2.1 (willYEE, CC0 1.0).
# Tất định (không ngẫu nhiên): cùng gói gốc + cùng script + cùng tham số -> cùng từng byte.
#
#   python3 -I client/scripts/art/dung-than-xianxia.py [--zip <gói.zip>] [--cao 46] [--hero heroine,swordsman] [--preview <ảnh.png>]
#
# Các bước (mỗi khung, riêng từng nhân vật):
#   1. đặt khung gốc (nhìn NGANG, quay phải) lên ô gốc sao cho (body_x, foot_y) của `pack.json` trùng điểm neo (chân giữa ô, sát đáy); ô RỘNG ĐỐI XỨNG quanh thân
#      để sprite đặt giữa ô thì thân vẫn đứng yên khi kiếm vung ra xa (mỗi hoạt ảnh một bề rộng, mọi hoạt ảnh cùng chiều cao);
#   2. thu về chiều cao đích bằng lọc diện tích (BOX) trên ảnh đã nhân alpha (không viền ma);
#   3. ngưỡng độ đục (>= 50 % thì đặc, còn lại trong suốt: viền sắc, không răng cưa mờ);
#   4. nén bảng màu về `MAU` màu lấy từ CHÍNH các khung của nhân vật đó (cắt trung vị, không dither), một bảng cho cả bộ: không sinh màu lạ.
# Hướng trái = lật gương hướng phải (nướng sẵn: `WorldScene` không lật lúc chạy khi có hoạt ảnh). Khung gục tự dựng (xem ANIMS).
import argparse
import colorsys
import hashlib
import io
import json
import sys
import zipfile

from PIL import Image, ImageOps

ZIP_DEFAULT = "/mnt/data/assets-src/xianxia-pixel-pack-willyee/Xianxia_Pixel_Pack_v2.1.zip"
ZIP_SHA256 = "76b73304cb3f961fc071b5cb4e15d9da9ab247c1e68bb98dd97211f5b50b2d8f"
BASE = "Xianxia_Pixel_Pack/characters"
# Hoạt ảnh lấy từ gói: tên -> số khung (pack.json: idle 2, walk 4, attack 4, hurt 2 [khung 0 là bóng trắng loé, khung 1 là dáng bị đánh], fall 1).
# `death` của gói là hiệu ứng TAN thành chấm (khung cuối gần như trống, không còn thấy xác): KHÔNG dùng; 4 khung gục tự dựng từ hurt / fall / idle (xoay 90 độ
# không sinh điểm ảnh lạ): đứng loạng choạng, ngã, nằm nghiêng, nằm yên.
ANIMS = {"idle": 2, "walk": 4, "attack": 4, "hurt": 2, "fall": 1}
HEROES = {"swordsman": "xf_hero_swordsman", "heroine": "xf_hero_heroine"}
MAU = 28  # số màu của bảng đã nén
NGUONG_ALPHA = 128
ORDER = ["idle", "walk", "attack", "hurt", "die"]  # thứ tự khi xếp / xem thử
# Tên hoạt ảnh trong game (textures.ts / player-anim.ts): chém = `slash`
GAME_ANIM = {"idle": "idle", "walk": "walk", "attack": "slash", "hurt": "hurt", "die": "die"}
# Bộ (tiền tố khung / hoạt ảnh) của từng nhân vật trong gói: `me` (mình) và `other` (người khác) dùng CHUNG ảnh (khung trùng ô trong atlas, không tốn điểm ảnh)
PERSONAS = {"heroine": ["me-nu", "other-nu"], "swordsman": ["me-nam", "other-nam"]}
PACK_NAME = "than_xianxia"
# Áo theo trang bị (NV-03 "GIỮ + vẽ lại cho đẹp, nhiều hiệu ứng, hoạ tiết theo TÊN trang bị"): đổi màu phần áo của thân (bảng màu gốc dốc từ tối tới sáng -> bảng dốc của áo), thêm viền cổ / gấu và hoạ tiết.
# Màu lấy từ ba bộ chibi cũ (`gen-assets.mjs` personas): thổ nhung = kem + viền lục; hắc hổ = nâu đen + viền hổ phách; xích lân = đỏ thẫm + viền vàng.
ROBES = {
    "tho_nhung_bao": {"dark": (0x7B, 0x6C, 0x52), "mid": (0xC9, 0xB8, 0x94), "light": (0xF0, 0xE6, 0xC8), "trim": (0x4B, 0xA3, 0x68), "motif": "fleece"},
    "hac_ho_bao": {"dark": (0x0F, 0x0C, 0x0A), "mid": (0x2A, 0x22, 0x1B), "light": (0x4A, 0x3D, 0x30), "trim": (0xE8, 0xA8, 0x38), "motif": "tiger"},
    "xich_lan_bao": {"dark": (0x6E, 0x12, 0x18), "mid": (0xB0, 0x26, 0x22), "light": (0xDC, 0x4A, 0x3A), "trim": (0xFF, 0xD3, 0x4D), "motif": "scale"},
}
# Dải màu của phần áo trong bảng màu gốc của từng nhân vật: (sắc độ thấp, sắc độ cao, độ bão hoà tối thiểu, độ sáng tối thiểu). Nữ: áo đỏ tươi; nam: áo xanh chàm (bão hoà thấp hơn một chút
# nên ngưỡng nới 0.40 / 0.28). Điểm tối (tóc, giày, đai tối) nằm dưới ngưỡng sáng nên không tính là áo.
TUNIC_HUE = {"heroine": (335, 360, 0.5, 0.3), "swordsman": (215, 240, 0.4, 0.28)}
HEAD_SKIP = 0.22  # bỏ 22 % chiều cao thân tính từ đỉnh đầu (dải buộc tóc đỏ không phải áo)
AO_PACK_NAME = "ao_xianxia"
ATLAS_W = 256
# Bề rộng atlas gói ÁO theo nhân vật: thân nam có khung chém rộng 84 (chỉ vừa 2 khung một hàng ở 256) nên atlas áo nam cao 1084 > 1024 (ngân sách của `body-pack.test.ts`); nới 512 thì 488
ROBE_ATLAS_W = {"heroine": 256, "swordsman": 512}
GAP = 2


def doc_zip(path):
    data = open(path, "rb").read()
    got = hashlib.sha256(data).hexdigest()
    if got != ZIP_SHA256:
        sys.exit(f"Gói gốc sai SHA-256 (cần {ZIP_SHA256}, có {got}): không dựng từ gói lạ.")
    return zipfile.ZipFile(io.BytesIO(data))


def khung_goc(z, hero):
    """{anim: [Image RGBA, ...]} theo thứ tự khung."""
    out = {}
    for anim, n in ANIMS.items():
        out[anim] = [
            Image.open(io.BytesIO(z.read(f"{BASE}/{hero}_{anim}_frames/{hero}_{anim}_{i:02d}.png"))).convert("RGBA")
            for i in range(n)
        ]
    return out


def thong_so(z, hero):
    meta = json.loads(z.read("Xianxia_Pixel_Pack/pack.json"))["characters"][hero]
    return meta["body_x"], meta["foot_y"]


def ceil_to(v, m):
    return int(-(-v // m) * m)


def dat_va_thu(im, body_x, foot_y, scale, cell_w, cell_h):
    """Đặt khung lên ô gốc theo neo (giữa ngang, sát đáy) rồi thu BOX về ô đích cell_w x cell_h; ngưỡng alpha."""
    src_w = int(round(cell_w / scale))
    src_h = int(round(cell_h / scale))
    canvas = Image.new("RGBA", (src_w, src_h), (0, 0, 0, 0))
    canvas.paste(im, (src_w // 2 - body_x, src_h - foot_y), im)
    # nhân alpha trước khi thu để màu viền không lẫn nền trong suốt
    r, g, b, a = canvas.split()
    zero = Image.new("L", a.size, 0)
    pm = Image.merge("RGBA", tuple(Image.composite(c, zero, a) for c in (r, g, b)) + (a,))
    small = pm.resize((cell_w, cell_h), Image.BOX)
    out = Image.new("RGBA", small.size, (0, 0, 0, 0))
    pin, pout = small.load(), out.load()
    for y in range(cell_h):
        for x in range(cell_w):
            r_, g_, b_, a_ = pin[x, y]
            if a_ >= NGUONG_ALPHA:
                k = 255.0 / a_  # bỏ nhân trước alpha
                pout[x, y] = (min(255, int(r_ * k + 0.5)), min(255, int(g_ * k + 0.5)), min(255, int(b_ * k + 0.5)), 255)
    return out


def bang_mau(frames):
    """Bảng MAU màu cắt trung vị từ mọi điểm đặc của mọi khung (xếp thành ảnh chữ nhật, tất định)."""
    pixels = []
    for im in frames:
        px = im.load()
        for y in range(im.height):
            for x in range(im.width):
                if px[x, y][3]:
                    pixels.append(px[x, y][:3])
    w = 256
    h = (len(pixels) + w - 1) // w
    sheet = Image.new("RGB", (w, h), pixels[0])
    sheet.putdata(pixels + [pixels[0]] * (w * h - len(pixels)))
    return sheet.quantize(colors=MAU, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)


def ap_bang_mau(im, pal):
    rgb = Image.new("RGB", im.size, (0, 0, 0))
    rgb.paste(im.convert("RGB"), (0, 0))
    out = rgb.quantize(palette=pal, dither=Image.Dither.NONE).convert("RGBA")
    out.putalpha(im.split()[3])
    return out


def nam_xuong_day(im, cell_w, cell_h):
    """Đặt ảnh (đã xoay) giữa ngang, sát đáy ô cell_w x cell_h; cắt phần trống quanh ảnh trước."""
    bb = im.getbbox()
    c = im.crop(bb)
    out = Image.new("RGBA", (cell_w, cell_h), (0, 0, 0, 0))
    out.paste(c, ((cell_w - c.width) // 2, cell_h - c.height), c)
    return out


def dung(z, hero_key, cao):
    """-> {'right': {anim: [Image]}, 'left': {...}}, thước đo {anim: (rộng, cao)}, scale"""
    hero = HEROES[hero_key]
    body_x, foot_y = thong_so(z, hero)
    goc = khung_goc(z, hero)
    than_cao = foot_y - goc["walk"][0].getbbox()[1]
    scale = cao / than_cao
    # chiều cao chung = đỉnh cao nhất (đầu / kiếm giơ) của mọi khung; bề rộng đối xứng riêng từng hoạt ảnh
    top = min(im.getbbox()[1] for fr in goc.values() for im in fr)
    cell_h = ceil_to((foot_y - top) * scale, 4)
    sizes = {}
    for anim, fr in goc.items():
        half = max(max(body_x - im.getbbox()[0], im.getbbox()[2] - body_x) for im in fr)
        sizes[anim] = (ceil_to(2 * half * scale, 4), cell_h)
    right = {a: [dat_va_thu(im, body_x, foot_y, scale, *sizes[a]) for im in fr] for a, fr in goc.items()}
    # 4 khung gục: loạng choạng (hurt 1) -> ngã (fall) -> nằm nghiêng (fall xoay 90) -> nằm yên (idle xoay 90), đầu quay về phía sau (trái)
    lying_w = ceil_to(max(im.getbbox()[3] - im.getbbox()[1] for im in right["idle"]) + 2, 4)
    fall = right["fall"][0]
    die = [
        right["hurt"][1],
        fall,
        nam_xuong_day(fall.transpose(Image.ROTATE_90), lying_w, cell_h),
        nam_xuong_day(right["idle"][0].transpose(Image.ROTATE_90), lying_w, cell_h),
    ]
    right["die"] = die
    del right["fall"]
    # nén bảng màu chung cả bộ
    flat = [im for a in ORDER for im in right[a]]
    pal = bang_mau(flat)
    right = {a: [ap_bang_mau(im, pal) for im in right[a]] for a in ORDER}
    # hướng trái = lật gương (khung gục chỉ một hướng)
    left = {a: [ImageOps.mirror(im) for im in right[a]] for a in ORDER if a != "die"}
    left["die"] = right["die"]
    sizes = {a: right[a][0].size for a in ORDER}
    sizes["die"] = (lying_w, cell_h)  # hai khung nằm rộng lying_w; hai khung đứng cùng bề rộng khung hurt (tính chung theo khung rộng nhất)
    return {"right": right, "left": left}, sizes, scale


def la_ao(c, hue):
    h, sat, v = colorsys.rgb_to_hsv(c[0] / 255, c[1] / 255, c[2] / 255)
    return hue[0] <= h * 360 <= hue[1] and sat >= hue[2] and v >= hue[3]


def lerp3(a, b, t):
    return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(3))


# Chín áo CÒN LẠI (A nêu ở review #1792: người nữ mặc áo chưa có bản vẽ thì hiện thân gốc ĐỎ không nhuộm, mất dấu hiệu áo cao cấp; nhân màu lên nền đỏ không ra xanh / lục được nên phải VẼ áo):
# dữ liệu trang bị (`shared/src/items.ts`) chỉ có MỘT `color` mỗi áo, nên dựng từ màu đó (tối = 0,55 lần, sáng = pha 45 % trắng) + viền theo bậc + hoạ tiết theo TÊN áo (test canh `color` khớp `ITEM_BY_ID`).
def bang_ao(color, trim, motif):
    mid = ((color >> 16) & 255, (color >> 8) & 255, color & 255)
    return {"dark": tuple(int(c * 0.55) for c in mid), "mid": mid, "light": lerp3(mid, (255, 255, 255), 0.45), "trim": trim, "motif": motif, "color": color}


ROBES_THEM = {
    "suong_ho_bao": bang_ao(0xD9E7EC, (0x7F, 0xB4, 0xD8), "frost"),  # Sương Hồ: sương giá, điểm tuyết
    "quy_giap_bao": bang_ao(0x49573F, (0xB8, 0xA0, 0x58), "shell"),  # Quy Giáp: mai rùa, ô gạch so le
    "giao_lan_bao": bang_ao(0x1D3550, (0x8F, 0xD0, 0xE8), "scale"),  # Giao Lân: vảy giao long (cùng hoạ tiết vảy của Xích Lân)
    "han_lang_bao": bang_ao(0x7FA6CC, (0xF2, 0xF6, 0xFA), "fur"),  # Hàn Lang: lông sói lạnh, nét đứng
    "bao_huyet_nguyet": bang_ao(0xA85A4A, (0xE8, 0xC8, 0x6A), "moon"),  # Huyết Nguyệt: chấm đỏ thẫm rải
    "bao_lan_giao": bang_ao(0x2F5F95, (0xE8, 0xC8, 0x6A), "scale"),  # Lân Giao: vảy, viền vàng
    "bao_sa_giap": bang_ao(0x9A7A4A, (0xF0, 0xDC, 0x9A), "sand"),  # Sa Giáp: hạt cát
    "bao_khoi_giap": bang_ao(0x8A919C, (0xE8, 0xEC, 0xF2), "plate"),  # Khôi Giáp: giáp tấm ngang
    "bao_hao_quang": bang_ao(0x7F8A9C, (0xFF, 0xF2, 0xB0), "halo"),  # Hào Quang: điểm sáng lưới chéo
}
ROBES.update(ROBES_THEM)
# Nhóm áo theo GÓI (tải lười mỗi gói ba áo ~96 KB; ba áo / gói vì atlas rộng 256 cao 920 <= 1024 của ngân sách). Gói đầu giữ nguyên; ba gói sau CHỈ cho thân NỮ (thân nam còn sau cờ).
ROBE_GROUPS = {
    "ao_xianxia": ["tho_nhung_bao", "hac_ho_bao", "xich_lan_bao"],
    "ao_xianxia_2": ["suong_ho_bao", "quy_giap_bao", "giao_lan_bao"],
    "ao_xianxia_3": ["han_lang_bao", "bao_huyet_nguyet", "bao_lan_giao"],
    "ao_xianxia_4": ["bao_sa_giap", "bao_khoi_giap", "bao_hao_quang"],
}


def doi_ao(im, cfg, hue, bo_dau=True):
    """Đổi phần áo của MỘT khung (đã nén bảng màu) sang áo `cfg`: màu dốc theo độ sáng gốc, hoạ tiết, viền cổ / gấu (điểm trên / dưới cùng mỗi cột của vùng áo). Tất định."""
    w, h = im.size
    px = im.load()
    out = im.copy()
    po = out.load()
    bb = im.getbbox()
    top = bb[1] if bb else 0
    skip_to = top + int(HEAD_SKIP * (bb[3] - bb[1])) if (bb and bo_dau) else -1
    mask = [(x, y) for y in range(h) for x in range(w) if y >= skip_to and px[x, y][3] == 255 and la_ao(px[x, y], hue)]
    if not mask:
        return out
    vs = {}
    for (x, y) in mask:
        vs[(x, y)] = colorsys.rgb_to_hsv(px[x, y][0] / 255, px[x, y][1] / 255, px[x, y][2] / 255)[2]
    vmin, vmax = min(vs.values()), max(vs.values())
    for (x, y) in mask:
        t = (vs[(x, y)] - vmin) / (vmax - vmin + 1e-9)
        c = lerp3(cfg["dark"], cfg["mid"], t * 2) if t < 0.5 else lerp3(cfg["mid"], cfg["light"], (t - 0.5) * 2)
        m = cfg["motif"]
        if m == "fleece":  # lông tơ: điểm sáng rải đều
            if (x * 3 + y * 5) % 11 == 0:
                c = lerp3(c, (255, 255, 255), 0.35)
        elif m == "tiger":  # vằn hổ: sọc xiên hổ phách đậm trên nền nâu đen
            if (x + y // 2) % 5 in (0, 1) and t > 0.3:
                c = lerp3(c, (0xA8, 0x70, 0x1F), 0.8)
        elif m == "scale":  # vảy: hàng điểm sáng ánh vàng xen hàng tối, so le mỗi ba dòng
            r = y % 3
            q = (x + (2 if (y // 3) % 2 else 0)) % 4
            if r == 0 and q in (0, 1):
                c = lerp3(c, cfg["trim"], 0.28)
            elif r == 2:
                c = lerp3(c, cfg["dark"], 0.30)
        elif m == "frost":  # sương giá: điểm tuyết thưa
            if (x * 7 + y * 3) % 13 == 0:
                c = lerp3(c, (255, 255, 255), 0.6)
        elif m == "shell":  # mai rùa: đường ô gạch so le tối
            if y % 4 == 0 or (x + (2 if (y // 4) % 2 else 0)) % 4 == 0:
                c = lerp3(c, cfg["dark"], 0.45)
        elif m == "fur":  # lông sói: nét đứng ngắn tối + điểm sáng
            if (x * 5 + y) % 7 in (0, 1) and y % 3 != 0:
                c = lerp3(c, cfg["dark"], 0.35)
            elif (x * 3 + y * 5) % 17 == 0:
                c = lerp3(c, (255, 255, 255), 0.4)
        elif m == "moon":  # huyết nguyệt: chấm thẫm rải đều, vài điểm viền
            if (x * 5 + y * 7) % 17 == 0:
                c = lerp3(c, cfg["dark"], 0.7)
            elif (x * 11 + y * 3) % 23 == 0:
                c = lerp3(c, cfg["trim"], 0.5)
        elif m == "sand":  # hạt cát: chấm sáng và tối xen
            if (x * 13 + y * 7) % 9 == 0:
                c = lerp3(c, cfg["light"], 0.7)
            elif (x * 3 + y * 11) % 10 == 0:
                c = lerp3(c, cfg["dark"], 0.5)
        elif m == "plate":  # giáp tấm: dải ngang tối rồi sáng
            if y % 5 == 0:
                c = lerp3(c, cfg["dark"], 0.45)
            elif y % 5 == 1:
                c = lerp3(c, cfg["light"], 0.3)
        elif m == "halo":  # hào quang: lưới điểm sáng chéo
            if (x * 2 + y) % 9 == 0:
                c = lerp3(c, cfg["trim"], 0.7)
        po[x, y] = c + (255,)
    cols = {}
    for (x, y) in mask:
        cols.setdefault(x, []).append(y)
    for x, ys in cols.items():
        po[x, min(ys)] = cfg["trim"] + (255,)
        po[x, max(ys)] = cfg["trim"] + (255,)
    return out


def ao_cho(res, robe_id, hue):
    """Áo `robe_id` cho cả bộ khung `res` (kết quả `dung`): đổi áo ở hướng phải rồi lật gương sang trái; khung gục chỉ một hướng (hai khung nằm không bỏ phần đầu)."""
    cfg = ROBES[robe_id]
    right = {}
    for a in ORDER:
        right[a] = [doi_ao(im, cfg, hue, bo_dau=not (a == "die" and i >= 2)) for i, im in enumerate(res["right"][a])]
    left = {a: [ImageOps.mirror(im) for im in right[a]] for a in ORDER if a != "die"}
    left["die"] = right["die"]
    return {"right": right, "left": left}


def xep_atlas(items, width=ATLAS_W):
    """items: [(tên khung, Image)] -> (ảnh atlas, {tên: (x, y, w, h)}). Xếp kệ theo thứ tự vào, rộng `width` (mặc định ATLAS_W), cách GAP điểm, tất định."""
    pos = {}
    x = y = row_h = 0
    for name, im in items:
        if x + im.width + GAP > width:
            x, y, row_h = 0, y + row_h + GAP, 0
        pos[name] = (x + GAP, y + GAP, im.width, im.height)
        x += im.width + GAP
        row_h = max(row_h, im.height)
    height = ceil_to(y + row_h + 2 * GAP, 4)
    atlas = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    for name, im in items:
        px, py, _w, _h = pos[name]
        atlas.paste(im, (px, py))
    return atlas, pos


def khung_ten(persona, anim, direction, i):
    a = GAME_ANIM[anim]
    return f"{persona}-{a}-{i}" if anim == "die" else f"{persona}-{a}-{direction}-{i}"


def xuat_goi(items_by_hero, out_dir):
    """Ghi atlas.png + atlas.json (Phaser) của gói `atlas:than_xianxia`; `me-*` và `other-*` dùng chung ô ảnh."""
    import os

    frames = []  # (tên, ảnh) cho bản `me-*`
    alias = []  # (tên bản chép, tên gốc)
    for hero_key, (res, _sizes, _s) in items_by_hero:
        me, other = PERSONAS[hero_key]
        for anim in ORDER:
            for direction in ("right", "left"):
                if anim == "die" and direction == "left":
                    continue  # khung gục một hướng
                for i, im in enumerate(res[direction][anim]):
                    n = khung_ten(me, anim, direction, i)
                    frames.append((n, im))
                    alias.append((khung_ten(other, anim, direction, i), n))
    return ghi_atlas(frames, alias, out_dir)


def ghi_atlas(frames, alias, out_dir, width=ATLAS_W):
    """Xếp `frames` ([(tên, ảnh)]) vào atlas, ghi atlas.png + atlas.json; `alias` = [(tên bản chép, tên gốc)] dùng chung ô ảnh."""
    import os

    atlas, pos = xep_atlas(frames, width)
    os.makedirs(out_dir, exist_ok=True)
    atlas.save(os.path.join(out_dir, "atlas.png"), optimize=True, compress_level=9)

    def entry(rect):
        x, y, w, h = rect
        return {"frame": {"x": x, "y": y, "w": w, "h": h}, "rotated": False, "trimmed": False,
                "spriteSourceSize": {"x": 0, "y": 0, "w": w, "h": h}, "sourceSize": {"w": w, "h": h}}

    table = {n: entry(r) for n, r in pos.items()}
    for copy, orig in alias:
        table[copy] = entry(pos[orig])
    meta = {"app": "client/scripts/art/dung-than-xianxia.py", "version": "1.0", "image": "atlas.png", "format": "RGBA8888",
            "size": {"w": atlas.width, "h": atlas.height}, "scale": "1"}
    with open(os.path.join(out_dir, "atlas.json"), "w", encoding="utf-8") as f:
        json.dump({"frames": table, "meta": meta}, f, ensure_ascii=False, indent=2, sort_keys=False)
        f.write("\n")
    return atlas.size, len(frames), len(table)


def xuat_goi_ao(res, hero_key, out_dir, nhom="ao_xianxia"):
    """Gói áo: mỗi áo một bộ `robe-<id>-nu` (nữ) đủ 28 khung như thân; KHÔNG bản `other-*` (người khác mặc cùng áo dùng chung bộ)."""
    suffix = {"heroine": "nu", "swordsman": "nam"}[hero_key]
    hue = TUNIC_HUE[hero_key]
    frames = []
    for robe_id in ROBE_GROUPS[nhom]:
        r = ao_cho(res, robe_id, hue)
        persona = f"robe-{robe_id}-{suffix}"
        for anim in ORDER:
            for direction in ("right", "left"):
                if anim == "die" and direction == "left":
                    continue
                for i, im in enumerate(r[direction][anim]):
                    frames.append((khung_ten(persona, anim, direction, i), im))
    return ghi_atlas(frames, [], out_dir, ROBE_ATLAS_W[hero_key])


def xem_truoc(items, out_path, zoom=4):
    """Ảnh xem thử: mỗi (nhãn, kết quả) hai hàng (phải / trái), phóng nguyên số, nền cỏ."""
    pad = 4
    rows = []
    for label, (res, _sizes, _s) in items:
        for d in ("right", "left"):
            rows.append((f"{label} {d}", [im for a in ORDER for im in res[d][a]]))
    width = max(sum(im.width * zoom + pad for im in r) for _, r in rows) + pad
    height = sum(max(im.height for im in r) * zoom + pad for _, r in rows) + pad
    cv = Image.new("RGBA", (width, height), (110, 150, 90, 255))
    y = pad
    for _, r in rows:
        x = pad
        h = max(im.height for im in r)
        for im in r:
            big = im.resize((im.width * zoom, im.height * zoom), Image.NEAREST)
            cv.paste(big, (x, y + (h - im.height) * zoom), big)
            x += big.width + pad
        y += h * zoom + pad
    cv.convert("RGB").save(out_path)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--zip", default=ZIP_DEFAULT)
    ap.add_argument("--cao", default="46", help="chiều cao đích của thân (điểm ảnh); nhiều giá trị cách nhau dấu phẩy để xem thử")
    ap.add_argument("--hero", default="heroine,swordsman")
    ap.add_argument("--preview")
    ap.add_argument("--out", help="thư mục gói (vd client/public/packs/atlas-than_xianxia): ghi atlas.png + atlas.json")
    ap.add_argument("--robes", help="thư mục gói ÁO (vd client/public/packs/atlas-ao_xianxia): ghi gói áo theo trang bị cho nhân vật đầu tiên của --hero")
    ap.add_argument("--nhom", default="ao_xianxia", choices=sorted(ROBE_GROUPS), help="nhóm áo của --robes (ba áo mỗi gói); chỉ thân nữ có ba nhóm sau")
    ap.add_argument("--zoom", type=int, default=4)
    args = ap.parse_args()
    z = doc_zip(args.zip)
    items = []
    for h in args.hero.split(","):
        for c in args.cao.split(","):
            r = dung(z, h, int(c))
            items.append((f"{h} {c}", r))
            print(f"{h} cao {c}: thu {r[2]:.3f}; ô " + ", ".join(f"{a} {w}x{ht}" for a, (w, ht) in r[1].items()))
    if args.preview:
        xem_truoc(items, args.preview, args.zoom)
    if args.robes:
        if len(args.cao.split(",")) != 1 or len(items) != 1:
            sys.exit("--robes cần đúng MỘT --hero và MỘT --cao")
        hero_key = items[0][0].split()[0]
        if args.nhom != "ao_xianxia" and hero_key != "heroine":
            sys.exit("chỉ thân NỮ (heroine) có các nhóm áo ao_xianxia_2..4")
        (w, h), n, total = xuat_goi_ao(items[0][1][0], hero_key, args.robes, args.nhom)
        print(f"Đã ghi {args.robes}: atlas {w}x{h}, {n} ô ảnh, {total} tên khung")
    if args.out:
        if len(args.cao.split(",")) != 1:
            sys.exit("--out cần đúng MỘT giá trị --cao")
        by_hero = [(label.split()[0], r) for label, r in items]
        (w, h), n, total = xuat_goi(by_hero, args.out)
        print(f"Đã ghi {args.out}: atlas {w}x{h}, {n} ô ảnh, {total} tên khung")


if __name__ == "__main__":
    main()
