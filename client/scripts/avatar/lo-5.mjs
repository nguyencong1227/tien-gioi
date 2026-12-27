// Lô ngoại hình năm (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 33-38, mặt 31-36, phụ kiện 19-22, ngoại hình vũ khí 20-25. Đã duyệt 25/12, nằm trong gói game.
// Cùng dạng bảng và bút vẽ với `lo-4.mjs`; món nào người dùng tick thì mới nối vào gói.
import { hai, hoa } from "./dau-moi.mjs";
import { lerp, RAMP } from "./layers.mjs";
import { cham, khoen } from "./lo-3.mjs";

const { HAIR, LIP, MAIN, SUB, GOLD, WHITE, GRIP } = RAMP;
const du = (n, m) => ((n % m) + m) % m;

export const TOC_LO_5 = {
  // đầu cạo nhẵn, chân tóc mờ sát gáy, chấm giới trên trán
  33: {
    ten: "thiền sư",
    cho: "nam",
    dai: 0,
    rong: 0,
    mai: "vuot",
    mai_ben: 0,
    bui: null,
    troc: true,
    sau(k, dir) {
      if (dir !== "up") return;
      // nhìn sau: chân tóc lấm tấm quanh gáy
      for (let v = 1; v < k.R * 0.8; v++) for (let u = -k.R + 2; u < k.R - 2; u++) if (du(u + v * 2, 4) === 0) cham(k, 0, 0, HAIR, 0, 1, u, v); // prettier-ignore
    },
    truoc(k, dir) {
      // hai cột chấm trên đỉnh trán
      const x = dir === "down" ? 0 : 0.2;
      for (const j of [0, 2]) for (const i of dir === "down" ? [-3, -1, 0, 2] : [-1, 1]) if (dir !== "down" || j || i === -1 || i === 0) cham(k, x, -0.95, HAIR, 1, 3, i, j); // prettier-ignore
    },
  },
  // tóc hoang dài, dải buộc trán, ba lông chim giắt bên đầu
  34: {
    ten: "man hoang lông vũ",
    cho: "nam",
    dai: 2.2,
    rong: 1.15,
    mai: "thua",
    mai_ben: 1,
    bui: null,
    sau(k, dir) {
      if (dir === "up") { daiTran(k, 2, dir); longVu(k, -0.75, -1, 2); } // prettier-ignore
      else if (dir === "right") tua(k, [[-1, 0.2], [-1.05, 0.9], [-1, 1.6]], -1, 1); // prettier-ignore
      else hai((s) => tua(k, [[1, 0.5], [1.05, 1.2]], s, 1));
    },
    truoc(k, dir) {
      daiTran(k, 3, dir);
      if (dir === "down") longVu(k, 0.75, 1, 4);
      else longVu(k, -0.35, -1, 4);
    },
  },
  // khăn trùm kín đỉnh đầu thắt nút sau gáy, tóc ngắn ló ra
  35: {
    ten: "khăn trùm hải khách",
    cho: "nam",
    dai: 0.8,
    rong: 0.8,
    mai: "thua",
    mai_ben: 0.55,
    bui: null,
    sau(k, dir) {
      if (dir === "up") {
        khan(k, 2, dir);
        // nút thắt và hai đuôi khăn
        for (const [i, j, t] of [[-1, 0, 0], [0, 0, 1], [-1, 1, 1], [0, 1, 2]]) cham(k, 0, 0.05, SUB, t, 4, i, j); // prettier-ignore
        hai((s) => { for (let i = 1; i < k.R * 1.1; i++) for (const w of [0, 1]) cham(k, 0, 0.2, SUB, w * 2, 3.5, s * Math.round(1 + i * 0.35) + w - (s < 0 ? 1 : 0), i); }); // prettier-ignore
      } else if (dir === "right") for (const k2 of [0, 1]) for (let i = 0; i < k.R * (1.2 - k2 * 0.3); i++) for (const w of [0, 1]) cham(k, -1, -0.1, SUB, w * 2, 2, -Math.round(i * (k2 ? 0.55 : 0.3)) - w, i); // prettier-ignore
    },
    truoc(k, dir) {
      khan(k, 4, dir);
    },
  },
  // lọn tóc cuộn hình rắn vươn cao, trâm vàng xuyên ngang
  36: {
    ten: "linh xà kế",
    cho: "nu",
    dai: 1.8,
    rong: 0.75,
    mai: "lech",
    mai_ben: 0.9,
    bui: null,
    sau(k, dir) {
      if (dir === "up") xaKe(k, 0, -1, 2);
    },
    truoc(k, dir) {
      xaKe(k, dir === "down" ? 0 : -0.25, dir === "down" ? 1 : -1, 3);
    },
  },
  // tóc ngắn ngang cằm, nơ bướm lớn sau đầu
  37: {
    ten: "đoản phát nơ bướm",
    cho: "nu",
    dai: 1,
    rong: 1.02,
    mai: "thua",
    mai_ben: 0.95,
    bui: null,
    sau(k, dir) {
      if (dir === "up") noBuom(k, 0, -0.35, 1, 3);
      // nhìn thẳng: hai cánh nơ ló ra hai bên đỉnh đầu
      else if (dir === "down") noBuom(k, 0, -1.05, 1.1, 1);
      else noBuom(k, -0.95, -0.55, 0.55, 2);
    },
    truoc() {},
  },
  // tóc dài tết nhiều bím nhỏ, hạt vàng, chuỗi trán
  38: {
    ten: "bách biện tây vực",
    cho: "nu",
    dai: 2.3,
    rong: 1.02,
    mai: "ngoi",
    mai_ben: 0.7,
    bui: null,
    sau(k, dir, sway) {
      const l = sway / k.R;
      if (dir === "down") return;
      const cot = dir === "up" ? [-0.85, -0.42, 0, 0.42, 0.85] : [-0.95, -0.6];
      for (const [n, u] of cot.entries()) {
        const d = 2.2 + (n & 1 ? 0 : 0.35);
        k.lon([[u, -0.3, 0.17], [u, 1, 0.19], [u + l, d, 0.13]], 2, { tet: true }); // prettier-ignore
        for (const v of n & 1 ? [0.6, 1.5] : [0.9, 1.8])
          khoen(k, u + (l * v) / d, v, GOLD, 3, 1, 1);
      }
    },
    truoc(k, dir) {
      const bim = (u, dai) => {
        k.lon([[u, 0, 0.17], [u * 1.04, dai * 0.5, 0.2], [u, dai, 0.12]], 3.2, { tet: true }); // prettier-ignore
        khoen(k, u, dai * 0.45, GOLD, 4, 1, 1);
        khoen(k, u, dai * 0.85, GOLD, 4, 1, 1);
      };
      if (dir === "down") hai((s) => bim(s * 1.05, 1.9));
      else bim(-0.3, 1.8);
      // chuỗi trán: hạt vàng, viên đỏ giữa
      const n = Math.round(k.R * 0.72);
      for (let i = -n; i < n; i++) if (dir === "down" || i > -n * 0.4) cham(k, 0, -0.62, GOLD, du(i, 2), 4, i, Math.round((1 - ((i + 0.5) / n) ** 2) * 1.4)); // prettier-ignore
      const x = dir === "down" ? 0 : 0.55;
      for (const [i, j, t] of [[-1, 2, 0], [0, 2, 1], [-1, 3, 1], [0, 3, 2]]) cham(k, x, -0.62, LIP, t, 4.1, i, j - (dir === "down" ? 0 : 1)); // prettier-ignore
    },
  },
};
/** Lọn nhọn chỉa ra ngoài ở mép tóc. */
const tua = (k, ds, s, d) => ds.forEach(([u, v]) => k.lon([[s * Math.abs(u) * 0.8, v - 0.2, 0.3], [s * Math.abs(u) * 1.12, v + 0.15, 0.2], [s * Math.abs(u) * 1.3, v + 0.5, 0.08]], d)); // prettier-ignore
/** Dải buộc trán hai hàng, nút vàng ở giữa. */
function daiTran(k, d, dir) {
  const n = Math.round(k.R * 0.98);
  for (let i = -n; i < n; i++) for (const j of [0, 1]) cham(k, 0, -0.68, SUB, j ? 2 : i < 0 ? 0 : 1, d, i, j); // prettier-ignore
  if (dir !== "up") for (const i of [-1, 0]) cham(k, dir === "down" ? 0 : 0.5, -0.68, GOLD, i + 1, d + 0.1, i, 0); // prettier-ignore
}
/** Ba lông chim xoè như nan quạt từ một bên đầu; `s` = phía xoè. */
function longVu(k, u, s, d) {
  for (const [n, [doc, dai, r]] of [[0.12, 1.25, WHITE], [0.75, 1.1, SUB], [1.7, 0.95, WHITE]].entries()) {
    const m = Math.round(dai * k.R);
    const l = Math.hypot(1, doc);
    for (let i = 0; i < m; i++) {
      const [x, y] = [Math.round((s * i * doc) / l), -Math.round(i / l)];
      for (const w of [0, 1]) cham(k, u, -0.75, i > m - 2 ? GRIP : r, i > m - 2 ? 1 : w ? 1 : 0, d + n * 0.1, x + (doc > 1 ? 0 : w), y + (doc > 1 ? w : 0)); // prettier-ignore
    }
  }
} // prettier-ignore
/** Khăn trùm: phủ chỏm đầu tới trán, viền dưới màu nhạt, nếp chéo. */
function khan(k, d, dir) {
  const { R } = k;
  for (let v = -R - 1; v <= -Math.round(R * (dir === "up" ? 0.05 : 0.52)); v++) {
    const n = Math.sqrt(Math.max(0, (R + 1.4) ** 2 - v * v));
    for (let i = Math.ceil(-n); i < n; i++) {
      const vien = v > -Math.round(R * (dir === "up" ? 0.05 : 0.52)) - 1;
      const u = i / n;
      cham(k, 0, 0, vien ? WHITE : SUB, vien ? (i & 1 ? 1 : 0) : du(i - v, 5) === 0 ? 2 : u < -0.3 ? 0 : 1, d, i, v); // prettier-ignore
    }
  }
}
/** Búi cuộn ba vòng nhỏ dần như rắn khoanh, đầu lọn ngóc về phía `s`. */
function xaKe(k, u, s, d) {
  k.bau(u, -1.05, 0.78, 0.3, d);
  k.bau(u - s * 0.06, -1.4, 0.56, 0.27, d + 0.2);
  k.bau(u + s * 0.08, -1.7, 0.36, 0.22, d + 0.4);
  // khe tối giữa các vòng, chếch theo chiều cuộn
  for (const [v, n] of [[-1.22, 4], [-1.55, 3]]) for (let i = -n; i < n; i++) cham(k, u, v, HAIR, 3, d + 0.6, i, Math.round((s * i) / 4)); // prettier-ignore
  // đầu lọn ngóc sang bên
  for (const [i, j, t] of [[3, 0, 0], [4, 0, 1], [4, -1, 0], [5, -1, 1], [5, -2, 1]]) cham(k, u, -1.6, HAIR, t, d + 0.7, s * i, j); // prettier-ignore
  // trâm vàng xuyên ngang, đầu ngọc
  const n = Math.round(k.R * 0.95);
  for (let i = 0; i < 3; i++) for (const m of [-1, 1]) cham(k, u, -1.02, GOLD, i, d + 0.8, m * (n - i), 0); // prettier-ignore
  for (const j of [1, 2]) cham(k, u, -1.02, SUB, j - 1, d + 0.9, s * n, j);
  hoa(k, u - s * 0.4, -0.9, d + 1);
}
/** Nơ bướm: hai cánh phồng xếp nếp, nút giữa, hai đuôi buông. */
function noBuom(k, u, v, to, d) {
  const n = Math.round(k.R * 1.15 * to);
  hai((s) => {
    for (let i = 1; i <= n; i++) {
      const h = 1 + (i / n) * k.R * 0.42 * (i === n ? 0.7 : 1);
      for (let j = -Math.round(h); j <= Math.round(h); j++) cham(k, u, v, SUB, Math.abs(j) < 1 && i < n - 1 ? 2 : j < 0 ? 0 : 1, d, s * i - (s < 0 ? 0 : 1), j); // prettier-ignore
    }
    for (let i = 2; i < k.R * 0.95; i++) for (const w of [0, 1]) cham(k, u, v, SUB, w ? 2 : 1, d - 0.2, s * Math.round(1 + i * 0.4) + w - 1, i); // prettier-ignore
  });
  for (const i of [-1, 0]) for (const j of [-1, 0, 1]) cham(k, u, v, GOLD, j + 1, d + 0.2, i, j);
}
export const MA_TOC_LO_5 = Object.keys(TOC_LO_5).map(Number);

