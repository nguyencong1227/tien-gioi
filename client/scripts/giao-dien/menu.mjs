// UI-11: biểu tượng cho thanh thẻ đáy và các ô của bảng Menu mới (#3889 lô 1, QUYET_DINH_M3 mục 150.4, 151). CHỜ DUYỆT.
// Mỗi hình 24x24, hiện ở 24 hoặc 48 px (nguyên lần, `image-rendering: pixelated`), luôn đứng cạnh nhãn chữ. Sáng từ trên-trái, viền mực.
import { Surface } from "../avatar/surface.mjs";
import { cau, diem, luoi, ong, to, vien } from "../vat-pham-tu-lam/khoi.mjs";

const { abs, atan2, hypot, PI, round } = Math;
// dải màu năm bậc từ tối tới sáng
export const VANG = [0x6a4010, 0xa46c1c, 0xd8a234, 0xf4d068, 0xfff6c4];
export const NGOC = [0x0e4a40, 0x1c7c66, 0x38b48c, 0x80e4b8, 0xe0ffee];
export const LAM = [0x1a2c5c, 0x2c4c94, 0x4c7ccc, 0x8cb8f0, 0xe0f2ff];
export const SON = [0x5c1418, 0x982420, 0xd04434, 0xf08060, 0xffd0b0];
export const NGA = [0x8a7050, 0xbca27c, 0xe4d2a8, 0xf8ecce, 0xffffff];
const DA = [0xa06848, 0xcc9068, 0xf0c09a, 0xffdcbc, 0xfff0dc];
export const NAU = [0x3c2010, 0x64381c, 0x945a2c, 0xc08448, 0xe8b878];
export const SAT = [0x343c4c, 0x586478, 0x8c9cb0, 0xc4d0dc, 0xffffff];
const TIM = [0x34205c, 0x5c3c94, 0x9068cc, 0xc4a0f0, 0xf4e4ff];
const TOC = [0x14121c, 0x221e2c, 0x383244, 0x5c546c, 0x8c84a0];
export const MUC = 0x14100c;

/** Tô hình chữ nhật có sáng tối theo chiều ngang. */
export const o = (s, x0, y0, x1, y1, S, l = (k) => 0.7 - k * 1.1) =>
  to(s, (x, y) =>
    x < x0 || x > x1 || y < y0 || y > y1 ? null : [S, l((x - x0) / (x1 - x0 || 1))],
  );

