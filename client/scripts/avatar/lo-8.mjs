// Lô ngoại hình tám (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 49-52, mặt 47-50, phụ kiện 31-34, ngoại hình vũ khí 36-39. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và bút vẽ với `lo-7.mjs`; món nào người dùng tick thì mới nối vào gói.
import { dangNam } from "./ben-mon.mjs";
import { hai } from "./dau-moi.mjs";
import { lerp, RAMP } from "./layers.mjs";
import { cham, khoen } from "./lo-3.mjs";

const { HAIR, LIP, MAIN, SUB, GOLD, WHITE, GRIP } = RAMP;
const du = (n, m) => ((n % m) + m) % m;

export const TOC_LO_8 = {
  // quan hoa sen: ba cánh trắng chót màu phụ nhọn trên đỉnh, đế vàng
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
        quan(k, [[-0.62, 1.05], [-0.3, 1.16], [0.3, 1.16], [0.62, 1.05]], 2.2); // prettier-ignore
        khoen(k, 0, 0.62, SUB, 3, 2);
      }
    },
    truoc(k, dir) {
      if (dir === "down") {
        quan(k, [[-0.62, 0.98], [-0.3, 1.2], [0.3, 1.2], [0.62, 0.98]], 2); // prettier-ignore
        k.lon([[0.72, 1.4, 0.32], [0.86, 2.1, 0.32], [0.72, 2.9, 0.2]], 3, { tet: true }); // prettier-ignore
        khoen(k, 0.76, 2.65, SUB, 4);
      } else {
        quan(k, [[-0.6, 0.98], [-0.2, 1.18], [0.3, 1.18]], 2); // prettier-ignore
        k.lon([[0.3, 1.3, 0.32], [0.36, 2.05, 0.32], [0.3, 2.8, 0.2]], 3, { tet: true }); // prettier-ignore
        khoen(k, 0.3, 2.55, SUB, 4, 1);
      }
    },
  },
  // búi cao tròn, hai trâm vàng chếch hai bên, đầu trâm bông ngọc rủ tua ngang má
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
      hai((s) => buDao(k, s, 0.6, 1.45, 3));
    },
    truoc(k, dir) {
      if (dir === "down") {
        k.bau(0, -1.4, 0.72, 0.58, 3);
        k.day(0, -0.92, 0.55, 3.3);
        for (const i of [-1, 0]) cham(k, 0, -1.4, SUB, i + 1, 3.4, i, 0);
        hai((s) => buDao(k, s, 0.6, 1.45, 4));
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
      const n = Math.round(k.R * 2.9);
      // góc chéo gọi trên lớp trống (chỉ có nét riêng): khi đó rải trong bề rộng đầu
      const trong = !k.L.ramp.some((r) => r >= 0);
      for (let j = -Math.round(k.R * 0.6); j < n; j++)
        for (let i = -2 * k.R; i < 2 * k.R; i++) {
          // dải sao chảy chéo từ trên trái xuống dưới phải, ngoài dải chỉ lác đác
          const xa = Math.abs(i + 0.5 - (j / k.R - 1.1) * k.R * 0.42);
          const h = du(i * 7 + j * 11, 13);
          if (h !== 0 && !(h === 5 && xa < 2.2)) continue;
          const [x, y] = [k.T.ox + i + (j > k.R + 2 ? sway : 0), k.T.oy + j];
          const co = (a, b) => k.L.at(a, b) === HAIR;
          if (trong ? Math.abs(i + 0.5) > k.R * 0.8 : !co(x, y) || !co(x - 1, y) || !co(x + 1, y)) continue; // prettier-ignore
          k.L.put(x, y, h ? GOLD : WHITE, 0, 26, 1);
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
/** Quan sen dựng từ (u, -0,85) lên: ba cánh nhọn tách nhau, chót và viền màu phụ, đế vàng. */
const SEN = [
  "......s......",
  ".....sss.....",
  ".ss..sws..ss.",
  ".sws.www.sws.",
  "sswwkwwwkwwss",
  ".swwkwwvkwvs.",
  "..wwwkvkvvv..",
  "..GGGGGgggg..",
];
function sen(k, u, d) {
  const B = { s: [SUB, 1], w: [WHITE, 0], v: [WHITE, 1], k: [SUB, 3], G: [GOLD, 0], g: [GOLD, 1] };
  SEN.forEach((h, j) => {
    for (let i = 0; i < 13; i++) if (B[h[i]]) cham(k, u, -0.8, ...B[h[i]], d, i - 7, j - 8); // prettier-ignore
  });
}
/** Vòng bím quấn cổ qua các mốc (u, v). */
function quan(k, moc, d) {
  k.lon(moc.map(([u, v]) => [u, v, 0.34]), d, { tet: true }); // prettier-ignore
  k.lon(moc.map(([u, v]) => [u, v + 0.2, 0.34]), d - 0.1, { tet: true }); // prettier-ignore
}
/** Trâm bộ dao phía `s`: thân vàng chếch lên từ `u0` ra `u1`, đầu trâm là bông ngọc, dưới bông rủ tua ngắn ngang má. */
function buDao(k, s, u0, u1, d) {
  const { R } = k;
  const [a, b] = [Math.round(u0 * R), Math.round(u1 * R)];
  const dat = (i, j, r, t, dd = 0) => cham(k, 0, -1.2, r, t, d + dd, s > 0 ? i : -1 - i, j);
  for (let i = a; i < b; i++) for (const j of [0, 1]) dat(i, j - Math.round((i - a) / 2), GOLD, j);
  const y = -Math.round((b - a) / 2);
  // bông năm điểm nhuỵ vàng; tua dày ba điểm cho viền mực không nuốt hết màu
  for (let j = -2; j <= 2; j++)
    for (let i = -2; i <= 2; i++)
      if (Math.abs(i) + Math.abs(j) < 4) dat(b - 1 + i, y + j, i || j ? SUB : GOLD, i < 0 ? 0 : 1, 0.2); // prettier-ignore
  for (let j = 3; j <= Math.round(R * 1.25); j++)
    for (const i of [-1, 0, 1]) dat(b - 1 + i, y + j, j === 3 ? SUB : GOLD, i > 0 ? 1 : 0, 0.1);
}
export const MA_TOC_LO_8 = Object.keys(TOC_LO_8).map(Number);

/** Khuôn mặt 47-50: cùng trường với `MAT_LO_3`. */
export const MAT_LO_8 = {
  47: {
    ten: "ngậm cỏ lãng tử",
    cho: "chung",
    may: [[-2, 3], [-3, 3], [-2, 3]], // prettier-ignore
    duoi: -1,
    mo: 0,
    moi: [[0, 0, 2], [1, 0, 2]], // prettier-ignore
    // cọng cỏ vàng ngậm chéo ở khoé miệng
    them(c) {
      const [x, s] = c.ngang ? [c.ox + 2, -1] : [c.giua.at(-1), 1];
      for (const [i, j, t] of [[1, 0, 1], [2, 0, 1], [3, -1, 0], [4, -1, 0]]) c.cham(x + s * i, c.my + j, GOLD, t); // prettier-ignore
    },
  },
  48: {
    ten: "linh phù trấn ngạch",
    cho: "chung",
    may: [[-2, 2], [-2, 2], [-2, 3]], // prettier-ignore
    duoi: 0,
    mo: 1,
    moi: [[0, 0, 1]],
    // lá bùa vàng dán giữa trán rủ xuống sống mũi, vạch chu sa gấp khúc (nét trang trí, không thành chữ)
    them(c) {
      const [a, b] = [c.giua[0], c.giua.at(-1)];
      const cot = c.ngang ? [a - 1, a] : [a, b];
      for (let y = -5; y <= c.day; y++)
        for (const x of cot) {
          const son = y === -5 || (y < c.day && du(x - a + y, 3) === 0);
          c.cham(x, y, son ? LIP : GOLD, son ? 3 : 0);
        }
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
    // dây vàng vắt ngang sống mũi, rủ hai giọt vàng ở má
    them(c) {
      const y = c.day + 1;
      const n = c.nua(y) - 0.3;
      const [a, b] = c.ngang ? [-1, n / 1.12] : [-n, n];
      for (let i = Math.ceil(a - 0.5); i + 0.5 <= b; i++) c.cham(c.ox + i, y, GOLD, du(i, 2));
      // hai giọt vàng ở má: thưa để không thành hàm răng
      for (const [x, s] of c.trong) c.cham(x + s * 2, y + 1, GOLD, 1);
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
  // trận đồ sáng dưới chân: vành bầu dục vòng quanh gấu áo, tám nút vàng xoay theo nhịp
  31: {
    ten: "Trận đồ hộ túc",
    id: "acc_tran_do",
    ve({ L, S, J, k, hong, phat, khoetThan }) {
      const [rx, ry] = [16.5 * k, 6.6 * k];
      const [cx, cy] = [Math.max(rx + 2, Math.min(S.W - rx - 2, hong.x)), S.ground - ry - 1];
      for (let y = 2; y < S.H - 2; y++)
        for (let x = 2; x < S.W - 2; x++) {
          const [a, b] = [(x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry];
          const r = Math.hypot(a, b);
          if (r > 1 || r < 0.48) continue;
          const g = du(Math.atan2(b, a) / (Math.PI / 4) + phat * 0.5, 1);
          const nut = g < 0.13 || g > 0.87;
          // cung trước vòng qua trước gấu áo, cung sau khuất sau thân
          L.put(x, y, nut ? SUB : MAIN, nut ? 0 : r > 0.74 ? 1 : 0, 71, b > 0.1 ? 300 : 40);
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
      const nam = dangNam(J, hong, k);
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
            if (w < 0.8 || Math.abs(e) > w) continue;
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
      // hai gọng ngoài cong khép về mũi ôm lõi trắng, giữa gọng và lõi là khe tối
      const gong = 4.6 * Math.sin(Math.PI * Math.min(1, 0.24 + p * 0.76));
      if (a > gong + 0.6) return null;
      return a < 1 ? [MAIN, s < 0 ? 0 : 1] : a > gong - 1.6 ? [GOLD, s < 0 ? 0 : 1] : [GRIP, 3];
    },
  },
  // ma kiếm: bản sẫm mép gai đỏ, một mạch máu gấp khúc chạy dọc lưỡi
  37: {
    ten: "Huyết văn ma kiếm",
    id: "ws_huyet_van",
    chan: "ngang",
    mau_chan: GRIP,
    tua: SUB,
    hinh({ t, s, v }) {
      const a = Math.abs(s);
      const than = v > 0.62 ? 2.9 * Math.max(0, (1.03 - v) / 0.41) : 2.9;
      // gai hai mép so le, chúc về mũi
      const gai = v < 0.8 ? Math.max(0, 2.2 - du(t + (s < 0 ? 0 : 2), 4)) : 0;
      if (a > than + gai) return null;
      const mach = s - 1.1 * (Math.abs(du(t, 4) - 2) - 1);
      if (v < 0.86 && Math.abs(mach) < 0.62) return [SUB, 1];
      return a > than ? [SUB, 1] : [MAIN, s < 0 ? 0 : 2];
    },
  },
  // như ý: thân ngọc uốn hai nhịp, đầu mây ba thuỳ, ngọc đỏ giữa
  38: {
    ten: "Bích ngọc như ý",
    id: "ws_nhu_y",
    chan: "khong",
    mau_chan: GOLD,
    tua: SUB,
    hinh({ t, s, v, dai }) {
      const x = t - dai * 0.76;
      const thuy = [[-0.2, -2.9, 2], [-0.2, 2.9, 2], [1.4, 0, 2.5]]; // prettier-ignore
      const r = Math.min(...thuy.map(([a, b, c]) => Math.hypot(x - a, s - b) - c));
      if (Math.hypot(x - 0.9, s) < 1.2) return [SUB, 0];
      if (r < 0) return [MAIN, s < -1 ? 0 : s > 1.6 ? 2 : 1];
      if (v > 0.8) return null;
      const e = s - 1.2 * Math.sin(v * 7);
      if (Math.abs(e) > 1.6) return null;
      return Math.abs(v - 0.36) < 0.06 ? [GOLD, 0] : [MAIN, e < 0 ? 0 : 1];
    },
  },
  // lưỡi chia dọc hai nửa sáng tối
  39: {
    ten: "Lưỡng nghi kiếm",
    id: "ws_luong_nghi",
    chan: "ngang",
    mau_chan: GOLD,
    tua: SUB,
    hinh({ s, v }) {
      const w = v > 0.74 ? 3 * Math.max(0, (1.03 - v) / 0.29) : 3;
      if (Math.abs(s) > w) return null;
      // đường chia uốn chữ S dọc lưỡi
      const e = s - 1.1 * Math.sin(v * Math.PI * 2);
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
