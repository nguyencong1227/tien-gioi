// Đồ cảnh giới ĐẢO NGỌC (KC-45 đã duyệt, QUYET_DINH_M3 mục 139.1; #3669): mảng đất nổi trên biển mây, ngọc trắng viền vàng, cây tán tím, nước và khí chảy NGƯỢC lên. CHỜ duyệt: chưa vào `client/public/`.
// Khác mọi bản đồ Nhân Giới: không gỗ, không mái ngói, không đá xám; vật nào cũng có một phần tách rời lơ lửng. Cỡ theo px nhìn (ô 16), game phóng x2; mọi điểm ảnh đặc hẳn.
import { bam, tong, Tranh, tron } from "../net.mjs";
import { cayMay as cayMayGoc, congVong as congVongGoc, DAO, dienVom as dienVomGoc, NGOC, sangTru, thapNgoc as thapNgocGoc, THIEN, tru, VANG, vom, vong } from "../phac-linh-gioi.mjs"; // prettier-ignore
import { khung, taoBong } from "./gioi-noi.mjs";
import { phan } from "./u-hung-linh.mjs";

const { abs, cos, floor, hypot, max, min, PI, sin } = Math;
export const VIEN = 0x2c3c58;
/** Bóng trên cỏ ngọc. */
export const BONG = 0x3c8c90;
export const CO = [0x2c6c74, 0x3c8c8c, 0x4ca49c, 0x74ccb4, 0xa8e8cc, 0xe0fff0];
export const TIM = [0x5c5890, 0x7c78a8, 0x9c9cc4, 0xbcc4dc, 0xdce4ec, 0xf8fcfc]; // đá dưới sườn đảo

const bong = taoBong(BONG);
/** Giọt khí bay ngược lên: nét dọc sáng dần về đỉnh. */
const khiLen = (v, x, y, n) => {
  for (let i = 0; i < n; i++) v.px(x, y - i, THIEN[i > n * 0.6 ? 4 : i > n * 0.3 ? 3 : 2]);
};

