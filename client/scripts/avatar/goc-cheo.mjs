// Hai hướng nhìn CHÉO vẽ riêng (QUYET_DINH_M3 mục 106 điểm 2, #2985): `down_right` (3/4 mặt trước) và `up_right` (3/4 sau lưng); hai hướng chéo trái là gương.
// Không xoay hay bóp hình cũ: thân, tay, chân, vạt áo dựng từ khung xương chiếu ở góc 45 độ (`project` của `rig.mjs`); đầu, tóc, mặt vẽ bằng nét riêng ở đây.
// MẪU: mới có tóc 1 và mặt 1 (đạo bào), chờ người dùng xem trước khi nhân ra mọi món.
import { headHalf, headTileSize, knot, Layer, lerp, RAMP } from "./layers.mjs";

export const CHEO = ["down_right", "up_right"];
export const laCheo = (dir) => CHEO.includes(dir);
/** Tám hướng theo vòng, mỗi hướng: hướng VẼ và có lật gương không. */
export const TAM_HUONG = [
  ["down", "down", false],
  ["down_right", "down_right", false],
  ["right", "right", false],
  ["up_right", "up_right", false],
  ["up", "up", false],
  ["up_left", "up_right", true],
  ["left", "right", true],
  ["down_left", "down_right", true],
];

/** Tóc sau: nhìn chéo trước thì tóc dài rủ phía vai gần (trái màn hình); chéo sau thì phủ lưng, chừa má và tai bên phải. */
export function tocSauCheo(S, dir, sway = 0) {
  const R = S.headR;
  const T = headTileSize(S);
  const L = new Layer(T.w, T.h);
  const dai = R + Math.round(R * 1.7);
  const len = dir === "up_right";
  for (let v = -R - 1; v <= dai + (len ? 1 : 0); v++) {
    const xuong = Math.max(0, v) / dai;
    let trai;
    let phai;
    if (v < R * 0.4) {
      const hw = Math.max(headHalf(R, Math.max(-R + 0.01, Math.min(R - 0.01, v))), R * 0.5) + 1.2;
      trai = -hw;
      // chéo sau: từ ngang mắt xuống, tóc lùi lại để lộ má
      phai = len
        ? lerp(hw, R * 0.42, Math.max(0, Math.min(1, (v + R * 0.6) / (R * 0.55))))
        : hw * 0.7;
    } else if (len) {
      trai = lerp(-R - 0.8, -R * 0.72, xuong ** 1.3);
      phai = lerp(R * 0.42, R * 0.02, xuong);
    } else {
      trai = lerp(-R - 1.2, -R * 0.95, xuong ** 1.5);
      phai = lerp(R * 0.5, -R * 0.2, xuong);
    }
    const lech = v > R + 2 ? -sway : 0;
    const c = (trai + phai) / 2;
    const hw = (phai - trai) / 2;
    for (let x = Math.floor(T.ox + trai); x < Math.ceil(T.ox + phai); x++) {
      const u = (x + 0.5 - T.ox - c) / hw;
      if (Math.abs(u) > 1) continue;
      let tone = len ? (u < -0.5 ? 0 : u > 0.55 ? 2 : 1) : u < -0.6 ? 1 : 2;
      if (len && v > -R * 0.2 && Math.abs(u + 0.1) < 0.1) tone = 0;
      if (len && v > 0 && Math.abs(u - 0.3) < 0.1) tone = 2;
      L.put(x + lech, T.oy + v, RAMP.HAIR, tone, 23, 0);
    }
  }
  if (len) {
    knot(L, T, R, T.ox - R * 0.12, 1);
    for (let i = 0; i < Math.round(R * 0.9); i++)
      for (const sx of [-3, 0])
        L.put(T.ox + sx - (i > 2 ? sway : 0), T.oy - R + 1 + i, RAMP.SUB, sx ? 0 : 1, 22, 1.2);
  }
  return L.finish();
}

/** Tóc trước nhìn chéo: ngôi rẽ lệch về phía mặt quay, bên gần phủ thái dương và tai, bên xa chỉ còn một lọn mảnh sát má. */
export function tocTruocCheo(S, dir) {
  const R = S.headR;
  const T = headTileSize(S);
  const L = new Layer(T.w, T.h);
  if (dir === "up_right") {
    // chéo sau: chỉ thấy mai tóc trước tai
    for (let v = Math.round(-R * 0.3); v < R * 0.45; v++)
      L.put(T.ox + Math.round(R * 0.72), T.oy + v, RAMP.HAIR, 2, 24, 2);
    return L.finish();
  }
  const ngoi = R * 0.42;
  for (let v = -R - 1; v < R; v++) {
    const hw = v < -R ? R * 0.55 : headHalf(R, v);
    for (let x = T.ox - R - 2; x <= T.ox + R + 1; x++) {
      const u = x + 0.5 - T.ox;
      const d = u - ngoi;
      let line;
      if (d < 0)
        // bên gần: mái chải xéo xuống thái dương, sau đó là mảng tóc phủ tai
        line =
          -d < R * 0.12
            ? -R * 0.62
            : u > -R * 0.3
              ? lerp(-R * 0.15, -R * 0.55, (u + R * 0.3) / (R * 0.6))
              : R * 0.62;
      else line = d < R * 0.14 ? -R * 0.6 : u < R * 0.72 ? -R * 0.3 : R * 0.5;
      if (Math.abs(u) > hw + (v < -R * 0.45 ? 1 : 0.4) || v >= line) continue;
      let tone =
        u < -R * 0.15 && v < -R * 0.45 ? 0 : u > R * 0.55 || (u < -R * 0.4 && v > 0) ? 2 : 1;
      if (Math.abs(v + R * 0.62) < 0.6 && u > -R * 0.7 && u < R * 0.2) tone = 0;
      L.put(x, T.oy + v, RAMP.HAIR, tone, 24, 2);
    }
  }
  knot(L, T, R, T.ox - R * 0.1, 3);
  return L.finish();
}

/** Mặt nhìn chéo trước: mắt gần đủ hai cột, mắt xa hẹp một cột sát viền má; miệng lệch theo. `nham` = nhắm mắt. */
export function matCheo(S, dir, nham = 0) {
  const R = S.headR;
  const T = headTileSize(S);
  const L = new Layer(T.w, T.h);
  if (dir === "up_right") return L;
  const y0 = T.oy;
  const cao = R >= 7 ? 3 : 2;
  const mat = (x, cot) => {
    for (let i = 0; i < cot; i++) {
      const trang = cot === 2 && i === 0;
      if (nham) L.put(x + i, y0 + 1, RAMP.HAIR, 3, 30, 0);
      else {
        L.put(x + i, y0, RAMP.HAIR, 3, 30, 0);
        L.put(x + i, y0 + 1, trang ? RAMP.WHITE : RAMP.EYE, trang ? 0 : 1, 30, 0);
        if (cao === 3) L.put(x + i, y0 + 2, RAMP.EYE, trang ? 1 : 2, 30, 0);
      }
      L.put(x + i, y0 - 2, RAMP.HAIR, 2, 30, 0);
    }
  };
  mat(T.ox - Math.round(R * 0.3), 2);
  mat(T.ox + Math.round(R * 0.5), 1);
  const my = T.oy + Math.round(R * 0.62);
  L.put(T.ox + Math.round(R * 0.2), my, RAMP.LIP, 1, 30, 0);
  L.put(T.ox + Math.round(R * 0.2) + 1, my, RAMP.LIP, 2, 30, 0);
  return L;
}
