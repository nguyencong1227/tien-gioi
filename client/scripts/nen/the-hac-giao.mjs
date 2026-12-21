// NEN-08: thẻ trùm HẮC GIAO tự làm, 180x180, dựng bằng bộ khung `khung.mjs` (#2379, lô 2).
// Cảnh: đầm lầy sương lục (cùng vùng Âm Sương Trạch); giao long ĐEN vảy ánh lục, vây gai dọc sống lưng, khúc thân vồng trên bãi bùn rêu,
// cổ vươn cao bên trái, đầu quay trái há miệng nhe nanh, sừng vuốt ra sau, râu dài; chân trước bấu bùn; cây chết hai bên; nước tù
// phản chiếu. Không chữ, không người.
import { cayChet } from "./the-am-suong.mjs";
import { bayer, duong, mix, Nen, ong, rng } from "./khung.mjs";

export const W = 180;
export const H = 180;
const HAT = 2026122108;

const P = {
  troi0: 0x6a8270,
  troi1: 0xa8bea0,
  troi2: 0xccd8bc,
  suong: 0xdce6cc,
  cayXa: 0x7a8e7a,
  cay: 0x1e2622,
  reu: 0x5a7a4a,
  bun: 0x4a4232,
  bunSang: 0x6e6446,
  reuBai: 0x7a9048,
  reuBaiSang: 0x9cb05a,
  nuoc: 0x24342c,
  vien: 0x080c0a,
  giao: 0x1e2624,
  giaoSang: 0x46584e,
  giaoAnh: 0x6e8a74,
  giaoBong: 0x101614,
  bung: 0x6a7452,
  bungToi: 0x48503a,
  vay: 0x2c3a34,
  mieng: 0x6a1a1e,
  rang: 0xf0ece0,
  mat: 0xf0d030,
  sung: 0x2e2a22,
  sungSang: 0x9a8a62,
};

/** Bãi bùn rêu: gò dẹt mép trên lượn sóng, mặt trên phủ rêu sáng, sườn bùn nâu sẫm dần xuống mép nước. */
function baiBun(n, seed, x0, x1, y, cao) {
  const r = rng(seed);
  const a = r() * 6;
  const mep = (x) => {
    const t = (x - x0) / (x1 - x0);
    return (
      y - cao * Math.sin(Math.PI * Math.min(1, Math.max(0, t))) ** 0.6 + Math.sin(x * 0.3 + a) * 1.2
    );
  };
  for (let x = x0; x <= x1; x++) {
    const top = Math.round(mep(x));
    for (let yy = top; yy <= y + 2; yy++) {
      const sau = yy - top;
      let c =
        sau < 2 ? P.reuBaiSang : sau < 5 && bayer(x, yy) < 0.7 - sau * 0.1 ? P.reuBai : P.bunSang;
      if (sau > 6) c = mix(P.bunSang, P.bun, Math.min(1, (sau - 6) / 8));
      n.set(x, yy, c);
    }
  }
}

/** Vây gai sống lưng: tam giác nhọn mọc từ mép TRÊN ống, ngả về phía đuôi; vẽ TRƯỚC thân để thân che chân gai. */
function vayGai(n, m, ban, tu, den, buoc) {
  const N = m.length;
  let dem = 0;
  for (let i = Math.floor(N * tu); i < N * den; i++) {
    if (++dem % buoc) continue;
    const a = m[Math.max(0, i - 2)];
    const b = m[Math.min(N - 1, i + 2)];
    const tl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const tx = (b[0] - a[0]) / tl;
    const ty = (b[1] - a[1]) / tl;
    // pháp tuyến hướng LÊN trên màn
    let ux = -ty;
    let uy = tx;
    if (uy > 0) {
      ux = -ux;
      uy = -uy;
    }
    if (uy > -0.3) continue; // đoạn dựng đứng: gai chĩa ngang trông như chân, bỏ
    const r = ban(i / (N - 1));
    const cao = 5 + r * 0.7;
    const [x, y] = m[i];
    const gx = x + ux * (r + cao) - tx * cao * 0.6;
    const gy = y + uy * (r + cao) - ty * cao * 0.6;
    const day = 3.5;
    n.da(
      [
        [x + ux * (r - 2) - tx * day, y + uy * (r - 2) - ty * day],
        [gx, gy],
        [x + ux * (r - 2) + tx * day, y + uy * (r - 2) + ty * day],
      ],
      (px, py) => ((px - x) * tx + (py - y) * ty < -day * 0.2 ? P.giaoSang : P.giaoBong),
    );
    n.set(gx, gy, P.giaoAnh);
  }
}