// ------------------------------------------------------------------ CÂY CỎ
/** Dáng 1: thân uốn chữ S, tán dẹt so le ba tầng, mảnh tán trên cùng tách rời lơ lửng. */
function cayMayNghieng() {
  const v = new Tranh(64, 80);
  phan(v, (t) => t.khoi([[26, 76, 4.2, 25, 66, 3], [25, 66, 3, 36, 54, 2.4], [36, 54, 2.4, 31, 38, 1.8], [31, 38, 1.7, 36, 25, 1.3], [33, 57, 1.8, 47, 47, 1.3], [32, 44, 1.5, 17, 37, 1.2]], (_x, _y, s) => tong(NGOC, s * 1.05), { dinh: 1, day: 4 })); // prettier-ignore
  for (const [cx, cy, rx, ry] of [[49, 43, 12, 5], [15, 32, 13, 5.4], [37, 22, 15, 6], [27, 7, 8, 3.6]]) phan(v, (t) => t.tan([[cx, cy, rx, ry]], DAO, { hat: cx, la: 2.2, sangThem: 0.14 })); // prettier-ignore
  khiLen(v, 24, 15, 4);
  khiLen(v, 30, 14, 3);
  bong(v, 27, 76.5, 14, 2.2);
  return v;
}
const cayMay = (_m, d) => (d ? cayMayNghieng() : khung(cayMayGoc(0), 64, 80, 77, bong, 15));
/** Trúc ngọc: lóng trong suốt, đốt vàng phát sáng, lá cong như lưỡi trăng. */
function trucNgoc(_m, d) {
  const v = new Tranh(48, 64);
  const T = d ? [[9, 1, 20, 2], [17, -1, 6, 2.5], [23, 1.5, 26, 2]] : [[10, -1, 10, 2.4], [18, 1.5, 4, 2.6], [24, 2, 30, 1.8]]; // prettier-ignore
  for (const [i, [x0, lech, dinh, r]] of T.entries()) {
    phan(v, (t) => {
      for (let y = dinh; y < 61; y++) {
        const k = (61 - y) / (61 - dinh);
        const x = x0 + 8 + lech * k * k * 2;
        const dot = (y + i * 3) % 10;
        for (let q = -r; q <= r; q++) {
          const u = q / r;
          t.px(x + q, y, dot === 0 ? VANG[u < 0 ? 4 : 2] : tong([CO[1], CO[2], CO[3], CO[4], CO[5]], 0.72 - u * 0.36 - (dot === 9 ? 0.16 : 0))); // prettier-ignore
        }
      }
    }, { vien: tron(CO[0], VIEN, 0.5) }); // prettier-ignore
    // lá mọc ở đốt, so le hai bên
    for (let n = 0, y = dinh + 2; y < 44; y += 9, n++) {
      const h = (n + i) % 2 ? 1 : -1;
      const k = (61 - y) / (61 - dinh);
      const x = x0 + 8 + lech * k * k * 2 + h * r;
      phan(v, (t) => {
        for (let q = 0; q < 8; q++) for (let b = 0; b < 2.6 - abs(q - 3) * 0.45; b++) t.px(x + h * q, y - sin((q / 8) * PI) * 3 + q * 0.35 + b, CO[b ? 2 : q < 5 ? 4 : 5]); // prettier-ignore
      }, { vien: tron(CO[0], VIEN, 0.3) }); // prettier-ignore
    }
  }
  bong(v, 24, 61.4, 13, 1.8);
  return v;
}
/** Hoa chuông sáng: cuống cong, chuông hồng có nhuỵ phát sáng rủ xuống. */
function hoaChuong(_m, d) {
  const v = new Tranh(16, 16);
  const H = d ? [[4, 6, -1], [11, 4, 1]] : [[3, 8, -1], [8, 3, 1], [12, 7, 1]]; // prettier-ignore
  for (const [x, y, h] of H) {
    v.net([[8 + (x - 8) * 0.3, 15], [x - h, y], [x, y - 1], [x + h, y]], CO[1]); // prettier-ignore
    for (const [a, b, c] of [[0, 0, 3], [-1, 1, 3], [0, 1, 4], [1, 1, 2], [-1, 2, 2], [0, 2, 4], [1, 2, 1]]) v.px(x + h + a, y + 1 + b, DAO[c]); // prettier-ignore
    v.px(x + h, y + 4, 0xfff6c8);
  }
  for (const [x, c] of [[5, 2], [6, 3], [10, 2], [11, 3]]) v.px(x, 14, CO[c]); // prettier-ignore
  bong(v, 8, 15, 5, 1);
  return v;
}
/** Cỏ mây: búi lá mềm đầu bông trắng. */
function coMay(_m, d) {
  const v = new Tranh(16, 16);
  for (let i = 0; i < 11; i++) {
    const u = i / 10 - 0.5;
    const cao = (d ? 8 : 10) - abs(u) * 7 + bam(i, d) * 3;
    const [ex, ey] = [7.6 + u * 11 + sin(i + d) * 0.8, 15 - cao];
    v.net([[8 + u * 5, 15], [ex, ey]], (_i, k) => tong(CO, 0.24 + k * 0.5 - u * 0.16)); // prettier-ignore
    if (i % 3 === d) for (const [a, b] of [[0, 0], [1, 0], [0, -1], [-1, 0], [1, -1]]) v.px(ex + a, ey + b, b ? 0xffffff : TIM[a > 0 ? 3 : 5]); // prettier-ignore
  }
  bong(v, 8, 15, 6.4, 1);
  return v;
}
/** Sen khí: đoá sen ngọc lơ lửng trên vòng khí, không cần nước. */
function senKhi(_m, d) {
  const v = new Tranh(32, 32);
  const y0 = d ? 13 : 15;
  for (const [rx, y, c] of [
    [11, y0 + 8, 2],
    [7, y0 + 11, 3],
  ])
    // prettier-ignore
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * 2 * PI;
      if ((i + d * 5) % 16 > 11) continue;
      v.px(16 + cos(a) * rx, y + sin(a) * rx * 0.26, THIEN[sin(a) > 0 ? c + 1 : c]);
    }
  const canh = (g, dai, rong, l) =>
    phan(v, (t) => {
      const [p, q] = [cos(g), sin(g) * 0.72];
      const [cx, cy] = [16, y0 + 4];
      const [mx, my] = [cx + p * dai * 0.55, cy + q * dai * 0.55];
      t.da([[cx, cy], [mx - q * rong, my + p * rong], [cx + p * dai, cy + q * dai], [mx + q * rong, my - p * rong]], (x, y) => tong(DAO, l + (y0 - y) * 0.03 - (x - 16) * 0.012)); // prettier-ignore
    }, { vien: tron(DAO[0], VIEN, 0.4) }); // prettier-ignore
  for (const g of [-0.5, -2.64, -1.1, -2.04]) canh(g, 12, 3.4, 0.62);
  canh(-1.57, 13, 3.6, 0.78);
  for (const g of d ? [-0.15, -2.99, 0.5, 2.64] : [0.1, 3.04, 0.9, 2.24]) canh(g, 11, 3.2, 0.86);
  for (const [a, b, c] of [[0, 3, 4], [-1, 3, 3], [1, 3, 2], [0, 2, 4], [0, 4, 3]]) v.px(16 + a, y0 + b, VANG[c]); // prettier-ignore
  khiLen(v, 7, y0 + 7, 4);
  khiLen(v, 25, y0 + 5, 5);
  bong(v, 16, 30, 9, 1.4);
  return v;
}

