// Bộ VẼ CÂY theo DÁNG cho cảnh quan đa dạng (QUYET_DINH_M3 mục 84, #2141; lát L4 của `docs/THIET_KE_CANH_DA_DANG.md`).
// Mỗi loại cây của `docs/canh-quan/<id>.md` (cột `Dáng`, `Chân`, `Cao`, `Biến thể`) ra MỘT khung cho mỗi biến thể: vẽ bằng mã, tất định theo hạt giống (id + biến thể).
// Cỡ khung theo ô NHÌN 16 px của `tileset_world.png` (trong game phóng x2): rộng 32 px cho chân 1x1, 64 px cho 2x2; cao 16 px mỗi đơn vị `Cao`. Neo ở GỐC = giữa đáy khung.
// Cùng nét với cây tự làm đã duyệt (CAY-01..10): sáng từ trên-trái, ba tông + mực viền, viền tối 1 px quanh hình, không bán trong suốt.
import { Surface } from "../avatar/surface.mjs";

const ch = (h, i) => (h >> (16 - 8 * i)) & 255;
const mixHex = (a, b, k) =>
  [0, 1, 2].reduce((acc, i) => (acc << 8) | Math.round(ch(a, i) + (ch(b, i) - ch(a, i)) * k), 0);
/** Dải [sáng, gốc, tối, mực] từ một màu gốc (bóng ngả lam lạnh, sáng ngả vàng ấm: cùng công thức với nhân vật theo lớp). */
export const ramp = (hex) => [
  mixHex(hex, 0xfff6dc, 0.36),
  hex,
  mixHex(hex, 0x1c1a34, 0.34),
  mixHex(hex, 0x0e0c1e, 0.7),
];

/** Số giả ngẫu nhiên tất định (mulberry32) từ một chuỗi hạt giống. */
export function rng(seed) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Lưới vẽ: mỗi điểm giữ (dải, sắc độ 0..2); `finish` thêm mực viền rồi tô ra Surface. */
export class Canvas {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.r = new Int8Array(w * h).fill(-1);
    this.t = new Uint8Array(w * h);
    // nét MẢNH (tơ liễu, cành khô, lá trúc): giữ màu của nó thay vì thành mực viền (nét 1 px mà thành mực thì mất hết màu)
    this.thin = new Uint8Array(w * h);
    this.ramps = [];
  }
  use(hex) {
    this.ramps.push(ramp(hex));
    return this.ramps.length - 1;
  }
  put(x, y, r, t, thin = 0) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 1 || y < 1 || x >= this.w - 1 || y >= this.h) return;
    this.r[y * this.w + x] = r;
    this.t[y * this.w + x] = t;
    this.thin[y * this.w + x] = thin;
  }
  has(x, y) {
    return x >= 0 && y >= 0 && x < this.w && y < this.h && this.r[y * this.w + x] >= 0;
  }
  /** Khối tròn có khối: sáng ở trên-trái, tối ở dưới-phải. */
  blob(cx, cy, rx, ry, r) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x + 0.5 - cx) / rx;
        const v = (y + 0.5 - cy) / ry;
        if (u * u + v * v > 1) continue;
        const l = u * -0.6 + v * -0.8;
        this.put(x, y, r, l > 0.3 ? 0 : l < -0.34 ? 2 : 1);
      }
  }
  /** Đoạn dày (thân, cành): nửa trái sáng, nửa phải tối. */
  limb(x0, y0, x1, y1, r0, r1, r, thin = 0) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2) + 1;
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      const cx = x0 + (x1 - x0) * k;
      const cy = y0 + (y1 - y0) * k;
      const rad = r0 + (r1 - r0) * k;
      for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
        if (Math.abs(dx) > rad + 0.01) continue;
        this.put(
          cx + dx,
          cy,
          r,
          thin ? thin - 1 : dx < -rad * 0.3 ? 0 : dx > rad * 0.3 ? 2 : 1,
          thin ? 1 : 0,
        );
      }
    }
  }
  finish() {
    const s = new Surface(this.w, this.h);
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        const i = y * this.w + x;
        if (this.r[i] < 0) continue;
        const edge =
          !this.has(x - 1, y) ||
          !this.has(x + 1, y) ||
          !this.has(x, y - 1) ||
          (y < this.h - 1 && !this.has(x, y + 1));
        s.set(x, y, this.ramps[this.r[i]][edge && !this.thin[i] ? 3 : this.t[i]]);
      }
    return s;
  }
}

