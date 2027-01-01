// Hiệu ứng CHIÊU TRÙM lô 16 (#2894, mục 100.4): ba chiêu của Đại Thánh Viên (gỗ già, núi non, lá) và sáu chiêu của Thính Pháp Viên Vương (vàng kinh kệ, lông trắng, hạt bồ đề). Không vẽ thân trùm, không vẽ chữ.
import { Man, bam, cong, cung, doi, mang, net, nhieu } from "./but.mjs";
import { DAT, DO, bui, manh, the, xenLan, xenNon, xenTron } from "./ct-but.mjs";
import { SON_HA_139, TAM_VIEN_139 } from "./ct-chuan-139-lo2.mjs";
import { PHACH_CHUONG_139, YEU_HONG_139 } from "./ct-chuan-139-lo4.mjs";

const { PI, abs, atan2, cos, floor, hypot, max, min, sin } = Math;
const TAU = PI * 2;
const G = { sang: 0xe0b070, vua: 0xa06c38, toi: 0x603818, vien: 0x2c1808 };
const X = { trang: 0xf0ffd0, sang: 0xa8dc60, vua: 0x58a038, toi: 0x285c24, vien: 0x10301c };
const NUI = { tuyet: 0xf4fcf8, sang: 0x90b8a8, vua: 0x4c7c78, toi: 0x284c58, vien: 0x102830 };
const V = { trang: 0xfffce0, sang: 0xffdc70, vua: 0xe09c28, toi: 0x8c5010, vien: 0x402004 };
const B = { trang: 0xffffff, sang: 0xe4e0d8, vua: 0xb0a8a0, toi: 0x68605c, vien: 0x2c2624 };
const D = { sang: 0xffb0a0, vua: 0xf06060, toi: 0xa02038, vien: 0x480c20 };
const NAU = 0x4c2810;

/** Hình BẢN ĐỒ ĐIỂM tâm (x, y), phóng `z` lần, `lat` = lật ngang. */
function hinh(m, H, x, y, C, a, lat = false, z = 1) {
  const [w, h] = [H[0].length, H.length];
  const [x0, y0] = [floor(x - (w * z) / 2), floor(y - (h * z) / 2)];
  H.forEach((s, v) =>
    [...s].forEach((c, u) => {
      if (c !== ".")
        for (let i = 0; i < z * z; i++)
          m.phu(x0 + (lat ? w - 1 - u : u) * z + (i % z), y0 + v * z + floor(i / z), C[c], a);
    }),
  );
}

/** CT-109 Mãnh Phác (Đại Thánh Viên): HAI nắm đấm bằng rễ cây bện nện so le tới trước như vượn chạy bằng tay, sau lưng in từng dấu bốn đốt lún đất. */
function namDam(k) {
  const m = new Man(206, 88);
  const [nx, ny] = [160, 44];
  const mo = [0.8, 1, 1, 1, 1, 1, 0.65, 0.25][k];
  // dấu nắm đấm in lại: lùi dần về sau, so le hai bên
  for (let i = 0; i < 6; i++) {
    const x = nx - 28 - i * 24 - (k % 2) * 12;
    const s = (i + floor(k / 2)) % 2 ? 1 : -1;
    if (x < 14) continue;
    const y = ny + s * 21;
    const a = mo * (1 - i * 0.12);
    mang(m, [[x - 9, y - 9], [x + 5, y - 11], [x + 8, y], [x + 5, y + 11], [x - 9, y + 9]], (u) => (u < x ? DAT[1] : DAT[2]), null, 175 * a); // prettier-ignore
    for (let j = 0; j < 4; j++) m.to((u, v) => (hypot(u - x - 5, v - y - (j - 1.5) * 5.4) < 2.7 ? [G.vien, 230 * a] : null)); // prettier-ignore
    net(m, [doi(x, y, PI - 0.5 * s, 9), doi(x, y, PI - 0.9 * s, 19)], (t) => 1.5 * (1 - t) + 0.3, [[0, DAT[2], 220]], a); // prettier-ignore
  }
  for (const s of [-1, 1]) {
    const toi = (k % 2 ? s : -s) > 0; // tay đang nện
    const [x, y] = [nx + (toi ? 11 : -9), ny + s * 21];
    // cẳng tay rễ bện ba sợi
    for (const [j, c] of [[-1, G.toi], [1, G.toi], [0, G.vua]]) // prettier-ignore
      net(m, Array.from({ length: 14 }, (_, i) => [x - 12 - i * 3.2, y + j * 5 * cos(i * 0.55 + k) - s * i * 0.35]), (t) => 4.6 * (1 - t * 0.7), [[0.3, c, 250], [0, G.vien, 245]], mo); // prettier-ignore
    // mu bàn tay
    mang(m, [[x - 14, y - 9], [x - 2, y - 14], [x + 8, y - 13], [x + 10, y], [x + 8, y + 13], [x - 2, y + 14], [x - 14, y + 9]], (u, v) => (sin(u * 0.9 + sin(v * 0.35) * 3) > 0.55 ? G.toi : v < y - 3 ? G.sang : G.vua), G.vien, 255 * mo, 1.5); // prettier-ignore
    // bốn đốt ngón
    for (let j = 0; j < 4; j++) {
      const [u, v] = [x + 11, y + (j - 1.5) * 6.4];
      m.to((p, q) => {
        const d = hypot((p - u) / 1.1, q - v);
        return d < 4.4 ? [d > 3.2 ? G.vien : q < v - 0.5 ? G.sang : G.vua, 255 * mo] : null;
      });
    }
    net(m, [[x - 9, y - 6 * s], [x - 3, y - 11 * s]], (t) => 2.4 * sin(PI * (0.15 + t * 0.8)), [[0.3, X.sang, 255], [0, X.toi, 250]], mo); // prettier-ignore
    if (toi && k < 6)
      for (let i = 0; i < 7; i++) {
        const g = -1.3 + i * 0.43;
        manh(m, ...doi(x + 6, y, g, 15 + bam(i, k) * 7), 3, g, i % 2 ? DAT : [X.sang, X.vua, X.vien], 250 * mo); // prettier-ignore
      }
  }
  return xenLan(m, [nx, ny], 84);
}