// ------------------------------------------------------------------ ĐÁ NGỌC
/** Cụm tinh thể: lăng trụ ba mặt, lõi sáng, mọc từ đá tím. */
function tinhThe(_m, d) {
  const v = new Tranh(32, 48);
  const T = d ? [[10, 22, 3.6, -0.2], [22, 27, 3.4, 0.22], [16, 6, 4.8, 0.02], [20, 33, 2.6, 0.34]] : [[21, 17, 3.8, 0.17], [10, 26, 3.4, -0.22], [15, 4, 4.8, -0.04], [12, 34, 2.6, -0.34]]; // prettier-ignore
  for (const [x, dinh, r, ng] of T)
    phan(v, (t) => {
      for (let y = dinh; y < 44; y++) {
        const cx = x + ng * (44 - y);
        const w = min(r, (y - dinh) * 0.9 + 0.5);
        for (let q = -w; q <= w; q++) {
          const u = q / r;
          const mat = u < -0.3 ? 3 : u < 0.36 ? 2 : 1;
          const loi = abs(u + 0.1) < 0.12 && y > dinh + 5;
          t.px(cx + q, y, loi ? THIEN[4] : THIEN[max(0, min(4, mat + (y < dinh + 4 ? 1 : y > 37 ? -1 : 0)))]); // prettier-ignore
        }
      }
    }, { vien: tron(THIEN[0], VIEN, 0.5) }); // prettier-ignore
  phan(v, (t) => t.khoi([[8, 43, 4, 16, 42, 4.4], [16, 42, 4.4, 25, 43, 3.8]], (x, y, s) => tong(TIM, s * 0.96 + (bam(x, y) - 0.5) * 0.08), { dinh: 1, day: 4 })); // prettier-ignore
  bong(v, 16, 45.6, 14, 1.8);
  return v;
}
/** Đá nổi: tảng đất nhỏ tách khỏi đảo, mặt phủ cỏ, đáy nhọn rỏ tinh thể, khí chảy ngược lên. */
function daNoi(_m, d) {
  const v = new Tranh(48, 48);
  const [cx, mat, rx] = d ? [23, 15, 17] : [25, 12, 19];
  phan(v, (t) => {
    for (let x = cx - rx; x <= cx + rx; x++) {
      const u = (x + 0.5 - cx) / rx;
      if (abs(u) >= 1) continue;
      const sau = (1 - abs(u) ** 1.4) * (d ? 17 : 21) * (0.7 + bam(x >> 1, d, 3) * 0.45) + 2;
      for (let k = 0; k < sau; k++) t.px(x, mat + 3 + k, tong(TIM, 0.86 - u * 0.26 - (k / sau) * 0.5 - (bam(x >> 1, k >> 2, d) < 0.24 ? 0.14 : 0))); // prettier-ignore
    }
  });
  phan(v, (t) => {
    for (let y = mat - 4; y <= mat + 5; y++)
      for (let x = cx - rx - 1; x <= cx + rx + 1; x++) {
        const k = ((x + 0.5 - cx) / (rx + 1)) ** 2 + ((y - mat) / 4.6) ** 2;
        if (k < 1) t.px(x, y, k > 0.8 && y > mat ? CO[1] : tong(CO, 0.66 - (y - mat) * 0.035 - (x - cx) * 0.006 + (bam(x >> 1, y, d) - 0.5) * 0.22)); // prettier-ignore
      }
  }, { vien: tron(CO[0], VIEN, 0.5) }); // prettier-ignore
  for (const [x, y] of d ? [[16, 12], [30, 15]] : [[18, 10], [32, 12], [24, 14]]) { v.px(x, y, DAO[3]); v.px(x, y - 1, DAO[4]); } // prettier-ignore
  for (const [x, n] of d ? [[14, 5], [31, 7]] : [[15, 6], [34, 5], [25, 4]]) khiLen(v, x, 43, n); // prettier-ignore
  bong(v, cx, 45, 13, 1.8);
  return v;
}
/** Phiến bước: đĩa ngọc lơ lửng sát đất, viền vàng; nối thành cầu giữa hai đảo. */
function phienBuoc(_m, d) {
  const v = new Tranh(32, 16);
  phan(v, (t) => tru(t, 16, 4, 8, 12, 9.6, (u, k) => (k < 0.12 ? tong(NGOC, 0.96 - u * 0.1) : k < 0.34 ? tong(VANG, 0.72 - u * 0.3) : tong(NGOC, sangTru(u) - 0.24)), 0.27)); // prettier-ignore
  const hoa = d ? [[13, 5], [14, 5], [15, 4], [16, 4], [17, 5], [18, 5], [15, 6], [16, 6]] : [[16, 3], [16, 4], [16, 5], [16, 6], [13, 5], [14, 5], [15, 5], [17, 5], [18, 5], [19, 5]]; // prettier-ignore
  for (const [x, y] of hoa) v.px(x, y, THIEN[2]);
  bong(v, 16, 14, 9, 1.4);
  return v;
}

