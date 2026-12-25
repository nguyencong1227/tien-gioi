// Hiệu ứng CHIÊU TRÙM lô 12 (#2894, mục 100.4): năm chiêu của Tàn Bằng Lão Tổ (lông vũ băng, gió xanh, yêu huyết). Không vẽ thân trùm.
import { Man, bam, cong, cung, doi, mang, net, nhieu } from "./but.mjs";
import { bui, manh, the, xenLan, xenTron } from "./ct-but.mjs";

const { PI, abs, cos, hypot, max, min, sin } = Math;
const TAU = PI * 2;
const B = {
  trang: 0xffffff,
  sang: 0xd0f0ff,
  vua: 0x88c4ec,
  than: 0x4884c0,
  toi: 0x24487c,
  vien: 0x0c1c38,
};
const G = { sang: 0xb8f4e0, vua: 0x60c8b0, toi: 0x207868 };
const H = { sang: 0xff8c80, vua: 0xd02838, toi: 0x680c20 };

/** Lông vũ băng: gốc cuống (x, y), hướng ngọn `g`, dài `L`, nửa rộng `r`; hai phiến sáng / tối, vài khe tách sợi. */
function long(m, x, y, g, L, r, a, C = B) {
  const [c, s] = [cos(g), sin(g)];
  const R = L + 3;
  for (let j = Math.floor(y - R); j <= y + R; j++)
    for (let i = Math.floor(x - R); i <= x + R; i++) {
      const [dx, dy] = [i + 0.5 - x, j + 0.5 - y];
      const u = (dx * c + dy * s) / L; // 0 cuống .. 1 ngọn
      const n = -dx * s + dy * c;
      if (u < 0 || u > 1) continue;
      const than = u < 0.16 ? 0.7 : r * sin(PI * min(1, (u - 0.16) / 0.84) ** 0.72) ** 0.75 + 0.5;
      const e = abs(n);
      if (e > than) continue;
      // khe tách sợi xiên về ngọn
      const khe = (u * L - e * 0.9 + 60) % (L * 0.23);
      if (r > 3 && u > 0.3 && e > than * 0.45 && khe < 1.1) continue;
      const k =
        e < 0.7 && r > 3
          ? C.vien
          : e > than - 1 && r > 2
            ? C.than
            : n < 0
              ? C.trang
              : u > 0.8
                ? C.than
                : C.sang;
      m.phu(i, j, u < 0.16 ? C.than : k, a);
    }
}

/** CT-80 Phủ Điểu: ba móng vuốt băng bổ tới trước, hai cánh lông vũ xếp chéo quét sau lưng như chim bằng bổ nhào. */
function phuDieu(k) {
  const m = new Man(216, 102);
  const [nx, ny] = [160, 51];
  const mo = [0.85, 1, 1, 1, 1, 1, 0.6, 0.25][k];
  const p = ((k - 2) / 4) * TAU;
  const xoe = [0.5, 0.8, 1, 1, 1, 1, 1.05, 1.1][k];
  // vệt gió dọc đường bổ nhào, trôi về sau
  for (let i = 0; i < 7; i++) {
    const y = ny + (i - 3) * 13.5;
    const t = (i * 0.37 + (((k - 2) / 4) % 1) + 1) % 1;
    const x = nx - 20 - t * 100;
    net(m, [[x, y], [x - 34, y + (y - ny) * 0.05]], (q) => 1.7 * sin(PI * q) + 0.2, [[0.5, B.trang, 225], [0, G.sang, 180]], mo * sin(PI * min(1, t + 0.12))); // prettier-ignore
  }
  // hai cánh: mỗi bên bảy lông dài xếp lớp, phập phồng nhẹ
  for (const s of [-1, 1])
    for (let i = 6; i >= 0; i--) {
      const goc = [nx + 8 - i * 9, ny + s * (9 + i * 1.5)];
      const g = PI - s * ((0.62 - i * 0.055) * xoe + 0.05 * sin(p + i * 0.6));
      const L = (76 - i * 4) * (0.6 + 0.4 * xoe);
      if (k <= 6 || i % 2) long(m, ...goc, g, L, 5.4, 255 * mo);
    }
  // ba móng vuốt: ngón đốt vảy rồi móng cong nhọn quặp vào giữa
  if (k <= 5)
    for (const s of [-1, 1, 0]) {
      const L = s
        ? cong([nx - 6, ny + s * 6], [nx + 24, ny + s * 40], [nx + 37, ny + s * 7], undefined, 40)
        : cong([nx - 6, ny], [nx + 20, ny - 9], [nx + 46, ny + 2], undefined, 40);
      const day = (t) => (t < 0.45 ? 6.2 - abs(((t * 9) % 1) - 0.5) * 2.4 : 6.6 * (1 - (t - 0.45) / 0.55) ** 0.75 + 0.5); // prettier-ignore
      net(m, L, (t) => day(t) + 1.2, [[0, B.vien, 255]], mo);
      net(m, L.slice(0, 20), (t) => day(t * 0.47), [[0.45, G.vua, 255], [0, G.toi, 255]], mo); // prettier-ignore
      net(m, L.slice(18), (t) => day(0.45 + t * 0.55), [[0.45, B.trang, 255], [0, B.vua, 255]], mo); // prettier-ignore
    }
  else
    for (let i = 0; i < 14; i++)
      manh(m, ...doi(nx + 10, ny, i * 0.449, 8 + bam(i, 2) * 18 + (k - 6) * 8), i % 3 ? 3 : 4.6, i, [B.trang, B.vua, B.vien], 255 * mo); // prettier-ignore
  return xenLan(m, [nx, ny], 100);
}

