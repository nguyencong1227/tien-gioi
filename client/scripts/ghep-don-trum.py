"""Ghép khung quay của `quay-don-quai.mjs` thành thẻ duyệt đòn đánh thường của trùm (#3809): dải webp cũ / mới + mục manifest, và ảnh động so sánh.

Khung nằm ở `<thư mục>/<loài>_<hướng>/<mã>-<bản>-NN.png`. Chạy: python3 client/scripts/ghep-don-trum.py <thư mục> [mã...]   (cần Pillow; không ghi mã thì ghép mọi thẻ)
"""
import glob
import json
import re
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
BUOC = 50  # ms mỗi khung, khớp `BUOC` của quay-don-quai.mjs
DAU, CUOI = 3, 15  # bỏ khung đứng yên ở hai đầu: dải webp rộng tối đa 16.383 px, mỗi thẻ tối đa 64 khung
# mã -> (tên, mô tả, cảnh đòn cũ, các cảnh đòn mới); cảnh = (thư mục, bản quay, tên hiện trên thẻ)
THE = {
    "VQ-23": (
        "Xà vương ngoạm (Xích Mãng, Thanh Xà)",
        "đầu rắn linh khí vọt ra, há toác rồi sập hàm, vỡ thành vảy, để lại vết nanh",
        [("mang_0", "cu", "Xích Mãng"), ("thanh_xa_180", "cu", "Thanh Xà")],
        [("mang_0", "moi", "Xích Mãng, đánh sang phải"), ("thanh_xa_180", "moi", "Thanh Xà, đánh sang trái"),
         ("mang_-90", "moi", "Xích Mãng, đánh lên"), ("mang_0", "thap", "bậc đồ hoạ Thấp")],
    ),
    "VQ-24": (
        "Giao vương bổ vuốt (Hắc Giao)",
        "bàn vuốt nước nhấc cao rồi bổ xuống, cày bốn rãnh, nước toé thành vương miện",
        [("hac_giao_0", "cu", "Hắc Giao")],
        [("hac_giao_0", "moi", "đánh sang phải"), ("hac_giao_180", "moi", "đánh sang trái"),
         ("hac_giao_90", "moi", "đánh xuống"), ("hac_giao_-90", "moi", "đánh lên"), ("hac_giao_0", "thap", "bậc đồ hoạ Thấp")],
    ),
    "VQ-25": (
        "Kim chưởng (Thính Pháp Viên Vương)",
        "bàn tay vàng dựng đứng ấn tới, lòng tay có pháp luân, ấn xong vỡ thành vảy vàng",
        [("thinh_phap_vien_vuong_0", "cu", "Thính Pháp Viên Vương")],
        [("thinh_phap_vien_vuong_0", "moi", "đánh sang phải"), ("thinh_phap_vien_vuong_180", "moi", "đánh sang trái"),
         ("thinh_phap_vien_vuong_90", "moi", "đánh xuống"), ("thinh_phap_vien_vuong_-90", "moi", "đánh lên"),
         ("thinh_phap_vien_vuong_0", "thap", "bậc đồ hoạ Thấp")],
    ),
    "VQ-26": (
        "Nguyệt nha (Thiên Lang Vương, Lang Vương)",
        "lưỡi trăng khuyết phóng tới, lưỡi thứ hai chém chéo đuổi theo, trăng vỡ thành mảnh",
        [("thien_lang_vuong_0", "cu", "Thiên Lang Vương"), ("lang_vuong_180", "cu", "Lang Vương")],
        [("thien_lang_vuong_0", "moi", "Thiên Lang Vương, đánh sang phải"), ("lang_vuong_180", "moi", "Lang Vương, đánh sang trái"),
         ("thien_lang_vuong_90", "moi", "Thiên Lang Vương, đánh xuống"), ("lang_vuong_-90", "moi", "Lang Vương, đánh lên"),
         ("thien_lang_vuong_0", "thap", "bậc đồ hoạ Thấp")],
    ),
}


def khung(nguon, ma, thu_muc, ban):
    ds = [Image.open(f).convert("RGB") for f in sorted(glob.glob(f"{nguon}/{thu_muc}/{ma}-{ban}-[0-9]*.png"))]
    if not ds:
        raise SystemExit(f"Thiếu khung: {thu_muc} {ma} {ban}")
    return ds[DAU:CUOI]


def ghi(mf):
    """Ghi manifest cùng cách viết với `gen-quai.mjs`."""
    chu = json.dumps(mf, ensure_ascii=False, indent=2)
    return re.sub(r"\[\n\s+(\d+),\n\s+(\d+)\n\s+\]", r"[\1, \2]", chu) + "\n"


def main():
    nguon, chon = sys.argv[1], sys.argv[2:] or list(THE)
    goc = ROOT / "docs/art/tu-lam"
    tep = goc / "manifest.json"
    mf = json.loads(tep.read_text(encoding="utf-8"))
    for ma in chon:
        ten, mo_ta, cu, moi = THE[ma]
        (goc / ma).mkdir(exist_ok=True)
        muc = {}
        for canh, ra in ((cu, "hien-tai.webp"), (moi, "T.webp")):
            doan = [(t, khung(nguon, ma, d, b)) for d, b, t in canh]
            ds = [im for _, e in doan for im in e]
            w, h = ds[0].size
            dai = Image.new("RGB", (w * len(ds), h))
            for i, im in enumerate(ds):
                dai.paste(im, (i * w, 0))
            dai.save(goc / ma / ra, quality=86, method=6)
            muc[ra] = {
                "anh": f"{ma}/{ra}",
                "chu_thich": "đòn đang có (cung vẽ bằng nét), quay trong game"
                if ra != "T.webp"
                else f"mẫu dán vào cảnh game thật: {mo_ta}; chưa nối vào game",
                "co_goc": [w, h],
                "so_khung": len(ds),
                "dong_tac": [{"ten": t, "khung": len(e), "ms": BUOC, "lap": True} for t, e in doan],
            }
        the = {
            "doi_tuong": f"Đòn đánh thường của trùm: {ten}",
            "nhom": "VQ",
            "hien_tai": muc["hien-tai.webp"],
            "phuong_an": [{"chu": "T", "ten": "đòn mới", **muc["T.webp"], "ngay": "2027-01-02"}],
        }
        # đặt ngay sau thẻ VQ liền trước, không ở cuối tệp (mọi dev đều thêm vào cuối nên hay xung đột)
        cac = [(k, v) for k, v in mf["ma"].items() if k != ma]
        vt = max(i for i, (k, _) in enumerate(cac) if k.startswith("VQ-") and k < ma) + 1
        mf["ma"] = dict(cac[:vt] + [(ma, the)] + cac[vt:])
        # ảnh động: cột đầu đòn cũ, các cột sau đòn mới
        cot = [khung(nguon, ma, d, b) for d, b, _ in cu[:1] + moi]
        ra = []
        for f in range(len(cot[0])):
            to = Image.new("RGB", ((w + 6) * len(cot) - 6, h), (24, 20, 28))
            for c, e in enumerate(cot):
                to.paste(e[f], (c * (w + 6), 0))
            ra.append(to)
        ra[0].save(ROOT / f"docs/screenshots/tu-lam/{ma}-don-trum.webp", save_all=True, append_images=ra[1:], duration=BUOC, loop=0, quality=82, method=4)
    tep.write_text(ghi(mf), encoding="utf-8")


main()
