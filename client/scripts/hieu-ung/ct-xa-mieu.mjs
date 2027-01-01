// Hiệu ứng CHIÊU TRÙM lô 15 (#2894, mục 100.4): ba chiêu của Huyền Lân Xà Quân (vảy huyền, nước mực, hương trầm) và bốn chiêu của Bách Miếu Xà Vương (ngọc bích, miếu cổ, vàng son). Không vẽ đầu rắn, không vẽ thân trùm.
// Hai trùm có ba chiêu TRÙNG TÊN nên cố ý khác hẳn dáng: vòng cuộn lò xo / hai thân bện thừng; đầm mực vảy rắn / đầm ngọc soi bóng miếu; ba nén hương / ngôi miếu vàng.
import { Man, bam, cong, cung, doi, mang, net, nhieu } from "./but.mjs";
import { bui, manh, thanRan, the, xenLan, xenTron } from "./ct-but.mjs";
import { DAM_MIEU_139, DAM_MUC_139 } from "./ct-chuan-139-lo3.mjs";

const { PI, abs, atan2, cos, floor, hypot, max, min, sin } = Math;
const TAU = PI * 2;
/** Vảy huyền của Xà Quân, vảy ngọc và vảy ngà của Xà Vương. */
const HUYEN = { vien: 0x081418, toi: 0x16343c, than: 0x2c5c64, sang: 0x78c0c0, kim: 0xd8b060, bung: 0xc8e0d8 }; // prettier-ignore
const NGOC = { vien: 0x0c2c20, toi: 0x1c6848, than: 0x38a070, sang: 0x98e0b0, kim: 0xf0d078, bung: 0xf0f4d0 }; // prettier-ignore
const NGA = { vien: 0x483418, toi: 0xa08048, than: 0xe0c890, sang: 0xfff4d0, kim: 0xc04830, bung: 0xfffce8 }; // prettier-ignore
const V = { trang: 0xfff8d8, sang: 0xffe088, vua: 0xe0a838, toi: 0x805014, vien: 0x3c2408 };
const N = { sang: 0x98c8f0, vua: 0x3058a0, toi: 0x080c38, muc: 0x080c24 };
const J = { trang: 0xe8fff0, sang: 0x90f0b0, vua: 0x38b070, toi: 0x14583c, muc: 0x0c3426 };
const SON = 0xc03828;

/** CT-102 Quấn siết (Xà Quân): thân vảy huyền cuộn LÒ XO quanh đường lao, năm vòng thưa siết sát dần lại quanh trùm; nửa vòng sau tối, nửa trước sáng. */
function loXo(k) {
  const m = new Man(150, 46);
  const [nx, ny] = [126, 23];
  const mo = [0.8, 1, 1, 1, 0.75, 0.28][k];
  const buoc = [22.4, 21, 18.5, 15.5, 13, 13][k];
  const quay = k * 1.15;
  // vệt nước hai bên đường lao
  for (const s of [-1, 1])
    for (let i = 0; i < 3; i++)
      net(m, [[2 + i * 9 + k * 3, ny + s * (20 - i * 3)], [nx - 20 - i * 12, ny + s * (20 - i * 3)]], (t) => 1.3 * sin(PI * t), [[0, i ? N.vua : N.sang, 190]], mo); // prettier-ignore
  const L = min(112, buoc * 5);
  const diem = (q) => [nx + 9 - (q / (TAU * 5)) * L + cos(q + quay) * 5, ny + sin(q + quay) * (k === 3 ? 15.5 : 16.5)]; // prettier-ignore
  const nua = (truoc) => {
    for (let i = -1; i < 11; i++) {
      // nửa vòng thứ i: quay lên là phía sau, quay xuống là phía trước
      const [a, b] = [i * PI + PI / 2 - quay, (i + 1) * PI + PI / 2 - quay].map((q) => max(0, min(TAU * 5, q))); // prettier-ignore
      if (b - a < 0.3 || (i & 1) === (truoc ? 1 : 0)) continue;
      const ds = Array.from({ length: 16 }, (_, j) => diem(a + ((b - a) * j) / 15));
      if (truoc) thanRan(m, ds, () => 5, HUYEN, { vay: 6, mo: () => mo });
      else net(m, ds, () => 4.2, [[0.4, HUYEN.toi, 235], [0, HUYEN.vien, 235]], mo); // prettier-ignore
    }
  };
  nua(false);
  nua(true);
  // vảy bong khi siết chặt
  if (k >= 3)
    for (let i = 0; i < 14; i++)
      manh(m, nx - 6 - bam(i, 1) * (60 + k * 10), ny + (bam(i, k) - 0.5) * 34, 3, i + k, [HUYEN.sang, HUYEN.than, HUYEN.vien], 250 * mo); // prettier-ignore
  return xenLan(m, [nx, ny], 41);
}

