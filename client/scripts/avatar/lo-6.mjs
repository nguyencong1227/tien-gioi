// Lô ngoại hình sáu (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 39-44, mặt 37-42, phụ kiện 23-26, ngoại hình vũ khí 26-31. Đã duyệt 25/12, nằm trong gói game.
// Cùng dạng bảng và bút vẽ với `lo-5.mjs`; món nào người dùng tick thì mới nối vào gói.
import { hai } from "./dau-moi.mjs";
import { HOLE, lerp, RAMP } from "./layers.mjs";
import { cham, khoen } from "./lo-3.mjs";

const { HAIR, LIP, MAIN, SUB, GOLD, WHITE, GRIP } = RAMP;
const du = (n, m) => ((n % m) + m) % m;

export const TOC_LO_6 = {
  // hai bím to cuộn thành sừng cừu ôm thái dương, khoen vàng ở gốc
  39: {
    ten: "dương giác biện",
    cho: "nam",
    dai: 1.1,
    rong: 0.8,
    mai: "vuot",
    mai_ben: 0.4,
    bui: null,
    sau(k, dir) {
      if (dir === "up") hai((s) => sung(k, s * 0.98, s, 2));
      else if (dir === "down") hai((s) => sung(k, s * 1.02, s, 1));
    },
    truoc(k, dir) {
      if (dir === "right") sung(k, -0.32, -1, 4);
    },
  },
  // tóc dài, một mảng bạc lớn rủ một bên mặt
  40: {
    ten: "bán bạc phong sương",
    cho: "nam",
    dai: 2.5,
    rong: 1,
    mai: "lech",
    mai_ben: 1.5,
    bui: null,
    sau(k, dir, sway) {
      const l = sway / k.R;
      if (dir === "up") for (const [u, d] of [[-0.62, 2.2], [-0.34, 1.7]]) k.lon([[u * 0.7, -0.8, 0.08], [u, 0.4, 0.13], [u + l, d, 0.08]], 2, { ramp: WHITE }); // prettier-ignore
      else if (dir === "right") k.lon([[-0.75, 0, 0.12], [-0.95, 1.1, 0.16], [-1 - l, 2.2, 0.08]], 2, { ramp: WHITE }); // prettier-ignore
    },
    truoc(k, dir) {
      if (dir === "down") {
        k.lon([[0.2, -1.02, 0.1], [0.72, -0.72, 0.2], [0.98, -0.1, 0.18], [1, 1.4, 0.14]], 3.2, { ramp: WHITE }); // prettier-ignore
        k.lon([[0.02, -0.98, 0.07], [0.4, -0.76, 0.1]], 3.2, { ramp: WHITE });
      } else k.lon([[0.5, -0.86, 0.1], [0.1, -0.7, 0.16], [-0.05, 0, 0.16], [-0.08, 1.3, 0.1]], 3.2, { ramp: WHITE }); // prettier-ignore
    },
  },
  // tóc gom lệch buộc lụa ngang vai, đuôi rủ trước ngực một bên
  41: {
    ten: "tà kiên buộc lụa",
    cho: "nam",
    dai: 0.85,
    rong: 0.7,
    mai: "thua",
    mai_ben: 0.7,
    bui: null,
    sau(k, dir, sway) {
      const l = sway / k.R;
      if (dir === "up") {
        // tóc chải gom về vai trái của người (bên trái ảnh khi nhìn sau)
        k.lon(
          [
            [0.5, -0.3, 0.22],
            [-0.1, 0.5, 0.34],
            [-0.72, 1.05, 0.3],
          ],
          2,
        );
        k.lon(
          [
            [-0.72, 1.05, 0.3],
            [-0.92 + l * 0.4, 1.6, 0.28],
            [-0.9 + l, 2.1, 0.1],
          ],
          2.2,
        );
        khoen(k, -0.74, 1.05, SUB, 3, 2, 2);
      }
    },
    truoc(k, dir) {
      const u = dir === "down" ? 0.86 : -0.2;
      k.lon(
        [
          [u, 0.45, 0.24],
          [u + 0.06, 1, 0.24],
        ],
        3,
      );
      k.lon(
        [
          [u + 0.06, 1.1, 0.24],
          [u + 0.1, 1.8, 0.32],
          [u - 0.02, 2.5, 0.08],
        ],
        3,
      );
      khoen(k, u + 0.06, 1, SUB, 4, 2, 2);
      // hai đuôi lụa
      for (const [i, n] of [[-2, 5], [2, 7]]) for (let j = 0; j < n; j++) cham(k, u + 0.06, 1.25, SUB, j > n - 3 ? 2 : 0, 4, i + Math.sign(i) * (j >> 2), j); // prettier-ignore
    },
  },
  // tóc búi xoè như quạt sau đỉnh đầu, nan vàng, viền ngọc
  42: {
    ten: "khổng tước kế",
    cho: "nu",
    dai: 1.7,
    rong: 0.75,
    mai: "ngoi",
    mai_ben: 0.95,
    bui: null,
    sau(k, dir) {
      if (dir !== "right") quat(k, 0, dir === "up" ? 2 : 1, 1);
    },
    truoc(k, dir) {
      if (dir === "right") quat(k, -0.45, 1.5, 0.55);
      luocQuat(k, dir);
    },
  },
  // tóc dài phủ lưới ngọc trai, giọt ngọc giữa trán
  43: {
    ten: "ngọc võng phát",
    cho: "nu",
    dai: 2.6,
    rong: 0.95,
    mai: "ngoi",
    mai_ben: 1.3,
    bui: null,
    sau(k, dir) {
      if (dir !== "up") return;
      luoi(k, 3, (u, v) => v < 0.75 && u * u + v * v * 0.8 < 0.95);
      const n = Math.round(k.R * 0.8);
      for (let i = -n; i < n; i++) cham(k, 0, 0.78, GOLD, i < 0 ? 0 : 1, 3, i, Math.round((1 - ((i + 0.5) / n) ** 2) * 1.6)); // prettier-ignore
    },
    truoc(k, dir) {
      luoi(k, 4, (u, v) => (dir === "down" ? v < -0.66 : v < -0.62 || (u < -0.25 && v < 0.5)) && u * u + v * v < 1.05); // prettier-ignore
      const x = dir === "down" ? 0 : 0.6;
      for (const [i, j, r, t] of [[-1, 0, GOLD, 0], [0, 0, GOLD, 1], [-1, 1, WHITE, 0], [0, 1, WHITE, 1]]) cham(k, x, -0.6, r, t, 5, i, j); // prettier-ignore
    },
  },
  // tóc vắt hết sang một vai, bông mẫu đơn lớn cài bên tai kia
  44: {
    ten: "mẫu đơn thiên phát",
    cho: "nu",
    dai: 0.9,
    rong: 0.75,
    mai: "lech",
    mai_ben: 0.7,
    bui: null,
    sau(k, dir, sway) {
      const l = sway / k.R;
      if (dir === "up") {
        k.lon([[0.55, -0.2, 0.24], [0, 0.6, 0.42], [-0.62, 1.2, 0.46], [-0.75 + l, 2.6, 0.26], [-0.7 + l, 3, 0.1]], 2); // prettier-ignore
        bong(k, 0.86, -0.5, 4);
      } else if (dir === "down") k.lon([[0.9, 0, 0.3], [0.95, 1.2, 0.42], [0.9 + l * 0.6, 2.3, 0.34], [0.8 + l, 2.9, 0.1]], 1); // prettier-ignore
    },
    truoc(k, dir) {
      if (dir === "down") {
        k.lon(
          [
            [0.95, 0.3, 0.16],
            [0.98, 1.2, 0.3],
            [0.85, 2.2, 0.26],
            [0.8, 2.75, 0.08],
          ],
          3,
        );
        bong(k, -0.92, -0.55, 4);
      } else {
        k.lon(
          [
            [-0.3, 0.3, 0.3],
            [-0.35, 1.2, 0.36],
            [-0.4, 2.4, 0.26],
            [-0.4, 2.8, 0.08],
          ],
          3,
        );
        bong(k, -0.35, -0.5, 4);
      }
    },
  },
};
/** Bím cuộn sừng cừu: vòng ngoài rồi thu vào trong, tâm (u, -0,1); `s` = phía ngoài. */
function sung(k, u, s, d) {
  const N = 16;
  const o = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const g = -Math.PI * 0.62 + t * Math.PI * 1.75;
    const r = lerp(0.52, 0.2, t);
    o.push([u + s * Math.cos(g) * r * 0.95, -0.12 + Math.sin(g) * r * 1.15, lerp(0.25, 0.13, t)]);
  }
  k.lon(o, d, { tet: true });
  khoen(k, u - s * 0.06, -0.72, GOLD, d + 0.2, 1, 2);
}
/** Quạt tóc sau đỉnh đầu: `rong` = độ xoè ngang. Nan vàng, mép ngoài hạt màu phụ. */
function quat(k, u0, d, rong) {
  const { R } = k;
  const [ry, rx] = [R * 1.3, R * 1.55 * rong];
  for (let j = -Math.ceil(ry); j <= 0; j++)
    for (let i = -Math.ceil(rx); i < rx; i++) {
      const [p, q] = [(i + 0.5) / rx, j / ry];
      const e = Math.hypot(p, q);
      if (e > 1) continue;
      const g = Math.atan2(-q, p) / Math.PI; // 0..1 quanh nửa vòng
      const nan = Math.abs(du(g * 7, 1) - 0.5) < 0.13;
      const vien = e > 0.84;
      const r = vien ? (nan ? SUB : HAIR) : nan && e > 0.3 ? GOLD : HAIR;
      cham(k, u0, -0.62, r, vien ? (nan ? 0 : 1) : nan && e > 0.3 ? 1 : p < -0.2 ? 0 : p > 0.4 ? 2 : 1, d, i, j); // prettier-ignore
    }
}
/** Quạt lông công sau đỉnh đầu: `rong` = độ xoè ngang. Nan vàng sẫm, mỗi đầu nan một mắt công: vành vàng, nhân màu phụ. */
function quatCong(k, u0, d, rong) {
  const { R } = k;
  const [ry, rx] = [R * 1.36, R * 1.6 * rong];
  const n = rong < 0.8 ? 3 : 5;
  const MAT = Array.from({ length: n }, (_, i) => {
    const g = Math.PI * (0.09 + (0.82 * i) / (n - 1));
    return [Math.cos(g) * rx * 0.74, -Math.sin(g) * ry * 0.74];
  });
  for (let j = -Math.ceil(ry); j <= 0; j++)
    for (let i = -Math.ceil(rx); i < rx; i++) {
      const [x, y] = [i + 0.5, j + 0.5];
      if (Math.hypot(x / rx, y / ry) > 1) continue;
      const m = Math.min(...MAT.map(([a, b]) => Math.hypot(x - a, y - b)));
      // nan: đoạn thẳng từ chân quạt tới mắt công
      const nan = MAT.some(([a, b]) => Math.abs(x * b - y * a) / Math.hypot(a, b) < 0.5 && x * a + y * b > 0); // prettier-ignore
      const c = m < 0.9 ? [SUB, 0] : m < 1.75 ? [GOLD, x < 0 ? 0 : 1] : nan ? [GOLD, 2] : [HAIR, x < -rx * 0.2 ? 1 : 2]; // prettier-ignore
      cham(k, u0, -0.62, ...c, d, i, j);
    }
}
/** Lược vàng ở chân quạt. */
function luocQuat(k, dir) {
  const n = Math.round(k.R * (dir === "down" ? 0.5 : 0.35));
  for (let i = -n; i < n; i++) cham(k, dir === "down" ? 0 : -0.25, -0.98, GOLD, i < 0 ? 0 : 1, 4, i, 0); // prettier-ignore
}
/** Lưới ngọc: hạt trắng ở mắt lưới hình thoi. */
function luoi(k, d, trong) {
  const { R } = k;
  for (let j = -R - 1; j <= R; j++)
    for (let i = -R - 1; i <= R; i++) {
      if (!trong((i + 0.5) / R, j / R)) continue;
      const [a, b] = [du(i + j, 4), du(i - j, 4)];
      if (a === 0 && b === 0) cham(k, 0, 0, WHITE, 0, d, i, j);
      else if (a === 0 || b === 0) cham(k, 0, 0, GOLD, 2, d, i, j);
    }
}
/** Bông mẫu đơn 6x6 nhiều lớp cánh màu phụ, nhuỵ vàng, lá. */
function bong(k, u, v, d) {
  const M = { a: [SUB, 0], b: [SUB, 1], c: [SUB, 2], G: [GOLD, 0], w: [WHITE, 0] };
  ["..ab..", ".awbab", "abGGcb", "bcGGbc", ".bacb.", "..bc.."].forEach((h, j) =>
    [...h].forEach((c, i) => M[c] && cham(k, u, v, ...M[c], d, i - 3, j - 3)),
  );
}
export const MA_TOC_LO_6 = Object.keys(TOC_LO_6).map(Number);

