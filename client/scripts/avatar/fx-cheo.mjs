// Vệt của bốn đòn đâm, bổ, giơ tay, kết ấn ở hai GÓC CHÉO (mục 108 điểm 4, #2985). Chém và quét ở góc chéo dùng cung vòng quanh đầu (`fx-len.mjs`).
// Hình vệt là của FX-02, FX-03, FX-05, FX-06 dựng lại theo kiếm / bàn tay của góc chéo: đâm phóng chéo 45 độ theo mặt, sóng chấn nằm dưới chỗ kiếm cắm, quầng ở tay.
// Hình chỉ phụ thuộc góc kiếm nên mỗi đòn một tờ vẽ tại điểm CHUẨN giữa ô; từng khung cộng độ lệch nguyên tới kiếm / tay thật. Cỡ ô và lề như tờ vệt đang có.
import { glowFx } from "./fx-glow.mjs";
import { slamFx } from "./fx-slam.mjs";
import { reach } from "./fx-slash.mjs";
import { thrustFx } from "./fx-thrust.mjs";

/** Chỗ cầm kiếm (đâm, bổ) hoặc tâm quầng (giơ tay, kết ấn) mà tờ vẽ sẵn, toạ độ khung thân: chọn để cả vệt nằm gọn trong ô. */
export const CHUAN = {
  cast_thrust: { down_right: [11, 17], up_right: [11, 35] },
  cast_slam: { down_right: [20, 22], up_right: [20, 22] },
  cast_raise: { down_right: [20, 26], up_right: [20, 26] },
  cast_channel: { down_right: [20, 26], up_right: [20, 26] },
};
export const DON_CHEO = Object.keys(CHUAN);
/** Góc kiếm (ô 45 độ) lúc ra đòn: đâm chĩa chéo theo mặt, bổ cắm thẳng xuống. Mọi khung có vệt phải giữ đúng góc này (test canh). */
export const GOC_KIEM = {
  cast_thrust: { down_right: 1, up_right: 7 },
  cast_slam: { down_right: 2, up_right: 2 },
};
/** Sóng chấn nằm trên MẶT ĐẤT: tâm vòng không thấp hơn mức này dù mũi kiếm cắm sâu hơn (giữa mức của hai hướng thẳng kề bên: 50,7 / 47,7 / 43,7). */
export const DAT_CHEO = { down_right: 49, up_right: 45.7 };

/** Giơ tay nhìn chéo sau lưng: bàn tay khuất sau đầu / vai, nên quầng đẩy ra khỏi bóng người theo hướng đẩy tay (cột vệt cũ -> px): giơ lên trời, rồi phóng ra trước. */
export const DAY_QUANG = { 1: [4, -11], 2: [10, -6] };

/** Lớp vệt ở điểm chuẩn; `cu` = cột vệt của bộ cũ (`VET_NIEM`). Cùng dạng trả về với `slashFx`. */
export function vetCheo(S, anim, cu, dir) {
  const [x, y] = CHUAN[anim][dir];
  const goc = GOC_KIEM[anim]?.[dir];
  if (goc === undefined) return glowFx(S, anim, dir, cu, [x, y]);
  const th = (goc * Math.PI) / 4;
  const R = reach(S);
  const B = { tay: [x, y], th, mui: [x + R * Math.cos(th), y + R * Math.sin(th)] };
  return (anim === "cast_thrust" ? thrustFx : slamFx)(S, dir, cu, B);
}
/** Độ lệch (px nguyên) đưa vệt (cột `cu`) ở điểm chuẩn về kiếm / tay của khung có khung xương `J`. */
export function lechCheo(S, anim, cu, dir, J) {
  const [x, y] = CHUAN[anim][dir];
  const [L, R] = [J.armL.hand, J.armR.hand];
  let [tx, ty] = [J.weapon.x, J.weapon.y];
  if (anim === "cast_slam") ty = Math.min(ty, DAT_CHEO[dir] - reach(S));
  if (anim === "cast_raise") {
    const [dx, dy] = dir === "up_right" ? DAY_QUANG[cu] : [0, 0];
    [tx, ty] = [L.x + dx, L.y + dy];
  }
  if (anim === "cast_channel") [tx, ty] = [(L.x + R.x) / 2, (L.y + R.y) / 2];
  return [Math.round(tx - x), Math.round(ty - y)];
}