/** CT-110 Sơn Hà chấn địa: tám NGỌN NÚI trồi lên thành vòng quanh trùm, dòng sông bạc uốn giữa các chân núi, rồi núi sụt xuống thành đá vụn. */
function sonHa(k) {
  const m = new Man(232, 232);
  const [nx, ny] = [116, 116];
  const mo = [1, 1, 1, 1, 0.8, 0.3][k];
  const cao = [9, 25, 40, 38, 22, 8][k];
  const xa = [38, 60, 88, 88, 88, 88][k];
  const R = [50, 78, 113, 113, 113, 113][k];
  m.to((x, y) => {
    const [r, g] = [hypot(x - nx, y - ny), atan2(y - ny, x - nx)];
    if (r < 30.5 || r > R) return null;
    if (r > R - 2) return [X.sang, 215 * mo];
    const s = 57 + 9 * sin(g * 8 + 0.6); // sông uốn tám khúc
    const d = abs(r - s);
    if (d < 5) return [d > 3.8 ? NUI.tuyet : sin(g * 40 - k * 1.6) > 0.5 ? NUI.tuyet : 0x58b0d0, (d > 3.8 ? 200 : 150) * mo]; // prettier-ignore
    return [nhieu(x * 0.12, y * 0.12, 4) > 0.5 ? X.toi : NUI.toi, 100 * mo];
  });
  const N = Array.from({ length: 8 }, (_, i) => doi(nx, ny, (i / 8) * TAU + 0.39, xa)).map(([x, y], i) => [x, y + 13, i]); // prettier-ignore
  N.sort((a, b) => a[1] - b[1]);
  for (const [x, y, i] of N) {
    const h = cao * (0.84 + bam(i, 7) * 0.2);
    const w = [11, 17, 27, 27, 27, 27][k];
    const a = k === 2 || k === 3 ? 255 : 90;
    mang(m, [[x - w, y, 1], [x - w * 0.5, y - h * 0.45], [x - w * 0.3, y - h * 0.6, 1], [x, y - h, 1], [x + w * 0.35, y - h * 0.5, 1], [x + w * 0.6, y - h * 0.4], [x + w, y, 1]], (u, v) => {
      const t = (y - v) / h;
      const e = u - x + sin(v * 0.9 + i) * 1.6;
      if (t > 0.66 + 0.08 * sin(u * 1.6)) return e < 1 ? NUI.tuyet : NUI.sang;
      return e < -3 ? NUI.sang : e < 5 ? NUI.vua : NUI.toi;
    }, NUI.vien, a * mo, 1.3); // prettier-ignore
    if (k >= 3)
      for (let j = 0; j < 4; j++) manh(m, x + (bam(i, j) - 0.5) * 34, y - 4 - bam(j, i) * 14 + (k - 3) * 3, 3, j + k, [NUI.sang, NUI.vua, NUI.vien], 250 * mo); // prettier-ignore
    if (k < 2) bui(m, x, y, 9, 120, 0xb0c0a0);
  }
  return xenTron(khoet(m, nx, ny, 30), [nx, ny], 114);
}
/** Khoét lỗ tròn giữa vòng (chỗ trùm đứng, không trúng đòn). */
function khoet(m, nx, ny, r) {
  for (let y = 0; y < m.h; y++)
    for (let x = 0; x < m.w; x++)
      if (hypot(x + 0.5 - nx, y + 0.5 - ny) < r) m.data[(y * m.w + x) * 4 + 3] = 0;
  return m;
}