/** Khuôn mặt 37-42: cùng trường với `MAT_LO_3`. */
export const MAT_LO_6 = {
  37: {
    ten: "long lân",
    cho: "chung",
    may: [[-2, 3], [-3, 3], [-3, 2]], // prettier-ignore
    duoi: -1,
    mo: 1,
    moi: [[0, 0, 2]],
    // vảy vàng so le ở hai gò má và thái dương
    them(c) {
      for (const [x, s] of c.trong)
        for (const [i, y, t] of [[3, 1, 0], [2, 2, 1], [4, 0, 1], [1, 1, 0], [3, 3, 2], [0, 2, 1]]) c.cham(x + s * i, c.day + y - (c.day > 1 ? 0 : 1) + (i === 1 || i === 4 ? 1 : 0), GOLD, t); // prettier-ignore
    },
  },
  38: {
    ten: "huyết lệ",
    cho: "nam",
    may: [[-1, 3], [-2, 3], [-3, 3]], // prettier-ignore
    duoi: null,
    mo: 1,
    moi: [[0, 0, 2], [1, 0, 2]], // prettier-ignore
    // hai dòng lệ đỏ, một dài một ngắn
    them(c) {
      c.trong.forEach(([x, s], n) => {
        for (let j = 1; j < (n ? c.my + 2 - c.day : 2); j++) c.cham(x + s, c.day + j, LIP, j === 1 ? 1 : 2); // prettier-ignore
      });
    },
  },
  39: {
    ten: "nguyệt ấn",
    cho: "nu",
    may: [null, [-3, 2], [-3, 1]],
    duoi: -1,
    mo: 2,
    mi_day: true,
    moi: [[0, 0, 0]],
    // trăng khuyết đỏ ngửa giữa trán ôm chấm vàng
    them(c) {
      const a = c.giua[0];
      const w = c.ngang ? 0 : 1;
      for (const [i, j, t] of [[-1 - w, -4, 0], [-w, -3, 0], [1 - w, -3, 1], [1, -3, 1], [2, -4, 1]]) if (!c.ngang || i < 2) c.cham(a + i, j + 2, LIP, t); // prettier-ignore
      c.cham(a, -3, GOLD, 0);
      if (!c.ngang) c.cham(a + 1, -3, GOLD, 1);
    },
  },
  40: {
    ten: "phượng nhãn kim phấn",
    cho: "nu",
    may: [[-2, 2], [-3, 2], [-4, 1]], // prettier-ignore
    duoi: -1,
    mo: 1,
    mi_day: true,
    moi: [[0, 0, 0], [1, 0, 0]], // prettier-ignore
    // kẻ mắt kéo dài vểnh lên, nhũ vàng dưới đuôi mắt
    them(c) {
      for (const [x, s] of c.trong) {
        for (const [i, y] of [
          [3, 0],
          [4, -1],
        ])
          c.cham(x + s * i, y, HAIR, 3);
        for (const [i, y, t] of [[2, 1, 0], [3, 1, 0], [4, 0, 1]]) c.cham(x + s * i, c.day + y - (c.day > 1 ? 1 : 1), GOLD, t); // prettier-ignore
      }
    },
  },
  41: {
    ten: "quỷ nha diện",
    cho: "chung",
    may: [[-1, 3], [-2, 3], [-3, 3]], // prettier-ignore
    duoi: -1,
    mo: 1,
    moi: [],
    // mặt nạ quỷ đen che nửa dưới, hàm răng nanh trắng, viền đỏ
    them(c) {
      const y0 = c.day + 1;
      for (let y = y0; c.nua(y) > 1.5; y++) {
        const n = c.nua(y) - 0.3;
        const [a, b] = c.ngang ? [0, n / 1.12] : [-n, n];
        for (let i = Math.ceil(a - 0.5); i + 0.5 <= b; i++) {
          const g = c.ngang ? Math.round(b) - 1 - i : Math.floor(Math.abs(i + 0.5));
          const h = y - y0;
          const nanh = (h === 1 && (g === 0 || g === 2)) || (h === 2 && g === 2);
          c.cham(c.ox + i, y, nanh ? WHITE : h === 0 ? LIP : HAIR, nanh ? 0 : h === 0 ? 1 : 3);
        }
      }
    },
  },
  42: {
    ten: "ria cong lãng khách",
    cho: "nam",
    may: [[-2, 3], [-3, 3], [-3, 2]], // prettier-ignore
    duoi: 0,
    mo: 1,
    moi: [[0, 0, 1]],
    // ria mép vểnh hai đầu, chòm râu nhỏ dưới cằm
    them(c) {
      const y = c.my - 1;
      const [a, b] = c.ngang ? [null, c.giua[0] + 1] : c.giua;
      const ria = (x, s) => { for (const [i, j] of [[1, 0], [2, 0], [3, -1]]) c.cham(x + s * i, y + j, HAIR, i > 1 ? 3 : 2); }; // prettier-ignore
      if (a !== null) ria(a, -1);
      ria(c.ngang ? b + 1 : b, c.ngang ? -1 : 1);
      for (const x of c.giua) c.cham(x + (c.ngang ? 1 : 0), c.my + 1, HAIR, 3);
    },
  },
};
export const MA_MAT_LO_6 = Object.keys(MAT_LO_6).map(Number);

