// Chỗ đứng của phụ kiện MỘT BÊN (con vật bên chân, món bay cạnh đầu). Bên chỉ chọn theo hướng nhìn và giữ nguyên suốt động tác: cúi người, xoay hay nép khung để ra đòn không làm món nhảy sang bên kia.

/** Người đã ngã nằm: đầu lệch xa hông. Chỉ tính trong động tác ngã, vì cúi người bổ xuống cũng làm đầu lệch xa. */
export const dangNam = (J, hong, k) => J.anim === "die" && Math.abs(J.headAnchor.x - hong.x) > 8 * k; // prettier-ignore

/** Bên của món bay cạnh đầu: nhìn ngang, nhìn chéo thì luôn ở phía lưng (bên trái), vì đầu và tay cầm kiếm rướn sang phải; nhìn thẳng, sau lưng thì theo `s`. */
export const benBay = (J, s) => (J.dir === "right" || J.cheo ? -1 : s);

/** Món rộng `w` ở cột `x` lấn vào mặt (sát mép khung, hết chỗ dịch ra) thì lui ra SAU đầu: `phuKienLayer2` bỏ các điểm nằm trong đầu. Trả lại `x`. */
export const neSauDau = (S, J, x, w) => {
  if (Math.abs(x + w / 2 - J.headAnchor.x) < S.headR * 0.6 + w / 2) J.sauDau = true;
  return x;
};
/** Góc trái của món bay cạnh đầu ở phía `s`: sát mép thì dịch vào, chạm mặt thì lui ra sau đầu. Mép chỉ chừa một điểm. Chỉ đòn quét xoay vòng (`cast_sweep_cao`) mới được sang bên kia khi khuất quá nửa món: người đang quay nên không thấy nhảy. */
export const canhDau = (S, J, k, s, w) => {
  const hx = J.headAnchor.x;
  const X = (t) => Math.max(1, Math.min(S.W - w - 1, hx + t * 14.5 * k - w / 2));
  const lan = S.headR * 0.6 + w / 2 - Math.abs(X(s) + w / 2 - hx);
  return neSauDau(S, J, X(J.anim === "cast_sweep_cao" && lan > 6 ? -s : s), w);
};
/** Lưới `h` của con chim cạnh đầu (vẽ mỏ ở bên phải), đặt ở cột `x`: đứng bên trái đầu thì lật lại, để mỏ luôn quay ra ngoài, không khuất sau đầu và tóc. */
export const moRaNgoai = (J, h, x) =>
  x + h[0].length / 2 < J.headAnchor.x ? h.map((r) => [...r].reverse().join("")) : h;