/** CT-111 Yêu Hống: tiếng gầm hiện thành VÂN GỖ, các vòng năm méo tròn dồn ra xa dần, cuốn lá xanh bay theo. */
function vanGo(k) {
  const m = new Man(154, 262);
  const [nx, ny] = [3, 131];
  const mo = [1, 1, 1, 1, 0.7, 0.28][k];
  const R = [44, 84, 122, 146, 146, 146][k];
  const r0 = [8, 14, 22, 44, 76, 100][k];
  m.to((x, y) => {
    const r = hypot(x - nx, y - ny);
    return r > r0 && r < R ? [G.toi, 62 * mo] : null;
  });
  for (let i = 0; i < 9; i++) {
    const r = R - 5 - i * 12.5;
    if (r < r0) break;
    const C = Array.from({ length: 70 }, (_, j) => {
      const g = (-58 + (j / 69) * 116) * DO;
      // mắt gỗ: vân bị đẩy cong quanh hai mắt
      const e = [-0.45, 0.5].reduce((s, q) => s + 9 * Math.exp(-(((g - q) / 0.16) ** 2)) * sin(i * 1.7 + q * 4 + k), 0); // prettier-ignore
      return doi(nx, ny, g, min(R - 2, r + e * (r / 146) + sin(g * 9 + i) * 1.6));
    });
    net(m, C, (t) => (i % 3 ? 1.5 : 3.4) * sin(PI * (0.06 + t * 0.88)) ** 0.4, [[0.45, i % 3 ? G.vua : G.sang, 245], [0, i % 3 ? G.vua : G.toi, 235]], mo); // prettier-ignore
  }
  for (let i = 0; i < 22; i++) {
    const g = (-54 + ((i * 0.618) % 1) * 108) * DO;
    const r = r0 + 8 + ((bam(i, 2) * 110 + k * 17) % max(20, R - r0 - 14));
    const [x, y] = doi(nx, ny, g, r);
    const h = g + sin(k * 1.3 + i) * 0.9;
    mang(m, [[...doi(x, y, h, 6), 1], doi(x, y, h + PI / 2, 2.8), [...doi(x, y, h + PI, 5), 1], doi(x, y, h - PI / 2, 2.8)], (_u, v) => (v < y ? X.sang : X.vua), X.vien, 255 * mo); // prettier-ignore
  }
  return xenNon(m, [nx, ny], 148, PI / 3);
}