/** Đóng hình ký tự ở (x, y); `lat` = lật ngang. */
const dong = (cham, S, hang, B, x, y, d, lat = false) =>
  hang.forEach((h, j) =>
    [...h].forEach((c, i) => {
      const X = Math.round(x) + (lat ? h.length - 1 - i : i);
      const Y = Math.round(y) + j;
      if (B[c] && X > 0 && X < S.W - 1 && Y > 0 && Y < S.H - 1) cham(X, Y, ...B[c], d);
    }),
  );

/** Phụ kiện 23-26: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_6 = {
  // cánh bướm bốn mảnh sau lưng, đốm mắt, vỗ theo nhịp
  23: {
    ten: "Điệp dực",
    id: "acc_diep_duc",
    ve({ L, S, k, G, vai, ngang, sau, be, khep, phat, khoetThan, khoetTay }) {
      const d = sau ? 80 : 40;
      const manh = (s, cx, cy, rx, ry, nghieng, part) => {
        for (let y = Math.floor(cy - ry - 3); y <= cy + ry + 3; y++)
          for (let x = Math.floor(cx - rx - 3); x <= cx + rx + 3; x++) {
            if (x < 2 || x > S.W - 3 || y < 2 || y > S.ground - 3) continue;
            const [a, b] = [(x + 0.5 - cx) * s, y + 0.5 - cy];
            const [p, q] = [(a * Math.cos(nghieng) + b * Math.sin(nghieng)) / rx, (b * Math.cos(nghieng) - a * Math.sin(nghieng)) / ry]; // prettier-ignore
            const e = Math.hypot(p, q);
            if (e > 1) continue;
            const mat = Math.hypot((p - 0.3) * rx, q * ry);
            const gan = Math.abs(du(Math.atan2(q, p + 1.1) * 5, 1) - 0.5) < 0.1;
            const [r, t] = mat < 1 * k ? [WHITE, 0] : mat < 2.1 * k ? [GOLD, 1] : e > 0.8 ? [SUB, 2] : gan ? [SUB, 1] : [MAIN, p < 0 ? 1 : 0]; // prettier-ignore
            L.put(x, y, r, t, part, d);
          }
      };
      for (const s of ngang ? [-1] : [-1, 1]) {
        const x0 = vai.x + s * (ngang ? G.chestD : 2 * k);
        const xoe = (ngang ? 0.8 : be(s)) + phat * 0.05;
        const mo = xoe * khep(x0, s, 18.6 * k * xoe, 0); // sát mép ô thì cánh khép lại, không bị xén phẳng
        manh(s, x0 + s * 9.5 * k * mo, vai.y - 1 * k - phat, 10 * k * mo, 7 * k, -0.62, 71);
        manh(s, x0 + s * 7.5 * k * mo, vai.y + 11 * k, 7.6 * k * mo, 5.4 * k, 0.62, 72);
      }
      if (sau) khoetTay(0.6 * k);
      else khoetThan(0.4 * k);
      return sau ? 60 : 260;
    },
  },
  // rắn xanh quấn quanh thân, đầu ngóc trên vai
  24: {
    ten: "Linh xà hộ thể",
    id: "acc_linh_xa",
    ve({ L, S, J, k, G, vai, hong, ngang, sau, phat, cham }) {
      const s0 = sau ? -1 : 1;
      const { x: ax, y: ay } = J.headAnchor;
      const w = (ngang ? G.chestD : G.shHW) + 1.4 * k;
      const o = (x, y) => ({ x, y, d: 220 });
      /** Khúc thân vắt chéo trước người, võng nhẹ; hàng dưới là bụng màu phụ, lưng có khoang sẫm. */
      const khuc = (c, y0, y1, r) => {
        const N = 8;
        for (let i = 0; i < N; i++) {
          const q = (t) => o(c.x + s0 * lerp(-w, w, t), Math.min(S.H - 3.5 - r, lerp(y0, y1, t) + Math.sin(t * Math.PI) * 1.8 * k)); // prettier-ignore
          L.capsule(q(i / N), q((i + 1) / N), r, r, i % 3 === 2 ? SUB : MAIN, 71);
        }
      };
      khuc(hong, hong.y + 6 * k, hong.y - 0.5 * k, 1.9 * k);
      khuc(vai, hong.y - 3.5 * k, vai.y + 5 * k, 2.1 * k);
      // cổ vươn khỏi vai rồi ngóc lên
      const [cx, cy] = [vai.x + s0 * (w + 1 * k), vai.y + 5 * k];
      L.capsule(o(cx, cy), o(cx + s0 * 1.6 * k, cy - 6 * k), 2 * k, 1.7 * k, MAIN, 71);
      const [dx, dy] = [cx + s0 * 2.4 * k, cy - 8.5 * k + (phat > 0.5 ? 1 : 0)];
      L.capsule(o(dx - s0 * 1.4, dy), o(dx + s0 * 1.4, dy + 0.4), 2.4 * k, 2 * k, MAIN, 72);
      // mặt người luôn lộ
      L.capsule(o(ax, ay), o(ax, ay + 0.1), S.headR * 0.8, S.headR * 0.8, HOLE, 90, 60);
      const m = Math.round(dx + s0 * 0.8 - 0.5);
      const cach = (x, y) => Math.hypot(x + 0.5 - ax, y + 0.5 - ay) > S.headR * 0.9;
      const cho = (x, y, ...c) => x > 1 && x < S.W - 2 && y > 1 && y < S.H - 2 && cach(x, y) && cham(x, y, ...c, 300); // prettier-ignore
      cho(m, Math.round(dy - 0.8), GOLD, 0);
      cho(m, Math.round(dy + 1), SUB, 0);
      return 0;
    },
  },
  // hai lá cờ lệnh tam giác cắm sau lưng, phất theo nhịp
  25: {
    ten: "Song lệnh kỳ",
    id: "acc_lenh_ky",
    ve({ L, S, k, G, vai, ngang, sau, be, phat, khoetThan, khoetTay }) {
      const d = sau ? 80 : 40;
      for (const s of ngang ? [-1] : [-1, 1]) {
        // cán dựng thẳng sau vai, chót vàng nhô cao hơn đầu
        const x0 = Math.round(vai.x + s * (ngang ? G.chestD + 1 * k : G.shHW + 0.5 * k)) - (s < 0 ? 1 : 0); // prettier-ignore
        const y0 = Math.max(3, Math.round(vai.y - 17 * k));
        for (let y = y0 - 1; y < vai.y + 12 * k; y++) for (const a of [0, 1]) L.put(x0 + a, y, y < y0 + 1 ? GOLD : GRIP, y < y0 + 1 ? a : a + 1, 73, d + 1); // prettier-ignore
        // lá cờ tam giác chìa ra ngoài, viền màu phụ, chấm trắng gần cán; chót cờ phất lên xuống
        const [rong, nua] = [Math.round(10.5 * k * be(s)), 5.6 * k];
        const yc = y0 + 2 + nua;
        for (let a = 1; a <= rong; a++) {
          const h = nua * (1 - (a - 1) / rong) + 0.6;
          const lech = (a / rong) ** 2 * (1 + phat);
          const X = x0 + (s > 0 ? 1 : 0) + s * a;
          if (X < 2 || X > S.W - 3) continue;
          for (let y = Math.ceil(yc + lech - h - 0.5); y + 0.5 <= yc + lech + h; y++) {
            const v = Math.abs(y + 0.5 - yc - lech);
            const vien = v > h - 1.7;
            const tam = Math.hypot(a - 3.6 * k, v) < 1.9 * k;
            L.put(X, y, vien ? SUB : tam ? WHITE : MAIN, vien ? 1 : tam ? 0 : a < 3 ? 0 : 1, 74, d);
          }
        }
      }
      if (sau) khoetTay(0.6 * k);
      else khoetThan(0.4 * k);
      return sau ? 60 : 260;
    },
  },
  // mèo nhỏ đi theo bên chân, đuôi cong vẫy
  26: {
    ten: "Linh miêu tuỳ thân",
    id: "acc_linh_mieu",
    ve({ S, J, k, hong, ngang, sau, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 1], o: [MAIN, 2], k: [GRIP, 3], s: [SUB, 1], w: [WHITE, 0], G: [GOLD, 0], r: [GOLD, 1] }; // prettier-ignore
      const TRUOC = [".k....k.", "kmk..kmk", "kmmkkmnk", "ksmmmsnk", "kGkmmGkk", "kmwkwmnk", ".kwwwnk.", ".kmrmnk.", "kmwwwmnk", "kmwwwnnk", "kwkmkwkk"]; // prettier-ignore
      const NGANG = ["kk.....k.k..", "kmk...kmkmk.", ".kmk..kmmmnk", ".kmk..kmmGkk", "..kmkkkmmmwk", "..kmmmmmrwk.", "..kmsmsmnnk.", "..kmmmmmnok.", "..kmkkkmkok.", "..kwk.kwkwk."]; // prettier-ignore
      const SAU = [".k....k.", "kmk..kmk", "kmmkkmnk", "kmsmmsnk", "kmmmmmnk", ".kmssnk.", "kmmmmnnkk", "kmsmmsnkmk", "kmmmmnnkmk", "kwkkkkwmk."]; // prettier-ignore
      const h = sau ? SAU : ngang ? NGANG : TRUOC;
      const w = Math.max(...h.map((l) => l.length));
      const nhun = phat > 0.5 ? 1 : 0;
      const s = sau ? 1 : -1;
      const nam = Math.abs(J.headAnchor.x - hong.x) > 8 * k;
      // đi sau gót khi nhìn ngang; nằm ngã thì mèo ngồi phía chân
      const x = ngang || nam ? hong.x - 14 * k - w / 2 : hong.x + s * 14 * k - w / 2;
      dong(cham, S, h, B, Math.max(2, Math.min(S.W - w - 2, x)), S.ground - 1 - h.length - nhun, 300); // prettier-ignore
      return 0;
    },
  },
};
export const PHU_KIEN_6_MAU = {
  23: [0x5fb8e8, 0x3a3f8c],
  24: [0x5fb878, 0xe8dc9a],
  25: [0xc8343a, 0xf0c050],
  26: [0xf0a860, 0xb86a34],
};
export const MA_PHU_KIEN_6 = Object.keys(PHU_KIEN_6);

