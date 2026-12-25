// Thẻ YP-71..74, MU-46..48, AC-29..30 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2831), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-trang-phuc-14.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --trang-phuc-14` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { KICH_AO, mau, quay } from "./the-do.mjs";
import {
  CHOANG_TP14,
  CHOANG_TP14_MAU,
  MU_TP14,
  MU_TP14_MAU,
  OUTFITS_TP14,
  OUTFITS_TP14_MAU,
} from "./trang-phuc-14.mjs";

export const TP14_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  YP: {
    71: "lầu các ba tầng mái cong trên nền trời đêm, cửa sổ sáng đèn vàng, sao rải rác",
    72: "trăng rằm vàng lớn, thỏ ngọc trắng ngồi giữa trăng, mây vắt ngang chân",
    73: "cua đỏ giơ hai càng trên bãi cát, sóng trắng phía sau",
    74: "đầu voi trắng nhìn thẳng: tai lớn, khăn trán thêu, ngà vàng, vòi buông",
  },
  MU: {
    46: "ong mật: thân vàng sọc sẫm, hai râu, đôi cánh trắng",
    47: "bánh kem dâu: cốt bánh hai tầng, kem trắng chảy viền, quả dâu trên đỉnh",
    48: "cú mèo: hai chỏm tai, mắt tròn to viền trắng, mỏ vàng",
  },
  AC: {
    29: "mặt quỷ đỏ có sừng và nanh trắng phủ giữa lưng",
    30: "quạt giấy lớn xoè giữa lưng, nan vàng, viền hoa",
  },
};

export function theTrangPhuc14() {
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
  them("YP", "Y phục", OUTFITS_TP14,
    (m, d) => quay({ outfit: m, kiem: null, ...mau(OUTFITS_TP14_MAU[m]) }, d.cho === "nam" ? KICH_AO().map(([, ...k]) => ["nam", ...k]) : KICH_AO(d.cho)),
    `${DU}; nhuộm được hai màu`); // prettier-ignore
  them("MU", "Mũ", MU_TP14,
    (m, d) => quay({ mu: m, muMau: MU_TP14_MAU[m], toc: d.cho === "nu" ? 3 : 1, kiem: null }, KICH_AO(d.cho)),
    DU); // prettier-ignore
  them("AC", "Áo choàng", CHOANG_TP14,
    (m) => quay({ choang: m, choangMau: CHOANG_TP14_MAU[m], kiem: null, ...nen }, KICH_AO()),
    DU); // prettier-ignore
  return o;
}
export const writeTrangPhuc14TuLam = (dir) => ghiThe(dir, theTrangPhuc14(), TP14_NGAY);

/** Tờ xem: y phục, mũ + áo choàng (x4: thẳng, ngang, xuống, sau). */
export function writeTrangPhuc14Anh(dir) {
  const the = theTrangPhuc14();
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
  ghi("YP-y-phuc-14.png", ["YP"], [0, 5, 12, 16], 4);
  ghi("MU-mu-ao-choang-14.png", ["MU", "AC"], [0, 5, 12, 16], 4);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeTrangPhuc14TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeTrangPhuc14Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
