// ĐÒN ĐÁNH THƯỜNG của TRÙM, lô 2 (#3809): thú bốn chân, vượn. Cùng khuôn với `don-trum.mjs`; hình nối tiếp động tác có sẵn trên thân (Thính Pháp Viên Vương đẩy bàn tay vàng, Thiên Lang Vương quét vành trăng).
import { bam, doi, em, kep, mang, net } from "../hieu-ung/but.mjs";
import { chop, luc, manh, quang } from "./don-quai-2.mjs";
import { dan } from "./don-quai-3.mjs";
import { moi, TAU, vien } from "./vt-but.mjs";

const { PI, sin, cos, hypot, max, min } = Math;

// ---- KIM CHƯỞNG: bàn tay vàng dựng đứng ấn tới, lòng tay có vành pháp luân; ấn xong in dấu rồi vỡ thành vảy vàng
/** Bàn tay dựng đứng, lòng tay hướng về người xem; tâm lòng bàn (x, y), cỡ `c`. */
function banTay(n, x, y, c, P) {
  const mau = (u, v) => {
    const e = (u - x) / (11 * c) + (v - y) / (34 * c);
    return e < -0.5 ? P[1] : e < 0.45 ? P[2] : P[3];
  };
  const ngon = (a, b, g, L, r) => {
    const [gx, gy] = [x + a * c, y + b * c];
    const ds = Array.from({ length: 13 }, (_, i) => doi(gx, gy, g, (L * c * i) / 12));
    net(n, ds, (t) => r * c * (t > 0.85 ? 0.8 : 1), [[0.66, P[1], 255], [0.3, P[2], 255], [0, P[3], 255]]); // prettier-ignore
    // nếp đốt ngón
    for (const t of [0.42, 0.72]) {
      const [u, v] = doi(gx, gy, g, L * c * t);
      n.phu(u - 1, v, P[3]);
      n.phu(u, v, P[3]);
      n.phu(u + 1, v, P[3]);
    }
  };
  ngon(-9, 3, -PI / 2 - 0.85, 14, 3.6); // ngón cái
  ngon(-7.2, -7, -PI / 2 - 0.13, 15, 3.1);
  ngon(-2.4, -8, -PI / 2 - 0.03, 18, 3.2);
  ngon(2.6, -8, -PI / 2 + 0.05, 17, 3.2);
  ngon(7.2, -6, -PI / 2 + 0.17, 12.5, 2.8);
  mang(n, [[x - 10 * c, y - 8 * c], [x, y - 10 * c], [x + 10 * c, y - 7 * c], [x + 10 * c, y + 4 * c], [x + 6 * c, y + 13 * c], [x - 6 * c, y + 13 * c], [x - 11 * c, y + 4 * c]], mau); // prettier-ignore
  // pháp luân trong lòng tay: vành tròn và chấm giữa
  n.to((u, v) => {
    const [i, j] = [u - x, v - y - 1.5 * c];
    const d = hypot(i, j) / c;
    if (d > 6.4) return null;
    return d > 4.9 || d < 2.1 ? [P[0], 255] : d > 4 || d < 3 ? [P[3], 255] : null;
  });
}
function kimChuong(m, k, { X, Y, P, R }) {
  const c = [0.44, 0.84, 1.08, 1.02, 1][min(k, 4)];
  const q = kep((k - 2) / 6);
  const mo = kep((1 - q) * 1.5);
  const cy = Y - 17;
  // vành lực dội ra trên đất, đứt quãng, không kín vòng
  if (k > 1) {
    const r = R * em(-0.5, 1, (k - 1) / 5);
    for (let i = 0; i < 5; i++) {
      const g = (i / 5) * TAU + 0.35;
      const ds = Array.from({ length: 13 }, (_, j) => {
        const h = g + (j / 12) * 0.82;
        return [X + cos(h) * r, Y - 1 + sin(h) * r * 0.42];
      });
      luc(m, ds, (t) => (2.5 - q * 1.6) * sin(PI * (0.1 + t * 0.8)), P, mo);
    }
  }
  // tia sáng toả sau bàn tay
  if (k > 0 && k < 5)
    for (let i = 0; i < 12; i++) {
      const g = (i / 12) * TAU + 0.13;
      const a = [0, 20, 19, 22, 25][k];
      const L = [0, 4, 11, 7, 4][k] * (0.65 + bam(i, 221) * 0.35);
      const y = (r) => cy + sin(g) * r * 1.12;
      if (y(a + L) > Y + 5) continue;
      net(m, [[X + cos(g) * a * 0.9, y(a)], [X + cos(g) * (a + L) * 0.9, y(a + L)]], (t) => 1.7 * (1 - t) + 0.3, [[0.4, P[0], 235 * mo], [0, P[2], 215 * mo]]); // prettier-ignore
    }
  if (k < 7) {
    const n = moi(m.w, m.h);
    banTay(n, X, cy + [4, 1, 0, 0, 0, 0, 0][k], c, P);
    // ấn xong: bàn tay vỡ từng mảnh, từ giữa ra, để lộ người
    if (k > 2) {
      const tan = [0.2, 0.62, 0.84, 0.95][k - 3];
      for (let y = 0; y < n.h; y++)
        for (let x = 0; x < n.w; x++) {
          const gan = 1 - min(1, hypot(x - X, (y - cy) * 0.7) / 24);
          if (bam((x + y) >> 2, (y - x + 200) >> 2, 227) < tan + gan * 0.35 * (k > 3))
            n.data[(y * n.w + x) * 4 + 3] = 0;
        }
    }
    const o = moi(m.w, m.h);
    vien(o, n, P[4]);
    dan(m, o, k === 0 ? 0.8 : kep(1.25 - q * 0.6));
  }
  if (k === 2) chop(m, X, Y - 1, 15, 9, P, 0.2);
  if (k > 2)
    for (let i = 0; i < 12; i++) {
      const t = em(0, 1, (k - 2.3) / 5.7) * (0.1 + bam(i, 222) * 0.9);
      const g = (i / 12) * TAU + bam(i, 223) * 0.9;
      const x = X + cos(g) * (7 + 19 * t);
      const y = min(Y + 5, cy + sin(g) * (15 + 13 * t) + 9 * t * t);
      manh(m, x, y, g + t * 3, 4.4 * (1 - q * 0.45), 2, [P[1], ...P.slice(1)], 255 * kep((1 - q) * 2)); // prettier-ignore
    }
}

