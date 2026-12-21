// Hạt tộc TỰ LÀM của U Hồn Điện (lô 1 của 137 mã GIU, mục 89, #2378: Q-31..36). CHỜ DUYỆT: chỉ ra trang duyệt, game vẫn dùng `drawHat` (gói `atlas:hop_the`)
// cho tới khi người dùng tick T. Giữ ĐÚNG cỡ khung + đường chân của hình đang dùng: hệ toạ độ gốc 96x68 nhân hệ số `k` của từng loài
// (như `HAT_TOC` trong gen-assets.mjs), chân chạm y ≈ 64k, đầu / càng quay sang PHẢI, hai nhịp đi.
// Khác bản đang dùng (một dáng chung, khác màu): mỗi loài một DÁNG nhận ra theo tên (thân, càng, đuôi, phụ kiện), khối có bóng (sáng trên-trái), viền tối chọn lọc.
import { bac, mix, sang, thang, Ve } from "../so-sanh-opus/ve.mjs";

/**
 * Mỗi loài: cỡ khung game (`w`, `h`), hệ số `k`, bảng màu gốc `vo` (vỏ), `bung` (bụng), `mat` (mắt), dáng: `than` (bán trục thân), `cang` (cỡ càng),
 * `dot` (số đốt đuôi), `duoi` (độ vươn đuôi), và `net` (nét riêng: cat / mat_na / giap / huyet / cuu / doc).
 */
export const HAT_TU_LAM = {
  sa_hat: {
    ma: "Q-31",
    w: 69,
    h: 49,
    k: 0.72,
    vo: 0xc9a05a,
    bung: 0xf0dca8,
    mat: 0x2a1a10,
    than: [17, 6.5],
    cang: 0.8,
    dot: 5,
    duoi: 1,
    net: "cat",
    chu_thich:
      "Sa Hạt 69x49 x2 nhịp: bọ cạp cát nhỏ thân thon vàng cát, càng mảnh, đuôi năm đốt, vệt cát tung sau chân",
  },
  me_hat_ve: {
    ma: "Q-32",
    w: 73,
    h: 52,
    k: 0.76,
    vo: 0x8a6a4a,
    bung: 0xd8c4a0,
    mat: 0xd8e0ff,
    than: [18, 7.5],
    cang: 1,
    dot: 5,
    duoi: 1,
    net: "mat_na",
    chu_thich:
      "Mê Hạt Vệ 73x52 x2 nhịp: bọ cạp nâu canh mộ đội MẶT NẠ XƯƠNG trắng hốc mắt lam, hàng gai xương trên lưng, dải vải tang rách",
  },
  thiet_giap_hat: {
    ma: "Q-33",
    w: 96,
    h: 68,
    k: 1,
    vo: 0x5a5f6a,
    bung: 0xb4a07a,
    mat: 0xffb040,
    than: [20, 9],
    cang: 1.55,
    dot: 5,
    duoi: 0.95,
    net: "giap",
    chu_thich:
      "Thiết Giáp Hạt 96x68 x2 nhịp: bọ cạp bọc giáp tấm sắt có đinh tán và vệt gỉ, CÀNG RẤT TO, đuôi dày, mắt cam",
  },
  huyet_vi_hat: {
    ma: "Q-34",
    w: 83,
    h: 58,
    k: 0.86,
    vo: 0x6e5236,
    bung: 0xd0b088,
    mat: 0xff5a4a,
    than: [18, 7.5],
    cang: 1,
    dot: 5,
    duoi: 1.05,
    net: "huyet",
    chu_thich:
      "Huyết Vĩ Hạt 83x58 x2 nhịp: thân nâu sẫm, ĐUÔI ĐỎ MÁU rực dần về ngòi, giọt máu nhỏ dưới ngòi, mắt đỏ",
  },
  cuu_tiet_hat: {
    ma: "Q-35",
    w: 106,
    h: 75,
    k: 1.1,
    vo: 0x9a7a3a,
    bung: 0xe8d098,
    mat: 0xffe070,
    than: [19, 8],
    cang: 1.05,
    dot: 9,
    duoi: 1.25,
    net: "cuu",
    chu_thich:
      "Cửu Tiết Hạt 106x75 x2 nhịp: bọ cạp vàng đồng, đuôi CHÍN ĐỐT cong rất cao (đốt có vành sáng), bụi cát cuộn dưới chân",
  },
  thien_doc_hat: {
    ma: "Q-36",
    w: 88,
    h: 63,
    k: 0.92,
    vo: 0x5a4a6a,
    bung: 0xc0b0d4,
    mat: 0xe0a0ff,
    than: [18, 8],
    cang: 0.95,
    dot: 5,
    duoi: 1,
    net: "doc",
    chu_thich:
      "Thiên Độc Hạt 88x63 x2 nhịp: thân tím, túi độc phát sáng trên lưng, ngòi nhỏ giọt độc tím, sương độc quanh miệng",
  },
};