/** CT-112 Kim Cương Phục Ma (Viên Vương): CHÀY KIM CƯƠNG vàng nằm ngang xoay quanh trục lao tới, hai đầu ba chấu chụm, sau chày kéo năm vệt sáng xoắn. */
function chayKimCuong(k) {
  const m = new Man(220, 92);
  const [nx, ny] = [172, 46];
  const mo = [0.8, 1, 1, 1, 1, 1, 0.65, 0.25][k];
  const q = k * 0.8;
  // vệt xoắn sau chày
  for (let i = 0; i < 5; i++) {
    const D_ = Array.from({ length: 44 }, (_, j) => {
      const t = j / 43;
      return [nx - 40 - t * 126, ny + sin(t * 5 - q * 1.6 + i * 1.257) * (39 - t * 13)];
    });
    net(m, D_, (t) => 2.6 * (1 - t) + 0.3, [[0.5, V.trang, 230], [0, i % 2 ? V.vua : V.sang, 200]], mo * (i % 2 ? 0.8 : 1)); // prettier-ignore
  }
  // chấu: vị trí theo góc quay quanh trục, chấu ở sau vẽ trước
  const chau = [0, 1, 2, 3].map((i) => q + (i / 4) * TAU).sort((a, b) => cos(a) - cos(b));
  for (const s of [-1, 1])
    for (const g of chau) {
      const u = (x) => nx - 4 + s * x;
      const y = sin(g);
      const c = cos(g);
      net(m, cong([u(11), ny + y * 4], [u(17), ny + y * 34], [u(31), ny + y * 30], [u(42), ny + y * 2], 26), (t) => 4.2 * sin(PI * (0.2 + t * 0.72)) ** 0.7, [[0.45, c > 0 ? V.sang : V.toi, 255], [0.2, c > 0 ? V.vua : V.toi, 255], [0, V.vien, 250]], mo); // prettier-ignore
    }
  // chuôi giữa: bầu tròn, hai đài sen
  for (const s of [-1, 1])
    mang(m, [[nx - 4 + s * 4, ny - 7], [nx - 4 + s * 14, ny - 11, 1], [nx - 4 + s * 12, ny], [nx - 4 + s * 14, ny + 11, 1], [nx - 4 + s * 4, ny + 7]], (_x, y) => (y < ny - 3 ? V.sang : y < ny + 4 ? V.vua : V.toi), V.vien, 255 * mo, 1.3); // prettier-ignore
  m.to((x, y) => {
    const d = hypot(x - nx + 4, y - ny);
    if (d > 9) return null;
    return [d > 7.7 ? V.vien : hypot(x - nx + 6, y - ny + 3) < 2.4 ? 0xffffff : d < 5 ? V.sang : V.vua, 255 * mo]; // prettier-ignore
  });
  // áp khí trước mũi
  for (const r of [41, 37])
    net(m, cung(nx, ny, r, r, -0.95, 0.95), (t) => 1.7 * sin(PI * t) + 0.2, [[0, r > 40 ? V.trang : V.vua, 215]], mo * (k % 2 ? 0.75 : 1)); // prettier-ignore
  return xenLan(m, [nx, ny], 89);
}

/** CT-113 Kim Cương hộ thể: HAI CHUỖI HẠT bồ đề lớn, một quấn ngang một vắt đứng, quay ngược nhau quanh thân, hạt cái đỏ son có tua, hạt phía sau tối, phía trước sáng. */
function chuoiHat(k) {
  const m = new Man(120, 118);
  const [nx, ny] = [60, 60];
  const mo = [0.7, 1, 1, 1, 1, 1, 0.65, 0.25][k];
  const p = (k - 2) / 4;
  const no = [0.7, 0.92, 1, 1, 1, 1, 1.03, 1.08][k];
  const H = [];
  for (const s of [-1, 1])
    for (let i = 0; i < 22; i++) {
      const g = ((i + p * s) / 22) * TAU;
      const [u, v] = [cos(g) * 50 * no, sin(g) * 17 * no];
      const n = s > 0 ? 1.15 : -0.12; // một chuỗi vắt đứng, một chuỗi quấn ngang
      H.push([nx + u * cos(n) - v * sin(n), ny + u * sin(n) + v * cos(n), sin(g), i % 11 === 0]);
    }
  H.sort((a, b) => a[2] - b[2]);
  for (const [x, y, z, cai] of H) {
    const r = (cai ? 6 : 4.4) + z * 0.7;
    const [s, v, t] = cai ? [0xff9070, 0xd03028, 0x701018] : [V.sang, V.vua, V.toi];
    m.to((a, b) => {
      const d = hypot(a - x, b - y);
      if (d > r) return null;
      if (d > r - 1.2) return [V.vien, 250 * mo];
      const c = hypot(a - x + r * 0.35, b - y + r * 0.35);
      return [
        z < -0.15 ? (c < r * 0.7 ? v : t) : c < 1.2 ? 0xffffff : c < r * 0.7 ? s : v,
        255 * mo,
      ];
    });
    if (cai && z > -0.2) net(m, [[x, y + r], [x + sin(p * TAU) * 2, y + r + 9]], (q) => 1 + q * 1.6, [[0.3, 0xff9070, 250], [0, 0xa02020, 245]], mo); // prettier-ignore
  }
  return m;
}

