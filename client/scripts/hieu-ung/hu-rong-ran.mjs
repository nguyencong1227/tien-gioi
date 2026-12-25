// RỒNG / RẮN VẼ LẠI theo mẫu DM-01, DM-02 (QUYET_DINH_M3 mục 108, #2986, #3028): phương án U của các chiêu có rồng, giao long, rắn.
// Mỗi chiêu một dáng riêng (kiểu sừng, bờm, bảng màu, cách quấn). Neo, số khung và pha giữ như bản T để trò chơi không phải đổi gì.
// KHÔNG vẽ sẵn nạn nhân: thân rồng / rắn quấn quanh chỗ quái thật đứng. Tất định (không Math.random).
import { bam, cong, dan, doi, em, Man, net, nhieu } from "./but.mjs";
import { dauRan, dauRong, RAN_LUC, RONG_BANG, RONG_VANG, taoManMin, thanKhoi } from "./dau-mau.mjs"; // prettier-ignore

const { PI, sin, cos, max, min, abs, hypot, atan2, floor } = Math;
const TAU = PI * 2;

/** Phần thân khuất phía sau: cùng bảng màu, tối đi một bậc. */
export const khuat = (P) => ({ ...P, da: [...P.da.slice(1), P.da.at(-1)], bung: [...P.bung.slice(1), P.bung.at(-1)] }); // prettier-ignore

/** Cắt đường `ds` ([x, y, lớp]) thành các đoạn cùng lớp, chồng nhau hai điểm cho liền; `t0`, `t1` là chỗ của đoạn trên cả thân. */
function catLop(ds) {
  const ra = [];
  let dau = 0;
  for (let i = 1; i <= ds.length; i++)
    if (i === ds.length || ds[i][2] !== ds[dau][2]) {
      const [a, b] = [max(0, dau - 2), min(ds.length, i + 2)];
      if (b - a > 3) ra.push({ lop: ds[dau][2], ds: ds.slice(a, b), t0: a / ds.length, t1: b / ds.length }); // prettier-ignore
      dau = i;
    }
  return ra;
}

/** Vẽ các đoạn thân theo thứ tự lớp; lưng luôn ở phía trên màn hình của đoạn đó. */
export function veThan(n, ds, rong, P, { gai, hoa, vay = 4, lop = [0, 1, 2], lung = 0 } = {}) {
  const doan = catLop(ds);
  for (const l of lop)
    for (const d of doan.filter((q) => q.lop === l))
      thanKhoi(n, d.ds, (q) => rong(d.t0 + (d.t1 - d.t0) * q), l ? P : khuat(P), {
        lung: lung || (d.ds.at(-1)[0] >= d.ds[0][0] ? -1 : 1),
        gai,
        hoa,
        vay,
      });
}

// --- HU-11 Triền Xà Tỏa Hầu -------------------------------------------------------------------------------------------------------------

