// Bốn linh dược của Động phủ (#3560), đúng thứ tự `LOAI` ở `canh-quan/vung/dong-phu.mjs`: cây trong luống và icon trong túi phải nhận ra là một loài (cùng màu, cùng nét chính).
// Khung 24x24, sáng từ trên-trái, bóng đổ dưới chân, viền tối 1 px như các icon tự làm khác. Chỉ dùng nét đặc để viền không bị răng cưa.

/** Elip đặc; `mau(a, b)` nhận toạ độ chuẩn hoá -1..1, trả màu hoặc null (bỏ trống). */
const elip = (s, cx, cy, rx, ry, mau) => {
  for (let y = Math.ceil(cy - ry); y <= cy + ry; y++)
    for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
      const [a, b] = [(x - cx) / rx, (y - cy) / ry];
      const c = a * a + b * b <= 1 ? mau(a, b) : null;
      if (c !== null) s.set(x, y, c);
    }
};
/** Lưới chữ: mỗi chữ một màu trong `C`, dấu chấm là trống. */
const luoi = (s, x, y, hang, C) =>
  hang.forEach((g, j) => [...g].forEach((c, i) => c !== "." && s.set(x + i, y + j, C[c])));
/** Viền tối 1 px quanh nét đặc (bóng đổ mờ không tính). */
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

/** Tai nấm: vành kem, vân đồng tâm đỏ, bóng loáng ở trên-trái, mặt dưới tối. */
const taiNam = (s, cx, cy, rx, ry) =>
  elip(s, cx, cy, rx, ry, (a, b) => {
    const d = Math.hypot(a, b);
    if (b > 0.62) return 0x6a1a18;
    if (d > 0.8) return b < 0.1 ? 0xf6d8a0 : 0xd8a868;
    if (Math.hypot(a + 0.32, b + 0.38) < 0.2) return 0xffc4a4;
    if (d > 0.58) return 0xe4583c;
    return d > 0.34 ? 0xb8302a : 0xd8442e;
  });
/** Lá thon từ (x0, y0) tới (x1, y1), bụng rộng `r`, nửa trên sáng. */
const la = (s, x0, y0, x1, y1, r, [sang, vua, toi]) => {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2;
  const L = Math.hypot(x1 - x0, y1 - y0);
  const [px, py] = [-(y1 - y0) / L, (x1 - x0) / L];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const w = r * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.88));
    for (let k = -w; k <= w; k += 0.5) {
      const [x, y] = [x0 + (x1 - x0) * t + px * k, y0 + (y1 - y0) * t + py * k];
      const tren = k * py < -0.3 || (Math.abs(py) < 0.2 && k * px < -0.3);
      s.set(Math.round(x), Math.round(y), Math.abs(k) < 0.3 ? toi : tren ? sang : vua);
    }
  }
};
const LA = [0x8cc85c, 0x54963e, 0x2f6a34];

