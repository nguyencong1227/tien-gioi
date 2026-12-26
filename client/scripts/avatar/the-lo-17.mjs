// Thẻ TOC-85..88, MAT-83..86, PK-67..70, VK-72..75 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2830), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-lo-17.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --lo-17` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { LOOKS } from "./compose.mjs";
import {
  KIEM_LO_17,
  KIEM_LO_17_MAU,
  MAT_LO_17,
  PHU_KIEN_17,
  PHU_KIEN_17_MAU,
  TOC_LO_17,
} from "./lo-17.mjs";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { quay } from "./the-do.mjs";
import { daiMat, vong } from "./the-lo-2.mjs";

export const LO17_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  toc: {
    85: "lò luyện đan đỏ nắp vàng đặt trên đỉnh đầu, cửa lò rực lửa, khói bay lên",
    86: "cú mèo mắt tròn đậu trên đỉnh đầu, lông theo màu dây",
    87: "cầu vồng bắc giữa hai đám mây trắng",
    88: "ốc sên trắng vỏ xoắn vàng bò trên đỉnh đầu",
  },
  mat: {
    83: "si tình: hai mắt thành trái tim đỏ",
    84: "râu quai nón màu tóc ôm kín cằm",
    85: "tham tiền: hai mắt thành đồng tiền vàng",
    86: "ngậm lát bánh nướng viền nâu",
  },
  pk: {
    67: "chim cánh cụt lạch bạch theo chân, vẫy cánh",
    68: "quạt giấy lớn nan vàng xoè sau lưng",
    69: "bong bóng nước lơ lửng quanh người",
    70: "lốc xoáy cuộn quanh chân",
  },
  vk: {
    72: "pháo thăng thiên ống đỏ đai vàng, que tre",
    73: "lược ngọc bích lớn, răng thưa một bên",
    74: "đồng hồ cát gắn trên cán gỗ, cát vàng đang chảy",
    75: "cây nấm mũ đỏ đốm trắng trên cuống ngà",
  },
};
export function theLo17() {
  return [
    ...Object.entries(TOC_LO_17).map(([m, d]) => ({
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
    ...Object.entries(MAT_LO_17).map(([m, d]) => ({
      ma: `MAT-${m}`,
      doi_tuong: `Khuôn mặt ${d.ten} (${CHO[d.cho]})`,
      khung: daiMat(m, d),
      chu_thich: `${TA.mat[m]}. Cắt phần đầu 24x26: nhìn thẳng, ngang, nhắm mắt, với hai kiểu tóc`,
    })),
    ...Object.entries(PHU_KIEN_17).map(([m, d]) => ({
      ma: `PK-${m}`,
      doi_tuong: `Phụ kiện ${d.ten} (nam và nữ)`,
      khung: ["nam", "nu"].flatMap((g) =>
        vong({ ...LOOKS[g], toc: g === "nu" ? 3 : 12, phuKien: m, phuKienMau: PHU_KIEN_17_MAU[m] }),
      ),
      chu_thich: `${TA.pk[m]}. Khung 40x52, nam rồi nữ: đứng 4, đi phải 6, đi lên 6`,
    })),
    ...Object.entries(KIEM_LO_17).map(([m, d]) => ({
      ma: `VK-${m.padStart(2, "0")}`,
      doi_tuong: `Ngoại hình vũ khí: ${d.ten} (nam và nữ)`,
      khung: quay({ kiem: m, kiemMau: KIEM_LO_17_MAU[m] }, [
        ["nam", "down", "idle", 4],
        ["nam", "right", "slash", 5],
        ["nu", "right", "cast_sweep", 4],
        ["nu", "down", "cast_raise", 4],
      ]),
      chu_thich: `${TA.vk[m]}. Khung 40x52: đứng 4, chém phải 5, quét ngang 4, giơ tay niệm 4`,
    })),
  ];
}
export const writeLo17TuLam = (dir) => ghiThe(dir, theLo17(), LO17_NGAY);

/** Tờ xem x4: tóc (thẳng, ngang, sau), vũ khí (đứng, chém, quét, giơ tay). */
export function writeLo17Anh(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const ghi = (ten, nhom, lay, x = 4) => {
    const ds = theLo17().filter((t) => t.ma.startsWith(nhom));
    const [w, h] = [ds[0].khung[0].w, ds[0].khung[0].h];
    const n = lay.length;
    const to = new Surface(2 * n * w, Math.ceil(ds.length / 2) * h).fill(NEN);
    ds.forEach((t, i) =>
      lay.forEach((k, j) => to.blit(t.khung[k], ((i % 2) * n + j) * w, Math.floor(i / 2) * h)),
    );
    fs.writeFileSync(path.join(dir, ten), to.scale(x).toPNG());
  };
  ghi("TOC-kieu-toc-17.png", "TOC", [0, 5, 10]);
  ghi("MAT-khuon-mat-17.png", "MAT", [0, 1, 2, 3], 6);
  ghi("PK-phu-kien-17.png", "PK", [0, 5, 10, 16]);
  ghi("VK-vu-khi-17.png", "VK", [0, 6, 10, 15]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeLo17TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeLo17Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