/** Rắn lục phóng từ tay, quấn ba vòng, SIẾT hẹp rồi bổ đầu cắn; tróc vảy tan. */
function trienXa(k) {
  const m = new Man(112, 144);
  const P = RAN_LUC;
  const [ox, oy] = [4, 72];
  const [cx, cy] = [70, 80];
  const siet = [24, 24, 24, 23, 17, 15, 15, 15][k];
  const ds = [];
  for (let i = 0; i <= 60; i++) {
    const t = i / 60;
    ds.push([ox + (cx - siet - ox) * t, oy + sin(t * PI * 2 + k * 0.9) * 11 * sin(PI * t) + t * 20, 1]); // prettier-ignore
  }
  const vong = PI * 5;
  for (let i = 1; i <= 230; i++) {
    const g = PI - (i / 230) * vong;
    ds.push([cx + cos(g) * siet, cy + 12 - (i / 230) * 28 + sin(g) * siet * 0.34, sin(g) >= 0 ? 2 : 0]); // prettier-ignore
  }
  // Cổ: rời vòng quấn ở bên phải phía sau, uốn chữ S lên rồi chĩa đầu sang phải.
  const [ax, ay] = ds.at(-1);
  const bo = [0, 0, 0, 0, 1, 7, 7, 7][k]; // đầu bổ xuống cắn
  const ngang = [0, 0, 0, 0.1, 0.42, 0.55, 0.55, 0.55][k]; // góc đầu, cổ nối đúng hướng ấy
  const co = k > 3 ? 14 : 26;
  const [gx, gy] = [cx - [0, 0, 0, 13, 8, 6, 6, 6][k], cy - 46 + bo];
  for (const [x, y] of cong(
    [ax, ay],
    [ax - (k > 3 ? 10 : 4), ay - 12],
    [gx - co * cos(ngang), gy - co * sin(ngang)],
    [gx, gy],
    40,
  ).slice(1))
    // prettier-ignore
    ds.push([x, y, 3]);
  const toi = floor(ds.length * [0.1, 0.19, 0.52, 1, 1, 1, 1, 1][k]);
  const than = ds.slice(0, max(8, toi));
  if (k < 7) {
    const n = taoManMin(m.w, m.h);
    const hoa = (a, lg) => {
      const e = abs(((a / 13) % 1) - 0.5) * 2 + abs(lg - 0.35) * 1.5;
      return e < 0.62 ? P.hoa : e < 0.86 ? P.bung : null;
    };
    veThan(n, than, (t) => 3.4 + 3 * sin(min(1, t * 2.2) * PI * 0.5), P, { hoa, vay: 3.4, lop: [0, 1, 2, 3] }); // prettier-ignore
    const [x, y] = than.at(-1);
    const truoc = than.at(-7);
    const lat = k === 2 && x < truoc[0] ? -1 : 1;
    const goc = k < 3 ? atan2(y - truoc[1], abs(x - truoc[0])) * lat * 0.6 : ngang;
    dauRan(n, x, y, [0.32, 0.36, 0.38, 0.4, 0.42, 0.42, 0.42][k], P, { goc, lat, ha: [0.3, 1, 0.5, 0.75, 1, 0.25, 0.2][k], t: k / 4 }); // prettier-ignore
    const lop = new Man(m.w, m.h);
    n.gop(lop, P.vien);
    dan(m, lop, (u, v) => (k === 6 ? (nhieu(u / 4, v / 4, 4) < 0.5 ? 0 : 0.7) : 1));
  }
  // Lực siết: ba cặp nét ép vào hai bên.
  if (k === 4 || k === 5)
    for (const h of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const x = cx + h * (siet + 11 + (k - 4) * 2);
        const y = cy - 6 + i * 10;
        if (h < 0 && i === 1) continue;
        net(m, [[x + h * 9, y - 3], [x, y], [x + h * 9, y + 3]], (t) => 1.6 * sin(PI * t) + 0.5, [[0.4, 0xfbffe0, 255], [0, P.da[0], 230]], k === 5 ? 0.7 : 1); // prettier-ignore
      }
  // Vảy tróc rơi.
  if (k >= 5)
    for (let i = 0; i < [12, 34, 26][k - 5]; i++) {
      const [x0, y0] = ds[floor(bam(i, 51) * (ds.length - 1))];
      const x = x0 + (bam(i, 52) - 0.5) * 10 * (k - 4);
      const y = y0 + bam(i, 53) * 11 * (k - 5);
      for (const [a, b] of [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
        [0, 2],
      ])
        // prettier-ignore
        m.phu(x + a, y + b, b === 2 ? P.da[3] : P.da[i % 3], k === 7 ? 150 : 235);
    }
  return m;
}
export const TRIEN_XA_MOI = {
  ten: "rắn vẽ lại theo mẫu DM-02",
  ve: trienXa,
  chu_thich:
    "Rắn lục phóng từ tay, quấn ba vòng quanh chỗ quái đứng, siết hẹp rồi há hàm bổ xuống cắn; nanh cong nhỏ nọc, hoa văn thoi, tróc vảy tan",
};