/** CT-81 Băng Tuyết Vũ (MỘT vòng): một chiếc lông vũ băng lớn xoay rơi, cắm thẳng xuống tâm, băng nở thành tám cánh dưới chân lông. */
function vuRoi(k) {
  const m = new Man(114, 114);
  const n = 57;
  const mo = [0.85, 1, 1, 1, 1, 0.85, 0.55, 0.24][k];
  const R = [22, 32, 42, 54, 54, 54, 54, 54][k];
  m.to((x, y) => {
    const d = hypot(x - n, y - n) / R;
    if (d > 1) return null;
    if (d > 0.965) return [B.trang, 215 * mo];
    return [nhieu(x * 0.13, y * 0.13, 5) > 0.55 ? B.vua : B.than, (k >= 3 ? 104 : 70) * mo];
  });
  // tám cánh băng nở
  if (k >= 3) {
    const L = [0, 0, 0, 26, 44, 48, 50, 50][k];
    for (let i = 0; i < 8; i++) {
      const g = (i / 8) * TAU + 0.2;
      const l = i % 2 ? L * 0.72 : L;
      const q = (u, v) => doi(...doi(n, n + 3, g, u), g + PI / 2, v);
      mang(m, [[...q(5, 0), 1], q(l * 0.5, -5), [...q(l, 0), 1], q(l * 0.5, 5)], (x, y) => (-(x - n) * sin(g) + (y - n - 3) * cos(g) < 0 ? B.trang : B.vua), B.than, 245 * mo, 1); // prettier-ignore
      if (k >= 4) for (const s of [-1, 1]) net(m, [q(l * 0.6, 0), q(l * 0.8, s * 7)], (t) => 1.4 - t, [[0, B.trang, 240]], mo); // prettier-ignore
    }
  }
  // lông: xoay chao rồi dựng thẳng, cuống cắm đất
  if (k <= 5) {
    const [x, y, g] = [
      [n - 12, 34, -0.5],
      [n + 9, 40, -2.5],
      [n - 2, 48, -1.25],
      [n, n + 5, -PI / 2],
      [n, n + 5, -PI / 2 + 0.06],
      [n, n + 5, -PI / 2 - 0.05],
    ][k];
    const L = [34, 38, 42, 50, 50, 50][k];
    long(m, x, y, g, L, 8.5, 255 * mo);
  }
  // tuyết bay
  for (let i = 0; i < 12; i++) {
    const q = (bam(i, 1) + k * 0.14) % 1;
    m.sao(...doi(n, n, i * 0.524 + q, 14 + q * 36), i % 3 ? 1 : 2, B.sang, B.trang, 240 * mo);
  }
  return xenTron(m, [n, n], 54.5);
}

