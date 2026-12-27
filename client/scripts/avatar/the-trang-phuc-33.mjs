// Thẻ YP-147..150, MU-103..105, AC-67..68 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2831), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-trang-phuc-33.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --trang-phuc-33` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { KICH_AO, mau, quay } from "./the-do.mjs";
import {
  CHOANG_TP33,
  CHOANG_TP33_MAU,
  MU_TP33,
  MU_TP33_MAU,
  OUTFITS_TP33,
  OUTFITS_TP33_MAU,
} from "./trang-phuc-33.mjs";

export const TP33_NGAY = "2026-12-27";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  YP: {
    147: "voi con nhìn thẳng, tai rộng, vòi cuộn, ngà trắng",
    148: "lửa trại ruột vàng, hai khúc củi gác chéo",
    149: "lồng chim vàng mái vòm, chim xanh đậu bên trong",
    150: "nhím con lưng gai nâu, mặt bụng trắng",
  },
  MU: {
    103: "nhà nhỏ mái ngói đỏ, ống khói, cửa sổ vàng",
    104: "củ hành tím sọc dọc, mầm lá xanh",
    105: "đám mây ba cụm có mặt cười, má hồng",
  },
  AC: {
    67: "đầu sư tử mặt vàng, bờm nâu lởm chởm",
    68: "cú mèo tím đậu cành, mắt tròn viền trắng",
  },
};

export function theTrangPhuc33() {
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
  them("YP", "Y phục", OUTFITS_TP33,
    (m, d) => quay({ outfit: m, kiem: null, ...mau(OUTFITS_TP33_MAU[m]) }, d.cho === "nam" ? KICH_AO().map(([, ...k]) => ["nam", ...k]) : KICH_AO(d.cho)),
    `${DU}; nhuộm được hai màu`); // prettier-ignore
  them("MU", "Mũ", MU_TP33,
    (m, d) => quay({ mu: m, muMau: MU_TP33_MAU[m], toc: d.cho === "nu" ? 3 : 1, kiem: null }, KICH_AO(d.cho)),
    DU); // prettier-ignore
  them("AC", "Áo choàng", CHOANG_TP33,
    (m) => quay({ choang: m, choangMau: CHOANG_TP33_MAU[m], kiem: null, ...nen }, KICH_AO()),
    DU); // prettier-ignore
  return o;
}
export const writeTrangPhuc33TuLam = (dir) => ghiThe(dir, theTrangPhuc33(), TP33_NGAY);

/** Tờ xem: y phục, mũ + áo choàng (x4: thẳng, ngang, xuống, sau). */
export function writeTrangPhuc33Anh(dir) {
  const the = theTrangPhuc33();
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
  ghi("YP-y-phuc-33.png", ["YP"], [0, 5, 12, 16], 4);
  ghi("MU-mu-ao-choang-33.png", ["MU", "AC"], [0, 5, 12, 16], 4);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeTrangPhuc33TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeTrangPhuc33Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
