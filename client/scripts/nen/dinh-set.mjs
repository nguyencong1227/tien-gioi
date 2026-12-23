// NEN-13: nền TRÙM THẾ GIỚI tự làm "đỉnh sét thiên kiếp" (#2379 lô 2), 320x180, dựng bằng bộ khung `khung.mjs`.
// Chưa có nền riêng (thẻ duyệt không có hình hiện tại) nên cỡ khoá 320x180 như các nền trận khác (NEN-11, NEN-12).
// Cảnh: đêm bão tím đen; mắt mây kiếp xoáy trôn ốc giữa trời, lõi sáng; sét chính giáng thẳng xuống đỉnh núi giữa, hai nhánh sét phụ;
// dãy núi xa viền sáng tím theo ánh sét; đá vụn lơ lửng; nền đá cháy tiền cảnh (chỗ đánh) có vết nứt phát sáng; mưa xiên. Không chữ, không người.
import { bayer, mix, Nen, rng } from "./khung.mjs";

export const W = 320;
export const H = 180;
const HAT = 2026122313;

const P = {
  troi0: 0x07050e,
  troi1: 0x1a1230,
  troi2: 0x3a2858,
  may: 0x241a3a,
  mayVien: 0x5a4688,
  maySang: 0x8a76c0,
  loi: 0xe8e0ff,
  set: 0xffffff,
  setQuang: 0xa898ff,
  nuiXa: 0x2a2244,
  nuiGiua: 0x1c1630,
  vienSet: 0x9a88e0,
  da: 0x2a2430,
  daSang: 0x4a4058,
  daToi: 0x141018,
  nut: 0xc8b8ff,
  chay: 0x5a2a4a,
};
const CX = 160; // tâm mắt mây kiếp
const CY = 26;
const DINH = [160, 96]; // đỉnh núi giữa nơi sét giáng
/** Băm điểm 0..99 (vân đá không theo lưới đều). */
const bam = (x, y) => (((x * 73856093) ^ (y * 19349663)) >>> 0) % 100;

/** Một tia sét gấp khúc từ (x0, y0) tới (x1, y1): lõi trắng + quầng tím phủ hai bên; trả các điểm gãy để vẽ nhánh. */
function tiaSet(n, seed, x0, y0, x1, y1, { day = 1, quang = 3, lech = 7 } = {}) {
  const r = rng(seed);
  const doan = Math.max(4, Math.round(Math.hypot(x1 - x0, y1 - y0) / 9));
  const pts = [[x0, y0]];
  for (let i = 1; i < doan; i++) {
    const t = i / doan;
    pts.push([x0 + (x1 - x0) * t + (r() - 0.5) * 2 * lech, y0 + (y1 - y0) * t + (r() - 0.5) * 3]);
  }
  pts.push([x1, y1]);
  /** Đi dọc các đoạn gãy, gọi `fn(x, y)` mỗi nửa điểm ảnh. */
  const doc = (fn) => {
    for (let i = 0; i + 1 < pts.length; i++) {
      const [ax, ay] = pts[i];
      const [bx, by] = pts[i + 1];
      const m = Math.ceil(Math.hypot(bx - ax, by - ay) * 2);
      for (let k = 0; k <= m; k++) fn(ax + ((bx - ax) * k) / m, ay + ((by - ay) * k) / m);
    }
  };
  // quầng tím phủ CẢ tia trước, lõi trắng vẽ SAU (vẽ xen kẽ thì quầng của mẫu sau phủ tím lên lõi mẫu trước)
  doc((x, y) => {
    for (let q = -quang; q <= quang; q++)
      for (let qy = -1; qy <= 1; qy++) {
        const d = Math.hypot(q, qy) / (quang + 1);
        if (d < 1) n.phu(x + q, y + qy, P.setQuang, 0.32 * (1 - d));
      }
  });
  doc((x, y) => {
    for (let q = -day; q <= day; q++) n.set(x + q * 0.5, y, P.set);
  });
  return pts;
}

