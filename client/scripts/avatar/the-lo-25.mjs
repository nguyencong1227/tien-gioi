// Thẻ TOC-117..120, MAT-115..118, PK-99..102, VK-104..107 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2830), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-lo-25.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --lo-25` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { LOOKS } from "./compose.mjs";
import {
  KIEM_LO_25,
  KIEM_LO_25_MAU,
  MAT_LO_25,
  PHU_KIEN_25,
  PHU_KIEN_25_MAU,
  TOC_LO_25,
} from "./lo-25.mjs";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { quay } from "./the-do.mjs";
import { daiMat, vong } from "./the-lo-2.mjs";

export const LO25_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  toc: {
    117: "tên lửa trắng, chóp và cánh màu dây, cửa kính tròn, lửa vàng",
    118: "tách trà trắng vân màu dây, đĩa lót, khói bốc lên",
    119: "người tuyết đội mũ đen, mũi cà rốt, khăn màu dây",
    120: "đĩa bay màu dây, buồng kính trắng, hàng đèn vàng",
  },
  mat: {
    115: "một mắt bầm sưng",
    116: "kẻ mắt đen kéo dài kiểu sa mạc, phấn vàng trên mí, giọt vàng giữa trán",
    117: "kính râm gọng vàng hình ngôi sao",
    118: "ba vết cào đỏ chéo một bên má",
  },
  pk: {
    99: "ếch con xanh nhảy nhót bên chân",
    100: "hai ống phản lực đeo lưng, lửa phụt theo nhịp",
    101: "ba nốt nhạc bay quanh đầu",
    102: "phao bơi vịt vàng quanh hông",
  },
  vk: {
    104: "vợt cầu lông khung tròn, lưới trắng, cán quấn màu",
    105: "cái cưa thép răng nhọn, tay cầm gỗ",
    106: "chai thuỷ tinh lục dán nhãn trắng, nút gỗ",
    107: "que diêm đang cháy, đầu đỏ, lửa vàng",
  },
};
export function theLo25() {
  return [
    ...Object.entries(TOC_LO_25).map(([m, d]) => ({
      ma: `TOC-${m}`,
      doi_tuong: `Kiểu tóc ${d.ten} (${CHO[d.cho]})`,
      // khai `toc` sau cùng nên hướng lên vẫn dùng đúng kiểu này
      khung: quay({ toc: Number(m) }, [
        [d.cho, "down", "idle", 4],
        [d.cho, "right", "walk", 6],
        [d.cho, "up", "walk", 6],
      ]),
      chu_thich: `${TA.toc[m]}. Khung 40x52: đứng 4, đi phải 6, đi lên 6; màu tóc và dây đổi theo người chơi`,
    })),
    ...Object.entries(MAT_LO_25).map(([m, d]) => ({
      ma: `MAT-${m}`,
      doi_tuong: `Khuôn mặt ${d.ten} (${CHO[d.cho]})`,
      khung: daiMat(m, d),
      chu_thich: `${TA.mat[m]}. Cắt phần đầu 24x26: nhìn thẳng, ngang, nhắm mắt, với hai kiểu tóc`,
    })),
    ...Object.entries(PHU_KIEN_25).map(([m, d]) => ({
      ma: `PK-${m}`,
      doi_tuong: `Phụ kiện ${d.ten} (nam và nữ)`,
      khung: ["nam", "nu"].flatMap((g) =>
        vong({ ...LOOKS[g], toc: g === "nu" ? 3 : 12, phuKien: m, phuKienMau: PHU_KIEN_25_MAU[m] }),
      ),
      chu_thich: `${TA.pk[m]}. Khung 40x52, nam rồi nữ: đứng 4, đi phải 6, đi lên 6`,
    })),
    ...Object.entries(KIEM_LO_25).map(([m, d]) => ({
      ma: `VK-${m.padStart(2, "0")}`,
      doi_tuong: `Ngoại hình vũ khí: ${d.ten} (nam và nữ)`,
      khung: quay({ kiem: m, kiemMau: KIEM_LO_25_MAU[m] }, [
        ["nam", "down", "idle", 4],
        ["nam", "right", "slash", 5],
        ["nu", "right", "cast_sweep", 4],
        ["nu", "down", "cast_raise", 4],
      ]),
      chu_thich: `${TA.vk[m]}. Khung 40x52: đứng 4, chém phải 5, quét ngang 4, giơ tay niệm 4`,
    })),
  ];
}
export const writeLo25TuLam = (dir) => ghiThe(dir, theLo25(), LO25_NGAY);

/** Tờ xem x4: tóc (thẳng, ngang, sau), vũ khí (đứng, chém, quét, giơ tay). */
export function writeLo25Anh(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const ghi = (ten, nhom, lay, x = 4) => {
    const ds = theLo25().filter((t) => t.ma.startsWith(nhom));
    const [w, h] = [ds[0].khung[0].w, ds[0].khung[0].h];
    const n = lay.length;
    const to = new Surface(2 * n * w, Math.ceil(ds.length / 2) * h).fill(NEN);
    ds.forEach((t, i) =>
      lay.forEach((k, j) => to.blit(t.khung[k], ((i % 2) * n + j) * w, Math.floor(i / 2) * h)),
    );
    fs.writeFileSync(path.join(dir, ten), to.scale(x).toPNG());
  };
  ghi("TOC-kieu-toc-25.png", "TOC", [0, 5, 10]);
  ghi("MAT-khuon-mat-25.png", "MAT", [0, 1, 2, 3], 6);
  ghi("PK-phu-kien-25.png", "PK", [0, 5, 10, 16]);
  ghi("VK-vu-khi-25.png", "VK", [0, 6, 10, 15]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeLo25TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeLo25Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