/** CT-103 Phun độc (Xà Quân): đầm MỰC đen loang, mặt nước lợp vảy rắn trôi quanh tâm, bảy bong bóng độc phồng rồi vỡ thành vòng. */
function damMuc(k) {
  const m = new Man(180, 180);
  const [nx, ny] = [90, 90];
  const mo = [0.9, 1, 1, 1, 1, 1, 0.3][k];
  const R = [34, 66, 87, 87, 87, 87, 87][k];
  const p = (((k - 2) / 4) % 1) * TAU;
  m.to((x, y) => {
    const [r, g] = [hypot(x - nx, y - ny), atan2(y - ny, x - nx)];
    const mep = R - 5 + 3 * sin(g * 7 + 1) + 2 * sin(g * 11 + p);
    if (r > mep) return null;
    if (r > mep - 2) return [N.sang, 215 * mo];
    if (r > mep - 3.6) return [N.muc, 200 * mo];
    // vảy: hàng đồng tâm, so le, trôi ra ngoài một hàng mỗi vòng lặp
    const h = r / 11 - p / TAU;
    const hang = floor(h);
    const e = h - hang;
    const so = 18;
    const u = (g / TAU) * so + ((hang & 1) + 2) * 0.5;
    const c = abs(u - floor(u) - 0.5) * 2;
    const vom = e - (1 - c * c) * 0.55;
    if (r > 15 && abs(vom - 0.3) < 0.1) return [N.sang, 135 * mo];
    return [vom > 0.3 ? N.vua : N.toi, (vom > 0.3 ? 96 : 118) * mo];
  });
  for (let i = 0; i < 7; i++) {
    const g = i * 2.4 + 0.5;
    const [x, y] = doi(nx, ny, g, 26 + ((i * 23) % 44));
    if (hypot(x - nx, y - ny) > R - 14) continue;
    const t = (((k - 2) / 4 + i / 4) % 1 + 1) % 1; // prettier-ignore
    if (t < 0.7) {
      const r = 3 + t * 8;
      m.to((a, b) => {
        const d = hypot(a - x, b - y);
        if (d > r) return null;
        if (hypot(a - x + r * 0.4, b - y + r * 0.4) < 1.5) return [0xffffff, 255 * mo];
        return d > r - 1.4 ? [N.sang, 245 * mo] : [N.vua, 120 * mo];
      });
    } else {
      net(m, cung(x, y, 11, 8, 0, TAU, 30), () => 0.9, [[0, N.sang, 230]], mo);
      for (let j = 0; j < 5; j++)
        m.sao(...doi(x, y - 2, j * 1.26 + i, 9), 1, N.sang, 0xffffff, 245 * mo);
    }
  }
  return xenTron(m, [nx, ny], 88);
}

