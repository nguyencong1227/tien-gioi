// KHOẢNH KHẮC CỦA NHÂN VẬT (#2895, mục 100.4): hiệu ứng lên tầng, đột phá, gục, hồi sinh, đầu thai... Khoảnh khắc của TRÙM là `khoanh-khac*.mjs` (KT-xx).
// Mỗi khoảnh khắc một hàm vẽ riêng; NEO là chỗ hai chân nhân vật, thân cao ~46 px đứng ngay trên neo nên cột giữa phải thoáng. Tất định, CHỜ DUYỆT.
import { Man, bam, cong, cung, doi, em, gay, kep, mang, net, nhieu } from "./but.mjs";
import { bui, manh } from "./ct-but.mjs";
import { buocRa, nhanViec, nhatCam, nhatTim, traViec, vaoCong } from "./kn-2.mjs";
import { sauLung } from "./kn-but.mjs";

const { PI, abs, atan2, cos, floor, hypot, max, min, sin } = Math;
const TAU = PI * 2;
const LAM = { trang: 0xffffff, sang: 0xc8f0ff, vua: 0x68b8f0, toi: 0x2860b0 };
const KIM = { trang: 0xfffbe0, sang: 0xffe088, vua: 0xe8a830, toi: 0x90500c, vien: 0x3c1c08 };
const TIM = { trang: 0xf0d8ff, sang: 0xc088f0, vua: 0x7838b0, toi: 0x381458, vien: 0x14061c };
const HON = { trang: 0xffffff, sang: 0xd0f4f8, vua: 0x78b8d8, toi: 0x345c90 };
const NGOC = { trang: 0xf4fff0, sang: 0xb0f0b0, vua: 0x48b878, toi: 0x186048, vien: 0x0c3024 };
const HONG = { trang: 0xfff4f4, sang: 0xffc0cc, vua: 0xe87898, toi: 0x98345c };

/** KN-01 Lên tầng: hai dải chân khí xoắn ốc từ chân lên đỉnh đầu, đỡ một vòng sáng mỏng đi lên cùng, tới đỉnh thì nở thành tia. */
function lenTang(k) {
  const m = new Man(72, 108);
  const [nx, ny] = [36, 92];
  const mo = [0.8, 1, 1, 1, 1, 0.9, 0.55, 0.22][k];
  const dau = [0.12, 0.36, 0.6, 0.84, 1, 1, 1, 1][k]; // đầu dải đã lên tới đâu
  const duoi = [0, 0, 0.08, 0.28, 0.5, 0.74, 0.88, 0.94][k];
  const o = (t, lech) => {
    const g = lech + t * TAU * 1.25;
    return [nx + cos(g) * (22 - t * 8), ny - 2 - t * 62 + sin(g) * 6, sin(g)];
  };
  for (const truoc of [false, true]) {
    if (truoc) sauLung(m, nx, ny);
    for (const [i, lech] of [0.4, 0.4 + PI].entries()) {
      // nửa vòng đi SAU lưng vẽ mờ và mảnh, nửa trước mặt rực
      let doan = [];
      const xa = () => {
        if (doan.length > 1) net(m, doan, (q) => (truoc ? 2.3 : 1.2) * (0.35 + 0.65 * q), truoc ? [[0.55, LAM.trang, 255], [0.2, LAM.sang, 240], [0, i ? LAM.vua : LAM.toi, 190]] : [[0, LAM.vua, 120]], mo); // prettier-ignore
        doan = [];
      };
      for (let q = 0; q <= 60; q++) {
        const [x, y, z] = o(duoi + ((dau - duoi) * q) / 60, lech);
        if (z > 0 === truoc) doan.push([x, y]);
        else xa();
      }
      xa();
    }
  }
  // vòng sáng dẹt đi lên cùng đầu dải
  if (k <= 5) {
    const y = ny - 2 - dau * 62;
    net(m, cung(nx, y, 24 - dau * 7, 7 - dau * 2, 0, TAU), () => 1, [[0.4, LAM.trang, 230], [0, LAM.sang, 170]], mo); // prettier-ignore
  }
  // tới đỉnh: bảy tia toả
  if (k >= 4)
    for (let i = 0; i < 7; i++) {
      const g = -PI / 2 + (i - 3) * 0.36;
      const r = [0, 0, 0, 0, 6, 11, 16, 20][k];
      net(m, [doi(nx, ny - 60, g, r * 0.5 + 4), doi(nx, ny - 60, g, r + 6)], (t) => 1.7 * (1 - t) + 0.3, [[0.4, LAM.trang, 250], [0, LAM.vua, 200]], mo); // prettier-ignore
    }
  for (let i = 0; i < 9; i++) {
    const t = kep(dau - bam(i, 3) * 0.5);
    m.sao(
      nx + (bam(i, 1) - 0.5) * 52,
      ny - 4 - t * 66,
      i % 3 ? 1 : 2,
      LAM.sang,
      LAM.trang,
      245 * mo,
    );
  }
  return m;
}

