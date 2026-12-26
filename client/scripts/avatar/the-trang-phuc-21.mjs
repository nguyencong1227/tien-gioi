// Thẻ YP-99..102, MU-67..69, AC-43..44 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2831), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-trang-phuc-21.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --trang-phuc-21` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { KICH_AO, mau, quay } from "./the-do.mjs";
import {
  CHOANG_TP21,
  CHOANG_TP21_MAU,
  MU_TP21,
  MU_TP21_MAU,
  OUTFITS_TP21,
  OUTFITS_TP21_MAU,
} from "./trang-phuc-21.mjs";

export const TP21_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  YP: {
    99: "chim cánh cụt bụng trắng quàng khăn, mỏ và chân vàng, đứng trên băng",
    100: "đồng hồ cát khung vàng, cát chảy từ bầu trên xuống bầu dưới",
    101: "cây dừa tán xoè trĩu quả trên cồn cát vàng",
    102: "chuông vàng sáng bóng thắt nơ lớn, quả lắc dưới miệng chuông",
  },
  MU: {
    67: "mũ đầu bếp trắng: chóp phồng có nếp, thân trụ, đai màu",
    68: "mũ phù thuỷ vành rộng, chóp gập một bên đính sao, đai khoá vàng",
    69: "cua đỏ ngồi trên đầu: hai càng đỏ giơ cao, mắt tròn to",
  },
  AC: {
    43: "lâu đài ba tháp nhọn trước vầng trăng vàng, trời sao",
    44: "đầu sói trắng nhìn thẳng, tai dựng, mắt vàng",
  },
};

export function theTrangPhuc21() {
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
  them("YP", "Y phục", OUTFITS_TP21,
    (m, d) => quay({ outfit: m, kiem: null, ...mau(OUTFITS_TP21_MAU[m]) }, d.cho === "nam" ? KICH_AO().map(([, ...k]) => ["nam", ...k]) : KICH_AO(d.cho)),
    `${DU}; nhuộm được hai màu`); // prettier-ignore
  them("MU", "Mũ", MU_TP21,
    (m, d) => quay({ mu: m, muMau: MU_TP21_MAU[m], toc: d.cho === "nu" ? 3 : 1, kiem: null }, KICH_AO(d.cho)),
    DU); // prettier-ignore
  them("AC", "Áo choàng", CHOANG_TP21,
    (m) => quay({ choang: m, choangMau: CHOANG_TP21_MAU[m], kiem: null, ...nen }, KICH_AO()),
    DU); // prettier-ignore
  return o;
}
export const writeTrangPhuc21TuLam = (dir) => ghiThe(dir, theTrangPhuc21(), TP21_NGAY);

/** Tờ xem: y phục, mũ + áo choàng (x4: thẳng, ngang, xuống, sau). */
export function writeTrangPhuc21Anh(dir) {
  const the = theTrangPhuc21();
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
  ghi("YP-y-phuc-21.png", ["YP"], [0, 5, 12, 16], 4);
  ghi("MU-mu-ao-choang-21.png", ["MU", "AC"], [0, 5, 12, 16], 4);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeTrangPhuc21TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeTrangPhuc21Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