/** Khuôn mặt 31-36: cùng trường với `MAT_LO_3`. */
export const MAT_LO_5 = {
  31: {
    ten: "thần mục",
    cho: "chung",
    may: [[-2, 3], [-3, 3], [-3, 2]], // prettier-ignore
    duoi: -1,
    mo: 1,
    moi: [[0, 0, 2]],
    // con mắt thứ ba dựng giữa trán, viền vàng
    them(c) {
      const [a, b] = c.ngang ? [c.giua[0] - 1, c.giua[0]] : c.giua;
      for (const [x, y, r, t] of [[a, -4, GOLD, 0], [b, -4, GOLD, 1], [a, -3, LIP, 0], [b, -3, LIP, 2], [a, -2, LIP, 1], [b, -2, LIP, 2], [a, -1, GOLD, 1], [b, -1, GOLD, 2]]) c.cham(x, y, r, t); // prettier-ignore
      for (const [x, s] of c.ngang ? [[a, -1]] : [[a, -1], [b, 1]]) c.cham(x + s, -3, GOLD, 1); // prettier-ignore
    },
  },
  32: {
    ten: "tuyết liên trang",
    cho: "nu",
    may: [null, [-3, 1], [-3, 1]],
    duoi: -1,
    mo: 2,
    mi_day: true,
    moi: [[0, 0, 0]],
    // ba cánh hoa trắng dưới đuôi một mắt, nhuỵ vàng, giọt trắng giữa mày
    them(c) {
      const [x, s] = c.trong.at(-1);
      const y = c.day + 2;
      const d = c.day > 1 ? 0 : -1; // thân nhỏ má hẹp: hoa lùi vào một cột
      for (const [i, j, r, t] of [[2, 0, WHITE, 0], [1, 1, WHITE, 0], [3, 1, WHITE, 1], [2, 1, GOLD, 0], [2, 2, WHITE, 1]]) c.cham(x + s * (i + d), y + j - 1, r, t); // prettier-ignore
      for (const g of c.giua) c.cham(g, -2, WHITE, 0);
    },
  },
  33: {
    ten: "kim giáp diện",
    cho: "chung",
    may: [[-2, 3], [-2, 3], [-3, 3]], // prettier-ignore
    duoi: -1,
    mo: 1,
    moi: [],
    // mặt nạ kim loại che nửa dưới, sống giữa nhô, ba khe thở
    them(c) {
      const y0 = c.day + 1;
      for (let y = y0; c.nua(y) > 1.5; y++) {
        const n = c.nua(y) - 0.3;
        const [a, b] = c.ngang ? [0, n / 1.12] : [-n, n];
        for (let i = Math.ceil(a - 0.5); i + 0.5 <= b; i++) {
          const g = c.ngang ? i - Math.round(b) + 2 : Math.abs(i + 0.5) - 0.5;
          const khe = y === y0 + 2 && (c.ngang ? du(i, 2) === 0 : g > 0 && du(g, 2) === 0);
          c.cham(c.ox + i, y, khe ? HAIR : GOLD, khe ? 3 : y === y0 ? 0 : g === 0 ? 0 : g > 2 ? 2 : 1); // prettier-ignore
        }
      }
    },
  },
  34: {
    ten: "chiến văn",
    cho: "nam",
    may: [[-1, 3], [-2, 3], [-3, 3]], // prettier-ignore
    duoi: null,
    mo: 1,
    moi: [[0, 0, 2], [1, 0, 3]], // prettier-ignore
    // hai vạch sơn đỏ chéo mỗi má, một vạch dọc cằm
    them(c) {
      for (const [x, s] of c.trong)
        for (const [i, y] of c.day > 1 ? [[0, 1], [1, 1], [2, 0], [3, 0], [0, 3], [1, 3], [2, 2], [3, 2]] : [[0, 1], [1, 1], [2, 0], [3, 0], [1, 3], [2, 2]]) c.cham(x + s * i, c.day + y, LIP, i > 1 ? 2 : 1); // prettier-ignore
      for (const x of c.giua) c.cham(x, c.my + 1, LIP, 2);
    },
  },
  35: {
    ten: "lệ chí hồng thần",
    cho: "nu",
    may: [[-2, 2], [-3, 2], [-3, 1]], // prettier-ignore
    duoi: 0,
    mo: 1,
    mi_day: true,
    ma_hong: true,
    moi: [[0, 0, 0], [1, 0, 1]], // prettier-ignore
    // nốt ruồi dưới đuôi mắt, phấn đỏ ở khoé mắt
    them(c) {
      const [x, s] = c.trong.at(-1);
      c.cham(x + s * 2, c.day + 1, HAIR, 3);
      for (const [a, b] of c.trong) for (const [i, y] of [[2, 1], [3, 0], [3, -1]]) c.cham(a + b * i, y, LIP, 0); // prettier-ignore
    },
  },
  36: {
    ten: "băng vải chiến thương",
    cho: "chung",
    may: [null, [-2, 3], [-2, 2]],
    duoi: null,
    mo: 1,
    moi: [[0, 0, 2], [1, 0, 2]], // prettier-ignore
    // băng ngang sống mũi, miếng dán chéo trên trán
    them(c) {
      const y = c.day + 1;
      const n = c.nua(y) - 0.4;
      const [a, b] = c.ngang ? [0, n / 1.12] : [-n, n];
      for (let i = Math.ceil(a - 0.5); i + 0.5 <= b; i++) c.cham(c.ox + i, y, WHITE, du(i, 3) === 0 ? 2 : 0); // prettier-ignore
      const [g] = c.giua;
      if (c.day > 1) for (const x of c.giua) c.cham(x, y - 1, WHITE, 1);
      for (const [i, j, t] of [[1, -2, 0], [2, -3, 1], [1, -3, 0], [2, -2, 2]]) c.cham(g - i - 1, j, WHITE, t); // prettier-ignore
    },
  },
};
export const MA_MAT_LO_5 = Object.keys(MAT_LO_5).map(Number);

