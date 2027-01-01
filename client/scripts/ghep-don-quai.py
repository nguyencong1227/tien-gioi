"""Ghép khung quay của `quay-don-quai.mjs` thành thẻ duyệt VQ-08..11, DQ-09, DQ-10 (dải webp cũ / mới + mục manifest) và một ảnh động so sánh.

Chạy: python3 client/scripts/ghep-don-quai.py <thư mục khung>   (cần Pillow)
"""
import glob
import json
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
BUOC = 50  # ms mỗi khung, khớp `BUOC` của quay-don-quai.mjs
THE = {
    "VQ-08": ("Hổ cào (Hắc Hổ)", "ba móng xé chéo, vết toác mở ruột đỏ rồi vỡ vụn", "VQ-07"),
    "VQ-09": ("Sói lao (Hôi Lang)", "bóng mờ của chính con sói, gió xé, bụi cuộn, đất bị cào; hàm sói chỉ táp vào người trúng", "VQ-08"),
    "VQ-10": ("Hạt chích (Sa Hạt)", "ngòi khí tím phóng từ đuôi, vồng qua đầu rồi bổ xuống, nọc bắn và loang ở vết chích", "VQ-09"),
    "VQ-11": ("Vượn giáng (Kim Cương Viên)", "bóng đè sập xuống, vết nứt lan hết tầm, đá tảng bật lên, bụi cuộn vòng", "VQ-10"),
    "DQ-09": ("Rắn phun độc (Thanh Lân Xà)", "cục nọc kéo dây nhớt; trúng thì toé lên, đọng vũng sủi rồi bốc hơi", "DQ-08"),
    "DQ-10": ("Hồ bắn hỏa (Huyễn Hồ)", "cầu lửa kéo ba đuôi cáo; trúng thì bung cánh lửa, tàn bay, đất cháy xém", "DQ-09"),
}


def khung(thu_muc, ma, ban):
    return [Image.open(f).convert("RGB") for f in sorted(glob.glob(f"{thu_muc}/{ma}-{ban}-*.png"))]


def main():
    nguon = sys.argv[1]
    goc = ROOT / "docs/art/tu-lam"
    tep = goc / "manifest.json"
    mf = json.loads(tep.read_text(encoding="utf-8"))
    phim = []
    for ma, (ten, mo_ta, sau) in THE.items():
        (goc / ma).mkdir(exist_ok=True)
        muc = {}
        for ban, ra in (("cu", "hien-tai.webp"), ("moi", "T.webp")):
            ds = khung(nguon, ma, ban)
            w, h = ds[0].size
            dai = Image.new("RGB", (w * len(ds), h))
            for i, im in enumerate(ds):
                dai.paste(im, (i * w, 0))
            dai.save(goc / ma / ra, quality=88, method=6)
            muc[ban] = {
                "anh": f"{ma}/{ra}",
                "chu_thich": "đòn đang có, quay trong game"
                if ban == "cu"
                else f"quay trong game: {mo_ta}; chưa nối vào game",
                "co_goc": [w, h],
                "so_khung": len(ds),
                "dong_tac": [{"ten": ten, "khung": len(ds), "ms": BUOC, "lap": True}],
            }
            phim.append((ma, ban, ds))
        the = {
            "doi_tuong": f"Đòn quái vẽ lại: {ten}",
            "nhom": ma[:2],
            "hien_tai": muc["cu"],
            "phuong_an": [{"chu": "T", "ten": "đòn mới", **muc["moi"], "ngay": "2027-01-01"}],
        }
        # đặt ngay sau thẻ cùng nhóm, không ở cuối tệp (mọi dev đều thêm vào cuối nên hay xung đột)
        cac = [(k, v) for k, v in mf["ma"].items() if k != ma]
        vt = [k for k, _ in cac].index(sau) + 1
        mf["ma"] = dict(cac[:vt] + [(ma, the)] + cac[vt:])
    tep.write_text(json.dumps(mf, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    # ảnh động so sánh: mỗi hàng một bộ; trái đòn cũ, giữa đòn mới, phải đòn mới ở bậc đồ hoạ Thấp
    phim = [x for i, ma in enumerate(THE) for x in (*phim[i * 2 : i * 2 + 2], (ma, "thap", khung(nguon, ma, "thap")))]
    W = max(ds[0].width for _, _, ds in phim)
    H = [phim[i * 3][2][0].height for i in range(len(THE))]
    ra = []
    for f in range(max(len(ds) for _, _, ds in phim)):
        to = Image.new("RGB", (W * 3 + 12, sum(H) + 6 * len(H)), (24, 20, 28))
        y = 0
        for r in range(len(THE)):
            for c in (0, 1, 2):
                ds = phim[r * 3 + c][2]
                im = ds[f % len(ds)]
                to.paste(im, (c * (W + 6) + (W - im.width) // 2, y))
            y += H[r] + 6
        ra.append(to)
    ra[0].save(
        ROOT / "docs/screenshots/tu-lam/don-quai-mau-139.webp",
        save_all=True, append_images=ra[1:], duration=BUOC, loop=0, quality=80, method=4,
    )


main()
