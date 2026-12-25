// Thẻ YP-75..78, MU-49..51, AC-31..32 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2831), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-trang-phuc-15.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --trang-phuc-15` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { KICH_AO, mau, quay } from "./the-do.mjs";
import {
  CHOANG_TP15,
  CHOANG_TP15_MAU,
  MU_TP15,
  MU_TP15_MAU,
  OUTFITS_TP15,
  OUTFITS_TP15_MAU,
} from "./trang-phuc-15.mjs";

export const TP15_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  YP: {
    75: "đầu sư tử vàng bờm nâu đỏ xoè tròn giữa vạt",
    76: "miếng dưa hấu: ruột đỏ hạt đen, cùi trắng, vỏ xanh sọc ở gấu",
    77: "ếch xanh mắt lồi ngồi trên lá sen",
    78: "đầu cáo cam má trắng, tai nhọn, nền rừng đêm",
  },
  MU: {
    49: "vịt vàng: đầu tròn, mỏ cam bẹt, chỏm lông vểnh",
    50: "heo hồng: hai tai cụp, mũi to hai lỗ",
    51: "cá sấu: mắt lồi trên đỉnh, hàm răng trắng nhọn ngang trán",
  },
  AC: {
    31: "đầu lâu trắng lớn trên nền đen, gấu viền đỏ",
    32: "mèo đen ngồi trên trăng khuyết vàng, nền trời đêm có sao",
  },
};

export function theTrangPhuc15() {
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
  them("YP", "Y phục", OUTFITS_TP15,
    (m, d) => quay({ outfit: m, kiem: null, ...mau(OUTFITS_TP15_MAU[m]) }, d.cho === "nam" ? KICH_AO().map(([, ...k]) => ["nam", ...k]) : KICH_AO(d.cho)),
    `${DU}; nhuộm được hai màu`); // prettier-ignore
  them("MU", "Mũ", MU_TP15,
    (m, d) => quay({ mu: m, muMau: MU_TP15_MAU[m], toc: d.cho === "nu" ? 3 : 1, kiem: null }, KICH_AO(d.cho)),
    DU); // prettier-ignore
  them("AC", "Áo choàng", CHOANG_TP15,
    (m) => quay({ choang: m, choangMau: CHOANG_TP15_MAU[m], kiem: null, ...nen }, KICH_AO()),
    DU); // prettier-ignore
  return o;
}
export const writeTrangPhuc15TuLam = (dir) => ghiThe(dir, theTrangPhuc15(), TP15_NGAY);

/** Tờ xem: y phục, mũ + áo choàng (x4: thẳng, ngang, xuống, sau). */
export function writeTrangPhuc15Anh(dir) {
  const the = theTrangPhuc15();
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
  ghi("YP-y-phuc-15.png", ["YP"], [0, 5, 12, 16], 4);
  ghi("MU-mu-ao-choang-15.png", ["MU", "AC"], [0, 5, 12, 16], 4);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeTrangPhuc15TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeTrangPhuc15Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
