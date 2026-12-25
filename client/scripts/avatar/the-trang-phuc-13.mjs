// Thẻ YP-67..70, MU-43..45, AC-27..28 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2831), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-trang-phuc-13.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --trang-phuc-13` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { KICH_AO, mau, quay } from "./the-do.mjs";
import {
  CHOANG_TP13,
  CHOANG_TP13_MAU,
  MU_TP13,
  MU_TP13_MAU,
  OUTFITS_TP13,
  OUTFITS_TP13_MAU,
} from "./trang-phuc-13.mjs";

export const TP13_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  YP: {
    67: "lò luyện đan ba chân, đai vàng, lửa cháy dưới đáy, khói trắng cuộn lên",
    68: "nhành liễu rủ từ thắt lưng, én đen dang cánh chao dưới tán",
    69: "sứa hồng phát sáng trôi giữa nước sâu, tua trắng uốn lượn, bọt khí",
    70: "sóc cam đuôi xù ngồi trên cành, ôm hạt dẻ",
  },
  MU: {
    43: "rùa con úp trên đầu: mai nâu có vân ô, đầu xanh thò ra trước, chân và đuôi con",
    44: "quả dâu đỏ chấm hạt vàng, đài lá xanh ở chóp",
    45: "đầu chim cánh cụt: mặt trắng, mỏ vàng, chỏm lông con, khăn len đỏ",
  },
  AC: {
    27: "ngọn núi lửa ở nửa dưới lưng, khói bốc từ miệng núi, vệt nham gãy khúc chảy xuống sườn",
    28: "thiên nga trắng bơi trên mặt hồ gợn sóng",
  },
};

export function theTrangPhuc13() {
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
  them("YP", "Y phục", OUTFITS_TP13,
    (m, d) => quay({ outfit: m, kiem: null, ...mau(OUTFITS_TP13_MAU[m]) }, d.cho === "nam" ? KICH_AO().map(([, ...k]) => ["nam", ...k]) : KICH_AO(d.cho)),
    `${DU}; nhuộm được hai màu`); // prettier-ignore
  them("MU", "Mũ", MU_TP13,
    (m, d) => quay({ mu: m, muMau: MU_TP13_MAU[m], toc: d.cho === "nu" ? 3 : 1, kiem: null }, KICH_AO(d.cho)),
    DU); // prettier-ignore
  them("AC", "Áo choàng", CHOANG_TP13,
    (m) => quay({ choang: m, choangMau: CHOANG_TP13_MAU[m], kiem: null, ...nen }, KICH_AO()),
    DU); // prettier-ignore
  return o;
}
export const writeTrangPhuc13TuLam = (dir) => ghiThe(dir, theTrangPhuc13(), TP13_NGAY);

/** Tờ xem: y phục, mũ + áo choàng (x4: thẳng, ngang, xuống, sau). */
export function writeTrangPhuc13Anh(dir) {
  const the = theTrangPhuc13();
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
  ghi("YP-y-phuc-13.png", ["YP"], [0, 5, 12, 16], 4);
  ghi("MU-mu-ao-choang-13.png", ["MU", "AC"], [0, 5, 12, 16], 4);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeTrangPhuc13TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeTrangPhuc13Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
