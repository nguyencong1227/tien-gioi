// Lô ngoại hình mười bảy (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 85-88, mặt 83-86, phụ kiện 67-70, ngoại hình vũ khí 72-75. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và bút vẽ với `lo-16.mjs`; món nào người dùng tick thì mới nối vào gói.
import { dangNam } from "./ben-mon.mjs";
import { lerp, RAMP } from "./layers.mjs";
import { chamMat, dong } from "./lo-13.mjs";
import { kieu } from "./lo-14.mjs";

const { HAIR, LIP, MAIN, SUB, GOLD, WHITE, GRIP, SKIN } = RAMP;

const LO = [
  "......ww.........",
  ".....ww..ww......",
  "......w.ww.......",
  "........g........",
  "......ggggG......",
  "....ggggggggG....",
  "...gGGGGGGGGGG...",
  "....sssssssSS....",
  "....sskkgkkSS....",
  "....sskgggkSS....",
  ".....ssssSSS.....",
  "....gghhhhhGG....",
  "..hhhhhhhhhhhhh..",
];
const CU = [
  "....ss.....ss....",
  "....sssssssss....",
  "....swwwswwwS....",
  "....swkwswkwS....",
  "....swwwgwwwS....",
  "....sssggGsSS....",
  "...sssvwvwvSSS...",
  "...ssswvwvwSSS...",
  "...SssvwvwvSSS...",
  "....SSswwwSSS....",
  ".....gghhhgg.....",
  "..hhhhhhhhhhhhh..",
];
const CU_LUNG = CU.map((h, j) =>
  j > 1 && j < 10
    ? h.replace(/[wkvg]/gi, "s").replace("sssssss", j % 2 ? "sSssSss" : "sssssss")
    : h,
);
const CAU_VONG = [
  ".....sssssss.....",
  "...sssssssssss...",
  "..sssgggggggsss..",
  "..ssgggggggggss..",
  ".ssggwwwwwwwggss.",
  ".ssggww...wwggss.",
  ".ssgww.....wwgss.",
  ".wwww.......wwww.",
  "wwwwww.....wwwwww",
  "vwwwwvhhhhhvwwwwv",
  "..hhhhhhhhhhhhh..",
];
const OC = [
  ".k..k...ggggg....",
  ".w..w..ggGGGgg...",
  ".w..w.ggGgggGgg..",
  ".wwww.gGggGggGg..",
  ".wkwkwgGgGGggGg..",
  ".wwwwwggGgggGgG..",
  "..wwwwwggGGGgGw..",
  "...wwwwwwwwwwwww.",
  "....vvvvvvvvvvv..",
  "..hhhhhhhhhhhhh..",
];
const OC_LUNG = OC.map((h, j) => (j > 2 ? h.replaceAll("k", "w") : h));
export const TOC_LO_17 = {
  // lò đan đỏ nắp vàng, cửa lò rực lửa, khói bay lên
  85: { ten: "đan lô kế", cho: "nam", dai: 1.8, rong: 1.0, mai: "vuot", mai_ben: 1.0, ...kieu(LO, -0.62) }, // prettier-ignore
  // cú mèo đậu trên đầu
  86: { ten: "hào điểu kế", cho: "nam", dai: 1.4, rong: 1.0, mai: "lech", mai_ben: 1.1, ...kieu(CU, -0.62, CU_LUNG) }, // prettier-ignore
  // cầu vồng bắc giữa hai đám mây
  87: { ten: "hồng kiều kế", bop_xa: 0.86, cho: "nu", dai: 2.6, rong: 1.0, mai: "ngoi", mai_ben: 1.6, ...kieu(CAU_VONG, -0.6) }, // prettier-ignore
  // ốc sên vỏ xoắn vàng
  88: { ten: "oa ngưu kế", cho: "nu", dai: 1.5, rong: 1.0, mai: "thua", mai_ben: 1.3, ...kieu(OC, -0.6, OC_LUNG) }, // prettier-ignore
};
export const MA_TOC_LO_17 = Object.keys(TOC_LO_17).map(Number);

