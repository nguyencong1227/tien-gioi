// NEN-07: thẻ trùm XÍCH MÃNG tự làm, 180x180, dựng bằng bộ khung `khung.mjs` (#2379, lô 2).
// Cảnh: chiều hồng ấm, núi đá đỏ nhọn ở xa có sương; cành đào hồng rủ từ hai góc trên; trăn đỏ khổng lồ cuộn khúc trên tảng đá rêu,
// ngẩng đầu về bên trái, lè lưỡi; hoa đào rụng và bụi hoa ở chân khung. Không chữ, không người.
import { bayer, mix, Nen, rng } from "./khung.mjs";

export const W = 180;
export const H = 180;
const HAT = 2026122107;

const P = {
  troi0: 0xd89a98,
  troi1: 0xf0c8b8,
  troi2: 0xfbe6d4,
  nui: 0xb8706a,
  nuiSang: 0xeab0a0,
  nuiToi: 0x8a4e50,
  da: 0x5e6258,
  daSang: 0x8e927e,
  reu: 0x7c9a48,
  reuSang: 0xa8bc60,
  daToi: 0x30342e,
  vien: 0x2a1418,
  tran: 0xc8282c,
  tranSang: 0xec5a4c,
  tranBong: 0x8a141e,
  vay: 0x6a0c16,
  bung: 0xf4d8c4,
  bungToi: 0xd8a898,
  dao: 0xf0a0b8,
  daoSang: 0xffd6e0,
  daoToi: 0xc06a88,
  than: 0x4a2e2c,
};