/**
 * Đầu giao long quay theo `goc` từ cổ (`x`, `y`): hàm trên dài có gờ mày, hàm dưới hạ xuống (miệng há đỏ thẫm, nanh trắng hai hàm),
 * mắt vàng, hai sừng vuốt ra sau, râu dài rủ từ mõm.
 */
function dauGiao(n, x, y, goc, dai, rong) {
  const cs = Math.cos(goc);
  const sn = Math.sin(goc);
  // "lên" trên màn: pháp tuyến có thành phần y âm
  let ux = -sn;
  let uy = cs;
  if (uy > 0) {
    ux = -ux;
    uy = -uy;
  }
  const P2 = (u, v) => [x + cs * u - ux * v, y + sn * u - uy * v]; // v > 0: xuống dưới
  // sừng: hai nét cong từ sau đỉnh đầu vuốt ra sau-lên
  for (const [goc0, dai0] of [
    [0, 1],
    [0.3, 0.75],
  ])
    for (let t = 0; t <= 1; t += 0.02) {
      const [hx, hy] = P2(
        dai * (0.22 - t * 0.7 * dai0),
        -rong * (0.6 + goc0) - t * t * rong * 2.2 * dai0,
      );
      const rr = 0.6 + 2 * (1 - t);
      for (let oy = -2; oy <= 2; oy++)
        for (let ox = -2; ox <= 2; ox++)
          if (ox * ox + oy * oy <= rr * rr)
            n.set(hx + ox, hy + oy, t > 0.7 || (oy < -1 && t > 0.3) ? P.sungSang : P.sung);
    }
  // râu: hai sợi từ mõm rủ ra sau-xuống
  for (const lech of [0, 2])
    for (let t = 0; t <= 1; t += 0.03) {
      const [hx, hy] = P2(
        dai * (0.9 - t * 0.9),
        rong * (0.1 + lech * 0.1) + Math.sin(t * 3.2) * 4 + t * t * 14,
      );
      n.set(hx, hy, t > 0.7 ? P.giaoAnh : P.giaoSang);
      n.set(hx, hy + 1, P.giaoBong);
    }
  const R = dai + rong * 2 + 4;
  const mo = 0.5; // độ há (radian) của hàm dưới
  for (let yy = Math.floor(y - R); yy <= y + R; yy++)
    for (let xx = Math.floor(x - R); xx <= x + R; xx++) {
      const dx = xx + 0.5 - x;
      const dy = yy + 0.5 - y;
      const u = dx * cs + dy * sn;
      const v = -(dx * ux + dy * uy); // > 0: dưới
      const t = u / dai;
      if (t < -0.15 || t > 1.05) continue;
      // hàm trên: nửa rộng phía trên, đáy hàm là đường v = 0 (mõm hơi chúc)
      const wTren =
        rong *
        (t < 0.3 ? 1 : 1 - ((t - 0.3) / 0.7) * 0.55) *
        (t > 0.92 ? Math.sqrt(Math.max(0, 1 - ((t - 0.92) / 0.13) ** 2)) : 1);
      // hàm dưới: xoay xuống quanh khớp ở t = 0.3
      const khop = dai * 0.3;
      const ud = (u - khop) * Math.cos(mo) - v * Math.sin(-mo) * -1;
      const vd = (u - khop) * Math.sin(-mo) + v * Math.cos(mo);
      const td = (ud + khop) / dai;
      const wDuoi = rong * 0.55 * (1 - Math.max(0, (td - 0.3) / 0.7) * 0.5);
      const trongTren = v <= 0.6 && -v <= wTren;
      const trongDuoi = td > 0.25 && td < 0.95 && vd >= 0 && vd <= wDuoi;
      const trongMieng = t > 0.3 && v > 0.6 && vd < 0 && t < 0.98;
      const vienTren = !trongTren && v <= 1.6 && -v <= wTren + 1.1;
      const vienDuoi = !trongDuoi && td > 0.22 && td < 0.98 && vd >= -1.1 && vd <= wDuoi + 1.1;
      if (trongTren) {
        let c = -v > wTren * 0.55 ? P.giaoSang : P.giao;
        if (t > 0.35 && t < 0.62 && Math.abs(-v - wTren * 0.75) < 1) c = P.giaoBong; // gờ mày
        if (-v > wTren * 0.85 && t < 0.8) c = P.giaoAnh;
        // nanh hàm trên: chấm trắng thò xuống ở đáy hàm
        if (v > -0.6 && t > 0.4 && t < 0.92 && Math.floor(u) % 3 === 0) c = P.rang;
        n.set(xx, yy, c);
      } else if (trongDuoi) {
        let c = vd > wDuoi * 0.6 ? P.bungToi : P.bung;
        if (vd < 1 && td > 0.4 && td < 0.9 && Math.floor(ud) % 3 === 1) c = P.rang;
        n.set(xx, yy, c);
      } else if (trongMieng) n.set(xx, yy, P.mieng);
      else if (vienTren || vienDuoi) n.set(xx, yy, P.vien);
    }
  // mắt vàng dưới gờ mày, con ngươi dọc phía mõm
  const [ex, ey] = P2(dai * 0.48, -rong * 0.5);
  const mx = Math.round(ex);
  const my = Math.round(ey);
  n.chunhat(mx - 2, my - 1, 5, 4, P.vien);
  n.chunhat(mx - 1, my, 3, 2, P.mat);
  n.set(mx + (cs < 0 ? -1 : 1), my, P.vien);
  n.set(mx + (cs < 0 ? -1 : 1), my + 1, P.vien);
  // lỗ mũi
  const [nx, ny] = P2(dai * 0.92, -rong * 0.35);
  n.set(nx, ny, P.vien);
}

