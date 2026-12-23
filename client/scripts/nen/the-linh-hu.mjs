// NEN-04: thẻ bản đồ LINH HƯ BÍ CẢNH tự làm, 270x180, dựng bằng bộ khung `khung.mjs` (#2379, lô 2).
// Cảnh: lòng hang sâu tông lam ngọc (màu `bi_canh_linh_hu` #7fe3d4); vòm hang tối viền quanh khung, khe trời trên vòm rọi cột sáng xuống;
// cụm tinh thể ngọc lam phát sáng mọc từ nền và vách; nấm phát sáng chụp tròn; hồ nước tĩnh phản chiếu ánh ngọc; đốm linh quang lơ lửng. Không chữ, không người.
import { bayer, mix, Nen, rng } from "./khung.mjs";

export const W = 270;
export const H = 180;
const HAT = 2026122104;

const P = {
  sau: 0x0e2a34,
  sau2: 0x1e4a54,
  vach: 0x0a1a22,
  vachSang: 0x2a6a6e,
  ngoc: 0x7fe3d4,
  ngocSang: 0xe0fff8,
  ngocToi: 0x2a8a8a,
  nam: 0x9ad0ff,
  namSang: 0xe8f6ff,
  chan: 0xd8e8e0,
  nuoc: 0x0c2a38,
};

/** Cụm tinh thể: vài lăng trụ nhọn toả ra từ gốc, mặt trái sáng / mặt phải tối, đỉnh sáng nhất; quầng mờ quanh gốc. */
export function tinhThe(n, seed, x, y, co) {
  const r = rng(seed);
  // quầng sáng lên nền / vách xung quanh
  for (let yy = -co * 2; yy <= co; yy++)
    for (let xx = -co * 2; xx <= co * 2; xx++) {
      const d = Math.hypot(xx / 2, yy) / (co * 1.2);
      if (d < 1 && bayer(x + xx, y + yy) < (1 - d) * 0.5) n.phu(x + xx, y + yy, P.ngoc, 0.35);
    }
  const so = 3 + Math.floor(r() * 3);
  for (let i = 0; i < so; i++) {
    const goc = -Math.PI / 2 + (i - (so - 1) / 2) * 0.38 + (r() - 0.5) * 0.2;
    const dai = co * (0.8 + r() * 0.9) * (i === Math.floor(so / 2) ? 1.35 : 1);
    const rong = Math.max(1.5, co * 0.28);
    for (let t = 0; t <= dai; t += 0.5) {
      const w = t > dai - rong * 1.6 ? (rong * (dai - t)) / (rong * 1.6) : rong;
      const cx = x + Math.cos(goc) * t;
      const cy = y + Math.sin(goc) * t;
      for (let k = -w; k <= w; k += 0.5) {
        const px = cx - Math.sin(goc) * k;
        const py = cy + Math.cos(goc) * k;
        const c =
          t > dai - 2
            ? P.ngocSang
            : k < -w * 0.2
              ? mix(P.ngoc, P.ngocSang, 0.45)
              : k > w * 0.4
                ? P.ngocToi
                : P.ngoc;
        n.set(px, py, c);
      }
    }
  }
}

/** Nấm phát sáng: chân trắng ngà, chụp tròn lam nhạt có chấm sáng, quầng nhỏ. */
export function nam(n, x, y, co) {
  for (let i = 0; i < co * 1.4; i++) n.set(x, y - i, P.chan);
  const cy = y - co * 1.4;
  for (let yy = -co; yy <= 0; yy++)
    for (let xx = -co * 1.4; xx <= co * 1.4; xx++)
      if ((xx * xx) / (co * co * 1.96) + (yy * yy) / (co * co) <= 1)
        n.set(x + xx, cy + yy, yy < -co * 0.5 && xx < 0 ? P.namSang : P.nam);
  n.set(x - 1, cy - co * 0.6, 0xffffff);
  n.set(x + co * 0.6, cy - 1, 0xffffff);
  for (const [dx, dy] of [
    [-co * 2, 0],
    [co * 2, 0],
    [0, -co * 1.6],
  ])
    n.phu(x + dx, cy + dy, P.nam, 0.3);
}