// --- HU-59 Long Tượng Hộ Thể ------------------------------------------------------------------------------------------------------------

/** Rồng vàng năm sắc: bờm đỏ dày, sừng nhánh; thân xoắn hai vòng quanh voi, đầu vươn qua vai voi. */
function rongHoThe(m, k, truoc) {
  const P = RONG_VANG;
  const [cx, dat] = [94, 148];
  const mo = [1, 1, 1, 1, 1, 1, 0.7, 0.3][k];
  const vong = Array.from({ length: 150 }, (_, i) => {
    const t = i / 149;
    const g = 2.2 + t * 7.4;
    return [cx + cos(g) * (66 - t * 8), dat - 6 - t * 66 + sin(g) * 13, sin(g) >= 0 ? 2 : 0];
  });
  const [ax, ay] = vong.at(-1);
  const nhip = sin((k / 4) * TAU) * 1.5;
  const [hx, hy] = [cx - 18, dat - 101 + nhip];
  // Cổ vòng ra ngoài bên trái rồi quặt vào, đầu nhìn sang phải.
  for (const [x, y] of cong([ax, ay], [ax - 12, ay - 22], [hx - 44, hy - 12], [hx, hy], 50).slice(
    1,
  ))
    // prettier-ignore
    vong.push([x, y, 3]);
  const ds = vong.slice(0, floor(vong.length * [0, 0.36, 0.7, 1, 1, 1, 1, 1][k]));
  if (ds.length < 8) return;
  const n = taoManMin(m.w, m.h);
  const day = ds.length / vong.length;
  veThan(n, ds, (t) => 1.8 + 6.4 * sin(min(1, t * day * 1.9) * PI * 0.5) * (k < 3 ? min(1, (1 - t) * 6 + 0.35) : 1), P, { gai: { cach: 7, cao: 0.7, mau: P.bom }, vay: 4, lop: truoc ? [2, 3] : [0] }); // prettier-ignore
  if (truoc && k >= 3)
    dauRong(n, hx, hy, 0.46, P, { goc: 0.06, ha: [0.3, 0.9, 1, 0.7, 0.4][k - 3], t: k / 4 });
  const lop = new Man(m.w, m.h);
  n.gop(lop, P.vien);
  dan(m, lop, (u, v) => (k === 7 && nhieu(u / 4, v / 4, 6) < 0.45 ? 0 : mo));
}
export const longTuongMoi = (ve) => ({
  ten: "rồng vẽ lại theo mẫu DM-01",
  w: 188,
  h: 176,
  neo: [94, 148],
  ve: (k) => ve(k, { w: 188, h: 176, neo: [94, 148], rong: rongHoThe }),
  chu_thich:
    "Rồng vàng bờm đỏ, sừng nhánh, thân có vảy và gai lưng xoắn quanh voi trắng rồi vươn đầu gầm; voi, tường thành và đòn phép dội vỡ giữ như bản T",
});

// --- HU-62 Tỏa Long Cầm Nã --------------------------------------------------------------------------------------------------------------

const GIAO_NUOC = {
  ...RONG_BANG,
  da: [0xd8fcff, 0x74d8f0, 0x34a4d8, 0x1c68b0, 0x143c78],
  bung: [0xffffff, 0xd4fbf4, 0x90dcdc, 0x4c98b0],
  bom: [0xe4fff4, 0x84ecd0, 0x38b4a8, 0x18707c],
  sung: [0xffffff, 0xc8f0f0, 0x7cb8cc, 0x3c7098],
  rau: [0xffffff, 0xa4f0e8, 0x3ca4b4],
  mat: [0xffffff, 0xfff4a0, 0xffd040, 0xd08818],
  vien: 0x0c2448,
};
const XICH = [
  [0.62, 0xf4ffff, 255],
  [0.3, 0x8ce0f8, 255],
  [0.1, 0x3088cc, 255],
  [0, 0x0c2c60, 255],
];

