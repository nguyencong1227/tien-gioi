// Khung thẻ duyệt của HAI-04..19 (QUYET_DINH_M3 mục 115 điểm 3, #2986): cùng cách xem với mẫu HM-01, HM-02 đã duyệt (gấu áo của mẫu, động tác tám khung),
// đủ năm hướng vẽ kể cả hai góc chéo, cắt phần chân để thấy hài.
import { composeFrame, LOOKS, OUTFITS } from "./compose.mjs";
import { aoMau, tuTheMau } from "./hai-mau.mjs";
import { SIZES } from "./rig.mjs";
import { Surface } from "./surface.mjs";

export const HAI_NGAY = "2026-12-27";
/** Phần chân cắt riêng: [x, y, rộng, cao] trong khung thân 40x52. */
export const O_CHAN = [6, 28, 28, 24];
/** [tên đoạn, áo, hướng, động tác, số khung]; đoạn áo dài luôn mặc trên người nữ. Tổng 62 khung (trang duyệt nhận tối đa 64). */
const KICH = [
  ["Đi xuống", "vai_tho", "down", "walk", 8],
  ["Đi ngang", "vai_tho", "right", "walk", 8],
  ["Đi lên", "vai_tho", "up", "walk", 8],
  ["Chéo xuống", "vai_tho", "down_right", "walk", 8],
  ["Chéo lên", "vai_tho", "up_right", "walk", 8],
  ["Đi xuống, áo dài", "dao_bao", "down", "walk", 8],
  ["Chéo xuống, áo dài", "dao_bao", "down_right", "walk", 8],
  ["Chạy ngang, áo dài", "dao_bao", "right", "run", 6],
];
export const DONG_TAC_HAI = KICH.map(([ten, , , , khung]) => ({ ten, khung, ms: 65, lap: true }));
/** Trường riêng của thẻ hài. */
export const DAT_HAI = { dong_tac: DONG_TAC_HAI, ngay: HAI_NGAY };
export const KIEU_HAI =
  "Hai bàn chân cạnh nhau dưới gấu áo, đủ góc chéo; cắt phần chân 28x24, áo ngắn rồi áo dài";

function cat(im) {
  const [x0, y0, w, h] = O_CHAN;
  const o = new Surface(w, h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) if (im.alpha(x + x0, y + y0)) o.set(x, y, im.rgb(x + x0, y + y0));
  return o;
}
/** Mọi khung thẻ của hài mã `m`; `cho` = giới của món. */
export const khungHai = (m, mau, cho) =>
  KICH.flatMap(([, ao, d, a, n]) => {
    const g = cho === "nu" || ao === "dao_bao" ? "nu" : "nam";
    // tóc ngắn khi nhìn từ sau cho khỏi che chân
    const look = { ...LOOKS[g], ...(d.startsWith("up") ? { toc: 12 } : {}), ao: aoMau(OUTFITS[ao]), kiem: null, hai: m, haiMau: mau }; // prettier-ignore
    return Array.from({ length: n }, (_, f) =>
      cat(composeFrame(SIZES.S, look, d, a, f, tuTheMau(a, f, d))),
    );
  });
/** Khung tiêu biểu cho tờ xem: xuống, ngang, chéo xuống, chéo lên. */
export const XEM_HAI = [2, 10, 26, 34];