const KHI = ["....kkk....", "...kkkkk...", "...kkkkkk..", "..kkkkkk...", ".kkkkkkkk..", "kkk.kkkkkk.", "kk.kkkk.kkk", "..kkkkk..kk", ".kkk.kkk...", "kkk...kkk.."]; // prettier-ignore
const NGUA = ["..........kk..", ".........kkkk.", "........kkkkkk", "k..kkkkkkkk.kk", "kkkkkkkkkkk...", "k.kkkkkkkk....", "..kkkkkkkk....", ".kk.k..kk.kk..", "kk..kk..k...k.", ".....k...k...."]; // prettier-ignore
/** CT-114 Tâm Viên Ý Mã: ĐÈN KÉO QUÂN khổng lồ quanh trùm: vành lồng đèn mười hai ô giấy vàng, bóng khỉ vành trong và bóng ngựa vành ngoài chạy ngược chiều nhau. */
function denKeoQuan(k) {
  const m = new Man(252, 252);
  const [nx, ny] = [126, 126];
  const mo = [0.9, 1, 1, 0.8, 0.28][k];
  const R = [66, 104, 123, 123, 123][k];
  m.to((x, y) => {
    const [r, g] = [hypot(x - nx, y - ny), atan2(y - ny, x - nx)];
    if (r < 35.5 || r > R) return null;
    if (r > R - 3 || r < 38.5) return [r > R - 1.3 || r < 36.8 ? V.vien : SON, 235 * mo];
    if (abs(r - 80) < 1.6) return [V.toi, 200 * mo];
    const u = (((g / TAU) * 12) % 1 + 1) % 1; // prettier-ignore
    const n = abs(u - 0.5) * 2;
    if ((1 - n) * r * 0.26 < 1.1) return [0x6c3c18, 225 * mo];
    // giấy hắt sáng: giữa ô sáng nhất
    return [n < 0.4 ? V.trang : n < 0.75 ? V.sang : V.vua, (n < 0.4 ? 118 : 108) * mo];
  });
  const t = k * 0.2;
  for (let i = 0; i < 6; i++) {
    const g = (i / 6) * TAU + t;
    const [x, y] = doi(nx, ny, g, k ? 59 : 51);
    hinh(m, KHI, x, y, { k: V.vien }, 235 * mo, sin(g) > 0, k ? 2 : 1);
  }
  if (k > 0)
    for (let i = 0; i < 8; i++) {
      const g = (i / 8) * TAU - t * 0.8;
      const [x, y] = doi(nx, ny, g, k === 1 ? 92 : 101);
      hinh(m, NGUA, x, y, { k: V.vien }, 235 * mo, sin(g) < 0, 2);
    }
  return xenTron(khoet(m, nx, ny, 35), [nx, ny], 124);
}
const SON = 0xc83828;

