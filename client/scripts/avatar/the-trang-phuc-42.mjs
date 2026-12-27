// Thẻ YP-183..186, MU-130..132, AC-85..86 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2831), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-trang-phuc-42.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --trang-phuc-42` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { KICH_AO, mau, quay } from "./the-do.mjs";
import {
  CHOANG_TP42,
  CHOANG_TP42_MAU,
  MU_TP42,
  MU_TP42_MAU,
  OUTFITS_TP42,
  OUTFITS_TP42_MAU,
} from "./trang-phuc-42.mjs";

export const TP42_NGAY = "2026-12-27";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  YP: {
    183: "hộp khoai tây chiên que vàng so le",
    184: "miếng bánh nướng phủ phô mai, xúc xích",
    185: "đầu hà mã mõm bè, hai răng trắng",
    186: "quả trứng tô màu dải gấp khúc",
  },
  MU: {
    130: "mũ phi hành gia kính xanh, vòng cổ vàng",
    131: "quả cầu tuyết có cây thông, đế vàng",
    132: "quả lê vàng xanh có cuống và lá",
  },
  AC: {
    85: "cánh diều hình thoi, đuôi nơ vàng",
    86: "bể kính tròn nuôi cá vàng",
  },
};

export function theTrangPhuc42() {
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
  them("YP", "Y phục", OUTFITS_TP42,
    (m, d) => quay({ outfit: m, kiem: null, ...mau(OUTFITS_TP42_MAU[m]) }, d.cho === "nam" ? KICH_AO().map(([, ...k]) => ["nam", ...k]) : KICH_AO(d.cho)),
    `${DU}; nhuộm được hai màu`); // prettier-ignore
  them("MU", "Mũ", MU_TP42,
    (m, d) => quay({ mu: m, muMau: MU_TP42_MAU[m], toc: d.cho === "nu" ? 3 : 1, kiem: null }, KICH_AO(d.cho)),
    DU); // prettier-ignore
  them("AC", "Áo choàng", CHOANG_TP42,
    (m) => quay({ choang: m, choangMau: CHOANG_TP42_MAU[m], kiem: null, ...nen }, KICH_AO()),
    DU); // prettier-ignore
  return o;
}
export const writeTrangPhuc42TuLam = (dir) => ghiThe(dir, theTrangPhuc42(), TP42_NGAY);

/** Tờ xem: y phục, mũ + áo choàng (x4: thẳng, ngang, xuống, sau). */
export function writeTrangPhuc42Anh(dir) {
  const the = theTrangPhuc42();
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
  ghi("YP-y-phuc-42.png", ["YP"], [0, 5, 12, 16], 4);
  ghi("MU-mu-ao-choang-42.png", ["MU", "AC"], [0, 5, 12, 16], 4);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeTrangPhuc42TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeTrangPhuc42Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
