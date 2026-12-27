// Thẻ YP-155..158, MU-109..111, AC-71..72 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2831), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-trang-phuc-35.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --trang-phuc-35` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { KICH_AO, mau, quay } from "./the-do.mjs";
import {
  CHOANG_TP35,
  CHOANG_TP35_MAU,
  MU_TP35,
  MU_TP35_MAU,
  OUTFITS_TP35,
  OUTFITS_TP35_MAU,
} from "./trang-phuc-35.mjs";

export const TP35_NGAY = "2026-12-27";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  YP: {
    155: "cua đỏ hai càng giơ cao, mắt cuống",
    156: "bạch tuộc đầu tròn mắt to, tua cuộn",
    157: "cây nấm chấm trắng có mắt",
    158: "cá voi phun nước, bụng trắng",
  },
  MU: {
    109: "quả dứa mắt chéo, chùm lá nhọn",
    110: "tán nấm tròn chấm trắng, phiến nấm sáng",
    111: "tổ ong bốn vành ngăn bằng ngấn đậm, cửa tổ tối",
  },
  AC: {
    71: "thuyền buồm trắng trên sóng, cờ đuôi nheo",
    72: "hoa hướng dương cánh vàng nhị nâu, hai lá",
  },
};

export function theTrangPhuc35() {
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
  them("YP", "Y phục", OUTFITS_TP35,
    (m, d) => quay({ outfit: m, kiem: null, ...mau(OUTFITS_TP35_MAU[m]) }, d.cho === "nam" ? KICH_AO().map(([, ...k]) => ["nam", ...k]) : KICH_AO(d.cho)),
    `${DU}; nhuộm được hai màu`); // prettier-ignore
  them("MU", "Mũ", MU_TP35,
    (m, d) => quay({ mu: m, muMau: MU_TP35_MAU[m], toc: d.cho === "nu" ? 3 : 1, kiem: null }, KICH_AO(d.cho)),
    DU); // prettier-ignore
  them("AC", "Áo choàng", CHOANG_TP35,
    (m) => quay({ choang: m, choangMau: CHOANG_TP35_MAU[m], kiem: null, ...nen }, KICH_AO()),
    DU); // prettier-ignore
  return o;
}
export const writeTrangPhuc35TuLam = (dir) => ghiThe(dir, theTrangPhuc35(), TP35_NGAY);

/** Tờ xem: y phục, mũ + áo choàng (x4: thẳng, ngang, xuống, sau). */
export function writeTrangPhuc35Anh(dir) {
  const the = theTrangPhuc35();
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
  ghi("YP-y-phuc-35.png", ["YP"], [0, 5, 12, 16], 4);
  ghi("MU-mu-ao-choang-35.png", ["MU", "AC"], [0, 5, 12, 16], 4);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeTrangPhuc35TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeTrangPhuc35Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