/** CT-115 Vượn chưởng: một BÀN TAY vượn khổng lồ bằng khí vàng đẩy ra, lớn dần tới hết nón, lòng bàn tay có vân xoáy, rồi năm đầu ngón bung thành đốm. */
function banTay(k) {
  const m = new Man(154, 262);
  const [nx, ny] = [3, 131];
  const mo = [1, 1, 1, 1, 0.7, 0.28][k];
  const z = [0.36, 0.66, 1, 1, 1, 1][k];
  const [cx, cy] = [nx + 60 * z, ny]; // tâm lòng bàn tay
  // áp khí nền
  m.to((x, y) => {
    const r = hypot(x - nx, y - ny);
    return r > 20 && r < 147 * z ? [V.vua, 50 * mo] : r >= 147 * z && r < 147 * z + 1.6 ? [V.sang, 200 * mo] : null; // prettier-ignore
  });
  // ngón: góc xoè, dài, bề rộng gốc; ngón cái ở dưới
  const NGON = [[-0.74, 74, 10.5], [-0.27, 80, 11.5], [0.17, 80, 11.5], [0.62, 70, 10.5], [1.35, 62, 12.5]]; // prettier-ignore
  const vien = (a, mau) => {
    for (const [g, dai, r] of NGON) {
      const D_ = [doi(cx, cy, g, 22 * z), doi(cx, cy, g * 0.97, dai * 0.62 * z), doi(cx, cy, g * 0.9, dai * z)]; // prettier-ignore
      net(m, D_, (t) => (r - (t > 0.45 && t < 0.55 ? 1 : 0)) * z * (1 - t * 0.22) + a, [[0, mau, 255]]); // prettier-ignore
    }
    m.to((x, y) => (hypot((x - cx) / 1.05, y - cy) < 34 * z + a ? [mau, 255] : null));
  };
  const n = new Man(m.w, m.h);
  const goc = m;
  // viền: vẽ khối đậm rồi khoét ruột để ruột trong suốt
  const ve = (a, mau) => {
    const cu = goc.data;
    goc.data = n.data;
    vien(a, mau);
    goc.data = cu;
  };
  ve(2.6, V.vien); // viền nâu dày để bàn tay còn rõ trên nền sáng (cát, tuyết)
  ve(0, V.sang);
  m.to((x, y) => {
    const i = (floor(y) * m.w + floor(x)) * 4;
    const a = n.data[i + 3];
    if (!a) return null;
    if (n.data[i] < 0xa0) return [V.vien, a * mo];
    const d = hypot(x - cx, y - cy) / z;
    // vân xoáy lòng bàn tay
    const g = atan2(y - cy, x - cx);
    const s = (((d / 9 - g / TAU - k * 0.22) % 1) + 1) % 1;
    if (d < 27 && s < 0.22) return [V.trang, 240 * mo];
    return [x < cx - 14 * z ? V.vua : V.sang, 112 * mo];
  });
  // đốt ngón
  for (const [g, dai, r] of NGON)
    for (const t of [0.55, 0.78]) {
      const [x, y] = doi(cx, cy, g * 0.95, dai * t * z);
      net(m, [doi(x, y, g + PI / 2, r * 0.7 * z), doi(x, y, g - PI / 2, r * 0.7 * z)], () => 0.9, [[0, V.toi, 230]], mo); // prettier-ignore
    }
  if (k >= 3)
    for (const [g, dai] of NGON)
      for (let j = 0; j < 6; j++) m.sao(...doi(...doi(cx, cy, g * 0.9, dai), g + (j - 2.5) * 0.5, 9 + (k - 3) * 5), 2, V.sang, 0xffffff, 250 * mo); // prettier-ignore
  return xenNon(m, [nx, ny], 148.5, PI / 3);
}

/** CT-116 Yêu Huyết Tái Sinh: quả ĐÀO TIÊN lớn treo trước ngực, gân máu trong vỏ đập theo nhịp, hai lá xanh, hạt sáng từ ngoài thấm vào; cuối cùng chín nứt. */
function daoTien(k) {
  const m = new Man(116, 118);
  const [nx, ny] = [58, 64];
  const mo = [0.7, 1, 1, 1, 1, 1, 0.7, 0.26][k];
  const p = ((k - 2) / 4) * TAU;
  const z = [0.55, 0.85, 1.05, 1, 0.95, 1, 1.08, 1.12][k];
  const q = (u, v) => [nx + u * z, ny + v * z];
  // hạt tinh huyết bay vào
  if (k >= 1 && k <= 5)
    for (let i = 0; i < 10; i++) {
      const t = ((((k - 2) / 4 + (i % 2) * 0.5) % 1) + 1) % 1;
      const g = (i / 10) * TAU + 0.3;
      const r = 52 - t * 14;
      net(m, [doi(nx, ny, g, r + 5), doi(nx, ny, g, r)], (u) => 0.4 + u * 1.7, [[0.4, D.sang, 250], [0, D.toi, 240]], mo); // prettier-ignore
    }
  // cuống và hai lá
  net(m, [q(0, -26), q(2, -36)], () => 1.8, [[0, NAU, 255]], mo);
  for (const s of [-1, 1]) {
    mang(m, [[...q(0, -28), 1], q(s * 12, -40), [...q(s * 29, -33), 1], q(s * 15, -27)], (_x, y) => (y < q(0, -33)[1] ? X.sang : X.vua), X.vien, 255 * mo, 1.3); // prettier-ignore
    net(m, [q(s * 3, -29), q(s * 24, -33)], () => 0.7, [[0, X.toi, 255]], mo);
  }
  // thân đào: hai múi, chóp nhọn hơi lệch
  mang(m, [[...q(0, -25), 1], q(17, -31), q(33, -14), q(29, 11), q(13, 25), [...q(3, 33), 1], q(-13, 25), q(-30, 11), q(-33, -14), q(-17, -31)], (x, y) => {
    const [u, v] = [(x - nx) / z, (y - ny) / z];
    const d = hypot(u + 12, v + 13);
    if (d < 5) return 0xffffff;
    return v > 14 - abs(u) * 0.3 ? D.vua : d < 22 ? 0xffe4d0 : d < 34 ? D.sang : D.vua;
  }, D.vien, 255 * mo, 1.7); // prettier-ignore
  net(m, cong(q(0, -25), q(10, -4), q(3, 31), undefined, 20), (t) => 1.7 * sin(PI * (0.1 + t * 0.8)), [[0, D.toi, 245]], mo); // prettier-ignore
  // gân máu đập
  const dap = k >= 2 ? 0.8 + 0.7 * max(0, cos(p)) : 0.6;
  for (const [a, b, c] of [[[-28, 6], [-18, 8], [-8, 18]], [[-18, 8], [-20, -4], [-14, -10]], [[28, 4], [18, 10], [10, 19]], [[19, 9], [20, -6], [13, -15]]]) // prettier-ignore
    net(m, cong(q(...a), q(...b), q(...c), undefined, 14), (t) => dap * (1.6 - t), [[0, D.toi, 250]], mo); // prettier-ignore
  if (k >= 6) {
    net(m, [q(-6, -22), q(3, -10), q(-4, 2), q(5, 14), q(1, 28)], (t) => (k - 4) * 1.6 * sin(PI * t) + 0.5, [[0.4, 0xffffff, 255], [0, V.sang, 250]], mo); // prettier-ignore
    for (let i = 0; i < 14; i++) m.sao(...doi(nx, ny, i * 0.449, 36 + (k - 6) * 10 + bam(i, 3) * 6), i % 3 ? 1 : 2, D.vua, 0xffffff, 250 * mo); // prettier-ignore
  }
  return m;
}

