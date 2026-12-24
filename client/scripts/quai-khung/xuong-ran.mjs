// Khung xương RẮN (nhìn nghiêng hơi từ trên, mặt sang PHẢI): thân là một ống theo đường cong, không chân. Chỉ tính tư thế + tô ống; đầu và hoa văn từng loài vẽ riêng.
// Trườn không trượt: thân bám đúng đường lượn đã đi qua, nên trên màn hình các khúc uốn lùi ĐỀU về phía đuôi, mỗi chu kì đúng một bước sóng `song`.
import { DONG_TAC, lerp } from "./dong-tac.mjs";

const PI2 = Math.PI * 2;
const sin = (t) => Math.sin(t * PI2);
const cos = (t) => Math.cos(t * PI2);

const nghi = () => ({
  pha: 0, // pha sóng uốn (chu kì)
  bien: 1, // hệ số biên độ uốn
  x: 0, // dời cả thân
  co: 0, // cổ lùi về phía đuôi (thân dồn khúc), px theo cỡ loài
  dau: [0, 0], // lệch vị trí đầu so với lúc nghỉ
  goc: 0, // góc đầu, dương = ngẩng
  cong: 1, // độ cong cổ (chữ S)
  ham: 0,
  luoi: 0, // lưỡi thè 0..1
  mat: 1,
  phong: 0, // cổ bạnh / phồng
  cuon: 0, // 0 duỗi, 1 cuộn khoanh
  duoi: 0, // chóp đuôi vểnh lên
  ngua: 0, // chết: lật bụng
});

const BANG = {
  // rụt cổ chữ S -> dồn khúc, há miệng -> phóng thẳng -> cắm nanh -> giật về -> thu thế
  danh: [
    { dau: [-3.4, -0.6], goc: 0.1, co: 0.8, cong: 1.3, luoi: 0 },
    { dau: [-6.4, 0.6], goc: 0.2, co: 2, cong: 1.7, ham: 0.55, bien: 1.25 },
    { dau: [3.6, 3.4], goc: 0.12, co: -1, cong: 0.3, ham: 1, bien: 0.75 },
    { dau: [3.4, 6], goc: -0.3, co: -1, cong: 0.4, ham: 0.25, bien: 0.75 },
    { dau: [-0.6, 3], goc: -0.1, co: 0.6, cong: 1, ham: 0.4 },
    { dau: [-1, 0.6], goc: 0, co: 0.3, cong: 1.1 },
  ],
  trung: [
    { dau: [-5.4, -1.6], goc: 0.75, co: 1, cong: 1.5, ham: 0.9, mat: 0, bien: 1.3 },
    { dau: [-6, 3.4], goc: -0.15, co: 1.8, cong: 1.8, ham: 0.4, mat: 0, bien: 1.4 },
    { dau: [-2, 1.4], goc: 0, co: 0.6, cong: 1.2 },
  ],
  // vươn giật lên -> lảo đảo -> đổ -> đầu đập đất -> thân lật bụng -> nằm yên
  chet: [
    { dau: [-1.6, -1.8], goc: 0.8, cong: 0.6, ham: 1, mat: 0, bien: 1.2 },
    { dau: [-4, 2.4], goc: 0.4, cong: 1.6, ham: 0.8, mat: 0, bien: 1.3, co: 1 },
    { dau: [0.6, 6.4], goc: -0.35, cong: 1, ham: 0.6, mat: 0, bien: 1.1 },
    { dau: [2.4, 99], goc: 0.02, cong: 0.4, ham: 0.5, mat: 0, bien: 1, ngua: 0.4, duoi: 0.6 },
    { dau: [2.8, 99], goc: 0.04, cong: 0.3, ham: 0.4, mat: 0, bien: 0.85, ngua: 1, luoi: 0.6 },
    { dau: [2.8, 99], goc: 0, cong: 0.3, ham: 0.3, mat: 0, bien: 0.7, ngua: 1, luoi: 1 },
  ],
};