/** Thân + rễ xoè chạm đáy khung (điểm neo ở gốc). */
function trunk(c, R, cx, top, base, r) {
  const y1 = c.h - 1;
  c.limb(cx, top, cx, y1, r * 0.8, r, base);
  c.limb(cx - r - 1, y1, cx - r * 0.4, y1 - 3, 0.6, 0.9, base);
  c.limb(cx + r + 1, y1, cx + r * 0.4, y1 - 3, 0.6, 0.9, base);
  // vân vỏ
  for (let y = top + 2; y < y1 - 1; y += 3)
    if (R() < 0.7) c.put(cx + (R() < 0.5 ? -1 : 0), y, base, 2);
}
/** Cụm lá sáng / tối rải trên tán để tán không phẳng. */
function leafTexture(c, R, r, n) {
  for (let i = 0; i < n; i++) {
    const x = 2 + Math.floor(R() * (c.w - 4));
    const y = 2 + Math.floor(R() * (c.h - 4));
    if (c.r[y * c.w + x] !== r) continue;
    const t = R() < 0.55 ? 0 : 2;
    c.put(x, y, r, t);
    if (R() < 0.6) c.put(x + 1, y, r, t);
    if (R() < 0.35) c.put(x, y + 1, r, t);
  }
}
/** Chấm hoa / đốm sáng trên tán (`accent`): mỗi bông 1-2 điểm. */
function dots(c, R, leaf, acc, n, tone = 0) {
  let k = 0;
  for (let i = 0; i < n * 6 && k < n; i++) {
    const x = 2 + Math.floor(R() * (c.w - 4));
    const y = 2 + Math.floor(R() * (c.h - 4));
    if (c.r[y * c.w + x] !== leaf || !c.has(x - 1, y) || !c.has(x + 1, y) || !c.has(x, y - 1))
      continue;
    c.put(x, y, acc, tone);
    c.put(x + 1, y, acc, tone === 0 ? 1 : 0);
    if (R() < 0.6) c.put(x, y - 1, acc, 0);
    if (R() < 0.35) c.put(x + 1, y + 1, acc, 2);
    k++;
  }
}

