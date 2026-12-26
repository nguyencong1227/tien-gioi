// Thẻ TOC-81..84, MAT-79..82, PK-63..66, VK-68..71 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2830), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-lo-16.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --lo-16` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { LOOKS } from "./compose.mjs";
import {
  KIEM_LO_16,
  KIEM_LO_16_MAU,
  MAT_LO_16,
  PHU_KIEN_16,
  PHU_KIEN_16_MAU,
  TOC_LO_16,
} from "./lo-16.mjs";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { quay } from "./the-do.mjs";
import { daiMat, vong } from "./the-lo-2.mjs";

export const LO16_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  toc: {
    81: "thanh kiếm cắm thẳng xuống búi tóc, chuôi và chắn tay vàng ở trên",
    82: "ba cây nấm mũ đốm trắng mọc trên đỉnh đầu",
    83: "ngôi sao vàng năm cánh lớn dựng trên đỉnh đầu",
    84: "mèo trắng nằm ngủ trên đỉnh đầu, đuôi vắt xuống",
  },
  mat: {
    79: "choáng váng: hai mắt thành dấu X, miệng méo",
    80: "ngậm ngang con dao găm chuôi vàng",
    81: "cười toe hết cỡ, hai hàng răng trắng",
    82: "bông hoa trắng nhuỵ vàng che một bên mắt",
  },
  pk: {
    63: "ba gà con vàng lon ton nối đuôi nhau bên chân",
    64: "đôi cánh dơi xương sẫm màng đỏ dang sau lưng",
    65: "mặt trời nhỏ cười, tia nắng xoay theo nhịp, bay cạnh đầu",
    66: "đứng trên thanh phi kiếm lớn, ánh loá chạy dọc lưỡi",
  },
  vk: {
    68: "bắp ngô vàng, lá bẹ xanh ôm gốc",
    69: "gương đồng tròn viền vàng, mặt gương sáng",
    70: "hoa hướng dương lớn trên cuống xanh",
    71: "dao phay bản vuông, lỗ treo ở góc",
  },
};
export function theLo16() {
  return [
    ...Object.entries(TOC_LO_16).map(([m, d]) => ({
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
    ...Object.entries(MAT_LO_16).map(([m, d]) => ({
      ma: `MAT-${m}`,
      doi_tuong: `Khuôn mặt ${d.ten} (${CHO[d.cho]})`,
      khung: daiMat(m, d),
      chu_thich: `${TA.mat[m]}. Cắt phần đầu 24x26: nhìn thẳng, ngang, nhắm mắt, với hai kiểu tóc`,
    })),
    ...Object.entries(PHU_KIEN_16).map(([m, d]) => ({
      ma: `PK-${m}`,
      doi_tuong: `Phụ kiện ${d.ten} (nam và nữ)`,
      khung: ["nam", "nu"].flatMap((g) =>
        vong({ ...LOOKS[g], toc: g === "nu" ? 3 : 12, phuKien: m, phuKienMau: PHU_KIEN_16_MAU[m] }),
      ),
      chu_thich: `${TA.pk[m]}. Khung 40x52, nam rồi nữ: đứng 4, đi phải 6, đi lên 6`,
    })),
    ...Object.entries(KIEM_LO_16).map(([m, d]) => ({
      ma: `VK-${m.padStart(2, "0")}`,
      doi_tuong: `Ngoại hình vũ khí: ${d.ten} (nam và nữ)`,
      khung: quay({ kiem: m, kiemMau: KIEM_LO_16_MAU[m] }, [
        ["nam", "down", "idle", 4],
        ["nam", "right", "slash", 5],
        ["nu", "right", "cast_sweep", 4],
        ["nu", "down", "cast_raise", 4],
      ]),
      chu_thich: `${TA.vk[m]}. Khung 40x52: đứng 4, chém phải 5, quét ngang 4, giơ tay niệm 4`,
    })),
  ];
}
export const writeLo16TuLam = (dir) => ghiThe(dir, theLo16(), LO16_NGAY);

/** Tờ xem x4: tóc (thẳng, ngang, sau), vũ khí (đứng, chém, quét, giơ tay). */
export function writeLo16Anh(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const ghi = (ten, nhom, lay, x = 4) => {
    const ds = theLo16().filter((t) => t.ma.startsWith(nhom));
    const [w, h] = [ds[0].khung[0].w, ds[0].khung[0].h];
    const n = lay.length;
    const to = new Surface(2 * n * w, Math.ceil(ds.length / 2) * h).fill(NEN);
    ds.forEach((t, i) =>
      lay.forEach((k, j) => to.blit(t.khung[k], ((i % 2) * n + j) * w, Math.floor(i / 2) * h)),
    );
    fs.writeFileSync(path.join(dir, ten), to.scale(x).toPNG());
  };
  ghi("TOC-kieu-toc-16.png", "TOC", [0, 5, 10]);
  ghi("MAT-khuon-mat-16.png", "MAT", [0, 1, 2, 3], 6);
  ghi("PK-phu-kien-16.png", "PK", [0, 5, 10, 16]);
  ghi("VK-vu-khi-16.png", "VK", [0, 6, 10, 15]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeLo16TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeLo16Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
