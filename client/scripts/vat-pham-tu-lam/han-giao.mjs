// VP-274..276 (#3538): ba vật phẩm nhiệm vụ của Hàn Giao Lĩnh. CHỜ NGƯỜI DÙNG DUYỆT, CHƯA vào game: `shared/src/items.ts` chưa có ba id này (E nhập sau #3478), nên bảng TÁCH khỏi
// `VAT_PHAM_TU_LAM`; `gen-assets.mjs` chỉ lấy nó để dựng thẻ duyệt. Khi có tick và `items.ts` đã có id thì thêm vào `itemIds` của `buildAtlas`.
// Khung 24x24, bóng đổ dưới chân, viền tối 1 px như các icon tự làm khác.

export const VP_HAN_GIAO_NGAY = "2026-12-30";

/** Tô các hàng [y, x0, x1]: x < `giua` màu sáng, còn lại màu tối. */
const hang = (s, ds, sang, toi, giua) => {
  for (const [y, a, b] of ds) for (let x = a; x <= b; x++) s.set(x, y, x < giua ? sang : toi);
};
/** Viền tối 1 px quanh nét ĐẶC (bóng đổ mờ không tính). */
const vien = (s, muc) => {
  const dac = (x, y) =>
    x >= 0 && y >= 0 && x < 24 && y < 24 && s.data[(y * 24 + x) * 4 + 3] === 255;
  const o = [];
  for (let y = 0; y < 24; y++)
    for (let x = 0; x < 24; x++)
      if (!dac(x, y) && (dac(x - 1, y) || dac(x + 1, y) || dac(x, y - 1) || dac(x, y + 1)))
        o.push([x, y]);
  for (const [x, y] of o) s.set(x, y, muc);
};
/** Một vảy non hình khiên, đỉnh ở (x, y), rộng 7 cao 9. */
const vay = (s, x, y, [sang, vua, toi, mep]) => {
  const rong = [1, 2, 3, 3, 3, 3, 2, 1, 0];
  rong.forEach((r, i) => {
    for (let d = -r; d <= r; d++) s.set(x + d, y + i, d < 0 ? vua : toi);
    s.set(x - r, y + i, sang);
    if (i > 3) s.set(x + r, y + i, mep);
  });
  s.rect(x, y + 2, 1, 5, mep);
  s.set(x - 1, y + 1, 0xffffff);
};