/** CT-82 Băng Phong Nhận: ba luân đao gió băng xoay tít lăn nối nhau dọc đường, cày hai rãnh băng vụn ở mép. */
function luanDao(k) {
  const m = new Man(252, 56);
  const [nx, ny] = [4, 28];
  const mo = [1, 1, 1, 1, 1, 0.92, 0.55, 0.22][k];
  const X = [22, 66, 110, 154, 198, 222, 222, 222][k];
  const toi = k >= 5 ? 240 : X + 8;
  m.to((x, y) => {
    const dy = abs(y - ny);
    if (x < nx || x > nx + toi || dy > 23 + 1.5 * sin(x * 0.2)) return null;
    return [nhieu(x * 0.06 - k * 0.5, y * 0.25, 4) > 0.56 ? G.sang : B.than, 78 * mo];
  });
  // răng băng mọc hai mép
  for (let i = 0; i < 26; i++) {
    const x = nx + 6 + i * 9.2;
    if (x > nx + toi - 4) continue;
    for (const s of [-1, 1]) {
      const h = 5 + bam(i, s + 2) * 6;
      mang(m, [[x - 3, ny + s * 24, 1], [x + 3 + s, ny + s * (24 - h), 1], [x + 5, ny + s * 24, 1]], s < 0 ? B.vua : B.sang, B.than, 245 * mo, 0.8); // prettier-ignore
    }
  }
  for (let j = 0; j < 3; j++) {
    const x = nx + X - j * 62;
    if (x < nx + 8 || x > nx + 226) continue;
    const r = 18;
    const g0 = k * 1.05 + j;
    // vệt gió tròn kéo đuôi
    net(m, [[x - 6, ny - r], [x - 34, ny - r + 4]], (t) => 1.6 * (1 - t) + 0.3, [[0, G.sang, 205]], mo); // prettier-ignore
    net(m, [[x - 6, ny + r], [x - 34, ny + r - 4]], (t) => 1.6 * (1 - t) + 0.3, [[0, G.sang, 205]], mo); // prettier-ignore
    for (let i = 0; i < 4; i++) {
      // lưỡi liềm cong quanh tâm
      const L = Array.from({ length: 25 }, (_, q) =>
        doi(x, ny, g0 + (i / 4) * TAU + q * 0.055, 4 + q * 0.56),
      );
      net(m, L, (t) => 3.1 * sin(PI * min(1, t * 0.9 + 0.1)) + 0.4, [[0, B.vien, 250]], mo);
      net(m, L, (t) => 2 * sin(PI * min(1, t * 0.9 + 0.1)) + 0.2, [[0.5, B.trang, 255], [0, B.vua, 255]], mo); // prettier-ignore
    }
    m.to((u, v) => {
      const d = hypot(u - x, v - ny);
      return d < 3.4 ? [d < 1.8 ? G.vua : B.vien, 255 * mo] : null;
    });
  }
  if (k >= 5)
    for (let i = 0; i < 18; i++) m.sao(nx + 6 + i * 13, ny + (bam(i, k) - 0.5) * 34, 1, B.sang, B.trang, 250 * mo); // prettier-ignore
  for (let y = 0; y < 56; y++)
    for (let x = 0; x < 252; x++)
      if (abs(y + 0.5 - ny) > 24.8 || x > nx + 243) m.data[(y * 252 + x) * 4 + 3] = 0;
  return m;
}

/** CT-83 Hàn Vũ Tiễn: MỘT mũi tên lông vũ khổng lồ bay hết đường, đuôi kéo sợi băng xoắn, sau lưng lông vũ nhỏ cắm so le hai bên. */
function vuTien(k) {
  const m = new Man(284, 38);
  const [nx, ny] = [4, 19];
  const mo = [1, 1, 1, 1, 0.95, 0.55, 0.22][k];
  const X = [58, 130, 202, 272, 272, 272, 272][k];
  // đường lạnh hẹp
  m.to((x, y) => {
    const dy = abs(y - ny);
    if (x < nx || x > X - 8 || dy > 3.6 + 2 * nhieu(x * 0.1, y > ny ? 1 : 5, k)) return null;
    return dy < 1 ? [B.trang, 225 * mo] : [B.vua, 118 * mo];
  });
  for (const s of [0, PI]) {
    const L = [];
    for (let x = nx; x < X - 40; x += 2) L.push([x, ny + sin(x * 0.11 - k * 1.2 + s) * 7]);
    net(m, L, (t) => 0.4 + 0.9 * t, [[0, G.sang, 215]], mo);
  }
  // lông nhỏ cắm hai bên sau khi tên qua
  for (let i = 0; i < 13; i++) {
    const x = nx + 14 + i * 19.5;
    if (x > X - 58) continue;
    const s = i % 2 ? 1 : -1;
    long(m, x, ny + s * 15.5, -s * 0.5 * PI + s * 0.75 + (s > 0 ? 0 : 0), 13, 2.2, 250 * mo);
    net(m, [[x - 4, ny + s * 16], [x + 4, ny + s * 16]], () => 0.8, [[0, B.trang, 230]], mo); // prettier-ignore
  }
  if (k <= 3) {
    // thân tên là chính chiếc lông; mũi băng ba cạnh
    long(m, X - 58, ny, 0, 50, 8, 255);
    mang(m, [[X + 4, ny, 1], [X - 12, ny - 8, 1], [X - 8, ny, 1], [X - 12, ny + 8, 1]], (_x, y) => (y < ny ? B.trang : B.vua), B.vien, 255, 1.1); // prettier-ignore
  } else
    for (let i = 0; i < 12; i++) {
      const [x, y] = doi(262, ny, i * 0.524, 4 + (k - 4) * 4 + bam(i, 3) * 7);
      manh(m, x, y, 3.2, i, [B.trang, B.vua, B.vien], 255 * mo);
    }
  for (let y = 0; y < 38; y++)
    for (let x = 0; x < 284; x++)
      if (abs(y + 0.5 - ny) > 17.4 || x > nx + 273) m.data[(y * 284 + x) * 4 + 3] = 0;
  return m;
}

