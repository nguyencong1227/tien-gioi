// Thẻ YP-95..98, MU-64..66, AC-41..42 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2831), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-trang-phuc-20.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --trang-phuc-20` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { KICH_AO, mau, quay } from "./the-do.mjs";
import {
  CHOANG_TP20,
  CHOANG_TP20_MAU,
  MU_TP20,
  MU_TP20_MAU,
  OUTFITS_TP20,
  OUTFITS_TP20_MAU,
} from "./trang-phuc-20.mjs";

export const TP20_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  YP: {
    95: "cú mèo mắt vàng tròn xoe, bụng sáng, đậu trên cành",
    96: "quả dâu tây đỏ mọng hạt vàng, cuống lá sẫm",
    97: "khinh khí cầu sọc hai màu treo giỏ, bay giữa mây",
    98: "ấm trà vòi cong bốc khói, thân có vệt sáng",
  },
  MU: {
    64: "miếng cơm nắm phủ lát cá hồi vân trắng, thắt dải rong biển",
    65: "ốc quế úp ngược, chóp nhọn vân ô, kem chảy quanh vành",
    66: "mũ cướp biển đen viền vàng, đầu lâu trắng giữa trán",
  },
  AC: {
    41: "đoá hồng lớn nhiều lớp cánh, cuống có hai lá",
    42: "la bàn vàng, kim hai màu chỉ bắc nam, chạm tám hướng",
  },
};

export function theTrangPhuc20() {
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
  them("YP", "Y phục", OUTFITS_TP20,
    (m, d) => quay({ outfit: m, kiem: null, ...mau(OUTFITS_TP20_MAU[m]) }, d.cho === "nam" ? KICH_AO().map(([, ...k]) => ["nam", ...k]) : KICH_AO(d.cho)),
    `${DU}; nhuộm được hai màu`); // prettier-ignore
  them("MU", "Mũ", MU_TP20,
    (m, d) => quay({ mu: m, muMau: MU_TP20_MAU[m], toc: d.cho === "nu" ? 3 : 1, kiem: null }, KICH_AO(d.cho)),
    DU); // prettier-ignore
  them("AC", "Áo choàng", CHOANG_TP20,
    (m) => quay({ choang: m, choangMau: CHOANG_TP20_MAU[m], kiem: null, ...nen }, KICH_AO()),
    DU); // prettier-ignore
  return o;
}
export const writeTrangPhuc20TuLam = (dir) => ghiThe(dir, theTrangPhuc20(), TP20_NGAY);

/** Tờ xem: y phục, mũ + áo choàng (x4: thẳng, ngang, xuống, sau). */
export function writeTrangPhuc20Anh(dir) {
  const the = theTrangPhuc20();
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
  ghi("YP-y-phuc-20.png", ["YP"], [0, 5, 12, 16], 4);
  ghi("MU-mu-ao-choang-20.png", ["MU", "AC"], [0, 5, 12, 16], 4);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeTrangPhuc20TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeTrangPhuc20Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