/** Vầng đạo sau đầu: vành đôi có mười hai khấc. `tach` > 0 thì vỡ thành sáu cung rơi xuống. */
function vangDao(m, x, y, r, P, mo, tach = 0) {
  for (let i = 0; i < 6; i++) {
    const g = (i / 6) * TAU - PI / 2;
    const [a, b] = [g + 0.04 + tach * 0.05, g + TAU / 6 - 0.04 - tach * 0.05];
    const [ox, oy] = [cos((a + b) / 2) * tach * 7, sin((a + b) / 2) * tach * 5 + tach * tach * 6];
    const q = (bk, n = 12) => cung(x + ox, y + oy, bk, bk, a + tach * 0.12 * (i % 2 ? 1 : -1), b + tach * 0.12 * (i % 2 ? 1 : -1), n); // prettier-ignore
    net(
      m,
      q(r),
      () => 1.7,
      [
        [0.45, P.trang, 250],
        [0, P.vua, 230],
      ],
      mo,
    );
    net(m, q(r - 4), () => 0.7, [[0, P.sang, 215]], mo);
    for (const t of [0.25, 0.75]) {
      const c = a + (b - a) * t;
      net(m, [doi(x + ox, y + oy, c, r + 1), doi(x + ox, y + oy, c, r + 5)], (u) => 1.5 * (1 - u) + 0.3, [[0, P.sang, 240]], mo); // prettier-ignore
    }
  }
}
/** Đài sen nhìn nghiêng dưới chân: `no` 0..1 độ nở; `lop` "sau" là năm cánh sau lưng, "truoc" là sáu cánh trước chân. */
function daiSen(m, x, y, no, P, mo, lop, bo = () => false) {
  const canh = (g, L, w, truoc, i) => {
    if (bo(i)) return;
    // cánh toả theo vòng dẹt, đầu cánh vểnh lên
    const [bx, by] = [x + cos(g) * 13, y + sin(g) * 4];
    const [dx, dy] = [
      cos(g) * L * no,
      sin(g) * L * 0.34 * no - (1.15 - no * 0.6) * (truoc ? 9 : 15),
    ];
    const n = hypot(dx, dy) || 1;
    const [ux, uy] = [(-dy / n) * w, (dx / n) * w];
    mang(m, [[bx - ux * 0.5, by - uy * 0.5, 1], [bx + dx * 0.55 - ux, by + dy * 0.55 - uy], [bx + dx, by + dy, 1], [bx + dx * 0.55 + ux, by + dy * 0.55 + uy], [bx + ux * 0.5, by + uy * 0.5, 1]], (_u, v) => (v < by + dy * 0.6 ? P.trang : v < by + dy * 0.25 ? P.sang : P.vua), P.toi, (truoc ? 250 : 215) * mo, 1); // prettier-ignore
  };
  if (lop === "sau") for (let i = 0; i < 5; i++) canh(PI + 0.35 + i * 0.61, 24, 4.4, false, i);
  else for (let i = 0; i < 6; i++) canh(0.12 + i * 0.579, 25, 5, true, i + 5);
}
/** KN-02 Đột phá thành: linh khí tụ về đan điền, bừng nổ, đài sen vàng nở dưới chân, vầng đạo hiện sau đầu, hai cột sáng kẹp hai bên. */
function dotPha(k) {
  const m = new Man(120, 148);
  const [nx, ny] = [60, 128];
  const mo = [0.9, 1, 1, 1, 1, 1, 0.95, 0.6, 0.24][k];
  const tam = [nx, ny - 24];
  if (k <= 1) {
    // tụ khí: vệt cong hút vào đan điền
    for (let i = 0; i < 14; i++) {
      const g = (i / 14) * TAU + bam(i, 1) * 0.3;
      const r = [37, 28][k] + bam(i, 2) * 6;
      const L = Array.from({ length: 12 }, (_, j) => doi(...tam, g + j * 0.05, max(5, r - j * 2)));
      net(m, L, (t) => 0.4 + 1.5 * t, [[0.5, KIM.trang, 245], [0, KIM.vua, 205]], mo); // prettier-ignore
    }
    m.to((x, y) => {
      const d = hypot(x - tam[0], y - tam[1]);
      const r = [4, 7][k];
      return d < r ? [d < r * 0.6 ? 0xffffff : KIM.sang, 250] : null;
    });
    return m;
  }
  const no = [0, 0, 0.35, 0.75, 1, 1, 1, 1.08, 1.16][k];
  // hai cột sáng hai bên, viền trong sáng, lòng giữa để trống cho thấy người
  const cao = [0, 0, 60, 112, 122, 122, 122, 122, 122][k];
  m.to((x, y) => {
    const u = abs(x - nx);
    const day = [0, 0, 5, 8, 8, 6, 4, 3, 2][k];
    const v = ny + 2 - y;
    if (v < 0 || v > cao || u < 21 || u > 21 + day) return null;
    const t = v / cao;
    const soi = nhieu(x * 0.7, y * 0.07 + k * 1.3, 4);
    return [
      u < 23 ? KIM.trang : soi > 0.5 ? KIM.sang : KIM.vua,
      (u < 23 ? 225 : 150) * mo * (1 - t * t),
    ];
  });
  // sóng nổ dẹt dưới chân
  const R = [0, 0, 24, 40, 50, 55, 56, 56, 56][k];
  if (k <= 5) net(m, cung(nx, ny, R, R * 0.3, 0, TAU), () => 1.8 - k * 0.2, [[0.4, KIM.trang, 245], [0, KIM.vua, 200]], mo); // prettier-ignore
  daiSen(m, nx, ny + 3, no, KIM, mo, "sau");
  if (k >= 3) vangDao(m, nx, ny - 40, [0, 0, 0, 14, 21, 22, 22, 23, 24][k], KIM, mo);
  sauLung(m, nx, ny);
  daiSen(m, nx, ny + 3, no, KIM, mo, "truoc");
  // mây lành hai bên đỉnh cột: ba múi tròn trên đế phẳng, viền sáng phía trên
  if (k >= 4)
    for (const s of [-1, 1])
      for (const [i, dy] of [-112, -90].entries()) {
        const [x, y, c] = [nx + s * (40 - i * 3 + (k - 4)), ny + dy, 1 - i * 0.22];
        m.to((u, v) => {
          if (v > y + 4 * c) return null;
          const e = max(9 * c - hypot(u - x, v - y + 2 * c), 6 * c - hypot(u - x - 9 * c, v - y - 1), 6 * c - hypot(u - x + 9 * c, v - y - 1)); // prettier-ignore
          return e > 0 ? [e < 1.5 ? KIM.trang : v < y ? KIM.sang : KIM.vua, (e < 1.5 ? 235 : 185) * mo] : null; // prettier-ignore
        });
      }
  for (let i = 0; i < 16; i++) {
    const t = (bam(i, 4) + k * 0.13) % 1;
    const s = i % 2 ? 1 : -1;
    m.sao(nx + s * (16 + bam(i, 5) * 36), ny - t * 118, i % 4 ? 1 : 2, KIM.sang, KIM.trang, 250 * mo * sin(PI * t) ** 0.5); // prettier-ignore
  }
  return m;
}