/** Bạch viên ngồi chắp tay nghe kinh. */
const VIEN = [
  ".....kkkkkk.....",
  "....kwwwwwwk....",
  "...kwwwwwwwwk...",
  "..kkwnnnnnnwkk..",
  ".kwkwnknnknwkwk.",
  ".kkkwnnnnnnwkkk.",
  "...kwwnkknwwk...",
  "....kwwwwwwk....",
  "...kwwwwwwwwk...",
  "..kwwwvnnvwwwk..",
  ".kwwwwvnnvwwwwk.",
  ".kwwwwwnnwwwwwk.",
  "kwwvkwwnnwwkvwwk",
  "kwwvkwwwwwwkvwwk",
  "kwwwvkwwwwkvwwwk",
  ".kwwwwkwwkwwwwk.",
  "kwwvwwwkkwwwvwwk",
  "kvwwwwvkkvwwwwvk",
  ".kkkkkkkkkkkkkk.",
];
/** CT-117 Gọi con: CUỘN KINH mở sang hai bên giữa không trung, hàng chấm vàng chạy sáng dần, từ tranh hiện ra một bạch viên ngồi chắp tay. */
function cuonKinh(k) {
  const m = new Man(118, 84);
  const [nx, ny] = [59, 46];
  const mo = [0.8, 1, 1, 1, 1, 1, 0.65, 0.26][k];
  const w = [5, 24, 44, 48, 48, 48, 48, 48][k];
  const vong = (x) => 3 * sin((x - nx) * 0.05 + k * 0.7); // giấy lượn
  m.to((x, y) => {
    const e = abs(x - nx);
    const v = y - ny - vong(x);
    if (e > w || abs(v) > 22) return null;
    if (abs(v) > 19) return [abs(v) > 21 ? V.vien : V.vua, 235 * mo];
    // hàng chấm (vạch trang trí, không phải chữ) sáng dần từ giữa ra
    const cot = floor((e + 2) / 6);
    if (e > 13 && (e + 2) % 6 < 2 && floor(v + 40) % 4 < 2 && abs(v) < 16) return [cot <= k * 2 ? V.vua : B.vua, 240 * mo]; // prettier-ignore
    return [abs(v) > 15 ? 0xf0dcac : 0xfff4d4, 118 * mo];
  });
  for (const s of [-1, 1]) {
    const x = nx + s * w;
    const y = ny + vong(x);
    net(m, [[x, y - 26], [x, y + 26]], () => 3.6, [[0.5, 0xc87850, 255], [0, 0x702818, 255]], mo); // prettier-ignore
    for (const t of [-1, 1]) net(m, [[x, y + t * 25], [x, y + t * 29]], () => 2.4, [[0, V.vua, 255]], mo); // prettier-ignore
  }
  const hien = [0, 0, 0, 0.4, 0.75, 1, 1, 1][k];
  if (hien) {
    m.to((x, y) => {
      const d = hypot(x - nx, y - ny + 2);
      return d < 15 && d > 12.6 ? [V.sang, 235 * mo * hien] : d < 12.6 ? [V.trang, 200 * mo * hien] : null; // prettier-ignore
    });
    hinh(m, VIEN, nx, ny + 2, { w: B.trang, v: B.vua, n: 0xe8b090, k: B.vien }, 255 * mo * hien);
  }
  if (k >= 5) for (let i = 0; i < 12; i++) m.sao(...doi(nx, ny, i * 0.524, 24 + (k - 5) * 5 + bam(i, 2) * 9), i % 3 ? 1 : 2, V.vua, 0xffffff, 250 * mo); // prettier-ignore
  return m;
}

