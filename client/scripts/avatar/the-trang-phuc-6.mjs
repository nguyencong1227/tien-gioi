// Thẻ YP-37..42, MU-21..24, AC-13..14, HAI-18..19 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2831), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-trang-phuc-6.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --trang-phuc-6` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { KICH_AO, mau, O_CHAN, quay } from "./the-do.mjs";
import {
  CHOANG_TP6,
  CHOANG_TP6_MAU,
  HAI_TP6,
  HAI_TP6_MAU,
  MU_TP6,
  MU_TP6_MAU,
  OUTFITS_TP6,
  OUTFITS_TP6_MAU,
} from "./trang-phuc-6.mjs";

export const TP6_NGAY = "2026-12-25";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  YP: {
    37: "ván gỗ ghép đóng đinh, bánh răng vàng giữa ngực và trên vai, tấm gỗ treo quanh hông",
    38: "men trắng vẽ lam: hoa dây lớn giữa vạt và sau lưng, hàng cánh sen lam quanh gấu",
    39: "áo đen bó, khăn quàng đỏ có đuôi, đai chéo cài dao nhỏ, tay quấn băng",
    40: "cánh bướm khổng lồ xoè trên vạt, bướm nhỏ ở ngực và lưng",
    41: "nửa ngày nửa đêm: bên sáng mặt trời vàng, bên tối trăng khuyết và sao",
    42: "áo trăm mảnh vá, chỉ khâu lộ, thắt dây thừng, đeo bầu rượu",
  },
  MU: {
    21: "mũ quan hai tầng, cặp cánh chuồn chìa ngang, ngọc giữa trán",
    22: "tán nấm đỏ chấm trắng, mép dưới có hàng phiến kem",
    23: "vầng hào quang vàng sau đầu, tia nhọn, hở ở đỉnh, xích ngọc trên trán; giữ nguyên kiểu tóc",
    24: "đôi tai thỏ: một tai dựng, một tai gập, băng đô có nơ; giữ nguyên kiểu tóc",
  },
  AC: {
    13: "lá xanh lớn xếp lớp như mái ngói, gân sáng, gấu là mũi lá",
    14: "tấm da hổ: vằn hai bên, sống lưng sẫm, chân và đuôi rủ ở gấu, cổ lông trắng",
  },
  HAI: {
    18: "hài sẫm, đế viền đồng lửa, đốm lửa bay sau gót",
    19: "dép cỏ đế rơm, chân quấn vải tới trên cổ chân, dây cỏ buộc từng vòng",
  },
};

export function theTrangPhuc6() {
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
  them("YP", "Y phục", OUTFITS_TP6,
    (m, d) => quay({ outfit: m, kiem: null, ...mau(OUTFITS_TP6_MAU[m]) }, d.cho === "nam" ? KICH_AO().map(([, ...k]) => ["nam", ...k]) : KICH_AO(d.cho)),
    `${DU}; nhuộm được hai màu`); // prettier-ignore
  them("MU", "Mũ", MU_TP6,
    (m, d) => quay({ mu: m, muMau: MU_TP6_MAU[m], toc: d.cho === "nu" ? 3 : 1, kiem: null }, KICH_AO(d.cho)),
    DU); // prettier-ignore
  them("AC", "Áo choàng", CHOANG_TP6,
    (m) => quay({ choang: m, choangMau: CHOANG_TP6_MAU[m], kiem: null, ...nen }, KICH_AO()),
    DU); // prettier-ignore
  them("HAI", "Hài", HAI_TP6,
    (m, d) => {
      const g = d.cho === "nu" ? "nu" : "nam";
      return quay({ outfit: "vai_tho", hai: m, haiMau: HAI_TP6_MAU[m], kiem: null },
        [[g, "down", "walk", 6], [g, "right", "walk", 6], ["nu", "right", "run", 6]], O_CHAN);
    },
    "Cắt phần chân 28x24: đi xuống 6, đi phải 6, chạy phải 6, mặc áo vải ngắn"); // prettier-ignore
  return o;
}
export const writeTrangPhuc6TuLam = (dir) => ghiThe(dir, theTrangPhuc6(), TP6_NGAY);

/** Tờ xem: y phục, mũ + áo choàng (x4: thẳng, ngang, xuống, sau), hài (x6). */
export function writeTrangPhuc6Anh(dir) {
  const the = theTrangPhuc6();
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
  ghi("YP-y-phuc-6.png", ["YP"], [0, 5, 12, 16], 4);
  ghi("MU-mu-ao-choang-6.png", ["MU", "AC"], [0, 5, 12, 16], 4);
  ghi("HAI-hai-6.png", ["HAI"], [0, 2, 7, 13], 6);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeTrangPhuc6TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeTrangPhuc6Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
