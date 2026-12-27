// Thẻ YP-143..146, MU-100..102, AC-65..66 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2831), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-trang-phuc-32.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --trang-phuc-32` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { KICH_AO, mau, quay } from "./the-do.mjs";
import {
  CHOANG_TP32,
  CHOANG_TP32_MAU,
  MU_TP32,
  MU_TP32_MAU,
  OUTFITS_TP32,
  OUTFITS_TP32_MAU,
} from "./trang-phuc-32.mjs";

export const TP32_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  YP: {
    143: "củ cải trắng thuôn nhọn, chùm lá xanh",
    144: "tôm hùm đỏ giơ hai càng, mình chia đốt",
    145: "mèo trắng chiêu tài giơ chân vẫy, cổ đeo chuông",
    146: "trống trận đóng đinh vàng, hai dùi gác chéo",
  },
  MU: {
    100: "mũ lưỡi trai chia múi, huy hiệu vàng",
    101: "chuông đồng úp đầu, đai ngang, quai và núm gõ đỏ, miệng loe",
    102: "quả táo đỏ úp đầu, cuống nâu, lá xanh",
  },
  AC: {
    65: "đầu gấu nâu nhìn thẳng, mõm trắng",
    66: "chong chóng giấy bốn cánh hai màu",
  },
};

export function theTrangPhuc32() {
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
  them("YP", "Y phục", OUTFITS_TP32,
    (m, d) => quay({ outfit: m, kiem: null, ...mau(OUTFITS_TP32_MAU[m]) }, d.cho === "nam" ? KICH_AO().map(([, ...k]) => ["nam", ...k]) : KICH_AO(d.cho)),
    `${DU}; nhuộm được hai màu`); // prettier-ignore
  them("MU", "Mũ", MU_TP32,
    (m, d) => quay({ mu: m, muMau: MU_TP32_MAU[m], toc: d.cho === "nu" ? 3 : 1, kiem: null }, KICH_AO(d.cho)),
    DU); // prettier-ignore
  them("AC", "Áo choàng", CHOANG_TP32,
    (m) => quay({ choang: m, choangMau: CHOANG_TP32_MAU[m], kiem: null, ...nen }, KICH_AO()),
    DU); // prettier-ignore
  return o;
}
export const writeTrangPhuc32TuLam = (dir) => ghiThe(dir, theTrangPhuc32(), TP32_NGAY);

/** Tờ xem: y phục, mũ + áo choàng (x4: thẳng, ngang, xuống, sau). */
export function writeTrangPhuc32Anh(dir) {
  const the = theTrangPhuc32();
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
  ghi("YP-y-phuc-32.png", ["YP"], [0, 5, 12, 16], 4);
  ghi("MU-mu-ao-choang-32.png", ["MU", "AC"], [0, 5, 12, 16], 4);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeTrangPhuc32TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeTrangPhuc32Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