/** KN-03 Đột phá bại: vầng đạo và đài sen vừa chớm thì ngả tím, sét nghịch khí đánh vào, vầng đạo VỠ thành sáu mảnh rơi, sen héo rụng. */
function phaBai(k) {
  const m = new Man(104, 120);
  const [nx, ny] = [52, 102];
  const mo = [0.85, 1, 1, 1, 1, 0.85, 0.55, 0.24][k];
  const P = k <= 1 ? KIM : TIM;
  const no = [0.35, 0.6, 0.62, 0.66, 0.72, 0.8, 0.86, 0.9][k];
  const rung = (i) => k >= 3 && (i * 3 + 1) % 11 < (k - 2) * 2.6; // cánh đã rụng
  daiSen(m, nx, ny + 3, no, P, mo * 0.88, "sau", rung);
  vangDao(m, nx, ny - 40, [12, 20, 21, 21, 21, 21, 21, 21][k], P, mo, [0, 0, 0.25, 0.8, 1.4, 2, 2.6, 3.1][k]); // prettier-ignore
  sauLung(m, nx, ny);
  daiSen(m, nx, ny + 3, no, P, mo * 0.88, "truoc", rung);
  // nghịch khí: sét tím từ ngoài đánh vào vai và hông, chừa giữa thân
  if (k >= 1 && k <= 4)
    for (const [i, [a, b]] of [
      [
        [-46, -84],
        [-9, -44],
      ],
      [
        [46, -72],
        [9, -36],
      ],
      [
        [-44, -20],
        [-8, -16],
      ],
      [
        [44, -12],
        [8, -22],
      ],
    ].entries()) {
      // prettier-ignore
      if (k === 1 && i > 1) continue;
      net(m, gay([nx + a[0], ny + a[1]], [nx + b[0], ny + b[1]], 6, 6, i * 5 + k), () => (k === 2 ? 2 : 1.3), [[0.55, TIM.trang, 255], [0.2, TIM.sang, 240], [0, TIM.vua, 180]], k === 4 ? 0.6 : 1); // prettier-ignore
    }
  // cánh sen rụng + khói nghịch khí toả thấp
  if (k >= 3)
    for (let i = 0; i < 8; i++) {
      const s = i % 2 ? 1 : -1;
      const t = (k - 3) * 0.2 + bam(i, 2) * 0.2;
      manh(m, nx + s * (18 + bam(i, 1) * 20 + t * 8), ny - 14 + t * 22, 4, i + k * 0.5, [TIM.sang, TIM.vua, TIM.vien], 250 * mo); // prettier-ignore
    }
  if (k >= 2)
    for (let i = 0; i < 7; i++) {
      const s = i % 2 ? 1 : -1;
      const [x, y, r] = [nx + s * (15 + i * 3.2 + (k - 2) * 1.2), ny - 1 - bam(i, 6) * 9 - (k - 2) * 1.5, 6 + bam(i, 7) * 3]; // prettier-ignore
      m.to((u, v) => {
        const d = hypot(u - x, (v - y) * 1.35) / r + (nhieu(u * 0.3, v * 0.3, i) - 0.5) * 0.6;
        return d < 1 ? [d < 0.5 ? TIM.vua : TIM.toi, 88 * mo] : null;
      });
    }
  // mảnh rơi quá mặt đất thì tan
  for (let y = ny + 8; y < 120; y++)
    for (let x = 0; x < 104; x++) m.data[(y * 104 + x) * 4 + 3] *= max(0, 1 - (y - ny - 7) / 9);
  return m;
}

