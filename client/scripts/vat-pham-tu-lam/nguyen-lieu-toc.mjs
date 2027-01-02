// Mười tám nguyên liệu của năm tộc yêu (#3848): Hồ, Xà, Hổ, Viên, Hùng. Thay "icon tạm bằng mã" ở nhánh `drawItemIcon`. CHỜ NGƯỜI DÙNG TICK thì mới vào game.
// Khung 24x24, sáng từ trên-trái, bóng đổ dưới chân, viền tối 1 px như các icon tự làm khác. Bốn túi mật và ba tấm da phải khác nhau ngay ở DÁNG, không chỉ ở màu.

const { abs, cos, floor, hypot, max, min, PI, round, sin, sqrt } = Math;
/** Dải màu năm bậc từ tối tới sáng; `l` trong khoảng -1..1. */
const bac = (l) => (l > 0.86 ? 4 : l > 0.48 ? 3 : l > 0.06 ? 2 : l > -0.38 ? 1 : 0);

/** Tô mọi điểm mà `f(x, y)` trả `[dải màu, độ sáng]`; trả null thì bỏ qua. */
function to(s, f) {
  for (let y = 1; y < 23; y++)
    for (let x = 1; x < 23; x++) {
      const r = f(x, y);
      if (r) s.set(x, y, r[0][bac(r[1])]);
    }
}
/** Khối tròn: `S` là dải màu hoặc hàm `(a, b)` theo toạ độ chuẩn hoá; `thon` > 0 là đầu trên nhọn lại. */
function cau(s, cx, cy, rx, ry, S, thon = 0) {
  to(s, (x, y) => {
    const b = (y - cy) / ry;
    const a = (x - cx) / rx / max(0.12, 1 + thon * b);
    const d = a * a + b * b;
    if (d > 1) return null;
    const l = -0.5 * a - 0.62 * b + 0.6 * sqrt(1 - d);
    // vệt hắt ở mép dưới-phải cho khối tròn
    return [typeof S === "function" ? S(a, b, x, y) : S, d > 0.78 && a + b > 1 ? l + 0.42 : l];
  });
}
/** Ống theo đường gấp khúc `ds` = [x, y, bán kính]; `S` là dải màu hoặc hàm `(t, k)` với t dọc ống 0..1, k ngang -1..1. */
function ong(s, ds, S) {
  const dai = ds.slice(1).map((p, i) => hypot(p[0] - ds[i][0], p[1] - ds[i][1]));
  const tong = dai.reduce((a, b) => a + b, 0);
  to(s, (x, y) => {
    let hay = null;
    let qua = 0;
    dai.forEach((L, i) => {
      const [p, q] = [ds[i], ds[i + 1]];
      const [ux, uy] = [(q[0] - p[0]) / L, (q[1] - p[1]) / L];
      const t = min(L, max(0, (x - p[0]) * ux + (y - p[1]) * uy));
      const [dx, dy] = [x - p[0] - ux * t, y - p[1] - uy * t];
      const r = p[2] + ((q[2] - p[2]) * t) / L;
      const d = hypot(dx, dy) / r;
      if (d <= 1 && (!hay || d < hay.d)) hay = { d, t: (qua + t) / tong, k: (dx * -uy + dy * ux) / r, dx: dx / r, dy: dy / r }; // prettier-ignore
      qua += L;
    });
    if (!hay) return null;
    const l = -0.55 * hay.dx - 0.68 * hay.dy + 0.55 * sqrt(max(0, 1 - hay.d * hay.d));
    return [typeof S === "function" ? S(hay.t, hay.k, x, y) : S, l];
  });
}
/** Lưới chữ: mỗi chữ một màu trong `C`, dấu chấm là trống. */
const luoi = (s, x, y, hang, C) =>
  hang.forEach((g, j) => [...g].forEach((c, i) => c !== "." && s.set(x + i, y + j, C[c])));
const diem = (s, mau, ds) => ds.forEach(([x, y]) => s.set(x, y, mau));
/** Viền tối 1 px quanh nét đặc (bóng đổ mờ không tính). */
function vien(s, muc) {
  const dac = (x, y) =>
    x >= 0 && y >= 0 && x < 24 && y < 24 && s.data[(y * 24 + x) * 4 + 3] === 255;
  const o = [];
  for (let y = 0; y < 24; y++)
    for (let x = 0; x < 24; x++)
      if (!dac(x, y) && (dac(x - 1, y) || dac(x + 1, y) || dac(x, y - 1) || dac(x, y + 1)))
        o.push([x, y]);
  for (const [x, y] of o) s.set(x, y, muc);
}