/** CT-104 Hương hỏa kim thân (Xà Quân): BA nén hương lớn cắm sau lưng trùm, tàn đỏ cháy, khói trầm uốn lên; chân hương có vành vảy huyền viền vàng xoay. */
function baNenHuong(k) {
  const m = new Man(112, 120);
  const [nx, ny] = [56, 82];
  const mo = [0.75, 1, 1, 1, 1, 1, 0.65, 0.25][k];
  const p = ((k - 2) / 4) * TAU;
  const moc = [0.45, 0.85, 1, 1, 1, 1, 1, 1][k];
  const vanh = (truoc) => {
    for (let i = 0; i < 24; i++) {
      const g = (i / 24) * TAU + p / 24;
      if (sin(g) > 0 !== truoc) continue;
      const [x, y] = [nx + cos(g) * 46, ny + 14 + sin(g) * 14];
      mang(m, [[x - 6, y - 4], [x, y - 7], [x + 6, y - 4], [x + 4, y + 3], [x, y + 7, 1], [x - 4, y + 3]], (u) => (u < x ? HUYEN.sang : truoc ? HUYEN.than : HUYEN.toi), V.vua, (truoc ? 250 : 215) * mo, 1.3); // prettier-ignore
    }
  };
  vanh(false);
  for (const [i, u, cao] of [
    [0, -30, 48],
    [1, 30, 48],
    [2, 0, 58],
  ]) {
    const [x, day] = [nx + u, ny + 8 - (i === 2 ? 8 : 0)];
    const dinh = day - cao * moc;
    net(m, [[x, day], [x, dinh]], () => 2.5, [[0.45, 0xd86848, 250], [0, 0x702018, 250]], mo); // prettier-ignore
    net(m, [[x, day], [x, day - 11 * moc]], () => 2.6, [[0.4, V.sang, 255], [0, V.toi, 255]], mo); // prettier-ignore
    // tàn hương
    m.to((a, b) => {
      const d = hypot(a - x, (b - dinh) * 0.8);
      return d < 2.4 ? [d < 1.2 ? 0xfff0a0 : 0xff6830, 255 * mo] : d < 5 ? [0xff6830, (90 + 30 * cos(p + i)) * mo] : null; // prettier-ignore
    });
    // khói: sóng đi LÊN đúng một bước mỗi vòng lặp
    const H = dinh - 5;
    const K = Array.from({ length: 26 }, (_, j) => {
      const t = j / 25;
      return [x + sin(t * 8 - p + i * 2) * (1 + t * 6), dinh - 3 - t * (H - 2)];
    });
    if (k > 0) net(m, K, (t) => 1.1 + 1.7 * sin(PI * t), [[0.5, 0xf4fcf4, 210], [0, HUYEN.sang, 150]], mo); // prettier-ignore
  }
  vanh(true);
  return m;
}

/** CT-105 Quấn siết (Xà Vương): HAI thân rắn, ngọc và ngà, bện vào nhau như dây thừng kéo sau trùm; bện thưa rồi thít lại, mỗi nút thắt loé vàng. */
function bienThung(k) {
  const m = new Man(170, 48);
  const [nx, ny] = [145, 24];
  const mo = [0.8, 1, 1, 1, 0.75, 0.28][k];
  const dai = [70, 112, 136, 126, 118, 118][k];
  const song = [2, 2, 2.5, 3.5, 3.5, 3.5][k];
  const pha = k * 0.9;
  const Y = (t, s) => ny + s * sin(t * song * TAU + pha) * 14.5 * min(1, 0.25 + (1 - t) * 2.2);
  const X = (t) => nx + 10 - t * dai;
  const doan = (s, a, b) => Array.from({ length: 9 }, (_, j) => [X(a + ((b - a) * j) / 8), Y(a + ((b - a) * j) / 8, s)]); // prettier-ignore
  const so = 2 * song * 2;
  // từng phần tư sóng: chỗ giao nhau thân nào nằm trên thì vẽ sau, luân phiên
  for (let i = 0; i < so; i++) {
    const [a, b] = [i / so, min(1, (i + 1.12) / so)];
    const tren = floor((i / so) * song * 2 + pha / PI + 0.5) & 1 ? 1 : -1;
    for (const s of [-tren, tren])
      thanRan(m, doan(s, a, b), (t) => 5.6 * (1 - (a + t * (b - a)) * 0.55), s > 0 ? NGOC : NGA, { vay: 6, mo: () => mo }); // prettier-ignore
  }
  // nút thắt loé
  if (k >= 2)
    for (let i = 1; i < song * 2; i++) {
      const t = (i - (((pha / PI) % 1) + 1) % 1) / (song * 2); // prettier-ignore
      if (t > 0.02 && t < 0.95) m.sao(X(t), ny, k === 3 ? 6 : 4, V.sang, 0xffffff, 255 * mo);
    }
  for (const s of [-1, 1])
    net(m, [[nx - dai * 0.9, ny + s * 21], [nx - 12, ny + s * 21]], (t) => 1.2 * sin(PI * t), [[0, J.sang, 210]], mo); // prettier-ignore
  if (k >= 4)
    for (let i = 0; i < 16; i++)
      manh(m, nx - bam(i, 1) * dai, ny + (bam(i, k) - 0.5) * 36, 3, i + k, i % 2 ? [NGOC.sang, NGOC.than, NGOC.vien] : [NGA.sang, NGA.than, NGA.vien], 250 * mo); // prettier-ignore
  return xenLan(m, [nx, ny], 43);
}

