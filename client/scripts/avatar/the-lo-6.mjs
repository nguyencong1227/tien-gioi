// Thẻ TOC-39..44, MAT-37..42, PK-23..26, VK-26..31 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2830), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-lo-6.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --lo-6` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { LOOKS } from "./compose.mjs";
import {
  KIEM_LO_6,
  KIEM_LO_6_MAU,
  MAT_LO_6,
  PHU_KIEN_6,
  PHU_KIEN_6_MAU,
  TOC_LO_6,
} from "./lo-6.mjs";
import { Surface } from "./surface.mjs";
import { ghiThe, maVe } from "./the-dau.mjs";
import { quay } from "./the-do.mjs";
import { daiMat, vong } from "./the-lo-2.mjs";

export const LO6_NGAY = "2026-12-25";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  toc: {
    39: "hai bím to cuộn thành sừng cừu ôm thái dương, khoen vàng ở gốc",
    40: "tóc dài, một mảng bạc lớn rủ một bên mặt",
    41: "tóc gom về một vai, buộc lụa, đuôi rủ trước ngực",
    42: "tóc búi xoè như đuôi công sau đỉnh đầu, nan vàng, năm mắt công",
    43: "tóc dài phủ lưới ngọc trai, giọt ngọc giữa trán",
    44: "tóc vắt hết sang một vai, bông mẫu đơn lớn cài bên tai kia",
  },
  mat: {
    37: "vảy vàng so le ở gò má và thái dương",
    38: "hai dòng lệ đỏ, một dài một ngắn",
    39: "trăng khuyết đỏ ôm chấm vàng giữa trán, mắt to",
    40: "kẻ mắt kéo dài vểnh lên, nhũ vàng dưới đuôi mắt",
    41: "mặt nạ quỷ đen che nửa dưới, răng nanh trắng, viền đỏ",
    42: "ria mép vểnh hai đầu, chòm râu nhỏ dưới cằm",
  },
  pk: {
    23: "cánh bướm bốn mảnh sau lưng có đốm mắt, vỗ theo nhịp",
    24: "rắn xanh quấn quanh thân, đầu ngóc trên vai",
    25: "hai lá cờ lệnh tam giác cắm sau lưng, phất theo nhịp",
    26: "mèo nhỏ đi theo bên chân",
  },
  vk: {
    26: "đao bản rộng, sống đao xỏ chuỗi khoen vàng",
    27: "chuỳ xương thú, đầu hai u, thân nứt",
    28: "cung cong hai cánh, dây trắng căng",
    29: "cuốn thư mở, hai trục màu, giấy ngà có vạch mực (không có chữ)",
    30: "mâu thân rắn uốn hai nhịp, đầu rắn mắt vàng nanh trắng ở mũi",
    31: "kiếm sẫm khảm chuỗi sao vàng",
  },
};
export function theLo6() {
  return [
    ...Object.entries(TOC_LO_6).map(([m, d]) => ({
      ma: `TOC-${m}`,
      doi_tuong: `Kiểu tóc ${d.ten} (${CHO[d.cho]})`,
      // khai `toc` sau cùng nên hướng lên vẫn dùng đúng kiểu này
      khung: quay({ toc: maVe(`TOC-${m}`, m) }, [
        [d.cho, "down", "idle", 4],
        [d.cho, "right", "walk", 6],
        [d.cho, "up", "walk", 6],
      ]),
      chu_thich: `${TA.toc[m]}. Khung 40x52: đứng 4, đi phải 6, đi lên 6; màu tóc và dây đổi theo người chơi`,
    })),
    ...Object.entries(MAT_LO_6).map(([m, d]) => ({
      ma: `MAT-${m}`,
      doi_tuong: `Khuôn mặt ${d.ten} (${CHO[d.cho]})`,
      khung: daiMat(m, d),
      chu_thich: `${TA.mat[m]}. Cắt phần đầu 24x26: nhìn thẳng, ngang, nhắm mắt, với hai kiểu tóc`,
    })),
    ...Object.entries(PHU_KIEN_6).map(([m, d]) => ({
      ma: `PK-${m}`,
      doi_tuong: `Phụ kiện ${d.ten} (nam và nữ)`,
      khung: ["nam", "nu"].flatMap((g) =>
        vong({ ...LOOKS[g], toc: g === "nu" ? 3 : 12, phuKien: m, phuKienMau: PHU_KIEN_6_MAU[m] }),
      ),
      chu_thich: `${TA.pk[m]}. Khung 40x52, nam rồi nữ: đứng 4, đi phải 6, đi lên 6`,
    })),
    ...Object.entries(KIEM_LO_6).map(([m, d]) => ({
      ma: `VK-${m.padStart(2, "0")}`,
      doi_tuong: `Ngoại hình vũ khí: ${d.ten} (nam và nữ)`,
      khung: quay({ kiem: maVe(`VK-${m}`, m), kiemMau: KIEM_LO_6_MAU[m] }, [
        ["nam", "down", "idle", 4],
        ["nam", "right", "slash", 5],
        ["nu", "right", "cast_sweep", 4],
        ["nu", "down", "cast_raise", 4],
      ]),
      chu_thich: `${TA.vk[m]}. Khung 40x52: đứng 4, chém phải 5, quét ngang 4, giơ tay niệm 4`,
    })),
  ];
}
export const writeLo6TuLam = (dir) => ghiThe(dir, theLo6(), LO6_NGAY);

/** Tờ xem x4: tóc (thẳng, ngang, sau), vũ khí (đứng, chém, quét, giơ tay). */
export function writeLo6Anh(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const ghi = (ten, nhom, lay, x = 4) => {
    const ds = theLo6().filter((t) => t.ma.startsWith(nhom));
    const [w, h] = [ds[0].khung[0].w, ds[0].khung[0].h];
    const n = lay.length;
    const to = new Surface(2 * n * w, Math.ceil(ds.length / 2) * h).fill(NEN);
    ds.forEach((t, i) =>
      lay.forEach((k, j) => to.blit(t.khung[k], ((i % 2) * n + j) * w, Math.floor(i / 2) * h)),
    );
    fs.writeFileSync(path.join(dir, ten), to.scale(x).toPNG());
  };
  ghi("TOC-kieu-toc-6.png", "TOC", [0, 5, 10]);
  ghi("MAT-khuon-mat-6.png", "MAT", [0, 1, 2, 3], 6);
  ghi("PK-phu-kien-6.png", "PK", [0, 5, 10, 16]);
  ghi("VK-vu-khi-6.png", "VK", [0, 6, 10, 15]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeLo6TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeLo6Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
