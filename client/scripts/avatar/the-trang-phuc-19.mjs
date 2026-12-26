// Thẻ YP-91..94, MU-61..63, AC-39..40 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2831), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-trang-phuc-19.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --trang-phuc-19` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { KICH_AO, mau, quay } from "./the-do.mjs";
import {
  CHOANG_TP19,
  CHOANG_TP19_MAU,
  MU_TP19,
  MU_TP19_MAU,
  OUTFITS_TP19,
  OUTFITS_TP19_MAU,
} from "./trang-phuc-19.mjs";

export const TP19_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  YP: {
    91: "ốc sên cõng vỏ xoắn, hai râu, bò ngang vạt áo lục",
    92: "chùm nho tím căng tròn dưới hai chiếc lá sẫm",
    93: "cối xay gió tường trắng, bốn cánh vàng bắt chéo",
    94: "đầu hươu nâu mõm trắng, cặp gạc vàng nhiều nhánh",
  },
  MU: {
    61: "trứng ốp la: lòng trắng loang mép cháy cạnh, lòng đỏ tròn trên đỉnh",
    62: "nửa quả dưa hấu úp đầu: vỏ sọc xanh, cùi trắng, ruột đỏ",
    63: "nhím con: lưng gai tua tủa, mặt sáng, mũi đen",
  },
  AC: {
    39: "sao băng vàng kéo đuôi sáng chéo qua trời đêm",
    40: "mỏ neo vàng quấn dây thừng, sóng trắng ở gấu",
  },
};

export function theTrangPhuc19() {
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
  them("YP", "Y phục", OUTFITS_TP19,
    (m, d) => quay({ outfit: m, kiem: null, ...mau(OUTFITS_TP19_MAU[m]) }, d.cho === "nam" ? KICH_AO().map(([, ...k]) => ["nam", ...k]) : KICH_AO(d.cho)),
    `${DU}; nhuộm được hai màu`); // prettier-ignore
  them("MU", "Mũ", MU_TP19,
    (m, d) => quay({ mu: m, muMau: MU_TP19_MAU[m], toc: d.cho === "nu" ? 3 : 1, kiem: null }, KICH_AO(d.cho)),
    DU); // prettier-ignore
  them("AC", "Áo choàng", CHOANG_TP19,
    (m) => quay({ choang: m, choangMau: CHOANG_TP19_MAU[m], kiem: null, ...nen }, KICH_AO()),
    DU); // prettier-ignore
  return o;
}
export const writeTrangPhuc19TuLam = (dir) => ghiThe(dir, theTrangPhuc19(), TP19_NGAY);

/** Tờ xem: y phục, mũ + áo choàng (x4: thẳng, ngang, xuống, sau). */
export function writeTrangPhuc19Anh(dir) {
  const the = theTrangPhuc19();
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
  ghi("YP-y-phuc-19.png", ["YP"], [0, 5, 12, 16], 4);
  ghi("MU-mu-ao-choang-19.png", ["MU", "AC"], [0, 5, 12, 16], 4);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeTrangPhuc19TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeTrangPhuc19Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
