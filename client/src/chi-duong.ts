// HÌNH DẪN ĐƯỜNG (#3896, QUYET_DINH_M3 mục 152): mũi tên chỉ hướng, dấu đích trong cảnh, ghim trên bản đồ nhỏ / lớn, biển số khoảng cách. CHỜ DUYỆT (thẻ UI-20), CHƯA nối vào game.
// Vẽ bằng ĐA GIÁC, không có tệp ảnh: một bộ nét cho cả Phaser (`veNetPhaser`) lẫn canvas bản đồ (`veNetCanvas`) và trang duyệt (`scripts/giao-dien/chi-duong.mjs`).
//
// Mọi hình xếp ba lớp từ ngoài vào: viền NGÀ (tách khỏi nền tối), viền MỰC (tách khỏi tuyết, cát), thân VÀNG có lõi SON. Hai loại đích khác nhau ở DÁNG, không chỉ ở màu:
//   tới nơi trong bản đồ này = mũi tên đơn, vòng tròn bốn mũi chụm, ghim giọt nước;
//   còn phải qua CỔNG        = mũi tên có thêm một vạch đuôi, khung thoi hai vạch tiến, hình cổng mái cong.

/** Một mảng màu: đa giác `[x0, y0, x1, y1, ...]`, vẽ theo thứ tự trong danh sách. */
export interface Net {
  readonly d: readonly number[];
  readonly mau: number;
  readonly a: number;
}

const NGA = 0xfff6dc;
const MUC = 0x1d1409;
const VANG = 0xffd74a;
const VANG_TOI = 0xd98e1a;
const SON = 0xe2432a;

/** Nới đa giác ra `r` (góc nhọn bị chặn ở 1,8 `r` để mũi không thành gai). */
export function noi(d: readonly number[], r: number): number[] {
  const n = d.length / 2;
  let dt = 0;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    dt += d[2 * i] * d[2 * j + 1] - d[2 * j] * d[2 * i + 1];
  }
  const s = dt > 0 ? 1 : -1;
  const phap = (i: number, j: number): [number, number] => {
    const [x, y] = [d[2 * j] - d[2 * i], d[2 * j + 1] - d[2 * i + 1]];
    const l = Math.hypot(x, y) || 1;
    return [(s * y) / l, (-s * x) / l];
  };
  const ra: number[] = [];
  for (let i = 0; i < n; i++) {
    const [ax, ay] = phap((i + n - 1) % n, i);
    const [bx, by] = phap(i, (i + 1) % n);
    const k = r / Math.max(0.2, 1 + ax * bx + ay * by);
    let [mx, my] = [(ax + bx) * k, (ay + by) * k];
    const l = Math.hypot(mx, my);
    if (l > 1.8 * r) [mx, my] = [(mx * 1.8 * r) / l, (my * 1.8 * r) / l];
    ra.push(d[2 * i] + mx, d[2 * i + 1] + my);
  }
  return ra;
}

/** Viền ngà và viền mực của MỌI mảnh nằm dưới thân của mọi mảnh: hai mảnh gần nhau không cắt viền của nhau. */
function coVien(manh: readonly (readonly number[])[], than: readonly Net[], day = 1): Net[] {
  return [
    ...manh.map((d) => ({ d: noi(d, 3.4 * day), mau: NGA, a: 0.85 })),
    ...manh.map((d) => ({ d: noi(d, 2 * day), mau: MUC, a: 1 })),
    ...than,
  ];
}
const net = (d: readonly number[], mau: number, a = 1): Net => ({ d, mau, a });

/** Mũi tên chỉ sang PHẢI quanh gốc (0, 0), cỡ điểm ảnh thế giới; chỗ gọi tự xoay. `cong`: đích ở bản đồ khác, mũi tên đang chỉ tới cổng. */
export function muiTen(cong = false): Net[] {
  const than = [20, 0, -10, -12, -4, 0, -10, 12];
  const vach = [-11, 0, -17, -12, -23, -12, -17, 0, -23, 12, -17, 12];
  return coVien(cong ? [vach, than] : [than], [
    ...(cong
      ? [net([-11, 0, -17, -12, -23, -12, -17, 0], VANG), net([-11, 0, -17, 0, -23, 12, -17, 12], VANG_TOI)] // prettier-ignore
      : []),
    net([20, 0, -10, -12, -4, 0], VANG),
    net([20, 0, -4, 0, -10, 12], VANG_TOI),
    net([11, 0, 3, -3, 0, 0, 3, 3], SON),
  ]);
}