/** Vẽ hình 3 cột thay cho mỗi con mắt, lệch vào trong một cột để tóc mai không che; ký tự `.` là nền da. */
const thayMat = (c, hinh, B) => {
  for (const [x, s] of c.trong)
    for (let v = -1; v <= Math.max(c.day + 1, hinh.length - 2); v++)
      for (let i = -1; i < 3; i++) {
        const q = hinh[v + 1]?.[s > 0 ? i + 1 : 1 - i];
        c.cham(x + s * i, v, ...(B[q] ?? [SKIN, 1]));
      }
};
/** Miệng cười ngoác: vạch sẫm, hai khoé nhếch lên, môi dưới đỏ. */
const ngoac = (c) => {
  const [a, b] = [Math.min(...c.giua) - 1, Math.max(...c.giua) + (c.ngang ? 0 : 1)];
  for (let x = a; x <= b; x++) {
    const mep = x === a || x === b;
    c.cham(x, c.my - (mep ? 1 : 0), LIP, 3);
    if (!mep) c.cham(x, c.my + 1, LIP, 1);
  }
};
/** Khuôn mặt 83-86: cùng trường với `MAT_LO_3`. */
export const MAT_LO_17 = {
  83: {
    ten: "si tình",
    cho: "chung",
    may: [[-4, 3], [-4, 3], [-3, 3]], // prettier-ignore
    duoi: null,
    mo: "cuoi",
    moi: [],
    // hai mắt thành trái tim đỏ
    them(c) {
      thayMat(c, ["r.r", "rrr", ".r."], { r: [LIP, 1] });
      ngoac(c);
    },
  },
  84: {
    ten: "hùng tu",
    cho: "nam",
    may: [[-2, 3], [-3, 3], [-3, 3]], // prettier-ignore
    duoi: null,
    mo: 1,
    moi: [],
    // râu quai nón màu tóc: ôm hai má xuống kín cằm, chừa môi
    them(c) {
      const [a, b] = [Math.min(...c.giua), Math.max(...c.giua)];
      for (let v = c.day; v <= c.my + 5; v++)
        for (let x = a - 9; x <= b + 9; x++) {
          const mep = c.nua(v) - Math.abs(x + 0.5 - c.ox);
          if (mep < 0) continue;
          const e = Math.max(a - x, x - b, 0);
          // trên miệng chỉ có tóc mai và ria, quanh môi chừa một hàng da
          if (v < c.my - 1 && mep > 1.6) continue;
          if (v === c.my && e < 2) continue;
          c.cham(x, v, HAIR, v > c.my + 2 || (x + v) % 3 === 0 ? 2 : 1);
        }
      for (const x of c.giua) c.cham(x, c.my, LIP, 1);
    },
  },
  85: {
    ten: "tham tiền",
    cho: "chung",
    may: [[-3, 3], [-4, 3], [-4, 3]], // prettier-ignore
    duoi: null,
    mo: "cuoi",
    moi: [],
    // hai mắt thành đồng tiền vàng lỗ vuông
    them(c) {
      thayMat(c, ["ggg", "gkG", "gGG"], { g: [GOLD, 0], G: [GOLD, 1], k: [GRIP, 3] });
      ngoac(c);
    },
  },
  86: {
    ten: "ngậm bánh nướng",
    cho: "nu",
    may: [null, [-3, 2], [-3, 2]],
    duoi: -1,
    mo: 1,
    moi: [],
    // lát bánh vuông viền nâu ruột vàng nhạt ngậm giữa miệng, trễ xuống cằm
    them(c) {
      const a = Math.min(...c.giua) - (c.ngang ? 2 : 1);
      ["ggggg", "gwwwG", "gwwwG", "GGGGG"].forEach((h, j) =>
        [...(c.ngang ? h.slice(0, 4) : c.giua.length > 1 ? h : h.slice(0, 1) + h.slice(2))].forEach(
          (q, i) =>
            c.cham(a + i, c.my + j - 1, ...(q === "w" ? [GOLD, 0] : [GOLD, q === "g" ? 2 : 3])),
        ),
      );
    },
  },
};
export const MA_MAT_LO_17 = Object.keys(MAT_LO_17).map(Number);

