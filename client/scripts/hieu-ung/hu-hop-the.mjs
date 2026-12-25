// HIỆU ỨNG RIÊNG TỪNG CHIÊU, 35 chiêu còn thiếu, LÔ 5 (#2870): ba chiêu Hợp Thể + ba chiêu Đại Thừa, HU-118 .. HU-123.
// Quy ước như `hu-luyen-hu.mjs`: không vẽ thân người trúng đòn, nền phủ rộng để trong, mỗi tờ <= 64 KiB. Tất định.
// HU-121 tầm thật 190 px vẽ ở 0,56 tầm cho vừa trần 0,8 MB, game phóng lên.
import {
  bac3,
  bam,
  cong,
  cung,
  dan,
  doi,
  em,
  gay,
  kep,
  khuc,
  Man,
  mang,
  net,
  nhieu,
  Truong,
} from "./but.mjs";
import { muc } from "./hu-luyen-hu.mjs";

const { PI, cos, sin, hypot, max, min, floor, abs, atan2 } = Math;
const TAU = PI * 2;

/** HU-118 Bão Cát Phong Tỏa (khung 2..5 lặp): VÒNG BÃO CÁT miệng loe, dưới chân cát xoáy lún thành phễu; đá vụn bay vòng, lòng bão trống. */
function baoCatPhongToa(k) {
  const m = new Man(160, 152);
  const [cx, cy, RX, RY] = [80, 112, 68, 32];
  const lan = [0.35, 0.75, 1, 1, 1, 1, 1, 1][k];
  const mo = [0.9, 1, 1, 1, 1, 1, 0.72, 0.32][k];
  const q = ((k + 2) % 4) / 4;
  // phễu cát lún: năm nhánh xoắn quay một phần năm vòng mỗi vòng lặp
  m.to((x, y) => {
    const [u, v] = [(x - cx) / (RX * lan), (y - cy) / (RY * lan)];
    const d = hypot(u, v);
    if (d > 1) return null;
    const xo = ((atan2(v, u) + d * 4.2 - (q * TAU) / 5) / (TAU / 5) + 10) % 1;
    if (d > 0.94) return xo < 0.72 ? [0xf4dca0, 215 * mo] : null;
    if (xo < 0.1) return [0xf8e4ac, 205 * mo];
    if (xo < 0.2) return [0x7c5428, 190 * mo];
    return [d < 0.3 ? 0x6c4820 : xo < 0.6 ? 0xd4a860 : 0xb48444, (d < 0.3 ? 112 : 92) * mo];
  });
  // tường bão: năm tầng vệt cát, tầng trên loe rộng hơn; mỗi tầng sáu vệt quay khép kín
  const len = [0, 0.45, 1, 1, 1, 1, 0.8, 0.5][k];
  const tang = (truoc, m2 = m) => {
    if (!len) return;
    for (let t = 0; t < 6; t++) {
      const h = t * 15 * len;
      const rx = (42 + t * 5.6) * lan;
      const ry = rx * 0.36;
      const n = 6;
      for (let i = 0; i < n; i++) {
        const g0 = ((i + q + bam(t, i) * 0.3) / n) * TAU + t * 0.7;
        const dai = 0.85 + bam(i, t, 3) * 0.5;
        const ds = cung(cx + sin(t * 1.1 + q * TAU) * 2, cy - 6 - h, rx, ry, g0, g0 + dai, 26);
        if (sin(g0 + dai / 2) > 0 !== truoc) continue;
        if (k >= 6 && bam(i, t, 9) < (k - 5) * 0.3) continue;
        const day = (1 + bam(i, t, 5) * 1.3) * (truoc ? 1.15 : 0.9);
        net(m2, ds, (s) => day * sin(PI * s) + 1, [[0, 0x6c4820, truoc ? 235 : 185]], mo);
        net(
          m2,
          ds,
          (s) => day * sin(PI * s) + 0.1,
          [
            [0.55, 0xfff0c0, truoc ? 255 : 215],
            [0.2, 0xe0b468, truoc ? 250 : 205],
            [0, 0xa87840, truoc ? 245 : 195],
          ],
          mo,
        );
      }
    }
  };
  tang(false);
  // đá vụn cuốn theo gió
  const da = (truoc) => {
    if (k < 1) return;
    for (let i = 0; i < 10; i++) {
      const g = ((i + (i % 2 ? 1 : 0) + q * 2) / 10) * TAU + 0.4; // mỗi vòng lặp dời hai viên
      if (sin(g) > 0 !== truoc) continue;
      const tg = i % 2;
      const R = (tg ? 66 : 54) * lan;
      const [x, y] = [cx + cos(g) * R, cy - (tg ? 62 : 28) * len + sin(g) * R * 0.36];
      const z = 3.4;
      mang(
        m,
        [
          [x - z, y + 0.6, 1],
          [x - 0.6, y - z, 1],
          [x + z, y - 0.8, 1],
          [x + 0.8, y + z * 0.8, 1],
        ],
        (_x, v) => (v < y - 0.6 ? 0xdcc08c : 0x8c6434),
        0x3c2410,
        250 * mo,
      );
    }
  };
  da(false);
  // vệt trước mặt: mờ hẳn ở giữa để còn thấy kẻ đứng trong lòng bão
  const truocMat = new Man(m.w, m.h);
  tang(true, truocMat);
  dan(m, truocMat, (x) => (abs(x - cx) < 14 ? 0.4 : abs(x - cx) < 24 ? 0.6 : 1));
  da(true);
  return m;
}

