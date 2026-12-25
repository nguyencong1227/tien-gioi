// Lô ngoại hình tám (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 49-52, mặt 47-50, phụ kiện 31-34, ngoại hình vũ khí 36-39. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và bút vẽ với `lo-7.mjs`; món nào người dùng tick thì mới nối vào gói.
import { hai } from "./dau-moi.mjs";
import { lerp, RAMP } from "./layers.mjs";
import { cham, khoen } from "./lo-3.mjs";

const { HAIR, LIP, MAIN, SUB, GOLD, WHITE, GRIP } = RAMP;
const du = (n, m) => ((n % m) + m) % m;

export const TOC_LO_8 = {
  // quan hoa sen: năm cánh trắng chót màu phụ xoè trên đỉnh, đế vàng
  49: {
    ten: "liên hoa ngọc quan",
    cho: "nam",
    dai: 2.2,
    rong: 0.9,
    mai: "vuot",
    mai_ben: 1.2,
    bui: null,
    sau(k, dir) {
      if (dir === "up") sen(k, 0, 2);
    },
    truoc(k, dir) {
      sen(k, dir === "down" ? 0 : -0.3, 4);
    },
  },
  // một bím tết dài quấn một vòng quanh cổ rồi buông trước ngực
  50: {
    ten: "trường biện nhiễu cổ",
    cho: "nam",
    dai: 0.8,
    rong: 0.6,
    mai: "lech",
    mai_ben: 0.7,
    bui: null,
    sau(k, dir) {
      if (dir === "up") {
        k.lon([[-0.1, 0.1, 0.36], [0, 0.75, 0.4]], 2, { tet: true }); // prettier-ignore
        quan(k, [[-1.2, 1.08], [-0.5, 1.22], [0.5, 1.22], [1.2, 1.08]], 2.2); // prettier-ignore
        khoen(k, 0, 0.62, SUB, 3, 2);
      }
    },
    truoc(k, dir) {
      if (dir === "down") {
        quan(k, [[-1.25, 1], [-0.6, 1.28], [0.6, 1.28], [1.25, 1]], 2); // prettier-ignore
        k.lon([[0.72, 1.4, 0.32], [0.86, 2.1, 0.32], [0.72, 2.9, 0.2]], 3, { tet: true }); // prettier-ignore
        khoen(k, 0.76, 2.65, SUB, 4);
      } else {
        quan(k, [[-0.95, 0.95], [-0.3, 1.24], [0.45, 1.22]], 2); // prettier-ignore
        k.lon([[0.42, 1.3, 0.3], [0.5, 2.05, 0.3], [0.42, 2.8, 0.2]], 3, { tet: true }); // prettier-ignore
        khoen(k, 0.42, 2.55, SUB, 4, 1);
      }
    },
  },
  // búi cao tròn, hai trâm vàng chìa ngang, đầu trâm rủ chuỗi ngọc dài tới vai
  51: {
    ten: "bộ dao lưu tô",
    cho: "nu",
    dai: 1.3,
    rong: 0.7,
    mai: "ngoi",
    mai_ben: 1,
    bui: null,
    sau(k, dir) {
      if (dir !== "up") return;
      k.bau(0, -1.4, 0.72, 0.58, 2);
      k.day(0, -0.92, 0.55, 2.3);
      hai((s) => buDao(k, s, 0.6, 1.5, 3));
    },
    truoc(k, dir) {
      if (dir === "down") {
        k.bau(0, -1.4, 0.72, 0.58, 3);
        k.day(0, -0.92, 0.55, 3.3);
        for (const i of [-1, 0]) cham(k, 0, -1.4, SUB, i + 1, 3.4, i, 0);
        hai((s) => buDao(k, s, 0.6, 1.5, 4));
      } else {
        k.bau(-0.35, -1.38, 0.66, 0.58, 3);
        k.day(-0.35, -0.92, 0.5, 3.3);
        buDao(k, -1, 0.7, 1.45, 4);
      }
    },
  },
  // tóc xoã dài chấm gối, rắc sao trắng vàng như dải ngân hà, trâm sao trên trán
  52: {
    ten: "ngân hà trường phát",
    cho: "nu",
    dai: 3.1,
    rong: 1.25,
    mai: "ngoi",
    mai_ben: 1.8,
    bui: null,
    sau(k, dir, sway) {
      const n = Math.round(k.R * 3);
      for (let j = -Math.round(k.R * 0.5); j < n; j++)
        for (let i = -2 * k.R; i < 2 * k.R; i++) {
          // dải sao chảy chéo từ trên trái xuống dưới phải, thưa dần ra hai mép dải
          const xa = Math.abs(i - (j / k.R - 1.3) * k.R * 0.5);
          const [x, y] = [k.T.ox + i + (j > k.R ? sway : 0), k.T.oy + j];
          if (k.L.at(x, y) !== HAIR) continue;
          const h = du(i * 7 + j * 11 + i * j * 3, 23);
          if (h === 0) k.L.put(x, y, WHITE, 0, 26, 1);
          else if (xa < 2.4 && h % 5 === 1) k.L.put(x, y, h > 12 ? GOLD : WHITE, h > 12 ? 0 : 1, 26, 1); // prettier-ignore
        }
    },
    truoc(k, dir) {
      // sao bốn cánh vàng cài lệch bên thái dương
      const [u, v] = dir === "down" ? [0.72, -0.78] : [0.1, -0.78];
      for (const [i, j] of [[0, -2], [0, -1], [-2, 0], [-1, 0], [1, 0], [2, 0], [0, 1], [0, 2]]) cham(k, u, v, GOLD, j < 0 || i < 0 ? 0 : 1, 5, i, j); // prettier-ignore
      cham(k, u, v, WHITE, 0, 5.1);
    },
  },
};
/** Quan sen: năm cánh lá nhọn xoè từ (u, -1), cánh giữa nằm trước; đế vàng hai hàng. */
function sen(k, u, d) {
  const { R, T } = k;
  const [gx, gy] = [T.ox + u * R, T.oy - R * 0.95];
  const dai = R * 1.02;
  for (const [g, dd] of [
    [-1.15, 0],
    [1.15, 0],
    [-0.6, 0.1],
    [0.6, 0.1],
    [0, 0.2],
  ])
    // prettier-ignore
    for (let y = 1; y < gy; y++)
      for (let x = 1; x < T.w - 1; x++) {
        const [a, b] = [x + 0.5 - gx, gy - y - 0.5];
        const t = (a * Math.sin(g) + b * Math.cos(g)) / dai;
        const e = a * Math.cos(g) - b * Math.sin(g);
        if (t < 0 || t > 1) continue;
        const w = R * 0.3 * Math.sin(Math.PI * Math.min(1, 0.25 + t * 0.75));
        if (Math.abs(e) > Math.max(0.55, w)) continue;
        k.L.put(x, y, t > 0.66 ? SUB : WHITE, t > 0.66 ? 1 : e < 0 ? 0 : 1, 27 + (g > 0) + (g ? 0 : 2), d + dd); // prettier-ignore
      }
  const n = Math.round(R * 0.55);
  for (let j = 0; j < 2; j++)
    for (let i = -n; i < n; i++) cham(k, u, -1, GOLD, j ? 2 : i < 0 ? 0 : 1, d + 0.4, i, j);
}
/** Vòng bím quấn cổ qua các mốc (u, v). */
function quan(k, moc, d) {
  k.lon(moc.map(([u, v]) => [u, v, 0.34]), d, { tet: true }); // prettier-ignore
  k.lon(moc.map(([u, v]) => [u, v + 0.2, 0.34]), d - 0.1, { tet: true }); // prettier-ignore
}
/** Trâm bộ dao phía `s`: thân vàng từ `u0` ra `u1`, chuỗi ngọc rủ xuống ngang vai. */
function buDao(k, s, u0, u1, d) {
  const { R } = k;
  const [a, b] = [Math.round(u0 * R), Math.round(u1 * R)];
  for (let i = a; i <= b; i++) cham(k, 0, -1.25, GOLD, i % 3 ? 0 : 1, d, s > 0 ? i : -1 - i, 0);
  const x = s > 0 ? b : -1 - b;
  cham(k, 0, -1.25, SUB, 0, d + 0.1, x, -1);
  const n = Math.round(R * 1.9);
  for (let j = 1; j <= n; j++) {
    const cuoi = j > n - 2;
    cham(k, 0, -1.25, cuoi ? SUB : j % 3 ? GOLD : WHITE, cuoi ? 1 : j % 3 ? 1 : 0, d, x, j);
  }
}
export const MA_TOC_LO_8 = Object.keys(TOC_LO_8).map(Number);

