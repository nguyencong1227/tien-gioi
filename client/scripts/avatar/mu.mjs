// MŨ / PHÁT QUAN của nhân vật theo lớp (ô `hat`, #2001 L3): lớp ĐẦU dùng chung hai giới, ba hướng, đặt theo điểm neo `head` như tóc và mặt.
// Tên món theo `docs/NGOAI_TRANG_DE_XUAT.md` (phần của D). `COSMETICS` CHƯA có mục nào của ô này nên mã 1-4 là ĐỀ XUẤT; client cũng chưa có lớp `hat`.
// Mũ vẽ TRÊN CÙNG các lớp đầu và tự phủ búi của kiểu tóc 1-8. Búi đôi, quai tóc, trâm dài của các kiểu sau rộng hơn mũ nên bộ ghép giấu phần tóc trên hàng `o_dau.cat_toc` khi mũ phủ đỉnh đầu (`phuDinh` ở `compose.mjs`); mũ mới phải có điểm đặc ở cột giữa đầu phía trên hàng đó, dải buộc trán thì không.
import { laCheo } from "./goc-cheo.mjs";
import { headTileSize, Layer, lerp, RAMP } from "./layers.mjs";
import { chieuMu, diemHo, lapHo, LopTach } from "./mu-cheo.mjs";
import { MU_TP2 } from "./trang-phuc-2.mjs";
import { MU_TP3 } from "./trang-phuc-3.mjs";
import { MU_TP4 } from "./trang-phuc-4.mjs";
import { MU_TP5, MU_TP5_U } from "./trang-phuc-5.mjs";
import { MU_TP6 } from "./trang-phuc-6.mjs";
import { MU_TP7 } from "./trang-phuc-7.mjs";
import { MU_TP8 } from "./trang-phuc-8.mjs";
import { MU_TP10 } from "./trang-phuc-10.mjs";
import { MU_TP11 } from "./trang-phuc-11.mjs";
import { MU_TP12 } from "./trang-phuc-12.mjs";
import { MU_TP13 } from "./trang-phuc-13.mjs";
import { MU_TP14 } from "./trang-phuc-14.mjs";
import { MU_TP15 } from "./trang-phuc-15.mjs";
import { MU_TP16 } from "./trang-phuc-16.mjs";
import { MU_TP17 } from "./trang-phuc-17.mjs";
import { MU_TP18 } from "./trang-phuc-18.mjs";
import { MU_TP19 } from "./trang-phuc-19.mjs";
import { MU_TP20 } from "./trang-phuc-20.mjs";
import { MU_TP21 } from "./trang-phuc-21.mjs";
import { MU_TP22 } from "./trang-phuc-22.mjs";
import { MU_TP23 } from "./trang-phuc-23.mjs";
import { MU_TP24 } from "./trang-phuc-24.mjs";
import { MU_TP25 } from "./trang-phuc-25.mjs";
import { MU_TP26 } from "./trang-phuc-26.mjs";
import { MU_TP27 } from "./trang-phuc-27.mjs";
import { MU_TP28 } from "./trang-phuc-28.mjs";
import { MU_TP29 } from "./trang-phuc-29.mjs";
import { MU_TP30 } from "./trang-phuc-30.mjs";
import { MU_TP31 } from "./trang-phuc-31.mjs";
import { MU_TP32 } from "./trang-phuc-32.mjs";
import { MU_TP33 } from "./trang-phuc-33.mjs";
import { MU_TP34 } from "./trang-phuc-34.mjs";
import { MU_TP35 } from "./trang-phuc-35.mjs";
import { MU_TP36 } from "./trang-phuc-36.mjs";
import { MU_TP37 } from "./trang-phuc-37.mjs";
import { MU_TP38 } from "./trang-phuc-38.mjs";
import { MU_TP39 } from "./trang-phuc-39.mjs";
import { MU_TP40 } from "./trang-phuc-40.mjs";
import { MU_TP41 } from "./trang-phuc-41.mjs";
import { MU_TP42 } from "./trang-phuc-42.mjs";
import { MU_TP43 } from "./trang-phuc-43.mjs";
import { MU_TP44 } from "./trang-phuc-44.mjs";
import { MU_TP45 } from "./trang-phuc-45.mjs";
import { MU_TP9 } from "./trang-phuc-9.mjs";

export const MU = {
  1: { ten: "Phát quan", id: "hat_phat_quan" },
  2: { ten: "Mũ toả la", id: "hat_toa_la" },
  3: { ten: "Mũ ngọc nghi", id: "hat_ngoc_nghi" },
  4: { ten: "Mũ thiên phong", id: "hat_thien_phong" },
};
/** Màu thật (chính, phụ) của từng mũ; bảng nhuộm RIÊNG như áo choàng, không theo màu áo. */
export const MU_MAU = {
  1: [0x37436e, 0x9fb4d8],
  2: [0xd2a95e, 0x8c4a2c],
  3: [0x2a2f52, 0x58c79a],
  4: [0xdfe8f4, 0xb83244],
};
export const MA_MU = Object.keys(MU);