// ------------------------------------------------------------------ KIẾN TRÚC NGỌC
const thapNgoc = () => khung(thapNgocGoc(), 96, 160, 156, bong, 30, 3);
const dienVom = () => khung(dienVomGoc(), 144, 96, 93, bong, 34, 2.4);
const congVong = () => khung(congVongGoc(), 64, 80, 75, bong, 20);
/** Cột ngọc: thân có rãnh, hai vòng vàng lơ lửng quanh thân, đỉnh tách rời đỡ viên châu. */
function cotNgoc(_m, d) {
  const v = new Tranh(32, 80);
  const dinh = d ? 34 : 24;
  phan(v, (t) => tru(t, 16, 70, 74, 9, 10, (u) => tong(NGOC, sangTru(u) - 0.08), 0.24)); // prettier-ignore
  phan(v, (t) => tru(t, 16, dinh, 69, 5.4, 6.6, (u, k) => {
    const g = (Math.asin(u) / PI + 0.5) * 6;
    return tong(NGOC, sangTru(u) + (g % 1 < 0.24 ? -0.24 : 0.04) - (k > 0.92 ? 0.14 : 0));
  }, 0.24)); // prettier-ignore
  for (const y of d ? [48, 60] : [38, 54]) vong(v, 16, y, 11, 3, 2, VANG);
  if (d) {
    // cột gãy: mảnh trên trôi lệch, khe toả sáng
    phan(v, (t) => t.da([[11, 30], [20, 32], [22, 22], [13, 18]], (x, y) => tong(NGOC, 0.94 - (x - 11) * 0.05 - (y % 5 === 0 ? 0.1 : 0)))); // prettier-ignore
    khiLen(v, 9, 27, 5);
    khiLen(v, 24, 31, 6);
  } else {
    phan(v, (t) => vom(t, 16, 19, 8, 4, (u, k) => (k < 0 ? tong(VANG, sangTru(u)) : tong(NGOC, 0.95 - u * 0.25)))); // prettier-ignore
    phan(v, (t) => t.khoi([[16, 9, 4.6]], (_x, _y, s) => tong(THIEN, s * 1.06), { dinh: 0.4, day: 4.6 })); // prettier-ignore
  }
  bong(v, 16, 76.4, 13, 2);
  return v;
}
/** Đèn vòng: cuống ngọc cong, quả sáng lơ lửng trong lòng vòng vàng. */
function denVong(_m, d) {
  const v = new Tranh(32, 48);
  phan(v, (t) => t.khoi([[16, 44, 3.4, 16, 38, 1.8], [16, 38, 1.7, d ? 13 : 19, 28, 1.3]], (_x, _y, s) => tong(NGOC, s * 1.08), { dinh: 0.6, day: 2.4 })); // prettier-ignore
  const cx = d ? 14 : 18;
  phan(v, (t) => {
    for (let y = 2; y < 30; y++) for (let x = 2; x < 31; x++) {
      const [a, b] = [x + 0.5 - cx, y + 0.5 - 16];
      const r = hypot(a, b);
      if (r < 9.6 || r > 12 || (b < -8 && abs(a) < 3)) continue; // khe hở trên đỉnh vòng
      t.px(x, y, tong(VANG, 0.74 - (a + b) * 0.03));
    }
  }); // prettier-ignore
  phan(v, (t) => t.khoi([[cx, 16, 4.8]], (_x, _y, s) => [THIEN[2], THIEN[3], 0xfff6c8, 0xffffff][min(3, floor(s * 4.4))], { dinh: 0.4, day: 5 }), { vien: THIEN[1] }); // prettier-ignore
  for (const [a, b] of [[-7, 0], [7, 0], [0, 7], [0, -7]]) v.px(cx + a, 16 + b, THIEN[4]); // prettier-ignore
  bong(v, 16, 45.6, 9, 1.6);
  return v;
}
/** Lan can ngọc: trụ tròn nối thanh cong, dáng 1 mất một nhịp. */
function lanCan(_m, d) {
  const v = new Tranh(48, 32);
  const nhip = (x0, x1, cao) =>
    phan(v, (t) => {
      for (let x = x0; x <= x1; x++) {
        const k = (x - x0) / (x1 - x0);
        const y = cao + sin(k * PI) * 3;
        for (let q = 0; q < 3; q++) t.px(x, y + q, [VANG[4], VANG[3], VANG[1]][q]);
        for (let q = 9; q < 11; q++) t.px(x, y + q, NGOC[q === 9 ? 4 : 2]);
        if ((x - x0) % 5 === 2) for (let q = 3; q < 9; q++) t.px(x, y + q, NGOC[q < 6 ? 3 : 2]);
      }
    });
  nhip(8, 23, 11);
  if (!d) nhip(25, 40, 11);
  for (const x of [7, 24, 41]) {
    const th = d && x === 41 ? 5 : 0;
    phan(v, (t) => tru(t, x, 9 + th, 27, 3.4, 4, (u) => tong(NGOC, sangTru(u) + 0.06), 0.24));
    if (!th) phan(v, (t) => t.khoi([[x, 6, 3]], (_x, _y, s) => tong(THIEN, s * 1.08), { dinh: 0.4, day: 3 })); // prettier-ignore
  }
  if (d) { for (const [x, y] of [[30, 14], [33, 18], [36, 12]]) phan(v, (t) => t.da([[x, y], [x + 4, y + 1], [x + 3, y + 4], [x, y + 3]], (p) => NGOC[p < x + 2 ? 4 : 2])); } // prettier-ignore
  bong(v, 24, 29, 22, 1.8);
  return v;
}
/** Đài nước ngược: bồn ngọc, nước từ bồn dâng thẳng lên rồi toả thành đám mây nhỏ. */
function daiNuoc(_m, d) {
  const v = new Tranh(48, 64);
  phan(v, (t) => tru(t, 24, 55, 59, 10, 12, (u) => tong(NGOC, sangTru(u) - 0.1), 0.24)); // prettier-ignore
  phan(v, (t) => tru(t, 24, 44, 54, 19, 9, (u, k) => (k < 0.12 ? tong(VANG, sangTru(u) + 0.1) : tong(NGOC, sangTru(u) - k * 0.14)), 0.24)); // prettier-ignore
  for (let y = 41; y < 52; y++) for (let x = 7; x < 41; x++) { const k = ((x + 0.5 - 24) / 16) ** 2 + ((y + 0.5 - 46.4) / 3.6) ** 2; if (k < 1) v.px(x, y, THIEN[sin(k * 9 + d * 2) > 0.2 ? 3 : 2]); } // prettier-ignore
  // cột nước: thắt ở giữa, sợi sáng so le
  phan(v, (t) => {
    for (let y = 14; y < 47; y++) {
      const k = (47 - y) / 33;
      const r = 5.6 - sin(k * PI) * 2.6 + (k > 0.8 ? (k - 0.8) * 14 : 0);
      for (let q = -r; q <= r; q++) t.px(24 + q, y, THIEN[sin(q * 1.5 + y * 0.28 + d * 2) > 0.35 ? 4 : sin(q * 2.1 - y * 0.2) > 0 ? 3 : 2]); // prettier-ignore
    }
  }, { vien: THIEN[1] }); // prettier-ignore
  const may = d ? [[14, 15, 6], [34, 14, 6], [24, 11, 8]] : [[15, 14, 6], [32, 15, 6.4], [24, 11, 7]]; // prettier-ignore
  phan(v, (t) => t.khoi(may, (_x, _y, s) => tong([0xbcdcf0, 0xe0f2f8, 0xfce4f0, 0xffffff], s * 1.05), { dinh: 1.4, day: 6 }), { vien: 0x98c0e0 }); // prettier-ignore
  bong(v, 24, 61, 16, 2);
  return v;
}

