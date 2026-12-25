// Thẻ YP-19..24, MU-09..12, AC-07..08, HAI-12..13 ở trang duyệt (QUYET_DINH_M3 mục 100.3, #2831), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-trang-phuc-3.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --trang-phuc-3` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { KICH_AO, mau, O_CHAN, quay } from "./the-do.mjs";
import {
  CHOANG_TP3,
  CHOANG_TP3_MAU,
  HAI_TP3,
  HAI_TP3_MAU,
  MU_TP3,
  MU_TP3_MAU,
  OUTFITS_TP3,
  OUTFITS_TP3_MAU,
} from "./trang-phuc-3.mjs";

export const TP3_NGAY = "2026-12-25";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  YP: {
    19: "cà sa đỏ kẻ ô vàng khoác chéo một vai ngoài áo tu, khoen vàng trước ngực",
    20: "da thú đốm, lông trắng ở vai và eo, chuỗi nanh trước ngực, quần dài",
    21: "cánh sen hồng viền trắng mọc từ gấu váy, sau lưng cả bông sen nở",
    22: "áo ngắn yếm đỏ, quần dài, hai hàng đồng vàng quanh hông",
    23: "sóng vảy xanh cuộn từ gấu, bọt trắng, sau lưng mặt trời vàng",
    24: "cành mai vắt chéo vạt, hoa đỏ nhuỵ vàng, cánh rơi",
  },
  MU: {
    9: "ván phẳng trên quan, hàng chuỗi ngọc rủ trước trán và sau gáy",
    10: "bờm mảnh có hai tai cáo chót trắng, ruột hồng; giữ nguyên kiểu tóc",
    11: "vòng hoa hồng trắng xen lá, dải lụa buông sau gáy",
    12: "mũ sắt gờ vàng, tấm che má, chùm lông đỏ",
  },
  AC: {
    7: "vảy rồng lục xếp lớp, viền vàng, sống lưng hàng gai",
    8: "tranh núi xa núi gần trong sương, mặt trời vàng, đàn nhạn",
  },
  HAI: {
    12: "guốc gỗ quai đỏ, tất trắng",
    13: "ống sắt từng đốt, cổ và mũi bọc đồng",
  },
};

export function theTrangPhuc3() {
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
  them("YP", "Y phục", OUTFITS_TP3,
    (m, d) => quay({ outfit: m, kiem: null, ...mau(OUTFITS_TP3_MAU[m]) }, d.cho === "nam" ? KICH_AO().map(([, ...k]) => ["nam", ...k]) : KICH_AO(d.cho)),
    `${DU}; nhuộm được hai màu`); // prettier-ignore
  them("MU", "Mũ", MU_TP3,
    (m, d) => quay({ mu: m, muMau: MU_TP3_MAU[m], toc: d.cho === "nu" ? 3 : 1, kiem: null }, KICH_AO(d.cho)),
    DU); // prettier-ignore
  them("AC", "Áo choàng", CHOANG_TP3,
    (m) => quay({ choang: m, choangMau: CHOANG_TP3_MAU[m], kiem: null, ...nen }, KICH_AO()),
    DU); // prettier-ignore
  them("HAI", "Hài", HAI_TP3,
    (m, d) => {
      const g = d.cho === "nu" ? "nu" : "nam";
      return quay({ outfit: "vai_tho", hai: m, haiMau: HAI_TP3_MAU[m], kiem: null },
        [[g, "down", "walk", 6], [g, "right", "walk", 6], ["nu", "right", "run", 6]], O_CHAN);
    },
    "Cắt phần chân 28x24: đi xuống 6, đi phải 6, chạy phải 6, mặc áo vải ngắn"); // prettier-ignore
  return o;
}
export const writeTrangPhuc3TuLam = (dir) => ghiThe(dir, theTrangPhuc3(), TP3_NGAY);

/** Tờ xem: y phục, mũ + áo choàng (x4: thẳng, ngang, xuống, sau), hài (x6). */
export function writeTrangPhuc3Anh(dir) {
  const the = theTrangPhuc3();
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
  ghi("YP-y-phuc-3.png", ["YP"], [0, 5, 12, 16], 4);
  ghi("MU-mu-ao-choang-3.png", ["MU", "AC"], [0, 5, 12, 16], 4);
  ghi("HAI-hai-3.png", ["HAI"], [0, 2, 7, 13], 6);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeTrangPhuc3TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeTrangPhuc3Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
