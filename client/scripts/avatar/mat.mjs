// KHUÔN MẶT của nhân vật theo lớp (L3, #2001) + cột NHẮM MẮT (`facePose` 1, #2002): mặt 1 mở mắt là mẫu L0 (`faceTile`, giữ nguyên từng byte), mặt 2-6 dựng từ bảng `MAT`.
// Mã + tên theo ô `face` của `shared/src/cosmetics.ts`. Hướng `left` là gương của `right` nên vết sẹo của mặt 6 đổi bên khi quay trái, cũng như kiếm đổi tay.
import { MAT_MOI } from "./dau-moi.mjs";
import { MAT_MOI_2 } from "./dau-moi-2.mjs";
import { laCheo, matCheo } from "./goc-cheo.mjs";
import { faceTile, headHalf, headTileSize, Layer, RAMP } from "./layers.mjs";
import { MAT_LO_3 } from "./lo-3.mjs";
import { MAT_LO_4 } from "./lo-4.mjs";
import { MAT_LO_5 } from "./lo-5.mjs";
import { MAT_LO_6 } from "./lo-6.mjs";
import { MAT_LO_7 } from "./lo-7.mjs";
import { MAT_LO_8 } from "./lo-8.mjs";
import { MAT_LO_10 } from "./lo-10.mjs";
import { MAT_LO_11 } from "./lo-11.mjs";
import { MAT_LO_12 } from "./lo-12.mjs";
import { MAT_LO_13 } from "./lo-13.mjs";
import { MAT_LO_14 } from "./lo-14.mjs";
import { MAT_LO_15 } from "./lo-15.mjs";
import { MAT_LO_16 } from "./lo-16.mjs";
import { MAT_LO_17 } from "./lo-17.mjs";
import { MAT_LO_18 } from "./lo-18.mjs";
import { MAT_LO_19 } from "./lo-19.mjs";
import { MAT_LO_20 } from "./lo-20.mjs";
import { MAT_LO_21 } from "./lo-21.mjs";
import { MAT_LO_22 } from "./lo-22.mjs";
import { MAT_LO_23 } from "./lo-23.mjs";
import { MAT_LO_24 } from "./lo-24.mjs";
import { MAT_LO_25 } from "./lo-25.mjs";
import { MAT_LO_26 } from "./lo-26.mjs";
import { MAT_LO_27 } from "./lo-27.mjs";
import { MAT_LO_28 } from "./lo-28.mjs";
import { MAT_LO_29 } from "./lo-29.mjs";
import { MAT_LO_30 } from "./lo-30.mjs";
import { MAT_LO_31 } from "./lo-31.mjs";
import { MAT_LO_32 } from "./lo-32.mjs";
import { MAT_LO_33 } from "./lo-33.mjs";
import { MAT_LO_34 } from "./lo-34.mjs";
import { MAT_LO_35 } from "./lo-35.mjs";
import { MAT_LO_36 } from "./lo-36.mjs";
import { MAT_LO_37 } from "./lo-37.mjs";
import { MAT_LO_38 } from "./lo-38.mjs";
import { MAT_LO_39 } from "./lo-39.mjs";
import { MAT_LO_40 } from "./lo-40.mjs";
import { MAT_LO_41 } from "./lo-41.mjs";
import { MAT_LO_42 } from "./lo-42.mjs";
import { MAT_LO_43 } from "./lo-43.mjs";
import { MAT_LO_44 } from "./lo-44.mjs";
import { MAT_LO_45 } from "./lo-45.mjs";
import { MAT_LO_46 } from "./lo-46.mjs";
import { MAT_LO_9 } from "./lo-9.mjs";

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
  if (ma === 1 && laCheo(dir)) return matCheo(S, dir, nham);
  if (ma === 1 && !nham) return faceTile(S, dir);
  const D =
    MAT[ma] ??
    MAT_MOI[ma] ??
    MAT_MOI_2[ma] ??
    MAT_LO_3[ma] ??
    MAT_LO_4[ma] ??
    MAT_LO_5[ma] ??
    MAT_LO_6[ma] ??
    MAT_LO_7[ma] ??
    MAT_LO_8[ma] ??
    MAT_LO_9[ma] ??
    MAT_LO_10[ma] ??
    MAT_LO_11[ma] ??
    MAT_LO_12[ma] ??
    MAT_LO_13[ma] ??
    MAT_LO_14[ma] ??
    MAT_LO_15[ma] ??
    MAT_LO_16[ma] ??
    MAT_LO_17[ma] ??
    MAT_LO_18[ma] ??
    MAT_LO_19[ma] ??
    MAT_LO_20[ma] ??
    MAT_LO_21[ma] ??
    MAT_LO_22[ma] ??
    MAT_LO_23[ma] ??
    MAT_LO_24[ma] ??
    MAT_LO_25[ma] ??
    MAT_LO_26[ma] ??
    MAT_LO_27[ma] ??
    MAT_LO_28[ma] ??
    MAT_LO_29[ma] ??
    MAT_LO_30[ma] ??
    MAT_LO_31[ma] ??
    MAT_LO_32[ma] ??
    MAT_LO_33[ma] ??
    MAT_LO_34[ma] ??
    MAT_LO_35[ma] ??
    MAT_LO_36[ma] ??
    MAT_LO_37[ma] ??
    MAT_LO_38[ma] ??
    MAT_LO_39[ma] ??
    MAT_LO_40[ma] ??
    MAT_LO_41[ma] ??
    MAT_LO_42[ma] ??
    MAT_LO_43[ma] ??
    MAT_LO_44[ma] ??
    MAT_LO_45[ma] ??
    MAT_LO_46[ma];
  const R = S.headR;
  const T = headTileSize(S);
  const L = new Layer(T.w, T.h);
  if (dir === "up" || dir === "up_right") return L;
  const cao = R >= 7;
  const cheo = dir === "down_right";
  // nhìn chéo: má bên xa hẹp, nét nào lọt ra ngoài mặt thì bỏ
  const cham = (x, y, ramp, tone) =>
    (!cheo || Math.abs(x + 0.5 - T.ox) <= headHalf(R, y + 0.5 - T.oy)) &&
    L.put(x, y, ramp, tone, 30, 0);
  const y0 = T.oy;
  const my = T.oy + Math.round(R * 0.62);
  /** Một mắt: `x` = cột TRONG (gần mũi), `s` = chiều ra ngoài; `hep` = mắt bên xa khi nhìn chéo, chỉ thấy cột trong. */
  const mat = (x, s, hep = false) => {
    D.may.forEach(
      (m, i) => m && !(hep && i !== 1) && cham(x + s * (i - 1), y0 + m[0], RAMP.HAIR, m[1]),
    );
    if (nham) {
      // mi khép: vòng cung võng xuống, đuôi mi nhấc lên một hàng
      for (let i = 0; i < (hep ? 1 : 2); i++) cham(x + s * i, y0 + 1, RAMP.HAIR, 3);
      if (!hep) cham(x + s * 2, y0, RAMP.HAIR, 3);
      return;
    }
    if (D.mo === "cuoi") {
      // mắt cong cười: vòng mi khum LÊN, dưới vòm còn thấy sắc mắt
      if (hep) {
        cham(x, y0, RAMP.HAIR, 3);
        cham(x, y0 + 1, RAMP.EYE, 1);
        return;
      }
      cham(x, y0 + 1, RAMP.HAIR, 3);
      cham(x + s, y0, RAMP.HAIR, 3);
      cham(x + s * 2, y0 + 1, RAMP.HAIR, 3);
      cham(x + s, y0 + 1, RAMP.EYE, 1);
      return;
    }
    // mặt nhìn thẳng: hai mắt cùng liếc một phía như mặt 1; con ngươi ở cột phải
    for (let i = 0; i < (hep ? 1 : 2); i++) {
      const cx = x + s * i;
      const phai = hep || (s > 0 ? i === 1 : i === 0);
      if (D.mo) {
        cham(cx, y0, RAMP.HAIR, 3);
        cham(cx, y0 + 1, phai ? RAMP.EYE : RAMP.WHITE, phai ? 1 : 0);
        if (cao) cham(cx, y0 + 2, RAMP.EYE, phai ? 2 : 1);
        if (D.mo === 2) {
          // mắt to: mi trên nhấc một hàng, thêm hàng mắt có đốm sáng
          cham(cx, y0 - 1, RAMP.HAIR, 3);
          cham(cx, y0, phai ? RAMP.EYE : RAMP.WHITE, 0);
          cham(cx, y0 + 1, RAMP.EYE, phai ? 2 : 1);
        }
      } else {
        // lim dim: mi hạ một hàng, chỉ hé một vạch mắt
        cham(cx, y0, RAMP.HAIR, 2);
        cham(cx, y0 + 1, phai ? RAMP.EYE : RAMP.HAIR, phai ? 2 : 3);
        if (cao) cham(cx, y0 + 2, RAMP.EYE, 2);
      }
      if (D.mi_day && i === 1) cham(cx + s, y0 + 1, RAMP.HAIR, 2);
    }
    if (D.duoi !== null && !hep) cham(x + s * 2, y0 + D.duoi, RAMP.HAIR, 3);
  };
  /** Vết sẹo dọc cắt qua mày và mắt ở cột `x`: hở mày, vệt da sẫm trên mi và dưới mắt. */
  const seo = (x) => {
    for (const v of [-2, -1, cao ? 3 : 2, cao ? 4 : 3]) cham(x, y0 + v, RAMP.SKIN, 2);
  };
  /** Bút cho nét riêng `them`: hàng tính từ mi trên; các cột giữa / đầu trong mắt / đuôi mắt / ria. */
  const truc = cheo ? Math.round(R * 0.2) : 0; // trục mặt lệch về phía quay
  const them = (giua, trong, ngoai, ria) =>
    D.them?.({
      cham: (x, v, ramp, tone) => {
        // lô ba tới hai mươi mốt: nét nào lọt ra ngoài mặt thì bỏ (mặt là lớp riêng, thân không cắt giúp)
        const u = (x + 0.5 - T.ox) * (dir === "right" && x >= T.ox ? 1.12 : 1);
        if (
          !(
            MAT_LO_3[ma] ??
            MAT_LO_4[ma] ??
            MAT_LO_5[ma] ??
            MAT_LO_6[ma] ??
            MAT_LO_7[ma] ??
            MAT_LO_8[ma] ??
            MAT_LO_9[ma] ??
            MAT_LO_10[ma] ??
            MAT_LO_11[ma] ??
            MAT_LO_12[ma] ??
            MAT_LO_13[ma] ??
            MAT_LO_14[ma] ??
            MAT_LO_15[ma] ??
            MAT_LO_16[ma] ??
            MAT_LO_17[ma] ??
            MAT_LO_18[ma] ??
            MAT_LO_19[ma] ??
            MAT_LO_20[ma] ??
            MAT_LO_21[ma] ??
            MAT_LO_22[ma] ??
            MAT_LO_23[ma] ??
            MAT_LO_24[ma] ??
            MAT_LO_25[ma] ??
            MAT_LO_26[ma] ??
            MAT_LO_27[ma] ??
            MAT_LO_28[ma] ??
            MAT_LO_29[ma] ??
            MAT_LO_30[ma] ??
            MAT_LO_31[ma] ??
            MAT_LO_32[ma] ??
            MAT_LO_33[ma] ??
            MAT_LO_34[ma] ??
            MAT_LO_35[ma] ??
            MAT_LO_36[ma] ??
            MAT_LO_37[ma] ??
            MAT_LO_38[ma] ??
            MAT_LO_39[ma] ??
            MAT_LO_40[ma] ??
            MAT_LO_41[ma] ??
            MAT_LO_42[ma] ??
            MAT_LO_43[ma] ??
            MAT_LO_44[ma] ??
            MAT_LO_45[ma] ??
            MAT_LO_46[ma]
          ) ||
          Math.abs(u) <= headHalf(R, v + 0.5)
        )
          cham(x, y0 + v, ramp, tone);
      },
      my: my - y0,
      day: cao ? 2 : 1,
      nham: !!nham,
      ngang: dir === "right",
      cheo,
      ox: T.ox + truc,
      /** Nửa bề rộng mặt (px) ở hàng `v`: nét phủ rộng dựa vào đây để không lọt ra ngoài mặt. */
      nua: (v) => (headHalf(R, v + 0.5) < 0 ? -1 : headHalf(R, v + 0.5) + truc),
      giua,
      trong,
      ngoai,
      ria,
    });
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
    const [a, b] = [T.ox - 1, T.ox];
    them(
      [a, b],
      [
        [T.ox - ex, -1],
        [T.ox + ex - 1, 1],
      ],
      [T.ox - ex - 1, T.ox + ex],
      [
        [a, -1],
        [b, -1],
        [a - 1, -1],
        [b + 1, -1],
        [a - 2, 0],
        [b + 2, 0],
      ],
    );
  } else if (cheo) {
    // nhìn chéo: mắt gần đủ hai cột, mắt xa một cột; nét chỉ có một bên (`trong.at(-1)`) nằm ở bên gần, như nhìn ngang
    const gan = T.ox - Math.round(R * 0.3) + 1;
    const xa = T.ox + Math.round(R * 0.5);
    mat(gan, -1);
    mat(xa, 1, true);
    const [a, b] = [T.ox + truc, T.ox + truc + 1];
    for (const [u, v, sac] of D.moi) {
      cham(b + u, my + v, RAMP.LIP, Math.min(3, sac + (u ? 0 : 1)));
      cham(a - u, my + v, RAMP.LIP, sac);
    }
    const ma_ = y0 + (cao ? 3 : 2);
    if (D.ma_hong) for (const x of [gan - 2, xa + 1]) cham(x, ma_, RAMP.LIP, 0);
    if (D.an) for (const x of [a, b]) cham(x, y0 - 2, RAMP.GOLD, x === a ? 0 : 1);
    if (D.seo) seo(gan - 1);
    them(
      [a, b],
      [
        [xa, 1],
        [gan, -1],
      ],
      [xa + 1, gan - 1],
      [
        [a, -1],
        [b, -1],
        [a - 1, -1],
        [b + 1, -1],
        [a - 2, 0],
        [b + 2, 0],
      ],
    );
  } else {
    const x = T.ox + Math.round(R * 0.3);
    mat(x + 1, -1);
    const mx = T.ox + Math.round(R * 0.5);
    for (const [u, v, sac] of D.moi) cham(mx - u, my + v, RAMP.LIP, sac);
    if (D.ma_hong) cham(x - 1, y0 + (cao ? 3 : 2), RAMP.LIP, 0);
    if (D.an) cham(x + 2, y0 - 1, RAMP.GOLD, 0); // dưới mái: hàng trên bị vài kiểu tóc che
    if (D.seo) seo(x);
    them(
      [mx],
      [[x + 1, -1]],
      [x],
      [
        [mx, -1],
        [mx - 1, -1],
        [mx - 2, 0],
      ],
    );
  }
  return L;
}
