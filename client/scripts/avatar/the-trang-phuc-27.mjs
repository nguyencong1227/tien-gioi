// Thẻ YP-123..126, MU-85..87, AC-55..56 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2831), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-trang-phuc-27.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --trang-phuc-27` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { KICH_AO, mau, quay } from "./the-do.mjs";
import {
  CHOANG_TP27,
  CHOANG_TP27_MAU,
  MU_TP27,
  MU_TP27_MAU,
  OUTFITS_TP27,
  OUTFITS_TP27_MAU,
} from "./trang-phuc-27.mjs";

export const TP27_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  YP: {
    123: "viên kim cương mài giác, nửa sáng nửa tối",
    124: "rương báu mở nắp đầy vàng ngọc, có ổ khoá",
    125: "bồ công anh trắng, hạt bay theo gió",
    126: "bánh lái thuyền vàng tám tay cầm, trục nạm ngọc",
  },
  MU: {
    85: "khối xúc xắc trắng, chấm giữa màu đỏ",
    86: "mũ thuỷ thủ trắng, băng xanh có mỏ neo vàng, dải buông sau gáy",
    87: "bút chì: thân xanh, đầu gỗ gọt nhọn, ngòi hồng",
  },
  AC: {
    55: "bông tuyết sáu nhánh lớn, lõi xanh",
    56: "đinh ba vàng nạm ngọc đỏ",
  },
};

export function theTrangPhuc27() {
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
  them("YP", "Y phục", OUTFITS_TP27,
    (m, d) => quay({ outfit: m, kiem: null, ...mau(OUTFITS_TP27_MAU[m]) }, d.cho === "nam" ? KICH_AO().map(([, ...k]) => ["nam", ...k]) : KICH_AO(d.cho)),
    `${DU}; nhuộm được hai màu`); // prettier-ignore
  them("MU", "Mũ", MU_TP27,
    (m, d) => quay({ mu: m, muMau: MU_TP27_MAU[m], toc: d.cho === "nu" ? 3 : 1, kiem: null }, KICH_AO(d.cho)),
    DU); // prettier-ignore
  them("AC", "Áo choàng", CHOANG_TP27,
    (m) => quay({ choang: m, choangMau: CHOANG_TP27_MAU[m], kiem: null, ...nen }, KICH_AO()),
    DU); // prettier-ignore
  return o;
}
export const writeTrangPhuc27TuLam = (dir) => ghiThe(dir, theTrangPhuc27(), TP27_NGAY);

/** Tờ xem: y phục, mũ + áo choàng (x4: thẳng, ngang, xuống, sau). */
export function writeTrangPhuc27Anh(dir) {
  const the = theTrangPhuc27();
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
  ghi("YP-y-phuc-27.png", ["YP"], [0, 5, 12, 16], 4);
  ghi("MU-mu-ao-choang-27.png", ["MU", "AC"], [0, 5, 12, 16], 4);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeTrangPhuc27TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeTrangPhuc27Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
