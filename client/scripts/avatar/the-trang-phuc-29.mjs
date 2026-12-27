// Thẻ YP-131..134, MU-91..93, AC-59..60 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2831), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-trang-phuc-29.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --trang-phuc-29` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { KICH_AO, mau, quay } from "./the-do.mjs";
import {
  CHOANG_TP29,
  CHOANG_TP29_MAU,
  MU_TP29,
  MU_TP29_MAU,
  OUTFITS_TP29,
  OUTFITS_TP29_MAU,
} from "./trang-phuc-29.mjs";

export const TP29_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  YP: {
    131: "ấn ngọc có thú nằm trên nóc, đế vàng",
    132: "quả lựu bổ nửa, hạt sáng đầy khoang",
    133: "bắp ngô hạt vàng, hai lá bẹ xanh ôm hai bên",
    134: "cuốn sách mở, dải đánh dấu vàng",
  },
  MU: {
    91: "mũ cử nhân tấm vuông dẹt, tua vàng rủ một bên",
    92: "mũ da, kính tròn đẩy lên trán",
    93: "hộp bỏng ngô sọc, bỏng ụ đầy miệng",
  },
  AC: {
    59: "cây cổ thụ tán tròn, quả vàng, rễ xoè",
    60: "đồng hồ quả quýt vàng, mặt trắng, hai kim sẫm",
  },
};

export function theTrangPhuc29() {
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
  them("YP", "Y phục", OUTFITS_TP29,
    (m, d) => quay({ outfit: m, kiem: null, ...mau(OUTFITS_TP29_MAU[m]) }, d.cho === "nam" ? KICH_AO().map(([, ...k]) => ["nam", ...k]) : KICH_AO(d.cho)),
    `${DU}; nhuộm được hai màu`); // prettier-ignore
  them("MU", "Mũ", MU_TP29,
    (m, d) => quay({ mu: m, muMau: MU_TP29_MAU[m], toc: d.cho === "nu" ? 3 : 1, kiem: null }, KICH_AO(d.cho)),
    DU); // prettier-ignore
  them("AC", "Áo choàng", CHOANG_TP29,
    (m) => quay({ choang: m, choangMau: CHOANG_TP29_MAU[m], kiem: null, ...nen }, KICH_AO()),
    DU); // prettier-ignore
  return o;
}
export const writeTrangPhuc29TuLam = (dir) => ghiThe(dir, theTrangPhuc29(), TP29_NGAY);

/** Tờ xem: y phục, mũ + áo choàng (x4: thẳng, ngang, xuống, sau). */
export function writeTrangPhuc29Anh(dir) {
  const the = theTrangPhuc29();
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
  ghi("YP-y-phuc-29.png", ["YP"], [0, 5, 12, 16], 4);
  ghi("MU-mu-ao-choang-29.png", ["MU", "AC"], [0, 5, 12, 16], 4);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeTrangPhuc29TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeTrangPhuc29Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
