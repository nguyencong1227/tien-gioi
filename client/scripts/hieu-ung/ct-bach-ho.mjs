// Hiệu ứng CHIÊU TRÙM lô 17 (#2894, mục 100.4): sáu chiêu của Bạch Sát Hổ Vương (nanh thép, lông trắng chót đen, tre rừng, trăng máu). Không vẽ thân trùm, không vẽ chữ.
// Cố ý khác Hổ Hoàng Tàn Hồn (CT-85..88: vằn hổ, mắt hổ): ở đây là hàm nanh, chong chóng vết cào, rừng tre rạp, bờm lông dựng.
import { LIET_SAT_139 } from "./ct-chuan-139.mjs";
import { Man, bam, cong, doi, net } from "./but.mjs";
import { DO, bui, khungHuong, manh, the, xenLan, xenNon, xenTron } from "./ct-but.mjs";

const { PI, abs, atan2, cos, floor, hypot, max, min, sin } = Math;
const TAU = PI * 2;
const N = { trang: 0xffffff, sang: 0xe8ecf4, vua: 0xa8b4c8, toi: 0x5c6880, vien: 0x181c2c };
const M = { sang: 0xff8070, vua: 0xd02438, toi: 0x781028, vien: 0x30081c };
const T = { trang: 0xe8f8b0, sang: 0x98d060, vua: 0x4c9048, toi: 0x205038, vien: 0x0c2820 };

/** CT-118 Mãnh Hổ Phác Sát: BỘ HÀM khổng lồ hai bên đường lao, hai hàng nanh cong há ra rồi ngoạm lại trước mũi trùm, nước dãi gió kéo sau. */
function hamNanh(k) {
  const m = new Man(210, 92);
  const [nx, ny] = [164, 46];
  const mo = [0.8, 1, 1, 1, 1, 1, 0.65, 0.25][k];
  const ho = [40, 40, 36, 22, 34, 24, 24, 26][k]; // nửa khoảng hở của lợi hàm
  for (const s of [-1, 1]) {
    // xương hàm: cung từ sau lưng vòng ra trước mũi
    const H = cong([nx - 74, ny + s * 30], [nx - 40, ny + s * (ho + 6)], [nx + 2, ny + s * (ho + 5)], [nx + 33, ny + s * (ho * 0.6 + 2)], 40); // prettier-ignore
    net(m, H, (t) => 5.4 * sin(PI * (0.08 + t * 0.8)) ** 0.6, [[0.5, M.sang, 245], [0.2, M.vua, 245], [0, M.vien, 245]], mo); // prettier-ignore
    // nanh: sáu chiếc, chiếc thứ hai từ mũi là nanh chính
    for (let i = 0; i < 6; i++) {
      const [x, y] = H[39 - i * 5];
      const dai = [10, 21, 11, 10, 9, 8][i] * (ho < 26 ? 0.92 : 1);
      const r = i === 1 ? 4.6 : 3;
      const d = [x + (i === 1 ? 5 : 2), y - s * dai];
      net(m, cong([x, y], [x + 4, y - s * dai * 0.5], d, undefined, 12), (t) => r * (1 - t) ** 0.7 + 1.3, [[0, N.vien, 250]], mo); // prettier-ignore
      net(m, cong([x, y], [x + 4, y - s * dai * 0.5], d, undefined, 12), (t) => r * (1 - t) ** 0.7 + 0.2, [[0.4, N.trang, 255], [0, N.vua, 255]], mo); // prettier-ignore
    }
    for (let i = 0; i < 4; i++) {
      const y = ny + s * (40 - i * 8);
      const x1 = nx - 60 - i * 7 - ((k * 11 + i * 5) % 16);
      net(m, [[max(3, x1 - 64), y], [x1, y]], (t) => 1.8 * t + 0.2, [[0.4, N.trang, 230], [0, N.vua, 200]], mo); // prettier-ignore
    }
  }
  // ngoạm: tia lửa thép chỗ nanh gặp nhau
  if (k === 3 || k === 5)
    for (let i = 0; i < 9; i++) m.sao(...doi(nx + 28, ny, -1.6 + i * 0.4, 5 + bam(i, k) * 6), i % 2 ? 2 : 3, 0xffe090, 0xffffff, 255); // prettier-ignore
  return xenLan(m, [nx, ny], 89);
}

