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
ATLAS_W = 256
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


def xep_atlas(items):
    """items: [(tên khung, Image)] -> (ảnh atlas, {tên: (x, y, w, h)}). Xếp kệ theo thứ tự vào, rộng ATLAS_W, cách GAP điểm, tất định."""
    pos = {}
    x = y = row_h = 0
    for name, im in items:
        if x + im.width + GAP > ATLAS_W:
            x, y, row_h = 0, y + row_h + GAP, 0
        pos[name] = (x + GAP, y + GAP, im.width, im.height)
        x += im.width + GAP
        row_h = max(row_h, im.height)
    height = ceil_to(y + row_h + 2 * GAP, 4)
    atlas = Image.new("RGBA", (ATLAS_W, height), (0, 0, 0, 0))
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
    atlas, pos = xep_atlas(frames)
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
    if args.out:
        if len(args.cao.split(",")) != 1:
            sys.exit("--out cần đúng MỘT giá trị --cao")
        by_hero = [(label.split()[0], r) for label, r in items]
        (w, h), n, total = xuat_goi(by_hero, args.out)
        print(f"Đã ghi {args.out}: atlas {w}x{h}, {n} ô ảnh, {total} tên khung")


if __name__ == "__main__":
    main()
