// Thẻ YP-06..12 (y phục), HAI-04..09 (hài), AC-04 (áo choàng), VK-05..07 (ngoại hình vũ khí) ở trang duyệt, trên nhân vật lớp 40x52
// (QUYET_DINH_M3 mục 96.4, #2003 lát 2): mười món shop (`shop.mjs`) + bộ khởi đầu (`do-khoi-dau.mjs`).
// `node client/scripts/avatar/the-do.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --shop / --khoi-dau` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { composeFrame, LOOKS, rampOf } from "./compose.mjs";
import { HAI_KD, HAI_KD_MAU, OUTFITS_KD, OUTFITS_KD_MAU } from "./do-khoi-dau.mjs";
import { SIZES } from "./rig.mjs";
import { SHOP, SHOP_MAU } from "./shop.mjs";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";

export const DO_NGAY = "2026-12-25";
const NEN = 0x6f8f5a;
const S = SIZES.S;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const so = (m) => String(m).padStart(2, "0");
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };

/** Khung của một món: `kich` = các đoạn [giới, hướng, trạng thái, số khung]. Sau lưng dùng tóc ngắn (mã 12) cho khỏi che áo. */
export const quay = (look, kich, cat) =>
  kich.flatMap(([g, d, a, n]) =>
    Array.from({ length: n }, (_, f) => {
      const im = composeFrame(S, { ...LOOKS[g], ...(d === "up" ? { toc: 12 } : {}), ...look }, d, a, f); // prettier-ignore
      return cat ? catKhung(im, cat) : im;
    }),
  );
/** Phần chân cắt riêng để thấy hài: [x, y, rộng, cao] trong khung thân. */
export const O_CHAN = [6, 28, 28, 24];
function catKhung(im, [x0, y0, w, h]) {
  const o = new Surface(w, h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) if (im.alpha(x + x0, y + y0)) o.set(x, y, im.rgb(x + x0, y + y0));
  return o;
}
export const mau = (c) => ({ main: rampOf(c[0]), sub: rampOf(c[1]) });