/** Người ngồi kiết già, hào quang sau lưng. */
function daoThe(s) {
  to(s, (x, y) => {
    const d = hypot(x - 11.5, y - 9.5);
    return d > 7.6 && d < 9.6 && y < 16 ? [VANG, 0.7 - (x + y) / 40] : null;
  });
  ong(s, [[5.5, 18.6, 2.2], [11.5, 19.6, 2], [17.5, 18.6, 2.2]], LAM); // prettier-ignore
  ong(s, [[11.5, 11.5, 3], [11.5, 17, 4]], LAM); // prettier-ignore
  ong(s, [[8, 12.5, 1.5], [6.4, 17, 1.4]], LAM); // prettier-ignore
  ong(s, [[15, 12.5, 1.5], [16.6, 17, 1.4]], LAM); // prettier-ignore
  cau(s, 11.5, 7, 3.1, 3.4, DA);
  to(s, (x, y) =>
    hypot(x - 11.5, (y - 6) * 1.1) < 3.6 && y < 6 ? [TOC, 0.5 - (x - 8) / 8] : null,
  );
  cau(s, 11.5, 2.8, 1.6, 1.5, TOC);
  diem(s, 0xfff6c4, [[11, 12], [12, 13], [11, 14], [12, 15]]); // prettier-ignore
}
/** Sách buộc chỉ, hình kiếm trên bìa. */
function congPhap(s) {
  o(s, 6, 3, 20, 21, NGA, (k) => (k > 0.9 ? -0.2 : 0.6));
  o(s, 3, 2, 18, 20, LAM, (k) => 0.3 - k * 0.6);
  o(s, 3, 2, 5, 20, LAM, () => -0.6);
  for (const y of [4, 9, 13, 18]) diem(s, VANG[3], [[3, y], [4, y], [5, y]]); // prettier-ignore
  luoi(s, 8, 4, [
    "...43...",
    "...43...",
    "...43...",
    "...43...",
    "...43...",
    "...43...",
    "...43...",
    ".vvvvvv.",
    "...ss...",
    "...ss...",
    "...ss...",
    "...vv...",
  ], { 4: 0xffffff, 3: SAT[2], v: VANG[3], s: SON[2] }); // prettier-ignore
}
/** Túi vải thắt dây vàng. */
function tuiDo(s) {
  cau(s, 11.5, 14.8, 8.4, 7, SON, 0.16);
  to(s, (x, y) =>
    y >= 2 && y <= 6 && abs(x - 11.5) <= 5.4 - (y - 2) * 0.7 && !(y === 2 && x % 3 === 1)
      ? [SON, 0.7 - (x - 6) / 9]
      : null,
  );
  o(s, 8, 7, 15, 8, VANG);
  ong(s, [[15, 8, 0.8], [18, 11, 0.8], [17.4, 14, 0.8]], VANG); // prettier-ignore
  // miếng vá thêu hình thoi
  to(s, (x, y) => {
    const d = abs(x - 11.5) + abs(y - 15.5);
    return d <= 4 ? [VANG, d > 3 ? -0.2 : 0.8 - (x - 8) / 8] : null;
  });
}
/** Cuộn giấy mở, dấu tích son. */
function nhiemVu(s) {
  o(s, 5, 4, 18, 19, NGA, (k) => 0.75 - k * 0.5);
  ong(s, [[3, 4, 2], [20, 4, 2]], NAU); // prettier-ignore
  ong(s, [[3, 20, 2], [20, 20, 2]], NAU); // prettier-ignore
  diem(
    s,
    VANG[3],
    [2, 21].flatMap((x) => [3, 4, 19, 20].map((y) => [x, y])),
  );
  o(s, 7, 8, 15, 8, NAU, () => -0.1);
  o(s, 7, 10, 11, 10, NAU, () => -0.1);
  ong(s, [[8, 13.6, 1.2], [10.6, 16.4, 1.2], [16, 10, 1.2]], SON); // prettier-ignore
}
/** Dấu đóng: hai nét bút son chéo, đặt bút đậm, đuôi vuốt nhọn. */
function dong(s) {
  ong(s, [[18.4, 4.4, 1.7], [12, 11, 1.9], [4, 19.6, 0.7]], SON); // prettier-ignore
  ong(s, [[4.6, 4.2, 2.3], [11.5, 11.4, 1.9], [19.6, 19.8, 0.8]], SON); // prettier-ignore
}
/** Điện thờ hai tầng mái cong trên bậc đá, biển vàng. */
function tongMon(s) {
  o(s, 7, 6, 16, 9, SON);
  o(s, 5, 13, 18, 19, SON, (k) => 0.2 - k * 0.7);
  for (const x of [5, 8, 14, 17]) o(s, x, 13, x + 1, 19, VANG, () => 0.1);
  o(s, 10, 14, 13, 19, NAU, () => -0.7);
  o(s, 3, 19, 20, 19, SAT, () => 0.6);
  o(s, 2, 20, 21, 21, SAT, () => 0);
  // mái: sống hẹp, xoè dần, hai đầu hất lên
  const mai = (y0, cao, r0, r1) =>
    to(s, (x, y) => {
      const k = abs(x - 11.5);
      const t = (y - y0) / (cao - 1);
      const than = t >= 0 && t <= 1 && k <= r0 + (r1 - r0) * t * t;
      const hat = k > r1 - 1 && k <= r1 + 1 && y >= y0 + cao - 3 && y <= y0 + cao - 2;
      if (!than && !hat) return null;
      return [NGOC, t <= 0 || hat ? 0.7 : t >= 1 ? -0.5 : x % 2 ? 0.3 : -0.1];
    });
  mai(2, 4, 3, 7);
  mai(8, 5, 5, 9);
  o(s, 10, 6, 13, 7, VANG);
}
/** Hai người cạnh nhau. */
function xaHoi(s) {
  const nguoi = (x, y, S, r) => {
    to(s, (a, b) =>
      b >= y + 4 && b <= 21 && hypot((a - x) / (r + 2), (b - 21) / (17 - y)) <= 1
        ? [S, 0.7 - (a - x + r) / 6]
        : null,
    );
    cau(s, x, y, r, r + 0.3, DA);
    to(s, (a, b) =>
      hypot(a - x, b - y + 0.6) < r + 0.5 && b < y - 0.5 ? [TOC, 0.5 - (a - x + r) / 5] : null,
    );
    cau(s, x, y - r - 1, 1.2, 1.2, TOC);
  };
  nguoi(16, 8, NGOC, 2.7);
  vien(s, MUC);
  nguoi(8, 9.5, SON, 3.2);
}
/** Dấu chân thú, đệm ngọc. */
function linhThu(s) {
  cau(s, 11.5, 16, 5.6, 4.8, NGOC, 0.2);
  for (const [x, y] of [[4, 11.5], [8.6, 5.6], [14.4, 5.6], [19, 11.5]]) cau(s, x, y, 2.2, 3, NGOC); // prettier-ignore
}
/** Nhà mái cong trong hang núi. */
function dongPhu(s) {
  to(s, (x, y) =>
    y <= 21 && y >= 3 + abs(x - 11.5) * 1.25 + (x % 4 === 1 ? 1 : 0) - (abs(x - 11.5) > 7 ? 5 : 0)
      ? [SAT, 0.55 - (x - 3) / 14 - (y % 5 === 0 ? 0.3 : 0)]
      : null,
  );
  to(s, (x, y) =>
    y <= 21 && hypot((x - 11.5) / 5.6, (y - 21) / 10) <= 1
      ? [VANG, 0.9 - hypot(x - 11.5, y - 18) / 6]
      : null,
  );
  o(s, 11, 13, 12, 21, NAU);
  to(s, (x, y) =>
    y <= 21 && abs(hypot((x - 11.5) / 5.6, (y - 21) / 10) - 1) < 0.14 ? [NAU, 0.2] : null,
  );
}
/** Áo bào treo, cổ chéo. */
function ngoaiTrang(s) {
  to(s, (x, y) => {
    const k = abs(x - 11.5);
    const than = y >= 4 && y <= 21 && k <= 4 + (y - 4) * 0.14;
    const tay = k >= 3 && k <= 10 && y >= 3.6 + (k - 3) * 0.5 && y <= 9.5 + (k - 3) * 0.75;
    return than || tay ? [TIM, 0.75 - (x - 2) / 15 - (tay && !than ? 0.1 : 0)] : null;
  });
  ong(s, [[8, 4, 0.9], [13.5, 11, 0.9]], VANG); // prettier-ignore
  ong(s, [[15, 4, 0.9], [11, 9, 0.9]], VANG); // prettier-ignore
  o(s, 7, 12, 16, 14, VANG);
  o(s, 6, 20, 17, 21, VANG);
  diem(s, NGOC[3], [[11, 13], [12, 13]]); // prettier-ignore
}
/** Luồng sáng nhọn phá thủng vành mây: mây rách giữa, thân ló bên dưới, tia toé quanh mũi. */
function dotPha(s) {
  ong(s, [[2.6, 15.4, 1.6], [6, 14.2, 2.4], [7.6, 16.4, 1.5]], LAM); // prettier-ignore
  ong(s, [[20.4, 15.4, 1.6], [17, 14.2, 2.4], [15.4, 16.4, 1.5]], LAM); // prettier-ignore
  to(s, (x, y) => {
    const k = abs(x - 11.5);
    const r = y < 9 ? (y - 1) * 0.85 : 2.6 - (y > 17 ? (y - 17) * 0.4 : 0);
    return y >= 2 && y <= 22 && k <= r
      ? [VANG, 0.95 - k * 0.12 - (x > 11.5 ? 0.5 : 0) - y / 60]
      : null;
  });
  diem(s, VANG[3], [[2, 8], [3, 9], [21, 8], [20, 9], [4, 3], [5, 4], [19, 3], [18, 4]]); // prettier-ignore
}
/** Cửa vòm trên bậc mây, hai cánh hé, ánh sáng giữa. */
function canhCua(s) {
  const vom = (x, y, r) => y <= 19 && (y < 10 ? hypot(x - 11.5, y - 10) : abs(x - 11.5)) <= r;
  to(s, (x, y) => {
    const k = abs(x - 11.5);
    if (!vom(x, y, 8.2)) return null;
    if (!vom(x, y, 5.8)) return [VANG, 0.5 - (x + y - 8) / 22];
    return k > 2.6 ? [SON, x < 11 ? 0.55 - (x - 6) / 5 : (x - 17) / 5] : [NGA, 1 - k / 3];
  });
  diem(s, VANG[3], [[8, 12], [8, 13], [15, 12], [15, 13]]); // prettier-ignore
  o(s, 3, 19, 20, 20, LAM, () => 0.6);
  o(s, 1, 21, 22, 22, LAM, () => 0);
}
/** Bánh răng đồng, tâm ngọc. */
function caiDat(s) {
  to(s, (x, y) => {
    const [a, b] = [x - 11.5, y - 11.5];
    const d = hypot(a, b);
    const t = ((atan2(b, a) / (PI / 4) + 8.5) % 1) - 0.5;
    if (d > (abs(t) < 0.26 ? 10.2 : 7.6) || d < 3.2) return null;
    return [VANG, d < 4.6 ? -0.2 : -(a + b) / 14 + 0.3];
  });
}
/** Loa; `tat` thì gạch chéo thay sóng. */
function loa(s, tat) {
  o(s, 2, 9, 6, 15, tat ? SAT : VANG);
  to(s, (x, y) =>
    x >= 6 && x <= 12 && abs(y - 12) <= 3 + (x - 6) * 0.95
      ? [tat ? SAT : VANG, 0.8 - (y - 3) / 14]
      : null,
  );
  if (tat) {
    ong(s, [[15.4, 9, 1.3], [21, 15, 1.3]], SON); // prettier-ignore
    ong(s, [[21, 9, 1.3], [15.4, 15, 1.3]], SON); // prettier-ignore
  } else
    to(s, (x, y) => {
      const d = hypot(x - 10.5, y - 12);
      return x > 13 && abs(y - 12) < (x - 9) * 1.05 && [5.4, 9].some((r) => abs(d - r) < 1)
        ? [NGOC, 0.6]
        : null;
    });
}
/** Bản đồ gấp ba, đường đi và dấu đích. */
function banDo(s) {
  to(s, (x, y) => {
    const g = x < 8 ? 0 : x < 15 ? 1 : 2;
    const l = g === 1 ? round((14 - x) / 3) : g ? round((x - 15) / 3) : round((7 - x) / 3);
    const day = g === 1 ? 2 - l : l;
    return x >= 2 && x <= 21 && y >= 3 + day && y <= 19 + day
      ? [g === 1 ? NGOC : NGA, g === 1 ? 0.2 : 0.4]
      : null;
  });
  diem(s, NAU[1], [[4, 16], [5, 15], [7, 14], [9, 14], [11, 13], [13, 13]]); // prettier-ignore
  cau(s, 16.5, 7.5, 3, 3, SON);
  ong(s, [[16.5, 9.6, 1.6], [16.5, 13, 0.6]], SON); // prettier-ignore
  diem(s, 0xffffff, [[16, 7], [17, 7], [16, 8], [17, 8]]); // prettier-ignore
}
/** Bong bóng lời có ba chấm. */
function truyenAm(s) {
  to(s, (x, y) =>
    hypot((x - 11.5) / 10, (y - 9.6) / 7.6) <= 1 ? [NGA, 0.8 - (x + y) / 40] : null,
  );
  to(s, (x, y) => (y >= 15 && y <= 21 && x >= 5 && x <= 11 - (y - 15) ? [NGA, 0.1] : null));
  for (const x of [6, 11, 16]) diem(s, LAM[1], [[x, 9], [x + 1, 9], [x, 10], [x + 1, 10]]); // prettier-ignore
}