export function theHacGiao() {
  const n = new Nen(W, H);
  const MAT_NUOC = 150;
  n.troi([
    [0, P.troi0],
    [0.4, P.troi1],
    [0.75, P.troi2],
    [1, P.troi2],
  ]);
  // rặng cây chết xa mờ trong sương
  for (const [x, cao, s] of [
    [24, 54, 1],
    [70, 40, 2],
    [118, 48, 3],
    [150, 36, 4],
  ])
    cayChet(n, HAT + 10 + s, x, MAT_NUOC - 22, cao, P.cayXa, null);
  n.suong(HAT + 1, { y: 112, day: 18, mau: P.suong, dac: 0.8 });
  n.suong(HAT + 2, { y: 140, day: 10, mau: P.suong, dac: 0.55 });
  // cây chết gần hai bên khung (sau giao long: cành không đè lên đầu)
  cayChet(n, HAT + 20, 6, MAT_NUOC + 4, 120, P.cay, P.reu);
  cayChet(n, HAT + 21, 170, MAT_NUOC + 4, 100, P.cay, P.reu);
  // bãi bùn rêu giữa đầm
  baiBun(n, HAT + 3, 18, 178, MAT_NUOC, 22);
  // giao long: đuôi từ phải, khúc thân vồng giữa bãi, cổ vươn cao bên trái
  const pts = [
    [186, 136],
    [166, 134],
    [148, 126],
    [134, 106],
    [116, 96],
    [98, 104],
    [90, 122],
    [74, 132],
    [58, 126],
    [48, 106],
    [50, 84],
    [60, 66],
    [64, 54],
  ];
  const ban = (t) => (t < 0.25 ? 2 + (t / 0.25) * 8 : t > 0.75 ? 10 - ((t - 0.75) / 0.25) * 3 : 10);
  const m = duong(pts);
  vayGai(n, m, ban, 0.12, 0.92, 13);
  ong(n, pts, ban, {
    vien: P.vien,
    bong: 0x1a1e18,
    bongDen: 0.6,
    to: ({ x, y, l, huongLen, sang, cung }) => {
      // bụng: đốt vảy ngang màu ô liu ở nửa dưới
      if (huongLen < -0.5) return Math.floor(cung / 3) % 2 ? P.bung : P.bungToi;
      let c = sang > 0.86 ? P.giaoAnh : sang > 0.7 ? P.giaoSang : sang < 0.3 ? P.giaoBong : P.giao;
      // vảy: lưới thoi thưa trên lưng
      if (
        c === P.giao &&
        (Math.floor(cung / 4) + Math.floor((l + 1) * 3)) % 2 === 0 &&
        bayer(x, y) < 0.3
      )
        c = P.vay;
      return c;
    },
  });
  const [cx, cy] = m[m.length - 1];
  dauGiao(n, cx + 3, cy + 3, Math.PI + 0.22, 36, 10);
  n.nuoc(HAT + 4, { y0: MAT_NUOC, mau: P.nuoc, tron: 0.5, gon: P.suong, soGon: 18 });
  n.dom(HAT + 5, { n: 8, vung: [20, 60, 170, 140], mau: 0xb8f0a0, loi: 0xe8ffd8, a: 0.35 });
  n.gonMau(12);
  return n.s;
}
