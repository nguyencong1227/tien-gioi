// Bộ VẼ THẢM THỰC VẬT theo cột `Loại` của `docs/canh-quan/<id>.md` (mục 84, #2141): mỗi (loại, biến thể) một Ô 16 x 16 (một ô logic), nền trong suốt,
// đặt trong lớp `decor` DƯỚI thực thể (không chặn). `mau` = màu của biến thể; `la` = màu lá nền của bản đồ (cho loại mà biến thể là màu HOA / MŨ NẤM).
import { Canvas, rng } from "./ve-cay.mjs";

const N = 16;
/** Một ngọn cỏ / lá nhọn: nét mảnh từ gốc (x, y) nghiêng `lean`, cao `h`. */
function blade(c, r, x, y, h, lean, tone = 1) {
  for (let i = 0; i < h; i++)
    c.put(
      x + Math.round((lean * i * i) / (h * h)),
      y - i,
      r,
      i > h * 0.6 ? Math.max(0, tone - 1) : tone,
      1,
    );
}
/** Hình nhỏ (mũ nấm, sỏi, bông sen): bỏ mực viền trong hộp, chỉ giữ ba tông (hình 3-4 px mà viền mực thì chỉ còn mực). */
function mem(c, x0, y0, x1, y1) {
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) if (c.has(x, y)) c.thin[y * c.w + x] = 1;
}
const LOAI = {
  /** Ba khóm cỏ, mỗi khóm 3-4 ngọn xoè. */
  co(c, R, P) {
    for (const [x, y] of [
      [4, 8],
      [11, 13],
      [6, 15],
    ]) {
      const n = 3 + Math.floor(R() * 2);
      for (let i = 0; i < n; i++)
        blade(
          c,
          P.mau,
          x + i - 1,
          y,
          3 + Math.floor(R() * 3),
          (i - (n - 1) / 2) * 1.6,
          i % 2 ? 1 : 2,
        );
    }
  },
  /** Cụm hoa dại: lá thấp + 4-5 bông (2 điểm sáng + nhuỵ). */
  hoa(c, R, P) {
    for (let i = 0; i < 6; i++)
      blade(
        c,
        P.la,
        3 + Math.floor(R() * 10),
        9 + Math.floor(R() * 6),
        2 + Math.floor(R() * 2),
        R() * 2 - 1,
        2,
      );
    for (const [x, y] of [
      [4, 5],
      [10, 4],
      [7, 9],
      [12, 10],
      [3, 12],
    ]) {
      if (R() < 0.15) continue;
      c.put(x, y, P.mau, 0, 1);
      c.put(x + 1, y, P.mau, 1, 1);
      c.put(x, y + 1, P.mau, 1, 1);
      c.put(x + 1, y + 1, P.mau, 2, 1);
      blade(c, P.la, x + 1, y + 4, 2, 0, 2);
    }
  },
  /** Bụi thấp tròn, có viền. */
  bui(c, R, P) {
    c.blob(8, 11, 6, 4.2, P.mau);
    c.blob(5, 9.5, 3, 2.6, P.mau);
    c.blob(10.5, 9, 3.4, 2.8, P.mau);
    for (let i = 0; i < 7; i++) {
      const x = 3 + Math.floor(R() * 10);
      const y = 8 + Math.floor(R() * 6);
      if (c.has(x, y) && c.has(x, y - 1) && c.has(x + 1, y)) c.put(x, y, P.mau, R() < 0.5 ? 0 : 2);
    }
  },
  /** Khóm lau: thân mảnh cao, bông ở ngọn. */
  lau_so(c, R, P) {
    for (const [x, h, lean] of [
      [4, 12, -2],
      [7, 14, 0],
      [10, 13, 2],
      [12, 10, 3],
    ]) {
      blade(c, P.la, x, 15, h, lean, 2);
      const tx = x + Math.round(lean);
      const ty = 15 - h;
      for (let i = 0; i < 4; i++) {
        c.put(tx, ty + i, P.mau, i < 2 ? 0 : 1, 1);
        if (i > 0 && i < 3) c.put(tx + (lean >= 0 ? 1 : -1), ty + i, P.mau, 1, 1);
      }
    }
  },
  /** Hai lá sen tròn + một bông hé. */
  sen(c, R, P) {
    c.blob(5.5, 11, 4.5, 2.8, P.la);
    c.blob(11.5, 7.5, 3.6, 2.3, P.la);
    for (let i = 0; i < 3; i++) c.put(5 + i, 11, P.la, 2);
    c.put(11, 7, P.la, 2);
    c.blob(10.5, 12.5, 2.2, 2.2, P.mau);
    c.put(10, 11, P.mau, 0);
    c.put(11, 13, P.mau, 2);
    mem(c, 8, 10, 13, 15);
  },
  /** Dương xỉ: năm lá lược xoè quạt. */
  duong_xi(c, R, P) {
    for (const [dx, dy] of [
      [-6, -4],
      [-4, -8],
      [0, -10],
      [4, -8],
      [6, -4],
    ]) {
      const n = Math.max(Math.abs(dx), Math.abs(dy));
      for (let i = 1; i <= n; i++) {
        const x = 8 + (dx * i) / n;
        const y = 15 + (dy * i) / n;
        c.put(x, y, P.mau, i > n * 0.6 ? 0 : 1, 1);
        if (i % 2 === 0 && i < n) {
          c.put(x + (dx <= 0 ? -1 : 1), y + 1, P.mau, 2, 1);
          c.put(x + (dx < 0 ? 1 : -1), y - 1, P.mau, 1, 1);
        }
      }
    }
  },
  /** Cụm nấm: mũ theo biến thể, chân ngà, chấm trắng. */
  nam(c, R, P) {
    for (const [x, y, r] of [
      [5, 9, 3.2],
      [11, 11, 2.6],
      [8, 13, 1.8],
    ]) {
      for (let i = 0; i < r + 1; i++) {
        c.put(x, y + i, P.nga, 1);
        if (r > 2) c.put(x + 1, y + i, P.nga, 2);
      }
      c.blob(x + 0.5, y - 0.5, r, r * 0.62, P.mau);
      if (r > 2) c.put(x - 1, y - 1, P.nga, 0, 1);
    }
    mem(c, 0, 0, N - 1, N - 1);
  },
  /** Mảng rêu dẹt loang. */
  reu(c, R, P) {
    c.blob(7, 11.5, 5.5, 2.6, P.mau);
    c.blob(11, 9.5, 3, 1.8, P.mau);
    c.blob(4, 9, 2.2, 1.4, P.mau);
    for (let i = 0; i < 8; i++) {
      const x = 3 + Math.floor(R() * 10);
      const y = 9 + Math.floor(R() * 5);
      if (c.has(x, y) && c.has(x, y - 1) && c.has(x, y + 1)) c.put(x, y, P.mau, R() < 0.6 ? 0 : 2);
    }
  },
  /** Linh thảo: lá xoè + nụ phát sáng (lõi trắng). */
  linh_thao(c, R, P) {
    for (const lean of [-4, -2, 2, 4]) blade(c, P.la, 8, 15, 6 + Math.floor(R() * 2), lean, 2);
    blade(c, P.la, 8, 15, 8, 0, 1);
    c.blob(8.5, 5.5, 2.4, 2.4, P.mau);
    c.put(8, 5, P.trang, 0, 1);
    c.put(8, 4, P.mau, 0, 1);
    // tia sáng nhỏ
    for (const [x, y] of [
      [4, 4],
      [12, 3],
      [13, 8],
    ])
      if (R() < 0.8) c.put(x, y, P.mau, 0, 1);
  },
  /** Loại riêng chưa có hình: cụm sỏi / vụn nhỏ theo màu biến thể. */
  khac(c, R, P) {
    for (const [x, y, r] of [
      [5, 12, 2.4],
      [10, 13, 1.9],
      [8, 9, 1.6],
    ])
      c.blob(x + R(), y, r, r * 0.75, P.mau);
    mem(c, 0, 0, N - 1, N - 1);
  },
};

