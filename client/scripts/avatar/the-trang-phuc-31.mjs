// Thẻ YP-139..142, MU-97..99, AC-63..64 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2831), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-trang-phuc-31.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --trang-phuc-31` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { KICH_AO, mau, quay } from "./the-do.mjs";
import {
  CHOANG_TP31,
  CHOANG_TP31_MAU,
  MU_TP31,
  MU_TP31_MAU,
  OUTFITS_TP31,
  OUTFITS_TP31_MAU,
} from "./trang-phuc-31.mjs";

export const TP31_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  YP: {
    139: "quả dứa vàng khía ô, chỏm lá màu phụ",
    140: "đèn thần vàng toả làn khói trắng",
    141: "thiên nga trắng cổ cong trên sóng nước",
    142: "đầu lợn lòi bờm dựng, răng nanh trắng",
  },
  MU: {
    97: "khăn đóng xếp nếp, ngọc cài trước trán",
    98: "mấn đội đầu cô dâu viền ngọc trai, hoa cài một bên",
    99: "bình thuỷ tinh đầy nước, cá vàng bơi bên trong",
  },
  AC: {
    63: "đầu bạch hổ nhìn thẳng, mắt vàng",
    64: "bông mai vàng năm cánh lớn, nhuỵ đỏ",
  },
};

export function theTrangPhuc31() {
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
  them("YP", "Y phục", OUTFITS_TP31,
    (m, d) => quay({ outfit: m, kiem: null, ...mau(OUTFITS_TP31_MAU[m]) }, d.cho === "nam" ? KICH_AO().map(([, ...k]) => ["nam", ...k]) : KICH_AO(d.cho)),
    `${DU}; nhuộm được hai màu`); // prettier-ignore
  them("MU", "Mũ", MU_TP31,
    (m, d) => quay({ mu: m, muMau: MU_TP31_MAU[m], toc: d.cho === "nu" ? 3 : 1, kiem: null }, KICH_AO(d.cho)),
    DU); // prettier-ignore
  them("AC", "Áo choàng", CHOANG_TP31,
    (m) => quay({ choang: m, choangMau: CHOANG_TP31_MAU[m], kiem: null, ...nen }, KICH_AO()),
    DU); // prettier-ignore
  return o;
}
export const writeTrangPhuc31TuLam = (dir) => ghiThe(dir, theTrangPhuc31(), TP31_NGAY);

/** Tờ xem: y phục, mũ + áo choàng (x4: thẳng, ngang, xuống, sau). */
export function writeTrangPhuc31Anh(dir) {
  const the = theTrangPhuc31();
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
  ghi("YP-y-phuc-31.png", ["YP"], [0, 5, 12, 16], 4);
  ghi("MU-mu-ao-choang-31.png", ["MU", "AC"], [0, 5, 12, 16], 4);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeTrangPhuc31TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeTrangPhuc31Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
