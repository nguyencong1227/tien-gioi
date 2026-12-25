// Thẻ YP-31..36, MU-17..20, AC-11..12, HAI-16..17 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2831), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-trang-phuc-5.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --trang-phuc-5` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "./surface.mjs";
import { ghiThe, maVe } from "./the-dau.mjs";
import { KICH_AO, mau, O_CHAN, quay } from "./the-do.mjs";
import {
  CHOANG_TP5,
  CHOANG_TP5_MAU,
  HAI_TP5,
  HAI_TP5_MAU,
  MU_TP5,
  MU_TP5_MAU,
  OUTFITS_TP5,
  OUTFITS_TP5_MAU,
} from "./trang-phuc-5.mjs";

export const TP5_NGAY = "2026-12-25";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  YP: {
    31: "xương sườn trắng ôm ngực, sọ thú trên vai, vạt da xé dải, chót xương",
    32: "áo cưới đỏ: vân kiên viền vàng, hoa tròn uyên ương giữa vạt, gấu sóng vàng",
    33: "tinh thể băng mọc từ gấu, mỗi mũi hai mặt sáng tối, hoa tuyết sau lưng",
    34: "áo tơi rơm ba tầng, dây thừng thắt eo, xâu cá bên hông, quần xắn",
    35: "gấu nhuộm loang màu lá, lá phong lớn nhỏ bay chéo, một lá lớn sau lưng",
    36: "chàm sẫm, vòng cổ bạc, dải thêu hình thoi, tua bạc quanh gấu, địu thêu sau lưng",
  },
  MU: {
    17: "lá sen úp ngược, mép lượn, cuống cong, giọt sương",
    18: "đầu hổ tai tròn, vằn trán, răng nanh trên trán, vạt vằn che gáy",
    19: "năm cánh sen vàng dựng quanh trán, mỗi cánh một viên ngọc, dải lụa sau gáy",
    20: "cặp trâm quạt hai bên, chuỗi hạt rủ, giọt ngọc giữa trán; giữ nguyên kiểu tóc",
  },
  AC: {
    11: "cánh dơi: gân toả từ cổ, gấu khoét vòm giữa các gân",
    12: "lông đuôi phượng xếp chữ V, từ đỏ sẫm ở vai sang lửa vàng ở gấu",
  },
  HAI: {
    16: "đế toà sen, cánh trắng ôm quanh bàn chân",
    17: "ủng chân thú, cổ lông trắng, ba vuốt ngà ở mũi",
  },
};

export function theTrangPhuc5() {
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
  them("YP", "Y phục", OUTFITS_TP5,
    (m, d) => quay({ outfit: m, kiem: null, ...mau(OUTFITS_TP5_MAU[m]) }, d.cho === "nam" ? KICH_AO().map(([, ...k]) => ["nam", ...k]) : KICH_AO(d.cho)),
    `${DU}; nhuộm được hai màu`); // prettier-ignore
  them("MU", "Mũ", MU_TP5,
    (m, d) => quay({ mu: maVe(`MU-${m}`, m), muMau: MU_TP5_MAU[m], toc: d.cho === "nu" ? 3 : 1, kiem: null }, KICH_AO(d.cho)),
    DU); // prettier-ignore
  them("AC", "Áo choàng", CHOANG_TP5,
    (m) => quay({ choang: m, choangMau: CHOANG_TP5_MAU[m], kiem: null, ...nen }, KICH_AO()),
    DU); // prettier-ignore
  them("HAI", "Hài", HAI_TP5,
    (m, d) => {
      const g = d.cho === "nu" ? "nu" : "nam";
      return quay({ outfit: "vai_tho", hai: m, haiMau: HAI_TP5_MAU[m], kiem: null },
        [[g, "down", "walk", 6], [g, "right", "walk", 6], ["nu", "right", "run", 6]], O_CHAN);
    },
    "Cắt phần chân 28x24: đi xuống 6, đi phải 6, chạy phải 6, mặc áo vải ngắn"); // prettier-ignore
  return o;
}
export const writeTrangPhuc5TuLam = (dir) => ghiThe(dir, theTrangPhuc5(), TP5_NGAY);

/** Tờ xem: y phục, mũ + áo choàng (x4: thẳng, ngang, xuống, sau), hài (x6). */
export function writeTrangPhuc5Anh(dir) {
  const the = theTrangPhuc5();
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
  ghi("YP-y-phuc-5.png", ["YP"], [0, 5, 12, 16], 4);
  ghi("MU-mu-ao-choang-5.png", ["MU", "AC"], [0, 5, 12, 16], 4);
  ghi("HAI-hai-5.png", ["HAI"], [0, 2, 7, 13], 6);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeTrangPhuc5TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeTrangPhuc5Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