const DAY = [0x5c1418, 0x8c2420, 0xb83428, 0xdc5038, 0xf88860]; // dây đỏ
const THUNG = [0x4c2c14, 0x744820, 0x9c6830, 0xc08c48, 0xe0b470]; // dây gai
const NGA = [0x8c7448, 0xb89c68, 0xdcc894, 0xf4e8c4, 0xfffcec];

/** Tấm da trải: nửa bề rộng từng hàng từ `y0`; `hoa(u, y)` trả dải màu, u = -1..1 ngang thân. */
function tamDa(s, y0, rong, hoa) {
  rong.forEach(([trai, phai], j) => {
    for (let x = trai; x <= phai; x++) {
      const u = (x - 11.5) / max(1, (phai - trai) / 2);
      const l = 0.44 - u * 0.5 - (j / rong.length) * 0.35 + (x === trai ? 0.3 : x === phai ? -0.5 : 0); // prettier-ignore
      s.set(x, y0 + j, hoa(u, y0 + j, x)[bac(l)]);
    }
  });
}

const HINH = {
  // ---- Hồ tộc ----
  da_ho_lam_hai: {
    muc: 0x38344c,
    // tấm da treo: đầu cáo hai tai nhọn mắt khép, bốn chân mềm rũ, sống lưng hồng, đuôi xù chóp hồng vắt sang phải
    ve(s) {
      const B = [0x7480a0, 0x98a4c0, 0xbcc8dc, 0xdce4f0, 0xffffff];
      const H = [0xa04c70, 0xc86c8c, 0xe490a8, 0xf8b8c8, 0xffdce4];
      ong(s, [[10, 17, 1.6], [13, 20, 2], [17, 19.4, 2.5], [20, 16.4, 1.9], [20.6, 14, 0.8]], (t) => (t > 0.7 ? H : B)); // prettier-ignore
      tamDa(s, 8, [[7, 12], [4, 15], [2, 17], [1, 18], [1, 18], [5, 14], [6, 13], [6, 13], [5, 14], [3, 15], [2, 14], [2, 6]], (u, y, x) => (abs(x - 9.5) < 1 && y > 9 && y < 18 && (x + y) % 3 ? H : B)); // prettier-ignore
      luoi(s, 5, 1, ["a.......b", "aa.....bb", "ahb...bhc", "abbaabbbc", "abbbbbbcc", ".oobbooc.", "..bbbcc..", "...nnc..."], { a: 0xffffff, b: 0xdce4f0, c: 0x98a4c0, h: 0xe490a8, o: 0x585878, n: 0x38344c }); // prettier-ignore
    },
  },
  mat_ho: {
    muc: 0x2c3010,
    // túi mật vàng xanh thuôn dài treo trên sợi dây, một chiếc đuôi cáo đỏ chóp trắng vắt phía sau
    ve(s) {
      const M = [0x54601c, 0x788428, 0xa0ac38, 0xccd458, 0xf4f8a8];
      const C = [0x842c18, 0xb4441c, 0xdc6428, 0xf48c40, 0xffbc78];
      const W = [0xb8a8a0, 0xd8ccc4, 0xf0e8e0, 0xffffff, 0xffffff];
      ong(s, [[9, 19.4, 1.6], [14, 19, 2.6], [18, 15.4, 3.4], [18.6, 10.4, 3.2], [17.4, 6.4, 2.2], [15.4, 3.4, 0.8]], (t, k) => (t > 0.74 + 0.05 * cos(k * 6) ? W : C)); // prettier-ignore
      to(s, (x, y) => (hypot((x - 8.4) / 6.1, (y - 13.4) / 7.6) < 1 && y > 6 ? [[0x2c3010, 0x2c3010, 0x2c3010, 0x2c3010, 0x2c3010], 0] : null)); // prettier-ignore
      cau(s, 8.4, 14, 5.2, 6.4, M, 0.42);
      ong(s, [[8.4, 8, 1.2], [8.8, 5, 1]], M); // prettier-ignore
      ong(s, [[7, 6.6, 0.9], [10.4, 6.6, 0.9]], THUNG); // prettier-ignore
      ong(s, [[8.6, 4, 0.8], [7.4, 2.4, 0.6], [10.4, 1.8, 0.6], [9.6, 4, 0.6]], THUNG); // prettier-ignore
      diem(s, 0xffffff, [[6, 12], [6, 13], [6, 11]]); // prettier-ignore
    },
  },
  chau_mi_ho: {
    muc: 0x481c40,
    // con ngươi cáo hoá châu: khe dọc tối giữa quầng hồng tía, hai dải mị khí như đuôi cáo ôm lấy
    ve(s) {
      const C = [0x702c64, 0xa04888, 0xcc74ac, 0xeca4cc, 0xffe4f4];
      const K = [0xa868b0, 0xc88ccc, 0xe0b0e0, 0xf4d4f4, 0xffffff];
      ong(s, [[17, 20, 0.8], [20, 16, 1.4], [20.4, 10, 1.3], [18, 4.4, 0.7]], K); // prettier-ignore
      ong(s, [[6, 20, 0.8], [2.8, 15, 1.5], [3, 9, 1.3], [6, 4, 0.7]], K); // prettier-ignore
      cau(s, 11.7, 12, 7.4, 7.4, C);
      for (let y = 7; y <= 17; y++) {
        const r = y < 9 || y > 15 ? 0 : 1;
        for (let x = 12 - r; x <= 12 + (r ? 0 : 0); x++) s.set(x, y, 0x3c1034);
        s.set(12 - r - 1, y, 0xffe08c);
        s.set(13, y, 0xf0a860);
      }
      diem(s, 0xffffff, [[8, 8], [9, 7], [8, 9], [7, 9]]); // prettier-ignore
    },
  },
  van_tuong_ho_dien: {
    muc: 0x3c4064,
    // lõi trắng như mây: hai con cáo cuộn nối đuôi nhau thành vòng, một trắng một tím, giữa vòng là lõi sáng
    ve(s) {
      const A = [0xa8a890, 0xd0ccb4, 0xece8d8, 0xfcf8ec, 0xffffff];
      const T = [0x54589c, 0x7478b8, 0x989cdc, 0xbcc0f4, 0xe4e8ff];
      const vong = (tu, den) => Array.from({ length: 9 }, (_, i) => {
        const g = tu + ((den - tu) * i) / 8;
        return [11.5 + 6.8 * cos(g), 11.8 + 6.8 * sin(g), i > 5 ? 3 - (i - 5) * 0.75 : 2.2 + i * 0.16];
      }); // prettier-ignore
      // thân và đuôi: đuôi con này luồn sau đầu con kia
      ong(s, vong(PI * 0.85, PI * 1.95), A);
      ong(s, vong(-PI * 0.15, PI * 0.95), T);
      cau(s, 11.5, 11.8, 3.2, 3.2, [0xc8a860, 0xf0d080, 0xffecac, 0xfffae0, 0xffffff]);
      const mau = { a: 0xffffff, b: 0xece8d8, c: 0xd0ccb4, h: 0xe490a8, o: 0x3c4064, m: 0x3c4064 };
      const mau2 = { a: 0xe4e8ff, b: 0x989cdc, c: 0x7478b8, h: 0xf0a8c0, o: 0x3c4064, m: 0x3c4064 };
      const dau = ["mam...mam", "mahm.mhbm", "maabbabcm", "mabbbbbcm", "maobbbocm", ".mabbbcm.", "..mabcm..", "...mom..."]; // prettier-ignore
      luoi(s, 1, 10, dau, mau);
      luoi(s, 14, 4, dau, mau2);
    },
  },
  // ---- Xà tộc ----
  xa_thue: {
    muc: 0x4c4838,
    // xác rắn lột rỗng, mỏng như giấy dầu, uốn ba khúc; đầu dẹt há, đuôi rách
    ve(s) {
      const G = [0x94907c, 0xb8b498, 0xd8d4b8, 0xf0ecd4, 0xffffff];
      const V = [0x807c64, 0xa09c80, 0xbcb89c, 0xd8d4b8, 0xf0ecd4];
      const ds = [[3, 20, 0.8], [8, 20, 1.6], [16, 19.4, 2.2], [19.4, 16.4, 2.3], [15, 13.4, 2.3], [7, 12.6, 2.4], [4.4, 9.4, 2.4], [8, 6.4, 2.5], [14, 6, 2.5]]; // prettier-ignore
      ong(s, ds, (t, k) => ((floor(t * 30) + (k > 0 ? 1 : 0)) % 2 && abs(k) < 0.75 ? V : G));
      cau(s, 17.2, 6, 4.3, 3, G);
      // hốc mắt rỗng, miệng rách
      diem(s, 0x4c4838, [[17, 5], [18, 5], [19, 8], [20, 8], [21, 7]]); // prettier-ignore
      diem(s, 0xffffff, [[14, 4], [15, 4], [16, 4]]); // prettier-ignore
    },
  },
  xa_dam: {
    muc: 0x08302c,
    // mật rắn: túi dài cong như vành trăng, xanh biếc, ống mật xoắn, một giọt sắp rơi
    ve(s) {
      const X = [0x10584c, 0x1c8068, 0x34b08c, 0x70dcb4, 0xd0fff0];
      ong(s, [[16, 3, 0.9], [18.6, 5, 1], [16.4, 7, 1.2], [13.4, 7.4, 1.8], [9.6, 10, 3.8], [8.6, 14, 4.4], [11.4, 17.4, 3.4], [15.4, 18, 1.5]], X); // prettier-ignore
      diem(s, 0x70dcb4, [[18, 18]]); // prettier-ignore
      cau(s, 19, 20, 1.5, 1.9, X, 0.4);
      diem(s, 0xffffff, [[6, 11], [6, 12], [7, 10], [6, 13]]); // prettier-ignore
      diem(s, 0x10584c, [[14, 8], [14, 7]]); // prettier-ignore
    },
  },
  linh_xa_chau: {
    muc: 0x103830,
    // châu ngọc nằm giữa một con rắn nhỏ cuộn khoanh, khói hương bốc lên
    ve(s) {
      const N = [0x18685c, 0x2c9478, 0x50c49c, 0x98ecc8, 0xf0fff8];
      const R = [0x4c4418, 0x746820, 0xa0902c, 0xccbc48, 0xf0e888];
      cau(s, 11.5, 11, 6.6, 6.6, N);
      // vân khói trong lòng châu
      diem(s, 0x98ecc8, [[12, 8], [13, 9], [13, 10], [12, 11], [11, 12], [11, 13], [12, 14], [13, 15]]); // prettier-ignore
      diem(s, 0xffffff, [[8, 7], [8, 8], [9, 7], [7, 9]]); // prettier-ignore
      ong(s, [[20, 11.6, 1], [20, 15, 1.5], [16, 18.8, 1.9], [10, 19.4, 1.9], [4.6, 17.4, 1.8], [3.4, 13.6, 1.7]], (t) => (floor(t * 15) % 3 ? R : [0x343010, 0x4c4418, 0x746820, 0x8c7c28, 0xa0902c])); // prettier-ignore
      cau(s, 4, 11.4, 2.4, 2.2, R);
      diem(s, 0x401010, [[3, 11]]); // prettier-ignore
      diem(s, 0xd83c34, [[5, 9], [6, 8]]); // prettier-ignore
      // khói hương
      diem(s, 0xdce8e0, [[16, 4], [17, 3], [17, 2], [15, 5]]); // prettier-ignore
    },
  },
  xa_quan_nghich_lan: {
    muc: 0x081418,
    // một chiếc vảy lớn mọc ngược: mũi chĩa lên, đen ánh rêu, mép sắc sáng như dao, gốc còn dính máu
    ve(s) {
      const D = [0x101c20, 0x1c3034, 0x284844, 0x3c6c5c, 0x64a488];
      const rong = [0, 1, 2, 3, 4, 5, 6, 7, 7, 8, 8, 8, 8, 7, 7, 6, 5, 4, 2];
      rong.forEach((r, j) => {
        for (let d = -r; d <= r; d++) {
          const van = (j + floor(abs(d) * 0.8)) % 4 === 0;
          s.set(12 + d, 2 + j, D[max(0, min(4, (d < 0 ? 3 : 1) - (van ? 1 : 0)))]);
        }
        if (j < 14) {
          // lưỡi sắc hai bên
          s.set(12 - r, 2 + j, 0xd8fcec);
          if (r > 1) s.set(13 - r, 2 + j, 0x78c4a4);
          if (r > 0) s.set(12 + r, 2 + j, 0x58988c);
        }
      });
      for (let y = 5; y < 18; y++) s.set(12, y, y % 3 ? 0x101c20 : 0x3c6c5c);
      const mau = [[8, 17], [9, 18], [10, 19], [11, 19], [12, 20], [13, 19], [14, 19], [15, 18]]; // prettier-ignore
      diem(s, 0xa02028, mau);
      diem(s, 0xe04c40, [[9, 17], [10, 18], [11, 18]]); // prettier-ignore
    },
  },
  // ---- Hổ tộc ----
  ho_bi: {
    muc: 0x2c1408,
    // da hổ trải đủ bốn chân, đầu còn hai tai tròn, vằn đen, đuôi khoanh
    ve(s) {
      const C = [0x984c14, 0xc4701c, 0xe4943c, 0xf8bc68, 0xffe4a8];
      const V = [0x180c08, 0x20100c, 0x2c1810, 0x382014, 0x4c2c1c];
      const T = [0xb89c70, 0xd8c094, 0xf0e0bc, 0xfcf4dc, 0xffffff];
      ong(s, [[12, 19, 1.3], [15, 21, 1.3], [18.6, 20.4, 1.3]], (t) => (floor(t * 8) % 3 === 2 ? V : C)); // prettier-ignore
      tamDa(
        s,
        6,
        [
          [9, 14],
          [4, 19],
          [2, 21],
          [2, 21],
          [5, 18],
          [6, 17],
          [6, 17],
          [6, 17],
          [6, 17],
          [5, 18],
          [2, 21],
          [2, 21],
          [4, 19],
          [9, 14],
        ],
        (u, y, x) => {
          // prettier-ignore
          if ((x < 4 || x > 19) && y !== 10) return T;
          const h = (y + round(abs(x - 11.5) * 0.5)) % 3;
          return h === 0 && abs(x - 11.5) > 1.6 ? V : C;
        },
      );
      luoi(s, 8, 1, ["ab....bc", "abvbbvbc", "abbvvbbc", "vbobbobv", "abbttbcc", ".bttttc.", "..tnnt.."], { a: 0xffe4a8, b: 0xf0a850, c: 0xc4701c, v: 0x20100c, o: 0x20100c, t: 0xfcf4dc, n: 0x984c3c }); // prettier-ignore
    },
  },
  ho_nha: {
    muc: 0x38240c,
    // nanh cọp cong làm bùa: chụp đồng ở gốc, dây đỏ thắt nút hai bên
    ve(s) {
      const D = [0x6c4410, 0x98681c, 0xc8942c, 0xecc454, 0xfff0a8];
      ong(s, [[11, 6, 0.9], [7, 2.6, 0.9], [3.4, 3.4, 0.9], [2.8, 7, 0.9]], DAY); // prettier-ignore
      ong(s, [[14, 6, 0.9], [18, 2.6, 0.9], [20.8, 4.4, 0.9], [20.4, 8, 0.9]], DAY); // prettier-ignore
      ong(s, [[12.4, 8, 4.6], [13.4, 12, 4], [12.6, 16, 2.9], [9.8, 19.4, 1.5], [6.8, 21, 0.6]], NGA); // prettier-ignore
      // rãnh nanh
      diem(s, 0xb89c68, [[15, 11], [15, 12], [15, 13], [14, 14], [14, 15], [13, 16], [12, 17]]); // prettier-ignore
      to(s, (x, y) => (y > 4 && y < 9 && abs(x - 12.4) < 5.2 - (y === 5 ? 1 : 0) ? [D, 0.5 - (x - 12.4) * 0.2 - (y === 8 ? 0.6 : 0)] : null)); // prettier-ignore
      diem(s, 0x6c4410, [[10, 7], [12, 7], [14, 7]]); // prettier-ignore
      cau(s, 2.9, 9, 1.5, 1.6, DAY);
      cau(s, 20.3, 10, 1.5, 1.6, DAY);
    },
  },
  ho_cot: {
    muc: 0x3c3018,
    // khúc xương ống to, tuỷ vàng lộ ở chỗ gãy, ba vạch ngân vang
    ve(s) {
      const X = [0x847850, 0xaca078, 0xd0c49c, 0xece4c4, 0xfffcf0];
      ong(s, [[6.4, 16.6, 3], [15.6, 8, 2.7]], X); // prettier-ignore
      cau(s, 4.4, 15.4, 2.9, 2.9, X);
      cau(s, 7.6, 19, 2.9, 2.7, X);
      // đầu gãy: ruột tuỷ vàng
      cau(s, 16.4, 7.2, 3.3, 3.3, X);
      cau(s, 17, 6.6, 2, 2, [0x904c10, 0xb86c18, 0xe09828, 0xf8c850, 0xfff0a0]);
      diem(s, 0xaca078, [[9, 15], [10, 14], [12, 13], [13, 12]]); // prettier-ignore
      // vạch ngân: ba nét vàng rời khỏi đầu xương
      diem(s, 0xf8d868, [[13, 2], [14, 2], [20, 11], [21, 10], [20, 3], [21, 2]]); // prettier-ignore
    },
  },
  // ---- Viên tộc ----
  vien_mao: {
    muc: 0x2c2a30,
    // nắm lông vượn thắt dây ở giữa, hai đầu toè thành từng sợi rời
    ve(s) {
      const L = [0x5c5a60, 0x807e84, 0xa8a4a8, 0xccc8c8, 0xf0ecec];
      const L2 = [0x48464c, 0x68666c, 0x8c888c, 0xaca8ac, 0xd0cccc];
      // ngọn dài phía dưới: sợi ngoài vẽ trước, sợi giữa đè lên
      for (const [x, y, c, u] of [[2.6, 17, L2, -1], [20.6, 17.4, L2, 1], [5.6, 20.4, L, -1], [18, 20.6, L2, 1], [14.4, 21, L, 0.4], [10, 21, L, -0.5]]) ong(s, [[11.5, 8.6, 1.8], [11.5 + (x - 11.5) * 0.62 + u * 0.8, 13.4, 2], [x, y, 0.6]], c); // prettier-ignore
      // gốc toè ngắn phía trên
      for (const [x, y, c] of [[5.6, 3.6, L2], [17.4, 3.6, L2], [9.4, 2.2, L], [13.8, 2.2, L]]) ong(s, [[11.5, 8, 1.8], [x, y, 0.7]], c); // prettier-ignore
      ong(s, [[8.8, 8.4, 1.4], [14.4, 8.4, 1.4]], THUNG); // prettier-ignore
      ong(s, [[14.6, 9, 0.8], [17.4, 10.6, 0.7]], THUNG); // prettier-ignore
    },
  },
  vien_tam_huyet: {
    muc: 0x3c0814,
    // giọt huyết tim trong suốt, trong lòng còn một đốm lửa vàng ấm
    ve(s) {
      const H = [0x701020, 0xa01c2c, 0xd0343c, 0xf06860, 0xffc0b0];
      to(s, (x, y) => {
        // giọt: đáy tròn, thon đều lên chóp hơi cong
        const t = (y - 2) / 19;
        if (t < 0 || t > 1) return null;
        const r = t < 0.62 ? 0.4 + 7.4 * (0.5 - 0.5 * cos((PI * t) / 0.62)) ** 0.82 : 7.8 * sqrt(max(0, 1 - ((t - 0.62) / 0.39) ** 2)); // prettier-ignore
        const a = (x - 11.5 - 1.6 * (1 - t) ** 3) / r;
        if (abs(a) > 1) return null;
        return [H, -0.52 * a - 0.8 * (t - 0.6) + 0.5 * sqrt(1 - a * a) + (a > 0.6 && t > 0.7 ? 0.34 : 0)]; // prettier-ignore
      });
      // đốm ấm: lửa vàng mờ dần ra quanh, không phải dấu khắc
      for (const [rx, ry, c] of [[3.6, 4.2, 0xe8503c], [2.6, 3.2, 0xf88848], [1.5, 2.2, 0xffcc70], [0.7, 1.1, 0xfff8d0]]) to(s, (x, y) => (hypot((x - 11.8) / rx, (y - 15) / ry / (y < 15 ? 1.25 : 0.8)) <= 1 ? [[c, c, c, c, c], 0] : null)); // prettier-ignore
      diem(s, 0xffffff, [[8, 9], [7, 10], [6, 12]]); // prettier-ignore
    },
  },
  xuyen_bich_giac: {
    muc: 0x142c2c,
    // sừng xoắn to dần về gốc, đầu mòn tù bóng, vụn đá xanh rơi quanh chỗ húc
    ve(s) {
      const G = [0x2c5450, 0x4c807c, 0x78aca4, 0xa8d4c8, 0xe0fcf0];
      const R = [0x1c3c3c, 0x2c5450, 0x4c807c, 0x78aca4, 0xa8d4c8];
      ong(s, [[5.6, 18, 4], [10, 15.4, 3.5], [14, 11.4, 2.8], [17, 7.4, 2.2], [18.6, 5, 1.8]], (t, k) => ((t * 6.4 + k * 0.42 + 8) % 1 < 0.34 && t < 0.88 ? R : t > 0.88 ? NGA : G)); // prettier-ignore
      // mặt cắt gốc sừng
      cau(s, 4.6, 18.8, 2.5, 3, NGA);
      diem(s, 0x8c7448, [[4, 19], [5, 18], [5, 19]]); // prettier-ignore
      for (const [x, y] of [[21, 8], [14, 4], [21, 3]]) luoi(s, x - 1, y - 1, ["ab", "bc"], { a: 0xc8d0d4, b: 0x8c989c, c: 0x5c686c }); // prettier-ignore
    },
  },
  // ---- Hùng tộc ----
  hung_bi: {
    muc: 0x343c4c,
    // da gấu tuyết cuộn bó dây, đầu gấu hai tai tròn gục phía trước, một bàn chân có móng thò xuống
    ve(s) {
      const T = [0x7c8ca4, 0xa4b4c8, 0xccd8e4, 0xe8f0f8, 0xffffff];
      const X = [0x8494ac, 0x98a8bc, 0xb4c4d4, 0xd4e0ec, 0xf0f8ff];
      const xu = (t, k, x, y) => ((x * 3 + y * 2) % 7 < 2 ? X : T);
      ong(s, [[7, 9.6, 5.4], [16.6, 9.6, 5.4]], xu); // prettier-ignore
      for (const x of [6, 9, 12, 15, 18]) diem(s, x < 12 ? 0xffffff : 0xe8f0f8, [[x, 3], [x + 1, 4]]); // prettier-ignore
      ong(s, [[14, 4.4, 0.8], [14.8, 9.6, 0.8], [14, 15, 0.8]], DAY); // prettier-ignore
      // bàn chân thò xuống, móng sẫm
      ong(s, [[18.4, 12, 2.6], [18.8, 18, 2.4]], xu); // prettier-ignore
      diem(s, 0x343c4c, [[17, 20], [19, 20], [21, 19]]); // prettier-ignore
      // khe tối quanh đầu rồi tới tai, đầu, mõm
      to(s, (x, y) => (hypot((x - 7.6) / 6.6, (y - 14.2) / 6) < 1 ? [[0x5c6c84, 0x5c6c84, 0x5c6c84, 0x5c6c84, 0x5c6c84], 0] : null)); // prettier-ignore
      for (const x of [3.4, 11.8]) {
        cau(s, x, 10, 2.2, 2.2, T);
        diem(s, 0xa08c94, [[round(x), 10]]); // prettier-ignore
      }
      cau(s, 7.6, 15, 5.6, 5.2, T);
      cau(s, 7.6, 17.4, 2.8, 2.2, [0xa4b4c8, 0xccd8e4, 0xe8f0f8, 0xffffff, 0xffffff]);
      diem(s, 0x343c4c, [[7, 16], [8, 16], [4, 14], [5, 14], [10, 14], [11, 14], [7, 18], [8, 18]]); // prettier-ignore
    },
  },
  hung_dam: {
    muc: 0x1c200c,
    // hai túi mật gấu phơi khô teo nhăn, xâu chung một sợi dây
    ve(s) {
      const K = [0x343c14, 0x4c581c, 0x6c7c2c, 0x94a448, 0xc4d080];
      const N = [0x283010, 0x343c14, 0x4c581c, 0x6c7c2c, 0x94a448];
      const nhan = (a, b) => (abs(a - 0.34 * sin(b * 4) - 0.28) < 0.13 || abs(a + 0.42 - 0.2 * cos(b * 5)) < 0.12 ? N : K); // prettier-ignore
      ong(s, [[7, 9, 0.9], [8.6, 4.6, 0.9], [12, 2.4, 0.9], [15.4, 4.6, 0.9], [17, 7.6, 0.9]], THUNG); // prettier-ignore
      cau(s, 16.6, 13.4, 4.5, 6, nhan, 0.34);
      cau(s, 7, 15.4, 5, 6, nhan, 0.34);
      ong(s, [[5.6, 9.4, 1], [8.4, 9.4, 1]], THUNG); // prettier-ignore
      ong(s, [[15.4, 7.6, 1], [18, 7.6, 1]], THUNG); // prettier-ignore
    },
  },
  hung_chuong: {
    muc: 0x24120a,
    // bàn tay gấu nhìn lòng: bốn móng quặp dài, đệm thịt chai, cổ tay lông xù
    ve(s) {
      const L = [0x482814, 0x6c4020, 0x8c5830, 0xb07c48, 0xd4a470];
      const D = [0x8c5444, 0xb07460, 0xd09880, 0xe8b8a0, 0xffdcc8];
      ong(s, [[11.5, 16, 5], [11.5, 17.4, 4.6]], L); // prettier-ignore
      cau(s, 11.5, 13.4, 8.4, 6, L);
      const ngon = [[4.8, 9.4], [9.2, 7.4], [14, 7.4], [18.4, 9.4]]; // prettier-ignore
      for (const [x, y] of ngon) {
        const u = (x - 11.5) * 0.12;
        ong(s, [[x, y - 1, 1.4], [x + u, y - 4, 1], [x + u * 0.4, y - 5, 0.6]], NGA); // prettier-ignore
        cau(s, x, y, 2.3, 2.4, L);
        cau(s, x, y + 0.8, 1.3, 1.3, D);
      }
      cau(s, 11.5, 15, 4.9, 3.2, D);
      // vết chai nứt
      diem(s, 0x8c5444, [[9, 15], [10, 16], [13, 14], [14, 15], [11, 14]]); // prettier-ignore
      for (const x of [7, 10, 13, 16]) diem(s, 0x482814, [[x, 20], [x, 21]]); // prettier-ignore
    },
  },
  thai_nhac_dam: {
    muc: 0x30200c,
    // mật gấu núi nghìn năm: khối nặng như hòn núi ba đỉnh, vỏ nứt lộ ruột vàng rực
    ve(s) {
      const N = [0x5c3c10, 0x845c1c, 0xb08430, 0xd8b050, 0xf8e09c];
      to(s, (x, y) => {
        const a = (x - 11.5) / 9.4;
        if (abs(a) > 1) return null;
        const day = 15 + 6 * sqrt(1 - a * a);
        const cao = [[11, 5, 1], [5.6, 10, 1.05], [17.4, 9, 1.1]].map(([px, py, doc]) => ({ px, y: py + abs(x - px) * doc })); // prettier-ignore
        const p = cao.reduce((m, q) => (q.y < m.y ? q : m));
        if (y < p.y || y > day) return null;
        // sườn trái sáng, sườn phải tối, chân núi tối dần
        return [N, (x < p.px ? 0.66 : x > p.px + 1 ? -0.1 : 0.4) - max(0, y - 14) * 0.1 + (y - p.y < 1.4 ? 0.28 : 0)]; // prettier-ignore
      });
      ong(s, [[11, 6, 1.5], [11.4, 3.4, 1.1], [13, 2, 0.8]], N); // prettier-ignore
      ong(s, [[9, 5.4, 1], [13, 5.4, 1]], DAY); // prettier-ignore
      const nut = [[11, 9], [12, 10], [12, 11], [11, 12], [10, 13], [10, 14], [9, 15], [13, 12], [14, 13], [15, 14], [16, 14], [8, 16], [10, 16], [11, 17], [11, 18]]; // prettier-ignore
      diem(s, 0x5c3008, nut.map(([x, y]) => [x + 1, y])); // prettier-ignore
      diem(s, 0xffd850, nut);
      diem(s, 0xfffcd0, [[12, 10], [12, 11], [11, 12], [10, 14]]); // prettier-ignore
    },
  },
};

