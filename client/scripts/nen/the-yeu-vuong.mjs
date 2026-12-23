// NEN-10: thẻ trùm LINH HƯ YÊU VƯƠNG tự làm, 180x180, dựng bằng bộ khung `khung.mjs` (#2379, lô 2).
// Cảnh: lòng hang ngọc lam (cùng vùng Linh Hư Bí Cảnh, NEN-04), quầng sáng lớn sau đầu; hươu yêu vương lông lam sẫm đứng nghiêng quay
// trái trên gờ đá, bờm lông sáng ở cổ ngực, mắt sáng; cặp GẠC NGỌC phát sáng toả lớn; cụm tinh thể ngọc và nấm sáng hai bên chân,
// đốm linh quang. Không chữ, không người.
import { bayer, mix, Nen, ong, rng } from "./khung.mjs";
import { nam, tinhThe } from "./the-linh-hu.mjs";

export const W = 180;
export const H = 180;
const HAT = 2026122110;

const P = {
  sau: 0x0e2a34,
  sau2: 0x2e7a84,
  vach: 0x0a1a22,
  vachSang: 0x2a6a6e,
  quang: 0xc8fff0,
  ngoc: 0x7fe3d4,
  ngocSang: 0xe0fff8,
  ngocToi: 0x2a8a8a,
  vien: 0x06121a,
  long: 0x2a6e7e,
  longSang: 0x5eb0ba,
  longToi: 0x123844,
  bom: 0x8ad4cc,
  bomToi: 0x4aa0a0,
  mui: 0x0a1820,
  mat: 0xe8fff8,
  mong: 0x0c1418,
  da: 0x1a3a44,
  daSang: 0x3a7478,
};

/** Gạc ngọc: nhánh chính toả lên-ra ngoài cong nhẹ vào trong, nhánh con mọc gần thẳng đứng, hơi ngả vào trong (`phia` = -1 gạc trái, 1 gạc phải); trả mọi điểm đã vẽ (để làm quầng sáng). */
function gac(n, seed, x, y, goc, dai, day, cong, toi, phia) {
  const r = rng(seed);
  const diem = [];
  const nhanh = (sx, sy, g, len, d, tang) => {
    let px = sx;
    let py = sy;
    for (let i = 0; i < len; i++) {
      g += cong * (tang === 0 ? 1 : 0.5) + (r() - 0.5) * 0.08;
      px += Math.cos(g);
      py += Math.sin(g);
      const w = Math.max(1, d * (1 - (i / len) * 0.6));
      for (let k = -w / 2; k < w / 2; k += 0.5) {
        const ox = -Math.sin(g) * k;
        const oy = Math.cos(g) * k;
        const c =
          i > len - 3
            ? P.ngocSang
            : k < -w * 0.1
              ? toi
                ? P.ngoc
                : P.ngocSang
              : toi
                ? P.ngocToi
                : P.ngoc;
        n.set(px + ox, py + oy, c);
        diem.push([px + ox, py + oy]);
      }
      // nhánh con chĩa về phía trước-lên ở vài chỗ dọc nhánh chính
      if (tang === 0 && i > 6 && i % 6 === 3)
        nhanh(
          px,
          py,
          -Math.PI / 2 - phia * 0.15 + (r() - 0.5) * 0.2,
          len * (0.35 + r() * 0.15),
          Math.max(1, d - 1),
          1,
        );
    }
  };
  nhanh(x, y, goc, dai, day, 0);
  return diem;
}