/** Mắt xích nước đan nhau dọc `ds`. */
function xich(m, ds, mo) {
  let d = 6;
  let j = 0;
  for (let i = 1; i < ds.length; i++) {
    d += hypot(ds[i][0] - ds[i - 1][0], ds[i][1] - ds[i - 1][1]);
    if (d < 7) continue;
    d = 0;
    const g = atan2(ds[i][1] - ds[i - 1][1], ds[i][0] - ds[i - 1][0]);
    const [x, y] = ds[i];
    if (j++ % 2) net(m, [doi(x, y, g, -4.6), doi(x, y, g, 4.6)], () => 2.1, XICH, mo);
    else
      net(m, Array.from({ length: 25 }, (_, q) => doi(...doi(x, y, g, cos(q * 0.2618) * 5.4), g + PI / 2, sin(q * 0.2618) * 3.6)), () => 1.7, XICH, mo); // prettier-ignore
  }
}

/** Giao long NƯỚC phóng từ tay, lượn vòng quanh mục tiêu, thân đông thành MẮT XÍCH, hàm ngoạm giữ rồi giật về; vỡ thành nước. */
function toaLong(k) {
  const m = new Man(144, 140);
  const P = GIAO_NUOC;
  const [nx, ny] = [6, 70];
  const keo = [0, 0, 0, 0, 10, 20, 24, 24][k];
  const R = [31, 31, 31, 29, 23, 21, 21, 21][k];
  const cx = 92 - keo;
  const cy = 76;
  const ds = [];
  // Tay -> sau lưng mục tiêu.
  const g0 = -PI * 0.75;
  const vao = [cx + cos(g0) * R, cy - 22 + sin(g0) * R * 0.36];
  const chung = k < 4 ? 14 : 2;
  for (const [x, y] of cong(
    [nx, ny],
    [nx + 16, ny + chung],
    [vao[0] - 18, vao[1] + chung * 0.4],
    vao,
    50,
  ))
    // prettier-ignore
    ds.push([x, y, 1]);
  // Vòng ra sau lưng, sang phải rồi ôm về trước; đầu kết ở nửa trước, mõm với tới sợi xích của chính nó.
  for (let i = 1; i <= 170; i++) {
    const g = g0 + (i / 170) * (PI * 0.75 + 1.6);
    ds.push([cx + cos(g) * R, cy - 22 + (i / 170) * 30 + sin(g) * R * 0.36, sin(g) >= 0 ? 2 : 0]);
  }
  const toi = floor(ds.length * [0.14, 0.3, 0.9, 1, 1, 1, 1, 1][k]);
  const than = ds.slice(0, max(8, toi));
  const lop = new Man(m.w, m.h);
  if (k < 7) {
    const co = k < 3 ? 0 : than.length - 118; // từ đây tới đầu vẫn là thân giao, phần trước đã đông thành xích
    const [x, y] = than.at(-1);
    const truoc = than.at(-8);
    const n = taoManMin(m.w, m.h);
    const day = (t) =>
      k < 3 ? 2.4 + 4 * sin(min(1, t * 1.4) * PI * 0.5) : 3 + 3.4 * min(1, t * 2);
    const o = { gai: { cach: 7, cao: 0.75, mau: P.bom }, vay: 4 };
    if (co) for (const l of [0, 1, 2]) for (const d of catLop(than.slice(0, co + 4)).filter((q) => q.lop === l)) xich(lop, d.ds, 1); // prettier-ignore
    veThan(n, than.slice(co), day, P, o);
    const lat = k >= 2 ? -1 : 1;
    const goc = k < 2 ? atan2(y - truoc[1], abs(x - truoc[0])) * 0.7 : [0.1, 0.12, 0.05, 0.05, 0.05][k - 2]; // prettier-ignore
    dauRong(n, x, y, [0.32, 0.36, 0.38, 0.4, 0.4, 0.4, 0.4][k], P, { goc, lat, ha: [0.4, 0.9, 1, 0.9, 0.15, 0.1, 0.5][k], t: k / 4, kieu: "giao" }); // prettier-ignore
    n.gop(lop, P.vien);
    dan(m, lop, (u, v) => (k === 6 ? (nhieu(u / 4, v / 4, 4) < 0.5 ? 0 : 0.75) : 1));
  }
  // Giật: vạch lực phía sau mục tiêu.
  if (k === 4 || k === 5)
    for (let i = 0; i < 4; i++)
      net(m, [[cx + R + 9 + bam(i, 1) * 4, 44 + i * 13], [min(140, cx + R + 22 + bam(i, 2) * 9), 44 + i * 13]], (t) => 1.6 * (1 - t) + 0.3, [[0, 0xe4faff, 240]]); // prettier-ignore
  // Nước bắn, rồi rơi.
  if (k >= 4)
    for (let i = 0; i < [8, 14, 26, 20][k - 4]; i++) {
      const [x0, y0] = ds[floor(bam(i, 31) * (ds.length - 1))];
      const x = x0 + (bam(i, 32) - 0.5) * 12 * (k - 3);
      const y = y0 + (bam(i, 33) - 0.3) * 13 * (k - 3);
      if (x < 4 || x > 139 || y < 4 || y > 134) continue;
      const a = k === 7 ? 150 : 240;
      for (const [u, v, c] of [[0, -1, 1], [0, 0, 1], [1, 0, 2], [0, 1, 2], [1, 1, 3]]) m.phu(x + u, y + v, P.da[c], a); // prettier-ignore
    }
  return m;
}
export const TOA_LONG_MOI = {
  ten: "giao long nước, không nạn nhân",
  w: 144,
  ve: toaLong,
  chu_thich:
    "Giao long bằng nước phóng từ tay, lượn quanh chỗ quái đứng, thân đông thành mắt xích, hàm ngoạm giữ rồi giật về phía người ra đòn; vỡ thành nước. Không vẽ sẵn con vật bị trói",
};

