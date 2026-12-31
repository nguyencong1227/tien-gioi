// Sáu trứng linh thú (#3599), đúng thứ tự LT-01..06 ở `linh-thu/linh-thu.mjs`: cùng màu và cùng dấu loài với quả trứng đã phác trên thẻ LT.
// Khung 24x24, sáng từ trên-trái, bóng đổ dưới chân, viền tối 1 px. Icon to hơn quả trong thẻ nên dấu loài vẽ rõ hơn.

const TRANG = [0x8c94b0, 0xb8c0d4, 0xdce2ec, 0xf4f6fc, 0xffffff];
const HONG = [0xb05068, 0xd06c80, 0xe88c9c, 0xf8b0b8, 0xffd0d0];
const KEM = [0xb08040, 0xd0a060, 0xecc888, 0xf8e0b0, 0xfff4d8];
const VANG = [0x8c5414, 0xa86c1c, 0xc88c2c, 0xe0a83c, 0xf0c050];
const BAC = [0x505c84, 0x7484a8, 0x9cacc8, 0xc0cce0, 0xe4ecf8];
const VAN = [0x20242e, 0x282c38, 0x303542, 0x3c424f, 0x4a505e];
const NGOC = [0x0c5044, 0x18806a, 0x30b08c, 0x64d8ac, 0xb0f8dc];
const NGOC_TOI = [0x083c34, 0x0c5448, 0x14705c, 0x1c8870, 0x28a084];
const NGA = [0xa08c68, 0xc8b48c, 0xe8dcbc, 0xf8f0dc, 0xffffff];

/**
 * Trứng đặc quanh (cx, cy): `rx`, `ry` bán kính, `nhon` độ thon của đầu trên (đứng) hoặc đầu trái (nằm).
 * `hoa(a, b, x, y)` với a, b chuẩn hoá -1..1 trả bảng màu của dấu loài, hoặc null (vỏ thường).
 */
function trung(s, { cx, cy, rx, ry, nhon = 0.2, nam = false, S, hoa }) {
  for (let y = 0; y < 24; y++)
    for (let x = 0; x < 24; x++) {
      let [a, b] = [(x - cx) / rx, (y - cy) / ry];
      if (nam) b /= 1 + nhon * a;
      else a /= 1 + nhon * b;
      const d = a * a + b * b;
      if (d > 1) continue;
      // độ sáng theo pháp tuyến cầu, thêm vệt hắt ở mép dưới-phải cho vỏ tròn
      const l = -0.5 * a - 0.62 * b + 0.6 * Math.sqrt(1 - d);
      let m = l > 0.88 ? 4 : l > 0.5 ? 3 : l > 0.08 ? 2 : l > -0.36 ? 1 : 0;
      if (d > 0.8 && a + b > 1.05) m = Math.min(4, m + 1);
      s.set(x, y, (hoa?.(a, b, x, y) ?? S)[m]);
    }
}
/** Viền tối 1 px quanh nét đặc (bóng đổ mờ không tính). */
function vien(s, muc) {
  const dac = (x, y) =>
    x >= 0 && y >= 0 && x < 24 && y < 24 && s.data[(y * 24 + x) * 4 + 3] === 255;
  const o = [];
  for (let y = 0; y < 24; y++)
    for (let x = 0; x < 24; x++)
      if (!dac(x, y) && (dac(x - 1, y) || dac(x + 1, y) || dac(x, y - 1) || dac(x, y + 1)))
        o.push([x, y]);
  for (const [x, y] of o) s.set(x, y, muc);
}
const DOM = new Set(["9,8", "10,8", "13,7", "14,9", "15,9", "7,12", "8,12", "8,13", "11,11", "12,11", "12,12", "16,13", "17,13", "10,15", "13,15", "14,15", "14,16", "7,16", "17,17", "10,18", "11,18"]); // prettier-ignore