/** CT-119 Bạch Hổ Liệt Sát: CHONG CHÓNG bảy vết cào, mỗi vết ba rạch cong từ trong ra ngoài, xoay một nhịp rồi rỉ máu. */
function chongChong(k) {
  const m = new Man(242, 242);
  const [nx, ny] = [121, 121];
  // vẽ đặc, nhân độ mờ một lần ở cuối để các lớp không cộng dồn
  const nhat = [1, 1, 1, 0.6, 0.24][k];
  const R = [62, 96, 118, 118, 118][k];
  const q = k * 0.22;
  m.to((x, y) => {
    const r = hypot(x - nx, y - ny);
    if (r < 35.5 || r > R) return null;
    return r > R - 1.8 ? [N.trang, 215] : [N.toi, 70];
  });
  for (let i = 0; i < 7; i++)
    for (const j of [-1, 0, 1]) {
      const g = (i / 7) * TAU + q + j * 0.14;
      const [r0, r1] = [40 + abs(j) * 5, R - 5 - abs(j) * 9];
      if (r1 - r0 < 8) continue;
      const D = Array.from({ length: 30 }, (_, n) => {
        const t = n / 29;
        return doi(nx, ny, g + 0.85 * t ** 1.3, r0 + (r1 - r0) * t);
      });
      const be = (t) => (j ? 2.5 : 3.7) * sin(PI * (0.04 + t * 0.92)) ** 0.8;
      net(m, D, (t) => be(t) + 1.1, [[0, N.vien, 235]]);
      net(m, D, be, k < 2 ? [[0.35, N.trang, 255], [0, N.vua, 250]] : [[0.5, M.sang, 255], [0, M.vua, 250]]); // prettier-ignore
      // rỉ máu dọc mép dưới
      if (k >= 2)
        for (const t of [9, 17, 24]) {
          const [x, y] = D[t];
          net(m, [[x, y], [x, y + 4 + (k - 2) * 3 + bam(i, t, j + 2) * 3]], (u) => 0.8 + u * 0.6, [[0, M.toi, 240]]); // prettier-ignore
        }
    }
  for (let i = 3; i < m.data.length; i += 4) m.data[i] *= nhat;
  for (let y = 0; y < m.h; y++)
    for (let x = 0; x < m.w; x++)
      if (hypot(x + 0.5 - nx, y + 0.5 - ny) < 35) m.data[(y * m.w + x) * 4 + 3] = 0;
  return xenTron(m, [nx, ny], 119);
}