// ---- NGUYỆT NHA: lưỡi trăng khuyết phóng tới, lưỡi thứ hai mảnh hơn đuổi theo chém chéo; trăng vỡ thành mảnh bạc
/** Lưỡi trăng khuyết: mép trước ở (x, y), bán kính `R`, dày `d`, xoay `g`; mép trong răng cưa nhẹ như vết cắn. */
function luoiTrang(n, x, y, R, d, g, P) {
  const [cx, cy] = doi(x, y, g + PI, R);
  const [bx, by] = doi(cx, cy, g + PI, d);
  n.to((u, v) => {
    const r = hypot(u - cx, v - cy);
    if (r > R) return null;
    const h = Math.atan2(v - by, u - bx);
    const b = hypot(u - bx, v - by) - R * 0.97 - 0.9 * max(0, sin(h * 15));
    if (b < 0) return null;
    const e = (R - r) / d;
    // mép trước sáng rực, vào trong sẫm dần, lấm tấm hố trăng
    if (e < 0.24) return [P[0], 255];
    if (bam(Math.floor(u / 3), Math.floor(v / 3), 231) > 0.86 && e < 0.8) return [P[3], 255];
    return [e < 0.5 ? P[1] : e < 0.8 ? P[2] : P[3], 255];
  });
}
function nguyetNha(m, k, { X, Y, P, tam }) {
  const q = kep((k - 3) / 5);
  const mo = kep((1 - q) * 1.5);
  const x1 = X + [20, tam - 21, tam - 5, tam - 2, tam - 2][min(k, 4)];
  const ve = (x, R, d, g, tan, a) => {
    const n = moi(m.w, m.h);
    luoiTrang(n, x, Y, R, d, g, P);
    if (tan)
      for (let y = 0; y < n.h; y++)
        for (let u = 0; u < n.w; u++)
          if (bam((u + y) >> 2, (y - u + 200) >> 2, 233) < tan) n.data[(y * n.w + u) * 4 + 3] = 0;
    const o = moi(m.w, m.h);
    vien(o, n, P[4]);
    dan(m, o, a);
  };
  // vệt kéo sau lưỡi: năm sợi gió song song, dài ngắn so le
  if (k > 0 && k < 6)
    for (let i = 0; i < 5; i++) {
      const y = Y + (i - 2) * 9.5;
      const lui = (i - 2) ** 2 * 2.6;
      const xb = x1 - 8 - lui;
      const L = [0, 17, 27, 20, 12, 7][k] * (0.7 + bam(i, 234) * 0.45);
      const ds = [[max(X, xb - L), y + (i - 2) * 0.5], [xb, y]]; // prettier-ignore
      quang(m, ds, (t) => 1 + 3 * t, P[2], 60);
      luc(m, ds, (t) => 0.3 + 1.7 * t, P, mo);
    }
  if (k < 6) ve(x1, [13, 24, 29, 29, 29, 29][k], [7, 11, 12, 10, 8, 6][k], [-0.35, -0.12, 0, 0, 0, 0][k], [0, 0, 0, 0.2, 0.55, 0.8][k], k ? 1 : 0.85); // prettier-ignore
  // lưỡi thứ hai tới muộn một khung, nghiêng ngược
  if (k > 1 && k < 6) ve(X + tam - [0, 0, 21, 19, 17, 16][k], 20, [0, 0, 7, 7, 5, 4][k], 0.42, [0, 0, 0, 0, 0.45, 0.78][k], 1); // prettier-ignore
  if (k === 2) chop(m, X + tam - 17, Y, 15, 9, P, 0.25);
  if (k > 2)
    for (let i = 0; i < 13; i++) {
      const t = em(0, 1, (k - 2.3) / 5.7) * (0.1 + bam(i, 235) * 0.9);
      const g = -1.25 + (i / 12) * 2.5;
      const x = X + tam - 32 + cos(g) * 20 + 7 * t * cos(g) + (bam(i, 236) - 0.7) * 16;
      const y = Y + sin(g) * (20 + 13 * t) + 6 * t * t;
      manh(m, x, y, g + PI / 2 + t * 2.5, 5 * (1 - q * 0.45), 1.8, [P[0], P[1], P[1], P[3], P[4]], 255 * kep((1 - q) * 2)); // prettier-ignore
    }
}