/** Tư thế: `sd.co_the` = cỡ so với rắn 32 px; `sd.rieng(k)` = động tác thứ bảy của loài. */
export function tuTheRan(id, k, sd) {
  const p = nghi();
  const d = sd.co_the ?? 1;
  if (id === "tho") {
    const t = k / 4;
    p.dau = [0.5 * sin(t), -0.6 * cos(t)];
    p.goc = 0.06 * sin(t);
    p.phong = 0.5 - 0.5 * cos(t);
    p.luoi = k % 4 === 1 ? 1 : k % 4 === 2 ? 0.5 : 0;
    p.duoi = 0.3 + 0.3 * sin(t);
    p.bien = 1 + 0.06 * cos(t);
  } else if (id === "di") {
    const t = k / 8;
    p.pha = t;
    p.dau = [0.9 * sin(t), 1 + 0.5 * cos(t * 2)];
    p.goc = 0.06 * cos(t);
    p.cong = 1 + 0.2 * sin(t);
    p.luoi = k % 8 === 2 || k % 8 === 3 ? 1 : 0;
  } else if (id === "chay") {
    const t = k / 6;
    p.pha = t;
    p.bien = 1.3;
    p.dau = [2.4 + 0.7 * sin(t), 5.6 + 0.7 * cos(t)];
    p.goc = 0.05 * cos(t);
    p.cong = 0.5 + 0.2 * sin(t);
    p.ham = 0.3;
    p.phong = 0.3;
  } else if (id === "rieng") {
    if (!sd.rieng) throw new Error("tuTheRan: loài thiếu động tác riêng");
    Object.assign(p, sd.rieng(k));
  } else Object.assign(p, BANG[id][k]);
  p.dau = [p.dau[0] * d, p.dau[1] * d];
  p.co *= d;
  p.x *= d;
  return p;
}

/**
 * Đường sống thân, từ đuôi tới gáy. `sd`: `dat`, `than` [x đuôi, x gốc cổ], `song`, `bien`, `dau` [x, y] lúc nghỉ, `r(s)` bán kính theo phần dài 0..1,
 * `cuon` [tâm x, bán kính ngang, bán kính dọc, số vòng]. Mỗi điểm: { x, y, r, s, dai, z (lớn = gần mắt), dat (nằm đất) }.
 */
export function xuongRan(id, k, sd) {
  const p = tuTheRan(id, k, sd);
  const [x0, x1] = [sd.than[0] + p.x, sd.than[1] + p.x - p.co];
  const phanThan = sd.phanThan ?? 0.62; // phần chiều dài nằm đất, còn lại là cổ
  const N = 90;
  const R = (s) => sd.r(s) * (1 + (s > phanThan ? p.phong * 0.12 : 0));
  const datTai = (u) => {
    const s = u * phanThan;
    const r = R(s);
    const x = lerp(x0, x1, u);
    // sóng chạy lùi: pha theo toạ độ x CHƯA dồn để cả khi thân dồn khúc vẫn liền mạch
    const xg = lerp(sd.than[0], sd.than[1], u);
    const bien = sd.bien * p.bien * (0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, u * 1.15)));
    const w = Math.sin(PI2 * (xg / sd.song + p.pha));
    let y = sd.dat - r - bien * (1 - w);
    let xx = x;
    let z = y + r;
    if (p.cuon > 0) {
      const [cx, rx, ry, vong] = sd.cuon;
      const g = Math.PI * 0.5 - (1 - u) * vong * PI2; // gốc cổ nằm phía trước (dưới), đuôi vòng ngoài
      const thu = lerp(1, 0.5, u);
      const cy = sd.dat - ry * 0.8 - sd.r(0.4) - (u - 0.38) * sd.r(0.5) * 1.1; // vòng trong chồng cao hơn vòng ngoài
      const c = [cx + p.x + Math.cos(g) * rx * thu, cy + Math.sin(g) * ry * thu];
      xx = lerp(xx, c[0], p.cuon);
      y = lerp(y, Math.min(c[1], sd.dat - r), p.cuon);
      z = lerp(z, sd.dat + Math.sin(g) * ry + u * vong * 4, p.cuon);
    }
    if (p.duoi && u < 0.24) y -= ((0.24 - u) / 0.24) ** 1.6 * p.duoi * sd.r(0.5) * 2.6;
    return { x: xx, y, r, s, z, dat: true };
  };
  const diem = [];
  const nThan = Math.round(N * phanThan);
  for (let i = 0; i <= nThan; i++) diem.push(datTai(i / nThan));
  if (p.cuon > 0) {
    // khoanh dở hay khoanh kín đều phải chạm đất
    const ho = sd.dat - Math.max(...diem.map((q) => q.y + q.r));
    for (const q of diem) q.y += ho;
  }
  const b0 = diem[nThan];
  const tr = diem[nThan - 3];
  const dl = Math.hypot(b0.x - tr.x, b0.y - tr.y) || 1;
  const huong = p.cuon > 0.5 ? [0.6, -0.8] : [(b0.x - tr.x) / dl, (b0.y - tr.y) / dl];
  const dau = [sd.dau[0] + p.dau[0] + p.x, Math.min(sd.dau[1] + p.dau[1], sd.dat - sd.caoDau)];
  // cổ: bezier bậc ba từ gốc cổ (tiếp tuyến theo thân) tới gáy (vào đầu theo góc đầu)
  const cao = Math.max(0, b0.y - dau[1]);
  const L = Math.hypot(dau[0] - b0.x, dau[1] - b0.y);
  const vao = [
    Math.cos(p.goc * 0.6 + 0.5 * Math.min(1, cao / L)),
    -Math.sin(p.goc * 0.6 + 0.5 * Math.min(1, cao / L)),
  ];
  const c1 = [b0.x + huong[0] * L * 0.55 * p.cong, b0.y + huong[1] * L * 0.3 * p.cong];
  const c2 = [dau[0] - vao[0] * L * 0.62 * p.cong, dau[1] - vao[1] * L * 0.3 * p.cong + cao * 0.1];
  for (let i = 1; i <= N - nThan; i++) {
    const t = i / (N - nThan);
    const m = 1 - t;
    const q = (a) =>
      m ** 3 * [b0.x, b0.y][a] + 3 * m * m * t * c1[a] + 3 * m * t * t * c2[a] + t ** 3 * dau[a];
    const s = lerp(phanThan, 1, t);
    const r = R(s);
    const y = Math.min(q(1), sd.dat - r);
    diem.push({
      x: q(0),
      y,
      r,
      s,
      z: b0.z + 1 + t * 6,
      dat: y > sd.dat - r - 1.5 && cao < sd.caoDau * 2,
    });
  }
  let dai = 0;
  diem.forEach((q, i) => {
    const a = diem[Math.max(0, i - 1)];
    const b = diem[Math.min(diem.length - 1, i + 1)];
    dai += Math.hypot(q.x - a.x, q.y - a.y);
    q.dai = dai;
    const l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    q.t = [(b.x - a.x) / l, (b.y - a.y) / l];
  });
  // điểm tựa: đáy mỗi khúc uốn, lấy từ CHÍNH đường thân đã vẽ (test "không trượt" đọc các điểm này). Khúc thứ c lùi đều `song` px mỗi chu kì.
  const goc = Math.floor(sd.than[1] / sd.song);
  const chan = [0, 1, 2, 3].map((c) => {
    const u = (sd.song * (0.25 + goc - c - p.pha) - sd.than[0]) / (sd.than[1] - sd.than[0]);
    if (u < 0 || u > 1) return { ban: [0, 0], cham: false };
    const q = datTai(u);
    return { ban: [q.x, q.y + q.r], cham: true };
  });
  return { p, diem, dau, chan };
}