/** HU-119 Giáp Cát Hộ Thể: hít một hơi, cát từ bốn phía RÚT VÀO xếp thành BỘ GIÁP LÁ nhám vai rộng tà loe, giữa ngực trong; lưỡi đao chém vào chỉ LÚN trong cát; rồi giáp chảy xuống thành đụn. */
function giapCatHoThe(k) {
  const m = new Man(140, 144);
  const [cx, dat] = [70, 124];
  const mo = [1, 1, 1, 1, 1, 1, 0.85, 0.36][k];
  const C = (x, y, sang) => {
    const h = bam(floor(x), floor(y), 5); // hạt nhám
    if (h > 0.9) return 0xfff0c4;
    if (h < 0.1) return 0x9c7438;
    return sang ? 0xf0cc84 : 0xd0a058;
  };
  // đụn cát dưới chân: dâng lên lúc đầu, đùn cao lúc giáp chảy
  const dun = [6, 10, 9, 8, 8, 8, 14, 17][k];
  m.to((x, y) => {
    const u = (x - cx) / 58;
    if (abs(u) > 1) return null;
    const tren = dat + 5 - dun * (1 - u * u) * (0.8 + 0.4 * nhieu(x / 9, k * 0.4, 2));
    const duoi = dat + 5 + 9 * (1 - u * u) ** 0.5;
    if (y < tren || y > duoi) return null;
    if (y < tren + 1.6) return [0xfff0c4, 245 * mo];
    const giua = abs(x - cx) < 18;
    return [sin(y * 1.3 + x * 0.12) > 0.5 ? 0xb48848 : 0xd8b070, (giua ? 104 : 200) * mo];
  });
  // cát rút vào: vệt cong từ ngoài về thân
  if (k <= 3)
    for (let i = 0; i < 14; i++) {
      const s = i % 2 ? 1 : -1;
      const y0 = 18 + bam(i, 1) * 100;
      const a = [cx + s * 67, y0];
      const b = [cx + s * 24, dat - 14 - bam(i, 2) * 74];
      const ds = cong(a, [cx + s * 52, y0 + 22], b);
      const p = k * 0.27 + bam(i, 3) * 0.2 - 0.1;
      net(m, khuc(ds, p, p + 0.34), (t) => 0.4 + t * 2.2, [
        [0.4, 0xfff0c4, 255],
        [0, 0xc89450, 240],
      ]);
    }
  // GIÁP LÁ: vai rộng, eo thắt, tà loe, mọc từ tà lên vai; viền + hai bên đặc, giữa ngực trong để còn thấy người
  const cao = [0, 34, 68, 96, 96, 96, 58, 0][k];
  const rong = (v) =>
    v < 36 ? 46 - v * 0.42 + sin(v * 0.75) * 1.2 : v < 45 ? 30 : 30 + min(1, (v - 45) / 18) * 7;
  /** Khoảng cách tới mép giáp (âm = ngoài): thân áo có vai xuôi, khoét cổ tròn, hợp với hai cầu vai tròn. */
  const mep = (dx, v) => {
    const than = min(rong(v) - dx, 91 - dx * 0.42 - v, hypot(dx, v - 92) - 13);
    const vai = (1 - hypot((dx - 39) / 15, (v - 71) / 13)) * 13;
    return max(than, vai);
  };
  m.to((x, y) => {
    const v = dat + 2 - y;
    if (v < 0 || v > cao) return null;
    const dx = abs(x - cx);
    const lun = k === 4 && x < cx ? 9 * max(0, 1 - abs(v - 50) / 9) : 0; // chỗ bị chém LÚN vào
    const e = mep(dx + lun, v);
    if (e < 0) return null;
    if (e < 1.6 || cao - v < 1.6) return [0x6c4820, 250 * mo];
    const vai = hypot((dx - 39) / 15, (v - 71) / 13) < 1;
    if (vai && e < 3.4) return [0xfff0c4, 250 * mo]; // gờ cầu vai
    // lá giáp xếp ngói: hàng so le, mép dưới cong
    const H = vai ? 7 : 9;
    const hang = floor(v / H);
    const cot = (((dx + (hang % 2 ? 5 : 0)) / 10) % 1) - 0.5;
    const t = (v % H) / H - cot * cot * 1.4;
    const giua = hypot(dx / 21, (v - 46) / 50) < 1;
    if (v > 34 && v < 43) return [v > 41 || v < 36 ? 0x8c6030 : 0xfff0c4, (giua ? 120 : 250) * mo]; // đai
    if (t < 0.12) return [0x8c6030, (giua ? 104 : 245) * mo];
    return [C(x, y, t > 0.6), (giua ? 58 : 245) * mo];
  });
  // lưỡi đao chém vào vai trái rồi lún, tan thành cát
  if (k === 4 || k === 5) {
    const t = k - 4;
    m.kiem(
      cx - 20,
      dat - 46,
      0.5,
      42,
      3,
      { sang: 0xf4fcff, giua: 0xb4c8d8, toi: 0x7c94ac, chan: 0x5c6470, chuoi: 0x3c3438 },
      t ? 120 : 255,
    );
    for (let i = 0; i < 16; i++) {
      const g = PI + (bam(i, 41) - 0.5) * 2.4;
      const [x, y] = doi(cx - 24, dat - 48, g, 5 + bam(i, 42) * (10 + t * 14));
      m.sao(x, y + t * 4, i % 3 ? 0 : 1, 0xe0b468, 0xfff0c4, 250);
    }
  }
  // cát chảy xuống lúc tan
  if (k >= 6)
    for (let i = 0; i < 26; i++) {
      const s = i % 2 ? 1 : -1;
      const x = cx + s * (18 + bam(i, 51) * 30);
      const y = dat - 92 + bam(i, 52) * 56 + (k - 6) * 26;
      net(
        m,
        [
          [x, y - 10],
          [x, y + 4],
        ],
        (t) => 0.4 + t,
        [
          [0.5, 0xfff0c4, 250],
          [0, 0xc89450, 235],
        ],
        mo,
      );
    }
  return m;
}