/** KN-04 Hồn lìa xác: từ ngực người nằm, bóng hồn áo dài tách ra bay lên, sợi hồn còn nối thì đứt, tàn sáng rơi lại. */
function honLia(k) {
  const m = new Man(80, 116);
  const [nx, ny] = [40, 96];
  const mo = [0.75, 0.95, 1, 1, 1, 0.9, 0.7, 0.42, 0.18][k];
  const len = [0, 9, 19, 29, 38, 46, 52, 56, 59][k];
  const lac = 3 * sin(k * 0.9);
  // quầng lạnh quanh chỗ nằm
  net(m, cung(nx, ny - 3, 22 + k * 1.6, 7 + k * 0.4, 0, TAU), () => 1.1, [[0.4, HON.sang, 200], [0, HON.toi, 140]], mo * (k < 6 ? 1 : 0.5)); // prettier-ignore
  const [hx, hy] = [nx + lac, ny - 14 - len]; // tâm ngực hồn
  // sợi hồn: nối ngực xác với gấu áo, từ khung 5 thì đứt đôi
  const D = cong([nx, ny - 6], [nx + 7, ny - 6 - len * 0.35], [hx - 6, hy + 34], [hx, hy + 20], 40);
  const day = [[0, HON.sang, 225]];
  if (k >= 1 && k <= 4) net(m, D, (t) => 0.7 + t * 1.1, day, mo);
  if (k >= 5 && k <= 6) {
    net(m, D.slice(0, 14 - (k - 5) * 7), (t) => 1 - t * 0.7, day, mo);
    net(m, D.slice(28 + (k - 5) * 5), (t) => 0.4 + t, day, mo);
  }
  // bóng hồn: tóc búi, mặt cúi nhắm mắt, hai tay buông trong ống tay rộng, vạt áo tan thành ba dải khói
  const s0 = 0.72 + 0.28 * min(1, 0.3 + k * 0.2);
  const song = (v) => (v > 12 ? sin(v * 0.2 + k * 0.9) * (v - 12) * 0.14 : 0);
  const q = (u, v, n) => [hx + (u + song(v)) * s0, hy + v * s0, ...(n ? [1] : [])];
  const A = 215 * mo;
  for (const [i, u] of [-5, 5, 0].entries())
    net(m, Array.from({ length: 14 }, (_, j) => q(u * (1 + j * 0.03), 13 + j * (i === 2 ? 1.6 : 1.15))), (t) => 3.4 * s0 * (1 - t) + 0.2, [[0.5, HON.sang, 200], [0, HON.vua, 150]], mo); // prettier-ignore
  mang(m, [[...q(-6.5, -7)], [...q(6.5, -7)], q(7, 4), [...q(9, 17), 1], q(3, 15), [...q(0, 19), 1], q(-3, 15), [...q(-9, 17), 1], q(-7, 4)], (x, y) => (abs(x - hx - (y - hy + 7) * 0.12) < 0.8 && y < hy + 6 ? HON.toi : x < hx ? HON.trang : HON.sang), HON.toi, A, 0.9); // prettier-ignore
  for (const s of [-1, 1]) mang(m, [q(s * 5, -7), q(s * 9, -4), q(s * 11, 5), [...q(s * 12.5, 12), 1], [...q(s * 6.5, 12), 1], q(s * 6.5, 2)], s < 0 ? HON.trang : HON.sang, HON.toi, A, 0.9); // prettier-ignore
  m.to((x, y) => {
    const [u, v] = [(x - hx) / s0, (y - hy) / s0];
    const d = hypot(u, (v + 13) * 0.94);
    if (hypot(u, v + 20.5) < 2.6) return [HON.toi, A];
    if (d > 6.4) return null;
    if (v < -14.6 || (abs(u) > 4.4 && v < -8)) return [d > 5.6 ? HON.toi : HON.vua, A]; // tóc
    if (abs(abs(u) - 2.2) < 1.1 && abs(v + 11.6) < 0.6) return [HON.toi, A]; // mắt nhắm
    return [HON.trang, A];
  });
  // tàn sáng rơi ngược về phía xác
  for (let i = 0; i < 10; i++) {
    const t = (bam(i, 1) + k * 0.11) % 1;
    m.sao(nx + (bam(i, 2) - 0.5) * 44, ny - 74 + t * 70, i % 4 ? 1 : 2, HON.vua, HON.trang, 230 * mo * sin(PI * t)); // prettier-ignore
  }
  return m;
}