/** Chỉ số 0..3 trùng `LOAI`. */
export const HINH_LINH_DUOC = [
  {
    muc: 0x33100f,
    // nấm chi: hai tai đỏ bóng xếp tầng trên một cuống nâu
    ve(s) {
      for (let y = 9; y < 21; y++) {
        const x = 12 + Math.round(Math.sin((y - 9) / 4) * 1.4);
        s.set(x - 1, y, 0xb87848);
        s.set(x, y, 0x8a5030);
        s.set(x + 1, y, 0x5c3220);
      }
      for (let x = 10; x < 15; x++) s.set(x, 20, 0x5c3220);
      taiNam(s, 16.5, 13.5, 5, 3.2);
      taiNam(s, 9.5, 7.5, 7.4, 4.8);
    },
  },
  {
    muc: 0x3a2412,
    // sâm: củ kem chẻ hai chân, lá xoè, chùm quả đỏ
    ve(s) {
      la(s, 11, 9, 3, 7, 1.8, LA);
      la(s, 12, 9, 20, 7, 1.8, LA);
      la(s, 11, 8, 6, 2, 1.6, LA);
      la(s, 12, 8, 17, 2, 1.6, LA);
      const than = [[10, 13], [9, 14], [8, 15], [8, 15], [8, 15], [9, 15], [9, 15], [8, 15], [8, 16], [7, 16], [7, 17], [6, 17]]; // prettier-ignore
      than.forEach(([a, b], i) => {
        for (let x = a; x <= b; x++) {
          if (i > 7 && x > 11 - (i - 7) && x < 12 + (i - 7)) continue;
          const t = (x - a) / (b - a);
          s.set(x, 9 + i, t < 0.2 ? 0xfff0cc : t < 0.65 ? 0xecce94 : 0xc49a5c);
        }
      });
      // ngấn củ và rễ tơ
      for (const [x, y] of [[10, 11], [11, 11], [13, 13], [14, 13], [9, 15], [10, 15]]) s.set(x, y, 0xa87c44); // prettier-ignore
      for (const [x, y] of [
        [7, 13],
        [6, 14],
        [16, 14],
        [17, 15],
      ])
        s.set(x, y, 0xecce94);
      luoi(s, 9, 2, [".ab..", "abbab", "bcabc", ".cbc."], { a: 0xffa080, b: 0xe0402c, c: 0xa02420 }); // prettier-ignore
    },
  },
  {
    muc: 0x12303e,
    // lan băng: lá kiếm xanh lạnh, hai bông lam trắng
    ve(s) {
      const kiem = [0x86c8d0, 0x4a90a0, 0x2c6470];
      la(s, 11, 20, 3, 12, 1.4, kiem);
      la(s, 12, 20, 20, 14, 1.4, kiem);
      la(s, 11, 20, 6, 8, 1.2, kiem);
      for (let y = 8; y < 21; y++) s.set(y < 13 ? 11 : 12, y, 0x4a90a0);
      for (let k = 0; k < 4; k++) s.set(13 + k, 15 - k, 0x4a90a0);
      const C = { a: 0xffffff, b: 0xc8ecfc, c: 0x84c4ec, d: 0x4c90cc, e: 0xffe07c };
      luoi(s, 6, 2, ["....a....", "...abb...", "...abc...", ".aabbcbb.", "abbbebbcc", ".bcbecbd.", "...bcc...", "..abdbc..", "..bc.cd.."], C); // prettier-ignore
      luoi(s, 14, 8, ["...a...", "..abb..", "aabbbcc", ".bbebc.", "..bcd..", ".bc.cd."], C);
    },
  },
  {
    muc: 0x3a2a0c,
    // cúc vàng: một bông lớn, hai bông nhỏ, lá xanh phía dưới
    ve(s) {
      la(s, 11, 18, 3, 16, 2, LA);
      la(s, 13, 18, 21, 17, 2, LA);
      for (let y = 12; y < 21; y++) {
        s.set(11, y, 0x54963e);
        s.set(12, y, 0x2f6a34);
      }
      // bông nhỏ hai bên, rồi bông lớn đè lên với một khe tối quanh nó để ba bông không dính thành mảng
      const C = { a: 0xfff4b4, b: 0xf8cc44, c: 0xd8982c, d: 0xb06828, e: 0x7c4418, o: 0x5a3c10 };
      const nho = [".ab.bb.", "abobobc", "bbdddbc", ".odeeo.", "bbdeebc", "bcobocc", ".bc.cc."];
      luoi(s, 2, 9, nho, C);
      luoi(s, 15, 9, nho, C);
      elip(s, 11.5, 7, 6.4, 6.4, (a, b) => (b > 0.1 ? 0x3a2a0c : null));
      luoi(s, 6, 2, ["...aa.bb...", ".aaaboabbb.", ".aabbobbbc.", "aaobdddbobb", "abbddddebbc", ".oobdddeoo.", "abbdddeebbc", "bbobdeebocc", ".bbbbobbcc.", ".bbbcobccc.", "...cc.cc..."], C); // prettier-ignore
    },
  },
];

/** Vẽ một icon lên `s` (24x24, đang trống). */
export function veLinhDuoc(s, loai) {
  const h = HINH_LINH_DUOC[loai];
  for (const [y, r] of [[20, 6], [21, 7], [22, 5]]) for (let x = 12 - r; x <= 12 + r; x++) s.set(x, y, 0x000000, 70); // prettier-ignore
  h.ve(s);
  vien(s, h.muc);
  return s;
}

export const LINH_DUOC_NGAY = "2026-12-31";
/** Id vật phẩm (`shared/src/items.ts`) đúng thứ tự `LOAI` / `LINH_DUOC`, kèm mã thẻ duyệt. Hình đã vào game (vật phẩm mới, không có hình cũ để giữ); người dùng chọn khác thì vẽ lại. */
export const ICON_LINH_DUOC = {
  nam_chi_do: {
    ma: "VP-277",
    ten: "Nấm Chi Đỏ",
    loai: 0,
    chu_thich:
      "24x24: hai tai nấm đỏ bóng xếp tầng, vành kem, cuống nâu; cùng loài với cây ở luống động phủ (KC-43)",
  },
  sam: {
    ma: "VP-278",
    ten: "Sâm",
    loai: 1,
    chu_thich:
      "24x24: củ sâm kem chẻ hai chân, lá xoè, chùm quả đỏ; cùng loài với cây ở luống động phủ (KC-43)",
  },
  lan_bang: {
    ma: "VP-279",
    ten: "Lan Băng",
    loai: 2,
    chu_thich:
      "24x24: hai bông lam trắng nhuỵ vàng trên bụi lá kiếm xanh lạnh; cùng loài với cây ở luống động phủ (KC-43)",
  },
  cuc_vang: {
    ma: "VP-280",
    ten: "Cúc Vàng",
    loai: 3,
    chu_thich:
      "24x24: một bông lớn, hai bông nhỏ, lá xanh; cùng loài với cây ở luống động phủ (KC-43)",
  },
};
