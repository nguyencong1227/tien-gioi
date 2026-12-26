// Thẻ YP-175..178, MU-124..126, AC-81..82 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2831), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-trang-phuc-40.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --trang-phuc-40` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { KICH_AO, mau, quay } from "./the-do.mjs";
import {
  CHOANG_TP40,
  CHOANG_TP40_MAU,
  MU_TP40,
  MU_TP40_MAU,
  OUTFITS_TP40,
  OUTFITS_TP40_MAU,
} from "./trang-phuc-40.mjs";

export const TP40_NGAY = "2026-12-27";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  YP: {
    175: "bánh kem ba tầng cắm nến",
    176: "đầu người máy, kính sẫm hai mắt vàng",
    177: "đầu thỏ trắng tai dài, nơ vàng",
    178: "vịt vàng bơi trên sóng trắng",
  },
  MU: {
    124: "mũ hề hai chỏm hai màu, chuông vàng",
    125: "đĩa bay vòm kính, đèn vàng quanh vành",
    126: "cây nến cháy, sáp trắng chảy",
  },
  AC: {
    81: "đồng hồ cát khung vàng, cát đang chảy",
    82: "mặt gấu trúc má hồng, nơ vàng",
  },
};

export function theTrangPhuc40() {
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
  them("YP", "Y phục", OUTFITS_TP40,
    (m, d) => quay({ outfit: m, kiem: null, ...mau(OUTFITS_TP40_MAU[m]) }, d.cho === "nam" ? KICH_AO().map(([, ...k]) => ["nam", ...k]) : KICH_AO(d.cho)),
    `${DU}; nhuộm được hai màu`); // prettier-ignore
  them("MU", "Mũ", MU_TP40,
    (m, d) => quay({ mu: m, muMau: MU_TP40_MAU[m], toc: d.cho === "nu" ? 3 : 1, kiem: null }, KICH_AO(d.cho)),
    DU); // prettier-ignore
  them("AC", "Áo choàng", CHOANG_TP40,
    (m) => quay({ choang: m, choangMau: CHOANG_TP40_MAU[m], kiem: null, ...nen }, KICH_AO()),
    DU); // prettier-ignore
  return o;
}
export const writeTrangPhuc40TuLam = (dir) => ghiThe(dir, theTrangPhuc40(), TP40_NGAY);

/** Tờ xem: y phục, mũ + áo choàng (x4: thẳng, ngang, xuống, sau). */
export function writeTrangPhuc40Anh(dir) {
  const the = theTrangPhuc40();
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
  ghi("YP-y-phuc-40.png", ["YP"], [0, 5, 12, 16], 4);
  ghi("MU-mu-ao-choang-40.png", ["MU", "AC"], [0, 5, 12, 16], 4);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeTrangPhuc40TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeTrangPhuc40Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