/** KN-05 Hồi sinh: một giọt sinh khí ngọc bích rơi xuống, chạm đất thì gợn ba vòng nước, chồi non mọc vòng quanh chân rồi hoá đốm sáng. */
function hoiSinh(k) {
  const m = new Man(92, 116);
  const [nx, ny] = [46, 96];
  const mo = [0.9, 1, 1, 1, 1, 1, 0.9, 0.55, 0.22][k];
  if (k <= 1) {
    const y = [ny - 72, ny - 26][k];
    net(m, [[nx, y - [16, 34][k]], [nx, y]], (t) => 0.3 + t * 3.8, [[0.5, NGOC.trang, 255], [0.2, NGOC.sang, 240], [0, NGOC.vua, 200]]); // prettier-ignore
    m.sao(nx - 1, y - 1, 2, NGOC.sang, 0xffffff, 255);
    net(m, cung(nx, ny, [8, 14][k], [2.6, 4.4][k], 0, TAU), () => 0.9, [
      [0, NGOC.sang, [110, 190][k]],
    ]);
    return m;
  }
  // ba vòng gợn nối nhau
  for (let i = 0; i < 3; i++) {
    const r = (k - 2) * 9 + 14 - i * 10;
    if (r < 5 || r > 42) continue;
    net(m, cung(nx, ny, r, r * 0.33, 0, TAU), () => 1.5 - r * 0.018, [[0.45, NGOC.trang, 240], [0, NGOC.vua, 200]], mo * (1 - r / 60)); // prettier-ignore
  }
  // chồi non: thân cong ra ngoài, lá đôi; mọc cao dần, hàng sau vẽ trước
  const cao = [0, 0, 0.3, 0.65, 0.92, 1, 1, 1, 1][k];
  const G = [-50, -18, 14, 46].flatMap((g) => [(g * PI) / 180, PI - (g * PI) / 180]); // chừa trước thân và sau lưng
  for (const [i, g] of G.entries()) {
    const [x, y] = [nx + cos(g) * 27, ny + sin(g) * 9];
    const h = (15 + bam(i, 3) * 9) * cao;
    const n = cos(g) * 7 * cao;
    const T = cong([x, y], [x, y - h * 0.6], [x + n, y - h]);
    net(m, T, (t) => 1.3 - t * 0.6, [[0, NGOC.toi, 250]], mo);
    for (const s of [-1, 1]) {
      const [a, b] = [x + n, y - h];
      const L = 8.5 * cao;
      mang(m, [[a, b, 1], [a + s * L * 0.55, b - L * 0.62], [a + s * L, b - L * 0.28, 1], [a + s * L * 0.5, b + L * 0.08]], (_u, v) => (v < b - L * 0.26 ? NGOC.sang : NGOC.vua), NGOC.vien, 250 * mo, 0.9); // prettier-ignore
    }
  }
  // sinh khí đi lên quanh thân
  if (k >= 3)
    for (let i = 0; i < 14; i++) {
      const t = (bam(i, 1) + (k - 3) * 0.16) % 1;
      const s = i % 2 ? 1 : -1;
      m.sao(nx + s * (15 + bam(i, 2) * 20), ny - 8 - t * 78, i % 4 ? 1 : 2, NGOC.sang, NGOC.trang, 250 * mo * sin(PI * t) ** 0.6); // prettier-ignore
    }
  if (k === 2) for (const s of [-1, 1]) bui(m, nx + s * 15, ny - 2, 6, 120, NGOC.sang);
  return m;
}