/** Khuôn mặt 47-50: cùng trường với `MAT_LO_3`. */
export const MAT_LO_8 = {
  47: {
    ten: "ngậm hoa khinh cuồng",
    cho: "chung",
    may: [[-2, 3], [-3, 3], [-2, 3]], // prettier-ignore
    duoi: -1,
    mo: 0,
    moi: [[0, 0, 2], [1, 0, 2]], // prettier-ignore
    // ngậm ngang một nhành hoa đỏ nhuỵ vàng ở khoé miệng, cuống sẫm
    them(c) {
      const [x, s] = c.ngang ? [c.giua[0], 1] : [c.giua.at(-1), 1];
      const y = c.my;
      cham4(c, x + s, y, HAIR, 1);
      for (const [i, j, r, t] of [[2, 0, LIP, 0], [3, -1, LIP, 0], [4, 0, LIP, 2], [3, 1, LIP, 1], [3, 0, GOLD, 0]]) c.cham(x + s * i, y + j, r, t); // prettier-ignore
    },
  },
  48: {
    ten: "mặc ngân thư sinh",
    cho: "nam",
    may: [[-2, 2], [-2, 2], [-2, 1]], // prettier-ignore
    duoi: 0,
    mo: 1,
    moi: [[0, 0, 1]],
    // vệt mực quẹt trên một má và một giọt trên trán
    them(c) {
      const [x, s] = c.trong.at(-1);
      const d = c.day;
      for (const [i, j, t] of [[0, 1, 2], [1, 1, 3], [2, 0, 3], [1, 2, 3], [2, 1, 2]]) c.cham(x + s * i, d + j, HAIR, t); // prettier-ignore
      for (const [i, j] of [[1, -4], [2, -4]]) c.cham(x + s * i, j, HAIR, 2); // prettier-ignore
    },
  },
  49: {
    ten: "kim liên che diện",
    cho: "nu",
    may: [null, [-2, 1], [-2, 2]], // prettier-ignore
    duoi: -1,
    mo: 2,
    mi_day: true,
    moi: [[0, 0, 0]],
    // dây vàng vắt ngang sống mũi, rủ các giọt trắng dài dần về giữa
    them(c) {
      const y = c.day + 1;
      const n = c.nua(y) - 0.3;
      const [a, b] = c.ngang ? [-1, n / 1.12] : [-n, n];
      for (let i = Math.ceil(a - 0.5); i + 0.5 <= b; i++) {
        c.cham(c.ox + i, y, GOLD, i < 0 ? 0 : 1);
        if (du(i, 2)) continue;
        c.cham(c.ox + i, y + 1, WHITE, 0);
        if (Math.abs(i + 0.5) < 2.6) c.cham(c.ox + i, y + 2, GOLD, 1);
      }
    },
  },
  50: {
    ten: "bán diện bạch hồ",
    cho: "chung",
    may: [[-2, 3], [-3, 3], [-3, 3]], // prettier-ignore
    duoi: -1,
    mo: 1,
    moi: [[0, 0, 1]],
    // nửa mặt nạ cáo trắng úp một bên, viền mắt và ria đỏ, chấm vàng giữa trán
    them(c) {
      const [x, s] = c.trong.at(-1);
      for (let y = -4; y <= c.day + 1; y++)
        for (let i = -1; i < 6; i++) {
          if (y > c.day && i > 2) continue;
          if ((y === 0 || y === 1 || (y === 2 && c.day > 1)) && (i === 0 || i === 1)) continue;
          c.cham(x + s * i, y, WHITE, i > 2 ? 1 : 0);
        }
      for (const [i, y] of [[0, -1], [1, -1], [2, -1], [2, 0], [3, -2]]) c.cham(x + s * i, y, LIP, 2); // prettier-ignore
      for (const i of [1, 3]) c.cham(x + s * i, c.day + 1, LIP, 1);
      c.cham(x - s, -3, GOLD, 0);
    },
  },
};
const cham4 = (c, x, y, ramp, tone) => c.cham(x, y, ramp, tone);
export const MA_MAT_LO_8 = Object.keys(MAT_LO_8).map(Number);