/** CT-120 Hổ Khiếu Sơn Lâm: RỪNG TRE mọc ba hàng trong nón, tiếng gầm quét qua thì từng hàng rạp ra xa, lá tre bay như mưa ngang. */
function rungTre(k, huong = "phai") {
  const K = khungHuong(huong, 166, 284, [3, 142]); // đánh lên / xuống: nón theo hướng đòn, tre vẫn mọc thẳng
  const m = new Man(K.w, K.h);
  const [nx, ny] = K.neo;
  const len = huong === "len";
  const mo = [0.9, 1, 1, 0.75, 0.28][k];
  const song = [36, 84, 132, 158, 158][k]; // mép sóng gầm
  m.to((x, y) => {
    const r = hypot(x - nx, y - ny);
    if (r > 158) return null;
    if (abs(r - song) < 2.2) return [T.trang, 225 * mo];
    if (r < song && r > song - 34) return [T.sang, (118 - (song - r) * 2.6) * mo];
    return r > 20 && k < 4 ? [T.toi, 58 * mo] : null;
  });
  const C = [];
  for (const [r, n] of [
    [52, 4],
    [92, 6],
    [len ? 122 : 132, 8], // đánh lên: hàng ngoài lùi vào để ngọn tre không lấn khỏi nón
  ])
    // prettier-ignore
    for (let i = 0; i < n; i++) C.push([...doi(nx, ny, K.g + ((i + 0.5) / n - 0.5) * 104 * DO, r), r]);
  C.sort((a, b) => a[1] - b[1]);
  for (const [x, y, r] of C) {
    const rap = min(1, max(0, (song - r + 14) / 40)); // 0 đứng thẳng .. 1 rạp hẳn
    const g = atan2(y - ny, x - nx);
    const dai = 34;
    const ngon = [x + cos(g) * dai * 0.8 * rap, y + sin(g) * dai * (len ? 0.4 : 0.8) * rap - dai * (1 - rap * 0.78)]; // prettier-ignore
    const gua = [x + cos(g) * dai * 0.2 * rap, y - dai * 0.55 * (1 - rap * 0.5)];
    const D = cong([x, y], gua, ngon, undefined, 24);
    net(m, D, (t) => 2.9 - t * 1.2, [[0, T.vien, 235]], mo);
    net(m, D, (t) => 1.8 - t * 0.9, [[0.3, T.sang, 250], [0, T.vua, 250]], mo); // prettier-ignore
    for (const t of [6, 12, 18]) for (const d of [0, 1]) m.phu(D[t][0] + d, D[t][1], T.trang, 255 * mo); // prettier-ignore
    // chùm lá ở ngọn, tạt theo gió
    for (let j = 0; j < 4; j++) {
      const h = (rap > 0.5 ? g : -PI / 2) + (j - 1.5) * 0.55 * (1.3 - rap * 0.6);
      const [u, v] = D[17 + j * 2];
      net(m, [[u, v], doi(u, v, h, 9)], (t) => 1.9 * sin(PI * (0.2 + t * 0.75)), [[0.3, j % 2 ? T.sang : T.vua, 250], [0, T.toi, 245]], mo); // prettier-ignore
    }
  }
  if (k >= 1)
    for (let i = 0; i < 16; i++) {
      const g = K.g + (((i * 0.618) % 1) - 0.5) * 108 * DO;
      const r = 30 + ((bam(i, 3) * 110 + k * 26) % 118);
      const [x, y] = doi(nx, ny, g, r);
      net(m, [doi(x, y, g + PI, 4), doi(x, y, g + 0.3, 4)], (t) => 1.6 * sin(PI * t) + 0.2, [[0.3, T.trang, 255], [0, T.vua, 245]], mo); // prettier-ignore
    }
  return xenNon(m, [nx, ny], 158.5, PI / 3, K.g);
}

/** CT-121 Hổ uy trấn sơn: BỜM LÔNG trắng chót đen dựng sau lưng và hai bên như cổ áo lông, hở phía trước, sóng dựng chạy ngang. */
function bomLong(k) {
  const m = new Man(118, 116);
  const [nx, ny] = [59, 72];
  const mo = [0.7, 1, 1, 1, 1, 1, 0.5, 0.16][k];
  const no = [0.6, 0.9, 1, 1, 1, 1, 1, 1][k];
  const p = ((k - 2) / 4) * TAU;
  const L = [];
  for (const [vong, so] of [
    [0, 30],
    [1, 26],
  ])
    // prettier-ignore
    for (let i = 0; i < so; i++) L.push([((i + vong * 0.5) / so) * TAU, vong]);
  L.sort((a, b) => sin(a[0]) - sin(b[0]));
  for (const [g, vong] of L) {
    const [c, s] = [cos(g), sin(g)];
    if (s > 0.45) continue; // hở phía trước như cổ áo lông, thấy chân trùm
    const [x, y] = [nx + c * (37 - vong * 5) * no, ny + s * (17 - vong * 3) * no];
    const dung = 0.78 + 0.22 * cos(g * 2 - p);
    const dai = (s > 0 ? 17 - s * 5 : 17 - s * 33) * dung * no * (vong ? 0.8 : 1);
    const d = [x + c * 11 * dung, y - dai + max(0, s) * 9];
    const D = cong([x, y], [x + c * 7, y - dai * 0.35], d, undefined, 14);
    net(m, D, (t) => 4.4 * (1 - t) ** 0.75 + 0.9, [[0, N.vien, 240]], mo);
    net(m, D, (t) => 3.6 * (1 - t) ** 0.75, [[0.5, N.trang, 255], [0, vong ? N.vua : N.sang, 255]], mo); // prettier-ignore
    net(m, D.slice(10), () => 1, [[0, N.vien, 255]], mo);
  }
  return m;
}

