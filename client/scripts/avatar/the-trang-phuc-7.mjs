// Thẻ YP-43..46, MU-25..27, AC-15..16 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2831), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-trang-phuc-7.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --trang-phuc-7` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { KICH_AO, mau, quay } from "./the-do.mjs";
import {
  CHOANG_TP7,
  CHOANG_TP7_MAU,
  MU_TP7,
  MU_TP7_MAU,
  OUTFITS_TP7,
  OUTFITS_TP7_MAU,
} from "./trang-phuc-7.mjs";

export const TP7_NGAY = "2026-12-25";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  YP: {
    43: "giáp đá đen nứt vỡ, dung nham rực trong khe, gấu nung đỏ",
    44: "chùm tử đằng tím rủ từ thắt lưng xuống vạt, chùm nhỏ trên vai",
    45: "lông quạ đen xếp lớp, mép lông ánh xanh, gấu chót lông bạc, ngọc cài cổ",
    46: "phiến ngọc vuông khâu chỉ vàng, nút vàng ở góc phiến",
  },
  MU: {
    25: "chùm tinh thể băng mọc quanh đầu, cao nhất ở giữa, ngọc giữa trán",
    26: "mũ gấu trúc tròn: tai đen, quầng mắt đen, mũi nhỏ",
    27: "bảo tháp hai tầng mái cong, chóp và đầu mái vàng, cửa tháp sáng đèn",
  },
  AC: {
    15: "trời đêm chàm sẫm, trăng khuyết vàng, sao sáng bốn tia, gấu tím",
    16: "mặt nước xanh, cá chép lớn đầu trắng thân cam uốn mình, đuôi xoè, gấu bọt sóng",
  },
};

export function theTrangPhuc7() {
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
  them("YP", "Y phục", OUTFITS_TP7,
    (m, d) => quay({ outfit: m, kiem: null, ...mau(OUTFITS_TP7_MAU[m]) }, d.cho === "nam" ? KICH_AO().map(([, ...k]) => ["nam", ...k]) : KICH_AO(d.cho)),
    `${DU}; nhuộm được hai màu`); // prettier-ignore
  them("MU", "Mũ", MU_TP7,
    (m, d) => quay({ mu: m, muMau: MU_TP7_MAU[m], toc: d.cho === "nu" ? 3 : 1, kiem: null }, KICH_AO(d.cho)),
    DU); // prettier-ignore
  them("AC", "Áo choàng", CHOANG_TP7,
    (m) => quay({ choang: m, choangMau: CHOANG_TP7_MAU[m], kiem: null, ...nen }, KICH_AO()),
    DU); // prettier-ignore
  return o;
}
export const writeTrangPhuc7TuLam = (dir) => ghiThe(dir, theTrangPhuc7(), TP7_NGAY);

/** Tờ xem: y phục, mũ + áo choàng (x4: thẳng, ngang, xuống, sau). */
export function writeTrangPhuc7Anh(dir) {
  const the = theTrangPhuc7();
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
  ghi("YP-y-phuc-7.png", ["YP"], [0, 5, 12, 16], 4);
  ghi("MU-mu-ao-choang-7.png", ["MU", "AC"], [0, 5, 12, 16], 4);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeTrangPhuc7TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeTrangPhuc7Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
