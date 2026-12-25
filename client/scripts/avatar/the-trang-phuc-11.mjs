// Thẻ YP-59..62, MU-37..39, AC-23..24 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2831), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-trang-phuc-11.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --trang-phuc-11` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { KICH_AO, mau, quay } from "./the-do.mjs";
import {
  CHOANG_TP11,
  CHOANG_TP11_MAU,
  MU_TP11,
  MU_TP11_MAU,
  OUTFITS_TP11,
  OUTFITS_TP11_MAU,
} from "./trang-phuc-11.mjs";

export const TP11_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  YP: {
    59: "đáy biển: san hô hồng mọc từ gấu, cá vàng nhỏ, bọt khí",
    60: "mặt trống đồng trên vạt: sao tám cánh, vành răng cưa; gấu và tay đai vàng",
    61: "đêm tuyết: ba cây tùng phủ tuyết, bông tuyết rơi, nền tuyết ở gấu",
    62: "rừng nấm đỏ chấm trắng mọc từ thảm cỏ, bào tử vàng bay",
  },
  MU: {
    37: "đầu gà trống: mào đỏ, mắt tròn, mỏ vàng chìa trước trán, tích đỏ",
    38: "ấm trà sứ hoa lam úp đầu: vòi, quai, nắp có núm vàng",
    39: "cá mập ngoạm đầu: vây lưng, mắt nhỏ, lợi đỏ, răng trắng quanh trán",
  },
  AC: {
    23: "rồng vàng sừng trắng há miệng, uốn khúc ở nửa dưới lưng, mây lửa ở gấu",
    24: "ao sen: hai bông sen nở, một nụ, lá sen tròn, gợn nước",
  },
};

export function theTrangPhuc11() {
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
  them("YP", "Y phục", OUTFITS_TP11,
    (m, d) => quay({ outfit: m, kiem: null, ...mau(OUTFITS_TP11_MAU[m]) }, d.cho === "nam" ? KICH_AO().map(([, ...k]) => ["nam", ...k]) : KICH_AO(d.cho)),
    `${DU}; nhuộm được hai màu`); // prettier-ignore
  them("MU", "Mũ", MU_TP11,
    (m, d) => quay({ mu: m, muMau: MU_TP11_MAU[m], toc: d.cho === "nu" ? 3 : 1, kiem: null }, KICH_AO(d.cho)),
    DU); // prettier-ignore
  them("AC", "Áo choàng", CHOANG_TP11,
    (m) => quay({ choang: m, choangMau: CHOANG_TP11_MAU[m], kiem: null, ...nen }, KICH_AO()),
    DU); // prettier-ignore
  return o;
}
export const writeTrangPhuc11TuLam = (dir) => ghiThe(dir, theTrangPhuc11(), TP11_NGAY);

/** Tờ xem: y phục, mũ + áo choàng (x4: thẳng, ngang, xuống, sau). */
export function writeTrangPhuc11Anh(dir) {
  const the = theTrangPhuc11();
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
  ghi("YP-y-phuc-11.png", ["YP"], [0, 5, 12, 16], 4);
  ghi("MU-mu-ao-choang-11.png", ["MU", "AC"], [0, 5, 12, 16], 4);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeTrangPhuc11TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeTrangPhuc11Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
