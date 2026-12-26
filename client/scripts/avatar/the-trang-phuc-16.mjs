// Thẻ YP-79..82, MU-52..54, AC-33..34 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2831), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-trang-phuc-16.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --trang-phuc-16` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { KICH_AO, mau, quay } from "./the-do.mjs";
import {
  CHOANG_TP16,
  CHOANG_TP16_MAU,
  MU_TP16,
  MU_TP16_MAU,
  OUTFITS_TP16,
  OUTFITS_TP16_MAU,
} from "./trang-phuc-16.mjs";

export const TP16_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  YP: {
    79: "đầu gấu trúc quầng mắt đen, dưới cằm là khóm trúc xanh",
    80: "đầu bò sữa đốm đen, sừng vàng, mõm hồng",
    81: "cá voi xanh bụng trắng phun nước trên sóng",
    82: "xương rồng xanh nở hoa trắng giữa cát vàng, nền hoàng hôn",
  },
  MU: {
    52: "cún con: tai nâu cụp dài hai bên, mõm trắng, mũi đen",
    53: "quả dứa: thân vàng khía ô chéo, chỏm lá xanh dựng trên đỉnh",
    54: "khủng long xanh: hàng gai cam dọc sống đầu, mắt tròn, răng trắng",
  },
  AC: {
    33: "hai cá chép đỏ trắng bơi ngược chiều nhau trên nền nước",
    34: "cây phong lá đỏ xoè tán, lá rơi quanh gốc",
  },
};

export function theTrangPhuc16() {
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
  them("YP", "Y phục", OUTFITS_TP16,
    (m, d) => quay({ outfit: m, kiem: null, ...mau(OUTFITS_TP16_MAU[m]) }, d.cho === "nam" ? KICH_AO().map(([, ...k]) => ["nam", ...k]) : KICH_AO(d.cho)),
    `${DU}; nhuộm được hai màu`); // prettier-ignore
  them("MU", "Mũ", MU_TP16,
    (m, d) => quay({ mu: m, muMau: MU_TP16_MAU[m], toc: d.cho === "nu" ? 3 : 1, kiem: null }, KICH_AO(d.cho)),
    DU); // prettier-ignore
  them("AC", "Áo choàng", CHOANG_TP16,
    (m) => quay({ choang: m, choangMau: CHOANG_TP16_MAU[m], kiem: null, ...nen }, KICH_AO()),
    DU); // prettier-ignore
  return o;
}
export const writeTrangPhuc16TuLam = (dir) => ghiThe(dir, theTrangPhuc16(), TP16_NGAY);

/** Tờ xem: y phục, mũ + áo choàng (x4: thẳng, ngang, xuống, sau). */
export function writeTrangPhuc16Anh(dir) {
  const the = theTrangPhuc16();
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
  ghi("YP-y-phuc-16.png", ["YP"], [0, 5, 12, 16], 4);
  ghi("MU-mu-ao-choang-16.png", ["MU", "AC"], [0, 5, 12, 16], 4);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeTrangPhuc16TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeTrangPhuc16Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