const NGAY = "2026-12-21";
export const HAT_NGAY = NGAY;

/** Vẽ một khung (nhịp `buoc` 0 / 1) của loài `id`; trả `{ w, h, data }` RGBA (chép sang Surface nào cũng được). */
export function veHat(id, buoc) {
  const p = HAT_TU_LAM[id];
  if (!p) throw new Error(`veHat: không có loài '${id}'`);
  const k = p.k;
  const v = new Ve(p.w, p.h);
  const X = (x) => x * k;
  const Y = (y) => y * k;
  const nhip = buoc % 2 === 1;
  const nay = nhip ? 1 : 0; // thân nhún 1 điểm gốc
  const R = thang(p.vo, 5, { toi: 0x140c10, sang: 0xfff0d0 });
  const B = thang(p.bung, 4, { toi: 0x2a1c14, sang: 0xfffaf0 });
  const xa = (c) => mix(c, 0x140c10, 0.35); // phía xa tối hơn

  /** Elip khối có bóng (pháp tuyến -> bậc thang màu), toạ độ gốc. */
  const khoi = (cx, cy, rx, ry, ramp, { lech = 0, tat = 0 } = {}) =>
    v.elip(X(cx), Y(cy), Math.max(0.8, rx * k), Math.max(0.8, ry * k), (x, y, nx, ny) =>
      bac(ramp, Math.max(0, Math.min(1, sang(nx, ny) + lech - tat)), x, y),
    );
  /** Nét dày (toạ độ gốc) bằng chuỗi chấm tròn. */
  const net = (x0, y0, x1, y1, day, c) => {
    const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * k * 1.5));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = X(x0 + (x1 - x0) * t);
      const y = Y(y0 + (y1 - y0) * t);
      const r = Math.max(0.5, (day * k) / 2);
      for (let dy = -r; dy <= r; dy += 0.5)
        for (let dx = -r; dx <= r; dx += 0.5)
          if (dx * dx + dy * dy <= r * r) v.px(x + dx, y + dy, c);
    }
  };

  // --- bóng đổ
  v.bong(X(48), Y(64.4), 30 * k * (p.cang > 1.3 ? 1.1 : 1), 2.6 * k + 0.4, 80);
  if (p.net === "cat" || p.net === "cuu") {
    // vệt cát / bụi cuộn sau chân (bán trong suốt nhẹ, chỉ chỗ trống)
    for (let i = 0; i < 7; i++) {
      const x = X(14 + i * 4 + (nhip ? 2 : 0));
      const y = Y(62 - (i % 3) * 1.6);
      v.bong(x, y, (2.2 - i * 0.18) * k + 0.6, 1.1 * k + 0.4, 70, mix(p.bung, 0xffffff, 0.2));
    }
  }

  const tx = 40; // tâm thân (gốc)
  const ty = 47 + nay;
  const [trx, try_] = p.than;

  /** Chân thú đốt: gốc ở hông thân, khớp gối nhô lên-ra, bàn chân chạm đất; `huong` < 0 choãi ra sau, > 0 ra trước. */
  const chan = (gx, gy, huong, buocChan, c0, c1, day) => {
    const gox = gx + huong * 6;
    const goy = ty - try_ * 0.9;
    const bx = gx + huong * 11 + buocChan;
    net(gx, gy, gox, goy, day, c0);
    net(gox, goy, bx, 63.6, day * 0.8, c1);
  };
  // --- chân phía XA (4 chiếc, tối), lệch pha với chân gần
  for (let i = 0; i < 4; i++) {
    const huong = (i - 1.5) * 0.9 + 0.2;
    const buocChan = (i % 2 === 0) === nhip ? 1.5 : -1.5;
    chan(tx - 5 + i * 5, ty, huong, buocChan, xa(R[1]), xa(R[0]), 1.8);
  }

  // --- đuôi: ỐNG liền theo đường cong Bézier từ đuôi thân vòng lên cao rồi ra trước, rãnh tối chia đốt, ngòi (đốt độc) chĩa xuống phía trước
  const dot = p.dot;
  const vuon = p.duoi;
  const sway = nhip ? 1 : 0;
  const P = [
    [tx - trx + 3, ty - 2],
    [tx - trx - 15, ty - 8],
    [tx - trx - 8 + sway, ty - 40 * vuon],
    [tx + 3 + sway, ty - 29 * vuon],
  ];
  const bez = (t) => {
    const u = 1 - t;
    const w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
    return [0, 1].map((j) => w.reduce((a, wi, i) => a + wi * P[i][j], 0));
  };
  const rOng = (t) => (3.8 - t * 1.1) * (p.net === "giap" ? 1.3 : 1) * (dot > 6 ? 0.82 : 1);
  const mauDot = (t) =>
    p.net === "huyet"
      ? thang(mix(p.vo, 0xc0202c, 0.2 + t * 0.8), 5, { toi: 0x1c0808, sang: 0xffd0c0 })
      : R;
  const SO = 90;
  for (let i = 0; i <= SO; i++) {
    const t = i / SO;
    const [x, y] = bez(t);
    khoi(x, y, rOng(t), rOng(t), mauDot(t), { lech: 0.05 });
  }
  // rãnh đốt: đường tối ngang ống ở mỗi khớp + vành sáng ngay sau (Cửu Tiết: vành vàng rõ)
  for (let i = 1; i < dot; i++) {
    const t = i / dot;
    const [x, y] = bez(t);
    const [x2, y2] = bez(Math.min(1, t + 0.01));
    let qx = -(y2 - y);
    let qy = x2 - x;
    const l = Math.hypot(qx, qy) || 1;
    qx /= l;
    qy /= l;
    const r = rOng(t);
    for (let d = -r + 0.4; d <= r - 0.4; d += 0.4) {
      v.px(X(x + qx * d), Y(y + qy * d), mauDot(t)[0]);
      // Cửu Tiết: vành vàng sáng ngay sau rãnh (đốt nối đốt đọc rõ chín khúc)
      if (p.net === "cuu" && d < 0) v.px(X(x + qx * d) + 1, Y(y + qy * d), 0xf0d890);
    }
  }
  // ngòi
  const [nx, ny] = bez(1);
  const ngoi =
    p.net === "huyet" ? 0xd02a36 : p.net === "doc" ? 0xb060e0 : mix(p.vo, 0x2a1a10, 0.45);
  khoi(nx + 1.6, ny + 2.6, 3.4, 2.8, thang(ngoi, 4, { toi: 0x140810, sang: 0xffe0f0 }));
  net(nx + 3.4, ny + 4.2, nx + 5.6, ny + 8, 1.4, mix(ngoi, 0x140810, 0.4));
  if (p.net === "huyet") {
    v.px(X(nx + 5.8), Y(ny + 10.4), 0xd02a36);
    v.px(X(nx + 5.8), Y(ny + 11.6), 0xa01a26);
  }
  if (p.net === "doc") {
    v.px(X(nx + 5.8), Y(ny + 10.4), 0xc880f0);
    v.px(X(nx + 6.2), Y(ny + 12.8), 0xb060e0);
  }

  // --- thân (bụng đốt) + đầu ngực
  khoi(tx, ty, trx, try_, R);
  // đốt lưng: rãnh tối dọc + mép sáng trước rãnh
  for (let i = 1; i < 5; i++) {
    const sx = tx - trx + (i * 2 * trx) / 5;
    for (let yy = -try_ + 1.2; yy < try_ * 0.55; yy += 0.5) {
      const ex = Math.sqrt(Math.max(0, 1 - (yy / try_) ** 2));
      if (ex < 0.3) continue;
      v.px(X(sx), Y(ty + yy), R[0]);
      v.px(X(sx) + 1, Y(ty + yy), mix(R[3], R[2], 0.3));
    }
  }
  // bụng sáng dưới thân
  khoi(tx + 1, ty + try_ * 0.55, trx * 0.85, try_ * 0.35, B, { lech: 0.15 });
  khoi(tx + trx + 3, ty - 0.5, 6.5, try_ * 0.9, R, { lech: 0.05 }); // đầu ngực

  if (p.net === "giap") {
    // tấm giáp sắt: viền sáng trên, đinh tán, vệt gỉ
    for (let i = 0; i < 5; i++) {
      const sx = tx - trx + 3 + i * 8;
      v.px(X(sx), Y(ty - try_ + 2), 0xd8dee4);
      v.px(X(sx + 4), Y(ty - try_ + 3.4), 0xd8dee4);
      v.px(X(sx + 2), Y(ty - 1), 0xa8583a);
      v.px(X(sx + 2.6), Y(ty), 0x8a4428);
    }
  }
  if (p.net === "doc") {
    // ba túi độc phát sáng trên lưng
    for (const [ox, r] of [
      [-8, 2.6],
      [0, 3],
      [8, 2.4],
    ])
      khoi(
        tx + ox,
        ty - try_ + 1,
        r,
        r * 0.8,
        thang(0xb070f0, 4, { toi: 0x3a1050, sang: 0xf8e0ff }),
        { lech: 0.15 },
      );
  }
  if (p.net === "mat_na") {
    // gai xương dọc lưng
    for (let i = 0; i < 4; i++) {
      const sx = tx - 10 + i * 6;
      net(sx, ty - try_ + 0.6, sx - 1.2, ty - try_ - 3.4, 1.4, 0xe8e0cc);
    }
    // dải vải tang rách buông bên hông
    net(tx - 4, ty + 1, tx - 6, ty + 9, 2.2, 0x4a3a5a);
    net(tx - 1, ty + 2, tx - 1.6, ty + 8, 1.6, 0x5a4a6a);
  }

  // --- chân phía GẦN (4 chiếc, sáng hơn), lệch pha với chân xa
  for (let i = 0; i < 4; i++) {
    const huong = (i - 1.5) * 1.05;
    const buocChan = (i % 2 === 0) === nhip ? -1.5 : 1.5;
    chan(tx - 7 + i * 5.4, ty + try_ * 0.3, huong, buocChan, R[2], R[1], 2.1);
  }

  // --- càng: cánh tay từ đầu ngực vươn ra trước, kìm (thân kìm phồng + hai ngón) mở / khép theo nhịp
  const hx = tx + trx + 5;
  const cg = p.cang;
  const mo = nhip ? 1.2 : 0;
  for (const [phia, sau] of [
    [-1, true],
    [1, false],
  ]) {
    const oy = phia * 4 * cg;
    const ramp = sau ? R.map(xa) : R;
    const cgx = sau ? cg * 0.85 : cg;
    const CG = cgx;
    const ax = hx + 5 * CG;
    const ay = ty - 2 + oy;
    net(hx - 2, ty + 0.5, ax, ay, 2.6 * Math.min(CG, 1.3), ramp[2]);
    const kx = ax + 5 * CG;
    const ky = ay - 1.5 * CG;
    khoi(kx, ky, 4.4 * CG, 2.8 * CG, ramp, { lech: 0.2 });
    // hai ngón kìm
    net(
      kx + 3.4 * CG,
      ky - 1.4 * CG,
      kx + 7 * CG,
      ky - (2.6 + mo) * CG,
      2 * Math.min(CG, 1.3),
      ramp[3],
    );
    net(
      kx + 3.4 * CG,
      ky + 1.2 * CG,
      kx + 6.6 * CG,
      ky + (1.2 + mo) * CG,
      1.8 * Math.min(CG, 1.3),
      ramp[2],
    );
    if (p.net === "giap" && !sau) {
      v.px(X(kx - 1), Y(ky - 2 * CG), 0xd8dee4);
      v.px(X(kx + 2), Y(ky - 2.4 * CG), 0xd8dee4);
    }
  }

  // --- mặt: mắt sáng hai chấm trên đầu ngực / mặt nạ xương
  const mx = tx + trx + 5;
  const my = ty - try_ * 0.55;
  if (p.net === "mat_na") {
    khoi(mx - 0.5, my + 1.4, 6.4, 5.2, thang(0xe8e0cc, 4, { toi: 0x5a5040, sang: 0xffffff }), {
      lech: 0.15,
    });
    for (const ox of [-2, 1.6]) {
      v.px(X(mx + ox), Y(my + 0.6), 0x1a1420);
      v.px(X(mx + ox) + 1, Y(my + 0.6), p.mat);
    }
    v.px(X(mx), Y(my + 3.4), 0x5a5040);
    v.px(X(mx) + 1, Y(my + 3.4), 0x5a5040);
  } else {
    v.px(X(mx), Y(my), p.mat);
    v.px(X(mx) + 1, Y(my), p.mat);
    v.px(X(mx) + 1, Y(my) - 1, mix(p.mat, 0xffffff, 0.5));
    v.px(X(mx - 3), Y(my + 0.4), mix(p.mat, 0x000000, 0.25));
  }
  if (p.net === "doc") {
    // sương độc quanh miệng
    for (const [ox, oy] of [
      [6, 2],
      [8, -1],
      [10, 3],
      [7, 5],
    ])
      v.hoa(X(mx + ox), Y(my + oy), 0xc890f0, 150);
  }

  v.vien(mix(p.vo, 0x0c0608, 0.85), { dam: 0.8 });
  return { w: v.w, h: v.h, data: v.s.data };
}
