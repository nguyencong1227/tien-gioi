// Thẻ YP-25..30, MU-13..16, AC-09..10, HAI-14..15 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2831), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-trang-phuc-4.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --trang-phuc-4` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { KICH_AO, mau, O_CHAN, quay } from "./the-do.mjs";
import {
  CHOANG_TP4,
  CHOANG_TP4_MAU,
  HAI_TP4,
  HAI_TP4_MAU,
  MU_TP4,
  MU_TP4_MAU,
  OUTFITS_TP4,
  OUTFITS_TP4_MAU,
} from "./trang-phuc-4.mjs";

export const TP4_NGAY = "2026-12-25";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  YP: {
    25: "giáp vảy ngực, hộ tâm kính vàng, váy giáp phiến đỏ hai tầng, bao tay sắt",
    26: "áo thầy thuốc: tạp dề trắng thêu cành lá, hồ lô vàng bên hông, sau lưng thắt nơ",
    27: "váy xếp ly ngang ngực hai màu, dải thắt buông, mẫu đơn đỏ ở gấu",
    28: "nền tím sẫm, tia sét vàng gãy khúc, mây cuộn ở gấu, ấn sét sau lưng",
    29: "váy ba tầng mép lượn ba màu, hạt vàng dọc mép, nơ lớn sau lưng",
    30: "nửa vạt là bàn cờ vây kẻ lưới, quân đen trắng đặt đúng giao điểm",
  },
  MU: {
    13: "khăn vuông trùm búi tóc, ngọc trước trán, hai dải buông sau gáy",
    14: "mũ lông vành trắng, hai vạt che tai, đuôi chồn sau gáy",
    15: "cặp sừng bạc cong lớn trên vành bạc, chuông nhỏ rủ trước trán",
    16: "mặt nạ cáo trắng cài lệch một bên đầu, dây đỏ; giữ nguyên kiểu tóc",
  },
  AC: {
    9: "lông công xếp lớp, mỗi chót lông một mắt vàng lam",
    10: "thái cực lớn giữa lưng, vạch quẻ dọc gấu",
  },
  HAI: {
    14: "hài lụa mũi cong đính bông tua trắng",
    15: "ủng sẫm, lửa liếm từ đế lên",
  },
};

export function theTrangPhuc4() {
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
  them("YP", "Y phục", OUTFITS_TP4,
    (m, d) => quay({ outfit: m, kiem: null, ...mau(OUTFITS_TP4_MAU[m]) }, d.cho === "nam" ? KICH_AO().map(([, ...k]) => ["nam", ...k]) : KICH_AO(d.cho)),
    `${DU}; nhuộm được hai màu`); // prettier-ignore
  them("MU", "Mũ", MU_TP4,
    (m, d) => quay({ mu: m, muMau: MU_TP4_MAU[m], toc: d.cho === "nu" ? 3 : 1, kiem: null }, KICH_AO(d.cho)),
    DU); // prettier-ignore
  them("AC", "Áo choàng", CHOANG_TP4,
    (m) => quay({ choang: m, choangMau: CHOANG_TP4_MAU[m], kiem: null, ...nen }, KICH_AO()),
    DU); // prettier-ignore
  them("HAI", "Hài", HAI_TP4,
    (m, d) => {
      const g = d.cho === "nu" ? "nu" : "nam";
      return quay({ outfit: "vai_tho", hai: m, haiMau: HAI_TP4_MAU[m], kiem: null },
        [[g, "down", "walk", 6], [g, "right", "walk", 6], ["nu", "right", "run", 6]], O_CHAN);
    },
    "Cắt phần chân 28x24: đi xuống 6, đi phải 6, chạy phải 6, mặc áo vải ngắn"); // prettier-ignore
  return o;
}
export const writeTrangPhuc4TuLam = (dir) => ghiThe(dir, theTrangPhuc4(), TP4_NGAY);

/** Tờ xem: y phục, mũ + áo choàng (x4: thẳng, ngang, xuống, sau), hài (x6). */
export function writeTrangPhuc4Anh(dir) {
  const the = theTrangPhuc4();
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
  ghi("YP-y-phuc-4.png", ["YP"], [0, 5, 12, 16], 4);
  ghi("MU-mu-ao-choang-4.png", ["MU", "AC"], [0, 5, 12, 16], 4);
  ghi("HAI-hai-4.png", ["HAI"], [0, 2, 7, 13], 6);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeTrangPhuc4TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeTrangPhuc4Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