/** Phụ kiện 19-22: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_5 = {
  // mây ngũ sắc cuộn quanh bàn chân, nhấp nhô theo nhịp
  19: {
    ten: "Tường vân hộ túc",
    id: "acc_tuong_van",
    ve({ S, k, hong, phat, ngang, sau, cham }) {
      const day = S.ground - 2;
      const CUM = [[-11, 0, 3.6], [-5, -1, 4.4], [2, 0, 3.8], [8, -1, 4.2], [13, 1, 2.8]]; // prettier-ignore
      const o = new Map();
      CUM.forEach(([dx, dy, r], n) => {
        const cx = hong.x + (sau ? -1 : 1) * dx * k * (ngang ? 0.9 : 1);
        const cy = day - 1.5 * k + dy + (n & 1 ? phat : -phat) * 0.6;
        const R = r * k;
        for (let y = Math.floor(cy - R); y <= day; y++)
          for (let x = Math.floor(cx - R); x <= cx + R; x++) {
            const e = Math.hypot(x + 0.5 - cx, (y + 0.5 - cy) * 1.15) / R;
            if (e > 1 || x < 2 || x > S.W - 3) continue;
            const cao = (y - cy) / R;
            // cuộn: mép trên trắng, ruột có vòng xoắn màu phụ
            const v = [e > 0.72 ? WHITE : e > 0.42 && e < 0.62 && cao < 0.4 ? SUB : MAIN, cao < -0.2 ? 0 : cao < 0.5 ? 1 : 2]; // prettier-ignore
            if (!o.has(`${x},${y}`) || n & 1) o.set(`${x},${y}`, [x, y, ...v]);
          }
      });
      for (const v of o.values()) cham(...v, 300);
      return 0;
    },
  },
  // hai lồng đèn đỏ lơ lửng, tua vàng, ruột sáng
  20: {
    ten: "Phù đăng dẫn lộ",
    id: "acc_phu_dang",
    ve({ S, J, k, vai, hong, phat, ngang, sau, cham }) {
      const s = sau ? -1 : 1;
      const DEN = ["..kk..", ".gggg.", "mmoomm", "mowwom", "mowwom", "mmoomm", ".gggg.", "..ss..", "..ss.."]; // prettier-ignore
      const M = {
        k: [GRIP, 2],
        g: [GOLD, 1],
        m: [MAIN, 1],
        o: [MAIN, 0],
        w: [WHITE, 0],
        s: [SUB, 1],
      };
      for (const [n, [dx, y]] of [[ngang ? -14 : -14, J.headAnchor.y - 3 * k], [14, (vai.y + hong.y) / 2 - 3 * k]].entries()) {
        const x0 = Math.round(Math.max(2, Math.min(S.W - 8, vai.x + s * dx * k - 3)));
        const y0 = Math.round(Math.max(2, Math.min(S.ground - 12, y + (n ? phat : -phat))));
        DEN.forEach((h, j) => [...h].forEach((c, i) => {
          const [x, y] = [x0 + i + (j > 6 && phat > 0.5 ? 1 : 0), y0 + j];
          // nằm ngã thì đèn thấp ngang đầu: chừa mặt ra
          if (M[c] && Math.hypot(x + 0.5 - J.headAnchor.x, y + 0.5 - J.headAnchor.y) > S.headR * 0.62) cham(x, y, ...M[c], 300);
        })); // prettier-ignore
      } // prettier-ignore
      return 0;
    },
  },
  // mai rùa lớn đeo sau lưng, vân lục giác, dây vải chéo ngực
  21: {
    ten: "Quy giáp hộ thân",
    id: "acc_quy_giap",
    ve({ L, S, J, k, vai, hong, G, ngang, sau, truoc, cheo, nguc, cham, khoetThan, khoetTay }) {
      const cy = (vai.y + hong.y) / 2 + 1.5 * k;
      const [rx, ry] = [ngang ? 5.4 * k : G.shHW + 6.4 * k, 11.5 * k];
      // người dạt sát mép ô thì mai dịch vào, không bị xén phẳng
      const cx = Math.max(rx + 2, Math.min(S.W - rx - 2, vai.x - (ngang ? G.chestD + 3 * k : cheo ? 2.5 * k : 0))); // prettier-ignore
      for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
        for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
          const [p, q] = [(x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry];
          const e = Math.hypot(p, q);
          if (e > 1 || x < 2 || x > S.W - 3 || y < 2 || y > S.ground - 3) continue;
          const [a, b] = [x + 0.5 - cx, y + 0.5 - cy];
          // vân mai: đường nối các tâm ô so le
          const hang = Math.floor((b + 30.5 * k) / (5 * k));
          const u = du(a + (hang & 1 ? 3.5 * k : 0) + 3.5 * k * 9, 7 * k) - 3.5 * k;
          const v = du(b + 30.5 * k, 5 * k) - 2.5 * k;
          const khe = Math.abs(u) > 2.9 * k - Math.abs(v) * 0.1 || Math.abs(v) > 2 * k;
          const r = e > 0.82 ? SUB : khe ? MAIN : MAIN;
          L.put(x, y, r, e > 0.82 ? (p + q < 0 ? 0 : 1) : khe ? 3 : u + v < -1 ? 0 : 1, 71, sau ? 80 : 40); // prettier-ignore
        }
      if (truoc) {
        khoetThan(0.4 * k);
        // hai quai qua vai
        const { x: ax, y: ay } = J.headAnchor;
        for (const s of [-1, 1])
          for (let i = 1; i < 8 * k; i++) {
            const [x, y] = [Math.round(nguc.x + s * G.shHW * 0.62 - 0.5), Math.round(vai.y + i)];
            if (Math.hypot(x + 0.5 - ax, y - ay) > S.headR + 0.5) for (const w of [0, 1]) cham(x + w, y, GRIP, w * 2, 300); // prettier-ignore
          }
      } else khoetTay(1 * k);
      return sau ? 60 : 260;
    },
  },
  // gùi tre đan đầy cỏ thuốc và hoa đeo sau lưng
  22: {
    ten: "Gùi linh thảo",
    id: "acc_gui_thao",
    ve({ L, S, J, k, vai, hong, G, ngang, sau, truoc, cheo, nguc, cham, khoetThan, khoetTay }) {
      const y0 = vai.y + 1 * k;
      const y1 = hong.y + 2 * k;
      const cx = vai.x - (ngang ? G.chestD + 4 * k : cheo ? 3.5 * k : 0);
      const d = sau ? 80 : 40;
      const nua = (t) => (ngang ? lerp(5, 3.6, t) : cheo ? lerp(7, 5, t) : lerp(8.4, 6, t)) * k;
      for (let y = Math.round(y0); y <= y1; y++) {
        const w = nua((y - y0) / (y1 - y0));
        for (let x = Math.ceil(cx - w - 0.5); x + 0.5 <= cx + w; x++) {
          if (x < 2 || x > S.W - 3) continue;
          const j = y - Math.round(y0);
          const vien = j < 2 || y > y1 - 1;
          const dan = du(Math.floor((x - Math.round(cx)) / 2) + (j >> 1), 2);
          L.put(x, y, MAIN, vien ? (j ? 2 : 0) : dan ? 1 : 2, 71, d);
        }
      }
      // cỏ thuốc: lá vươn cao thấp, xen bông trắng và quả vàng
      const n = Math.round(nua(0));
      const LA = [7, 4, 9, 6, 11, 5, 8, 10, 4, 7, 9, 5];
      for (let i = -n; i < n; i++) {
        const cao = Math.round(LA[du(i, 12)] * k * 0.95);
        for (let j = 1; j <= cao; j++) {
          const [x, y] = [Math.round(cx + i * (1 + j * 0.03)), Math.round(y0) - j];
          if (x < 2 || x > S.W - 3 || y < 2) continue;
          const chot = j >= cao - 1 && du(i, 3) === 1;
          L.put(x, y, chot ? (du(i, 2) ? WHITE : GOLD) : SUB, chot ? 0 : du(i + (j >> 1), 3), 72, d - 1); // prettier-ignore
        }
      }
      if (truoc) {
        khoetThan(0.4 * k);
        const { x: ax, y: ay } = J.headAnchor;
        for (const s of [-1, 1])
          for (let i = 1; i < 9 * k; i++) {
            const [x, y] = [Math.round(nguc.x + s * G.shHW * 0.62 - 0.5), Math.round(vai.y + i)];
            if (Math.hypot(x + 0.5 - ax, y - ay) > S.headR + 0.5) for (const w of [0, 1]) cham(x + w, y, GRIP, w ? 2 : 1, 300); // prettier-ignore
          }
      } else khoetTay(1 * k);
      return sau ? 60 : 260;
    },
  },
};
export const PHU_KIEN_5_MAU = {
  19: [0xf4d6e4, 0x8fb8f0],
  20: [0xe0463c, 0xf0b040],
  21: [0x5f8a4c, 0xb8924e],
  22: [0xb98d52, 0x4f9a4c],
};
export const MA_PHU_KIEN_5 = Object.keys(PHU_KIEN_5);

/** Ngoại hình vũ khí 20-25: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_5 = {
  // cán dài, lưỡi đao bản lớn bụng cong
  20: {
    ten: "Bán nguyệt đao",
    id: "ws_ban_nguyet",
    chan: "khong",
    mau_chan: GRIP,
    tua: SUB,
    hinh({ s, v }) {
      if (v < 0.28) return Math.abs(s) < 1.3 ? [GRIP, null] : null;
      if (v < 0.36) return Math.abs(s) < 2.5 ? [GOLD, null] : null;
      const u = (v - 0.36) / 0.64;
      const bung = 0.9 + 3.9 * Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.1));
      const song = -1.6 + 1.5 * u * u;
      if (s < song || s > bung * (u > 0.9 ? (1 - u) / 0.1 : 1) + 0.2) return null;
      return s > bung - 1.5 ? [WHITE, 0] : s < song + 1 ? [SUB, 1] : [MAIN, s < 0.8 ? 0 : 1];
    },
  },
  // ba mũi nhọn, thanh ngang vàng
  21: {
    ten: "Tam xoa kích",
    id: "ws_tam_xoa",
    chan: "khong",
    mau_chan: GRIP,
    hinh({ s, v }) {
      const a = Math.abs(s);
      if (v < 0.46) return a < 1.2 ? [SUB, null] : null;
      if (v < 0.57) return a < 4.6 ? [GOLD, null] : null;
      const nhon = (het) => 1.25 * Math.min(1, (het - v) / 0.16 + 0.25);
      if (a < nhon(1)) return [MAIN, null];
      return v < 0.9 && Math.abs(a - 3.8) < nhon(0.9) ? [MAIN, a > 3.8 ? 2 : 0] : null;
    },
  },
  // cán ngọc ngắn, chùm lông trắng buông cong
  22: {
    ten: "Vân tiêu phất trần",
    id: "ws_phat_tran",
    chan: "ngan",
    mau_chan: GOLD,
    hinh({ t, s, v }) {
      if (v < 0.34) return Math.abs(s) < 1.4 ? [MAIN, null] : null;
      if (v < 0.44) return Math.abs(s) < 2.3 ? [GOLD, null] : null;
      const u = (v - 0.44) / 0.56;
      const e = s - 2.4 * u * u;
      const w = 1.7 + 2 * Math.sin(Math.PI * Math.min(1, u * 0.85 + 0.05));
      if (Math.abs(e) > w || (u > 0.82 && du(Math.floor(e), 2))) return null;
      const soi = du(Math.floor(e + 0.35 * Math.sin(t)), 3);
      return soi === 0 ? [SUB, 0] : [WHITE, soi === 2 ? 1 : 0];
    },
  },
  // rìu hai lưỡi bán nguyệt
  23: {
    ten: "Song diện chiến phủ",
    id: "ws_chien_phu",
    chan: "dia",
    mau_chan: GOLD,
    hinh({ t, s, dai }) {
      const a = Math.abs(s);
      const c = dai * 0.66;
      const p = Math.abs(t - c);
      if (a < 1.2) return t < dai * 0.92 ? [GRIP, null] : a < 0.9 ? [GOLD, 0] : null;
      const r = Math.hypot(p * 0.92, a);
      if (r > 5.1 || p > 0.9 + a * 0.8) return null;
      return r > 4 ? [WHITE, 0] : a < 2 ? [GOLD, 1] : [MAIN, s < 0 ? 0 : p < 1.4 ? 1 : 2];
    },
  },
  // đàn tỳ bà: cần ngắn, bầu hình quả lê, dây vàng
  24: {
    ten: "Ngọc diện tỳ bà",
    id: "ws_ty_ba",
    chan: "khong",
    mau_chan: SUB,
    hinh({ t, s, v }) {
      const a = Math.abs(s);
      if (v < 0.36) return a < 1.4 ? [SUB, du(t, 3) < 1 ? 3 : null] : null;
      const u = (v - 0.36) / 0.64;
      const w = u < 0.55 ? lerp(1.4, 4.4, Math.sin((u / 0.55) * 1.57)) : 4.4 * Math.sqrt(Math.max(0, 1 - ((u - 0.55) / 0.47) ** 2)); // prettier-ignore
      if (a > w) return null;
      if (a > w - 1 || u > 0.94) return [SUB, s < 0 ? 0 : 2];
      if (u > 0.7 && u < 0.82) return a < 2.4 ? [SUB, 3] : [MAIN, 1];
      return a < 1 ? [GOLD, s < 0 ? 0 : 1] : [MAIN, s < 0 ? 0 : 1];
    },
  },
  // trượng đỉnh trăng khuyết ôm viên ngọc sáng
  25: {
    ten: "Nguyệt linh trượng",
    id: "ws_nguyet_linh",
    chan: "khong",
    mau_chan: GRIP,
    tua: SUB,
    hinh({ t, s, dai }) {
      const r = Math.min(5.8, dai * 0.46);
      const c = dai - 2.4;
      const e = Math.hypot(t - c, s);
      if (e < 2.4) return [SUB, s + t - c < -0.8 ? 0 : 1];
      // trăng khuyết: hình tròn bỏ đi một hình tròn lệch về phía mũi
      const e2 = Math.hypot(t - c - r * 0.42, s);
      if (e < r && e2 > r * 0.88) return [MAIN, s < 0 ? 0 : 1];
      return t < c - r + 1 && Math.abs(s) < 1.2 ? [WHITE, du(t, 4) < 1 ? 2 : null] : null;
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_5_MAU = {
  20: [0x9fb4c6, 0x2f7a68],
  21: [0x6fc0d8, 0x2c4f7a],
  22: [0x5fae94, 0xc6d4e6],
  23: [0x7a8290, 0x8a2a2a],
  24: [0xd99a5c, 0x6a3426],
  25: [0xf0d27a, 0x58b8f0],
};
export const MA_KIEM_LO_5 = Object.keys(KIEM_LO_5);