const TEN = [
  ["da_ho_lam_hai", "Da Hồ Lâm Hải", "tấm da cáo bạc treo, đầu còn hai tai nhọn, sống lưng và chóp đuôi hồng"],
  ["mat_ho", "Mật Hồ", "túi mật vàng xanh thuôn dài treo dây, một chiếc đuôi cáo đỏ chóp trắng vắt phía sau"],
  ["chau_mi_ho", "Châu Mị Hồ", "con ngươi cáo hoá châu hồng tía, khe mắt dọc, hai dải mị khí ôm hai bên"],
  ["van_tuong_ho_dien", "Vân Tương Hồ Điệp", "hai con cáo mây cuộn nối đuôi nhau quanh lõi sáng, một trắng một tím"],
  ["xa_thue", "Xà Thuế", "xác rắn lột rỗng uốn ba khúc, vân vảy mờ, hốc mắt rỗng"],
  ["xa_dam", "Xà Đảm", "túi mật rắn dài cong, xanh biếc, ống mật xoắn, một giọt sắp rơi"],
  ["linh_xa_chau", "Linh Xà Châu", "châu ngọc xanh giữa một con rắn nhỏ cuộn khoanh, có khói hương"],
  ["xa_quan_nghich_lan", "Xà Quân Nghịch Lân", "một chiếc vảy lớn mũi chĩa ngược lên, đen ánh rêu, mép sắc sáng, gốc dính máu"],
  ["ho_bi", "Hổ Bì", "da hổ trải đủ bốn chân và đầu, vằn đen, đuôi khoanh"],
  ["ho_nha", "Hổ Nha", "nanh cọp cong làm bùa, chụp đồng, dây đỏ thắt nút hai bên"],
  ["ho_cot", "Hổ Cốt", "khúc xương ống gãy lộ tuỷ vàng, vạch ngân quanh đầu xương"],
  ["vien_mao", "Viên Mao", "nắm lông vượn xám thắt dây gai ở giữa, hai đầu toè thành từng sợi"],
  ["vien_tam_huyet", "Viên Tâm Huyết", "giọt huyết đỏ trong, giữa lòng còn một đốm lửa vàng ấm"],
  ["xuyen_bich_giac", "Xuyên Bích Giác", "sừng xoắn xanh xám, đầu mòn tù, vụn đá văng quanh"],
  ["hung_bi", "Tuyết Hùng Bì", "da gấu tuyết cuộn bó dây đỏ, đầu gấu gục phía trước, một bàn chân có móng thò xuống"],
  ["hung_dam", "Hùng Đảm", "hai túi mật gấu phơi khô nhăn, xâu chung một sợi dây"],
  ["hung_chuong", "Hùng Chưởng", "bàn tay gấu nhìn lòng, bốn móng dài, đệm thịt chai"],
  ["thai_nhac_dam", "Thái Nhạc Hùng Đởm", "khối mật nặng như hòn núi ba đỉnh, cuống buộc dây đỏ, vỏ nứt lộ ruột vàng"],
]; // prettier-ignore

export const NGUYEN_LIEU_TOC_NGAY = "2027-01-02";
/** Id vật phẩm (`shared/src/items.ts`) -> mã thẻ duyệt VP-290..307, tên, màu viền, hàm vẽ. */
export const NGUYEN_LIEU_TOC = Object.fromEntries(
  TEN.map(([id, ten, tat], i) => [id, { ma: `VP-${290 + i}`, ten, chu_thich: `24x24: ${tat}`, ...HINH[id] }]), // prettier-ignore
);

/** Vẽ một icon lên `s` (24x24, đang trống). */
export function veNguyenLieuToc(s, id) {
  const v = NGUYEN_LIEU_TOC[id];
  for (const [y, r] of [[21, 6], [22, 7]]) for (let x = 12 - r; x <= 11 + r; x++) s.set(x, y, 0x000000, 70); // prettier-ignore
  v.ve(s);
  vien(s, v.muc);
  return s;
}