/** Các dáng cây. `o`: `{ dang, w, h (ô), leaf, trunk, accent?, seed }`. */
const DANG = {
  /** Tán tròn nhiều thuỳ (cây nền). */
  vua(c, R, P) {
    const cx = c.w / 2;
    const top = Math.round(c.h * 0.5);
    trunk(c, R, cx, top, P.trunk, 2);
    const cy = c.h * 0.36;
    const rx = c.w * 0.4;
    c.blob(cx, cy + 2, rx, c.h * 0.3, P.leaf);
    for (const [dx, dy, k] of [
      [-0.55, 0.1, 0.55],
      [0.55, 0.05, 0.55],
      [-0.2, -0.45, 0.6],
      [0.3, -0.35, 0.55],
    ])
      c.blob(
        cx + dx * rx + (R() - 0.5) * 2,
        cy + dy * c.h * 0.3 + (R() - 0.5) * 2,
        rx * k,
        c.h * 0.2 * (0.9 + R() * 0.3),
        P.leaf,
      );
    leafTexture(c, R, P.leaf, 26);
  },
  /** Như `vua` nhưng phủ hoa. */
  hoa_no(c, R, P) {
    DANG.vua(c, R, P);
    dots(c, R, P.leaf, P.accent, 34);
  },
  /** Cây non: thân mảnh, tán nhỏ. Ba kiểu theo hạt giống (ngả một bên / chẻ hai nhánh / cao gầy nhiều chùm) để hàng cây ven đường không thành một dãy "kẹo mút" giống hệt nhau. */
  non(c, R, P) {
    const cx = c.w / 2;
    const y1 = c.h - 1;
    const kieu = Math.floor(R() * 3);
    const nga = R() < 0.5 ? -1 : 1;
    // chùm lá: một khối chính + 1-2 thuỳ lệch để mép tán không tròn đều
    const chum = (x, y, rx, ry) => {
      c.blob(x, y, rx, ry, P.leaf);
      c.blob(x - nga * rx * 0.7, y + ry * 0.35, rx * 0.6, ry * 0.6, P.leaf);
      if (R() < 0.7) c.blob(x + nga * rx * 0.6, y - ry * 0.4, rx * 0.55, ry * 0.55, P.leaf);
    };
    if (kieu === 0) {
      // ngả một bên: thân cong, tán lệch theo hướng ngả
      const tx = cx + nga * (2 + R() * 2);
      const ty = c.h * (0.44 + R() * 0.06);
      c.limb(cx, y1, cx + nga, c.h * 0.7, 1.2, 1, P.trunk);
      c.limb(cx + nga, c.h * 0.7, tx, ty, 1, 0.8, P.trunk);
      chum(tx + nga, ty - 3, 6 + R() * 1.5, 5 + R());
      c.blob(tx - nga * 5, ty + 1, 3, 2.4, P.leaf);
    } else if (kieu === 1) {
      // chẻ hai nhánh: hai chùm cao thấp khác nhau, hở thân ở giữa
      const fy = c.h * (0.62 + R() * 0.06);
      c.limb(cx, y1, cx, fy, 1.2, 1, P.trunk);
      const ax = cx - nga * (5 + R() * 1.5);
      const ay = c.h * 0.4;
      const bx = cx + nga * (4 + R() * 1.5);
      const by = c.h * 0.52;
      c.limb(cx, fy, ax, ay + 2, 0.8, 0.6, P.trunk);
      c.limb(cx, fy, bx, by + 2, 0.8, 0.6, P.trunk);
      chum(ax, ay - 1, 5 + R(), 4.4 + R() * 0.8);
      chum(bx, by - 1, 4 + R(), 3.4 + R() * 0.6);
    } else {
      // cao gầy: thân thẳng, ba chùm nhỏ so le nhỏ dần lên ngọn
      const top = c.h * (0.3 + R() * 0.05);
      c.limb(cx, y1, cx, top + 3, 1.1, 0.7, P.trunk);
      c.blob(cx - nga * 3, c.h * 0.58, 4.4, 3, P.leaf);
      c.blob(cx + nga * 3, c.h * 0.47, 4, 2.8, P.leaf);
      c.blob(cx - nga, top + 2, 3.6 + R(), 3.4, P.leaf);
      c.blob(cx, top - 1, 2, 2, P.leaf);
    }
    leafTexture(c, R, P.leaf, 10);
    if (P.accent >= 0) dots(c, R, P.leaf, P.accent, 5);
  },
  /** Cổ thụ: thân to có bọng, rễ nổi, tán rộng nhiều tầng. */
  co_thu(c, R, P) {
    const cx = c.w / 2;
    const top = Math.round(c.h * 0.42);
    const tr = c.w * 0.1;
    trunk(c, R, cx, top, P.trunk, tr);
    for (const sx of [-1, 1])
      for (let i = 0; i < 5; i++)
        for (let j = 0; j <= 4 - i; j++)
          c.put(cx + sx * (tr + i), c.h - 1 - j, P.trunk, sx < 0 ? 0 : 2);
    c.limb(cx - 1, top + 6, cx - c.w * 0.24, top - 4, 1.6, 1, P.trunk);
    c.limb(cx + 1, top + 5, cx + c.w * 0.26, top - 3, 1.6, 1, P.trunk);
    // bọng cây
    c.blob(cx + 1, c.h * 0.72, 2, 3, P.trunk);
    for (let y = -2; y <= 2; y++) c.put(cx + 1, c.h * 0.72 + y, P.trunk, 2);
    const cy = c.h * 0.3;
    c.blob(cx, cy + 3, c.w * 0.44, c.h * 0.24, P.leaf);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + R();
      c.blob(
        cx + Math.cos(a) * c.w * 0.3,
        cy + Math.sin(a) * c.h * 0.14,
        c.w * (0.15 + R() * 0.06),
        c.h * (0.11 + R() * 0.04),
        P.leaf,
      );
    }
    c.blob(cx - c.w * 0.1, cy - c.h * 0.12, c.w * 0.2, c.h * 0.12, P.leaf);
    leafTexture(c, R, P.leaf, 110);
    if (P.accent >= 0) dots(c, R, P.leaf, P.accent, 14);
  },
  /** Tùng / bách: tháp nhiều tầng lá, mỗi tầng là một vòng cành rủ (mép dưới lượn sóng, ngọn cành nhọn). */
  tung_bach(c, R, P) {
    const cx = c.w / 2;
    c.limb(cx, c.h * 0.7, cx, c.h - 1, 1.4, 1.8, P.trunk);
    const tiers = Math.max(3, Math.round(c.h / 12));
    const y0 = 3;
    const y1 = c.h - 7;
    const buoc = (y1 - y0) / tiers;
    for (let i = tiers - 1; i >= 0; i--) {
      const ty = Math.round(y0 + buoc * i);
      const th = Math.round(buoc * 1.55);
      const half = c.w * (0.16 + 0.26 * ((i + 1) / tiers));
      const pha = Math.floor(R() * 6);
      for (let x = -Math.ceil(half); x <= Math.ceil(half); x++) {
        const ax = Math.abs(x);
        if (ax > half) continue;
        // sườn tầng: dốc từ ngọn xuống mép; mép dưới: sóng tam giác chu kỳ 6 px, biên độ 2 px (không có khe 1 px)
        const tren = Math.floor((th - 3) * (ax / half));
        const song = Math.abs(((Math.round(cx + x) + pha) % 6) - 3);
        const duoi = th - 1 - (song === 0 ? 0 : song === 3 ? 2 : 1) - (ax > half - 1.5 ? 1 : 0);
        for (let y = tren; y <= duoi; y++) {
          const k = (y - tren) / Math.max(1, duoi - tren);
          const t = y >= duoi - 1 ? 2 : x < -half * 0.2 && k < 0.6 ? 0 : x > half * 0.4 ? 2 : 1;
          c.put(cx + x, ty + y, P.leaf, t);
        }
      }
      // bóng đổ của tầng trên xuống tầng này: một hàng tối ngay dưới mép tầng trên, chỉ ở chỗ tầng này đã có lá
      if (i > 0) {
        const ys = Math.round(y0 + buoc * (i - 1)) + th;
        const hTren = Math.floor(c.w * (0.16 + 0.26 * (i / tiers)));
        for (let x = -hTren; x <= hTren; x++)
          if (c.has(Math.round(cx + x), ys)) c.put(cx + x, ys, P.leaf, 2);
      }
    }
    if (P.accent >= 0) dots(c, R, P.leaf, P.accent, 9);
  },
  /** Bụi trúc: ba thân có đốt (2 px), ngọn ngả, chùm lá nhọn xoè hai bên. */
  truc(c, R, P) {
    const xs = [c.w * 0.3, c.w * 0.5, c.w * 0.68];
    xs.forEach((x, i) => {
      const top = 3 + Math.floor(R() * 4) + (i === 1 ? 0 : 3);
      const lean = (i - 1) * 2.4;
      const at = (y) => x + lean * ((c.h - 1 - y) / (c.h - top)) ** 2;
      // chùm lá: mỗi chùm ba lá nhọn toả từ một mắt
      for (let j = 0; j < 4; j++) {
        const ly = top + 1 + j * 5 + Math.floor(R() * 2);
        if (ly > c.h - 9) break;
        const dir = (j + i) % 2 ? 1 : -1;
        for (const [ang, len] of [
          [-0.5, 6],
          [0.1, 7],
          [0.7, 5],
        ])
          for (let d = 1; d <= len; d++) {
            const px = at(ly) + dir * d * Math.cos(ang);
            const py = ly + d * Math.sin(ang);
            c.put(px, py, P.leaf, d < len * 0.5 ? 1 : 2, 1);
            if (d > 1 && d < len - 1) c.put(px, py + 1, P.leaf, 2, 1);
          }
      }
      for (let y = top; y < c.h; y++) {
        const knot = (y - top) % 6 === 5;
        c.put(at(y), y, P.trunk, knot ? 2 : 1, 1);
        c.put(at(y) + 1, y, P.trunk, 2, 1);
      }
    });
  },
  /** Liễu: vòm lá + tơ liễu rủ dài. */
  lieu(c, R, P) {
    const cx = c.w / 2;
    const d = R() < 0.5 ? -1 : 1;
    const yv = c.h * 0.42; // chạc: thân chẻ thành hai cành vươn cong ra hai bên
    trunk(c, R, cx - d, Math.round(yv), P.trunk, 1.8);
    c.limb(cx - d, yv + 1, cx - d * c.w * 0.3, c.h * 0.22, 1.3, 0.7, P.trunk);
    c.limb(cx - d, yv + 1, cx + d * c.w * 0.24, c.h * 0.17, 1.2, 0.7, P.trunk);
    c.limb(cx - d, yv + 3, cx + d * c.w * 0.36, c.h * 0.3, 0.9, 0.5, P.trunk);
    // tán: vòm RỘNG hơn cao, lệch tâm, nhiều vồng (không phải một mũ tròn)
    const vong = [
      [-d * 0.26, 0.2, 0.2, 0.11],
      [d * 0.2, 0.15, 0.24, 0.12],
      [d * 0.34, 0.27, 0.14, 0.09],
      [-d * 0.02, 0.23, 0.2, 0.1],
      [-d * 0.38, 0.29, 0.1, 0.07],
    ];
    for (const [ux, uy, rx, ry] of vong)
      c.blob(cx + ux * c.w, c.h * uy, c.w * rx, c.h * ry, P.leaf);
    leafTexture(c, R, P.leaf, 14); // trước rèm: đốm tối rơi lên lọn mảnh sẽ thành chấm mực
    // rèm lá: từng LỌN 2-3 cột liền nhau, dài ngắn so le, hai bên dài gần chạm đất, giữa ngắn để lộ thân
    let x = 2;
    while (x < c.w - 2) {
      const rong = 2 + Math.floor(R() * 2);
      const u = Math.abs(x + rong / 2 - cx) / (c.w / 2);
      const dai = c.h * (0.16 + 0.42 * Math.min(1, u * 1.25)) * (0.75 + R() * 0.35);
      for (let i = 0; i < rong && x + i < c.w - 2; i++) {
        const X = x + i;
        // đỉnh lọn = đáy tán ngay trên cột đó
        let y0 = -1;
        for (let y = Math.round(c.h * 0.42); y > 1; y--)
          if (c.r[y * c.w + X] === P.leaf) {
            y0 = y;
            break;
          }
        if (y0 < 0) continue;
        const n = dai - (i === 0 || i === rong - 1 ? 2 + R() * 2 : 0);
        const huong = Math.sign(X - cx) || 1;
        for (let y = 1; y < n; y++) {
          const yy = y0 + y;
          if (yy >= c.h - 2) break;
          const k = y / n;
          const lac = Math.round(Math.sin(y / 5 + x) * 0.7 * k + huong * k * k * 1.2);
          const t = i === 0 ? 0 : i === rong - 1 ? 2 : y % 4 === 3 ? 2 : 1;
          c.put(X + lac, yy, P.leaf, t, 1);
          // lá nhỏ chìa so le hai bên lọn (rèm LÁ chứ không phải băng nhũ), thưa dần về ngọn
          if (i === 0 && y > 2 && y % 3 === 0 && R() < 0.75)
            c.put(X + lac - 1, yy + 1, P.leaf, 1, 1);
          if (i === rong - 1 && y > 3 && y % 3 === 1 && R() < 0.75)
            c.put(X + lac + 1, yy + 1, P.leaf, 2, 1);
        }
      }
      x += rong + (R() < 0.7 ? 1 : 2);
    }
  },
  /** Cây khô: thân trụi, cành gãy. */
  kho(c, R, P) {
    const cx = c.w / 2;
    trunk(c, R, cx, 8, P.trunk, 1.8);
    const br = [
      [0.3, -0.3, 0.5],
      [0.45, 0.34, 0.42],
      [0.6, -0.2, 0.3],
      [0.22, 0.22, 0.3],
    ];
    for (const [fy, dx, len] of br) {
      const y = c.h * fy;
      const x1 = cx + dx * c.w;
      const y1 = y - c.h * len * 0.5;
      c.limb(cx, y + 4, x1, y1, 1.3, 0.8, P.trunk);
      c.limb(x1, y1, x1 + Math.sign(dx) * 3, y1 - 4, 0.4, 0.2, P.trunk, 2);
      c.limb(
        (cx + x1) / 2,
        (y + 4 + y1) / 2,
        (cx + x1) / 2 - Math.sign(dx) * 2,
        y1 - 1,
        0.4,
        0.2,
        P.trunk,
        3,
      );
    }
    if (P.accent >= 0) dots(c, R, P.trunk, P.accent, 3);
  },
  /** Linh mộc: thân sẫm, tán điểm đốm sáng. */
  linh_moc(c, R, P) {
    const cx = c.w / 2;
    const y1 = c.h - 1;
    const fork = c.h * 0.62;
    // thân thuôn hơi uốn, gốc xoè rễ; ba cành chẻ lộ ra dưới tán
    c.limb(cx + 1, y1, cx - 0.5, fork, 2.7, 1.9, P.trunk);
    c.limb(cx - 5, y1, cx - 1.5, y1 - 4, 0.7, 1.2, P.trunk);
    c.limb(cx + 6, y1, cx + 2.5, y1 - 4, 0.7, 1.2, P.trunk);
    for (let y = fork + 3; y < y1 - 2; y += 3)
      if (R() < 0.7) c.put(cx + (R() < 0.5 ? -1 : 1), y, P.trunk, 2);
    c.limb(cx - 1, fork + 1, cx - 9, c.h * 0.4, 1.5, 0.9, P.trunk);
    c.limb(cx, fork + 1, cx + 9, c.h * 0.38, 1.5, 0.9, P.trunk);
    c.limb(cx - 0.5, fork, cx + 0.5, c.h * 0.34, 1.4, 0.9, P.trunk);
    // tán ba thuỳ như mây: hai thuỳ thấp hai bên, một thuỳ cao ở giữa
    c.blob(cx, c.h * 0.3, c.w * 0.26, c.h * 0.13, P.leaf);
    c.blob(cx - 8.5, c.h * 0.35, c.w * 0.21, c.h * 0.115, P.leaf);
    c.blob(cx + 8.5, c.h * 0.33, c.w * 0.21, c.h * 0.115, P.leaf);
    c.blob(cx - 1, c.h * 0.17, c.w * 0.27, c.h * 0.125, P.leaf);
    c.blob(cx + 5, c.h * 0.2, c.w * 0.17, c.h * 0.09, P.leaf);
    leafTexture(c, R, P.leaf, 18);
    dots(c, R, P.leaf, P.accent, 13);
    // vài đốm linh quang lơ lửng quanh thân (nét mảnh: giữ màu, không thành mực)
    for (const [dx, k] of [
      [-7, 0.56],
      [8, 0.6],
      [-5, 0.74],
    ])
      c.put(cx + dx + Math.round(R() * 2), c.h * k + Math.round(R() * 2), P.accent, 0, 1);
  },
};
DANG.khac = DANG.vua;