/** Bẹp theo chiều dọc: vòng nằm trên mặt đất. */
const BEP = 0.55;
const dat = (d: readonly number[]) => d.map((v, i) => (i % 2 ? v * BEP : v));

/**
 * Dấu đích nằm trên MẶT ĐẤT quanh chân đích, vẽ DƯỚI người / cổng. `pha` 0..1 là nhịp (`nhip`): mũi chụm vào rồi giãn ra; 0 = đứng yên.
 * Không đặt gì trên đầu vì chỗ đó là dấu nhiệm vụ của NPC.
 */
export function dauDich(cong = false, pha = 0): Net[] {
  const day = 2.6 * (1 - Math.cos(pha * 2 * Math.PI)); // 0 -> 5,2 -> 0
  const manh: number[][] = [];
  const quay = (d: readonly number[], g: number) => {
    const [c, s] = [Math.cos(g), Math.sin(g)];
    const ra: number[] = [];
    for (let i = 0; i < d.length; i += 2) ra.push(d[i] * c - d[i + 1] * s, d[i] * s + d[i + 1] * c);
    return ra;
  };
  const vang: number[][] = [];
  const son: number[][] = [];
  if (cong) {
    // khung thoi hở bốn góc
    for (let i = 0; i < 4; i++)
      vang.push(dat(quay([36, 7, 7, 36, 4, 33, 33, 4], (i * Math.PI) / 2)));
    // hai vạch tiến về phía trên (vào cổng)
    for (const y of [3, 17])
      son.push(dat([0, y - 17 - day, 13, y - 3 - day, 13, y + 4 - day, 0, y - 10 - day, -13, y + 4 - day, -13, y - 3 - day])); // prettier-ignore
  } else {
    for (let i = 0; i < 4; i++) {
      const cung: number[] = [];
      for (let k = 0; k <= 6; k++) cung.push(Math.cos(0.3 + k * 0.1618) * 32, Math.sin(0.3 + k * 0.1618) * 32); // prettier-ignore
      for (let k = 6; k >= 0; k--) cung.push(Math.cos(0.3 + k * 0.1618) * 28, Math.sin(0.3 + k * 0.1618) * 28); // prettier-ignore
      vang.push(dat(quay(cung, (i * Math.PI) / 2)));
      son.push(dat(quay([20 - day, 0, 33 - day, -6, 33 - day, 6], (i * Math.PI) / 2)));
    }
  }
  manh.push(...vang, ...son);
  return coVien(manh, [...vang.map((d) => net(d, VANG)), ...son.map((d) => net(d, SON))], 0.6);
}

/** Ghim bản đồ, MŨI (hoặc chân cổng) đúng ở (0, 0), cao 16-17: bản đồ nhỏ nhân `GHIM_NHO`, bản đồ lớn `GHIM_LON` (rồi nhân tiếp điểm ảnh canvas mỗi px CSS). */
export function ghim(cong = false): Net[] {
  if (cong) {
    // mái hai đầu hất lên, hai cột, lòng cổng tối có đèn son
    const mai = [-4, -17, 4, -17, 5.6, -14, 10, -14.6, 8.6, -10.6, -8.6, -10.6, -10, -14.6, -5.6, -14]; // prettier-ignore
    const than = [-6.6, -10.6, 6.6, -10.6, 6.6, 0, -6.6, 0];
    return coVien([mai, than], [
      net(than, VANG_TOI),
      net([-3.6, -8.8, 3.6, -8.8, 3.6, 0, -3.6, 0], MUC),
      net([0, -7.6, 2.3, -4.6, 0, -1.6, -2.3, -4.6], SON),
      net(mai, VANG),
    ], 0.75); // prettier-ignore
  }
  const [R, CY] = [5.8, -10.2];
  const g = Math.acos(R / -CY); // chỗ cạnh thẳng tiếp xúc vòng tròn
  const giot = [0, 0];
  for (let k = 0; k <= 16; k++) {
    const t = Math.PI / 2 - g - (k / 16) * (2 * Math.PI - 2 * g);
    giot.push(Math.cos(t) * R, CY + Math.sin(t) * R);
  }
  const mat: number[] = [];
  for (let k = 0; k < 10; k++) mat.push(Math.cos((k * Math.PI) / 5) * 2.7, CY + Math.sin((k * Math.PI) / 5) * 2.7); // prettier-ignore
  return coVien([giot], [net(giot, VANG), net(mat, SON)], 0.75);
}
export const GHIM_NHO = 0.85;
export const GHIM_LON = 1.25;