/** Chỉ số 0..5 trùng thứ tự `LINH_THU` của `linh-thu/linh-thu.mjs`. */
export const HINH_TRUNG = [
  {
    muc: 0x3a3450,
    // Bạch Linh Hồ: vỏ trắng, đáy hồng gợn như chóp đuôi, lông tơ chìa hai bên
    ve(s) {
      trung(s, { cx: 11.5, cy: 11.5, rx: 7.2, ry: 8.7, S: TRANG, hoa: (a, b, x) => (b > 0.36 + [0, 0.12, 0.24, 0.1][x % 4] ? HONG : null) }); // prettier-ignore
      // lông tơ: từ mép vỏ chìa ra 1 điểm, dính liền vỏ để không thành đốm rời
      for (const [y, trai, phai] of [
        [5, 3, 2],
        [8, 4, 1],
        [11, 3, 1],
        [14, 2, 0],
      ]) {
        // prettier-ignore
        let [x0, x1] = [0, 23];
        while (s.data[(y * 24 + x0) * 4 + 3] !== 255) x0++;
        while (s.data[(y * 24 + x1) * 4 + 3] !== 255) x1--;
        s.set(x0 - 1, y, TRANG[trai]);
        s.set(x1 + 1, y, TRANG[phai]);
      }
    },
  },
  {
    muc: 0x4a2810,
    // Kim Mao Thử: quả nhỏ tròn màu kem, đốm vàng kim
    ve(s) {
      trung(s, { cx: 11.5, cy: 12.5, rx: 7.1, ry: 7.4, nhon: 0.12, S: KEM, hoa: (a, b, x, y) => (DOM.has(`${x},${y}`) ? VANG : null) }); // prettier-ignore
    },
  },
  {
    muc: 0x202842,
    // Ngân Nguyệt Ấu Lang: vỏ bạc xanh, trăng khuyết trắng giữa thân
    ve(s) {
      trung(s, { cx: 11.5, cy: 11.5, rx: 7.2, ry: 8.7, S: BAC });
      const trang = ["..aa.", ".aab.", "aab..", "aab..", "aab..", "aaab.", ".aaaa", "..aa."];
      trang.forEach((g, j) =>
        [...g].forEach((c, i) => {
          if (c !== ".") s.set(10 + i, 8 + j, c === "a" ? 0xffffff : 0x6474a0);
        }),
      );
    },
  },
  {
    muc: 0x2a2c38,
    // Bạch Văn Ấu Hổ: vỏ trắng, vằn đen từ hai mép vào, chừa sống giữa
    ve(s) {
      trung(s, { cx: 11.5, cy: 11.5, rx: 7.6, ry: 8.7, S: TRANG, hoa: (a, b, x, y) => {
        const h = (y + (a > 0 ? 2 : 0) + Math.round(Math.abs(a) * 2)) % 4;
        return Math.abs(a) > 0.24 && (h === 0 || (h === 1 && Math.abs(a) > 0.66)) ? VAN : null;
      } }); // prettier-ignore
    },
  },
  {
    muc: 0x08302c,
    // Thanh Ngọc Linh Xà: quả nằm dài màu ngọc, một dải sóng sẫm như thân rắn
    ve(s) {
      trung(s, { cx: 11.5, cy: 13.5, rx: 9.7, ry: 6, nhon: 0.14, nam: true, S: NGOC, hoa: (a, b) => (Math.abs(b - 0.08 - 0.34 * Math.sin(a * 6.5)) < 0.17 && Math.abs(a) < 0.86 ? NGOC_TOI : null) }); // prettier-ignore
    },
  },
  {
    muc: 0x343a54,
    // Bạch Hạc Linh: quả cao thon màu ngà, vỏ trơn như trên thẻ LT-06
    ve(s) {
      trung(s, { cx: 11.5, cy: 11, rx: 6.3, ry: 9.3, nhon: 0.2, S: NGA }); // prettier-ignore
    },
  },
];

/** Vẽ một icon lên `s` (24x24, đang trống). */
export function veTrungLinhThu(s, loai) {
  const h = HINH_TRUNG[loai];
  const rong = loai === 4 ? 2 : 0;
  for (const [y, r] of [[20, 6], [21, 7], [22, 5]]) for (let x = 12 - r - rong; x <= 12 + r + rong; x++) s.set(x, y, 0x000000, 70); // prettier-ignore
  h.ve(s);
  vien(s, h.muc);
  return s;
}

export const TRUNG_NGAY = "2026-12-31";
/** Id vật phẩm (`shared/src/items.ts`) đúng thứ tự `LINH_THU`, kèm mã thẻ duyệt. Hình đã vào game (vật phẩm mới, không có hình cũ để giữ); người dùng chọn khác thì vẽ lại. */
export const ICON_TRUNG = {
  trung_bach_linh_ho: {
    ma: "VP-281",
    ten: "Trứng Bạch Linh Hồ",
    loai: 0,
    chu_thich:
      "24x24: vỏ trắng, đáy hồng như chóp đuôi, lông tơ chìa hai bên; cùng màu và hoa văn với quả trứng trên thẻ LT-01",
  },
  trung_kim_mao_thu: {
    ma: "VP-282",
    ten: "Trứng Kim Mao Thử",
    loai: 1,
    chu_thich:
      "24x24: quả nhỏ tròn màu kem, đốm vàng kim; cùng màu và hoa văn với quả trứng trên thẻ LT-02",
  },
  trung_ngan_nguyet_au_lang: {
    ma: "VP-283",
    ten: "Trứng Ngân Nguyệt Lang",
    loai: 2,
    chu_thich:
      "24x24: vỏ bạc xanh, trăng khuyết trắng giữa thân; cùng màu và hoa văn với quả trứng trên thẻ LT-03",
  },
  trung_bach_van_au_ho: {
    ma: "VP-284",
    ten: "Trứng Bạch Văn Hổ",
    loai: 3,
    chu_thich:
      "24x24: vỏ trắng, vằn đen từ hai mép vào; cùng màu và hoa văn với quả trứng trên thẻ LT-04",
  },
  trung_thanh_ngoc_linh_xa: {
    ma: "VP-285",
    ten: "Trứng Thanh Ngọc Linh Xà",
    loai: 4,
    chu_thich:
      "24x24: quả nằm dài màu ngọc, một dải sóng sẫm như thân rắn; cùng màu và hoa văn với quả trứng trên thẻ LT-05",
  },
  trung_bach_hac: {
    ma: "VP-286",
    ten: "Trứng Bạch Hạc",
    loai: 5,
    chu_thich:
      "24x24: quả cao thon màu ngà, vỏ trơn; cùng màu và hoa văn với quả trứng trên thẻ LT-06",
  },
};