/** Một điểm giữ màu (không thành mực viền): hình sát đất nhỏ 1-3 px. */
const pt = (c, r, x, y, t = 1) => c.put(x, y, r, t, 1);
/** Mảng sát đất mép nham nhở (tuyết, muối, tro, đất cháy): vài khối dẹt chồng nhau, mép trên-trái sáng, `lo` = tỉ lệ lỗ thủng, `dom` = tỉ lệ đốm tối. */
function mang(c, R, r, { lo = 0, dom = 0.08, day = 1 } = {}) {
  const ks = [
    [8, 9, 5.5 * day, 3.4 * day],
    [5 + R() * 2, 11, 3.6 * day, 2.4],
    [11 - R() * 2, 7 + R(), 3.4 * day, 2.2],
  ];
  const trong = (x, y) =>
    ks.some(([cx, cy, rx, ry]) => ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1);
  for (let y = 1; y < N; y++)
    for (let x = 1; x < N - 1; x++) {
      if (!trong(x, y) || R() < lo) continue;
      const mep = !trong(x - 1, y) || !trong(x, y - 1);
      const duoi = !trong(x + 1, y) || !trong(x, y + 1);
      pt(c, r, x, y, mep ? 0 : duoi || R() < dom ? 2 : 1);
    }
}
/** Đoạn thẳng 1 px giữ màu. */
function net(c, r, x0, y0, x1, y1, t = 1) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= n; i++) pt(c, r, x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, t);
}
/** Mảng bèo tấm: nhiều cánh bèo 1-2 px chen nhau. */
function beo(c, R, P) {
  for (let i = 0; i < 34; i++) {
    const a = R() * Math.PI * 2;
    const d = Math.sqrt(R());
    const x = Math.round(8 + Math.cos(a) * d * 6);
    const y = Math.round(9 + Math.sin(a) * d * 4.5);
    const t = R() < 0.4 ? 0 : R() < 0.7 ? 1 : 2;
    pt(c, P.mau, x, y, t);
    if (R() < 0.6) pt(c, P.mau, x + 1, y, t === 0 ? 1 : t);
  }
}
/** Khúc xương: thân 1 px, hai đầu có mấu. */
function xuong(c, r, x0, y0, x1, y1) {
  net(c, r, x0, y0, x1, y1, 0);
  for (const [x, y] of [
    [x0, y0],
    [x1, y1],
  ]) {
    pt(c, r, x, y - 1, 0);
    pt(c, r, x, y + 1, 1);
  }
}