// --- HU-65 Hàn Giao Tiễn ----------------------------------------------------------------------------------------------------------------

/** Gai băng: tinh thể nhọn hai mặt sáng tối từ (x, y) theo hướng g. */
function gaiBang(m, x, y, g, L, r, mo = 1) {
  net(m, [[x, y], doi(x, y, g, L)], (t) => r * min(1, 0.4 + t * 2.4) * min(1, (1 - t) * 1.35) + 0.4, [[0.78, 0xffffff, 255], [0.5, 0xb4ecff, 255], [0.26, 0x58a8dc, 255], [0, 0x1c3a70, 255]], mo); // prettier-ignore
}

/** Mũi tên băng nằm giữa hai hàm giao long, thân giao quấn quanh thân tên; trúng thì giao lao lên NGOẠM, gai băng bật tua tủa. */
function hanGiao(k) {
  const m = new Man(176, 108);
  const P = RONG_BANG;
  const [nx, y0] = [128, 54];
  const n = taoManMin(m.w, m.h);
  const o = { gai: { cach: 6, cao: 0.9, mau: P.bom }, vay: 3.6 };
  if (k < 4) {
    const pha = (k / 4) * TAU;
    const ds = Array.from({ length: 90 }, (_, i) => {
      const t = i / 89;
      const g = t * 10.4 - pha;
      const bien = 13 * (1 - em(0.72, 1, t));
      return [8 + t * 72, y0 + sin(g) * bien, t > 0.86 || cos(g) >= 0 ? 2 : 0];
    });
    const rong = (t) => 1.2 + 5.2 * sin(min(1, t * 1.15) * PI * 0.5);
    veThan(n, ds, rong, P, { ...o, lop: [0], lung: -1 });
    n.gop(m, P.vien);
    // Thân tên và cánh tên.
    net(m, [[20, y0], [nx - 8, y0]], () => 1.7, [[0.4, 0xffffff, 255], [0, 0x3068ac, 255]]); // prettier-ignore
    for (const d of [-1, 1])
      for (let i = 0; i < 3; i++)
        net(
          m,
          [
            [24 + i * 5, y0],
            [14 + i * 5, y0 + d * 8],
          ],
          (t) => 1.8 - t,
          [[0, 0xe4fbff, 250]],
        );
    const n2 = taoManMin(m.w, m.h);
    veThan(n2, ds, rong, P, { ...o, lop: [2], lung: -1 });
    dauRong(n2, 78, y0 - 2, 0.38, P, { ha: 0.55, t: k / 4, kieu: "bang" });
    n2.gop(m, P.vien);
    gaiBang(m, nx - 27, y0 + 1, 0, 28, 5.6);
    for (let i = 0; i < 7; i++) {
      const u = (((bam(i, 1) - k / 4) % 1) + 1) % 1;
      m.sao(6 + u * 100, y0 - 26 + bam(i, 2) * 52, 1, 0xa4e4fc, 0xffffff, 210);
    }
    return m;
  }
  const t = k - 4;
  const G = [0.55, 1, 1, 0.8, 0.6][t];
  const a = [1, 1, 1, 0.8, 0.42][t];
  for (const i of [0, 8, 1, 7, 2, 6, 3, 5, 4]) {
    if (t === 4 && i % 2) continue;
    const g = -1.85 + i * 0.4625;
    const xa = t > 2 ? (t - 2) * 7 : 0;
    gaiBang(m, ...doi(nx, y0 + xa * 0.7, g, 4 + xa), g, (30 + bam(i, 3) * 13) * G, t > 2 ? 4.6 : 6, a); // prettier-ignore
  }
  if (t < 3) {
    const co = [1, 0.8, 0.62][t];
    const hx = nx - [34, 28, 28][t];
    const ds = Array.from({ length: 70 }, (_, i) => {
      const q = i / 69;
      return [hx - (1 - q) * 84 * co, y0 + sin(q * 8 + t * 1.5) * 17 * (1 - em(0.55, 1, q)), 2];
    });
    veThan(n, ds, (q) => 1.4 + 6.4 * sin(min(1, q * 1.15) * PI * 0.5), P, { ...o, lung: -1 });
    dauRong(n, hx, y0 - 2, 0.5, P, { ha: [1, 0.35, 0.2][t], t: t / 4, kieu: "bang" });
    const lop = new Man(m.w, m.h);
    n.gop(lop, P.vien);
    dan(m, lop, (u, v) => (t === 2 ? (nhieu(u / 4, v / 4, 4) < 0.5 ? 0 : 0.7) : 1));
  }
  // Bông sương toả.
  if (t >= 1)
    for (let i = 0; i < 9; i++) {
      const [x, y] = doi(nx, y0, i * 0.7, 26 + t * 5 + bam(i, 9) * 8);
      if (x < 172 && y > 4 && y < 104)
        for (let q = 0; q < 3; q++)
          net(m, [doi(x, y, q * 1.047, -2.6), doi(x, y, q * 1.047, 2.6)], () => 0.7, [[0, 0xf0fdff, 230]], a); // prettier-ignore
    }
  return m;
}
export const HAN_GIAO_MOI = {
  ten: "giao long băng vẽ lại theo mẫu DM-01",
  ve: hanGiao,
  chu_thich:
    "Giao long băng sừng và bờm là gai băng, ngậm mũi tên, thân quấn quanh thân tên; trúng thì há hàm lao lên ngoạm, gai băng bật tua tủa rồi vỡ sương",
};