/** KN-06 Đầu thai: bánh xe luân hồi SÁU nan sáu màu quay sau lưng rồi vỡ thành cánh hoa, người bước ra từ giữa. */
function dauThai(k) {
  const m = new Man(116, 124);
  const [nx, ny] = [58, 108];
  const [x0, y0] = [nx, ny - 46];
  const mo = [0.6, 0.95, 1, 1, 1, 0.95, 0.8, 0.5, 0.2][k];
  const DAO = [0xffe088, 0xf08848, 0x78c878, 0x88a0b0, 0xa070d8, 0xe85868];
  const quay = -PI / 2 + k * 0.26;
  const R = [30, 42, 45, 45, 45, 46, 48, 50, 52][k];
  const vo = max(0, k - 4); // từ khung 5 bánh xe vỡ dần
  // vành: sáu cung sáu màu, viền vàng hai mép; vỡ thì ngắn lại
  m.to((x, y) => {
    const d = hypot(x - x0, y - y0);
    if (d > R || d < R - 9) return null;
    const t = (((atan2(y - y0, x - x0) - quay) / TAU) % 1 + 1) % 1 * 6; // prettier-ignore
    const [i, f] = [floor(t), t % 1];
    if (abs(f - 0.5) > 0.47 - vo * 0.11) return null;
    if (d > R - 1.6 || d < R - 7.6) return [KIM.trang, 235 * mo];
    // hoa văn: mỗi cung một hàng khấc
    return [floor(f * 9) % 2 ? DAO[i] : KIM.toi, (floor(f * 9) % 2 ? 235 : 190) * mo];
  });
  // nan: nét đôi từ ngoài vào, dừng ở mép thân người
  if (k <= 5)
    for (let i = 0; i < 6; i++) {
      const g = quay + (i / 6) * TAU;
      const trong = k === 5 ? 34 : 19;
      net(m, [doi(x0, y0, g, R - 8), doi(x0, y0, g, trong)], (t) => 1.9 - t * 0.9, [[0.45, KIM.trang, 245], [0, KIM.vua, 215]], mo); // prettier-ignore
      const [a, b] = doi(x0, y0, g, trong + 1);
      m.to((u, v) => (hypot(u - a, v - b) < 2.6 ? [DAO[i], 250 * mo] : null));
    }
  sauLung(m, nx, ny);
  // cánh hoa: vỡ ra từ vành, lả tả rơi
  if (k >= 4)
    for (let i = 0; i < 20; i++) {
      const g = (i / 20) * TAU + bam(i, 1) * 0.3;
      const t = (k - 4) * 0.22;
      const r = R - 4 + t * 5 * bam(i, 2);
      const [a, b] = doi(x0, y0, g + t * 0.4, r);
      const [u, v] = [kep(a, 5, 111), min(ny + 6, b + t * t * 34)];
      manh(m, u, v, 3.8, i * 1.3 + k * 0.6, [i % 3 ? HONG.sang : HONG.trang, HONG.vua, HONG.toi], 250 * min(1, mo + 0.1)); // prettier-ignore
    }
  // bệ mây hồng dưới chân lúc bước ra
  const e = em(1, 4, k);
  if (e > 0) net(m, cung(nx, ny + 2, 14 + e * 14, 4 + e * 3, 0, TAU), () => 1.4, [[0.4, HONG.trang, 235], [0, HONG.vua, 190]], mo); // prettier-ignore
  return m;
}