/** HU-120 Huyền Hồn Trú Mộ: CỔNG MỘ đá mở hai cánh, hồn ma trùm khăn liệm lao ra kéo theo luồng hồn khí hình nón, há miệng tru rồi hai tay móng dài CHỤP lại, miệng cắn sập; đuôi rút khỏi cổng mà tan. */
function huyenHonTruMo(k) {
  const m = new Man(126, 168);
  const [nx, ny] = [6, 84];
  const mo = [1, 1, 1, 1, 1, 1, 0.75, 0.34][k];
  const mo2 = [0.15, 0.7, 1, 1, 1, 0.8, 0.45, 0.25][k]; // cánh cửa mở
  const X = [0, 34, 62, 78, 82, 82, 84, 86][k]; // tâm đầu hồn
  const ha = [0, 0.2, 0.8, 1, 0.05, 0.12, 0.3, 0.4][k]; // miệng
  const co = [0, 0.5, 0.8, 1, 1.06, 1, 0.95, 0.9][k];
  const [T, S, D, V] = [0xf8f8ff, 0xc4c8e4, 0x7c80ac, 0x34345c];
  // thân luồng hồn: tấm khăn liệm hình nón từ cổng tới đầu, rách mép, vân chảy tới trước
  const R = 25 * co;
  const tu = [0, 0, 0, 0, 0, 0.2, 0.45, 0.7][k]; // đuôi rút dần khỏi cổng
  if (k >= 1)
    m.to((x, y) => {
      const t = (x - nx - 8) / (X - nx - 8);
      const u = y - ny;
      if (
        t < tu + (tu ? (nhieu(y / 5, 3, 6) - 0.5) * 0.45 : 0) ||
        t > 1 - (R * 0.55) / (X - nx - 8)
      )
        return null; // không lót sau đầu: đầu hồn phải trong
      const w = (6 + (R + 9) * t ** 0.8) * (1 + 0.22 * sin(x * 0.21 - k * 1.5 + (u > 0 ? 2 : 0)));
      const cuoi = 1 - (R * 0.55) / (X - nx - 8) - t; // bo tròn vào cổ
      const e = w * min(1, cuoi * 5) ** 0.5 - abs(u);
      if (e < 0) return null;
      if (e < 1.6) return [T, 235 * mo];
      const van = sin((u / w) * 9 + sin(x * 0.12 - k * 1.3) * 1.6);
      return van > 0.72 ? [S, 200 * mo] : [van > -0.2 ? D : V, 108 * mo];
    });
  if (k >= 1) {
    const a = 250 * mo;
    // hai cánh tay vươn trước, móng dài; khung 4 chụp vào nhau
    const khep = [0, 0.2, 0, 0, 1, 0.8, 0.4, 0.3][k];
    for (const s of [-1, 1]) {
      const vai = [X - 6, ny + s * R * 0.8];
      const tay = [min(X + 22 * co, 104), ny + s * (R + 13 - khep * 22)];
      net(
        m,
        cong(vai, [X + 4, ny + s * (R + 21)], tay),
        (t) => (5.4 - t * 2.4) * co,
        [
          [0.45, T, 250],
          [0.12, S, 245],
          [0, V, 235],
        ],
        mo,
      );
      for (let i = 0; i < 4; i++) {
        const g = -s * (0.1 + khep * 0.5) + (i - 1.5) * 0.36;
        const d1 = doi(tay[0], tay[1], g, 7 * co);
        const d2 = doi(d1[0], d1[1], g - s * -0.55, 7 * co);
        net(
          m,
          [tay, d1, [min(d2[0], 120), d2[1]]],
          (t) => 1.9 * (1 - t) + 0.3,
          [
            [0.4, 0xffffff, 255],
            [0, S, 245],
          ],
          mo,
        );
      }
    }
    // đầu trùm khăn: tròn, chóp khăn bay ngược
    mang(
      m,
      [
        [X - 34 * co, ny - 20 * co, 1],
        [X - 12 * co, ny - R * 0.98],
        [X + 8 * co, ny - R * 1.02],
        [X + 22 * co, ny - 12 * co],
        [X + 23 * co, ny + 8 * co],
        [X + 12 * co, ny + R * 0.96],
        [X - 8 * co, ny + R * 0.9],
        [X - 20 * co, ny + 4 * co],
      ],
      (x, y, e) => {
        if (e < 1.2) return V;
        const u = x - X + (ny - y) * 0.5;
        return [u > 4 * co ? T : nhieu(x / 7, y / 5, 3) > 0.5 ? S : 0xa4a8cc, 142]; // hồn trong: mục tiêu bị chụp vẫn hiện qua
      },
      null,
      a,
    );
    // hai hốc mắt chảy dài + miệng tru, có răng
    for (const [u, w] of [
      [0, 4.6],
      [14, 3.8],
    ]) {
      mang(
        m,
        [
          [X + (u - w) * co, ny - 9 * co],
          [X + u * co, ny - 14 * co],
          [X + (u + w) * co, ny - 9 * co],
          [X + (u + 0.6) * co, ny + 1 * co, 1],
        ],
        0x1c1838,
        null,
        a,
      );
      m.sao(X + u * co, ny - 9 * co, 1, 0xb48cff, 0xffffff, a);
    }
    const mh = (2.4 + ha * 9) * co;
    const my = ny + (6 + ha * 3) * co;
    mang(
      m,
      [
        [X + 1 * co, my],
        [X + 8 * co, my - mh],
        [X + 15 * co, my],
        [X + 8 * co, my + mh],
      ],
      0x1c1838,
      V,
      a,
    );
    for (const d of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const x = X + (4.5 + i * 3.5) * co;
        const y = my + d * mh * (i === 1 ? 0.92 : 0.66);
        mang(
          m,
          [
            [x - 1.6, y, 1],
            [x, y - d * min(5, mh * 0.8), 1],
            [x + 1.6, y, 1],
          ],
          0xffffff,
          null,
          a,
        );
      }
  }
  // lúc cắn sập: tia loé trước mặt
  if (k === 4)
    for (let i = 0; i < 8; i++) {
      const g = (i / 8) * TAU + 0.2;
      net(
        m,
        [doi(106, ny, g, 7), doi(106, ny, g, 11 + bam(i, 7) * 3)],
        (t) => 1.6 * (1 - t) + 0.3,
        bac3(0xffffff, 0xdcd0ff, 0xb48cff, 255, 240),
      );
    }
  // cổng mộ: hai trụ + mái, hai cánh đá mở ra, đèn hồn
  const c = 255 * mo;
  m.to((x, y) => {
    if (x < 6 || x > 6 + 15 * mo2 || abs(y - ny) > 30) return null;
    return [abs(y - ny) < 9 ? 0xdcd0ff : 0x5c4c8c, 96 * mo];
  });
  for (const s of [-1, 1]) {
    const y = ny + s * 34;
    mang(
      m,
      [
        [1, y - 5, 1],
        [18, y - 5, 1],
        [21, y, 1],
        [18, y + 5, 1],
        [1, y + 5, 1],
      ],
      (x, v) => (v < y - 1 ? 0xa8acb4 : nhieu(x / 3, v / 3, 4) > 0.55 ? 0x747c84 : 0x5c646c),
      0x202430,
      c,
    );
    const gm = s * (0.15 + mo2 * 0.95);
    const g0 = [17, ny + s * 29];
    const A = doi(g0[0], g0[1], -s * PI * 0.5 + gm, 26);
    const nx2 = [cos(-s * PI * 0.5 + gm + PI / 2) * 2.6, sin(-s * PI * 0.5 + gm + PI / 2) * 2.6];
    mang(
      m,
      [
        [g0[0] - nx2[0], g0[1] - nx2[1], 1],
        [A[0] - nx2[0], A[1] - nx2[1], 1],
        [A[0] + nx2[0], A[1] + nx2[1], 1],
        [g0[0] + nx2[0], g0[1] + nx2[1], 1],
      ],
      0x8c949c,
      0x202430,
      c,
    );
    m.sao(12, y, 1, 0xb48cff, 0xffffff, c);
  }
  // hai ngọn ma trơi canh mộ, lửa lắc theo khung
  for (const d of [-1, 1]) {
    const [x, y] = [14 + k * 0.8, ny + d * 54];
    const l = sin(k * 1.7 + d) * 2.5;
    for (const [z, c] of [
      [1, 0x7c80ac],
      [0.68, 0xb48cff],
      [0.36, 0xffffff],
    ])
      mang(
        m,
        [
          [x - 5 * z, y + 2],
          [x + l * z, y - 13 * z, 1],
          [x + 5 * z, y + 2],
          [x, y + 6 * z],
        ],
        c,
        null,
        245 * mo,
      );
  }
  // tàn hồn
  for (let i = 0; i < k * 3; i++) {
    const g = (bam(i, 61) - 0.5) * 1.5;
    const [x, y] = doi(nx, ny, g, 24 + bam(i, 62) * 80);
    if (x < 118) m.sao(x, y, 1, 0xb4a4f0, 0xffffff, 225 * mo);
  }
  return m;
}