/** Biển nền của số khoảng cách, tâm (0, 0); chữ ngà cỡ 13 px đặt giữa. `w` = bề ngang chữ. */
export const BIEN_CAO = 18;
export function bienSo(w: number): Net[] {
  const hinh = (le: number) => {
    const [a, b] = [w / 2 + 7 - le, BIEN_CAO / 2 - le];
    return [-a + 4, -b, a - 4, -b, a, 0, a - 4, b, -a + 4, b, -a, 0];
  };
  return [net(hinh(0), VANG_TOI, 0.95), net(hinh(1.2), MUC, 0.9)];
}

/** Hộp người + hai dòng tên trên đầu, tính từ chân (px thế giới): mũi tên và biển số không được vào đây. */
export const HOP_NGUOI = { tren: -94, duoi: 6 } as const;
const MUI_BK = 20;

/**
 * Tâm mũi tên so với CHÂN nhân vật khi chỉ theo `goc`: chạy trên mép một khung bao người và tên nên chỉ lên trên cũng không đè tên; đổi hướng thì trượt liền, không nhảy.
 * `nuaTen` = nửa bề ngang dòng tên dài nhất (px thế giới).
 */
export function choMuiTen(goc: number, nuaTen = 50): { x: number; y: number } {
  const [c, s] = [Math.cos(goc), Math.sin(goc)];
  const g = -20; // tia xuất phát từ giữa thân
  const ngang = (nuaTen + MUI_BK) / Math.max(1e-6, Math.abs(c));
  const doc =
    (s < 0 ? HOP_NGUOI.tren - MUI_BK - g : HOP_NGUOI.duoi + MUI_BK - g) / (Math.abs(s) < 1e-6 ? 1e-6 : s); // prettier-ignore
  const r = Math.min(ngang, Math.abs(doc));
  return { x: c * r, y: g + s * r };
}

/**
 * Tâm biển số so với tâm mũi tên: nằm PHÍA NGOÀI mũi tên theo hướng chỉ, nên cùng `choMuiTen` thì không đè lên mũi tên, người hay tên trên đầu ở bất kỳ hướng nào.
 * `w` = bề ngang chữ, `goc` = hướng chỉ (radian).
 */
export function choBienSo(goc: number, w: number): { x: number; y: number } {
  const [c, s] = [Math.cos(goc), Math.sin(goc)];
  const xa = 25 + Math.abs(c) * (w / 2 + 7) + Math.abs(s) * (BIEN_CAO / 2);
  return { x: c * xa, y: s * xa };
}

/** Nhịp 0..1 (một vòng 1,4 giây); `tinh` = giảm chuyển động: luôn 0. */
export function nhip(ms: number, tinh: boolean): number {
  return tinh ? 0 : (ms % 1400) / 1400;
}

/** Phần của `Phaser.GameObjects.Graphics` cần dùng. */
export interface ButPhaser {
  fillStyle(mau: number, a?: number): unknown;
  fillPoints(p: { x: number; y: number }[], dong?: boolean): unknown;
}
/** Vẽ vào Graphics (chỗ gọi tự `clear()`), gốc hình ở (x, y), phóng `k`. */
export function veNetPhaser(g: ButPhaser, ds: readonly Net[], x = 0, y = 0, k = 1): void {
  for (const n of ds) {
    g.fillStyle(n.mau, n.a);
    const p: { x: number; y: number }[] = [];
    for (let i = 0; i < n.d.length; i += 2) p.push({ x: x + n.d[i] * k, y: y + n.d[i + 1] * k });
    g.fillPoints(p, true);
  }
}

type ButCanvas = Pick<
  CanvasRenderingContext2D,
  "fillStyle" | "globalAlpha" | "beginPath" | "moveTo" | "lineTo" | "closePath" | "fill"
>;
/** Vẽ vào canvas 2D, gốc hình ở (x, y), phóng `k`; trả `globalAlpha` về như cũ. */
export function veNetCanvas(c: ButCanvas, ds: readonly Net[], x: number, y: number, k = 1): void {
  const cu = c.globalAlpha;
  for (const n of ds) {
    c.globalAlpha = cu * n.a;
    c.fillStyle = `#${n.mau.toString(16).padStart(6, "0")}`;
    c.beginPath();
    for (let i = 0; i < n.d.length; i += 2)
      if (i) c.lineTo(x + n.d[i] * k, y + n.d[i + 1] * k);
      else c.moveTo(x + n.d[i] * k, y + n.d[i + 1] * k);
    c.closePath();
    c.fill();
  }
  c.globalAlpha = cu;
}