/** Bóng miếu hai tầng mái, `u` ngang từ trục giữa, `v` cao từ nền (0..1): 1 vách, 2 mái và thềm, 3 cửa sáng đèn, 4 diềm mái, 5 cột son, 0 ngoài. */
function bongMieu(u, v) {
  const e = abs(u);
  if (v < 0 || v > 1) return 0;
  if (v < 0.08) return e < (v < 0.04 ? 0.74 : 0.64) ? 2 : 0;
  // mái cong: thân mái lõm, đầu đao vút ngược lên
  const mai = (v0, v1, w0, w1) => {
    const t = (v - v0) / (v1 - v0);
    const q = e / w0 - 0.72; // từ gốc đầu đao ra ngoài
    if (q > 0 && q < 0.42 && abs(t - q * q * 4.6) < 0.2 - q * 0.3) return 4;
    if (t < 0 || t > 1) return 0;
    return e < w1 + (w0 - w1) * (1 - t) ** 2.2 ? (t < 0.14 ? 4 : 2) : 0;
  };
  const d = mai(0.36, 0.58, 0.8, 0.34) || mai(0.68, 0.9, 0.56, 0.08);
  if (d) return d;
  if (v < 0.36) {
    if (abs(e - 0.5) < 0.05 || abs(e - 0.19) < 0.045) return 5;
    return e < 0.5 ? (v > 0.1 && v < 0.31 ? 3 : 1) : 0;
  }
  if (v < 0.68) return e < 0.3 ? (abs(e - 0.24) < 0.04 ? 5 : v > 0.6 ? 3 : 1) : 0;
  return v >= 0.9 && e < 0.05 ? 4 : 0;
}

