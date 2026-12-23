// KHUÔN MẶT của nhân vật theo lớp (L3, #2001) + cột NHẮM MẮT (`facePose` 1, #2002): mặt 1 mở mắt là mẫu L0 (`faceTile`, giữ nguyên từng byte), mặt 2-6 dựng từ bảng `MAT`.
// Mã + tên theo ô `face` của `shared/src/cosmetics.ts`. Hướng `left` là gương của `right` nên vết sẹo của mặt 6 đổi bên khi quay trái, cũng như kiếm đổi tay.
import { faceTile, headTileSize, Layer, RAMP } from "./layers.mjs";

/** Cột của tờ mặt: 0 = mở mắt, 1 = nhắm mắt. */
export const COT_MAT = 2;

/**
 * `may`: hàng (so với mi trên) + sắc của lông mày ở ba điểm [trong, giữa, ngoài] (`null` = trống); `duoi`: đuôi mi ngoài lệch mấy hàng (`null` = không có);
 * `mo`: mắt mở mấy hàng (0 = lim dim); `ma_hong`: hai má ửng; `an`: ấn vàng giữa mày; `seo`: sẹo dọc qua một bên mắt; `moi`: các điểm miệng [cột từ giữa, hàng, sắc] của NỬA phải (nửa trái đối xứng).
 */
export const MAT = {
  1: { ten: "ngay ngắn", may: [null, [-2, 2], [-2, 2]], duoi: null, mo: 1, moi: [[0, 0, 1]] },
  2: {
    ten: "tinh anh",
    may: [
      [-2, 3],
      [-2, 3],
      [-3, 3],
    ],
    duoi: -1,
    mo: 1,
    moi: [[0, 0, 2]],
  },
  3: {
    ten: "phúc hậu",
    may: [null, [-3, 2], [-2, 2]],
    duoi: null,
    mo: 1,
    moi: [
      [0, 0, 1],
      [1, -1, 2],
    ],
    ma_hong: true,
  },
  4: {
    ten: "thanh tú",
    may: [null, [-3, 1], [-3, 1]],
    duoi: 0,
    mo: 1,
    moi: [[0, 0, 0]],
    mi_day: true,
  },
  5: {
    ten: "kim đan",
    may: [
      [-2, 2],
      [-2, 3],
      [-2, 3],
    ],
    duoi: null,
    mo: 0,
    moi: [[0, 0, 2]],
    an: true,
  },
  6: {
    ten: "từng trận",
    may: [
      [-1, 3],
      [-2, 3],
      [-2, 3],
    ],
    duoi: null,
    mo: 1,
    moi: [
      [0, 0, 2],
      [1, 0, 3],
    ],
    seo: true,
  },
};
/** Mọi mã mặt có hình. */
export const MA_MAT = Object.keys(MAT).map(Number);

/** Ô mặt của kiểu `ma`; `nham` = cột nhắm mắt. Hướng `up` không có mặt. */
export function matTile(S, dir, nham = 0, ma = 1) {
  if (ma === 1 && !nham) return faceTile(S, dir);
  const D = MAT[ma];
  const R = S.headR;
  const T = headTileSize(S);
  const L = new Layer(T.w, T.h);
  if (dir === "up") return L;
  const cao = R >= 7;
  const cham = (x, y, ramp, tone) => L.put(x, y, ramp, tone, 30, 0);
  const y0 = T.oy;
  const my = T.oy + Math.round(R * 0.62);
  /** Một mắt: `x` = cột TRONG (gần mũi), `s` = chiều ra ngoài. */
  const mat = (x, s) => {
    D.may.forEach((m, i) => m && cham(x + s * (i - 1), y0 + m[0], RAMP.HAIR, m[1]));
    if (nham) {
      // mi khép: vòng cung võng xuống, đuôi mi nhấc lên một hàng
      for (let i = 0; i < 2; i++) cham(x + s * i, y0 + 1, RAMP.HAIR, 3);
      cham(x + s * 2, y0, RAMP.HAIR, 3);
      return;
    }
    // mặt nhìn thẳng: hai mắt cùng liếc một phía như mặt 1; con ngươi ở cột phải
    for (let i = 0; i < 2; i++) {
      const cx = x + s * i;
      const phai = s > 0 ? i === 1 : i === 0;
      if (D.mo) {
        cham(cx, y0, RAMP.HAIR, 3);
        cham(cx, y0 + 1, phai ? RAMP.EYE : RAMP.WHITE, phai ? 1 : 0);
        if (cao) cham(cx, y0 + 2, RAMP.EYE, phai ? 2 : 1);
      } else {
        // lim dim: mi hạ một hàng, chỉ hé một vạch mắt
        cham(cx, y0, RAMP.HAIR, 2);
        cham(cx, y0 + 1, phai ? RAMP.EYE : RAMP.HAIR, phai ? 2 : 3);
        if (cao) cham(cx, y0 + 2, RAMP.EYE, 2);
      }
      if (D.mi_day && i === 1) cham(cx + s, y0 + 1, RAMP.HAIR, 2);
    }
    if (D.duoi !== null) cham(x + s * 2, y0 + D.duoi, RAMP.HAIR, 3);
  };
  /** Vết sẹo dọc cắt qua mày và mắt ở cột `x`: hở mày, vệt da sẫm trên mi và dưới mắt. */
  const seo = (x) => {
    for (const v of [-2, -1, cao ? 3 : 2, cao ? 4 : 3]) cham(x, y0 + v, RAMP.SKIN, 2);
  };
  if (dir === "down") {
    const ex = Math.round(R * 0.46);
    mat(T.ox - ex, -1);
    mat(T.ox + ex - 1, 1);
    for (const [u, v, sac] of D.moi) {
      cham(T.ox + u, my + v, RAMP.LIP, Math.min(3, sac + (u ? 0 : 1)));
      cham(T.ox - 1 - u, my + v, RAMP.LIP, sac);
    }
    if (D.ma_hong)
      for (const s of [-1, 1])
        cham(T.ox + s * (ex + 1) - (s < 0 ? 0 : 1), y0 + (cao ? 3 : 2), RAMP.LIP, 0);
    if (D.an) for (const x of [-1, 0]) cham(T.ox + x, y0 - 2, RAMP.GOLD, x ? 0 : 1);
    if (D.seo) seo(T.ox + ex);
  } else {
    const x = T.ox + Math.round(R * 0.3);
    mat(x + 1, -1);
    const mx = T.ox + Math.round(R * 0.5);
    for (const [u, v, sac] of D.moi) cham(mx - u, my + v, RAMP.LIP, sac);
    if (D.ma_hong) cham(x - 1, y0 + (cao ? 3 : 2), RAMP.LIP, 0);
    if (D.an) cham(x + 2, y0 - 1, RAMP.GOLD, 0); // dưới mái: hàng trên bị vài kiểu tóc che
    if (D.seo) seo(x);
  }
  return L;
}
