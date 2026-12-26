// Thẻ YP-111..114, MU-76..78, AC-49..50 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2831), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-trang-phuc-24.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --trang-phuc-24` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { KICH_AO, mau, quay } from "./the-do.mjs";
import {
  CHOANG_TP24,
  CHOANG_TP24_MAU,
  MU_TP24,
  MU_TP24_MAU,
  OUTFITS_TP24,
  OUTFITS_TP24_MAU,
} from "./trang-phuc-24.mjs";

export const TP24_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  YP: {
    111: "lạc đà hai bướu nhìn nghiêng, cổ cong, tấm phủ lưng vàng",
    112: "cỏ bốn lá: bốn lá hình tim xanh chụm vào nhuỵ vàng, cuống cong",
    113: "chìa khoá vàng lớn, đầu tròn nạm ngọc, răng khoá một bên",
    114: "sao biển năm cánh đốm trắng, hai mắt và miệng cười",
  },
  MU: {
    76: "bánh mì kẹp: vỏ rắc vừng, rau xanh, phô mai chảy, lớp thịt sẫm",
    77: "hộp quà thắt dải lụa, nơ lớn trên nắp",
    78: "chuột con: hai tai tròn to lòng hồng, mũi hồng, đuôi hồng sau gáy",
  },
  AC: {
    49: "bướm lớn xoè bốn cánh, mắt cánh vàng và trắng, hai râu",
    50: "đầu trâu: cặp sừng vàng cong lớn, mõm trắng đeo khoen vàng",
  },
};

export function theTrangPhuc24() {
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
  them("YP", "Y phục", OUTFITS_TP24,
    (m, d) => quay({ outfit: m, kiem: null, ...mau(OUTFITS_TP24_MAU[m]) }, d.cho === "nam" ? KICH_AO().map(([, ...k]) => ["nam", ...k]) : KICH_AO(d.cho)),
    `${DU}; nhuộm được hai màu`); // prettier-ignore
  them("MU", "Mũ", MU_TP24,
    (m, d) => quay({ mu: m, muMau: MU_TP24_MAU[m], toc: d.cho === "nu" ? 3 : 1, kiem: null }, KICH_AO(d.cho)),
    DU); // prettier-ignore
  them("AC", "Áo choàng", CHOANG_TP24,
    (m) => quay({ choang: m, choangMau: CHOANG_TP24_MAU[m], kiem: null, ...nen }, KICH_AO()),
    DU); // prettier-ignore
  return o;
}
export const writeTrangPhuc24TuLam = (dir) => ghiThe(dir, theTrangPhuc24(), TP24_NGAY);

/** Tờ xem: y phục, mũ + áo choàng (x4: thẳng, ngang, xuống, sau). */
export function writeTrangPhuc24Anh(dir) {
  const the = theTrangPhuc24();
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
  ghi("YP-y-phuc-24.png", ["YP"], [0, 5, 12, 16], 4);
  ghi("MU-mu-ao-choang-24.png", ["MU", "AC"], [0, 5, 12, 16], 4);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeTrangPhuc24TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeTrangPhuc24Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
