// Thẻ YP-63..66, MU-40..42, AC-25..26 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2831), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-trang-phuc-12.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --trang-phuc-12` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { KICH_AO, mau, quay } from "./the-do.mjs";
import {
  CHOANG_TP12,
  CHOANG_TP12_MAU,
  MU_TP12,
  MU_TP12_MAU,
  OUTFITS_TP12,
  OUTFITS_TP12_MAU,
} from "./trang-phuc-12.mjs";

export const TP12_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  YP: {
    63: "thuyền buồm đỏ rẽ sóng trên vạt, sóng bạc đầu ở gấu",
    64: "cành đào tiên trĩu hai quả lớn má hồng, lá xanh sẫm",
    65: "chiếc ô giấy đỏ giữa màn mưa, gợn nước ở gấu",
    66: "mèo đen ngồi trên mái ngói trước vầng trăng tròn",
  },
  MU: {
    40: "bánh bao trắng nằm trong xửng tre, chóp chấm son",
    41: "bạch tuộc đỏ ôm đầu: mắt to, xúc tu cuộn hai bên, giác hút trắng",
    42: "đầu người tuyết: mũ đen con, mũi cà rốt, khăn quàng đỏ",
  },
  AC: {
    25: "đại bàng vàng đầu trắng dang cánh ở nửa dưới lưng, dãy núi ở gấu",
    26: "cầu vồng bắc qua nền trời, hai chân cầu tì lên mây trắng",
  },
};

export function theTrangPhuc12() {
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
  them("YP", "Y phục", OUTFITS_TP12,
    (m, d) => quay({ outfit: m, kiem: null, ...mau(OUTFITS_TP12_MAU[m]) }, d.cho === "nam" ? KICH_AO().map(([, ...k]) => ["nam", ...k]) : KICH_AO(d.cho)),
    `${DU}; nhuộm được hai màu`); // prettier-ignore
  them("MU", "Mũ", MU_TP12,
    (m, d) => quay({ mu: m, muMau: MU_TP12_MAU[m], toc: d.cho === "nu" ? 3 : 1, kiem: null }, KICH_AO(d.cho)),
    DU); // prettier-ignore
  them("AC", "Áo choàng", CHOANG_TP12,
    (m) => quay({ choang: m, choangMau: CHOANG_TP12_MAU[m], kiem: null, ...nen }, KICH_AO()),
    DU); // prettier-ignore
  return o;
}
export const writeTrangPhuc12TuLam = (dir) => ghiThe(dir, theTrangPhuc12(), TP12_NGAY);

/** Tờ xem: y phục, mũ + áo choàng (x4: thẳng, ngang, xuống, sau). */
export function writeTrangPhuc12Anh(dir) {
  const the = theTrangPhuc12();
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
  ghi("YP-y-phuc-12.png", ["YP"], [0, 5, 12, 16], 4);
  ghi("MU-mu-ao-choang-12.png", ["MU", "AC"], [0, 5, 12, 16], 4);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeTrangPhuc12TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeTrangPhuc12Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
