// XÀ TỘC (rắn) TỰ LÀM (Ma Xà Hoang, #2556: Q-55..60). CHỜ DUYỆT: chỉ ra trang duyệt; game vẫn mượn khung `han_giao_au` ở atlas chính (bí danh của Thanh Xà) đổi màu qua `art`
// (`shared/src/game.ts`) cho tới khi người dùng tick T. Giữ ĐÚNG cỡ khung 64x64 và đường chân của hình đang mượn, quay sang PHẢI, hai nhịp.
import { bac, mix, sang, thang, Ve } from "../so-sanh-opus/ve.mjs";
import { co } from "./trum-vien-ho.mjs";

export const XA_NGAY = "2026-12-24";
const khung = { w: 64, h: 64, muon: "han_giao_au" };
/** `muon` / `nhuom`: hình đang mượn trong game (khớp `art` của `shared/src/game.ts`, test canh) để dựng ô "hiện tại" ở trang duyệt. */
export const XA_TU_LAM = {
  thanh_lan_mang: {
    ...khung,
    ma: "Q-55",
    ten: "Thanh Lân Mãng",
    nhuom: 0x5ab89a,
    long: 0x38a07c,
    bung: 0xd8ecc0,
    mat: 0xffe060,
    chu_thich:
      "Thanh Lân Mãng 64x64 x2 nhịp: mãng xanh dài uốn khúc, gai lưng và vảy cứng ánh ngọc, nhịp 2 rướn tới há miệng",
  },
  xa_tram: {
    ...khung,
    ma: "Q-56",
    ten: "Miếu Xà",
    nhuom: 0x7a8a5a,
    long: 0x788848,
    bung: 0xe0d0a0,
    mat: 0xffc040,
    chu_thich:
      "Miếu Xà 64x64 x2 nhịp: rắn thần làng thân to như cột đình dựng thẳng trên khúc cuộn, cổ buộc lụa đỏ, khói hương quấn quanh",
  },
  thanh_lan_xa: {
    ...khung,
    ma: "Q-57",
    ten: "Thanh Lân Xà",
    nhuom: 0x8ac8b8,
    long: 0x78c0c0,
    bung: 0xecf8f4,
    mat: 0x3060e0,
    chu_thich:
      "Thanh Lân Xà 64x64 x2 nhịp: rắn lam nhạt hai sừng nhú, ngoi lên từ mặt đầm lạnh, nhịp 2 phun sương giá",
  },
  bich_lan_xa: {
    ...khung,
    ma: "Q-58",
    ten: "Bích Lân Xà",
    nhuom: 0x3aaa7a,
    long: 0x18a850,
    bung: 0xd8e870,
    mat: 0xff5030,
    chu_thich:
      "Bích Lân Xà 64x64 x2 nhịp: rắn xanh biếc vắt mình trên thanh xà miếu gãy, chóp đuôi quấn nén hương tàn, nanh nhỏ độc",
  },
  xa_ma_mang: {
    ...khung,
    ma: "Q-59",
    ten: "Ma Xà Thủ",
    nhuom: 0x3a3a44,
    long: 0x3c3a50,
    bung: 0x8c7484,
    mat: 0xff3030,
    chu_thich:
      "Ma Xà Thủ 64x64 x2 nhịp: rắn đen bóng như sơn bạnh mang canh bãi, ba đốm lửa của ba ngôi miếu cháy lơ lửng quanh mình",
  },
  kim_lan_mang: {
    ...khung,
    ma: "Q-60",
    ten: "Kim Lân Mãng",
    nhuom: 0xd4a84a,
    long: 0xe0a430,
    bung: 0xfff0b8,
    mat: 0xe02820,
    chu_thich:
      "Kim Lân Mãng 64x64 x2 nhịp: thần sông vảy vàng, mào đỏ và râu dài, cuộn trên sóng nước cạnh sọ trâu cúng",
  },
};