/** HU-121 Vạn Kiếm Quy Phong: BẢY đạo kiếm khí rời tay xoè như nan quạt rồi cong về KHÉP lại đúng một điểm; ở điểm ấy bảy vết chém mảnh cắt chéo thành đoá sao. */
function vanKiemQuyPhong(k) {
  const m = new Man(122, 200);
  const [nx, ny] = [6, 100];
  const [tx, ty] = [98, 100];
  const mo = [1, 1, 1, 1, 1, 1, 0.75, 0.34][k];
  const dau = [0.16, 0.36, 0.58, 0.8, 1, 1, 1, 1][k];
  const K = { sang: 0xffffff, giua: 0xc8dcec, toi: 0x7c9cb8, chan: 0xf0c868, chuoi: 0x8c5c2c };
  for (let i = 0; i < 7; i++) {
    const u = (i - 3) / 3;
    const g = u * PI * 0.35;
    const ds = cong(
      [nx + 4, ny + u * 3],
      [nx + 26 + cos(g) * 26, ny + sin(g) * 112],
      [tx - 20 + abs(u) * 14, ty + u * 92],
      [tx, ty],
      70,
    );
    const duoi = [0, 0, 0.12, 0.3, 0.46, 0.66, 0.84, 1][k];
    const vet = khuc(ds, duoi, dau);
    // vệt kiếm khí: mép vàng, lõi trắng xanh
    net(m, vet, (t) => 0.4 + t ** 0.8 * 3.2, [[0, 0xb8843c, 215]], mo);
    net(
      m,
      vet,
      (t) => 0.2 + t ** 0.8 * 2.1,
      [
        [0.5, 0xffffff, 255],
        [0, 0xd4ecfc, 245],
      ],
      mo,
    );
    if (k <= 3) {
      const e = ds[floor(dau * 70)];
      const f = ds[max(0, floor(dau * 70) - 3)];
      const h = atan2(e[1] - f[1], e[0] - f[0]);
      const [mx, my] = doi(e[0], e[1], h, 12);
      m.kiem(mx, my, h, 30, 2.7, K, 255);
    }
  }
  // khép lại: bảy vết chém mảnh qua một điểm, nở rồi mờ
  if (k >= 4) {
    const t = k - 4;
    for (let i = 0; i < 7; i++) {
      const g = (i / 7) * PI + 0.22;
      const R = [17, 21, 21, 20][t];
      const ds = [doi(tx, ty, g, -R), doi(tx, ty, g, R)].map(([x, y]) => [min(x, 118), y]);
      net(
        m,
        ds,
        (s) => [2.4, 1.7, 1.2, 0.9][t] * sin(PI * s) + 0.2,
        [
          [0.45, 0xffffff, 255],
          [0, t > 1 ? 0xc83c3c : 0xf0c868, 240],
        ],
        mo,
      );
    }
    if (t === 0)
      m.do(new Truong(m.w, m.h).cham(tx, ty, 10, 1), bac3(0xffffff, 0xfff4c8, 0xf0c868, 255, 200));
    // tia máu mảnh văng theo từng vết
    if (t >= 1 && t <= 2)
      for (let i = 0; i < 10; i++) {
        const [x, y] = doi(tx, ty, bam(i, 5) * TAU, 10 + t * 5 + bam(i, 6) * 7);
        if (x < 117) m.sao(x, y, i % 2, 0xc83c3c, 0xff9c8c, 245 * mo);
      }
  }
  // vòng khí ở tay lúc buông kiếm
  if (k <= 1)
    net(
      m,
      cung(nx + 5, ny, 6 + k * 5, 15 + k * 9, -1.3, 1.3),
      (t) => 0.4 + sin(PI * t) * 1.8,
      [
        [0.4, 0xffffff, 250],
        [0, 0xf0c868, 220],
      ],
      k ? 0.7 : 1,
    );
  // gió vụn dọc nan quạt
  if (k >= 1 && k <= 5)
    for (let i = 0; i < 12; i++) {
      const g = (bam(i, 21) - 0.5) * 2.1;
      const [x, y] = doi(nx, ny, g, 24 + bam(i, 22) * 62);
      if (y > 8 && y < 192) m.sao(x, y, 1, 0xf0dc9c, 0xffffff, 230);
    }
  return m;
}