/** Đóng hình ký tự ở (x, y). */
const dong = (cham, S, hang, B, x, y, d) =>
  hang.forEach((h, j) =>
    [...h].forEach((c, i) => {
      const [X, Y] = [Math.round(x) + i, Math.round(y) + j];
      if (B[c] && X > 0 && X < S.W - 1 && Y > 0 && Y < S.H - 1) cham(X, Y, ...B[c], d);
    }),
  );

/** Phụ kiện 31-34: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_8 = {
  // trận đồ sáng dưới chân: hai vành bầu dục, tám nút xoay theo nhịp
  31: {
    ten: "Trận đồ hộ túc",
    id: "acc_tran_do",
    ve({ L, S, J, k, hong, phat, khoetThan }) {
      const [rx, ry] = [16.5 * k, 5 * k];
      const [cx, cy] = [Math.max(rx + 2, Math.min(S.W - rx - 2, hong.x)), S.ground - ry - 1];
      for (let y = 2; y < S.H - 2; y++)
        for (let x = 2; x < S.W - 2; x++) {
          const [a, b] = [(x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry];
          const r = Math.hypot(a, b);
          const vanh = Math.abs(b) > 0.75 ? 0.2 : 0.13;
          const g = du(Math.atan2(b, a) / (Math.PI / 4) + phat * 0.6, 1);
          if (r > 1 || (r < 1 - vanh && !(r > 0.5 && r < 0.68))) continue;
          const ngoai = r >= 1 - vanh;
          const nut = ngoai && (g < 0.2 || g > 0.8);
          L.put(x, y, nut ? WHITE : ngoai ? MAIN : SUB, nut ? 0 : b < 0 ? 1 : 0, 71, b < 0 ? 40 : 30); // prettier-ignore
        }
      khoetThan(0.4 * k);
      return J.dir === "up" ? 60 : 0;
    },
  },
  // rùa đá nhỏ đi bên chân, mai có vân, lưng cõng mầm cây
  32: {
    ten: "Linh quy tuỳ thân",
    id: "acc_linh_quy",
    ve({ S, J, k, hong, ngang, sau, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 1], s: [MAIN, 2], v: [SUB, 0], w: [SUB, 1], k: [GRIP, 3], G: [GOLD, 0], W: [WHITE, 0] }; // prettier-ignore
      const NGANG = ["....G.G......", ".....G.......", "...kkkkk.....", "..kmmGmnk....", ".kmGmmnGnkkk.", ".kmmmGnnskvWk", "kkGnnnsGskvvk", "kvkkkkkkkkwk.", ".kwwk.kwwkk..", ".kkk...kkk..."]; // prettier-ignore
      const TRUOC = ["..G.G..", "...G...", ".kkkkk.", "kmmGmnk", "kmkkknk", "kkvvvkk", "kkWvWkk", ".kvwvk.", "kvkkkvk", ".k...k."]; // prettier-ignore
      const SAU = ["..G.G..", "...G...", ".kkkkk.", "kmmGmnk", "kGmmnGk", "kmmGnnk", "knnnnsk", "kkGsGkk", "kvkvkvk", ".k.k.k."]; // prettier-ignore
      const h = sau ? SAU : ngang ? NGANG : TRUOC;
      const w = h[3].length;
      const s = sau ? 1 : -1;
      const nam = Math.abs(J.headAnchor.x - hong.x) > 8 * k;
      const x = ngang || nam ? hong.x - 14 * k - w / 2 : hong.x + s * 15 * k - w / 2;
      const X = Math.max(2, Math.min(S.W - w - 2, x));
      const Y = S.ground - 1 - h.length;
      // mầm cây lắc theo nhịp, thân rùa đứng yên
      dong(cham, S, h.slice(1), B, X, Y + 1, 300);
      dong(cham, S, h.slice(0, 1), B, X + (phat > 0.5 ? 1 : 0), Y, 301);
      return 0;
    },
  },
  // bút lớn đeo chéo sau lưng: ngòi lông trên vai, cán màu, dây treo ở đuôi
  33: {
    ten: "Cự bút đeo lưng",
    id: "acc_cu_but",
    ve({ L, S, k, vai, hong, ngang, sau, phat, khoetThan }) {
      const d = sau ? 80 : 40;
      const g = { x: (vai.x + hong.x) / 2 - (ngang ? 4 * k : 0), y: (vai.y + hong.y) / 2 };
      const s = sau ? -1 : 1;
      // trục bút: từ đuôi (dưới) lên ngòi (trên)
      const [dx, dy] = ngang ? [-0.42, -0.91] : [s * 0.71, -0.71];
      const n = 19 * k;
      for (let y = 2; y < S.ground - 2; y++)
        for (let x = 2; x < S.W - 2; x++) {
          const [a, b] = [x + 0.5 - g.x, y + 0.5 - g.y];
          const t = (a * dx + b * dy) / n;
          const e = a * -dy + b * dx;
          if (t < -0.95 || t > 1) continue;
          const long = t > 0.42;
          const w = long ? 3.5 * k * Math.sin(Math.PI * Math.min(1, 0.3 + ((t - 0.42) / 0.58) * 0.7)) : 1.7 * k; // prettier-ignore
          if (Math.abs(e) > Math.max(0.6, w)) continue;
          const dai = t > 0.32 && !long;
          const [r, tone] = long ? (t > 0.72 ? [GRIP, 3] : [WHITE, e < 0 ? 0 : 1]) : dai || t < -0.85 ? [GOLD, e < 0 ? 0 : 1] : [MAIN, e < 0 ? 0 : 2]; // prettier-ignore
          L.put(x, y, r, tone, long ? 72 : 71, d);
        }
      // dây tua ở đuôi bút
      const [tx, ty] = [g.x - dx * n * 0.95, g.y - dy * n * 0.95];
      for (let i = 0; i < 5 * k; i++) {
        const [x, y] = [Math.round(tx + (i > 2 ? phat * 0.6 : 0)), Math.round(ty + i)];
        if (x > 1 && x < S.W - 3 && y < S.ground - 2) for (const j of [0, 1]) L.put(x + j, y, SUB, j, 73, d); // prettier-ignore
      }
      if (!sau) khoetThan(0.4 * k);
      return sau ? 60 : 260;
    },
  },
  // đôi cánh băng: mỗi bên bốn mảnh tinh thể rời nhau, vỗ theo nhịp
  34: {
    ten: "Băng tinh dực",
    id: "acc_bang_tinh_duc",
    ve({ be, L, S, k, vai, ngang, sau, phat, khoetThan }) {
      const d = sau ? 80 : 40;
      /** Một mảnh tinh thể thoi dài: bụng dày ở một phần ba, hai mặt sáng tối. */
      const manh = (s, g, r0, dai, day, p) => {
        const [dx, dy] = [s * Math.cos(g), -Math.sin(g)];
        for (let y = 2; y < S.ground - 2; y++)
          for (let x = 2; x < S.W - 2; x++) {
            const [a, b] = [x + 0.5 - vai.x + (ngang ? 2 * k : 0), y + 0.5 - vai.y - 4 * k];
            const t = (a * dx + b * dy - r0) / dai;
            if (t < 0 || t > 1) continue;
            const e = (a * -dy + b * dx) * s;
            const w = day * (t < 0.35 ? lerp(0.35, 1, t / 0.35) : (1 - t) / 0.65);
            if (Math.abs(e) > Math.max(0.5, w)) continue;
            L.put(x, y, t > 0.72 ? SUB : e < 0 ? WHITE : MAIN, t > 0.72 ? 0 : e < 0 ? 0 : 1, p, d);
          }
      };
      for (const s of ngang ? [-1] : [-1, 1])
        for (const [i, [g, r, n]] of [[1.05, 5, 15], [0.5, 5, 15.5], [-0.05, 5, 14], [-0.62, 5, 12]].entries()) manh(s, g + phat * 0.07, r * k * be(s), n * k * be(s), 2.5 * k, 71 + i + (s > 0 ? 4 : 0)); // prettier-ignore
      if (!sau) khoetThan(0.4 * k);
      return sau ? 60 : 260;
    },
  },
};
export const PHU_KIEN_8_MAU = {
  31: [0x58c8e8, 0xf0c850],
  32: [0x5c8c5a, 0xb8c878],
  33: [0xb0403a, 0x3a62b0],
  34: [0x86c8ec, 0x4a86d8],
};
export const MA_PHU_KIEN_8 = Object.keys(PHU_KIEN_8);