/** CT-122 Yêu huyết tái sinh: VẦNG TRĂNG khuyết treo sau lưng, máu rỉ vào làm đầy dần lòng trăng, mặt máu sóng sánh; đầy rồi loé đỏ. */
function trangMau(k) {
  const m = new Man(116, 118);
  const [nx, ny] = [58, 58];
  const mo = [0.7, 1, 1, 1, 1, 1, 0.75, 0.26][k];
  const p = ((k - 2) / 4) * TAU;
  const muc = [34, 21, 8, 8, 8, 8, -40, -40][k]; // mặt máu so với tâm
  const R = 37;
  for (const r of [R + 9, R + 5])
    m.to((x, y) => (abs(hypot(x - nx, y - ny) - r - (r > R + 6 ? 1.4 * cos(p) : 0)) < 0.8 ? [M.sang, (r > R + 6 ? 150 : 205) * mo] : null)); // prettier-ignore
  m.to((x, y) => {
    const [u, v] = [x - nx, y - ny];
    const r = hypot(u, v);
    if (r > R) return null;
    if (r > R - 1.6) return [N.vien, 250 * mo];
    const mat = muc + 3 * sin(u * 0.16 - p) + 1.2 * sin(u * 0.31 + p);
    // trăng khuyết trắng ôm bên trái, lòng trăng tối
    const khuyet = hypot(u - 15, v + 7) > R - 8;
    const lom = [[-26, 8, 4], [-20, 22, 3], [-28, -6, 2.5], [-8, 30, 3]].some(([a, b, c]) => hypot(u - a, v - b) < c); // prettier-ignore
    if (v > mat) {
      if (v < mat + 2) return [M.sang, 255 * mo];
      const bot = hypot(u + 9, v - 22) < 2.4 || hypot(u - 14, v - 15) < 1.8;
      return [bot ? M.sang : khuyet ? M.vua : v > mat + 14 ? M.toi : 0xa81830, 250 * mo];
    }
    return khuyet ? [lom ? N.vua : r > R - 5 ? N.sang : N.trang, 255 * mo] : [M.vien, 100 * mo];
  });
  // ba dòng máu rỉ từ mép trên xuống mặt máu
  if (k >= 1 && k <= 5)
    for (const [i, u] of [-4, 9, 21].entries()) {
      const y0 = ny - Math.sqrt(R * R - u * u) - 2;
      const t = (((k - 2) / 4 + i / 3) % 1 + 1) % 1; // prettier-ignore
      net(
        m,
        [
          [nx + u, y0],
          [nx + u, y0 + 9],
        ],
        () => 1.4,
        [[0, M.vua, 250]],
        mo,
      );
      const y = y0 + 8 + t * (ny + muc - y0 - 10);
      net(m, [[nx + u, y - 6], [nx + u, y]], (q) => 0.4 + q * 2, [[0.4, M.sang, 255], [0, M.vua, 255]], mo); // prettier-ignore
    }
  if (k >= 6) for (let i = 0; i < 16; i++) m.sao(...doi(nx, ny, i * 0.393, 45 + (k - 6) * 5 + bam(i, 1) * 5), i % 2 ? 1 : 3, M.sang, 0xffffff, 250 * mo); // prettier-ignore
  return m;
}