/** Điểm trên đường Catmull-Rom qua `pts` (rất gần đều theo độ dài), kèm tiếp tuyến và độ dài cộng dồn. */
function duongCong(pts) {
  const P = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  const ds = [];
  let u = 0;
  for (let i = 0; i < pts.length - 1; i++)
    for (let j = 0; j < 16; j++) {
      const t = j / 16;
      const q = [0, 1].map((k) => {
        const [a, b, c, d] = [P(i - 1)[k], P(i)[k], P(i + 1)[k], P(i + 2)[k]];
        return (
          0.5 *
          (2 * b +
            (c - a) * t +
            (2 * a - 5 * b + 4 * c - d) * t * t +
            (3 * b - a - 3 * c + d) * t ** 3)
        );
      });
      ds.push(q);
    }
  ds.push([...pts[pts.length - 1]]);
  return ds.map((q, i) => {
    const a = ds[Math.max(0, i - 1)];
    const b = ds[Math.min(ds.length - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    if (i) u += Math.hypot(q[0] - a[0], q[1] - a[1]);
    return { x: q[0], y: q[1], tx: (b[0] - a[0]) / l, ty: (b[1] - a[1]) / l, u };
  });
}

/** Vẽ một khung (nhịp `buoc` 0 / 1) của loài `id`; trả `{ w, h, data }` RGBA. */
export function veXa(id, buoc) {
  const p = XA_TU_LAM[id];
  if (!p) throw new Error(`veXa: không có loài '${id}'`);
  const v = new Ve(p.w, p.h);
  const nhip = buoc % 2 === 1;
  const b = nhip ? 1 : 0;
  const L = thang(p.long, 6, { toi: 0x10142c, sang: 0xfffbe0, sau: 0.72, cao: 0.55 });
  const B = thang(p.bung, 4, { toi: 0x40304a, sang: 0xffffff, sau: 0.55 });
  const { chi, khoiV, chom } = co(v);

  /**
   * Một khúc thân rắn theo đường cong qua `pts`, bán kính từ `r0` tới `r1`. Mỗi điểm lấy tiết diện gần nhất nên thân giữ khối tròn.
   * `ben`: phía có dải bụng (+1 bên phải hướng đi, -1 bên trái, 0 không thấy bụng); `dom(u, s)` trả màu đốm lưng (hoặc null).
   */
  const khuc = (pts, r0, r1, { ben = 1, dom = null, toi = 0, bat = 0 } = {}) => {
    const ds = duongCong(pts);
    const dai = ds[ds.length - 1].u || 1;
    for (const them of [1, 0])
      for (let y = 0; y < v.h; y++)
        for (let x = 0; x < v.w; x++) {
          let gan = 1;
          let c = null;
          for (const d of ds) {
            const r = r0 + (r1 - r0) * (d.u / dai) + them;
            const nx = (x + 0.5 - d.x) / r;
            const ny = (y + 0.5 - d.y) / r;
            const d2 = nx * nx + ny * ny;
            if (d2 <= gan) {
              gan = d2;
              c = { nx, ny, r, d };
            }
          }
          if (!c) continue;
          if (them) {
            v.px(x, y, L[0]);
            continue;
          }
          const s = c.d.tx * c.ny - c.d.ty * c.nx;
          const u = c.d.u + bat;
          const l = sang(c.nx * 0.9, c.ny * 0.9) - toi;
          if (ben && s * ben > 0.42) {
            // dải bụng: vảy ngang thành từng đốt
            v.px(x, y, bac(B, l * 0.95 + (Math.floor(u) % 3 === 0 ? -0.28 : 0.1), x, y, 0));
            continue;
          }
          const mau = dom?.(u, s);
          if (mau != null) {
            v.px(x, y, mix(mau, L[0], Math.max(0, 0.55 - l * 0.7)));
            continue;
          }
          // vảy so le: ô thoi nhỏ, mép dưới mỗi vảy tối hơn một chút
          const o = (Math.floor(u / 2) + Math.floor((s + 1) * c.r * 0.5)) & 1;
          v.px(x, y, bac(L.slice(1), l + (o ? -0.07 : 0.07), x, y, 0.1));
        }
  };
  /** Nét sáng ánh vảy (điểm đơn) dọc lưng. */
  const anh = (ds, c) => {
    for (const [x, y] of ds) v.px(x, y, c);
  };
  /** Đầu rắn quay phải, nhìn hơi nghiêng: sọ dẹt, gờ mày, mõm tù. `ha` = độ há miệng (0 = ngậm), `luoi` = thè lưỡi. */
  const dau = (x, y, r, { ha = 0, luoi = false, nanh = 0xfffdf0 } = {}) => {
    if (ha) {
      // hàm dưới mở xuống, khoang miệng đỏ sẫm
      chi(x - r * 0.1, y + r * 0.55, r * 0.42, x + r * 1.15, y + r * 0.62 + ha, r * 0.24, B, {
        long: 0,
      });
      v.da(
        [
          [x + r * 0.1, y + r * 0.3],
          [x + r * 1.5, y + r * 0.4],
          [x + r * 1.25, y + r * 0.42 + ha],
          [x + r * 0.2, y + r * 0.55 + ha * 0.4],
        ],
        0x7c1428,
      );
    } else chi(x, y + r * 0.42, r * 0.5, x + r * 1.15, y + r * 0.5, r * 0.32, B, { long: 0 });
    if (luoi) {
      const lx = Math.round(x + r * 1.6);
      const ly = Math.round(y + r * 0.5 + ha * 0.4);
      v.net(lx - 2, ly, lx + 2, ly, 0xf03850);
      v.px(lx + 3, ly - 1, 0xf03850);
      v.px(lx + 3, ly + 1, 0xf03850);
    }
    khoiV(x - r * 0.1, y, r * 0.98, r * 0.78, L.slice(1), { long: 0, lech: 0.04 });
    chi(x + r * 0.25, y + r * 0.02, r * 0.62, x + r * 1.15, y + r * 0.2, r * 0.4, L.slice(1), {
      long: 0,
      vien: false,
      lech: 0.06,
    });
    // môi trên: vệt nhạt dọc mép
    v.net(x + r * 0.1, y + r * 0.52, x + r * 1.4, y + r * 0.5, L[1]);
    v.px(x + r * 1.32, y + r * 0.06, L[0]); // lỗ mũi
    if (ha)
      for (const k of [0.75, 1.3])
        v.chunhat(
          Math.round(x + r * k),
          Math.round(y + r * 0.62),
          Math.round(x + r * k),
          Math.round(y + r * 0.62) + 1,
          () => nanh,
        );
    // mắt khe dọc dưới gờ mày
    const ex = Math.round(x + r * 0.36);
    const ey = Math.round(y - r * 0.16);
    v.chunhat(ex - 1, ey - 1, ex + 1, ey + 1, () => p.mat);
    v.net(ex, ey - 1, ex, ey + 1, 0x140c18);
    v.px(ex - 1, ey - 1, 0xffffff);
    v.net(ex - 2, ey - 2, ex + 2, ey - 1, L[0]);
    v.px(ex - 2, ey, L[1]);
    v.px(ex, ey + 2, L[1]);
  };
  /** Một vòng cuộn dẹt: nửa sau vẽ trước, nửa trước đè lên. */
  const vong = (cx, cy, rx, ry, r, opt = {}) => {
    const cung = (a0, a1) =>
      Array.from({ length: 9 }, (_, i) => {
        const a = ((a0 + ((a1 - a0) * i) / 8) * Math.PI) / 180;
        return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      });
    khuc(cung(360, 180), r * 0.92, r * 0.92, { ...opt, ben: 0, toi: 0.22 });
    khuc(cung(180, 0), r, r, { ...opt, ben: 0 });
  };

  if (id === "thanh_lan_mang") {
    v.bong(30, 56, 26, 3, 85);
    const x = nhip ? 3 : 0;
    const ngoc = 0xa8f8d8;
    const gai = (ds) => {
      for (const [gx, gy, dx, dy] of ds) {
        chom(gx, gy, dx * 1.3, dy * 1.3, 5, L[0]);
        chom(gx, gy, dx, dy, 3.4, ngoc);
      }
    };
    // đuôi, khúc uốn sau, khúc uốn trước rồi cổ
    khuc(
      [
        [4, 45 - b * 2],
        [8, 52],
        [16, 51],
        [22, 41 + b * 2],
      ],
      1.2,
      5.6,
    );
    gai([
      [16, 36 + b * 2, -3, -4],
      [22, 32 + b * 2, -1, -5],
      [29, 34 + b * 2, 2, -5],
    ]);
    khuc(
      [
        [18, 48],
        [21, 40 + b * 2],
        [28, 38 + b * 2],
        [33, 47],
        [39 + x * 0.5, 50],
      ],
      5.4,
      6.6,
      { bat: 18 },
    );
    gai([
      [39 + x, 36, -4, -3],
      [41 + x, 29, -4, -3],
    ]);
    khuc(
      [
        [36, 49.6],
        [43 + x * 0.6, 47],
        [44 + x, 37],
        [46 + x, 29 + b],
      ],
      6.6,
      5.6,
      { bat: 40 },
    );
    dau(47 + x, 25 + b, 7, { ha: nhip ? 5 : 0, luoi: !nhip });
    // ánh ngọc trên vảy, đổi chỗ theo nhịp
    anh(
      nhip
        ? [
            [20, 41],
            [28, 36],
            [44, 40],
          ]
        : [
            [18, 43],
            [25, 35],
            [41, 38],
          ],
      0xf0fff8,
    );
  }

  if (id === "xa_tram") {
    v.bong(30, 56, 27, 3.2, 90);
    const dom = (u, s) => (Math.abs(s + 0.25) < 0.34 && u % 9 < 3.4 ? 0x4c5428 : null);
    khuc(
      [
        [54, 42],
        [58, 49],
        [48, 52],
      ],
      1.2,
      5,
      { ben: 0 },
    );
    vong(28, 46, 17, 4.6, 7, { dom });
    // thân dựng như cột đình
    khuc(
      [
        [24, 46],
        [21, 38],
        [22.5 + b, 27],
        [28 + b, 18],
      ],
      9.4,
      8,
      { dom, bat: 4 },
    );
    dau(33 + b, 14.4 + b * 0.6, 9, { luoi: nhip });
    // lụa đỏ buộc cổ, hai dải buông
    for (const [i, c] of [0x8c1420, 0xe03838, 0xc02430].entries())
      v.net(15 + b, 25 + i, 32 + b, 30 + i, c);
    for (const [dx, k] of [
      [0, 9],
      [3, 7],
    ])
      for (let i = 0; i < k; i++) {
        const tx = Math.round(31 + dx + Math.sin(i * 0.8 + b * 2) * 0.9);
        v.px(tx, 31 + i, 0xe03838);
        v.px(tx + 1, 31 + i, 0x9c1828);
      }
    khoiV(32.5 + b, 31, 2, 1.8, [0x8c1420, 0xe03838, 0xff7868], { long: 0 });
    // khói hương: ba dải bán trong suốt trôi lên, lệch pha theo nhịp
    for (const [x0, y0, y1, pha] of [
      [8, 46, 8, 0],
      [49, 44, 16, 2.1],
      [57, 38, 6, 4.2],
    ])
      for (let y = y0; y > y1; y--) {
        const t = (y0 - y) / (y0 - y1);
        const x = x0 + Math.sin(y * 0.26 + pha + b * 1.6) * (1 + t * 2.6);
        const a = Math.round(190 * (1 - t * 0.75));
        v.hoa(x, y, 0xf4f0e4, a);
        v.hoa(x + 1, y, 0xd8d4d0, Math.round(a * 0.6));
      }
  }

  if (id === "thanh_lan_xa") {
    // mặt đầm: elip nước nhiều lớp gợn, thân ngoi lên hai khúc
    const N = [0x143c5c, 0x24648c, 0x3c8cb4, 0x88d0e8];
    v.elip(31, 50, 28.5, 6.6, (x, y, nx, ny) =>
      nx * nx + ny * ny > 0.86 ? N[1] : bac(N, 0.32 + ny * 0.16, x, y),
    );
    const dom = (u, s) => (Math.abs(s) < 0.62 && u % 6 < 1.6 ? 0x3c8ca0 : null);
    khuc(
      [
        [7, 47],
        [9, 39 - b],
        [13.5, 37 - b],
        [16, 41],
        [17, 49],
      ],
      1.2,
      4.4,
      { dom, ben: -1 },
    );
    khuc(
      [
        [20, 50],
        [23, 40 + b],
        [29, 38 + b],
        [33, 43],
        [34, 51],
      ],
      5,
      5.4,
      { dom, bat: 20 },
    );
    khuc(
      [
        [40, 51],
        [36.5, 42],
        [38, 32 + b],
        [43, 25 + b],
      ],
      6.4,
      5.4,
      { dom, bat: 44 },
    );
    // hai sừng nhú
    for (const [sx, c] of [
      [45, B[1]],
      [41, B[3]],
    ]) {
      chom(sx, 18.5 + b, -5.6, -5.6, 4.8, L[0]);
      chom(sx, 18 + b, -4.4, -4.2, 3.2, c);
    }
    dau(45, 22 + b, 7.2, { ha: nhip ? 4 : 0 });
    // nước trước che chân khúc thân, vòng gợn quanh chỗ ngoi
    v.elip(31, 53, 25, 3.4, (x, y, nx, ny) => bac(N, 0.42 + ny * 0.2, x, y));
    for (const [gx, gy, gr] of [
      [8, 49, 5],
      [18, 50, 6],
      [27, 51, 8],
      [38, 51, 9],
    ])
      for (let i = -gr; i <= gr; i++) {
        const y = gy + Math.round(Math.sqrt(1 - (i / (gr + 0.5)) ** 2) * 1.8);
        if ((i + gx + b * 2) % 5) v.px(gx + i, y, N[3]);
      }
    if (nhip)
      // sương giá phun ra trước miệng
      for (const [sx, sy, sr] of [
        [55, 32, 2.4],
        [57.5, 36, 3.2],
        [55, 41, 3.8],
        [49, 44, 3],
      ])
        for (let y = -4; y <= 4; y++)
          for (let x = -4; x <= 4; x++) {
            const d = Math.hypot(x, y);
            if (d <= sr) v.hoa(sx + x, sy + y, 0xe4fbff, d < sr * 0.55 ? 210 : 120);
          }
    // tinh thể lạnh lơ lửng: chữ thập nhỏ
    for (const [x, y] of nhip
      ? [
          [58, 24],
          [26, 27],
          [8, 30],
        ]
      : [
          [58, 36],
          [26, 31],
          [6, 27],
        ]) {
      v.px(x, y, 0xffffff, 235);
      for (const [i, j] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ])
        v.hoa(x + i, y + j, 0xa8e8ff, 150);
    }
  }

  if (id === "bich_lan_xa") {
    v.bong(31, 56, 28, 2.8, 85);
    // thanh xà miếu gãy, còn vết sơn đỏ
    const G = [0x2c1a1c, 0x5c3428, 0x8c5436, 0xb87c50];
    v.da(
      [
        [4, 46],
        [59, 45],
        [61, 48],
        [58, 50],
        [60, 54],
        [5, 55],
        [2, 51],
        [5, 49],
      ],
      (x, y) => G[y < 47 ? 3 : y > 52 ? 1 : (x * 7 + y * 13) % 11 < 2 ? 1 : 2],
    );
    for (const x0 of [9, 50])
      v.chunhat(x0, 46, x0 + 4, 54, (x, y) => (y < 48 ? 0xd84838 : y > 52 ? 0x701c20 : 0xa82c2c));
    const dom = (u, s) => (Math.abs(s + 0.1) < 0.3 && u % 7 < 2.6 ? 0xc8f060 : null);
    // đuôi dựng bên trái quấn nén hương
    khuc(
      [
        [22, 46],
        [15, 43],
        [11, 35],
        [13, 27 + b],
      ],
      4.4,
      2,
      { dom, ben: 0 },
    );
    v.net(12, 27, 15, 12, 0x5c2430);
    v.net(13, 27, 16, 12, 0xc84848);
    khuc(
      [
        [13, 28 + b],
        [17, 25 + b],
        [15, 21 + b],
        [10, 21 + b],
        [11, 17 + b],
      ],
      2,
      0.9,
      { ben: 0 },
    );
    v.chunhat(15, 10, 16, 11, () => (nhip ? 0xfff0a0 : 0xff8030));
    for (let y = 8; y > 1; y--)
      v.hoa(15.5 + Math.sin(y * 0.9 + b * 2.4) * 1.6, y, 0xe8e4e0, 60 + y * 18);
    // ba khúc vắt qua xà, buông xuống mặt trước
    vong(30, 40, 12.5, 4, 5, { dom });
    khuc(
      [
        [40, 40],
        [44, 45],
        [42, 51],
        [36, 51],
      ],
      5,
      4.4,
      { dom, ben: -1 },
    );
    khuc(
      [
        [24, 39],
        [25, 31],
        [33, 29 + b],
        [39, 25 + b],
      ],
      5.6,
      4.8,
      { dom, bat: 3 },
    );
    dau(43, 22 + b, 7, { ha: nhip ? 5.4 : 2.6, nanh: 0xf4ffb0 });
    // giọt độc rơi từ nanh, bốc hơi trên xà
    const gy = nhip ? 40 : 33;
    for (const [x, y] of [
      [52, gy],
      [48, gy + 4],
    ]) {
      v.px(x, y, 0xb0ff40);
      v.px(x, y + 1, 0x70d820);
    }
  }

  if (id === "xa_ma_mang") {
    v.bong(30, 56, 25, 3.2, 100);
    khuc(
      [
        [57, 40 + b],
        [59, 47],
        [50, 52],
        [40, 51],
      ],
      1.1,
      5,
      { ben: 0 },
    );
    vong(28, 47, 15, 4.4, 6.2);
    vong(28, 40, 9.5, 3.2, 5.4);
    khuc(
      [
        [26, 41],
        [23, 34],
        [25, 26 + b],
        [30, 19 + b],
      ],
      6.4,
      5.4,
    );
    // mang bạnh hai bên cổ, mặt trong đỏ sẫm có vân mắt
    const rong = nhip ? 1.12 : 1;
    khoiV(29.5, 25 + b, 13 * rong, 11, L.slice(1), { long: 0 });
    khoiV(31, 26 + b, 8 * rong, 8.6, [0x30101c, 0x581828, 0x882838, 0xb04448], { long: 0 });
    for (let y = 20; y < 34; y += 3) v.net(27, y + b, 36, y + 1 + b, 0x40141f);
    dau(33, 17 + b, 7.6, { ha: nhip ? 4 : 0, luoi: true });
    // ánh sơn: vệt sáng sắc cạnh trên khúc cuộn và mang
    for (const [x0, y0, k] of [
      [15, 47, 6],
      [31, 50, 7],
      [21, 40, 5],
      [18, 21 + b, 0],
    ]) {
      v.net(x0, y0, x0 + k, y0 + (k > 5 ? 1 : 0), 0xc8d0f0);
      if (!k) v.net(x0, y0, x0 + 1, y0 - 4, 0xc8d0f0);
    }
    // ba đốm lửa miếu cháy
    for (const [x, y, k] of [
      [8, 27, 0],
      [56, 27, 1],
      [7, 10, 1],
    ]) {
      const d = (k + b) % 2;
      const cy = y - d * 2;
      for (let j = -5; j <= 4; j++)
        for (let i = -4; i <= 4; i++) {
          const q = Math.hypot(i, j * 0.85);
          if (q <= 4) v.hoa(x + i, cy + j, 0xff5020, q < 2.8 ? 130 : 60);
        }
      chom(x + 0.5, cy + 2.6, d ? 1 : -1, -7, 5, 0xe83818);
      v.elip(x + 0.5, cy + 1.6, 2.4, 2.2, () => 0xff8028);
      v.elip(x + 0.5, cy + 2, 1.3, 1.5, () => 0xfff0a0);
    }
  }

  if (id === "kim_lan_mang") {
    const N = [0x18406c, 0x2868a0, 0x4898c8, 0xc8f0ff];
    v.elip(31, 52, 28.5, 4.8, (x, y, _nx, ny) => bac(N, 0.34 + ny * 0.16, x, y));
    const dom = (u, s) => (Math.abs(s) < 0.2 && u % 6 < 2 ? 0xfff4b0 : null);
    khuc(
      [
        [57, 34 - b],
        [58, 42],
        [52, 48],
        [42, 49],
      ],
      1.4,
      5.6,
      { ben: 0, dom },
    );
    // vây đuôi đỏ
    for (const [dx, dy] of [
      [-4, -6],
      [0, -8],
      [3, -5],
    ])
      chom(57, 36 - b, dx, dy, 3.4, dx ? 0xc02c20 : 0xf06030);
    vong(33, 44.6, 15, 4.4, 6.4, { dom });
    vong(32, 38, 10, 3.4, 5.8, { dom });
    khuc(
      [
        [29, 39],
        [25, 31],
        [27, 23 + b],
        [33, 17 + b],
      ],
      7,
      6,
      { dom },
    );
    // mào đỏ dọc gáy
    for (const [x, y, dx, dy] of [
      [19, 31, -6, -1],
      [20, 25, -7, -3],
      [23, 19, -6, -6],
      [28, 13, -4, -7],
    ]) {
      chom(x + 1, y + b, dx * 1.15, dy * 1.15 - 0.4, 7, 0x701418);
      chom(x + 1, y + b, dx, dy, 5, 0xe04028);
      chom(x + 1, y + b, dx * 0.7, dy * 0.7, 2.4, 0xff9850);
    }
    dau(36, 14.6 + b, 8, { ha: nhip ? 4.4 : 0 });
    // râu dài uốn theo nhịp
    for (const [k, c] of [
      [0, 0xfff0b0],
      [1, 0xd89028],
    ])
      for (let i = 0; i < 8; i++)
        v.px(
          47 + i * (k ? 0.1 : 0.7) - k * 2,
          19 + b + k + i * 1.1 + Math.sin(i * 0.7 + b * 2) * 1.4,
          c,
        );
    // sóng trước: ngọn sóng cuộn đổi pha
    v.elip(31, 54, 26, 2.6, (x, y, _nx, ny) => bac(N, 0.42 + ny * 0.2, x, y));
    for (let x = 5; x < 59; x++) {
      const y = 52.6 + Math.sin(x * 0.55 + b * Math.PI) * 1.5;
      v.px(x, y, N[3]);
      v.px(x, y + 1, N[2]);
    }
    // sọ trâu cúng nổi bên trái: hai sừng cong, hai hốc mắt
    const S = [0x5c4c48, 0xb8a890, 0xe8dcc4, 0xfffaf0];
    const sy = 46 + b;
    for (const h of [-1, 1]) {
      chi(12 + h * 3, sy - 2, 1.5, 12 + h * 7, sy - 5, 1.1, S.slice(0, 3), { long: 0 });
      chi(12 + h * 7, sy - 5, 1.1, 12 + h * 6, sy - 9, 0.5, S.slice(0, 3), { long: 0 });
    }
    khoiV(12, sy, 3.8, 3.4, S, { long: 0, lech: 0.15 });
    khoiV(12, sy + 4, 2.4, 3, S, { long: 0, lech: 0.1, vien: false });
    for (const h of [-2, 1]) v.chunhat(12 + h, sy, 12 + h, sy + 1, () => 0x201018);
  }

  // cắt phẳng mép dưới (đỉnh khối tròn hay lòi một núm) để hàng chân đều nhau, gần khung đang mượn (~56)
  for (let y = 57; y < p.h; y++)
    for (let x = 0; x < p.w; x++) if (v.s.alpha(x, y) === 255) v.s.set(x, y, 0, 0);
  v.vien(mix(p.long, 0x08040c, 0.86), { dam: 0.8 });
  return { w: v.w, h: v.h, data: v.s.data };
}