/** CT-84 Yêu Huyết Tái Sinh: quả trứng trắng ngà đặc trùm lấy thân, hai cánh lông băng nhỏ phía sau, mạch yêu huyết bò trên vỏ và đập, rồi vỏ nứt bật chỏm. */
function trungVu(k) {
  const m = new Man(116, 120);
  const [nx, ny] = [58, 62];
  const mo = [0.75, 1, 1, 1, 1, 1, 0.8, 0.3][k];
  const p = ((k - 2) / 4) * TAU;
  const mach = 0.55 + 0.45 * cos(p);
  const no = k >= 6 ? (k - 5) * 7 : 0; // chỏm vỏ bật lên bao nhiêu
  // ổ máu dưới chân
  net(m, cung(nx, ny + 45, 30 + mach * 3, 7, 0, TAU), () => 1.5, [[0.4, H.sang, 235], [0, H.vua, 210]], mo); // prettier-ignore
  // hai cánh nhỏ nằm SAU trứng, vỗ khẽ theo nhịp đập
  for (const s of [-1, 1])
    for (let i = 0; i < 4; i++) {
      const g = -PI / 2 + s * (1.5 - i * 0.3 + 0.06 * cos(p) + no * 0.012);
      long(m, nx + s * 20, ny + 6 - i * 6, g, 33 - i * 1.5, 4.2, 255 * mo);
    }
  // thân trứng đặc: đáy bầu, đỉnh thon
  const cx = nx;
  const [cy, hy] = [ny + 7, 38 + (k < 6 ? mach : 0)];
  const hx = (v) => 27 * max(0, 1 - v * v) ** 0.5 * (1 + 0.17 * v);
  // mép nứt răng cưa: nối thẳng các đỉnh cách nhau 6,6 px
  const RANG = [0, 5, -5, 4, -7, 5, -4, 6, -5, 3, 0, 0];
  const nut = (x) => {
    const t = min(9.99, max(0, (x - nx + 33) / 6.6));
    const i = Math.floor(t);
    return cy - 9 + RANG[i] + (RANG[i + 1] - RANG[i]) * (t - i);
  };
  const vo = (x, y) => {
    const v = (y - cy) / hy;
    if (abs(v) >= 1) return null;
    const w = hx(v);
    const u = (x - cx) / w;
    if (abs(u) >= 1) return null;
    const e = min(w - abs(x - cx), (1 - abs(v)) * hy);
    if (e < 1.3) return 0x5c3c34;
    if (hypot((u + 0.42) / 0.2, (v + 0.5) / 0.17) < 1) return 0xffffff; // điểm sáng
    // chấm vân
    for (let i = 0; i < 11; i++) {
      const [a, b] = [bam(i, 4) * 1.5 - 0.75, bam(i, 9) * 1.5 - 0.7];
      if (hypot(x - cx - a * 28, y - cy - b * 34) < 1.2 + bam(i, 2) * 1.1) return 0xc09c78;
    }
    const d = u * 0.62 + v * 0.5; // sáng từ trên trái
    return d > 0.62 ? 0xc8a88c : d > 0.2 ? 0xe8d0b0 : 0xfcf0d8;
  };
  if (k < 6)
    m.to((x, y) => { const c = vo(x, y); return c === null ? null : [c, 236 * mo]; }); // prettier-ignore
  else {
    // vỏ nứt đôi: nửa dưới nằm lại, chỏm bật lên, ánh máu lọt qua khe
    m.to((x, y) => {
      if (abs(x - nx) < 26 && y < nut(x) + 3 && y > nut(x) - no) return [y > nut(x) - no * 0.5 ? H.sang : 0xffe8d8, 215 * mo]; // prettier-ignore
      return null;
    });
    m.to((x, y) => {
      const c = vo(x, y);
      return c === null || y < nut(x) ? null : [y < nut(x) + 1.4 ? 0x5c3c34 : c, 240 * mo];
    });
    m.to((x, y) => {
      const c = vo(x, y + no);
      return c === null || y + no >= nut(x) ? null : [y + no > nut(x) - 1.4 ? 0x5c3c34 : c, 240 * mo]; // prettier-ignore
    });
  }
  // mạch yêu huyết BÒ TRÊN vỏ: bốn gốc từ đáy, uốn theo mặt cong, mỗi gốc rẽ một nhánh; đốm máu chạy
  if (k >= 1)
    for (let i = 0; i < 4; i++) {
      const u0 = [-0.72, -0.25, 0.3, 0.76][i];
      const cao = [0.95, 1.3, 1.1, 0.8][i];
      const M = (t, lech = 0) => {
        const v = 0.93 - t * cao;
        return [cx + hx(v) * 0.9 * (u0 * (0.75 + 0.25 * t) + 0.09 * sin(t * 10 + i * 2) + lech), cy + v * hy]; // prettier-ignore
      };
      const L = Array.from({ length: 31 }, (_, q) => M(q / 30));
      const R = Array.from({ length: 11 }, (_, q) => M(0.42 + q * 0.03, (q / 10) * (i % 2 ? 0.26 : -0.24) * (i > 1 ? -1 : 1))); // prettier-ignore
      if (k >= 6) L.splice(14 + i); // phần trên khe đã đứt
      const but = [[0.45, H.vua, 250], [0, H.toi, 225]]; // prettier-ignore
      net(m, L, (t) => (1.7 + mach * 0.9) * (1 - t * 0.6), but, mo);
      if (k < 6) net(m, R, (t) => (1.2 + mach * 0.6) * (1 - t * 0.5), but, mo);
      const q = L[Math.floor((((((k - 2) / 4 + i * 0.23) % 1) + 1) % 1) * L.length)];
      m.sao(...q, 2, H.sang, 0xffe8d8, 250 * mo);
    }
  if (k >= 6)
    for (let i = 0; i < 10; i++) manh(m, ...doi(nx, ny - 8, i * 0.63 + 0.2, 34 + (k - 6) * 8), 3.6, i * 1.7, [0xfcf0d8, 0xc8a88c, 0x5c3c34], 250 * mo); // prettier-ignore
  if (k === 0) bui(m, nx, ny + 44, 12, 120, B.sang);
  return m;
}
const TB = "tan_bang_lao_to";
const TEN = "Tàn Bằng Lão Tổ";
export const CT_TAN_BANG = {
  "CT-80": the(TB, "phu_dieu", 216, 102, 8, [160, 51], phuDieu, `${TEN}: Phủ Điểu (charge)`, "ba móng băng bổ tới trước, hai cánh lông vũ xếp chéo quét sau lưng như chim bằng bổ nhào", { bam: true, pha: { lap: [2, 5] } }), // prettier-ignore
  "CT-81": the(TB, "bang_tuyet_vu", 114, 114, 8, [57, 57], vuRoi, `${TEN}: Băng Tuyết Vũ (rain)`, "một chiếc lông vũ băng xoay rơi cắm thẳng xuống tâm, băng nở tám cánh dưới chân lông (hình của một vòng)"), // prettier-ignore
  "CT-82": the(TB, "bang_phong_nhan", 252, 56, 8, [4, 28], luanDao, `${TEN}: Băng Phong Nhận (line)`, "ba luân đao gió băng xoay tít lăn nối nhau dọc đường, hai mép mọc răng băng (vẽ nửa cỡ)", { ti_le: 2 }), // prettier-ignore
  "CT-83": the(TB, "han_vu_tien", 284, 38, 7, [4, 19], vuTien, `${TEN}: Hàn Vũ Tiễn (line)`, "một mũi tên lông vũ khổng lồ bay hết đường, lông nhỏ cắm so le hai bên sau lưng nó (vẽ nửa cỡ)", { ti_le: 2 }), // prettier-ignore
  "CT-84": the(TB, "yeu_huyet_tai_sinh", 116, 120, 8, [58, 62], trungVu, `${TEN}: Yêu Huyết Tái Sinh (heal)`, "quả trứng trắng ngà có đôi cánh băng nhỏ phía sau, mạch yêu huyết bò trên vỏ đập theo nhịp rồi vỏ nứt bật chỏm", { pha: { lap: [2, 5] } }), // prettier-ignore
};