/** Nhánh chẻ đôi dần (san hô, cành gai): đoạn dày ở gốc, nét mảnh giữ màu ở ngọn. */
function nhanh(c, R, x, y, ang, len, rad, r, depth) {
  const x1 = x + Math.cos(ang) * len;
  const y1 = y - Math.sin(ang) * len;
  c.limb(x, y, x1, y1, rad, rad * 0.75, r, rad < 1.5 ? 1 + (depth % 2) : 0);
  if (depth <= 0) return;
  const s = 0.42 + R() * 0.3;
  nhanh(c, R, x1, y1, ang + s, len * 0.74, rad * 0.72, r, depth - 1);
  nhanh(c, R, x1, y1, ang - s * (0.8 + R() * 0.4), len * 0.7, rad * 0.72, r, depth - 1);
}

/**
 * Loài RIÊNG của từng vùng (cột `Dáng` = `khac`): nhận theo slug cuối của id trong md. `P.leaf` = màu biến thể; màu phụ tự khai bằng `c.use`.
 * Loài `khac` chưa có ở đây thì rơi về dáng `vua` (test `to-canh-quan.test.ts` canh: mọi cây `khac` của 13 md phải có hình riêng).
 */
export const KHAC_CAY = {
  /** Tùng lùn đá: gốc bám tảng đá thấp, thân vặn ngang một bên, ba tầng tán dẹt so le. */
  tung_lun_da(c, R, P) {
    const cx = c.w / 2;
    const d = R() < 0.5 ? -1 : 1;
    const vo = c.use(0x4a3c34);
    const da = c.use(0x7f878f);
    const y1 = c.h - 1;
    c.blob(cx - d * 2, y1 - 2, 8, 3.6, da);
    c.blob(cx + d * 5, y1 - 1, 4, 2.4, da);
    // thân gãy khúc chữ S: từ khe đá ngả ra rồi vặn ngược lên
    c.limb(cx - d * 2, y1 - 4, cx + d * 4, y1 - 11, 1.6, 1.3, vo);
    c.limb(cx + d * 4, y1 - 11, cx - d * 2, y1 - 19, 1.3, 1, vo);
    c.limb(cx + d * 3, y1 - 12, cx + d * 9, y1 - 14, 0.9, 0.6, vo);
    // tán: [lệch, cao so với gốc, nửa rộng, nửa cao]
    for (const [dx, dy, rx, ry] of [
      [8, 15, 6, 2.6],
      [-6, 18, 7, 3],
      [0, 24, 8, 3.4],
    ])
      c.blob(cx + d * dx, y1 - dy, rx, ry, P.leaf);
    leafTexture(c, R, P.leaf, 14);
  },
  /** Cây khô phủ rêu: thân nghiêng chẽ đôi, cành khẳng khiu, rêu bám mặt trên. */
  cay_kho(c, R, P) {
    const cx = c.w / 2;
    const d = R() < 0.5 ? -1 : 1;
    const reu = c.use(0x5f8a58);
    const y1 = c.h - 1;
    trunk(c, R, cx - d * 2, y1 - 7, P.leaf, 1.9);
    c.limb(cx - d * 2, y1 - 6, cx + d, y1 - 15, 1.7, 1.3, P.leaf);
    c.limb(cx + d, y1 - 15, cx + d * 8, y1 - 24, 1.2, 0.7, P.leaf);
    c.limb(cx + d, y1 - 15, cx - d * 5, y1 - 25, 1.1, 0.6, P.leaf);
    c.limb(cx - d, y1 - 11, cx - d * 9, y1 - 15, 0.8, 0.5, P.leaf);
    // cành nhỏ gãy ở đầu
    for (const [a, b, u, v] of [
      [8, 24, 11, 25],
      [6, 21, 7, 27],
      [-5, 25, -8, 27],
      [-4, 22, -1, 27],
      [-9, 15, -11, 18],
    ])
      c.limb(cx + d * a, y1 - b, cx + d * u, y1 - v, 0.4, 0.2, P.leaf, 2);
    // rêu: đốm ngắn trên mặt trên của thân và cành
    for (let x = 2; x < c.w - 2; x++)
      for (let y = 3; y < c.h - 3; y++)
        if (c.has(x, y) && !c.has(x, y - 1) && R() < 0.42) {
          c.put(x, y, reu, R() < 0.5 ? 0 : 1, 1);
          if (c.has(x, y + 1) && R() < 0.5) c.put(x, y + 1, reu, 2, 1);
        }
  },
  /** Đước đầm lầy: rễ chống cong như chân nhện đỡ tán tròn thấp. */
  duoc_dam_lay(c, R, P) {
    const cx = c.w / 2;
    const re = c.use(0x4a3a30);
    const y1 = c.h - 1;
    for (const dx of [-12, -8, -4, 0, 4, 8, 12]) {
      const xm = cx + dx * 0.75;
      const ym = c.h * 0.62 + Math.abs(dx) * 0.25;
      c.limb(cx + dx * 0.2, c.h * 0.5, xm, ym, 0.9, 0.7, re, 2);
      c.limb(xm, ym, cx + dx + (R() - 0.5), y1, 0.7, 0.5, re, dx < 0 ? 1 : 3);
    }
    c.limb(cx, c.h * 0.4, cx, c.h * 0.62, 1.6, 1.3, re);
    c.blob(cx, c.h * 0.3, c.w * 0.4, c.h * 0.24, P.leaf);
    c.blob(cx - 8, c.h * 0.36, c.w * 0.2, c.h * 0.14, P.leaf);
    c.blob(cx + 8, c.h * 0.34, c.w * 0.2, c.h * 0.14, P.leaf);
    leafTexture(c, R, P.leaf, 22);
  },
  /** Cây gai sẫm: thân gần như đen, tán rối, gai nhọn chĩa ra. */
  gai_sam(c, R, P) {
    const cx = c.w / 2;
    const than = c.use(0x2a2630);
    trunk(c, R, cx, Math.round(c.h * 0.55), than, 1.6);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + R() * 0.4;
      const ox = cx + Math.cos(a) * 7;
      const oy = c.h * 0.36 - Math.sin(a) * 5;
      c.limb(ox, oy, ox + Math.cos(a) * 7, oy - Math.sin(a) * 6, 0.5, 0.2, than, 2);
    }
    c.blob(cx, c.h * 0.38, c.w * 0.3, c.h * 0.2, P.leaf);
    c.blob(cx - 6, c.h * 0.3, c.w * 0.17, c.h * 0.12, P.leaf);
    c.blob(cx + 6, c.h * 0.42, c.w * 0.18, c.h * 0.12, P.leaf);
    c.blob(cx + 3, c.h * 0.24, c.w * 0.15, c.h * 0.1, P.leaf);
    leafTexture(c, R, P.leaf, 26);
    // gai lộ trong tán
    for (let i = 0; i < 7; i++) {
      const x = cx + (R() - 0.5) * 16;
      const y = c.h * (0.26 + R() * 0.22);
      c.limb(x, y, x + (R() < 0.5 ? -2 : 2), y - 2, 0.3, 0.2, than, 2);
    }
  },
  /** Bụi kiếm cắm nghiêng: ba bốn thanh kiếm cắm xuống đất, chuôi mục chĩa lên, nghiêng về một phía. */
  bui_kiem_cam_nghieng(c, R, P) {
    const cx = c.w / 2;
    const chuoi = c.use(0x5a4636);
    const dat = c.use(0x5d6067);
    const y1 = c.h - 2;
    const nghieng = R() < 0.5 ? -1 : 1;
    const ks = [
      [-7, 0.5, 21],
      [-1, 0.22, 26],
      [5, 0.42, 19],
      [9, 0.7, 14],
    ];
    for (const [dx, lean, len] of ks) {
      const bx = cx + dx;
      const tx = bx + nghieng * lean * len * 0.5;
      const ty = y1 - len;
      // lưỡi: 3 px = sáng | gốc | tối, giữ màu kim loại (không thành mực), mũi cắm trong đất
      for (let i = 0; i <= len * 2; i++) {
        const k = i / (len * 2);
        const x = Math.round(bx + (tx - bx) * k);
        const y = Math.round(y1 + (ty - y1) * k);
        c.put(x - 1, y, P.leaf, 0, 1);
        c.put(x, y, P.leaf, 1, 1);
        c.put(x + 1, y, P.leaf, 2, 1);
      }
      const ux = (tx - bx) / len;
      const uy = (ty - y1) / len;
      c.limb(tx - 3, ty - nghieng * lean * 1.2, tx + 3, ty + nghieng * lean * 1.2, 0.8, 0.8, chuoi); // chắn tay
      c.limb(tx, ty, tx + ux * 4, ty + uy * 4, 0.8, 0.8, chuoi); // chuôi
      // vết mẻ / gỉ trên lưỡi
      for (let k = 0.25; k < 0.9; k += 0.2 + R() * 0.15)
        c.put(bx + (tx - bx) * k, y1 + (ty - y1) * k, P.leaf, 2, 1);
    }
    c.blob(cx, y1, 12, 2.6, dat);
  },
  /** Táo gai dại: bụi thấp ba vồng (giữa cao, hai bên thấp), gốc ngắn lộ dưới tán, cành gai toả hình quạt, quả khô đỏ sẫm từng chùm. */
  tao_gai_dai(c, R, P) {
    const cx = c.w / 2;
    const canh = c.use(0x4e4034);
    const qua = c.use(0x8e2f2c);
    const d = R() < 0.5 ? -1 : 1;
    // gốc ngắn lộ ra dưới tán (bụi không ngồi bệt thành hộp, cũng không thành hai chân)
    c.limb(cx, c.h - 1, cx, c.h * 0.8, 1.6, 1.2, canh);
    // cành gai toả quạt từ tâm bụi, chìa khỏi tán 4-6 px, mỗi cành một gai ngạnh
    for (const g of [-70, -38, -8, 24, 52, 78]) {
      const a = ((g + R() * 10 - 5 - 90) * Math.PI) / 180;
      const len = c.h * (0.4 + R() * 0.08);
      const x1 = cx + Math.cos(a) * len * 1.15;
      const y1 = c.h * 0.7 + Math.sin(a) * len;
      c.limb(cx, c.h * 0.7, x1, y1, 0.7, 0.3, canh, 2);
      const k = 0.78;
      const mx = cx + (x1 - cx) * k;
      const my = c.h * 0.7 + (y1 - c.h * 0.7) * k;
      c.limb(mx, my, mx + Math.sign(g || 1) * 2, my - 2, 0.3, 0.2, canh, 2);
    }
    // ba vồng lá: giữa cao, hai bên thấp và nhỏ hơn, mép dưới so le
    c.blob(cx - d, c.h * 0.6, c.w * 0.25, c.h * 0.2, P.leaf);
    c.blob(cx - c.w * 0.25, c.h * 0.73, c.w * 0.19, c.h * 0.14, P.leaf);
    c.blob(cx + c.w * 0.26, c.h * 0.71, c.w * 0.18, c.h * 0.15, P.leaf);
    c.blob(cx + d * c.w * 0.1, c.h * 0.48, c.w * 0.13, c.h * 0.1, P.leaf);
    c.blob(cx + d * 2, c.h * 0.84, c.w * 0.22, c.h * 0.1, P.leaf);
    leafTexture(c, R, P.leaf, 18);
    // quả khô: ba chùm 2-3 quả thay vì rắc đều
    for (const [ux, uy] of [
      [-0.24, 0.72],
      [0.05, 0.56],
      [0.25, 0.74],
    ]) {
      const qx = Math.round(cx + ux * c.w + R() * 2 - 1);
      const qy = Math.round(c.h * uy + R() * 2 - 1);
      for (const [ox, oy, t] of [
        [0, 0, 1],
        [1, 1, 2],
        [-1, 1, 1],
      ])
        if (c.has(qx + ox, qy + oy) && (ox === 0 || R() < 0.8)) c.put(qx + ox, qy + oy, qua, t, 1);
      if (c.has(qx, qy - 1)) c.put(qx, qy, qua, 0, 1);
    }
  },
  /** Cây khô khom: thân nghiêng gập, cành gãy nhọn như tay xương. */
  cay_kho_khom(c, R, P) {
    const cx = c.w / 2;
    const y1 = c.h - 1;
    const d = R() < 0.5 ? -1 : 1;
    const gx = cx + d * 1;
    const gy = c.h * 0.46;
    const dx = cx + d * 9;
    const dy = c.h * 0.16;
    c.limb(cx - d * 6, y1, gx, gy, 2.4, 1.9, P.leaf);
    c.limb(gx, gy, dx, dy, 1.9, 1.2, P.leaf);
    c.limb(cx - d * 9, y1, cx - d * 6, y1 - 3, 0.8, 1, P.leaf);
    c.limb(cx - d * 3, y1, cx - d * 5, y1 - 3, 0.8, 1, P.leaf);
    // cành gãy nhọn: ngọn chúc xuống như tay xương
    c.limb(dx, dy, dx + d * 4, dy + 7, 0.9, 0.3, P.leaf, 2);
    c.limb(dx, dy, dx - d * 2, dy - 5, 0.8, 0.3, P.leaf, 3);
    c.limb(gx + d * 3, gy - 6, gx - d * 6, gy - 13, 1, 0.3, P.leaf, 2);
    c.limb(gx - d * 3, gy - 10, gx - d * 7, gy - 8, 0.5, 0.3, P.leaf, 3);
    c.limb(gx + d * 5, gy - 9, gx + d * 11, gy - 4, 0.9, 0.3, P.leaf, 3);
    for (let y = y1 - 4; y > gy; y -= 3)
      c.put(cx - d * 6 + ((y1 - y) / (y1 - gy)) * d * 7, y, P.leaf, 2);
  },
  /** Rặng san hô khô: cụm san hô chết phân nhánh như gạc hươu. */
  rang_san_ho_kho(c, R, P) {
    const cx = c.w / 2;
    const y1 = c.h - 1;
    const de = c.use(0x7f9080);
    nhanh(c, R, cx - 6, y1, Math.PI / 2 + 0.35, 9, 2.5, P.leaf, 3);
    nhanh(c, R, cx + 1, y1, Math.PI / 2 - 0.05, 11, 2.7, P.leaf, 3);
    nhanh(c, R, cx + 8, y1, Math.PI / 2 - 0.4, 8, 2.4, P.leaf, 2);
    c.blob(cx, y1 - 1, 13, 2.8, de);
  },
  /** Chà là cụt ngọn: thân cọ cao có đốt, ngọn bị vặt, còn vài tàu lá rũ. */
  cha_la_cut_ngon(c, R, P) {
    const cx = c.w / 2;
    const than = c.use(0x8a6a44);
    const y1 = c.h - 1;
    const top = Math.round(c.h * 0.24);
    const cong = R() < 0.5 ? -1 : 1;
    for (let y = y1; y >= top; y--) {
      const k = (y1 - y) / (y1 - top);
      const x = cx + cong * Math.sin(k * 1.6) * 3;
      const rad = 2.6 - k * 0.9;
      for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
        if (Math.abs(dx) > rad) continue;
        const dot = (y1 - y) % 4 === 0;
        c.put(x + dx, y, than, dot ? 2 : dx < -rad * 0.3 ? 0 : dx > rad * 0.3 ? 2 : 1);
      }
    }
    c.limb(cx - 4, y1, cx - 2, y1 - 3, 0.8, 1, than);
    c.limb(cx + 4, y1, cx + 2, y1 - 3, 0.8, 1, than);
    const tx = cx + cong * Math.sin(1.6) * 3;
    // tàu lá rũ: cung ra ngoài rồi rủ xuống, lá chét buông
    for (const [dx, drop] of [
      [-12, 13],
      [-7, 6],
      [8, 5],
      [12, 14],
      [3, -3],
    ]) {
      let px = tx;
      let py = top;
      const n = 12;
      for (let i = 1; i <= n; i++) {
        const k = i / n;
        const x = tx + dx * k;
        const y = top - Math.sin(k * Math.PI) * 5 + drop * k * k;
        c.limb(px, py, x, y, 0.5, 0.4, P.leaf, 2);
        if (i % 2 === 0 && i > 2) {
          c.put(x, y + 1, P.leaf, 2, 1);
          c.put(x, y + 2, P.leaf, 1, 1);
          if (i > 6) c.put(x, y + 3, P.leaf, 2, 1);
        }
        px = x;
        py = y;
      }
    }
    c.blob(tx, top + 1, 3, 2.4, than);
  },
};