/** HU-122 Khôi Lỗi Hộ Pháp: các KHỐI ĐÁ bay về ráp thành nửa thân KHÔI LỖI khổng lồ đứng sau lưng, hai cánh tay đá chống xuống hai bên che chủ; dây rối treo từ trên, đòn đánh vào chỉ toé bụi. */
function khoiLoiHoPhap(k) {
  const m = new Man(150, 160);
  const [cx, dat] = [75, 142];
  const mo = [1, 1, 1, 1, 1, 1, 0.85, 0.36][k];
  const rap = [0, 0.35, 0.8, 1, 1, 1, 0.75, 0.3][k]; // 1 = ráp khít
  const da = (P, i, toi = 0) => {
    // một khối đá: bay từ xa tới chỗ (rap), mặt trên sáng, chấm rỗ
    const x0 = P.reduce((s, p) => s + p[0], 0) / P.length;
    const y0 = P.reduce((s, p) => s + p[1], 0) / P.length;
    const e = em(0, 1, kep(rap * 1.5 - bam(i, 3) * 0.5));
    const [dx, dy] =
      k >= 6
        ? [(x0 - cx) * (1 - e) * 0.25, (1 - e) * (dat - y0) * 0.75]
        : [(x0 - cx) * (1 - e) * 0.35, (1 - e) * (26 + bam(i, 4) * 30)];
    if (k === 0 && i > 3) return;
    const a = (k < 3 ? kep(0.35 + e) : 1) * 250 * mo;
    mang(
      m,
      P.map(([x, y, n]) => [min(145, max(5, x + dx)), min(y + dy, dat + 8), n]),
      (x, y) => {
        const [u, v] = [x - dx, y - dy];
        const h = bam(floor(u / 2), floor(v / 2), 8);
        if (h > 0.93) return 0x4c4840;
        const s = (v - y0) * 0.9 + (u - x0) * 0.35 + (nhieu(u / 5, v / 5, 2) - 0.5) * 8;
        return s < -3 - toi ? 0xd4c8a8 : s < 5 - toi ? 0xa09478 : 0x6c6450;
      },
      0x2c2820,
      a,
    );
  };
  const hop = (x0, y0, x1, y1, v = 3) => [
    [x0 + v, y0, 1],
    [x1 - v, y0, 1],
    [x1, y0 + v, 1],
    [x1, y1 - v, 1],
    [x1 - v, y1, 1],
    [x0 + v, y1, 1],
    [x0, y1 - v, 1],
    [x0, y0 + v, 1],
  ];
  // trận ấn dưới chân
  net(
    m,
    cung(cx, dat + 2, 60 * min(1, 0.3 + rap), 11 * min(1, 0.3 + rap), 0, TAU, 100),
    () => 1.4,
    [[0, 0xe8a83c, 225]],
    mo,
  );
  // dây rối từ trên thả xuống đầu + vai + tay
  if (k >= 1 && k <= 6)
    for (const [x, y] of [
      [cx - 50, 60],
      [cx - 26, 44],
      [cx, 20],
      [cx + 26, 44],
      [cx + 50, 60],
    ])
      net(
        m,
        [
          [cx + (x - cx) * 0.8, 7],
          [x + sin(k * 1.4 + x) * 1.5, y],
        ],
        () => 0.5,
        [[0, 0xf0d890, 190]],
        mo,
      );
  // lòng ngực: bóng trong thắt eo, chừa chỗ cho người
  if (k >= 2 && k <= 6)
    m.to((x, y) => {
      if (y < 58 || y > 116) return null;
      const w = 30 - (y - 58) * 0.2;
      const e = w - abs(x - cx);
      return e < 0 ? null : e < 1.2 ? [0xd4c8a8, 110 * mo] : [0x4c4438, 56 * mo];
    });
  // vai, cánh tay, bàn tay chống đất
  let n = 0;
  for (const s of [-1, 1]) {
    const lat = (P) => P.map(([x, y, g]) => [cx + s * x, y, g]);
    da(
      lat([
        [18, 44, 1],
        [40, 42],
        [55, 52],
        [56, 66, 1],
        [36, 68, 1],
        [20, 58, 1],
      ]),
      n++,
    ); // vai
    da(lat(hop(36, 66, 55, 92)), n++, 2); // bắp tay
    da(
      lat([
        [38, 94, 1],
        [57, 94, 1],
        [62, 118],
        [60, 126, 1],
        [36, 126, 1],
        [35, 112],
      ]),
      n++,
      2,
    ); // cẳng tay
    da(
      lat([
        [32, 126, 1],
        [62, 126, 1],
        [65, 136],
        [60, 145, 1],
        [32, 145, 1],
        [28, 136],
      ]),
      n++,
    ); // nắm tay
    // khớp đồng
    for (const [x, y] of [
      [46, 67],
      [47, 93],
    ])
      if (rap > 0.7)
        m.do(
          new Truong(m.w, m.h).cham(cx + s * x, y, 5, 1),
          [
            [0.6, 0xfff0b0, 255],
            [0.25, 0xd8983c, 255],
            [0, 0x5c3814, 250],
          ],
          mo,
        );
  }
  // cổ + đầu: mũ trụ, mặt nạ gỗ đá, khe mắt sáng
  da(hop(cx - 16, 46, cx + 16, 57), 8);
  da(
    [
      [cx - 17, 28, 1],
      [cx - 15, 18],
      [cx, 13],
      [cx + 15, 18],
      [cx + 17, 28, 1],
      [cx + 13, 44],
      [cx, 48],
      [cx - 13, 44],
    ],
    9,
  );
  if (rap >= 0.8 && k < 7) {
    const sang = k >= 3 && k <= 5;
    for (const s of [-1, 1])
      mang(
        m,
        [
          [cx + s * 3, 32, 1],
          [cx + s * 12, 28.5, 1],
          [cx + s * 11, 33, 1],
          [cx + s * 4, 35, 1],
        ],
        sang ? 0xffd860 : 0x5c3814,
        null,
        255 * mo,
      );
    net(
      m,
      [
        [cx - 5, 41],
        [cx + 5, 41],
      ],
      () => 0.8,
      [[0, 0x2c2820, 255]],
      mo,
    );
    net(
      m,
      [
        [cx - 17, 27],
        [cx, 23],
        [cx + 17, 27],
      ],
      () => 1.7,
      [
        [0.4, 0xf0c868, 255],
        [0, 0x8c5c20, 255],
      ],
      mo,
    );
    mang(
      m,
      [
        [cx - 3, 22, 1],
        [cx, 9, 1],
        [cx + 3, 22, 1],
      ],
      0xf0c868,
      0x5c3814,
      255 * mo,
    );
    // chữ ấn trên hai tay sáng lên
    if (sang)
      for (const s of [-1, 1])
        net(m, gay([cx + s * 47, 98], [cx + s * 48, 120], 5, 4, s + 5), () => 1, [
          [0, 0xffd860, 255],
        ]);
  }
  // đòn đánh vào tay đá: toé bụi, không lung lay
  if (k === 4 || k === 5)
    for (let i = 0; i < 12; i++) {
      const [x, y] = doi(cx + 55, 80, (bam(i, 31) - 0.5) * 2.6, (k - 3) * 5 + bam(i, 32) * 6);
      if (x < 143) m.sao(x, y, i % 3 ? 0 : 2, 0xffd860, 0xffffff, 250);
    }
  // bụi đất dưới tay
  if (k >= 2)
    for (let i = 0; i < 10; i++) {
      const s = i % 2 ? 1 : -1;
      const x = cx + s * (30 + bam(i, 35) * 34);
      const r = 2 + bam(i, 36) * 2.4;
      m.do(
        new Truong(m.w, m.h).cham(x, dat + 4 - bam(i, k) * 4, r, 1),
        [
          [0.4, 0xdccca4, 215],
          [0, 0xa09070, 170],
        ],
        mo,
      );
    }
  return m;
}

