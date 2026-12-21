// Bộ khung vẽ NỀN / THẺ tự làm (lô 2 của 137 mã GIU, mục 89, #2379): mọi nền, thẻ bản đồ, thẻ trùm dựng từ cùng các lớp
// (trời, trăng, núi, sương, nước + phản chiếu, đốm sáng) với bảng màu theo vùng, rồi mỗi ảnh chỉ thêm vật riêng (cầu, cổng, điện...).
// Ảnh ĐỤC (không nền trong suốt), pixel art cỡ nhỏ (vd 320x180) để client phóng nguyên điểm; KHÔNG có chữ.
// Tất định: mọi ngẫu nhiên đi qua `rng(seed)`.
import { Surface } from "../avatar/surface.mjs";

/** Bộ sinh số giả ngẫu nhiên có hạt giống (mulberry32). */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Trộn hai màu theo t (0 = a, 1 = b). */
export function mix(a, b, t) {
  const k = Math.max(0, Math.min(1, t));
  const c = (s) => Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k);
  return (c(16) << 16) | (c(8) << 8) | c(0);
}

/** Ma trận Bayer 4x4 (0..15): hoà sắc có trật tự cho dải chuyển màu kiểu pixel art. */
const BAYER4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];
export const bayer = (x, y) => (BAYER4[y & 3][x & 3] + 0.5) / 16;

/** Nhiễu giá trị 1 chiều mượt (nội suy cos giữa các điểm ngẫu nhiên cách `buoc`), dùng cho sống núi / mép sương. */
export function nhieu1(seed, buoc) {
  const r = rng(seed);
  const pts = Array.from({ length: 512 }, () => r());
  return (x) => {
    const u = x / buoc;
    const i = Math.floor(u);
    const f = u - i;
    const a = pts[((i % 512) + 512) % 512];
    const b = pts[(((i + 1) % 512) + 512) % 512];
    const t = (1 - Math.cos(f * Math.PI)) / 2;
    return a + (b - a) * t;
  };
}

/** Đường cong Catmull-Rom qua các điểm, lấy mẫu dày (~0,5 điểm ảnh một bước). Trả [[x, y], ...]. */
export function duong(pts) {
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
 * Thân ống (trăn, giao long...): ống tròn chạy theo đường cong `pts` từ ĐUÔI tới CỔ, bán kính `ban(t)` (t 0..1). Đoạn vẽ sau nằm trên đoạn
 * trước (chỗ khúc cuộn chồng nhau có viền `vien` tách khúc), tô theo bộ đệm: mỗi điểm ảnh nhớ mẫu nào phủ nó và lệch ngang bao nhiêu, rồi
 * hỏi `to({ x, y, l, huongLen, sang, cung })` lấy màu (`l` lệch ngang -1..1, `huongLen` > 0 là nửa trên ống trên màn, `sang` độ sáng
 * khi đèn ở trên-trái, `cung` chiều dài cung tới mẫu). `bong`: màu bóng đổ lệch (2, 3) của phần thân trước `bongDen` chiều dài.
 * Trả các mẫu [[x, y], ...] của đường cong.
 */
export function ong(n, pts, ban, { to, vien, bong = null, bongDen = 0.75 }) {
  const m = duong(pts);
  const N = m.length;
  const idx = new Int32Array(n.w * n.h).fill(-1);
  const lat = new Float32Array(n.w * n.h);
  const loai = new Uint8Array(n.w * n.h); // 0 trống, 1 thân, 2 viền
  // bóng đổ của phần thân nằm (trước `bongDen` chiều dài) lên nền: lệch xuống-phải, tô một lần mỗi điểm
  const bongDem = new Uint8Array(n.w * n.h);
  for (let i = 0; bong !== null && i < N * bongDen; i++) {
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
          bongDem[yy * n.w + xx] = 1;
  }
  for (let k = 0; k < bongDem.length; k++)
    if (bongDem[k]) n.phu(k % n.w, Math.floor(k / n.w), bong, 0.55);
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
        n.set(x, y, vien);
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
      n.set(x, y, to({ x, y, l, huongLen, sang, cung: cung[i] }));
    }
  return m;
}