export const KICH_AO = (cho) => {
  const [a, b] = cho === "nu" ? ["nu", "nu"] : ["nam", "nu"];
  return [
    [a, "down", "idle", 4],
    [a, "right", "walk", 6],
    [b, "down", "walk", 6],
    [b, "up", "walk", 6],
  ];
};
const TA = {
  YP: {
    6: "áo vải xanh tro, tay hẹp, túi nhỏ buộc ở đai",
    7: "áo tím than khoác vai, dải giữa điểm vàng, chuỗi hạt bên hông, lưng thêu vòng tròn khuyết",
    8: "áo trắng, vân kiên bốn múi, gấu tinh thể băng, bông tuyết sau lưng",
    9: "áo ngắn ngang đùi, quần dài, cổ tay và ống chân quấn băng trắng",
    10: "áo khoác mở thẳng trước ngực lộ áo trong trắng, tay rất rộng",
    11: "váy cạp cao xếp ly, thân trên khác màu, dải lụa vắt khuỷu tay",
    12: "nửa sáng nửa tối chia giữa thân, gấu đổi màu chéo, huy hiệu âm dương trước và sau",
  },
  HAI: {
    4: "da nâu trầm, cổ gập sáng, tất trắng dưới gấu áo",
    5: "xanh than, vân mây ở mu, mũi hơi vểnh",
    6: "xanh xám, cổ lông trắng",
    7: "thân vải, đế trắng ngà",
    8: "sợi cỏ bện, quai chéo trên tất trắng",
    9: "ống cao, hai đai khoá ngang",
  },
  AC: { 4: "trắng, viền xanh băng, cổ lông" },
  VK: {
    5: "lưỡi thon nổi vân mây, chuôi cánh",
    6: "lưỡi là ngọn lửa bầu gốc nhọn đầu, lõi vàng, tia lửa hai bên",
    7: "tinh thể băng phình gần mũi, sống trắng",
  },
};
/** Mọi thẻ của lô. */
export function theDo() {
  const o = [];
  const them = (nhom, loai, m, d, khung, kieu) =>
    o.push({
      ma: `${nhom}-${so(m)}`,
      doi_tuong: `${loai}: ${d.ten} (${CHO[d.cho ?? "chung"]})`,
      khung,
      chu_thich: `${TA[nhom][m]}. ${kieu}`,
    });
  const moi = (a, b) => [...Object.entries(a), ...Object.entries(b)];
  const mauAo = { ...SHOP_MAU.outfit, ...OUTFITS_KD_MAU };
  for (const [m, d] of moi(SHOP.outfit, OUTFITS_KD))
    them("YP", "Y phục", m, d, quay({ outfit: m, kiem: null, ...mau(mauAo[m]) }, KICH_AO(d.cho)),
      "Khung 40x52: đứng 4, đi phải 6, đi xuống 6, đi lên 6; nhuộm được hai màu"); // prettier-ignore
  const mauHai = { ...SHOP_MAU.boots, ...HAI_KD_MAU };
  for (const [m, d] of moi(SHOP.boots, HAI_KD))
    them("HAI", "Hài", m, d,
      quay({ outfit: "vai_tho", hai: m, haiMau: mauHai[m], kiem: null },
        [["nam", "down", "walk", 6], ["nam", "right", "walk", 6], ["nu", "right", "run", 6]], O_CHAN),
      "Cắt phần chân 28x24: đi xuống 6, đi phải 6, chạy phải 6 (nữ), mặc áo vải ngắn"); // prettier-ignore
  for (const [m, d] of Object.entries(SHOP.cloak))
    them("AC", "Áo choàng", m, d,
      quay({ choang: m, choangMau: SHOP_MAU.cloak[m], kiem: null, ...mau([0x4a5a80, 0x2a3350]) }, KICH_AO()),
      "Khung 40x52: đứng 4, đi phải 6, đi xuống 6, đi lên 6"); // prettier-ignore
  for (const [m, d] of Object.entries(SHOP.weaponSkin))
    them("VK", "Ngoại hình vũ khí", m, d,
      quay({ kiem: m, kiemMau: SHOP_MAU.weaponSkin[m] },
        [["nam", "down", "idle", 4], ["nam", "right", "slash", 5], ["nu", "right", "cast_sweep", 4], ["nu", "down", "cast_raise", 4]]),
      "Khung 40x52: đứng 4, chém phải 5, quét ngang 4, giơ tay niệm 4"); // prettier-ignore
  return o;
}
export const writeDoTuLam = (dir) => ghiThe(dir, theDo(), DO_NGAY);

/** Tờ xem: y phục + áo choàng (x4: thẳng, ngang, sau, trái), hài (x6), vũ khí (x4). */
export function writeDoAnh(dir) {
  const the = theDo();
  const loc = (...n) => the.filter((t) => n.some((k) => t.ma.startsWith(`${k}-`)));
  const to = (ds, cot, lay, hang, x) => {
    const [w, h] = [ds[0].khung[0].w, ds[0].khung[0].h];
    const s = new Surface(cot * lay.length * w, hang * h).fill(NEN);
    ds.forEach((t, i) =>
      lay.forEach((k, j) =>
        s.blit(t.khung[k], ((i % cot) * lay.length + j) * w, Math.floor(i / cot) * h),
      ),
    );
    return s.scale(x).toPNG();
  };
  fs.mkdirSync(dir, { recursive: true });
  const ghi = (ten, ...a) => fs.writeFileSync(path.join(dir, ten), to(...a));
  ghi("YP-y-phuc.png", loc("YP", "AC"), 2, [0, 6, 12, 18], 4, 4);
  ghi("HAI-hai.png", loc("HAI"), 2, [0, 2, 7, 13], 3, 6);
  ghi("VK-vu-khi.png", loc("VK"), 1, [0, 5, 7, 10, 15], 3, 4);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeDoTuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeDoAnh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