/** CT-106 Phun độc (Xà Vương): đầm ngọc bích trong, dưới đáy soi BÓNG NGÔI MIẾU lộn ngược lay theo sóng; vòng sóng lăn ra và mười hai hoa đăng trôi quanh bờ. */
function damSoiMieu(k) {
  const m = new Man(188, 188);
  const [nx, ny] = [94, 94];
  const mo = [0.9, 1, 1, 1, 1, 1, 0.3][k];
  const R = [36, 70, 90, 90, 90, 90, 90][k];
  const q = ((k - 2) / 4 + 1) % 1;
  const hien = [0, 0.5, 1, 1, 1, 1, 1][k];
  m.to((x, y) => {
    const [dx, dy] = [x - nx, y - ny];
    const r = hypot(dx, dy);
    const mep = R - 3 + 2 * sin(atan2(dy, dx) * 9 + 2);
    if (r > mep) return null;
    if (r > mep - 2.2) return [J.sang, 225 * mo];
    // vòng sóng lăn ra
    const s = (((r / 28 - q) % 1) + 1) % 1;
    if (r > 8 && s < 0.05) return [J.sang, 118 * mo];
    const lay = sin(y * 0.42 - q * TAU) * 1.7;
    const b = bongMieu((dx + lay) / 66, (dy + 58) / 124);
    if (b) return [[0, J.toi, J.muc, V.sang, V.vua, 0x982c24][b], 153 * mo * hien];
    return [r > mep - 12 ? J.toi : J.vua, (r > mep - 12 ? 116 : 82) * mo];
  });
  // hoa đăng: chén sen nhỏ, lửa vàng
  if (k >= 1)
    for (let i = 0; i < 12; i++) {
      const [x, y] = doi(nx, ny, (i / 12) * TAU + (q * TAU) / 12, R - 12);
      mang(m, [[x - 6, y - 1, 1], [x - 2, y + 1], [x, y - 3, 1], [x + 2, y + 1], [x + 6, y - 1, 1], [x + 3, y + 5], [x - 3, y + 5]], (_u, v) => (v < y + 2 ? 0xffb8c0 : SON), 0x501420, 250 * mo); // prettier-ignore
      net(m, [[x, y - 1], [x + ((i + k) % 2 ? 0.8 : -0.8), y - 7]], (t) => 2.1 * (1 - t) + 0.3, [[0.5, V.trang, 255], [0, V.vua, 235]], mo); // prettier-ignore
    }
  return xenTron(m, [nx, ny], 92);
}

/** CT-107 Hương hỏa kim thân (Xà Vương): NGÔI MIẾU VÀNG trong suốt dựng quanh trùm: mái cong hai tầng trên đầu, bốn cột, thềm; vệt sáng chạy dọc mái, chuông gió đong đưa. */
function mieuVang(k) {
  const m = new Man(120, 116);
  const nx = 60;
  const mo = [0.7, 1, 1, 1, 1, 1, 0.65, 0.25][k];
  const p = ((k - 2) / 4) * TAU;
  const sup = [-10, -3, 0, 0, 0, 0, 0, 0][k]; // mái hạ xuống khớp cột
  const day = 106;
  // thềm hai bậc
  mang(m, [[10, day - 6, 1], [110, day - 6, 1], [114, day + 5, 1], [6, day + 5, 1]], (_x, y) => (y < day - 3 ? V.sang : floor(y) === day ? V.toi : V.vua), V.vien, 215 * mo, 1.3); // prettier-ignore
  m.to((x, y) => (x > 22 && x < 98 && y > 50 && y < day - 6 ? [V.sang, 42 * mo] : null));
  for (const x of [20, 38, 82, 100]) {
    net(m, [[x, 52], [x, day - 6]], () => (x > 30 && x < 90 ? 2 : 3), [[0.45, 0xe86848, 245], [0, 0x702018, 245]], mo); // prettier-ignore
    net(
      m,
      [
        [x - 4, day - 7],
        [x + 4, day - 7],
      ],
      () => 1.6,
      [[0, V.vua, 255]],
      mo,
    );
  }
  const mai = (y0, w, cao, w1) => {
    const P = [];
    for (const s of [-1, 1]) {
      const c = cong([nx + s * w1, y0 - cao], [nx + s * w * 0.55, y0 - 2], [nx + s * w, y0 - 5], undefined, 10); // prettier-ignore
      P.push(...(s < 0 ? c.reverse() : c).map((q) => [...q, 1]));
    }
    P.push([nx + w * 0.8, y0 + 3], [nx - w * 0.8, y0 + 3]);
    mang(m, P, (x, y) => {
      const e = ((((x - nx) * (1 - (y0 - y) * 0.004)) / 6) % 1 + 1) % 1; // prettier-ignore
      if (y > y0) return V.toi;
      // vệt sáng chạy dọc mái, đi hết một nhịp ngói lớn mỗi vòng lặp
      const s = ((((x - y * 0.5) / 48 - p / TAU) % 1) + 1) % 1;
      return s < 0.14 ? V.trang : e < 0.28 ? V.toi : e < 0.6 ? V.sang : V.vua;
    }, V.vien, 235 * mo, 1.4); // prettier-ignore
    return [nx + w - 1, y0 - 3];
  };
  const T1 = mai(52 + sup, 56, 15, 26);
  mang(m, [[nx - 22, 36 + sup, 1], [nx + 22, 36 + sup, 1], [nx + 22, 27 + sup, 1], [nx - 22, 27 + sup, 1]], (x) => (floor((x - nx + 60) / 5) % 2 ? SON : V.vua), V.vien, 235 * mo); // prettier-ignore
  mai(26 + sup, 38, 15, 7);
  // ngọc trên nóc
  m.to((x, y) => {
    const d = hypot(x - nx, y - 8 - sup);
    return d < 4.2 ? [d > 3 ? V.toi : d < 1.6 ? 0xffffff : J.sang, 255 * mo] : null;
  });
  // chuông gió hai đầu đao
  for (const s of [-1, 1]) {
    const x = nx + s * (T1[0] - nx - 2);
    const lac = sin(p) * 2.4;
    net(
      m,
      [
        [x, T1[1] + 2],
        [x + lac * 0.5, T1[1] + 8],
      ],
      () => 0.7,
      [[0, V.toi, 255]],
      mo,
    );
    const [cx, cy] = [x + lac, T1[1] + 8];
    mang(m, [[cx - 1.5, cy], [cx + 1.5, cy], [cx + 3.4, cy + 7, 1], [cx - 3.4, cy + 7, 1]], J.sang, J.muc, 255 * mo); // prettier-ignore
  }
  return m;
}

