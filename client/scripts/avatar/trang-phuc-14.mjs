// Trang phục đợt mười bốn (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 71-74, mũ 46-48, áo choàng 29-30. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-13.mjs`; món nào người dùng tick thì mới nối vào gói.
import { PART, RAMP } from "./layers.mjs";
import { du } from "./trang-phuc-2.mjs";

const { MAIN, SUB, WHITE, GOLD, GRIP } = RAMP;
/** Bảng ký tự chung: s S D màu phụ sáng dần tối, w W v trắng, g G vàng, k mực. */
const B = { m: [MAIN, 0], M: [MAIN, 1], d: [MAIN, 3], s: [SUB, 0], S: [SUB, 1], D: [SUB, 2], w: [WHITE, 0], W: [WHITE, 1], v: [WHITE, 2], u: [WHITE, 3], g: [GOLD, 0], G: [GOLD, 1], k: [GRIP, 3], b: [GRIP, 1] }; // prettier-ignore

/** Đóng hình ký tự giữa nền áo choàng: `nen(x, y)` trả [dải màu, sắc] của nền. */
export const tranh = (hinh, dx, tren, nen) => {
  // ba màu nhiều nhất của hình (trừ nét sẫm): dải viền gấu ở mặt trước, để nhìn trước vẫn nhận ra món
  const dem = {};
  for (const q of hinh.join("")) if (B[q] && q !== "k") dem[q] = (dem[q] ?? 0) + 1;
  const vien = Object.keys(dem).sort((a, b) => dem[b] - dem[a] || (a < b ? -1 : 1)).slice(0, 3); // prettier-ignore
  return function ve(L, S, J, { rows, vai, day }) {
    let cx = Math.round(vai.x) - (J.dir === "right" ? 5 : 0);
    // hình nằm ở lưng: nhìn trước và chéo trước chỉ thấy nền và dải viền gấu, không in mảnh vụn lên hai vạt
    const truoc = J.dir === "down"; // khung nét đã quy chéo trước về `down`
    const y0 = Math.round(vai.y) + 3;
    const cao = day - y0;
    const yh = Math.round(tren(y0, cao, day));
    // chéo sau: người nghiêng làm mép trái hình lọt ra ngoài vạt (mất tai, mất sừng) thì nhích vào, tối đa hai điểm
    if ((J.cheo ?? J.dir) === "up_right") {
      let hut = 0;
      for (const [y, lo] of rows) {
        const i = hinh[y - yh]?.search(/[^.]/) ?? -1;
        if (y >= y0 && i >= 0) hut = Math.max(hut, lo + 1 - (cx - dx + i));
      }
      cx += Math.min(2, hut);
    }
    for (const [y, lo, hi] of rows)
      for (let x = lo; x <= hi; x++) {
        if (y < y0) continue;
        const gau = y >= day - 3 && y < day - 1;
        const net = truoc
          ? gau && B[vien[Math.floor((x - cx + 48) / 2) % vien.length]]
          : B[hinh[y - yh]?.[x - cx + dx]];
        const [m, tone] = net || nen(x - cx, y - y0, cao);
        L.decal(x, y, m, PART.CHOANG, tone);
      }
  };
};
export const CHOANG_TP14 = {
  // mặt quỷ đỏ có sừng vàng, mày rậm, nanh trắng
  29: {
    ten: "Quỷ diện phi phong",
    id: "cloak_quy_dien",
    cho: "nam",
    dai: 0.04,
    xoe: 5.2,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        ".g............g.",
        ".gg..........gg.",
        ".ggG........ggG.",
        "..ggGssssssggG..",
        "...gssssssSSg...",
        "..skkkssSkkkS...",
        "..sskkkskkkSSS..",
        "..swgksssgkwSS..",
        "..ssssssSsssSS..",
        "..sssskSSkssSD..",
        "..skkkkkkkkkSD..",
        "..skwwkwwkwwkD..",
        "..sskwkkkkwkSD..",
        "...sskkkkkkSD...",
        "....sssSSSDD....",
        "......SSDD......",
      ],
      8,
      (_y0, _cao, day) => day - 18,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 1 : 2],
    ),
  },
  // quạt giấy lớn xoè, nan vàng toả từ chốt, vành hoa
  30: {
    ten: "Chiết phiến phi phong",
    id: "cloak_chiet_phien",
    cho: "nu",
    dai: 0.04,
    xoe: 5.4,
    co: "dung",
    khoet: () => 0,
    ve(L, S, J, { rows, vai, day }) {
      const cx = Math.round(vai.x) - (J.dir === "right" ? 5 : 0);
      const y0 = Math.round(vai.y) + 3;
      const cao = day - y0;
      const [cy, r] = [day - 2, 15];
      for (const [y, lo, hi] of rows)
        for (let x = lo; x <= hi; x++) {
          if (y < y0) continue;
          let [m, tone] = [MAIN, y < y0 + cao * 0.4 ? 1 : 0];
          const [a, b] = [x + 0.5 - cx, cy - y];
          const [e, g] = [Math.hypot(a, b), Math.atan2(a, b)];
          if (e < r && Math.abs(g) < 1.25) {
            const nan = Math.abs(du(g / 0.36 + 0.5, 1) - 0.5) * 0.36 * e < 0.6;
            if (e > r - 1.4) [m, tone] = [GOLD, 0];
            else if (e > r - 6.5) [m, tone] = nan ? [WHITE, 2] : [SUB, g < 0 ? 0 : 1];
            else if (e > 3.4) [m, tone] = nan ? [WHITE, 2] : [WHITE, 0];
            else [m, tone] = [GOLD, 1];
          }
          L.decal(x, y, m, PART.CHOANG, tone);
        }
    },
  },
};
export const CHOANG_TP14_MAU = { 29: [0x343048, 0xd83c34], 30: [0x4c8c8c, 0xf090a8] };
export const MA_CHOANG_TP14 = Object.keys(CHOANG_TP14);
