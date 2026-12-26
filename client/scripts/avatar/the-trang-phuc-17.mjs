// Thẻ YP-83..86, MU-55..57, AC-35..36 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2831), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-trang-phuc-17.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --trang-phuc-17` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { KICH_AO, mau, quay } from "./the-do.mjs";
import {
  CHOANG_TP17,
  CHOANG_TP17_MAU,
  MU_TP17,
  MU_TP17_MAU,
  OUTFITS_TP17,
  OUTFITS_TP17_MAU,
} from "./trang-phuc-17.mjs";

export const TP17_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  YP: {
    83: "gà trống trắng mào đỏ, mỏ vàng, đuôi đỏ cong",
    84: "bó uất kim hương hồng, trắng, vàng buộc nơ giữa vạt",
    85: "bạch tuộc đỏ mắt to, các vòi uốn quanh gấu",
    86: "cá nóc vàng phồng tròn bụng trắng, gai tua tủa",
  },
  MU: {
    55: "cừu bông: lông trắng xoăn thành cụm, mặt nâu sẫm, tai rủ ngang",
    56: "quả đào tiên hồng chóp nhọn, rãnh cong, hai lá xanh",
    57: "khỉ con: lông nâu, mặt màu da hình trái tim, hai tai tròn",
  },
  AC: {
    35: "cá heo nhảy qua trăng tròn trên sóng trắng, trời đêm có sao",
    36: "bọ cạp vàng giơ hai càng, đuôi cong có ngòi đỏ",
  },
};

export function theTrangPhuc17() {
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
  them("YP", "Y phục", OUTFITS_TP17,
    (m, d) => quay({ outfit: m, kiem: null, ...mau(OUTFITS_TP17_MAU[m]) }, d.cho === "nam" ? KICH_AO().map(([, ...k]) => ["nam", ...k]) : KICH_AO(d.cho)),
    `${DU}; nhuộm được hai màu`); // prettier-ignore
  them("MU", "Mũ", MU_TP17,
    (m, d) => quay({ mu: m, muMau: MU_TP17_MAU[m], toc: d.cho === "nu" ? 3 : 1, kiem: null }, KICH_AO(d.cho)),
    DU); // prettier-ignore
  them("AC", "Áo choàng", CHOANG_TP17,
    (m) => quay({ choang: m, choangMau: CHOANG_TP17_MAU[m], kiem: null, ...nen }, KICH_AO()),
    DU); // prettier-ignore
  return o;
}
export const writeTrangPhuc17TuLam = (dir) => ghiThe(dir, theTrangPhuc17(), TP17_NGAY);

/** Tờ xem: y phục, mũ + áo choàng (x4: thẳng, ngang, xuống, sau). */
export function writeTrangPhuc17Anh(dir) {
  const the = theTrangPhuc17();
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
  ghi("YP-y-phuc-17.png", ["YP"], [0, 5, 12, 16], 4);
  ghi("MU-mu-ao-choang-17.png", ["MU", "AC"], [0, 5, 12, 16], 4);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeTrangPhuc17TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeTrangPhuc17Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