/** Cùng khuôn với `HINH` của `me-hat-hoang.mjs`: `chan` = ô chặn [rộng, sâu] ở chân, 0 là đi qua được; `noi` = vật lơ lửng, chỉ có bóng chạm đất. */
export const HINH = {
  cay_may: { dang: 2, mau: 1, ve: cayMay, khu: "cay", ten: "Cây mây", chan: [1, 1] },
  truc_ngoc: { dang: 2, mau: 1, ve: trucNgoc, khu: "cay", ten: "Trúc ngọc", chan: [1, 1] },
  hoa_chuong: { dang: 2, mau: 1, ve: hoaChuong, khu: "cay", ten: "Hoa chuông sáng", chan: [0, 0] },
  co_may: { dang: 2, mau: 1, ve: coMay, khu: "cay", ten: "Cỏ mây", chan: [0, 0] },
  sen_khi: { dang: 2, mau: 1, ve: senKhi, khu: "cay", ten: "Sen khí", chan: [0, 0], noi: true },
  tinh_the: { dang: 2, mau: 1, ve: tinhThe, khu: "da", ten: "Cụm tinh thể", chan: [2, 1] },
  da_noi: { dang: 2, mau: 1, ve: daNoi, khu: "da", ten: "Đá nổi", chan: [0, 0], noi: true },
  phien_buoc: { dang: 2, mau: 1, ve: phienBuoc, khu: "da", ten: "Phiến bước", chan: [0, 0], noi: true },
  thap_ngoc: { dang: 1, mau: 1, ve: thapNgoc, khu: "ngoc", ten: "Bảo tháp ngọc", chan: [3, 1] },
  dien_vom: { dang: 1, mau: 1, ve: dienVom, khu: "ngoc", ten: "Điện vòm", chan: [8, 2] },
  cong_vong: { dang: 1, mau: 1, ve: congVong, khu: "ngoc", ten: "Cổng vòng", chan: [2, 1] },
  cot_ngoc: { dang: 2, mau: 1, ve: cotNgoc, khu: "ngoc", ten: "Cột ngọc", chan: [1, 1] },
  den_vong: { dang: 2, mau: 1, ve: denVong, khu: "ngoc", ten: "Đèn vòng", chan: [1, 1] },
  lan_can: { dang: 2, mau: 1, ve: lanCan, khu: "ngoc", ten: "Lan can ngọc", chan: [3, 1] },
  dai_nuoc: { dang: 2, mau: 1, ve: daiNuoc, khu: "ngoc", ten: "Đài nước ngược", chan: [2, 1] },
}; // prettier-ignore