const TH = "vien_lao_to";
const VV = "thinh_phap_vien_vuong";
const [T1, T2] = ["Đại Thánh Viên", "Thính Pháp Viên Vương"];
export const CT_VIEN = {
  "CT-109": the(TH, "manh_phac", 206, 88, 8, [160, 44], namDam, `${T1}: Mãnh Phác (charge)`, "hai nắm đấm rễ cây bện nện so le tới trước, sau lưng in dấu bốn đốt lún đất", { bam: true }), // prettier-ignore
  "CT-110": the(TH, "son_ha", 232, 232, 6, [116, 116], sonHa, `${T1}: Sơn Hà chấn địa (ring)`, "tám ngọn núi trồi thành vòng, sông bạc uốn giữa chân núi, rồi núi sụt thành đá (vẽ nửa cỡ)", { ti_le: 2, u: SON_HA_139 }), // prettier-ignore
  "CT-111": the(TH, "yeu_hong", 154, 262, 6, [3, 131], vanGo, `${T1}: Yêu Hống (cone)`, "tiếng gầm thành các vòng vân gỗ méo quanh mắt gỗ dồn ra xa, cuốn lá xanh", { u: YEU_HONG_139 }), // prettier-ignore
  "CT-112": the(VV, "phuc_ma", 220, 92, 8, [172, 46], chayKimCuong, `${T2}: Kim Cương Phục Ma (charge)`, "chày kim cương vàng nằm ngang xoay quanh trục lao tới, năm vệt sáng xoắn phía sau", { bam: true }), // prettier-ignore
  "CT-113": the(VV, "kim_than", 120, 118, 8, [60, 60], chuoiHat, `${T2}: Kim Cương hộ thể (buff)`, "hai chuỗi hạt bồ đề lớn, một quấn ngang một vắt đứng, quay ngược nhau quanh thân, hạt cái son có tua", { bam: true, pha: { lap: [2, 5] } }), // prettier-ignore
  "CT-114": the(VV, "tam_vien", 252, 252, 5, [126, 126], denKeoQuan, `${T2}: Tâm Viên Ý Mã (ring)`, "đèn kéo quân mười hai ô giấy vàng, bóng khỉ và bóng ngựa chạy ngược chiều (vẽ nửa cỡ)", { ti_le: 2, u: TAM_VIEN_139 }), // prettier-ignore
  "CT-115": the(VV, "phach_chuong", 154, 262, 6, [3, 131], banTay, `${T2}: Vượn chưởng (cone)`, "bàn tay vượn khổng lồ bằng khí vàng đẩy ra lớn dần, lòng tay vân xoáy, đầu ngón bung đốm", { u: PHACH_CHUONG_139 }), // prettier-ignore
  "CT-116": the(VV, "tai_sinh", 116, 118, 8, [58, 64], daoTien, `${T2}: Yêu Huyết Tái Sinh (heal)`, "quả đào tiên lớn, gân máu trong vỏ đập theo nhịp, tinh huyết thấm vào, cuối cùng chín nứt", { pha: { lap: [2, 5] } }), // prettier-ignore
  "CT-117": the(VV, "goi_con", 118, 84, 8, [59, 46], cuonKinh, `${T2}: Gọi con (summon)`, "cuộn kinh mở sang hai bên, hàng chấm vàng sáng dần, bạch viên ngồi chắp tay hiện ra từ tranh"), // prettier-ignore
};