export function theYeuVuong() {
  const n = new Nen(W, H);
  const GO = 152; // mặt gờ đá dưới chân
  n.troi([
    [0, P.vach],
    [0.3, P.sau],
    [0.55, P.sau2],
    [1, P.sau],
  ]);
  // quầng sáng lớn sau đầu và gạc (ánh ngọc từ lòng hang)
  n.trang(66, 40, 1, { mau: P.sau2, quang: P.quang, quangR: 70, quangA: 0.75 });
  // vách hang xa
  n.nui(HAT + 1, {
    y: 140,
    cao: 36,
    buoc: 22,
    mau: 0x164450,
    vien: P.vachSang,
    chan: P.sau,
    nhon: 0.3,
  });
  n.suong(HAT + 2, { y: 128, day: 10, mau: P.ngoc, dac: 0.3 });
  // vòm hang gần: viền tối hai bên + trên, mép trong sáng nhạt
  for (let y = 0; y < H; y++) {
    const t = y / H;
    const l = Math.round(20 * (1 - Math.sin(Math.PI * t * 0.9)) + 6 + Math.sin(y * 0.35) * 2);
    const rr = Math.round(18 * (1 - Math.sin(Math.PI * t * 0.85)) + 8 + Math.cos(y * 0.3) * 2);
    for (let x = 0; x < l; x++) n.set(x, y, x === l - 1 ? P.vachSang : P.vach);
    for (let x = W - rr; x < W; x++) n.set(x, y, x === W - rr ? P.vachSang : P.vach);
  }
  // gờ đá dưới chân
  for (let x = 0; x < W; x++) {
    const top = Math.round(GO + Math.sin(x * 0.11) * 2 + Math.sin(x * 0.37) * 1);
    for (let y = top; y < H; y++)
      n.set(x, y, y === top ? P.daSang : bayer(x, y) < 0.15 ? P.vach : P.da);
  }

  // ===== hươu: vẽ từ xa tới gần =====
  const longTo =
    (toi) =>
    ({ x, y, sang }) => {
      let c = sang > 0.8 ? P.longSang : sang < 0.3 ? P.longToi : P.long;
      if (toi) c = mix(c, P.vien, 0.35);
      if (c === P.long && bayer(x, y) < 0.1) c = P.longToi;
      return c;
    };
  const chan = (pts, toi) =>
    ong(n, pts, (t) => (t < 0.15 ? 3.6 : 2.4 - t * 1.1), { vien: P.vien, to: longTo(toi) });
  // chân phía xa (sẫm hơn)
  chan(
    [
      [90, 110],
      [91, 126],
      [89, 136],
      [91, GO],
    ],
    true,
  );
  chan(
    [
      [118, 108],
      [125, 124],
      [119, 138],
      [120, GO],
    ],
    true,
  );
  // gạc phía xa
  const xa = gac(n, HAT + 4, 70, 50, -Math.PI / 2 + 1.0, 36, 3, -0.008, true, 1);
  // thân: elip đổ bóng theo đèn trên-trái, lông hoà sắc
  const cx = 104;
  const cy = 100;
  for (let y = cy - 20; y <= cy + 20; y++)
    for (let x = cx - 36; x <= cx + 36; x++) {
      const dx = (x + 0.5 - cx) / 32;
      const dy = (y + 0.5 - cy) / (dx < 0 ? 17 : 15); // ngực sâu hơn mông
      const d = dx * dx + dy * dy;
      if (d > 1.12) continue;
      if (d > 1) {
        n.set(x, y, P.vien);
        continue;
      }
      const l = -dx * 0.3 - dy * 0.9;
      let c = l > 0.45 ? P.longSang : l < -0.35 ? P.longToi : P.long;
      if (c === P.long && bayer(x, y) < 0.12) c = P.longToi;
      n.set(x, y, c);
    }
  // đuôi
  n.da(
    [
      [134, 92],
      [141, 89],
      [139, 98],
    ],
    P.longSang,
  );
  // chân phía gần
  chan(
    [
      [80, 110],
      [78, 127],
      [81, 137],
      [79, GO],
    ],
    false,
  );
  chan(
    [
      [128, 106],
      [135, 123],
      [127, 138],
      [128, GO],
    ],
    false,
  );
  // móng
  for (const x of [79, 91, 120, 128]) n.chunhat(x - 2, GO - 2, 4, 3, P.mong);
  // cổ vươn lên trước
  ong(
    n,
    [
      [84, 98],
      [76, 86],
      [72, 72],
      [70, 64],
    ],
    (t) => 9 - t * 4,
    { vien: P.vien, to: longTo(false) },
  );
  // bờm lông dọc mép trước cổ và ngực: các túm nhọn sáng chĩa ra trước-xuống
  const rb = rng(HAT + 5);
  for (let i = 0; i < 16; i++) {
    const t = i / 15;
    const bx = 67 + t * 7 + (rb() - 0.5) * 1.5;
    const by = 72 + t * 32;
    const dai = 5 + rb() * 5;
    n.da(
      [
        [bx + 2, by - 3],
        [bx - dai * 0.8, by + dai * 0.4],
        [bx + 2, by + 3],
      ],
      rb() < 0.5 ? P.bom : P.bomToi,
    );
  }
  // đầu: mõm dài quay trái-xuống
  n.da(
    [
      [64, 52],
      [72, 56],
      [74, 64],
      [68, 70],
      [52, 76],
      [45, 73],
      [46, 68],
      [56, 58],
    ],
    (x, y) => (y < 62 - (x - 46) * 0.15 ? P.longSang : y > 70 ? P.longToi : P.long),
  );
  for (const [x0, y0, x1, y1] of [
    [64, 52, 72, 56],
    [72, 56, 74, 64],
    [74, 64, 68, 70],
    [68, 70, 52, 76],
    [52, 76, 45, 73],
    [45, 73, 46, 68],
    [46, 68, 56, 58],
    [56, 58, 64, 52],
  ]) {
    const l = Math.hypot(x1 - x0, y1 - y0);
    for (let t = 0; t <= l; t += 0.5)
      n.set(x0 + ((x1 - x0) * t) / l, y0 + ((y1 - y0) * t) / l, P.vien);
  }
  // mũi đen, mắt sáng có quầng
  n.chunhat(45, 69, 3, 4, P.mui);
  for (let yy = -3; yy <= 3; yy++)
    for (let xx = -3; xx <= 3; xx++)
      if (Math.hypot(xx, yy) < 3.2 && bayer(61 + xx, 61 + yy) < 0.5)
        n.phu(61 + xx, 61 + yy, P.ngoc, 0.6);
  n.chunhat(60, 60, 3, 2, P.mat);
  n.set(60, 61, P.ngoc);
  // tai
  n.da(
    [
      [68, 55],
      [80, 50],
      [74, 59],
    ],
    P.longSang,
  );
  n.set(74, 54, P.bom);
  // gạc phía gần (lớn, sáng)
  const gan = gac(n, HAT + 3, 64, 51, -Math.PI / 2 - 1.0, 38, 4, 0.008, false, -1);
  // quầng sáng quanh gạc (một lần mỗi điểm)
  const quang = new Uint8Array(W * H);
  for (const [px, py] of [...gan, ...xa])
    for (let yy = -3; yy <= 3; yy++)
      for (let xx = -3; xx <= 3; xx++) {
        const X = Math.round(px + xx);
        const Y = Math.round(py + yy);
        if (X >= 0 && Y >= 0 && X < W && Y < H && Math.hypot(xx, yy) < 3.2) quang[Y * W + X] = 1;
      }
  for (let k = 0; k < quang.length; k++) {
    const x = k % W;
    const y = Math.floor(k / W);
    if (!quang[k]) continue;
    const c = n.get(x, y);
    // chỉ phủ lên nền (không phủ lên chính gạc đã sáng)
    if (((c >> 8) & 255) < 200 && bayer(x, y) < 0.55) n.phu(x, y, P.ngoc, 0.35);
  }
  // tinh thể và nấm sáng hai bên chân
  tinhThe(n, HAT + 6, 28, GO + 2, 13);
  tinhThe(n, HAT + 7, 156, GO + 1, 16);
  nam(n, 46, GO + 1, 5);
  nam(n, 142, GO + 2, 4);
  nam(n, 58, GO + 2, 3);
  n.dom(HAT + 8, { n: 22, vung: [24, 10, 156, 150], mau: P.ngoc, loi: P.ngocSang, a: 0.4 });
  n.gonMau(12);
  return n.s;
}