const SANG = [-0.52, -0.66, 0.54];
/**
 * Tô thân: mỗi điểm ảnh lấy khúc GẦN MẮT nhất che nó rồi mới tính pháp tuyến theo tiết diện ống. `mau({ s, dai, bung, ngang, sang })`:
 * `dai` = px dọc thân (hoa văn bám thân, không trôi khi trườn), `bung` 0..1 = mặt bụng quay ra, `ngang` -1..1 cắt ngang thân, `nz` 1 ở giữa ống -> 0 ở mép.
 * Trả bản đồ điểm ảnh -> chỉ số điểm sống (-1 = trống), để loài gắn gai / vây đúng chỗ còn thấy.
 * Khúc nằm sau bị khúc trước đè thì tối ở mép (bóng đổ), nên các vòng thân tách nhau.
 */
export function toThan(v, x, mau, { ngua = 0 } = {}) {
  const { diem } = x;
  const chu = new Int16Array(v.w * v.h).fill(-1);
  for (let b = 0; b < v.h; b++)
    for (let a = 0; a < v.w; a++) {
      const px = a + 0.5;
      const py = b + 0.5;
      let m = -1;
      for (let i = 0; i < diem.length; i++) {
        const q = diem[i];
        // loại nhanh theo trục trước khi tính khoảng cách (phần lớn điểm sống ở xa)
        if (Math.abs(px - q.x) >= q.r || Math.abs(py - q.y) >= q.r) continue;
        if (Math.hypot(px - q.x, py - q.y) < q.r && (m < 0 || q.z > diem[m].z)) m = i;
      }
      if (m < 0) continue;
      // trong khúc liền kề, lấy điểm sống gần nhất làm tâm tiết diện
      let g = m;
      let gd = 9e9;
      for (let i = m; i >= 0 && diem[m].dai - diem[i].dai < diem[m].r * 2; i--) {
        const d = Math.hypot(px - diem[i].x, py - diem[i].y) / diem[i].r;
        if (d < gd) [gd, g] = [d, i];
      }
      for (let i = m; i < diem.length && diem[i].dai - diem[m].dai < diem[m].r * 2; i++) {
        const d = Math.hypot(px - diem[i].x, py - diem[i].y) / diem[i].r;
        if (d < gd) [gd, g] = [d, i];
      }
      chu[b * v.w + a] = g;
      const q = diem[g];
      const nx = (px - q.x) / q.r;
      const ny = (py - q.y) / q.r;
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      const sang = Math.max(
        0,
        Math.min(1, (nx * SANG[0] + ny * SANG[1] + nz * SANG[2]) * 0.6 + 0.34),
      );
      // hướng bụng: nằm đất thì úp xuống; dựng cổ thì quay ra trước
      const ngang = q.dat ? ny : -nx * q.t[1] + ny * q.t[0];
      let bung = q.dat ? (ngang > 0.7 ? 1 : 0) : ngang > 0.28 ? 1 : 0;
      if (ngua > 0) bung = Math.abs(ngang + 0.1) < 0.72 * ngua ? 1 : 0;
      v.px(a, b, mau({ s: q.s, dai: q.dai, bung, ngang, sang, nz }));
    }
  for (let b = 0; b < v.h; b++)
    for (let a = 0; a < v.w; a++) {
      const i = chu[b * v.w + a];
      if (i < 0) continue;
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const j = chu[(b + dy) * v.w + a + dx] ?? -1;
        if (a + dx < 0 || a + dx >= v.w || j < 0) continue;
        if (Math.abs(diem[i].dai - diem[j].dai) > diem[i].r * 1.7 && diem[j].z > diem[i].z) {
          v.phu(a, b, 0x0a0a14, 0.62);
          break;
        }
      }
    }
  return chu;
}