/** Thứ tự = số khung trong dải UI-11; `nhan` là chữ hiện kèm trong game. */
export const BIEU_TUONG_MENU = [
  { id: "dao_the", nhan: "Đạo thể", ve: daoThe },
  { id: "cong_phap", nhan: "Công pháp", ve: congPhap },
  { id: "tui_do", nhan: "Túi đồ", ve: tuiDo },
  { id: "nhiem_vu", nhan: "Nhiệm vụ", ve: nhiemVu },
  { id: "dong", nhan: "Đóng", ve: dong },
  { id: "tong_mon", nhan: "Tông môn", ve: tongMon },
  { id: "xa_hoi", nhan: "Xã hội", ve: xaHoi },
  { id: "linh_thu", nhan: "Linh thú", ve: linhThu },
  { id: "dong_phu", nhan: "Động phủ", ve: dongPhu },
  { id: "ngoai_trang", nhan: "Ngoại trang", ve: ngoaiTrang },
  { id: "dot_pha", nhan: "Đột phá", ve: dotPha },
  { id: "canh_cua", nhan: "Cánh cửa", ve: canhCua },
  { id: "ban_do", nhan: "Bản đồ", ve: banDo },
  { id: "truyen_am", nhan: "Truyền âm", ve: truyenAm },
  { id: "am_thanh", nhan: "Âm thanh", ve: (s) => loa(s, false) },
  { id: "am_thanh_tat", nhan: "Đã tắt tiếng", ve: (s) => loa(s, true) },
  { id: "cai_dat", nhan: "Cài đặt", ve: caiDat },
];

export function veBieuTuongMenu(id) {
  const s = new Surface(24, 24);
  BIEU_TUONG_MENU.find((b) => b.id === id).ve(s);
  vien(s, MUC);
  return s;
}