/** Bảng màu riêng của trùm lô này. */
export const BANG_2 = {
  kimChuong: [0xfffff0, 0xffe88c, 0xf0b43c, 0xa8681c, 0x3c200c],
  nguyet: [0xffffff, 0xdcecff, 0x98b8ec, 0x5470b4, 0x1c2850],
  lua: [0xfffbe0, 0xffd070, 0xf08430, 0xa83c18, 0x3c100c],
};

export const DON_TRUM_2 = {
  "VQ-25": {
    ten: "Kim chưởng",
    trum: { thinh_phap_vien_vuong: "kimChuong" },
    chu_thich: "bàn tay vàng dựng đứng ấn tới, lòng tay có pháp luân; ấn xong vỡ thành vảy vàng",
    phan: [{ ten: "ấn chưởng", kieu: "dat", ve: kimChuong, thap: [1, 2, 4, 6], w: 70, h: 72, neo: [35, 57], khung: 8, ms: 50, R: 22, cach: 36, tam: 61, lat: true }],
  },
  "VQ-26": {
    ten: "Nguyệt nha",
    trum: { thien_lang_vuong: "nguyet", lang_vuong: "lua" },
    chu_thich: "lưỡi trăng khuyết phóng tới, lưỡi thứ hai chém chéo đuổi theo; trăng vỡ thành mảnh",
    phan: [{ ten: "chém trăng", kieu: "gan", ve: nguyetNha, thap: [1, 2, 4, 6], w: 76, h: 76, neo: [5, 38], khung: 8, ms: 50, xoay: true, tam: 67 }],
  },
}; // prettier-ignore