export function theLinhHu() {
  const n = new Nen(W, H);
  const MAT_NUOC = 136;
  // lòng hang: sáng dần về giữa (vùng xa có ánh ngọc)
  n.troi([
    [0, P.vach],
    [0.35, P.sau],
    [0.6, P.sau2],
    [1, P.sau],
  ]);
  // vách hang xa: khối đá lam sẫm nhấp nhô, mép sáng nhạt
  n.nui(HAT + 1, {
    y: 132,
    cao: 46,
    buoc: 26,
    mau: 0x163a44,
    vien: P.vachSang,
    chan: P.sau,
    nhon: 0.3,
  });
  n.suong(HAT + 2, { y: 118, day: 10, mau: P.ngoc, dac: 0.28 });
  // cột sáng từ khe trời rọi chéo xuống
  for (let y = 0; y < MAT_NUOC; y++) {
    const x0 = 120 + y * 0.32;
    const rong = 10 + y * 0.16;
    for (let x = Math.round(x0 - rong); x <= x0 + rong; x++) {
      const d = Math.abs(x - x0) / rong;
      if (bayer(x, y) < (1 - d) * 0.45) n.phu(x, y, 0xc8fff4, 0.35);
    }
  }
  // nền hang trước hồ
  for (let x = 0; x < W; x++) {
    const top = Math.round(MAT_NUOC - 4 + Math.sin(x * 0.07) * 2);
    for (let y = top; y < MAT_NUOC; y++) n.set(x, y, y === top ? P.vachSang : 0x123038);
  }
  tinhThe(n, HAT + 3, 70, MAT_NUOC - 4, 14);
  tinhThe(n, HAT + 4, 186, MAT_NUOC - 3, 18);
  tinhThe(n, HAT + 5, 222, MAT_NUOC - 4, 10);
  nam(n, 100, MAT_NUOC - 3, 5);
  nam(n, 112, MAT_NUOC - 3, 3);
  nam(n, 152, MAT_NUOC - 4, 6);
  n.nuoc(HAT + 6, { y0: MAT_NUOC, mau: P.nuoc, tron: 0.45, gon: P.ngoc, soGon: 30 });
  // vòm hang gần: viền tối quanh khung (trên + hai bên), mép trong sáng nhạt + nhũ đá rủ xuống
  const vom = (x) => {
    const t = (x - W / 2) / (W / 2);
    return 14 + 70 * t ** 6 + Math.sin(x * 0.21) * 3;
  };
  for (let x = 0; x < W; x++) {
    const b = Math.round(vom(x));
    for (let y = 0; y < b; y++) n.set(x, y, y >= b - 1 ? P.vachSang : P.vach);
  }
  const r = rng(HAT + 7);
  for (let i = 0; i < 18; i++) {
    const x = Math.floor(10 + r() * (W - 20));
    const b = vom(x);
    const dai = 4 + r() * 12;
    for (let k = 0; k < dai; k++) {
      const w = Math.max(0, Math.round(2 * (1 - k / dai)));
      for (let d = -w; d <= w; d++) n.set(x + d, b + k, d === -w ? P.vachSang : P.vach);
    }
  }
  // vách gần hai bên đáy (đá tối khung dưới)
  for (let y = 100; y < H; y++) {
    const l = Math.round(((y - 100) / 80) * 30 + Math.sin(y * 0.3) * 2);
    const rr = Math.round(((y - 100) / 80) * 26 + Math.cos(y * 0.27) * 2);
    for (let x = 0; x < l; x++) n.set(x, y, x === l - 1 ? P.vachSang : P.vach);
    for (let x = W - rr; x < W; x++) n.set(x, y, x === W - rr ? P.vachSang : P.vach);
  }
  tinhThe(n, HAT + 8, 18, 172, 13);
  nam(n, 250, 174, 5);
  n.dom(HAT + 9, { n: 26, vung: [20, 30, 250, 170], mau: P.ngoc, loi: P.ngocSang, a: 0.4 });
  n.gonMau(12);
  return n.s;
}
