// Thẻ YP-47..50, MU-28..30, AC-17..18 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2831), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-trang-phuc-8.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --trang-phuc-8` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { KICH_AO, mau, quay } from "./the-do.mjs";
import {
  CHOANG_TP8,
  CHOANG_TP8_MAU,
  MU_TP8,
  MU_TP8_MAU,
  OUTFITS_TP8,
  OUTFITS_TP8_MAU,
} from "./trang-phuc-8.mjs";

export const TP8_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  YP: {
    47: "mặt trời vàng ở giữa vạt, tia sáng đỏ cam toả khắp áo",
    48: "nền hồng chuyển lam như trời chiều, dải mây trắng cuộn ở vạt và cửa tay",
    49: "da hổ trắng vằn đen, vằn vát nhọn vào giữa, gấu tua lông",
    50: "lá bùa vàng treo dọc vạt và tay, vạch chu sa (không có chữ)",
  },
  MU: {
    28: "quả bí vàng nhiều múi úp đầu, cuống cong, một lá xanh",
    29: "mũ ếch xanh hai mắt lồi trên đỉnh, miệng cười",
    30: "ba ngọn lửa liếm lên từ vòng vàng, lõi sáng, ngọc giữa trán",
  },
  AC: {
    17: "cành anh đào vắt chéo, bông hồng nhuỵ vàng, cánh rơi gần gấu",
    18: "thổ cẩm băng hình thoi và gấp khúc, viền vàng, gấu tua chỉ",
  },
};

export function theTrangPhuc8() {
  const o = [];
  const them = (nhom, loai, bang, khung, kieu) => {
    for (const [m, d] of Object.entries(bang))
      o.push({
        ma: `${nhom}-${m.padStart(2, "0")}`,
        doi_tuong: `${loai}: ${d.ten} (${CHO[d.cho]})`,
        khung: khung(m, d),
        chu_thich: `${TA[nhom][m]}. ${kieu}`,
      });
  };
  const DU = "Khung 40x52: đứng 4, đi phải 6, đi xuống 6, đi lên 6";
  const nen = mau([0x4a5a80, 0x2a3350]);
  them("YP", "Y phục", OUTFITS_TP8,
    (m, d) => quay({ outfit: m, kiem: null, ...mau(OUTFITS_TP8_MAU[m]) }, d.cho === "nam" ? KICH_AO().map(([, ...k]) => ["nam", ...k]) : KICH_AO(d.cho)),
    `${DU}; nhuộm được hai màu`); // prettier-ignore
  them("MU", "Mũ", MU_TP8,
    (m, d) => quay({ mu: m, muMau: MU_TP8_MAU[m], toc: d.cho === "nu" ? 3 : 1, kiem: null }, KICH_AO(d.cho)),
    DU); // prettier-ignore
  them("AC", "Áo choàng", CHOANG_TP8,
    (m) => quay({ choang: m, choangMau: CHOANG_TP8_MAU[m], kiem: null, ...nen }, KICH_AO()),
    DU); // prettier-ignore
  return o;
}
export const writeTrangPhuc8TuLam = (dir) => ghiThe(dir, theTrangPhuc8(), TP8_NGAY);

/** Tờ xem: y phục, mũ + áo choàng (x4: thẳng, ngang, xuống, sau). */
export function writeTrangPhuc8Anh(dir) {
  const the = theTrangPhuc8();
  fs.mkdirSync(dir, { recursive: true });
  const ghi = (ten, nhom, lay, x) => {
    const ds = the.filter((t) => nhom.includes(t.ma.split("-")[0]));
    const [w, h] = [ds[0].khung[0].w, ds[0].khung[0].h];
    const n = lay.length;
    const to = new Surface(2 * n * w, Math.ceil(ds.length / 2) * h).fill(NEN);
    ds.forEach((t, i) =>
      lay.forEach((k, j) => to.blit(t.khung[k], ((i % 2) * n + j) * w, Math.floor(i / 2) * h)),
    );
    fs.writeFileSync(path.join(dir, ten), to.scale(x).toPNG());
  };
  ghi("YP-y-phuc-8.png", ["YP"], [0, 5, 12, 16], 4);
  ghi("MU-mu-ao-choang-8.png", ["MU", "AC"], [0, 5, 12, 16], 4);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeTrangPhuc8TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeTrangPhuc8Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
