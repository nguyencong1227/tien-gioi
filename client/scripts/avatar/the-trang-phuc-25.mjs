// Thẻ YP-115..118, MU-79..81, AC-51..52 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2831), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-trang-phuc-25.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --trang-phuc-25` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { KICH_AO, mau, quay } from "./the-do.mjs";
import {
  CHOANG_TP25,
  CHOANG_TP25_MAU,
  MU_TP25,
  MU_TP25_MAU,
  OUTFITS_TP25,
  OUTFITS_TP25_MAU,
} from "./trang-phuc-25.mjs";

export const TP25_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  YP: {
    115: "đầu tuấn mã nhìn nghiêng kiểu quân cờ, bờm sẫm, đế vàng",
    116: "ô giấy dầu xoè, múi trắng xen màu, cán vàng cong",
    117: "cừu bông trắng, mặt và chân sẫm, đeo lục lạc vàng",
    118: "ngọn nến cháy trên đĩa vàng có quai",
  },
  MU: {
    79: "voi con: hai tai lớn lòng hồng, vòi buông, ngà trắng",
    80: "sứa biển: chuông tròn đốm trắng, viền lượn, tua rủ hai bên",
    81: "sư tử con: bờm nâu xù quanh mặt vàng, mũi sẫm",
  },
  AC: {
    51: "mặt cáo lớn: tai nhọn, má trắng, mũi đen",
    52: "cá mập há miệng, hai hàm răng trắng nhọn",
  },
};

export function theTrangPhuc25() {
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
  them("YP", "Y phục", OUTFITS_TP25,
    (m, d) => quay({ outfit: m, kiem: null, ...mau(OUTFITS_TP25_MAU[m]) }, d.cho === "nam" ? KICH_AO().map(([, ...k]) => ["nam", ...k]) : KICH_AO(d.cho)),
    `${DU}; nhuộm được hai màu`); // prettier-ignore
  them("MU", "Mũ", MU_TP25,
    (m, d) => quay({ mu: m, muMau: MU_TP25_MAU[m], toc: d.cho === "nu" ? 3 : 1, kiem: null }, KICH_AO(d.cho)),
    DU); // prettier-ignore
  them("AC", "Áo choàng", CHOANG_TP25,
    (m) => quay({ choang: m, choangMau: CHOANG_TP25_MAU[m], kiem: null, ...nen }, KICH_AO()),
    DU); // prettier-ignore
  return o;
}
export const writeTrangPhuc25TuLam = (dir) => ghiThe(dir, theTrangPhuc25(), TP25_NGAY);

/** Tờ xem: y phục, mũ + áo choàng (x4: thẳng, ngang, xuống, sau). */
export function writeTrangPhuc25Anh(dir) {
  const the = theTrangPhuc25();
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
  ghi("YP-y-phuc-25.png", ["YP"], [0, 5, 12, 16], 4);
  ghi("MU-mu-ao-choang-25.png", ["MU", "AC"], [0, 5, 12, 16], 4);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeTrangPhuc25TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeTrangPhuc25Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