/** Thảm RIÊNG của từng vùng (cột `Loại` = `khac`): nhận theo slug cuối của id trong md. `P.mau` = màu biến thể. */
export const KHAC_THAM = {
  beo_xanh_bo_nuoc: beo,
  beo_vang_bo_nuoc: beo,
  beo_bo_nuoc: beo,
  beo_lanh_bo_nuoc: beo,
  beo_ho: beo,
  /** Vài mảnh xương thú: hai khúc xương + cung sườn. */
  xuong_thu_cu(c, R, P) {
    xuong(c, P.mau, 3, 11, 9, 13);
    xuong(c, P.mau, 9, 6, 13, 9);
    for (let i = 0; i < 3; i++) {
      const x = 4 + i * 2;
      net(c, P.mau, x, 8, x + 1, 5, i % 2 ? 1 : 0);
      pt(c, P.mau, x + 2, 4, 2);
    }
  },
  /** Xương cá + vỏ sò: sống lưng có xương dăm, một vỏ sò hình quạt. */
  xuong_va_vo_so(c, R, P) {
    net(c, P.mau, 2, 6, 9, 4, 0);
    for (let i = 0; i < 4; i++) {
      pt(c, P.mau, 3 + i * 2, 4 - (i > 1 ? 1 : 0), 1);
      pt(c, P.mau, 3 + i * 2, 7 - (i > 1 ? 1 : 0), 1);
    }
    pt(c, P.mau, 10, 3, 0);
    pt(c, P.mau, 10, 5, 0);
    // vỏ sò: quạt 5 x 4 có gân
    for (let y = 0; y < 4; y++)
      for (let x = -y - 1; x <= y + 1; x++)
        if (Math.abs(x) <= 2 + (y > 1 ? 1 : 0))
          pt(c, P.mau, 10 + x, 10 + y, x % 2 ? 2 : y < 2 ? 0 : 1);
    pt(c, P.mau, 10, 14, 2);
    pt(c, P.mau, 4, 12, 0);
    pt(c, P.mau, 5, 13, 2);
  },
  mang_tuyet_von: (c, R, P) => mang(c, R, P.mau, { dom: 0.05 }),
  manh_tuyet_thua: (c, R, P) => mang(c, R, P.mau, { lo: 0.3, dom: 0.05, day: 0.9 }),
  bai_muoi_trang(c, R, P) {
    mang(c, R, P.mau, { lo: 0.12, dom: 0.2, day: 1.1 });
    for (let i = 0; i < 5; i++)
      pt(c, P.trang, 3 + Math.floor(R() * 10), 6 + Math.floor(R() * 7), 0);
  },
  manh_tro_nguoi: (c, R, P) => mang(c, R, P.mau, { lo: 0.1, dom: 0.3 }),
  mang_dat_chay_xam(c, R, P) {
    mang(c, R, P.mau, { lo: 0.06, dom: 0.4, day: 1.1 });
    const than = c.use(0x2a2628);
    for (let i = 0; i < 6; i++) pt(c, than, 4 + Math.floor(R() * 8), 7 + Math.floor(R() * 5), 1);
  },
  /** Lá phong rụng: sáu bảy chiếc lá năm thuỳ nhỏ xếp đè. */
  la_phong_rung_tham(c, R, P) {
    for (const [x, y] of [
      [4, 5],
      [10, 4],
      [7, 8],
      [12, 9],
      [3, 11],
      [8, 13],
      [12, 13],
    ]) {
      const t = R() < 0.5 ? 0 : 1;
      const ox = x + Math.round(R() - 0.5);
      pt(c, P.mau, ox, y, t);
      pt(c, P.mau, ox - 1, y, t + 1);
      pt(c, P.mau, ox + 1, y, t);
      pt(c, P.mau, ox, y - 1, 0);
      pt(c, P.mau, ox + (R() < 0.5 ? -1 : 1), y + 1, 2);
      if (R() < 0.6) pt(c, P.mau, ox - 1, y - 1, t);
      if (R() < 0.6) pt(c, P.mau, ox + 1, y - 1, 1);
    }
  },
  /** Dấu chân cáo: ba dấu so le đi chéo, mỗi dấu một đệm + bốn ngón TÁCH khỏi đệm; biến thể 0 in nông (nhạt, dấu xa mờ hẳn), 1 in sâu (sẫm, gờ đất sáng ở mép dưới). */
  dau_chan_cao_tren_dat(c, R, P) {
    const sau = P.bien === 1;
    const dat = c.use(sau ? 0x3a2e26 : 0x6a5a48);
    const go = c.use(0xa08c6c);
    const lat = R() < 0.5 ? 0 : 1;
    const dau = [
      [3 + lat, 13, 0],
      [9 - lat, 9, 0],
      [4 + lat, 4, 1],
    ];
    for (const [x, y, xa] of dau) {
      const t = sau ? (xa ? 1 : 2) : xa ? 0 : 1;
      // đệm 2 x 2
      pt(c, dat, x, y, t);
      pt(c, dat, x + 1, y, t);
      pt(c, dat, x, y + 1, t);
      pt(c, dat, x + 1, y + 1, t);
      // bốn ngón: hai ngoài thấp, hai giữa cao, cách đệm một hàng đất
      if (!(xa && !sau)) {
        pt(c, dat, x - 1, y - 2, t);
        pt(c, dat, x + 2, y - 2, t);
      }
      pt(c, dat, x, y - 3, t);
      pt(c, dat, x + 1, y - 3, t);
      if (sau && !xa) {
        pt(c, go, x + 1, y + 2, 0);
        pt(c, go, x + 2, y + 1, 0);
      }
    }
  },
  /** Mảnh kiếm vụn: lưỡi gãy, mũi giáo, vảy giáp; mép loé sáng. */
  manh_kiem_vun(c, R, P) {
    net(c, P.mau, 2, 12, 7, 9, 1);
    net(c, P.mau, 3, 12, 7, 10, 2);
    pt(c, P.mau, 8, 8, 0);
    net(c, P.mau, 10, 5, 13, 7, 1);
    pt(c, P.mau, 9, 4, 0);
    pt(c, P.mau, 13, 8, 2);
    // mũi giáo tam giác
    for (let i = 0; i < 3; i++)
      for (let x = -i; x <= i; x++) pt(c, P.mau, 11 + x, 11 + i, x < 0 ? 0 : 2);
    pt(c, P.mau, 11, 14, 2);
    for (let i = 0; i < 4; i++)
      pt(c, P.mau, 3 + Math.floor(R() * 10), 3 + Math.floor(R() * 4), R() < 0.5 ? 0 : 1);
  },
  /** Cỏ gai: ngọn cứng chĩa như chổi từ hai gốc. */
  co_gai_tua_tua(c, R, P) {
    for (const [x, y] of [
      [5, 13],
      [11, 14],
    ])
      for (let i = -3; i <= 3; i++) {
        const h = 6 - Math.abs(i) + Math.floor(R() * 2);
        net(c, P.mau, x, y, x + i * 1.4, y - h, Math.abs(i) % 2 ? 1 : 2);
        pt(c, P.mau, x + i * 1.4, y - h, 0);
      }
  },
  /** Mảnh xích đứt: hai mắt nằm (vòng rỗng) nối bằng mắt dựng (thanh ngắn), mắt cuối HỞ một bên; một mắt lẻ + mẩu gãy rơi bên dưới. */
  manh_xich_dut(c, R, P) {
    const lat = R() < 0.5;
    const X = (x) => (lat ? 15 - x : x);
    const p = (x, y, t) => pt(c, P.mau, X(x), y, t);
    // mắt nằm 5 x 3, lòng rỗng 3 x 1 (thấy nền)
    const vong = (x, y, ho = false) => {
      for (let i = 1; i <= 3; i++) {
        p(x + i, y, 0);
        if (!(ho && i === 3)) p(x + i, y + 2, 2);
      }
      p(x, y + 1, 1);
      if (!ho) p(x + 4, y + 1, 2);
    };
    // mắt dựng: thanh 4 px luồn qua lòng hai mắt nằm, lệch xuống một hàng
    const thanh = (x, y) => {
      p(x, y, 1);
      p(x + 1, y, 1);
      p(x + 2, y + 1, 2);
      p(x + 3, y + 1, 2);
    };
    vong(1, 3);
    thanh(4, 4);
    vong(6, 4);
    thanh(9, 5);
    vong(11, 5, true);
    // mắt lẻ + mẩu gãy hình chữ C
    vong(3, 11);
    p(10, 11, 0);
    p(11, 11, 0);
    p(9, 12, 1);
    p(10, 13, 2);
  },
  /** Băng mỏng nứt: MẢNG băng liền (vài lỗ thủng thấy nền), mép trên-trái loé trắng, vết nứt SẪM toả từ một điểm lệch tâm + một nhánh phụ. */
  vet_bang_mong_nut(c, R, P) {
    mang(c, R, P.mau, { lo: 0.08, dom: 0.05, day: 1.15 });
    const nut = c.use(0x7f97b3);
    const [ox, oy] = [7 + Math.floor(R() * 3), 8 + Math.floor(R() * 2)];
    const ve = (x0, y0, x1, y1) => {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + ((x1 - x0) * i) / n);
        const y = Math.round(y0 + ((y1 - y0) * i) / n);
        if (c.has(x, y)) pt(c, nut, x, y, i > n * 0.6 ? 1 : 2); // chỉ nứt TRÊN băng, nhạt dần về đầu vết
      }
    };
    for (const [dx, dy] of [
      [5, -2],
      [-4, -3],
      [-5, 2],
      [3, 4],
    ])
      ve(ox, oy, ox + dx, oy + dy);
    ve(ox + 3, oy - 1, ox + 4, oy + 1);
    pt(c, P.trang, ox - 1, oy - 1, 0); // điểm loé cạnh tâm nứt
    pt(c, P.trang, ox + 2, oy - 3, 0);
  },
  /** Vỏ hạt khô (vỏ lột của Hạt tộc): một càng, chuỗi đốt đuôi có ngòi, mảnh giáp. */
  vo_hat_kho(c, R, P) {
    // càng: hình chữ C hở
    for (const [x, y, t] of [
      [3, 5, 0],
      [4, 4, 0],
      [5, 4, 1],
      [6, 5, 2],
      [3, 6, 1],
      [4, 7, 2],
      [5, 7, 2],
      [7, 4, 0],
      [7, 7, 1],
    ])
      pt(c, P.mau, x, y, t);
    // đuôi: năm đốt cong lên + ngòi
    for (let i = 0; i < 5; i++) {
      const x = 5 + i * 2;
      const y = 13 - Math.round((i * i) / 4.5);
      pt(c, P.mau, x, y, 0);
      pt(c, P.mau, x + 1, y, 1);
      pt(c, P.mau, x, y + 1, 2);
    }
    pt(c, P.mau, 14, 8, 0);
    pt(c, P.mau, 13, 7, 2);
    // mảnh giáp
    pt(c, P.mau, 11, 4, 1);
    pt(c, P.mau, 12, 4, 0);
    pt(c, P.mau, 12, 5, 2);
    void R;
  },
  /** Vệt cát gió xoáy: bốn gợn sóng, lưng sáng, chân đổ bóng tím chàm. */
  vet_cat_gio_xoay(c, R, P) {
    const bong = c.use(0x5a4a6a);
    for (let k = 0; k < 4; k++) {
      const y0 = 4 + k * 3;
      const x0 = 2 + (k % 2) * 2;
      const len = 9 + Math.floor(R() * 3);
      for (let i = 0; i < len; i++) {
        const y = y0 + Math.round(Math.sin((i + k * 2) / 2.2) * 1.1);
        pt(c, P.mau, x0 + i, y, i % 5 === 0 ? 1 : 0);
        if (i > 1 && i < len - 1 && i % 3) pt(c, bong, x0 + i, y + 1, 1);
      }
    }
  },
};

/** Vẽ một ô thảm. `mau` = màu biến thể (hex), `la` = màu lá nền của bản đồ. */
export function veTham({ loai, id, mau, la = 0x628048, seed }) {
  const fn = (loai === "khac" && id ? KHAC_THAM[id.split(".").pop()] : undefined) ?? LOAI[loai];
  if (!fn) throw new Error(`veTham: chưa có loại '${loai}'`);
  const c = new Canvas(N, N);
  // `bien` = số thứ tự biến thể (đuôi `#i` của seed): loại mà biến thể khác nhau về NÉT chứ không về màu (in nông / in sâu) đọc ở đây
  const bien = Number(String(seed).split("#")[1] ?? 0) || 0;
  const P = { mau: c.use(mau), la: c.use(la), nga: c.use(0xe8dcc0), trang: c.use(0xffffff), bien };
  fn(c, rng(seed), P);
  return c.finish();
}
export const LOAI_THAM = Object.keys(LOAI);