/** Hệ toạ độ hàm dưới: quay `mo` radian quanh khớp hàm (gx, gy) của hệ đầu `D`. */
export const hamDuoi = (D, gx, gy, mo) => (a, b) =>
  D(
    gx + (a - gx) * Math.cos(mo) - (b - gy) * Math.sin(mo),
    gy + (a - gx) * Math.sin(mo) + (b - gy) * Math.cos(mo),
  );

/** Lưỡi chẻ thè từ điểm `goc` (đã đổi ra điểm ảnh), không chạm mép phải khung, không xuống dưới đất. Vẽ SAU viền. */
export function veLuoi(v, goc, dai, dat, mau = 0xf0486e) {
  const [x, y] = goc.map(Math.floor);
  const cuoi = Math.min(v.w - 3, x + dai);
  for (let a = x; a < cuoi; a++) v.px(a, y, mau);
  if (cuoi > x) for (const e of [-1, 1]) v.px(cuoi, Math.min(y + e, Math.floor(dat)), mau);
}

/**
 * Chân gai / vây lưng ở độ dài `dai` dọc thân: { x, y, u (hướng ra khỏi lưng), t (hướng về đầu), s, r }, hoặc null nếu chỗ đó bị khúc thân khác che.
 * `chu` là kết quả của `toThan`.
 */
export function chanGai(v, x, chu, dai) {
  const { diem } = x;
  const q = diem.reduce((a, b) => (Math.abs(b.dai - dai) < Math.abs(a.dai - dai) ? b : a));
  const u = q.dat ? [0, -1] : [q.t[1], -q.t[0]];
  const gx = q.x + u[0] * (q.r - 1.4);
  const gy = q.y + u[1] * (q.r - 1.4);
  const i = chu[Math.floor(gy) * v.w + Math.floor(gx)] ?? -1;
  if (i < 0 || Math.abs(diem[i].dai - q.dai) > q.r) return null;
  return { x: gx, y: gy, u, t: q.t, s: q.s, r: q.r };
}

/** Bóng đổ theo bề ngang phần thân nằm đất. */
export function bongRan(v, x, dat, them = 6, day = 2.6) {
  const xs = x.diem.filter((q) => q.dat).map((q) => q.x);
  const [a, b] = [Math.min(...xs), Math.max(...xs)];
  v.bong((a + b) / 2 + 1, dat + 1, (b - a) / 2 + them, day, 76);
}

/** Pha 0..1 của động tác (khung cuối + 1 = khung đầu) để đồ đeo, lửa, khói lặp khép kín. */
export const phaCua = (id, k) => {
  const n = DONG_TAC.find((d) => d.id === id).khung;
  return (k % n) / n;
};
