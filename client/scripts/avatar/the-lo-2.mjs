// Thẻ TOC-15..20, MAT-13..18, PK-07..10 ở trang duyệt (QUYET_DINH_M3 mục 100.3, #2830), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-lo-2.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --lo-2` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { composeFrame, LOOKS } from "./compose.mjs";
import { MAT_MOI_2, TOC_MOI_2 } from "./dau-moi-2.mjs";
import { PHU_KIEN_2, PHU_KIEN_2_MAU } from "./phu-kien-2.mjs";
import { SIZES } from "./rig.mjs";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";

export const LO2_NGAY = "2026-12-25";
const NEN = 0x6f8f5a;
const S = SIZES.S;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const gioi = (cho) => (cho === "nu" ? "nu" : "nam");
const day = (n, fn) => Array.from({ length: n }, (_, f) => fn(f));

/** Đứng xuống 4, đi phải 6, đi lên 6. */
export const vong = (look) =>
  [
    ["down", "idle", 4],
    ["right", "walk", 6],
    ["up", "walk", 6],
  ].flatMap(([d, a, n]) => day(n, (f) => composeFrame(S, look, d, a, f)));
/** Phần đầu cắt 24x26, đỉnh đầu nằm ở hàng 1: thẳng, ngang, nhắm mắt; hai kiểu tóc. */
const O_MAT = [24, 26];
export function daiMat(ma, D = MAT_MOI_2[ma]) {
  const nguoi = D.cho === "chung" ? [["nam", 1], ["nu", 2]] : [[gioi(D.cho), 1], [gioi(D.cho), 2]]; // prettier-ignore
  return nguoi.flatMap(([g, toc]) =>
    [
      ["down", "idle"],
      ["right", "idle"],
      ["down", "meditate"],
    ].map(([d, a]) => {
      const im = composeFrame(S, { ...LOOKS[g], toc, mat: Number(ma), kiem: null }, d, a, 0);
      let y0 = 0;
      while (!day(S.W, (x) => im.alpha(x, y0)).some(Boolean)) y0++;
      const o = new Surface(...O_MAT);
      for (let y = 0; y < o.h; y++)
        for (let x = 0; x < o.w; x++)
          if (im.alpha(x + 8, y + y0 - 1)) o.set(x, y, im.rgb(x + 8, y + y0 - 1));
      return o;
    }),
  );
}
const lookPk = (g, m) => ({ ...LOOKS[g], toc: g === "nu" ? 3 : 1, phuKien: m, phuKienMau: PHU_KIEN_2_MAU[m] }); // prettier-ignore

const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  toc: {
    15: "búi giữa, hai quai tóc uốn như cánh bướm, lược vàng đính ngọc đỏ, chuỗi hạt rủ hai bên",
    16: "hai đuôi buộc cao hai bên bằng nơ lụa to, mái thưa",
    17: "tóc xoã uốn sóng rộng, vòng hoa lá quanh đầu",
    18: "bờm dài rối, lọn nhọn chĩa trên đỉnh và đâm ra hai bên",
    19: "kim quan bo tròn ôm búi, trâm ngang, ngọc đỏ; tóc dài và hai dải tua",
    20: "đuôi ngựa buộc cao dài quá lưng, hai dây lụa bay theo",
  },
  mat: {
    13: "tia sét vàng giữa trán, vệt vàng dưới đuôi mắt, mày xếch",
    14: "phấn mắt hồng toả lên đuôi mày, ấn vàng giữa mày, hạt vàng dưới mắt, má ửng",
    15: "kẻ mắt đỏ hất lên, ấn lửa giữa trán, môi cười lộ một răng nanh",
    16: "bịt mắt da nâu một bên, dây chéo qua trán, mày rậm",
    17: "râu ôm kín hàm từ tóc mai xuống cằm, chừa miệng, mày rậm",
    18: "hoa văn đỏ sẫm bò khắp một bên mặt, từ trán qua mắt xuống hàm",
  },
  pk: {
    7: "đuôi hồ ly xù chót trắng cong sau lưng, hai tai nhọn nhô khỏi tóc",
    8: "đôi cánh lông vũ sau lưng, chót lông xanh, vỗ nhẹ theo nhịp",
    9: "khăn quấn hai vòng quanh cổ, đuôi khăn có sọc bay sau lưng",
    10: "hồ lô rượu hai bầu treo bên hông, dây đỏ thắt eo bầu",
  },
};
export function theLo2() {
  const so = (m) => String(m).padStart(2, "0");
  return [
    ...Object.entries(TOC_MOI_2).map(([m, d]) => ({
      ma: `TOC-${so(m)}`,
      doi_tuong: `Kiểu tóc ${d.ten} (${CHO[d.cho]})`,
      khung: vong({ ...LOOKS[gioi(d.cho)], toc: Number(m) }),
      chu_thich: `${TA.toc[m]}. Khung 40x52: đứng 4, đi phải 6, đi lên 6; màu tóc và dây đổi theo người chơi`,
    })),
    ...Object.entries(MAT_MOI_2).map(([m, d]) => ({
      ma: `MAT-${so(m)}`,
      doi_tuong: `Khuôn mặt ${d.ten} (${CHO[d.cho]})`,
      khung: daiMat(m),
      chu_thich: `${TA.mat[m]}. Cắt phần đầu 24x26: nhìn thẳng, ngang, nhắm mắt, với hai kiểu tóc`,
    })),
    ...Object.entries(PHU_KIEN_2).map(([m, d]) => ({
      ma: `PK-${so(m)}`,
      doi_tuong: `Phụ kiện ${d.ten} (nam và nữ)`,
      khung: [...vong(lookPk("nam", m)), ...vong(lookPk("nu", m))],
      chu_thich: `${TA.pk[m]}. Khung 40x52, nam rồi nữ: đứng 4, đi phải 6, đi lên 6`,
    })),
  ];
}
export const writeLo2TuLam = (dir) => ghiThe(dir, theLo2(), LO2_NGAY);

/** Ảnh xem: tóc x4, mặt x8, phụ kiện x4 (đứng ba hướng, đi, chém, ngồi). */
export function writeLo2Anh(dir) {
  const ghi = (ten, cot, o, k) => {
    const [w, h] = [o[0].w, o[0].h];
    const to = new Surface(cot * w, Math.ceil(o.length / cot) * h).fill(NEN);
    o.forEach((im, i) => to.blit(im, (i % cot) * w, Math.floor(i / cot) * h));
    fs.writeFileSync(path.join(dir, ten), to.scale(k).toPNG());
  };
  fs.mkdirSync(dir, { recursive: true });
  ghi(
    "TOC-kieu-toc-2.png",
    8,
    Object.entries(TOC_MOI_2).flatMap(([m, d]) =>
      ["down", "right", "up", "left"].map((h, j) =>
        composeFrame(S, { ...LOOKS[gioi(d.cho)], toc: Number(m), kiem: null }, h, "walk", j),
      ),
    ),
    4,
  );
  ghi(
    "MAT-khuon-mat-2.png",
    12,
    Object.keys(MAT_MOI_2).flatMap((m) => daiMat(m)),
    6,
  );
  const DANG = [["down", "idle", 0], ["right", "idle", 0], ["up", "idle", 0], ["right", "walk", 1], ["right", "slash", 2], ["down", "meditate", 0]]; // prettier-ignore
  ghi(
    "PK-phu-kien-2.png",
    12,
    Object.keys(PHU_KIEN_2).flatMap((m) =>
      ["nam", "nu"].flatMap((g) => DANG.map((x) => composeFrame(S, lookPk(g, m), ...x))),
    ),
    4,
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeLo2TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeLo2Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