/** HU-123 Âm Binh Khóa Trận (khung 2..5 lặp): trận đồ BÁT GIÁC vẽ bằng máu nguội, sáu ÂM BINH trồi nửa thân khỏi đất cầm giáo, xiềng nối binh với binh khoá kín vòng. */
function amBinhKhoaTran(k) {
  const m = new Man(160, 156);
  const [cx, cy, RX, RY] = [80, 110, 68, 34];
  const lan = [0.45, 0.9, 1, 1, 1, 1, 1, 1][k];
  const mo = [1, 1, 1, 1, 1, 1, 0.75, 0.34][k];
  const q = ((k + 2) % 4) / 4;
  const bat = (r, i, g0 = PI / 8) => {
    const g = g0 + (i * PI) / 4;
    return [cx + cos(g) * RX * r * lan, cy + sin(g) * RY * r * lan];
  };
  // nền trận: bát giác trong, khí tím bò
  const trong = (x, y) => {
    let d = 0;
    for (let i = 0; i < 8; i++) {
      const g = (i * PI) / 4;
      d = max(d, (((x - cx) / RX) * cos(g) + ((y - cy) / RY) * sin(g)) / (cos(PI / 8) * lan));
    }
    return d;
  };
  m.to((x, y) => {
    const d = trong(x, y);
    if (d > 1) return null;
    return [nhieu(x / 12 + sin(q * TAU) * 0.3, y / 6, 7) > 0.55 ? 0x3c2468 : 0x1c1438, 104 * mo];
  });
  // nét máu: vẽ dần ở khung 0..1
  const ve = [0.55, 1, 1, 1, 1, 1, 1, 1][k];
  const dg = (r) => Array.from({ length: 9 }, (_, i) => bat(r, i));
  const netMau = (ds, w) => {
    net(m, khuc(ds, 0, 1), () => w + 0.9, [[0, 0x3c0818, 225]], mo);
    net(
      m,
      ds,
      () => w,
      [
        [0.4, 0xd83050, 250],
        [0, 0x8c1430, 245],
      ],
      mo,
    );
  };
  const day = (P) =>
    P.flatMap((p, i) =>
      i
        ? Array.from({ length: 10 }, (_, j) =>
            [0, 1].map((c) => P[i - 1][c] + ((p[c] - P[i - 1][c]) * (j + 1)) / 10),
          )
        : [p],
    );
  netMau(khuc(day(dg(1)), 0, ve), 1.6);
  netMau(khuc(day(dg(0.62)), 0, ve), 0.9);
  if (k >= 1)
    for (let i = 0; i < 8; i++) {
      // tám quẻ: ba vạch giữa hai vòng, vạch đứt xen vạch liền
      const g = (i * PI) / 4;
      for (let v = 0; v < 3; v++) {
        const r = 0.68 + v * 0.085;
        const w = 0.13;
        const p = (s) => [cx + cos(g + s) * RX * r * lan, cy + sin(g + s) * RY * r * lan];
        const dut = (i >> v) & 1;
        for (const [a, b] of dut
          ? [
              [-w, -w * 0.3],
              [w * 0.3, w],
            ]
          : [[-w, w]])
          net(m, [p(a), p(b)], () => 0.8, [[0, 0xe85070, 225]], mo);
      }
    }
  // âm binh
  const troi = [0, 0.4, 1, 1, 1, 1, 0.75, 0.45][k];
  const BINH = Array.from({ length: 6 }, (_, i) => {
    const g = -PI / 2 + ((i + 0.5) / 6) * TAU;
    return {
      i,
      x: cx + cos(g) * RX * 0.87 * lan,
      y: cy + sin(g) * RY * 0.95 * lan,
      s: cos(g) > 0 ? -1 : 1,
    };
  }).sort((a, b) => a.y - b.y);
  // xiềng: từ tay binh này sang binh kế, võng, đu nhẹ theo vòng lặp
  const xieng = (sau) => {
    if (troi < 0.7) return;
    for (let i = 0; i < 6; i++) {
      const [a, b] = [BINH.find((p) => p.i === i), BINH.find((p) => p.i === (i + 1) % 6)];
      if ((a.y + b.y) / 2 < cy !== sau) continue;
      const cao = 17 * troi;
      const ds = cong(
        [a.x, a.y - cao],
        [(a.x + b.x) / 2, (a.y + b.y) / 2 - cao + 13 + sin(q * TAU + i) * 2.4],
        [b.x, b.y - cao],
        undefined,
        40,
      );
      const N = 9;
      for (let j = 0; j < N; j++) {
        const [p, r] = [ds[floor((j / N) * 40)], ds[floor(((j + 0.75) / N) * 40)]];
        net(
          m,
          [p, r],
          () => (j % 2 ? 1.1 : 1.9),
          [
            [0.5, 0xc4c0dc, 255],
            [0, 0x3c3858, 250],
          ],
          mo,
        );
      }
    }
  };
  xieng(true);
  BINH.forEach(({ i, x, y, s }, stt) => {
    if (stt === 3) xieng(false);
    if (!troi) return;
    const lac = sin(q * TAU + i * 1.9) * 1.2;
    const h = 31 * troi;
    const Y = (v) => y + 3 - v * troi;
    const a = 250 * mo;
    // giáo
    const gx = x - s * 15;
    net(
      m,
      [
        [gx - lac * 0.5, y + 2],
        [gx + lac, y - 46 * troi],
      ],
      () => 1.1,
      [
        [0.4, 0x8c7c9c, 255],
        [0, 0x2c2038, 255],
      ],
      mo,
    );
    mang(
      m,
      [
        [gx + lac - 3, y - 44 * troi, 1],
        [gx + lac, y - 57 * troi, 1],
        [gx + lac + 3, y - 44 * troi, 1],
      ],
      (px) => (px < gx + lac ? 0xf0f4ff : 0x8c90b4),
      0x1c1830,
      a,
    );
    net(
      m,
      cong(
        [gx + lac, y - 43 * troi],
        [gx + s * 3, y - 40 * troi],
        [gx + s * 4 - lac, y - 35 * troi],
      ),
      (t) => 1.6 - t,
      [[0, 0xc82848, 250]],
      mo,
    );
    // thân giáp rách: eo hẹp, vai giáp bè; tay nắm giáo
    mang(
      m,
      [
        [x - 6, Y(0), 1],
        [x - 5.5, Y(9)],
        [x - 8, Y(18)],
        [x + 8, Y(18)],
        [x + 5.5, Y(9)],
        [x + 6, Y(0), 1],
      ],
      (px, py) => (floor((py - y) / 3) % 2 ? 0x4c4474 : px < x - 2 ? 0x7c74a8 : 0x5c5488),
      0x181228,
      a,
    );
    for (const d of [-1, 1])
      mang(
        m,
        [
          [x + d * 3, Y(20), 1],
          [x + d * 10, Y(21)],
          [x + d * 14, Y(14), 1],
          [x + d * 7, Y(13.5)],
        ],
        (_px, py) => (py < Y(18) ? 0xb4acd8 : 0x6c6498),
        0x181228,
        a,
      );
    net(
      m,
      [
        [x - s * 10, Y(15)],
        [x - s * 13, Y(9)],
        [gx + lac * 0.3, Y(12)],
      ],
      () => 1.7,
      [
        [0.4, 0x8c84b4, 255],
        [0, 0x2c2440, 255],
      ],
      mo,
    );
    // đầu: mũ chóp + mặt xương tối, mắt lục
    mang(
      m,
      [
        [x - 6 + lac, Y(19)],
        [x - 6.5 + lac, Y(h * 0.8)],
        [x + lac, Y(33)],
        [x + 6.5 + lac, Y(h * 0.8)],
        [x + 6 + lac, Y(19)],
      ],
      (_px, py) => (py < Y(26) ? 0x9c94c4 : 0x241c38),
      0x181228,
      a,
    );
    net(
      m,
      [
        [x + lac, Y(33)],
        [x + lac, Y(39)],
      ],
      (t) => 1.4 - t,
      [[0, 0xc82848, 255]],
      mo,
    );
    if (troi > 0.6)
      for (const e of [-2.5, 2.5])
        m.sao(x + e + lac, Y(23), k % 2 === i % 2 ? 1 : 0, 0x5ce0a0, 0xe0fff0, 255 * mo);
    // đất đùn
    net(
      m,
      cung(x, y + 3, 12, 3.6, 0, PI, 24),
      () => 1.8,
      [
        [0.4, 0x6c5484, 245],
        [0, 0x2c1c3c, 235],
      ],
      mo,
    );
  });
  // hồn hoả bay lên theo vòng lặp
  if (k >= 1)
    for (let i = 0; i < 12; i++) {
      const t = (q + bam(i, 71)) % 1;
      const g = bam(i, 72) * TAU;
      const [x, y] = [
        cx + cos(g) * RX * 0.8 * lan + sin(t * 6 + i) * 3,
        cy + sin(g) * RY * 0.8 * lan - t * 34,
      ];
      m.sao(x, y, i % 3 ? 1 : 2, 0x5ce0a0, 0xe0fff0, 230 * mo * sin(PI * t));
    }
  return m;
}