/** Ngoại hình vũ khí 36-39: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_8 = {
  // chày kim cương: cán có bầu giữa, đầu bốn gọng cong khép lại quanh lõi
  36: {
    ten: "Kim cương xử",
    id: "ws_kim_cuong_xu",
    chan: "khong",
    mau_chan: GOLD,
    tua: SUB,
    hinh({ s, v }) {
      const a = Math.abs(s);
      if (v < 0.4) {
        const w = 1.2 + 1.4 * Math.max(0, 1 - Math.abs(v - 0.2) / 0.1);
        return a > w ? null : v > 0.13 && v < 0.27 ? [SUB, s < 0 ? 0 : 1] : [GOLD, s < 0 ? 0 : 1];
      }
      const p = (v - 0.4) / 0.6;
      if (p < 0.12) return a < 3 ? [GOLD, s < 0 ? 0 : 2] : null;
      // hai gọng ngoài cong khép về mũi, lõi giữa nhọn; khoảng hở giữa gọng và lõi
      const gong = 4.3 * Math.sin(Math.PI * Math.min(1, 0.22 + p * 0.78));
      if (a < 0.9) return [MAIN, s < 0 ? 0 : 1];
      return Math.abs(a - gong) < 0.95 ? [GOLD, s < 0 ? 0 : 1] : null;
    },
  },
  // ma kiếm: bản sẫm mép gai, gốc lưỡi có con mắt
  37: {
    ten: "Huyết nhãn ma kiếm",
    id: "ws_huyet_nhan",
    chan: "ngang",
    mau_chan: GRIP,
    hinh({ t, s, v }) {
      const a = Math.abs(s);
      const mat = Math.hypot((t - 3) / 1.35, s);
      if (mat < 0.75) return [GRIP, 3];
      if (mat < 1.7) return [WHITE, 0];
      const than = v > 0.7 ? 2.7 * Math.max(0, (1.03 - v) / 0.33) : v < 0.45 ? 3.2 : 2.7;
      // gai hai mép so le, chúc về mũi
      const gai = v < 0.85 ? Math.max(0, 1.7 - du(t + (s < 0 ? 0 : 1.7), 3.4)) : 0;
      if (a > than + gai) return null;
      if (a > than - 0.7) return [SUB, s < 0 ? 0 : 1];
      return a < 0.6 && v > 0.5 ? [SUB, 0] : [MAIN, s < 0 ? 0 : 2];
    },
  },
  // như ý: thân ngọc uốn hai nhịp, đầu mây ba thuỳ viền vàng
  38: {
    ten: "Bích ngọc như ý",
    id: "ws_nhu_y",
    chan: "khong",
    mau_chan: GOLD,
    tua: SUB,
    hinh({ t, s, v, dai }) {
      const x = t - dai * 0.76;
      const thuy = [[0.6, -2.5, 2.2], [0.6, 2.5, 2.2], [1.6, 0, 2.2]]; // prettier-ignore
      const r = Math.min(...thuy.map(([a, b, c]) => Math.hypot(x - a, s - b) - c));
      if (Math.hypot(x - 0.4, s) < 0.95) return [SUB, 0];
      if (r < 0) return r > -0.95 ? [GOLD, s < 0 ? 0 : 1] : [MAIN, s < 0 ? 0 : 1];
      if (v > 0.8) return null;
      const e = s - 1.3 * Math.sin(v * 8);
      if (Math.abs(e) > 1.25) return null;
      return Math.abs(v - 0.36) < 0.05 ? [GOLD, 0] : [MAIN, e < 0 ? 0 : 1];
    },
  },
  // lưỡi chia dọc hai nửa sáng tối, mỗi nửa một chấm màu kia
  39: {
    ten: "Lưỡng nghi kiếm",
    id: "ws_luong_nghi",
    chan: "ngang",
    mau_chan: GOLD,
    tua: SUB,
    hinh({ s, v }) {
      const w = v > 0.74 ? 2.7 * Math.max(0, (1.03 - v) / 0.29) : 2.7;
      if (Math.abs(s) > w) return null;
      // đường chia uốn chữ S dọc lưỡi
      const e = s - 1.1 * Math.sin(v * Math.PI * 2);
      if (Math.hypot((v - 0.27) * 11, s + 0.6) < 0.85) return [SUB, 2];
      if (Math.hypot((v - 0.68) * 11, s - 0.6) < 0.85) return [MAIN, 0];
      return e < 0 ? [MAIN, 0] : [SUB, 1];
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_8_MAU = {
  36: [0xe8f0f4, 0xb83a34],
  37: [0x3c3048, 0xd0342c],
  38: [0x6cc49a, 0xd84a5a],
  39: [0xf0ece0, 0x343848],
};
export const MA_KIEM_LO_8 = Object.keys(KIEM_LO_8);