/** Ô mũ của kiểu `ma`, nhìn theo `dir` (năm hướng vẽ; hai góc chéo dựng từ nét thẳng, `mu-cheo.mjs`). */
export function muTile(S, dir, ma) {
  let [L, nho] = veMu(S, dir, ma);
  if (laCheo(dir)) {
    const sau = dir === "up_right";
    const nhoNgang = sau ? [] : veMu(S, "right", ma)[1];
    const T = headTileSize(S);
    [L, nho] = chieuMu(L, nho, { R: S.headR, T, ma, sau, nhoNgang });
    const ho = diemHo(L, nho);
    // nét thẳng cũng hở thì là khoảng trống cố ý (quai, chùm lông...): giữ nguyên
    if (ho.length && !diemHo(...veMu(S, sau ? "up" : "down", ma)).length) lapHo(L, ho);
  }
  L.finish();
  for (const [x, y, ramp, tone] of nho) L.put(x, y, ramp, tone, 60, 99);
  return L;
}

/** Nét của mũ chưa viền mực: `[lớp, chi tiết đặt sau viền]`. Góc chéo vẽ nét thẳng (trước) hoặc sau lưng, kèm `cheo` cho mũ tự lo phần khác hẳn. */
function veMu(S, dir, ma) {
  if (
    !MU[ma] &&
    !MU_TP2[ma] &&
    !MU_TP3[ma] &&
    !MU_TP4[ma] &&
    !MU_TP5[ma] &&
    !MU_TP6[ma] &&
    !MU_TP7[ma] &&
    !MU_TP8[ma] &&
    !MU_TP9[ma] &&
    !MU_TP10[ma] &&
    !MU_TP11[ma] &&
    !MU_TP12[ma] &&
    !MU_TP13[ma] &&
    !MU_TP14[ma] &&
    !MU_TP15[ma] &&
    !MU_TP16[ma] &&
    !MU_TP17[ma] &&
    !MU_TP18[ma] &&
    !MU_TP19[ma] &&
    !MU_TP20[ma] &&
    !MU_TP21[ma] &&
    !MU_TP22[ma] &&
    !MU_TP23[ma] &&
    !MU_TP24[ma] &&
    !MU_TP25[ma] &&
    !MU_TP26[ma] &&
    !MU_TP27[ma] &&
    !MU_TP28[ma] &&
    !MU_TP29[ma] &&
    !MU_TP30[ma] &&
    !MU_TP31[ma] &&
    !MU_TP32[ma] &&
    !MU_TP33[ma] &&
    !MU_TP34[ma] &&
    !MU_TP35[ma] &&
    !MU_TP36[ma] &&
    !MU_TP37[ma] &&
    !MU_TP38[ma] &&
    !MU_TP39[ma] &&
    !MU_TP40[ma] &&
    !MU_TP41[ma] &&
    !MU_TP42[ma] &&
    !MU_TP43[ma] &&
    !MU_TP44[ma] &&
    !MU_TP45[ma] &&
    !MU_TP5_U[ma]
  )
    throw new Error(`muTile: không có mũ '${ma}'`);
  const R = S.headR;
  const T = headTileSize(S);
  const cheo = laCheo(dir);
  const L = cheo ? new LopTach(T.w, T.h) : new Layer(T.w, T.h);
  const ngang = dir === "right";
  const sau = dir === "up" || dir === "up_right";
  const cx = T.ox - (ngang ? R * 0.08 : 0);
  /** Chi tiết một điểm ảnh, đặt SAU khi viền mực để không bị mực nuốt màu: [x, y, dải, sắc]. */
  const nho = [];
  // phần trên trán ép lại cho đỉnh mũ (v = -2.3) cách mép ô 2 hàng: không bị cắt ở ô đầu lẫn ở khung khi nhân vật nhún lên
  const ep = ((T.oy - 2) / R - 0.6) / 1.7;
  const Y = (v) => Math.round(T.oy + (v < -0.6 ? -0.6 + (v + 0.6) * ep : v) * R);
  /** Khối theo hàng từ `v0` tới `v1` (đơn vị bán kính đầu); `nua(t)` = nửa bề rộng (px), `lech(t)` = lệch tâm. */
  const khoi = (v0, v1, nua, ramp, part, d, { lech = () => 0, sac = null } = {}) => {
    const y0 = Y(v0);
    const y1 = Y(v1);
    for (let y = y0; y <= y1; y++) {
      const t = (y - y0) / Math.max(1, y1 - y0);
      const c = cx + lech(t);
      const hw = nua(t);
      for (let x = Math.floor(c - hw); x < Math.ceil(c + hw); x++) {
        const u = (x + 0.5 - c) / Math.max(hw, 0.01);
        if (Math.abs(u) > 1) continue;
        L.put(x, y, ramp, sac?.(u, t, x, y) ?? (u < -0.35 ? 0 : u > 0.42 ? 2 : 1), part, d);
      }
    }
  };
  const vach = (v, hw, ramp, d, dy = 0) => {
    for (let x = Math.floor(cx - hw); x < Math.ceil(cx + hw); x++)
      if (Math.abs(x + 0.5 - cx) <= hw)
        L.put(
          x,
          Y(v) + dy,
          ramp,
          x + 0.5 < cx - hw * 0.2 ? 0 : x + 0.5 > cx + hw * 0.5 ? 2 : 1,
          52,
          d,
        );
  };
  const ngoc = (x, y, d) => {
    L.put(x, y, RAMP.SUB, 0, 53, d);
    L.put(x + 1, y, RAMP.SUB, 1, 53, d);
    L.put(x, y + 1, RAMP.SUB, 1, 53, d);
    L.put(x + 1, y + 1, RAMP.SUB, 2, 53, d);
  };

  if (ma === "1") {
    // phát quan: quan nhỏ ôm trọn búi tóc, thân hơi loe lên, đỉnh gờ giữa, trâm vàng cài ngang
    khoi(-1.95, -0.86, (t) => lerp(R * 0.98, R * 0.84, t), RAMP.MAIN, 50, 4, {
      lech: () => (ngang ? -R * 0.12 : 0),
      sac: (u, t) => (Math.abs(Math.abs(u) - 0.45) < 0.1 && t > 0.15 ? 2 : null),
    });
    khoi(-2.2, -1.95, (t) => lerp(R * 0.3, R * 0.62, t), RAMP.MAIN, 50, 4);
    vach(-0.9, R * 0.92, RAMP.GOLD, 5);
    vach(-1.84, R * 0.9, RAMP.SUB, 5);
    if (!sau) ngoc(Math.round(cx + (ngang ? R * 0.42 : 0)) - 1, Y(-1.42), 6);
    const y = Y(-1.38);
    if (!ngang)
      for (const s of [-1, 1])
        for (let i = 0; i < 4; i++)
          nho.push([
            Math.round(cx + s * (R * 0.95 + i)) - (s < 0 ? 1 : 0),
            y,
            RAMP.GOLD,
            i ? 1 : 0,
          ]);
    else ngoc(Math.round(cx - R * 0.5), y, 5.5);
  }

  if (ma === "2") {
    // mũ toả la: nón đan rộng vành, chóp cao, dây buộc dưới cằm
    const vanh = R + 4.4;
    khoi(-2.2, -0.72, (t) => lerp(1.2, vanh, t ** 0.86), RAMP.MAIN, 50, 5, {
      // nan đan toả từ chóp, thêm vòng nan ngang
      sac: (u, t, x, y) =>
        t > 0.12 && Math.abs((((u + 1) * 3.5) % 1) - 0.5) < 0.12
          ? 2
          : (y - Y(-2.2)) % 4 === 3
            ? u < 0.2
              ? 1
              : 2
            : null,
    });
    // mép vành cong xuống về phía người xem
    for (let x = Math.floor(cx - vanh); x < Math.ceil(cx + vanh); x++) {
      const u = (x + 0.5 - cx) / vanh;
      if (Math.abs(u) > 1) continue;
      const h = Math.round(Math.sqrt(1 - u * u) * 1.9);
      for (let i = 0; i <= h; i++)
        L.put(x, Y(-0.72) + i, RAMP.MAIN, i === h ? 2 : u < -0.2 ? 0 : 1, 50, 5);
    }
    khoi(-2.3, -2.12, () => 1.4, RAMP.SUB, 51, 5.4);
    if (!sau) {
      const o = ngang ? [R * 0.02] : [-R * 0.92, R * 0.92];
      for (const k of o)
        for (let v = Y(-0.35); v <= Y(ngang ? 0.95 : 0.8); v++)
          L.put(Math.round(cx + k - 0.5), v, RAMP.SUB, 1, 55, 1);
    }
  }

  if (ma === "3") {
    // mũ ngọc nghi: mũ lễ thân đứng, tấm ván ngang trên đỉnh, chuỗi ngọc rủ trước và sau
    khoi(-1.95, -0.66, (t) => lerp(R * 0.92, R * 1.04, t), RAMP.MAIN, 50, 4);
    vach(-0.68, R * 1.04, RAMP.GOLD, 5);
    const rong = ngang ? R * 1.45 : R * 1.4;
    khoi(-2.22, -1.94, () => rong, RAMP.MAIN, 51, 6, { sac: (u, t) => (t < 0.4 ? 0 : 1) });
    vach(-1.94, rong, RAMP.GOLD, 6.4);
    if (!sau) ngoc(Math.round(cx + (ngang ? R * 0.5 : 0)) - 1, Y(-1.16), 6);
    // chuỗi ngọc rủ ở hai đầu tấm ván, ngoài thân mũ, dừng ngang mắt
    const chuoi = ngang ? [-R * 1.3, R * 1.26] : [-R * 1.24, R * 1.24];
    for (const k of chuoi)
      for (let v = Y(-1.94) + 2, i = 0; v <= Y(-0.3); v++, i++)
        nho.push([
          Math.round(cx + k - 0.5),
          v,
          i % 3 === 2 ? RAMP.GOLD : RAMP.SUB,
          i % 3 === 0 ? 0 : 1,
        ]);
  }

  if (ma === "4") {
    // mũ thiên phong: mũ trụ ôm đầu viền vàng, hai cánh chim xoè lên hai bên, ngù đỏ
    khoi(-1.92, -0.62, (t) => R * 1.06 * Math.sqrt(Math.min(1, 0.36 + t * 1.1)), RAMP.STEEL, 50, 4);
    vach(-0.64, R * 1.08, RAMP.GOLD, 5);
    vach(-0.64, R * 1.08, RAMP.GOLD, 5, -1);
    khoi(-2.24, -1.8, (t) => lerp(0.8, R * 0.34, t), RAMP.SUB, 51, 5.6, {
      lech: (t) => (ngang ? -R * 0.5 * (1 - t) : 0),
    });
    if (!sau) ngoc(Math.round(cx + (ngang ? R * 0.62 : 0)) - 1, Y(-1.1), 6);
    /** Cánh chim: mảng lông dày xoè lên, dày ít nhất 4 hàng ở đầu cánh để không bị mực nuốt; khe tối chia lông. `s` = chiều xoè, `x0` = gốc cánh. */
    const canh = (s, x0, d) => {
      const dai = Math.floor(R + 4 - Math.abs(x0 - T.ox)); // chừa cột viền và một cột trống ở mép ô đầu
      for (let k = 0; k <= dai; k++) {
        const t = k / dai;
        const x = Math.round(x0 + s * k) - (s < 0 ? 1 : 0);
        const tren = Y(lerp(-1.2, -2.12, t ** (ngang ? 0.75 : 0.45)));
        const duoi = Y(lerp(-0.62, ngang ? -1.2 : -1.0, t ** (ngang ? 1.6 : 2.4))) - (k % 2);
        for (let y = tren; y <= duoi; y++)
          L.put(x, y, RAMP.MAIN, y - tren < 2 ? 0 : (y - tren + k) % 3 === 2 ? 2 : 1, 57, d);
      }
    };
    if (ngang) canh(-1, cx + R * 0.1, 7);
    else for (const s of [-1, 1]) canh(s, cx + s * R * 0.6, 5.2);
  }
  (
    MU_TP2[ma] ??
    MU_TP3[ma] ??
    MU_TP4[ma] ??
    MU_TP5[ma] ??
    MU_TP6[ma] ??
    MU_TP7[ma] ??
    MU_TP8[ma] ??
    MU_TP9[ma] ??
    MU_TP10[ma] ??
    MU_TP11[ma] ??
    MU_TP12[ma] ??
    MU_TP13[ma] ??
    MU_TP14[ma] ??
    MU_TP15[ma] ??
    MU_TP16[ma] ??
    MU_TP17[ma] ??
    MU_TP18[ma] ??
    MU_TP19[ma] ??
    MU_TP20[ma] ??
    MU_TP21[ma] ??
    MU_TP22[ma] ??
    MU_TP23[ma] ??
    MU_TP24[ma] ??
    MU_TP25[ma] ??
    MU_TP26[ma] ??
    MU_TP27[ma] ??
    MU_TP28[ma] ??
    MU_TP29[ma] ??
    MU_TP30[ma] ??
    MU_TP31[ma] ??
    MU_TP32[ma] ??
    MU_TP33[ma] ??
    MU_TP34[ma] ??
    MU_TP35[ma] ??
    MU_TP36[ma] ??
    MU_TP37[ma] ??
    MU_TP38[ma] ??
    MU_TP39[ma] ??
    MU_TP40[ma] ??
    MU_TP41[ma] ??
    MU_TP42[ma] ??
    MU_TP43[ma] ??
    MU_TP44[ma] ??
    MU_TP45[ma] ??
    MU_TP5_U[ma]
  )?.ve({
    L,
    R,
    T,
    cx,
    ngang,
    sau,
    cheo,
    Y,
    khoi,
    vach,
    ngoc,
    nho,
  });
  return [L, nho];
}
