// Thẻ YP-51..54, MU-31..33, AC-19..20 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2831), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-trang-phuc-9.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --trang-phuc-9` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { KICH_AO, mau, quay } from "./the-do.mjs";
import {
  CHOANG_TP9,
  CHOANG_TP9_MAU,
  MU_TP9,
  MU_TP9_MAU,
  OUTFITS_TP9,
  OUTFITS_TP9_MAU,
} from "./trang-phuc-9.mjs";

export const TP9_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  YP: {
    51: "đồng tiền vàng lỗ vuông xâu chỉ đỏ, xếp so le kín thân và vạt",
    52: "nền đêm lam, đèn lồng đỏ thắp sáng treo so le quanh vạt",
    53: "hạc trắng sải cánh trên vạt trước và sau, mây ở gấu và cửa tay",
    54: "tơ nhện bạc giăng từ đai xuống gấu, nhện đỏ bám giữa vạt",
  },
  MU: {
    31: "nón phẳng rộng vành, viền sẫm, quai lụa và chùm tua vàng rủ hai bên",
    32: "thuyền giấy trắng gấp nếp úp trên đầu, vạch xanh dọc mép",
    33: "tổ rơm trên đầu, chim non vàng há mỏ",
  },
  AC: {
    19: "trăng đỏ lớn, bóng sói tru trên mỏm đá, rừng thông đen ở gấu",
    20: "ba màn cực quang lượn trên trời đêm, sao rải",
  },
};

export function theTrangPhuc9() {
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
  them("YP", "Y phục", OUTFITS_TP9,
    (m, d) => quay({ outfit: m, kiem: null, ...mau(OUTFITS_TP9_MAU[m]) }, d.cho === "nam" ? KICH_AO().map(([, ...k]) => ["nam", ...k]) : KICH_AO(d.cho)),
    `${DU}; nhuộm được hai màu`); // prettier-ignore
  them("MU", "Mũ", MU_TP9,
    (m, d) => quay({ mu: m, muMau: MU_TP9_MAU[m], toc: d.cho === "nu" ? 3 : 1, kiem: null }, KICH_AO(d.cho)),
    DU); // prettier-ignore
  them("AC", "Áo choàng", CHOANG_TP9,
    (m) => quay({ choang: m, choangMau: CHOANG_TP9_MAU[m], kiem: null, ...nen }, KICH_AO()),
    DU); // prettier-ignore
  return o;
}
export const writeTrangPhuc9TuLam = (dir) => ghiThe(dir, theTrangPhuc9(), TP9_NGAY);

/** Tờ xem: y phục, mũ + áo choàng (x4: thẳng, ngang, xuống, sau). */
export function writeTrangPhuc9Anh(dir) {
  const the = theTrangPhuc9();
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
  ghi("YP-y-phuc-9.png", ["YP"], [0, 5, 12, 16], 4);
  ghi("MU-mu-ao-choang-9.png", ["MU", "AC"], [0, 5, 12, 16], 4);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeTrangPhuc9TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeTrangPhuc9Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
