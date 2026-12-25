// Thẻ YP-13..18, MU-05..08, AC-05..06, HAI-10..11 ở trang duyệt (QUYET_DINH_M3 mục 100.3, #2831), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-trang-phuc-2.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --trang-phuc-2` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { KICH_AO, mau, O_CHAN, quay } from "./the-do.mjs";
import {
  CHOANG_TP2,
  CHOANG_TP2_MAU,
  HAI_TP2,
  HAI_TP2_MAU,
  MU_TP2,
  MU_TP2_MAU,
  OUTFITS_TP2,
  OUTFITS_TP2_MAU,
} from "./trang-phuc-2.mjs";

export const TP2_NGAY = "2026-12-25";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  YP: {
    13: "áo ngắn trên quần dài, giáp vai một bên, đai da chéo ngực, bao tay khoá vàng",
    14: "rồng vàng bò trên vạt trước, rồng cuộn tròn sau lưng, gấu chỉ vàng",
    15: "hồng ngả dần sang tím ở gấu và tay, bướm trắng đậu trên vạt, nơ lụa sau lưng",
    16: "vạt ba tầng lông phượng chót vàng, sau lưng buông ba lông đuôi có mắt",
    17: "áo trắng vẽ thân trúc bằng mực, gấu và ống tay loang mực",
    18: "nền trời đêm, dải ngân hà vắt chéo vạt, sao rải; sau lưng trăng khuyết vàng",
  },
  MU: {
    5: "nón đan rộng vành, màn lụa rủ quanh, vén hở trước mặt",
    6: "mũ đỏ có phượng vàng xoè cánh, chuỗi ngọc rủ hai bên thái dương",
    7: "dải lụa trắng buộc trán có ngọc xanh, hai đuôi buông sau gáy",
    8: "mũ trùm kín đầu, viền đỏ quanh mặt, khuy vàng dưới cằm",
  },
  AC: {
    5: "lông hạc trắng xếp lớp, hàng lông cuối đen, cổ lông",
    6: "nền đen, lửa bốc từ gấu, tàn lửa bay trên lưng, cổ dựng",
  },
  HAI: {
    10: "lụa hồng trầm, một bông thêu ở mu, mũi cong",
    11: "ống bó xanh, đôi cánh nhỏ ép sát cổ chân",
  },
};

export function theTrangPhuc2() {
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
  them("YP", "Y phục", OUTFITS_TP2,
    (m, d) => quay({ outfit: m, kiem: null, ...mau(OUTFITS_TP2_MAU[m]) }, d.cho === "nam" ? KICH_AO().map(([, ...k]) => ["nam", ...k]) : KICH_AO(d.cho)),
    `${DU}; nhuộm được hai màu`); // prettier-ignore
  them("MU", "Mũ", MU_TP2,
    (m, d) => quay({ mu: m, muMau: MU_TP2_MAU[m], toc: d.cho === "nu" ? 3 : 1, kiem: null }, KICH_AO(d.cho)),
    DU); // prettier-ignore
  them("AC", "Áo choàng", CHOANG_TP2,
    (m) => quay({ choang: m, choangMau: CHOANG_TP2_MAU[m], kiem: null, ...nen }, KICH_AO()),
    DU); // prettier-ignore
  them("HAI", "Hài", HAI_TP2,
    (m, d) => {
      const g = d.cho === "nu" ? "nu" : "nam";
      return quay({ outfit: "vai_tho", hai: m, haiMau: HAI_TP2_MAU[m], kiem: null },
        [[g, "down", "walk", 6], [g, "right", "walk", 6], ["nu", "right", "run", 6]], O_CHAN);
    },
    "Cắt phần chân 28x24: đi xuống 6, đi phải 6, chạy phải 6, mặc áo vải ngắn"); // prettier-ignore
  return o;
}
export const writeTrangPhuc2TuLam = (dir) => ghiThe(dir, theTrangPhuc2(), TP2_NGAY);

/** Tờ xem: y phục, mũ + áo choàng (x4: thẳng, ngang, xuống, sau), hài (x6). */
export function writeTrangPhuc2Anh(dir) {
  const the = theTrangPhuc2();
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
  ghi("YP-y-phuc-2.png", ["YP"], [0, 5, 12, 16], 4);
  ghi("MU-mu-ao-choang-2.png", ["MU", "AC"], [0, 5, 12, 16], 4);
  ghi("HAI-hai-2.png", ["HAI"], [0, 2, 7, 13], 6);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeTrangPhuc2TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeTrangPhuc2Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