/** Bạch Ngạch Hổ rình bước sang phải: w lông, k vằn, b bụng, m mắt. */
const HO = [
  "............................kk....kk....",
  "kkk........................kwwk..kwwk...",
  "kwwk.......................wwwwwwwwww...",
  ".kwwk.....................wwkwwkkwwkwww.",
  "..kkw.....................wwwwwkkwwwwww.",
  "...wwk...................wwwwwwwwwmmwwww",
  "...wwk..wwkkwwwkkwwwkkw..kkwwwwwwkkwwwkk",
  "...kkwwwwwkkwwwkkwwwkkwwwwkkwwwwwwwwwwkk",
  "....wwwwwwkkwwwkkwwwkkwwwwwwwkkwwwbbbbb.",
  "....wwkkwwkkwwwkkwwwkkwwkkwwwwkkwbkkkb..",
  "....wwkkwwwkwwwwkwwwwkwwkkwwwwwwwbbbb...",
  "....wwwwwwwwwwwwwwwwwwwwwwwwwwwww.......",
  "....wwwkkwwbbbbbbbbbbbwwkkwwwwww........",
  "...wwwwkkw..bbbbbbbb...wkkwwwwww........",
  "...wwwwww..............wwwwwwwwww.......",
  "..wwkkww...............wwkk..wwww.......",
  "..wwkkw................wwkk...wwww......",
  ".wwwww.................wwww....wwww.....",
  ".wwww..................wwww.....wwww....",
  "..wwwww.................wwwww....wwwbw..",
];
/** CT-123 Gọi bầy Bạch Ngạch: hai bụi CỎ LAU rung, đuôi vằn ve vẩy trên ngọn cỏ, rồi HAI bạch hổ rẽ cỏ bước ra hai phía. */
function bayHo(k) {
  const m = new Man(120, 74);
  const [nx, ny] = [60, 50];
  const mo = [0.8, 1, 1, 1, 1, 1, 0.65, 0.26][k];
  const ra = [0, 0, 0, 5, 9, 12, 13, 13][k];
  for (const s of [-1, 1]) {
    // hổ: phần còn trong cỏ thì bị cỏ che
    if (k >= 3) {
      const [w, h] = [HO[0].length, HO.length];
      const C = { w: N.trang, k: N.vien, b: N.sang, m: 0xffc030 };
      const x0 = nx + s * (5 + ra) - (s < 0 ? w : 0);
      const y0 = ny - 11;
      const co = (u, v) => (HO[v]?.[u] ?? ".") !== ".";
      for (let v = -1; v <= h; v++)
        for (let u = -1; u <= w; u++) {
          const x = x0 + (s < 0 ? w - 1 - u : u);
          if (abs(x - nx) < 8) continue;
          if (co(u, v)) m.phu(x, y0 + v, C[HO[v][u]], 255 * mo);
          else if (co(u - 1, v) || co(u + 1, v) || co(u, v - 1) || co(u, v + 1)) m.phu(x, y0 + v, N.vien, 255 * mo); // prettier-ignore
        }
    }
    // đuôi ve vẩy
    if (k < 4) {
      const lac = sin(k * 2 + s) * 5;
      const D = cong([nx + s * 14, ny + 4], [nx + s * 12, ny - 18], [nx + s * 18 + lac, ny - 30], undefined, 18); // prettier-ignore
      net(m, D, () => 2.6, [[0, N.vien, 245]], mo);
      D.forEach((q, i) => net(m, [q, [q[0], q[1] + 0.6]], () => 1.5, [[0, floor(i / 3) % 2 ? N.vien : N.trang, 255]], mo)); // prettier-ignore
    }
  }
  // cỏ lau: hai bụi, ngả theo chiều hổ rẽ ra
  for (let i = 0; i < 34; i++) {
    const u = (i / 33) * 2 - 1;
    const x = nx + u * 16;
    const cao = 15 + bam(i, 4) * 15;
    const nga = u * 5 + sin(k * 1.9 + i) * 2.4 + (k >= 3 && k < 6 ? Math.sign(u) * 6 : 0);
    const y = ny + 8 + bam(i, 6) * 5;
    net(m, cong([x, y], [x, y - cao * 0.6], [x + nga, y - cao], undefined, 12), (t) => 1.7 * (1 - t) + 0.3, [[0.4, i % 3 ? T.sang : T.trang, 250], [0, i % 2 ? T.vua : T.toi, 245]], mo); // prettier-ignore
    if (i % 4 === 1) net(m, [[x + nga, y - cao + 1], [x + nga * 1.3, y - cao - 6]], (t) => 1.7 * sin(PI * (0.2 + t * 0.7)), [[0.3, 0xf4e8c8, 250], [0, 0xb89868, 245]], mo); // prettier-ignore
  }
  if (k >= 3) for (let i = 0; i < 8; i++) manh(m, nx + (bam(i, 1) - 0.5) * 70, ny - 8 - bam(i, k) * 26, 2.6, i + k, [T.trang, T.vua, null], 250 * mo); // prettier-ignore
  if (k === 0) for (const s of [-1, 1]) bui(m, nx + s * 14, ny + 9, 8, 100, 0xc0c8a0);
  return m;
}