export class Nen {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.s = new Surface(w, h);
  }
  get(x, y) {
    return this.s.rgb(x, y);
  }
  set(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    this.s.set(x, y, c);
  }
  /** Phủ màu `c` lên điểm với độ đậm `a` (0..1), quy về màu đục. */
  phu(x, y, c, a) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h || a <= 0) return;
    this.s.set(x, y, mix(this.s.rgb(x, y), c, a));
  }

  /** Trời: chuyển màu dọc qua các mốc [[y, màu], ...] (y tính theo phần của chiều cao), hoà sắc Bayer giữa hai bậc lượng tử. */
  troi(moc, bac = 7) {
    for (let y = 0; y < this.h; y++) {
      const t = y / (this.h - 1);
      let i = 0;
      while (i + 2 < moc.length && t > moc[i + 1][0]) i++;
      const [t0, c0] = moc[i];
      const [t1, c1] = moc[i + 1];
      const u = Math.max(0, Math.min(1, (t - t0) / (t1 - t0 || 1)));
      for (let x = 0; x < this.w; x++) {
        // lượng tử u thành `bac` bậc, hoà sắc ở giữa hai bậc
        const q = u * bac;
        const lo = Math.floor(q);
        const k = q - lo + (bayer(x, y) - 0.5) > 0.5 ? lo + 1 : lo;
        this.set(x, y, mix(c0, c1, Math.min(bac, k) / bac));
      }
    }
  }

  /** Trăng / mặt trời: đĩa sáng có mảng tối nhẹ + quầng hoà sắc quanh. */
  trang(cx, cy, r, { mau, quang, quangR = r * 2.6, quangA = 0.5, vet = null }) {
    for (let y = Math.floor(cy - quangR); y <= cy + quangR; y++)
      for (let x = Math.floor(cx - quangR); x <= cx + quangR; x++) {
        const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
        if (d <= r) {
          let c = mau;
          // mép tối ở góc dưới phải, vết mờ (biển trăng) nếu có
          const nx = (x + 0.5 - cx) / r;
          const ny = (y + 0.5 - cy) / r;
          if (nx + ny > 0.9) c = mix(c, quang, 0.25);
          if (vet && vet.some(([vx, vy, vr]) => Math.hypot(nx - vx, ny - vy) < vr))
            c = mix(c, quang, 0.18);
          this.set(x, y, c);
        } else if (d <= quangR) {
          const a = quangA * (1 - (d - r) / (quangR - r)) ** 1.6;
          if (bayer(x, y) < a * 1.6) this.phu(x, y, quang, Math.min(1, a * 0.9));
        }
      }
  }

  /**
   * Dãy núi: sống núi y(x) = `y` - `cao` * (nhiễu thô + nhiễu mịn), tô `mau` xuống tới đáy ảnh; mép trên phía ánh sáng có vệt sáng `vien`,
   * thân núi tối dần xuống chân (`chan`). Trả hàm sống núi để vật khác bám theo.
   */
  nui(seed, { y, cao, buoc = 40, mau, vien = null, chan = null, nhon = 0.5 }) {
    const n1 = nhieu1(seed, buoc);
    const n2 = nhieu1(seed + 7, buoc / 4);
    const song = (x) => {
      const a = n1(x);
      // nhọn: đẩy đỉnh lên, kéo thung xuống
      const p = Math.pow(a, 1 + nhon);
      return y - cao * (p * 0.85 + n2(x) * 0.15);
    };
    for (let x = 0; x < this.w; x++) {
      const top = Math.round(song(x));
      const doc = song(x + 1) - song(x - 1); // > 0: sườn quay sang phải (khuất sáng nếu sáng từ trái)
      for (let yy = Math.max(0, top); yy < this.h; yy++) {
        let c = mau;
        if (chan) c = mix(mau, chan, Math.min(1, (yy - top) / (cao * 1.6 + 1)));
        if (vien && yy - top < 2 && doc < 0.4) c = yy === top ? vien : mix(vien, c, 0.5);
        this.set(x, yy, c);
      }
    }
    return song;
  }

  /** Dải sương ngang: đậm nhất ở `y`, mỏng dần trong `day` điểm hai phía, mép lượn theo nhiễu; hoà sắc để giữ chất pixel. */
  suong(seed, { y, day, mau, dac = 0.6, buoc = 30, bac = 4 }) {
    const n = nhieu1(seed, buoc);
    for (let x = 0; x < this.w; x++) {
      const lech = (n(x) - 0.5) * day * 0.8;
      for (let yy = Math.floor(y - day); yy <= y + day; yy++) {
        const d = Math.abs(yy - (y + lech)) / day;
        if (d >= 1) continue;
        // độ đậm lượng tử thành `bac` bậc (mỗi bậc là một màu đặc), chỉ hoà sắc ở ranh giới hai bậc: không thành lưới caro
        const a = dac * (1 - d * d);
        const q = a * bac;
        const k = Math.floor(q) + (q - Math.floor(q) > bayer(x, yy) ? 1 : 0);
        if (k > 0) this.phu(x, yy, mau, Math.min(1, k / bac));
      }
    }
  }

  /**
   * Mặt nước từ `y0` xuống đáy: phản chiếu phần ảnh phía trên (lật quanh `y0`) tối và ngả màu `mau`, gợn sóng lệch ngang theo hàng,
   * vài vệt sáng ngang ngắn (`gon`).
   */
  nuoc(seed, { y0, mau, tron = 0.55, gon = 0xffffff, soGon = 30 }) {
    const r = rng(seed);
    const goc = new Uint32Array(this.w * y0);
    for (let y = 0; y < y0; y++)
      for (let x = 0; x < this.w; x++) goc[y * this.w + x] = this.get(x, y);
    for (let y = y0; y < this.h; y++) {
      const sau = y - y0;
      const ry = y0 - 1 - Math.floor(sau * 0.9);
      const lech = Math.round(Math.sin(y * 0.9 + sau * 0.15) * Math.min(2, 0.4 + sau * 0.05));
      for (let x = 0; x < this.w; x++) {
        const sx = Math.max(0, Math.min(this.w - 1, x + lech));
        const c = ry >= 0 ? goc[ry * this.w + sx] : mau;
        this.set(x, y, mix(c, mau, Math.min(0.92, tron + (sau / (this.h - y0)) * 0.25)));
      }
    }
    for (let i = 0; i < soGon; i++) {
      const y = y0 + 2 + Math.floor(r() * (this.h - y0 - 3));
      const x = Math.floor(r() * this.w);
      const dai = 2 + Math.floor(r() * 6);
      for (let k = 0; k < dai; k++) this.phu(x + k, y, gon, 0.35);
    }
  }

  /** Đốm sáng lơ lửng (đom đóm, đèn hồn, tàn lửa): lõi một điểm + quầng chữ thập mờ. */
  dom(seed, { n, vung: [x0, y0, x1, y1], mau, loi = 0xffffff, a = 0.55 }) {
    const r = rng(seed);
    for (let i = 0; i < n; i++) {
      const x = Math.round(x0 + r() * (x1 - x0));
      const y = Math.round(y0 + r() * (y1 - y0));
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ])
        this.phu(x + dx, y + dy, mau, a);
      this.set(x, y, r() < 0.5 ? loi : mau);
    }
  }

  /** Đa giác tô đặc (kiểm tâm điểm ảnh); `fn(x, y)` trả màu hoặc một màu cố định. */
  da(pts, fn) {
    const ys = pts.map((p) => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
      const cy = y + 0.5;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const [xa, ya] = pts[i];
        const [xb, yb] = pts[(i + 1) % pts.length];
        if (ya <= cy !== yb <= cy) xs.push(xa + ((cy - ya) / (yb - ya)) * (xb - xa));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2)
        for (let x = Math.ceil(xs[k] - 0.5); x <= Math.floor(xs[k + 1] - 0.5); x++)
          this.set(x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  }
  /**
   * Biển mây: hàng mây cuộn có ngọn tròn nhấp nhô (chuỗi vòm theo nhiễu) ở mức `y`, tô xuống tới `day` điểm; mép trên mỗi vòm sáng (`sang`, phía nguồn sáng
   * `phiaSang` = -1 trái / 1 phải), thân `mau`, bóng `bong` dưới chân vòm. Gọi nhiều lần từ xa tới gần để có lớp.
   */
  may(seed, { y, day = 30, cao = 8, rong = 14, mau, sang, bong, phiaSang = 1 }) {
    const r = rng(seed);
    const vom = [];
    for (let x = -rong; x < this.w + rong; x += rong * (0.55 + r() * 0.5))
      vom.push([x, rong * (0.6 + r() * 0.55), cao * (0.5 + r() * 0.7)]);
    for (let x = 0; x < this.w; x++) {
      // đỉnh mây tại x = vòm cao nhất phủ x
      let top = y;
      let tam = null;
      for (const v of vom) {
        const [cx, rx, ry] = v;
        const u = (x + 0.5 - cx) / rx;
        if (Math.abs(u) >= 1) continue;
        const t = y - ry * Math.sqrt(1 - u * u);
        if (t < top) {
          top = t;
          tam = v;
        }
      }
      const t0 = Math.round(top);
      for (let yy = Math.max(0, t0); yy < Math.min(this.h, y + day); yy++) {
        const sau = yy - top;
        let c = mau;
        if (tam) {
          const [cx, rx] = tam;
          const ben = ((x + 0.5 - cx) / rx) * phiaSang; // > 0: phía nguồn sáng
          if (sau < 1.6 + Math.max(0, ben) * 1.6) c = sang;
          else if (sau < 3 && ben > 0.2) c = mix(sang, mau, 0.5);
        }
        if (sau > day * 0.45) c = mix(c, bong, Math.min(1, (sau - day * 0.45) / (day * 0.4)));
        this.set(x, yy, c);
      }
    }
  }

  /** Cây thông dáng cổ (bóng đậm): thân cong nghiêng, các tầng lá dẹt xoè ngang (mép trên sáng nhạt). `x`, `y` = gốc. */
  thong(seed, x, y, { cao = 40, nghieng = 0.25, la, laSang, than }) {
    const r = rng(seed);
    let cx = x;
    for (let i = 0; i < cao; i++) {
      cx += nghieng * Math.sin(i * 0.12);
      const d = Math.max(1, Math.round(3 * (1 - i / cao)));
      for (let k = 0; k < d; k++) this.set(cx + k, y - i, than);
    }
    for (let t = 0; t < 5; t++) {
      const ty = y - cao * (0.35 + t * 0.15);
      const tx = x + nghieng * cao * 0.3 * (t / 5) + (t % 2 ? 4 : -3) + r() * 2;
      const rx = (16 - t * 2.4) * (0.8 + r() * 0.3);
      for (let yy = -3; yy <= 2; yy++)
        for (let xx = -rx; xx <= rx; xx++) {
          const u = xx / rx;
          if (Math.abs(yy) > 3 * (1 - u * u) + 0.2) continue;
          this.set(tx + xx, ty + yy, yy <= -2 + Math.abs(u) * 1.5 ? laSang : la);
        }
    }
  }

  /** Bước cuối: gộp mỗi kênh màu về bội của `buoc` (giữ chất pixel art: bảng màu gọn, ảnh nén nhỏ, không loang như ảnh chụp). */
  gonMau(buoc = 12) {
    const q = (v) => Math.min(255, Math.round(v / buoc) * buoc);
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        const c = this.get(x, y);
        this.s.set(x, y, (q((c >> 16) & 255) << 16) | (q((c >> 8) & 255) << 8) | q(c & 255));
      }
  }
  chunhat(x, y, w, h, c) {
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) this.set(xx, yy, c);
  }
}