/** CT-108 Lột xác (Xà Vương): tấm XÁC RẮN trắng trong nằm uốn, nứt dọc sống lưng, từ chỗ nứt hai vệt vảy lục trườn ra hai bên, xác khô vụn đi. */
function lotXac(k) {
  const m = new Man(120, 84);
  const [nx, ny] = [60, 44];
  const mo = [0.7, 1, 1, 1, 1, 0.8, 0.55, 0.24][k];
  const S = Array.from({ length: 50 }, (_, i) => {
    const t = i / 49;
    return [nx - 48 + t * 100, ny + sin(t * TAU * 1.55 + 0.5) * (13 - t * 3)];
  });
  const day = (t) => 8.6 * min(1, 0.3 + t * 5) * (1 - t) ** 0.62 + 0.8;
  const nut = [0, 0.15, 0.55, 0.8, 0.9, 1, 1, 1][k];
  net(m, S, (t) => day(t) + 1.4, [[0, 0x5c6c58, 225]], mo);
  net(m, S, day, [[0.55, 0xf8fcec, 175], [0, 0xc4d4b8, 205]], mo); // prettier-ignore
  // vân vảy in trên xác
  for (let i = 3; i < 48; i += 3) {
    const [[x, y], [a, b]] = [S[i], S[i + 1]];
    const g = atan2(b - y, a - x);
    const r = day(i / 49) * 0.86;
    net(m, [doi(x, y, g + PI / 2, r), doi(x, y, g, 2.6), doi(x, y, g - PI / 2, r)], () => 0.8, [[0, 0x8ca080, 235]], mo); // prettier-ignore
  }
  // đường nứt dọc sống lưng, hở rộng dần từ giữa ra
  if (nut > 0) {
    const n = floor(16 * nut);
    const C = S.slice(21 - n, 22 + n);
    net(
      m,
      C,
      (t) => 0.8 + 3.6 * nut * sin(PI * t),
      [
        [0.35, J.muc, 250],
        [0, J.sang, 245],
      ],
      mo,
    );
  }
  // hai vệt vảy trườn ra: chỉ thân và chót đuôi
  if (k >= 2 && k <= 6)
    for (const s of [-1, 1]) {
      const t0 = [0, 0, 0.1, 0.42, 0.74, 0.96, 1][k];
      const D = Array.from({ length: 30 }, (_, i) => {
        const t = max(0, t0 - (i / 29) * 0.8);
        return [nx - 6 + s * (2 + t * 48), ny + s * (sin(t * 13) * 6 + 24 * min(1, t * 1.6))];
      });
      thanRan(m, D, (t) => 4.6 * (1 - t) ** 0.5 + 0.5, NGOC, { vay: 5, mo: () => (k === 6 ? 0.6 : 1) }); // prettier-ignore
    }
  if (k >= 4)
    for (let i = 0; i < 18; i++) {
      const [x, y] = S[floor(bam(i, 1) * 49)];
      manh(m, x + (bam(i, 2) - 0.5) * 16, y - (k - 3) * 5 * bam(i, 3), 3.2, i + k * 0.6, [0xffffff, 0xd4e0c8, 0x74866c], 250 * mo); // prettier-ignore
    }
  if (k === 0) for (let i = 0; i < 5; i++) bui(m, nx - 34 + i * 17, ny + 8 + nhieu(i, 2) * 10, 8, 100, 0xc4d4b8); // prettier-ignore
  return m;
}