const HV = "bach_sat_ho_vuong";
const TEN = "Bạch Sát Hổ Vương";
export const CT_BACH_HO = {
  "CT-118": the(HV, "phac_sat", 210, 92, 8, [164, 46], hamNanh, `${TEN}: Mãnh Hổ Phác Sát (charge)`, "bộ hàm khổng lồ hai bên đường lao, hai hàng nanh thép há ra rồi ngoạm lại trước mũi trùm", { bam: true }), // prettier-ignore
  "CT-119": the(HV, "liet_sat", 242, 242, 5, [121, 121], chongChong, `${TEN}: Bạch Hổ Liệt Sát (ring)`, "chong chóng bảy vết cào ba rạch xoay một nhịp, trắng thép rồi đỏ và rỉ máu (vẽ nửa cỡ)", { ti_le: 2, u: LIET_SAT_139 }), // prettier-ignore
  "CT-120": the(HV, "ho_khieu", 166, 284, 5, [3, 142], rungTre, `${TEN}: Hổ Khiếu Sơn Lâm (cone)`, "rừng tre ba hàng trong nón, sóng gầm quét tới đâu tre rạp tới đó, lá bay ngang", { doc: true }), // prettier-ignore
  "CT-121": the(HV, "ho_uy", 118, 116, 8, [59, 72], bomLong, `${TEN}: Hổ uy trấn sơn (buff)`, "bờm lông trắng chót đen dựng sau lưng và hai bên như cổ áo lông, sóng dựng chạy ngang", { bam: true, pha: { lap: [2, 5] } }), // prettier-ignore
  "CT-122": the(HV, "yeu_huyet_tai_sinh", 116, 118, 8, [58, 58], trangMau, `${TEN}: Yêu huyết tái sinh (heal)`, "vầng trăng khuyết, máu rỉ vào làm đầy lòng trăng, mặt máu sóng sánh, đầy thì loé đỏ", { pha: { lap: [2, 5] } }), // prettier-ignore
  "CT-123": the(HV, "goi_bay_ho", 120, 74, 8, [60, 50], bayHo, `${TEN}: Gọi bầy Bạch Ngạch (summon)`, "bụi cỏ lau rung, hai đuôi vằn ve vẩy, rồi hai bạch hổ rẽ cỏ bước ra hai phía"), // prettier-ignore
};