/** Phụ kiện 67-70: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_17 = {
  // chim cánh cụt lạch bạch theo chân
  67: {
    ten: "Xí nga tuỳ thân",
    id: "acc_canh_cut",
    ve({ S, J, k, hong, ngang, sau, phat, cham }) {
      const B = { M: [MAIN, 1], m: [MAIN, 2], n: [MAIN, 3], w: [WHITE, 0], v: [WHITE, 2], s: [SUB, 0], k: [GRIP, 3] }; // prettier-ignore
      const THAN = ["...kkkkkkk...", "..kmmmmmmmk..", "..kmwwmwwmk..", "..kmwkwkwmk..", "..kmwssswnk..", "..kmmwswmnk..", ".kmmwwwwwnnk.", ".kmwwwwwwwnk.", ".kmwwwwwwvnk.", "..kwwwwwwvk..", "..kkwwwvvkk.."]; // prettier-ignore
      // nhìn sau: đầu hẹp hơn thân, một vệt sáng dọc lưng, đuôi nhọn giữa đáy
      const LUNG = ["....kkkkk....", "...kmmmmnk...", "...kmmmmnk...", "...kmmmmnk...", "..kkmmmmnkk..", ".kmmmMMmmnnk.", ".kmmmMMmmnnk.", ".kmmmMMmmnnk.", ".kmmmMMmnnnk.", "..kmmmmmnnk..", "..kkkmmnkkk..", ".....kkk....."]; // prettier-ignore
      // vẫy cánh: cánh khép sát thân / xoè ra hai bên
      const CANH = [[1, 6, ["kk.........kk", "kmk.......knk", ".k.........k."]], [0, 6, []]]; // prettier-ignore
      const nam = dangNam(J, hong, k);
      const x = ngang || nam ? hong.x - 14 * k - 6.5 : hong.x + (sau ? 1 : -1) * 15 * k - 6.5;
      const X = Math.max(2, Math.min(S.W - 15, x));
      const Y = S.ground - 13;
      const nghieng = phat > 0 ? 1 : 0;
      dong(cham, S, nghieng ? ["...ssk..kss..", "...kkk......."] : ["...ssk..kss..", ".......kkk..."], B, X, S.ground - 2, 300); // prettier-ignore
      dong(cham, S, sau ? LUNG : THAN, B, X, Y + 1 - nghieng, 301);
      const [, y, h] = CANH[nghieng ? 0 : 1];
      dong(cham, S, h, B, X, Y + y - 1, 302);
      return 0;
    },
  },
  // quạt giấy lớn xoè sau lưng: nan vàng, giấy hoa, viền sẫm
  68: {
    ten: "Đại chiết phiến",
    id: "acc_quat_lung",
    ve({ L, S, k, vai, hong, ngang, sau, phat, khoetThan }) {
      const [cx, cy] = [lerp(vai.x, hong.x, 0.7) - (ngang ? 3 * k : 0), lerp(vai.y, hong.y, 0.8)];
      // sát mép ô thì quạt thu nhỏ lại chứ không bị xén phẳng
      const cho = Math.min(cx, ngang ? cx : S.W - cx) - 2.6;
      const R = Math.max(10.5 * k, Math.min(18 * k + phat * 0.5, cho));
      const d = sau ? 80 : 40;
      for (let y = 2; y < S.ground - 1; y++)
        for (let x = 2; x < S.W - 2; x++) {
          const [a, b] = [x + 0.5 - cx, cy - (y + 0.5)];
          const r = Math.hypot(a, b);
          const g = Math.atan2(b, a) / Math.PI;
          // nửa vòng, hơi trễ xuống hai đầu
          if (r > R || r < 2 || g < -0.08 || (g > 1.08 && g < 1.92)) continue;
          if (ngang && a > 1) continue;
          const o = (g + 0.08) * 9.5;
          const nan = Math.abs(o - Math.round(o)) * ((Math.PI * r) / 9.5) < 0.75;
          const q = r / R;
          if (q > 0.9) L.put(x, y, SUB, a < 0 ? 0 : 1, 71, d + 0.2);
          else if (q < 0.42) { if (nan) L.put(x, y, GOLD, 1, 72, d + 0.1); } // prettier-ignore
          else if (nan) L.put(x, y, GOLD, a < 0 ? 0 : 1, 71, d + 0.1);
          else {
            // giấy gấp nếp sáng tối xen kẽ, một dải hoa giữa mặt quạt
            const hoa = q > 0.62 && q < 0.76 && Math.floor(o) % 2 === 0;
            L.put(x, y, hoa ? WHITE : MAIN, hoa ? 0 : Math.floor(o * 2) % 2, 71, d);
          }
        }
      if (!sau) khoetThan(0.4 * k);
      return sau ? 60 : 260;
    },
  },
  // bong bóng nước bay quanh người
  69: {
    ten: "Thuỷ bào phiêu phù",
    id: "acc_bong_bong",
    ve({ S, J, k, hong, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 1], s: [SUB, 0], w: [WHITE, 0] };
      const TO = ["..mmmm..", ".m....m.", "m.ww...n", "m.w....n", "m......n", "m....s.n", ".n..s.n.", "..nnnn.."]; // prettier-ignore
      const VUA = [".mmm.", "mw..n", "m...n", "m..sn", ".nnn."];
      const NHO = [".mm.", "mw.n", "m..n", ".nn."];
      for (const [i, [dx, dy, h]] of [
        [-15, -7, TO],
        [14, -14, VUA],
        [15, 2, TO],
        [-13, -21, NHO],
        [-12, 7, VUA],
        [10, -25, NHO],
      ].entries()) {
        const w = h.length;
        const X = Math.max(2, Math.min(S.W - w - 2, hong.x + dx * k - w / 2));
        const Y = Math.max(2, hong.y + dy * k - w / 2 - phat * (i % 2 ? 1.6 : -1.6));
        // nằm gục thì bong bóng nào rơi vào mặt sẽ ẩn đi
        if (chamMat(S, J, X + w / 2, Y + w / 2, w / 2 + 1)) continue;
        dong(cham, S, h, B, X, Math.min(Y, S.ground - w), 300 + i);
      }
      return 0;
    },
  },
  // lốc xoáy cuộn quanh chân, trên rộng dưới hẹp
  70: {
    ten: "Toàn phong hộ túc",
    id: "acc_loc_xoay",
    ve({ S, J, k, hong, phat, cham }) {
      const cham1 = (x, y, r, s, d) => {
        const [X, Y] = [Math.round(x), Math.round(y)];
        if (X < 2 || X > S.W - 3 || Y < 2 || Y >= S.ground) return;
        // nằm gục thì vòng gió chừa mặt ra
        if (!chamMat(S, J, X + 0.5, Y + 0.5, 1)) cham(X, Y, r, s, d);
      };
      for (let i = 0; i < 4; i++) {
        const rx = Math.min((5 + i * 3.6) * k, S.W / 2 - 4);
        const cx = Math.max(rx + 3, Math.min(S.W - rx - 3, hong.x + (i % 2 ? 1 : -1) * phat * 1.4));
        const cy = S.ground - 3 - i * 4.2 * k;
        const ry = (1.2 + i * 0.7) * k;
        for (let g = 0; g < 360; g += 3) {
          const [a, b] = [Math.cos((g * Math.PI) / 180), Math.sin((g * Math.PI) / 180)];
          // vòng hở một quãng, chỗ hở xoay theo nhịp
          const lech = (g + i * 80 + (phat > 0 ? 40 : 0)) % 360;
          if (lech < 50) continue;
          const [x, y] = [cx + a * rx, cy + b * ry];
          const truoc = b > -0.1;
          const d = truoc ? 300 + i : 40;
          if (truoc) cham1(x, y + 1, i % 2 ? SUB : MAIN, 1, d);
          cham1(x, y, ...(lech > 300 ? [WHITE, 0] : i % 2 ? [SUB, truoc ? 0 : 1] : [MAIN, truoc ? 0 : 1]), d + 0.2); // prettier-ignore
        }
      }
      return 0;
    },
  },
};
export const PHU_KIEN_17_MAU = {
  67: [0x384878, 0xf09030],
  68: [0xe05868, 0x702848],
  69: [0x88d0f8, 0xc0a0f0],
  70: [0x90d8c8, 0x50a0b0],
};
export const MA_PHU_KIEN_17 = Object.keys(PHU_KIEN_17);

/** Ngoại hình vũ khí 72-75: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_17 = {
  // pháo thăng thiên: ống đỏ đai vàng, chóp nhọn, que tre
  72: {
    ten: "Thăng thiên pháo",
    id: "ws_phao_hoa",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      const b = Math.abs(s);
      const [p, q] = [dai * 0.2, dai * 0.66];
      if (t > dai) return null;
      if (t > q) return b < 4 * (1 - (t - q) / (dai - q)) + 0.4 ? [GOLD, s < 0 ? 0 : 1] : null;
      if (t > p) {
        if (b > 2.5) return null;
        if (t < p + 1.6) return [GOLD, 1];
        if (Math.abs(t - (p + q) / 2 - 1.2) < 1.1) return [WHITE, 0];
        return [MAIN, s < -1 ? 0 : s < 1.4 ? 1 : 2];
      }
      return b < 1.2 ? [SUB, s < 0 ? 0 : 1] : null;
    },
  },
  // lược ngọc: sống cong, răng thưa một bên
  73: {
    ten: "Bích ngọc sơ",
    id: "ws_luoc_ngoc",
    chan: "khong",
    mau_chan: GOLD,
    tua: SUB,
    hinh({ t, s, dai }) {
      const a = (t - dai * 0.28) / (dai * 0.72);
      if (a > 1) return null;
      if (a < 0) return Math.abs(s) < 1.5 ? [SUB, s < 0 ? 0 : 1] : null;
      const lung = -2.6 - 2.6 * Math.sin(a * Math.PI);
      if (s < lung) return null;
      if (s < 0.6) return s < lung + 1.2 ? [SUB, 0] : [MAIN, s < -1 ? 0 : 1];
      return s < 4.2 && Math.floor(dai - t) % 3 < 2 ? [MAIN, s > 3 ? 0 : 2] : null;
    },
  },
  // đồng hồ cát: hai bầu thuỷ tinh, cát vàng chảy
  74: {
    ten: "Lưu sa trượng",
    id: "ws_dong_ho_cat",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      const h = Math.min(7, (dai - 2.4) / 2);
      const a = t - (dai - h);
      const [b, e] = [Math.abs(s), Math.abs(a)];
      if (a > h) return null;
      if (a <= -h) return b < 1.4 ? [SUB, s < 0 ? 0 : 1] : null;
      // nắp gỗ hai đầu cùng bề rộng
      if (e > h - 1.2) return b < 5.4 ? [SUB, s < 0 ? 0 : 1] : null;
      const w = 0.8 + e * 0.85;
      if (b > w) return null;
      // bầu trên còn ít cát sát eo, bầu dưới cát đọng ở đáy, phần còn lại lộ thuỷ tinh
      if ((a < 0 && a > -2.2) || a > h - 2.2 || b < 0.6) return [GOLD, s < 0 ? 0 : 1];
      return s < -w * 0.3 ? [WHITE, 0] : [MAIN, s < w * 0.4 ? 0 : 1];
    },
  },
  // nấm đỏ đốm trắng úp trên cuống ngà
  75: {
    ten: "Linh cô trượng",
    id: "ws_nam_do",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      const a = t - (dai - 7.6);
      if (a > -0.4 && Math.hypot(Math.max(a, 0) / 7.6, s / 6.8) < 1) {
        for (const [x, y, q] of [
          [2, -3.6, 1.3],
          [4.8, 0, 1.4],
          [1.6, 3.4, 1.3],
          [1, -0.4, 0.9],
        ])
          // prettier-ignore
          if (Math.hypot(a - x, s - y) < q) return [WHITE, 0];
        return [MAIN, s < -2 ? 0 : s < 3 ? 1 : 2];
      }
      if (a > 0) return null;
      // phiến nấm ngà dưới mũ, cuống phình ở gốc
      if (a > -2) return Math.abs(s) < 4 ? [WHITE, 2] : null;
      return Math.abs(s) < (a < -9 ? 2.2 : 1.7) ? [SUB, s < 0 ? 0 : 1] : null;
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_17_MAU = {
  72: [0xe04038, 0xb08050],
  73: [0x60c890, 0x2c7c60],
  74: [0x90c8e0, 0x8c5434],
  75: [0xe03c34, 0xe8d8b0],
};
export const MA_KIEM_LO_17 = Object.keys(KIEM_LO_17);