/** Đường cong Catmull-Rom qua các điểm, lấy mẫu dày (~0,5 điểm ảnh một bước). Trả [[x, y], ...]. */
function duong(pts) {
  const out = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const n = Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) * 2);
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (a, b, c, d) =>
        0.5 *
        (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

/**
 * Thân trăn: ống tròn chạy theo đường cong từ ĐUÔI tới CỔ, bán kính `ban(t)` (t 0..1). Đoạn vẽ sau nằm trên đoạn trước (chỗ khúc cuộn
 * chồng lên nhau có viền tối tách khúc), tô theo bộ đệm: mỗi điểm ảnh nhớ mẫu nào phủ nó và lệch ngang bao nhiêu, rồi mới tô màu
 * (lưng đỏ có vằn yên ngựa sẫm, sườn sáng phía trên-trái, dải bụng ngà phía dưới).
 */
function thanTran(n, pts, ban) {
  const m = duong(pts);
  const N = m.length;
  const idx = new Int32Array(n.w * n.h).fill(-1);
  const lat = new Float32Array(n.w * n.h);
  const loai = new Uint8Array(n.w * n.h); // 0 trống, 1 thân, 2 viền
  // bóng đổ của phần thân nằm (trước 75 % chiều dài) lên đá: lệch xuống-phải, tô một lần mỗi điểm
  const bong = new Uint8Array(n.w * n.h);
  for (let i = 0; i < N * 0.75; i++) {
    const [x, y] = m[i];
    const r = ban(i / (N - 1));
    for (let yy = Math.floor(y + 3 - r); yy <= y + 3 + r; yy++)
      for (let xx = Math.floor(x + 2 - r); xx <= x + 2 + r; xx++)
        if (
          xx >= 0 &&
          yy >= 0 &&
          xx < n.w &&
          yy < n.h &&
          Math.hypot(xx + 0.5 - x - 2, yy + 0.5 - y - 3) <= r
        )
          bong[yy * n.w + xx] = 1;
  }
  for (let k = 0; k < bong.length; k++)
    if (bong[k]) n.phu(k % n.w, Math.floor(k / n.w), P.daToi, 0.55);
  const xa = 10; // hai mẫu cách nhau quá `xa` bước là hai khúc khác nhau (chỗ cuộn chồng)
  for (let i = 0; i < N; i++) {
    const [x, y] = m[i];
    const a = m[Math.max(0, i - 1)];
    const b = m[Math.min(N - 1, i + 1)];
    const tx = b[0] - a[0];
    const ty = b[1] - a[1];
    const tl = Math.hypot(tx, ty) || 1;
    const nx = -ty / tl;
    const ny = tx / tl;
    const r = ban(i / (N - 1));
    for (let yy = Math.floor(y - r - 2); yy <= y + r + 2; yy++)
      for (let xx = Math.floor(x - r - 2); xx <= x + r + 2; xx++) {
        if (xx < 0 || yy < 0 || xx >= n.w || yy >= n.h) continue;
        const dx = xx + 0.5 - x;
        const dy = yy + 0.5 - y;
        const d = Math.hypot(dx, dy);
        const k = yy * n.w + xx;
        if (d <= r) {
          idx[k] = i;
          loai[k] = 1;
          lat[k] = (dx * nx + dy * ny) / r;
        } else if (d <= r + 1.1 && (loai[k] !== 1 || i - idx[k] > xa)) {
          idx[k] = i;
          loai[k] = 2;
        }
      }
  }
  // chiều dài cung tới từng mẫu (vằn đều theo thân)
  const cung = new Float32Array(N);
  for (let i = 1; i < N; i++)
    cung[i] = cung[i - 1] + Math.hypot(m[i][0] - m[i - 1][0], m[i][1] - m[i - 1][1]);
  for (let y = 0; y < n.h; y++)
    for (let x = 0; x < n.w; x++) {
      const k = y * n.w + x;
      if (loai[k] === 0) continue;
      if (loai[k] === 2) {
        n.set(x, y, P.vien);
        continue;
      }
      const i = idx[k];
      const a = m[Math.max(0, i - 1)];
      const b = m[Math.min(N - 1, i + 1)];
      const tl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      // pháp tuyến hướng về phía có lat > 0; "lên" = thành phần y âm
      const nyv = (b[0] - a[0]) / tl;
      const l = lat[k];
      const huongLen = -nyv * l; // > 0: điểm nằm ở nửa trên của ống trên màn
      const nxv = -(b[1] - a[1]) / tl;
      const sang =
        0.6 * Math.sqrt(Math.max(0, 1 - l * l)) + 0.5 * (-nxv * l * 0.6 + huongLen * 0.8);
      const s = cung[i];
      let c;
      if (huongLen < -0.55) c = huongLen < -0.85 ? P.bungToi : P.bung;
      else if (sang > 0.82) c = P.tranSang;
      else if (sang < 0.28) c = P.tranBong;
      else c = P.tran;
      // vằn yên ngựa: hình thoi sẫm trên lưng, cách đều theo cung
      const pha = (s / 9) % 1;
      const rongVan = 0.55 - Math.abs(pha - 0.5) * 1.6;
      if (huongLen > -0.4 && Math.abs(l + 0.1) < rongVan) c = sang > 0.82 ? P.tranBong : P.vay;
      // vảy: hoà sắc thưa theo ô 2x2 trên phần đỏ
      if (c === P.tran && bayer(x * 2, y * 2) < 0.12) c = P.tranBong;
      n.set(x, y, c);
    }
  return m;
}

/**
 * Đầu trăn: hình nêm theo hướng `goc`, gốc ở cổ (`x`, `y`), dài `dai`, nửa rộng `rong`: má hàm phình ở 30 % rồi thuôn về mõm tròn;
 * nửa trên sáng, đường miệng sẫm, mày gồ sẫm trên mắt vàng con ngươi dọc, lưỡi chẻ.
 */
function dauTran(n, x, y, goc, dai, rong) {
  const cs = Math.cos(goc);
  const sn = Math.sin(goc);
  const lat = Math.sign(cs || 1); // đầu quay phải: nửa "trên" là v < 0
  // lưỡi trước (đầu đè lên gốc lưỡi)
  const lx = x + cs * (dai - 1) - sn * rong * 0.25 * lat;
  const ly = y + sn * (dai - 1) + cs * rong * 0.25 * lat;
  for (let t = 0; t < 7; t++) n.set(lx + cs * t, ly + sn * t, 0xb01838);
  for (const f of [-1, 1])
    for (let t = 0; t < 4; t++)
      n.set(lx + cs * (7 + t) - sn * f * t * 0.8, ly + sn * (7 + t) + cs * f * t * 0.8, 0xe03050);
  const rongTai = (t) =>
    t < 0.3
      ? rong * (0.78 + (t + 0.12) * 0.52)
      : t < 0.86
        ? rong * (1 - ((t - 0.3) / 0.56) * 0.5)
        : rong * 0.5 * Math.sqrt(Math.max(0, 1 - ((t - 0.86) / 0.14) ** 2));
  const R = dai + rong + 3;
  for (let yy = Math.floor(y - R); yy <= y + R; yy++)
    for (let xx = Math.floor(x - R); xx <= x + R; xx++) {
      const dx = xx + 0.5 - x;
      const dy = yy + 0.5 - y;
      const u = dx * cs + dy * sn; // dọc đầu
      const v = (-dx * sn + dy * cs) * lat; // ngang đầu, < 0 là nửa trên
      const t = u / dai;
      if (t < -0.12 || t > 1.02) continue;
      const w = rongTai(t);
      const av = Math.abs(v);
      if (av > w + 1.1) continue;
      if (av > w) {
        n.set(xx, yy, P.vien);
        continue;
      }
      let c =
        v < -w * 0.3 ? P.tranSang : v > w * 0.42 ? (v > w * 0.75 ? P.bungToi : P.bung) : P.tran;
      if (t > 0.08 && t < 0.7 && Math.abs(v + w * 0.05) < w * 0.16) c = P.vay; // sọc sẫm giữa đỉnh đầu
      if (t > 0.42 && Math.abs(v - w * 0.36) < 0.6) c = P.vien; // đường miệng
      if (t > 0.9 && v < w * 0.36) c = P.tranBong; // chóp mõm
      n.set(xx, yy, c);
    }
  // mắt ở nửa trên, khoảng 55 % chiều dài: viền tối 5x4, tròng vàng 3x2, con ngươi dọc phía mõm; mày gồ sẫm phía trên
  const ex = Math.round(x + cs * dai * 0.55 + sn * rong * 0.42 * lat);
  const ey = Math.round(y + sn * dai * 0.55 - cs * rong * 0.42 * lat);
  n.chunhat(ex - 2, ey - 2, 5, 4, P.vien);
  n.chunhat(ex - 1, ey - 1, 3, 2, 0xffd040);
  n.set(ex + 1, ey - 1, 0x100808);
  n.set(ex + 1, ey, 0x100808);
  for (let k = -3; k <= 2; k++) n.set(ex + k, ey - 3 + (k > 0 ? 1 : 0), P.vay);
  // lỗ mũi
  n.set(
    x + cs * dai * 0.88 + sn * rong * 0.22 * lat,
    y + sn * dai * 0.88 - cs * rong * 0.22 * lat,
    P.vien,
  );
}

/** Tảng đá rêu: khối tròn dẹt mép lượn, sáng phía trên-trái, mảng rêu xanh trên đỉnh, chân tối. */
function tangDa(n, seed, cx, cy, rx, ry) {
  const r = rng(seed);
  const lo = Array.from({ length: 8 }, () => 0.85 + r() * 0.25);
  for (let y = Math.floor(cy - ry - 2); y <= cy + ry + 2; y++)
    for (let x = Math.floor(cx - rx - 2); x <= cx + rx + 2; x++) {
      const dx = (x + 0.5 - cx) / rx;
      const dy = (y + 0.5 - cy) / ry;
      const g = Math.atan2(dy, dx);
      const f = (g / (Math.PI * 2) + 1) * 8;
      const i0 = Math.floor(f) % 8;
      const fr = f - Math.floor(f);
      const ban = lo[i0] * (1 - fr) + lo[(i0 + 1) % 8] * fr;
      const d = Math.hypot(dx, dy) / ban;
      if (d > 1) continue;
      const l = -dx * 0.55 - dy * 0.8; // sáng từ trên-trái
      let c = l > 0.35 ? P.daSang : l < -0.45 ? P.daToi : P.da;
      if (dy < -0.3 && d < 0.92 && bayer(x, y) < 0.7 + dy * 0.8) c = l > 0.25 ? P.reuSang : P.reu;
      if (d > 0.93) c = P.daToi;
      // một vết nứt gấp khúc trên mặt đá
      if (
        d < 0.85 &&
        dy > -0.1 &&
        Math.abs(dx - lo[1] * 0.5 + 0.2 - Math.abs(dy - 0.35) * 0.6) < 0.7 / rx
      )
        c = P.daToi;
      n.set(x, y, c);
    }
}

/** Cành đào từ mép khung: cành cong mảnh có nhánh con, mỗi đầu nhánh một cụm hoa hồng (sáng trên-trái, tối dưới-phải). */
function canhDao(n, seed, x, y, huong, dai) {
  const r = rng(seed);
  const dau = [];
  const nhanh = (sx, sy, goc, len, day) => {
    let px = sx;
    let py = sy;
    for (let i = 0; i < len; i++) {
      goc += (r() - 0.5) * 0.18;
      px += Math.cos(goc);
      py += Math.sin(goc);
      const d = Math.max(1, Math.round(day * (1 - i / len)));
      for (let k = 0; k < d; k++) n.set(px, py + k, k === 0 && d > 1 ? 0x6a4440 : P.than);
      if (len > 14 && i > 6 && i % 9 === 0)
        nhanh(px, py, goc + (r() < 0.5 ? -0.7 : 0.7), len * 0.45, Math.max(1, day - 1));
    }
    dau.push([px, py]);
  };
  nhanh(x, y, huong > 0 ? 0.35 : Math.PI - 0.35, dai, 3);
  for (const [hx, hy] of dau)
    for (let i = 0; i < 6; i++) {
      const ox = hx + (r() - 0.5) * 14;
      const oy = hy + (r() - 0.5) * 9;
      const rr = 2 + r() * 2.5;
      for (let yy = -rr; yy <= rr; yy++)
        for (let xx = -rr; xx <= rr; xx++) {
          if (xx * xx + yy * yy > rr * rr) continue;
          const l = -xx * 0.5 - yy * 0.7;
          n.set(ox + xx, oy + yy, l > rr * 0.35 ? P.daoSang : l < -rr * 0.45 ? P.daoToi : P.dao);
        }
      n.set(ox, oy, 0xfff0a0); // nhuỵ
    }
}

export function theXichMang() {
  const n = new Nen(W, H);
  n.troi([
    [0, P.troi0],
    [0.45, P.troi1],
    [0.7, P.troi2],
    [1, P.troi2],
  ]);
  // núi đá đỏ xa: rặng thấp + một đỉnh nhọn lởm chởm có vai phụ, sườn trái sáng / phải sẫm, rãnh đá dọc
  n.nui(HAT + 1, {
    y: 100,
    cao: 30,
    buoc: 34,
    mau: mix(P.nui, P.troi1, 0.45),
    vien: P.nuiSang,
    nhon: 0.4,
  });
  const rn = rng(HAT + 10);
  const dinh = [
    [30, 104],
    [52, 82],
    [60, 76],
    [66, 70],
    [72, 58],
    [78, 52],
    [84, 36],
    [88, 30],
    [92, 38],
    [98, 44],
    [104, 54],
    [110, 52],
    [116, 62],
    [126, 76],
    [138, 90],
    [150, 104],
  ].map(([x, y], i, a) => [
    x,
    i === 0 || i === a.length - 1 || x === 88 ? y : y + (rn() - 0.5) * 4,
  ]);
  const songNui = (x) => {
    for (let i = 0; i + 1 < dinh.length; i++) {
      const [xa, ya] = dinh[i];
      const [xb, yb] = dinh[i + 1];
      if (x >= xa && x <= xb) return ya + ((x - xa) / (xb - xa)) * (yb - ya);
    }
    return 999;
  };
  const ranh = new Set([62, 71, 79, 97, 106, 119]);
  for (let x = 30; x <= 150; x++) {
    const top = Math.round(songNui(x));
    for (let y = top; y < 106; y++) {
      // đường sống chia sáng / tối: từ đỉnh (88, 30) chéo xuống chân phải
      const sangBen = x < 88 + (y - 30) * 0.32;
      let c = sangBen ? P.nui : P.nuiToi;
      if (y - top < 2 && sangBen) c = P.nuiSang;
      // rãnh đá dọc: vài vệt sẫm chạy từ sống xuống
      if (ranh.has(x) && y - top > 2 && y - top < 14 + (x % 5) * 3)
        c = sangBen ? P.nuiToi : mix(P.nuiToi, P.vien, 0.3);
      n.set(x, y, mix(c, P.troi1, Math.max(0, (y - 66) / 50)));
    }
  }
  n.suong(HAT + 2, { y: 96, day: 12, mau: P.troi2, dac: 0.75 });
  // đá rêu: tảng trái, tảng phải, tảng lớn giữa (trăn nằm trên), đá nhỏ phía trước
  tangDa(n, HAT + 4, 22, 156, 36, 34);
  tangDa(n, HAT + 5, 166, 146, 28, 32);
  tangDa(n, HAT + 3, 112, 160, 64, 34);
  // trăn: đuôi từ khe đá phải, vòng một khúc cuộn lớn trên tảng giữa, thân vắt ngang phía trước rồi cổ vươn cao bên trái, đầu chúc về giữa thẻ
  const pts = [
    [182, 162],
    [164, 160],
    [142, 152],
    [122, 136],
    [112, 118],
    [124, 102],
    [148, 100],
    [164, 114],
    [160, 136],
    [136, 152],
    [104, 158],
    [76, 152],
    [56, 136],
    [48, 114],
    [52, 92],
    [62, 76],
    [76, 68],
  ];
  const ban = (t) =>
    t < 0.22 ? 2.5 + (t / 0.22) * 6.5 : t > 0.78 ? 9 - ((t - 0.78) / 0.22) * 3 : 9;
  const m = thanTran(n, pts, ban);
  const [cx, cy] = m[m.length - 1];
  const [px, py] = m[m.length - 8];
  dauTran(n, cx - 5, cy, Math.atan2(cy - py, cx - px) + 0.38, 27, 10.5);
  tangDa(n, HAT + 6, 64, 182, 30, 12);
  // cành đào hai góc trên
  canhDao(n, HAT + 7, -2, 8, 1, 46);
  canhDao(n, HAT + 8, W + 1, 22, -1, 40);
  // bụi hoa đào chân khung + cánh hoa rơi
  const r = rng(HAT + 9);
  for (const [bx, by] of [
    [8, 172],
    [20, 178],
    [150, 176],
    [168, 168],
    [176, 178],
  ])
    for (let i = 0; i < 4; i++) {
      const ox = bx + (r() - 0.5) * 10;
      const oy = by + (r() - 0.5) * 6;
      for (let yy = -2; yy <= 2; yy++)
        for (let xx = -2; xx <= 2; xx++)
          if (xx * xx + yy * yy <= 5) n.set(ox + xx, oy + yy, xx + yy < 0 ? P.daoSang : P.dao);
      n.set(ox, oy, 0xfff0a0);
    }
  for (let i = 0; i < 26; i++) {
    const x = r() * W;
    const y = 10 + r() * 150;
    n.set(x, y, r() < 0.5 ? P.daoSang : P.dao);
    n.set(x + 1, y, P.dao);
  }
  n.gonMau(12);
  return n.s;
}