const XQ = "huyen_lan_xa_quan";
const XV = "bach_mieu_xa_vuong";
const [TQ, TV] = ["Huyền Lân Xà Quân", "Bách Miếu Xà Vương"];
export const CT_XA_MIEU = {
  "CT-102": the(XQ, "xa_siet", 150, 46, 6, [126, 23], loXo, `${TQ}: Quấn siết (charge)`, "thân vảy huyền cuộn lò xo năm vòng quanh đường lao, siết sát dần quanh trùm, vảy bong", { bam: true }), // prettier-ignore
  "CT-103": the(XQ, "xa_doc_vu", 180, 180, 7, [90, 90], damMuc, `${TQ}: Phun độc bủa vũng (pool)`, "đầm mực đen, mặt nước lợp vảy rắn trôi ra, bong bóng độc phồng rồi vỡ", { pha: { lap: [2, 5] }, u: DAM_MUC_139 }), // prettier-ignore
  "CT-104": the(XQ, "xa_kim_than", 112, 120, 8, [56, 82], baNenHuong, `${TQ}: Hương hỏa kim thân (buff)`, "ba nén hương lớn sau lưng trùm, khói trầm uốn lên, vành vảy huyền viền vàng xoay dưới chân", { bam: true, pha: { lap: [2, 5] } }), // prettier-ignore
  "CT-105": the(XV, "xa_siet", 170, 48, 6, [145, 24], bienThung, `${TV}: Quấn siết (charge)`, "hai thân rắn ngọc và ngà bện thừng kéo sau trùm, thít lại, nút thắt loé vàng", { bam: true }), // prettier-ignore
  "CT-106": the(XV, "xa_doc_vu", 188, 188, 7, [94, 94], damSoiMieu, `${TV}: Phun độc bủa vũng (pool)`, "đầm ngọc bích soi bóng ngôi miếu lộn ngược lay theo sóng, mười hai hoa đăng trôi quanh bờ", { pha: { lap: [2, 5] }, u: DAM_MIEU_139 }), // prettier-ignore
  "CT-107": the(XV, "xa_kim_than", 120, 116, 8, [60, 76], mieuVang, `${TV}: Hương hỏa kim thân (buff)`, "ngôi miếu vàng trong suốt dựng quanh trùm, mái cong hai tầng, vệt sáng chạy dọc ngói, chuông gió đong đưa", { bam: true, pha: { lap: [2, 5] } }), // prettier-ignore
  "CT-108": the(XV, "xa_loi_xac", 120, 84, 8, [60, 44], lotXac, `${TV}: Lột xác (summon)`, "tấm xác rắn trắng nứt dọc sống lưng, hai vệt vảy lục trườn ra hai bên, xác khô vụn đi"), // prettier-ignore
};