/** Ngoại hình vũ khí 26-31: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_6 = {
  // đao bản rộng, sống đao xỏ chuỗi khoen vàng
  26: {
    ten: "Cửu hoàn đại đao",
    id: "ws_cuu_hoan",
    chan: "dia",
    mau_chan: GOLD,
    hinh({ t, s, v }) {
      const w = lerp(1.7, 3.6, Math.min(1, v * 1.3));
      if (s < -1.6 && v > 0.1 && v < 0.94 && Math.hypot(du(t, 4.8) - 2.4, s + 3.3) < 1.9) return [GOLD, s < -3.3 ? 0 : 1]; // prettier-ignore
      if (s < -2 || s > w * (v > 0.86 ? Math.sqrt((1 - v) / 0.14) : 1)) return null;
      return s > w - 1.2 ? [WHITE, 0] : s < -1 ? [SUB, 1] : [MAIN, s < 0.6 ? 1 : 0];
    },
  },
  // chuỳ xương thú: hai đầu u, thân trắng nứt
  27: {
    ten: "Cổ thú cốt bổng",
    id: "ws_cot_bong",
    chan: "khong",
    mau_chan: GRIP,
    hinh({ t, s, v, dai }) {
      const a = Math.abs(s);
      const u1 = Math.hypot(t - dai + 2.5, a - 2.1);
      if (u1 < 2.5) return [WHITE, s < 0 ? 0 : 1];
      if (v > 0.9) return null;
      if (v < 0.3) return a < 1.6 ? [SUB, du(t, 2) < 1 ? 0 : 2] : null;
      const w = lerp(1.3, 2.4, (v - 0.3) / 0.6);
      if (a > w) return null;
      return Math.abs(s - Math.sin(t * 1.3) * 0.8) < 0.5 && v > 0.45 && v < 0.75 ? [GRIP, 1] : [WHITE, s < 0 ? 0 : 2]; // prettier-ignore
    },
  },
  // cung cong hai cánh, dây trắng căng
  28: {
    ten: "Lạc nhật cung",
    id: "ws_lac_nhat",
    chan: "khong",
    mau_chan: GRIP,
    hinh({ s, v }) {
      const c = 5.4 * Math.sin(Math.PI * Math.min(1, v * 0.98 + 0.01)) ** 0.8 - 1.2;
      const day = -1.4;
      if (Math.abs(s - c) < 1.25) return Math.abs(v - 0.5) < 0.09 ? [SUB, 1] : v < 0.12 || v > 0.88 ? [GOLD, 0] : [MAIN, s < c ? 0 : 1]; // prettier-ignore
      return Math.abs(s - day) < 0.55 && v > 0.05 ? [WHITE, 1] : null;
    },
  },
  // cuốn thiên thư mở dở: hai trục màu, giấy ngà có dòng mực
  29: {
    ten: "Vô tự thiên thư",
    id: "ws_thien_thu",
    chan: "khong",
    mau_chan: GOLD,
    hinh({ t, s, v, dai }) {
      const a = Math.abs(s);
      const truc = (c) => Math.abs(t - c) < 1.3;
      for (const c of [2.2, dai - 1.4]) if (truc(c)) return a < 4.2 ? [SUB, t < c ? 0 : 2] : a < 5.2 ? [GOLD, 0] : null; // prettier-ignore
      if (v < 0.12 || a > 3.4) return null;
      // vạch mực ngang chữ: nét gạch, KHÔNG thành chữ
      const dong2 = du(t - 4.2, 2.4) < 1 && a < 2.4 && t < dai - 3.4 && t > 4;
      return dong2 ? [MAIN, 2] : [WHITE, a > 2.6 ? 2 : 0];
    },
  },
  // mâu lưỡi lượn như rắn trườn
  30: {
    ten: "Bàn xà mâu",
    id: "ws_ban_xa",
    chan: "khong",
    mau_chan: GRIP,
    tua: SUB,
    hinh({ s, v }) {
      if (v < 0.14) return Math.abs(s) < 1.2 ? [SUB, null] : null;
      if (v < 0.22) return Math.abs(s) < 2.3 ? [GOLD, null] : null;
      const u = (v - 0.22) / 0.78;
      // lưỡi lượn ba khúc như rắn trườn, sống trắng, mũi thon
      const e = s - 1.4 * Math.sin(u * Math.PI * 2.6) * (1 - u * 0.6);
      const a = Math.abs(e);
      if (a > 2.5 * Math.min(1, (1 - u) * 1.9 + 0.25)) return null;
      return a < 0.6 && u < 0.8 ? [WHITE, 0] : [MAIN, e < 0 ? 0 : 2];
    },
  },
  // kiếm sẫm khảm bảy sao vàng nối nét
  31: {
    ten: "Thất tinh cổ kiếm",
    id: "ws_that_tinh",
    chan: "ngang",
    mau_chan: SUB,
    hinh({ t, s, v }) {
      const w = v > 0.88 ? 2.5 * Math.sqrt((1 - v) / 0.12) : 2.5;
      const a = Math.abs(s);
      if (a > w) return null;
      if (a > 1.6) return [SUB, s < 0 ? 0 : 1];
      const x = du(Math.floor(t / 2), 2) ? 0.5 : -0.5;
      if (du(t, 2) < 1 && Math.abs(s - x) < 0.6 && v > 0.04 && v < 0.95) return [GOLD, 0];
      return [MAIN, 3];
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_6_MAU = {
  26: [0x8f9bb0, 0x4a5268],
  27: [0xe6dcc4, 0x7a4a34],
  28: [0xd86a34, 0x5a2c24],
  29: [0x4a5a80, 0x9a2f3a],
  30: [0x6aa84f, 0x7a3f8c],
  31: [0x2c3458, 0x8fb4e0],
};
export const MA_KIEM_LO_6 = Object.keys(KIEM_LO_6);

/**
 * Phương án U, CHƯA được tick: người dùng đã duyệt bản T (42, 30 ở trên). Mã `42u`, `30u` chỉ để dựng thẻ duyệt, KHÔNG nằm trong `MA_*` nên không vào gói nào.
 * Người dùng chọn U thì đưa nét vẽ lên mã chính, sinh lại tờ trong gói rồi bỏ mục ở đây và ở `VE_LAI_SAU_DUYET` (`the-dau.mjs`).
 */
