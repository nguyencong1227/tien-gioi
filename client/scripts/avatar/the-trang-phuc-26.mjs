// Thẻ YP-119..122, MU-82..84, AC-53..54 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2831), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-trang-phuc-26.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --trang-phuc-26` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { KICH_AO, mau, quay } from "./the-do.mjs";
import {
  CHOANG_TP26,
  CHOANG_TP26_MAU,
  MU_TP26,
  MU_TP26_MAU,
  OUTFITS_TP26,
  OUTFITS_TP26_MAU,
} from "./trang-phuc-26.mjs";

export const TP26_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  YP: {
    119: "vẹt đỏ mỏ vàng, cánh pha vàng, đuôi dài, đậu trên cành",
    120: "nải chuối vàng cuống sẫm",
    121: "bóng dơi dang cánh trước vầng trăng vàng, mắt trắng",
    122: "vương miện vàng năm chóp nạm ngọc, hàng trân châu",
  },
  MU: {
    82: "tuần lộc: cặp gạc vàng nhiều nhánh, mũi đỏ",
    83: "mũ cao bồi vành cong, đai có sao vàng",
    84: "mũ chong chóng: múi nhiều màu, cánh quạt trên đỉnh",
  },
  AC: {
    53: "mặt thỏ trắng: tai dài lòng hồng, má hồng",
    54: "mặt trời cười, tia vàng quanh mặt, má đỏ",
  },
};

export function theTrangPhuc26() {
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
  them("YP", "Y phục", OUTFITS_TP26,
    (m, d) => quay({ outfit: m, kiem: null, ...mau(OUTFITS_TP26_MAU[m]) }, d.cho === "nam" ? KICH_AO().map(([, ...k]) => ["nam", ...k]) : KICH_AO(d.cho)),
    `${DU}; nhuộm được hai màu`); // prettier-ignore
  them("MU", "Mũ", MU_TP26,
    (m, d) => quay({ mu: m, muMau: MU_TP26_MAU[m], toc: d.cho === "nu" ? 3 : 1, kiem: null }, KICH_AO(d.cho)),
    DU); // prettier-ignore
  them("AC", "Áo choàng", CHOANG_TP26,
    (m) => quay({ choang: m, choangMau: CHOANG_TP26_MAU[m], kiem: null, ...nen }, KICH_AO()),
    DU); // prettier-ignore
  return o;
}
export const writeTrangPhuc26TuLam = (dir) => ghiThe(dir, theTrangPhuc26(), TP26_NGAY);

/** Tờ xem: y phục, mũ + áo choàng (x4: thẳng, ngang, xuống, sau). */
export function writeTrangPhuc26Anh(dir) {
  const the = theTrangPhuc26();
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
  ghi("YP-y-phuc-26.png", ["YP"], [0, 5, 12, 16], 4);
  ghi("MU-mu-ao-choang-26.png", ["MU", "AC"], [0, 5, 12, 16], 4);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeTrangPhuc26TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeTrangPhuc26Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