/** Vẽ một cây. `leaf` / `trunk` / `accent` là màu gốc (hex); `accent` có thể bỏ. */
/** Phủ GIÁ: mặt trên của tán / cành (điểm có khoảng trống phía trên) đọng một lớp trắng lam 1-2 px, đứt quãng; chỉ đổi màu, không đổi dáng. */
function phuGia(c, R) {
  const gia = c.use(0xe3edf4);
  const tren = [];
  for (let x = 1; x < c.w - 1; x++)
    for (let y = 2; y < c.h * 0.8; y++)
      if (c.has(x, y) && !c.has(x, y - 1) && !c.has(x, y - 2)) tren.push([x, y]);
  let dut = 0;
  for (const [x, y] of tren) {
    if (dut > 0) {
      dut--;
      continue;
    }
    if (R() < 0.12) dut = 1 + Math.floor(R() * 2);
    // hàng viền trên giữ mực; giá nằm ngay dưới. Cành mảnh (dưới nó trống) thì phủ thẳng lên cành
    if (!c.has(x, y + 1)) c.put(x, y, gia, 1, 1);
    else {
      c.put(x, y + 1, gia, 0);
      if (R() < 0.6 && c.has(x, y + 2) && c.has(x, y + 3)) c.put(x, y + 2, gia, 1);
    }
  }
}
/** Loài mọc trong giá tuyết của U Hùng Lĩnh: nhận theo id đầy đủ (bản đồ + slug) để cây các vùng khác không đổi. */
export const CAY_PHU_GIA = /^u_hung_linh\.cay\.(?!linh_moc)/;

export function veCay({ dang, id, w = 1, h = 2, leaf, trunk: tr = 0x6b4a34, accent, seed }) {
  const fn = (dang === "khac" && id ? KHAC_CAY[id.split(".").pop()] : undefined) ?? DANG[dang];
  if (!fn) throw new Error(`veCay: chưa có dáng '${dang}'`);
  const c = new Canvas(32 * w, 16 * h);
  const P = {
    leaf: c.use(leaf),
    trunk: c.use(tr),
    accent: accent === undefined ? -1 : c.use(accent),
  };
  fn(c, rng(seed), P);
  if (id && CAY_PHU_GIA.test(id)) phuGia(c, rng(`${seed}~gia`));
  return c.finish();
}
export const DANG_CAY = Object.keys(DANG);