export const HU_HOP_THE = {
  "HU-118": muc(
    160,
    152,
    [80, 112],
    baoCatPhongToa,
    "Bão Cát Phong Tỏa (Thổ, zone)",
    ", khung 2-5 lặp: vòng bão cát miệng loe cuốn đá vụn, dưới chân cát xoáy lún thành phễu, lòng bão trống",
    { pha: { lap: [2, 5] } },
  ),
  "HU-119": muc(
    140,
    144,
    [70, 124],
    giapCatHoThe,
    "Giáp Cát Hộ Thể (Thổ, self)",
    ": cát bốn phía rút vào xếp thành bộ giáp lá nhám, giữa ngực trong, đao chém vào chỉ lún, rồi giáp chảy thành đụn",
  ),
  "HU-120": muc(
    126,
    168,
    [6, 84],
    huyenHonTruMo,
    "Huyền Hồn Trú Mộ (Vô sắc, cone)",
    ": cổng mộ đá mở, hồn ma trùm khăn liệm lao ra kéo luồng hồn khí hình nón, há miệng tru rồi chụp hai tay cắn sập",
  ),
  "HU-121": muc(
    122,
    200,
    [6, 100],
    vanKiemQuyPhong,
    "Vạn Kiếm Quy Phong (Kim, fan)",
    ": bảy đạo kiếm khí xoè như nan quạt rồi cong về khép lại đúng một điểm, để lại bảy vết chém mảnh cắt chéo",
  ),
  "HU-122": muc(
    150,
    160,
    [75, 142],
    khoiLoiHoPhap,
    "Khôi Lỗi Hộ Pháp (Thổ, self)",
    ": khối đá bay về ráp thành nửa thân khôi lỗi sau lưng, hai tay đá chống hai bên che chủ, dây rối treo trên",
  ),
  "HU-123": muc(
    160,
    156,
    [80, 110],
    amBinhKhoaTran,
    "Âm Binh Khóa Trận (Âm, zone)",
    ", khung 2-5 lặp: trận bát giác vẽ máu nguội, sáu âm binh trồi lên cầm giáo, xiềng nối nhau khoá kín vòng",
    { pha: { lap: [2, 5] } },
  ),
};