const the = (w, h, so_khung, neo, ms, ve, ten, y) => ({
  w,
  h,
  so_khung,
  neo,
  ms,
  khung: ve,
  ten,
  ngay: "2026-12-25",
  chu_thich: `${ten}: ${y}`,
  dong_tac: [{ ten: "Một lượt", khung: so_khung, ms, lap: false }],
});
export const KHOANH_KHAC_NHAN_VAT = {
  "KN-01": the(72, 108, 8, [36, 92], 80, lenTang, "Khoảnh khắc: lên tầng", "hai dải chân khí xoắn ốc từ chân lên đỉnh đầu, vòng sáng đi lên cùng rồi nở thành bảy tia"), // prettier-ignore
  "KN-02": the(120, 148, 9, [60, 128], 110, dotPha, "Khoảnh khắc: đột phá thành công", "linh khí tụ về đan điền rồi bừng nổ, đài sen vàng nở dưới chân, vầng đạo sau đầu, hai cột sáng kẹp hai bên"), // prettier-ignore
  "KN-03": the(104, 120, 8, [52, 102], 100, phaBai, "Khoảnh khắc: đột phá thất bại", "vầng đạo và đài sen vừa chớm thì ngả tím, nghịch khí đánh vào, vầng đạo vỡ sáu mảnh rơi, cánh sen rụng"), // prettier-ignore
  "KN-04": the(80, 116, 9, [40, 96], 130, honLia, "Khoảnh khắc: hồn lìa xác", "từ người nằm, bóng hồn áo dài tách ra bay lên, sợi hồn nối với xác căng ra rồi đứt"), // prettier-ignore
  "KN-05": the(92, 116, 9, [46, 96], 100, hoiSinh, "Khoảnh khắc: hồi sinh", "giọt sinh khí ngọc bích rơi xuống chân, gợn ba vòng nước, tám chồi non mọc hai bên rồi hoá đốm sáng"), // prettier-ignore
  "KN-06": the(116, 124, 9, [58, 108], 110, dauThai, "Khoảnh khắc: đầu thai", "bánh xe luân hồi sáu nan sáu màu quay sau lưng rồi vỡ thành cánh hoa, người bước ra từ giữa"), // prettier-ignore
  "KN-07": the(84, 112, 8, [42, 94], 90, vaoCong, "Khoảnh khắc: đi vào cổng", "tơ sáng dệt thành kén quanh người, kén khép dần thành một khe sáng đứng rồi chụm lại một điểm và tắt"), // prettier-ignore
  "KN-08": the(100, 114, 8, [50, 94], 90, buocRa, "Khoảnh khắc: bước ra khỏi cổng", "một khe sáng hé ra, hai vạt màn sáng vén sang hai bên, người bước ra, gợn sáng lan trước mũi chân"), // prettier-ignore
  "KN-09": the(72, 104, 8, [36, 88], 80, nhatTim, "Khoảnh khắc: nhặt đồ hiếm (tím)", "viên tinh thạch tím bật khỏi mặt đất, lượn lên trên đầu, loé bốn cánh sao rồi rã thành bụi sáng"), // prettier-ignore
  "KN-10": the(108, 128, 9, [54, 106], 100, nhatCam, "Khoảnh khắc: nhặt đồ hiếm (cam)", "bảo châu cam bay lên đỉnh đầu, sau lưng xoè quạt hào quang mười một tia, hai dải lụa vàng tung sang hai bên"), // prettier-ignore
  "KN-11": the(64, 100, 8, [32, 86], 90, nhanViec, "Khoảnh khắc: nhận nhiệm vụ", "cuộn trục rơi xuống trên đầu, mở ngang, nét mực hiện dần, cuộn lại rồi bay vào ngực áo"), // prettier-ignore
  "KN-12": the(64, 120, 8, [32, 106], 90, traViec, "Khoảnh khắc: trả nhiệm vụ", "tờ trục treo đứng, ấn son đóng xuống để lại dấu đỏ có nét đánh dấu xong, tờ trục hoá sao vàng"), // prettier-ignore
};