export const VAT_PHAM_HAN_GIAO = {
  // mảnh bia vỡ xiên phủ băng, có ba vết vuốt rồng (không chữ)
  manh_bia_mo: {
    ma: "VP-274",
    ten: "Mảnh bia mộ rồng",
    muc: 0x14262e,
    chu_thich:
      "24x24: mảnh bia đá xanh vỡ xiên, có ba vết vuốt rồng cào chéo (không chữ), chóp phủ băng, chân đọng tuyết; khác ba mảnh bia đã có ở màu xanh lạnh và đỉnh phủ băng",
    ve(s) {
      // phiến bia: hai cạnh đứng, đỉnh vỡ xiên có răng cưa
      const trai = [15, 14, 14, 12, 11, 9, 9, 7, 6, 6, 6, 6, 6, 5, 5, 5];
      const than = trai.map((a, i) => [4 + i, a, i === 0 ? 17 : i > 11 ? 19 : 18]);
      hang(s, than, 0x5b8a94, 0x4e7a86, 12);
      // cạnh trái đón sáng, bề dày bên phải trong bóng
      for (const [y, a, b] of than) {
        s.rect(b - 2, y, 3, 1, 0x2f525e);
        s.set(a, y, 0x9cc4cb);
      }
      // ba vết vuốt rồng cào chéo: rãnh tối, mép sáng
      for (const [x, y, n] of [[10, 10, 5], [13, 9, 7], [15, 11, 5]]) for (let k = 0; k < n; k++) {
        const u = x - Math.floor(k / 2);
        s.set(u, y + k, 0x16323c);
        s.set(u - 1, y + k, 0xa8e8ec);
      } // prettier-ignore
      // băng phủ đỉnh vỡ, tuyết đọng chân bia
      for (const [x, y, c] of [[15, 4, 0xffffff], [16, 4, 0xe4f8ff], [17, 4, 0xc4e8f4], [14, 5, 0xffffff], [15, 5, 0xe4f8ff], [16, 5, 0xe4f8ff], [17, 5, 0xc4e8f4], [18, 5, 0x9cd0e4], [14, 6, 0xffffff], [17, 6, 0x9cd0e4], [12, 7, 0xffffff], [13, 7, 0xe4f8ff], [11, 8, 0xffffff], [9, 9, 0xffffff], [10, 9, 0xe4f8ff], [7, 11, 0xffffff], [8, 11, 0xe4f8ff]]) s.set(x, y, c); // prettier-ignore
      s.rect(4, 19, 4, 1, 0xffffff);
      s.rect(15, 19, 5, 1, 0xdcf0f8);
      s.rect(4, 20, 16, 1, 0xa4c4d4);
      s.rect(6, 20, 5, 1, 0xdcf0f8);
    },
  },
  // giọt lệ giao nhân hoá ngọc
  ngoc_lam_le: {
    ma: "VP-275",
    ten: "Ngọc lam lệ",
    muc: 0x0e1c48,
    chu_thich:
      "24x24: viên ngọc lam hình giọt lệ, mép trái sáng, lòng ngọc có ánh trăng khuyết, một giọt nhỏ bên cạnh; cùng màu ngọc với hạt Liên Châu khóc ra ở NPC-70",
    ve(s) {
      const r = [0, 0, 1, 1, 2, 3, 4, 5, 5, 6, 6, 6, 6, 5, 4, 2];
      r.forEach((a, i) => {
        for (let d = -a; d <= a; d++) {
          const x = 11 + d;
          const t = (d + a * 0.2) / (a || 1);
          s.set(x, 4 + i, t < -0.45 ? 0x5f9cf4 : t < 0.4 ? 0x2f6fe0 : 0x1f4cb0);
        }
        if (a > 1) s.set(11 - a, 4 + i, 0x9cc8ff);
      });
      s.set(11, 4, 0xbfe6ff);
      s.set(11, 5, 0x9cc8ff);
      // đốm sáng và ánh trăng khuyết ở đáy
      s.rect(8, 11, 2, 3, 0xe4f8ff);
      s.set(8, 11, 0xffffff);
      s.set(9, 10, 0xbfe6ff);
      for (const [x, y] of [[9, 17], [10, 18], [11, 18], [12, 18], [13, 17], [14, 16], [15, 15]]) s.set(x, y, 0x7fd0ff); // prettier-ignore
      // giọt nhỏ
      s.set(18, 4, 0xbfe6ff);
      s.set(18, 5, 0x9cc8ff);
      s.rect(17, 6, 3, 2, 0x2f6fe0);
      s.set(17, 6, 0xe4f8ff);
      s.set(17, 7, 0x5f9cf4);
      s.set(19, 7, 0x1f4cb0);
      s.set(18, 8, 0x1f4cb0);
    },
  },
  // ba vảy nhỏ của giao con, xếp chồng
  vay_giao_non: {
    ma: "VP-276",
    ten: "Vảy giao non",
    muc: 0x0e3038,
    chu_thich:
      "24x24: ba vảy non nhỏ xếp hình quạt, xanh ngọc nhạt, gân giữa tối, chấm sáng ở vai; khác Lân Giao Long (một vảy lớn xanh đậm)",
    ve(s) {
      vay(s, 7, 4, [0xb8f0ec, 0x6cc4cc, 0x4aa4b0, 0x2f7c8c]);
      vay(s, 16, 5, [0xa4e4e4, 0x57b4bc, 0x3a94a4, 0x276c7c]);
      for (let i = 0; i < 9; i++) {
        // khe tối quanh vảy trước để ba vảy tách nhau
        const r = [2, 3, 4, 4, 4, 4, 3, 2, 1][i];
        s.rect(12 - r, 10 + i, r * 2 + 1, 1, 0x0e3038);
      }
      s.rect(11, 9, 3, 1, 0x0e3038);
      vay(s, 12, 10, [0xd8fcf4, 0x8cdce0, 0x5fbcc4, 0x3a8c9c]);
    },
  },
};

/** Vẽ một icon lên `s` (24x24, đang trống). */
export function veVatPhamHanGiao(s, id) {
  const v = VAT_PHAM_HAN_GIAO[id];
  s.ellipse(12, 21, 7, 1.8, 0x000000, 70);
  v.ve(s);
  vien(s, v.muc);
  return s;
}