export function dinhSet() {
  const n = new Nen(W, H);
  // trời đêm bão: đen tím ở đỉnh, tím sẫm về chân trời
  n.troi([
    [0, P.troi0],
    [0.45, P.troi1],
    [0.7, P.troi2],
  ]);
  // --- MẮT MÂY KIẾP xoáy trôn ốc: dải mây quanh tâm, mép dải sáng; lõi sáng giữa
  for (let y = 0; y < 92; y++)
    for (let x = 0; x < W; x++) {
      const dx = (x - CX) / 170;
      const dy = (y - CY) / 58;
      const rr = Math.hypot(dx, dy);
      if (rr > 1) continue;
      const g = Math.atan2(dy, dx);
      const xoan = Math.sin(g * 3 + rr * 16); // ba nhánh xoắn
      const day = 1 - rr; // dày ở gần tâm, mỏng ở rìa
      const v = xoan + day * 0.9 - 0.35 + (bayer(x, y) - 0.5) * 0.25;
      if (v > 0.15)
        n.set(
          x,
          y,
          v > 1.15 && rr < 0.55
            ? P.maySang
            : v > 0.8
              ? P.mayVien
              : v > 0.45
                ? P.may
                : mix(P.may, P.troi1, 0.5),
        );
    }
  // lõi mắt bão: quầng sáng tím trắng
  for (let y = CY - 14; y <= CY + 14; y++)
    for (let x = CX - 30; x <= CX + 30; x++) {
      const d = Math.hypot((x - CX) / 30, (y - CY) / 14);
      if (d < 1) n.phu(x, y, d < 0.35 ? P.loi : P.maySang, d < 0.35 ? 0.95 : 0.7 * (1 - d));
    }
  // --- dãy núi xa (viền sáng tím ánh sét) rồi dãy giữa
  n.nui(HAT + 1, {
    y: 122,
    cao: 34,
    buoc: 36,
    mau: P.nuiXa,
    vien: P.vienSet,
    chan: P.troi1,
    nhon: 0.9,
  });
  n.nui(HAT + 2, {
    y: 134,
    cao: 20,
    buoc: 26,
    mau: P.nuiGiua,
    vien: mix(P.vienSet, P.nuiGiua, 0.4),
    chan: P.daToi,
    nhon: 0.6,
  });
  // --- NÚI ĐỈNH SÉT giữa: khối đá nhọn sườn gãy khúc (điểm gờ ngẫu nhiên), sườn trái được sét chiếu sáng, vân đá theo băm điểm
  const [dx0, dy0] = DINH;
  const rg = rng(HAT + 10);
  const suonTrai = [];
  const suonPhai = [];
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    const y = dy0 + t * 40;
    suonTrai.push([dx0 - 2 - t * 62 - (i % 2) * (3 + rg() * 4), y]);
    suonPhai.push([dx0 + 3 + t * 58 + (i % 2) * (3 + rg() * 4), y]);
  }
  // mặt đá chia khối: ba gờ dọc toả từ đỉnh chia bốn mặt (trái sáng nhất -> phải tối nhất), vân theo ô thô 4x3
  const GO = [-0.9, -0.25, 0.45]; // độ dốc ngang của gờ (dx / dy) tính từ đỉnh
  const MAT = [P.vienSet, P.daSang, P.da, P.daToi];
  n.da([...suonPhai, ...suonTrai.reverse()], (x, y) => {
    const u = (x - dx0) / Math.max(1, y - dy0 + 2);
    let m = 0;
    while (m < GO.length && u > GO[m]) m++;
    let c = m === 0 ? mix(P.daSang, P.vienSet, 0.35) : MAT[m];
    if (m > 0 && Math.abs(u - GO[m - 1]) * (y - dy0 + 2) < 0.9) c = m <= 2 ? P.vienSet : P.daSang; // sống gờ
    const h = bam(x >> 2, y / 3);
    if (h < 14) c = mix(c, P.daToi, 0.6);
    else if (h > 90) c = mix(c, P.vienSet, 0.3);
    return c;
  });
  // viền sáng đỉnh (chỗ sét chạm)
  for (let x = dx0 - 8; x <= dx0 + 8; x++) n.phu(x, dy0 + Math.abs(x - dx0) * 0.6, P.nut, 0.8);
  // --- SÉT: tia chính từ mắt bão xuống đỉnh, hai nhánh phụ xuống núi xa, nhánh con rẽ từ tia chính
  const chinh = tiaSet(n, HAT + 3, CX, CY + 8, dx0, dy0, { day: 1, quang: 4, lech: 9 });
  tiaSet(n, HAT + 4, CX - 40, CY + 18, 64, 112, { day: 0, quang: 2, lech: 6 });
  tiaSet(n, HAT + 5, CX + 52, CY + 16, 262, 108, { day: 0, quang: 2, lech: 6 });
  const [bx, by] = chinh[Math.floor(chinh.length / 2)];
  tiaSet(n, HAT + 6, bx, by, bx + 26, by + 22, { day: 0, quang: 1, lech: 4 });
  // chớp sáng chỗ sét chạm đỉnh
  for (let y = dy0 - 10; y <= dy0 + 8; y++)
    for (let x = dx0 - 18; x <= dx0 + 18; x++) {
      const d = Math.hypot((x - dx0) / 18, (y - dy0) / 10);
      if (d < 1) n.phu(x, y, P.loi, 0.55 * (1 - d) ** 1.5);
    }
  // --- ĐÁ VỤN LƠ LỬNG quanh đỉnh: khối đá nhỏ, mép trên sáng tím
  const rd = rng(HAT + 7);
  for (let i = 0; i < 9; i++) {
    const x = 40 + rd() * 240;
    const y = 70 + rd() * 40;
    const s = 2 + Math.floor(rd() * 3);
    // khối đá: nửa trên chữ nhật, nửa dưới thu nhọn (đáy vỡ), mép trên sáng tím, sườn phải tối
    for (let yy = -s; yy <= s; yy++) {
      const w = yy <= 0 ? s + 1 : s + 1 - yy;
      for (let xx = -w; xx <= w; xx++)
        n.set(x + xx, y + yy, yy === -s ? P.vienSet : xx > w - 2 ? P.daToi : P.daSang);
    }
  }
  // --- NỀN ĐÁ CHÁY tiền cảnh (chỗ đánh): bằng phẳng, tối dần ra mép, vệt cháy, VẾT NỨT phát sáng toả từ giữa
  const NEN = 136;
  for (let y = NEN; y < H; y++) {
    const t = (y - NEN) / (H - NEN);
    for (let x = 0; x < W; x++) {
      const bien = Math.abs(x - W / 2) / (W / 2);
      // phiến đá: ô 9x3 (rộng dần theo phối cảnh) màu theo băm ô, khe tối giữa các phiến
      const rongO = 6 + t * 10;
      const ox = Math.floor((x - 160) / rongO + (Math.floor(y / 4) % 2) * 0.5);
      const oy = Math.floor((y - NEN) / (3 + t * 4));
      const k = bam(ox + 500, oy + 500);
      const khe = (x - 160) / rongO + (Math.floor(y / 4) % 2) * 0.5 - ox < 0.08;
      let c = khe ? P.daToi : k < 35 ? P.da : k < 70 ? mix(P.da, P.daSang, 0.5) : P.daSang;
      // vùng cháy sém quanh tâm nền
      const chay = 1 - Math.hypot((x - 160) / 80, (y - 160) / 18);
      if (chay > 0) c = mix(c, P.chay, chay * 0.55);
      n.set(x, y, mix(c, P.daToi, Math.min(1, bien * 0.7 + (1 - t) * 0.15)));
    }
    // mép nền giáp núi: viền sáng mảnh
    if (y === NEN) for (let x = 0; x < W; x++) n.set(x, y, mix(P.vienSet, P.da, 0.55));
  }
  const rn = rng(HAT + 8);
  for (let k = 0; k < 7; k++) {
    let x = 160 + (rn() - 0.5) * 10;
    let y = 160 + (rn() - 0.5) * 4;
    const g = (k / 7) * Math.PI * 2 + rn() * 0.4;
    const dai = 30 + rn() * 50;
    for (let i = 0; i < dai; i++) {
      x += Math.cos(g) * 1.2 + (rn() - 0.5);
      y += Math.sin(g) * 0.35 + (rn() - 0.5) * 0.4;
      if (y < NEN + 2 || y >= H) break;
      n.set(x, y, i < dai * 0.6 ? P.nut : P.vienSet);
      n.phu(x, y - 1, P.setQuang, 0.35);
    }
  }
  // --- MƯA XIÊN: vệt mảnh nhạt khắp trời
  const rm = rng(HAT + 9);
  for (let i = 0; i < 160; i++) {
    const x = rm() * W;
    const y = rm() * (NEN - 6);
    for (let k = 0; k < 5; k++) n.phu(x - k * 0.5, y + k, 0x9a90c0, 0.28);
  }
  n.gonMau(12);
  return n.s;
}
