// Thẻ YP-55..58, MU-34..36, AC-21..22 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2831), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-trang-phuc-10.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --trang-phuc-10` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { KICH_AO, mau, quay } from "./the-do.mjs";
import {
  CHOANG_TP10,
  CHOANG_TP10_MAU,
  MU_TP10,
  MU_TP10_MAU,
  OUTFITS_TP10,
  OUTFITS_TP10_MAU,
} from "./trang-phuc-10.mjs";

export const TP10_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  YP: {
    55: "ô lục giác mật vàng viền sáp nâu, mật cam chảy từ thắt lưng xuống",
    56: "ba bông hướng dương lớn trên vạt, cuống và lá xanh",
    57: "giáp đồng cổ, mặt thú trừng mắt có hàng nanh trên vạt, tay đai gờ vàng",
    58: "rừng đêm, cỏ lau ở gấu, đom đóm sáng bay lên",
  },
  MU: {
    34: "đầu lân múa hội: mắt lồi mày vàng, mũi cam, miệng rộng, râu trắng, sừng vàng, tai cụp",
    35: "vỏ ốc xoắn úp trên đầu, đỉnh nghiêng, chuỗi ngọc trai quanh miệng ốc",
    36: "lồng đèn đỏ nan vàng úp đầu, móc treo, hai chùm tua bên tai",
  },
  AC: {
    21: "ba phi kiếm trắng xoè quạt chúc mũi xuống gấu, chắn vàng, nền đêm, gấu lam",
    22: "mảnh kính màu ghép so le, nẹp chì sẫm giữa các mảnh",
  },
};

export function theTrangPhuc10() {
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
  them("YP", "Y phục", OUTFITS_TP10,
    (m, d) => quay({ outfit: m, kiem: null, ...mau(OUTFITS_TP10_MAU[m]) }, d.cho === "nam" ? KICH_AO().map(([, ...k]) => ["nam", ...k]) : KICH_AO(d.cho)),
    `${DU}; nhuộm được hai màu`); // prettier-ignore
  them("MU", "Mũ", MU_TP10,
    (m, d) => quay({ mu: m, muMau: MU_TP10_MAU[m], toc: d.cho === "nu" ? 3 : 1, kiem: null }, KICH_AO(d.cho)),
    DU); // prettier-ignore
  them("AC", "Áo choàng", CHOANG_TP10,
    (m) => quay({ choang: m, choangMau: CHOANG_TP10_MAU[m], kiem: null, ...nen }, KICH_AO()),
    DU); // prettier-ignore
  return o;
}
export const writeTrangPhuc10TuLam = (dir) => ghiThe(dir, theTrangPhuc10(), TP10_NGAY);

/** Tờ xem: y phục, mũ + áo choàng (x4: thẳng, ngang, xuống, sau). */
export function writeTrangPhuc10Anh(dir) {
  const the = theTrangPhuc10();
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
  ghi("YP-y-phuc-10.png", ["YP"], [0, 5, 12, 16], 4);
  ghi("MU-mu-ao-choang-10.png", ["MU", "AC"], [0, 5, 12, 16], 4);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeTrangPhuc10TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeTrangPhuc10Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