export const TOC_LO_6_U = {
  "42u": {
    ...TOC_LO_6[42],
    sau(k, dir) {
      if (dir !== "right") quatCong(k, 0, dir === "up" ? 2 : 1, 1);
    },
    truoc(k, dir) {
      if (dir === "right") quatCong(k, -0.45, 1.5, 0.55);
      luocQuat(k, dir);
    },
  },
};
export const KIEM_LO_6_U = {
  "30u": {
    ...KIEM_LO_6[30],
    hinh({ s, v }) {
      if (v < 0.14) return Math.abs(s) < 1.2 ? [SUB, null] : null;
      if (v < 0.22) return Math.abs(s) < 2.3 ? [GOLD, null] : null;
      const u = (v - 0.22) / 0.78;
      // thân rắn uốn hai nhịp lớn, sống trắng; đầu rắn bè ra ở mũi, mắt vàng, hai nanh trắng
      const e =
        s - 1.7 * Math.sin(u * Math.PI * 2) * (u > 0.7 ? Math.max(0, (0.95 - u) / 0.25) : 1);
      const a = Math.abs(e);
      if (u > 0.68) {
        const h = (u - 0.68) / 0.32;
        if (h > 0.72) return a > 0.5 && a < 1.7 ? [WHITE, 0] : null;
        if (a > 3 * Math.sin(Math.PI * (0.22 + h * 0.75))) return null;
        return h > 0.2 && h < 0.5 && a > 0.7 && a < 1.8 ? [GOLD, 0] : [MAIN, e < 0 ? 0 : 1];
      }
      if (a > 2.3) return null;
      return a < 0.6 ? [WHITE, 0] : [MAIN, e < 0 ? 0 : 2];
    },
  },
};
