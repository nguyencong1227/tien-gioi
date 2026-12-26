// Lô ngoại hình hai mươi ba (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 109-112, mặt 107-110, phụ kiện 91-94, ngoại hình vũ khí 96-99. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và bút vẽ với `lo-22.mjs`; món nào người dùng tick thì mới nối vào gói.
import { lerp, RAMP } from "./layers.mjs";
import { canhDau, dong } from "./lo-13.mjs";
import { kieu } from "./lo-14.mjs";
import { kieuGiu } from "./lo-18.mjs";

const { LIP, MAIN, SUB, GOLD, WHITE, GRIP } = RAMP;

const VOI = [
  "...........w.w...",
  "..........w.w.w..",
  "............w....",
  ".s...s..sssssss..",
  ".ss.ss.sssssssss.",
  "..sss.sssssssskss",
  "...ssssssssssssss",
  "...Sssssssswwwwws",
  "....SssssswWwWww.",
  ".....SSSwwwwwww..",
  "......hhhhh......",
];
const XUC_XAC = [
  "....wwwwwwwwwwww.",
  "...wwwwwsswwwwwvv",
  "..wwwwwwsswwwwvvv",
  ".vvvvvvvvvvvvvvvv",
  ".wwwwwwwwwwwwvvvv",
  ".wkkwwwwwwkkwvvkv",
  ".wkkwwwwwwkkwvvkv",
  ".wwwwwkkwwwwwvvvv",
  ".wwwwwkkwwwwwvvvv",
  ".wkkwwwwwwkkwvkvv",
  ".wkkwwwwwwkkwvkv.",
  ".wwwwwwwwwwwwvv..",
];
const ANH_DAO = [
  "........kk.ggg...",
  "......kkkkgggGg..",
  ".....kk..k.gG....",
  "....k....k.......",
  "....k.....k......",
  "..ssss...ssss....",
  ".swssss.swssss...",
  ".swsssS.swsssS...",
  ".sssssS.sssssS...",
  "..sSSS...sSSS....",
  "..hhhhhhhhhhhhh..",
];
const BACH_TUOC = [
  ".....sssssss.....",
  "....swwssssss....",
  "...swssssssssS...",
  "...ssssssssssS...",
  "...swwssswwssS...",
  "...swkssswkssS...",
  "...sssssssssSS...",
  "..sssSssSssSssS..",
  ".ss.ss.sss.ss.sS.",
  "ss..sS.ss..Ss..sS",
  ".ss..hhhhhhh..ss.",
];
export const TOC_LO_23 = {
  // cá voi phun nước, đầu quay cùng phía mặt
  109: { ten: "phún kình kế", bop_xa: 0.86, cho: "nam", dai: 1.8, rong: 1.0, mai: "vuot", mai_ben: 1.0, ...kieuGiu(VOI, -0.72) }, // prettier-ignore
  // viên xúc xắc lớn
  110: { ten: "đầu tử kế", bop_xa: 0.86, cho: "nam", dai: 1.4, rong: 1.0, mai: "lech", mai_ben: 1.0, ...kieu(XUC_XAC, -0.62) }, // prettier-ignore
  // cặp anh đào chung cuống
  111: { ten: "song anh kế", bop_xa: 0.86, cho: "nu", dai: 2.4, rong: 1.0, mai: "ngoi", mai_ben: 1.5, ...kieu(ANH_DAO, -0.62) }, // prettier-ignore
  // bạch tuộc bám trên đầu, tua buông hai bên
  112: { ten: "bát trảo kế", bop_xa: 0.86, cho: "nu", dai: 1.8, rong: 1.0, mai: "thua", mai_ben: 1.4, ...kieu(BACH_TUOC, -0.6) }, // prettier-ignore
};
export const MA_TOC_LO_23 = Object.keys(TOC_LO_23).map(Number);

/** Khuôn mặt 107-110: cùng trường với `MAT_LO_3`. */
export const MAT_LO_23 = {
  107: {
    ten: "tiểu thố",
    cho: "nu",
    may: [null, [-3, 1], [-3, 1]],
    duoi: -1,
    mo: 1,
    moi: [],
    // mũi hồng, hai răng cửa to, mỗi bên hai sợi ria ngắn, má hồng
    them(c) {
      const [a, b] = [Math.min(...c.giua), Math.max(...c.giua)];
      for (const [x, s] of c.trong) for (const i of [1, 2]) c.cham(x + s * i, c.day + 1, LIP, 0);
      for (const s of c.ngang ? [-1] : [-1, 1]) {
        const x = s < 0 ? a : b;
        c.cham(x + s, c.my, LIP, 2);
        for (const j of [-1, 1])
          c.cham(x + s * (c.day > 1 ? 4 : 3), c.my + j - (c.day > 1 ? 0 : 1), GRIP, 1);
      }
      for (let x = a; x <= b; x++) {
        c.cham(x, c.my - 1, LIP, 1);
        c.cham(x, c.my, WHITE, 0);
        // cỡ nhỏ răng một hàng; dưới răng có nét sẫm cho khỏi dính vào cổ áo trắng
        if (c.day > 1) c.cham(x, c.my + 1, WHITE, x === a ? 0 : 1);
        c.cham(x, c.my + (c.day > 1 ? 2 : 1), LIP, 3);
      }
    },
  },
  108: {
    ten: "linh hầu",
    cho: "chung",
    may: [null, null, null],
    duoi: null,
    mo: 1,
    moi: [],
    // lông nâu viền trán và hai bên má (chừa cằm cho khỏi giống râu), hai lỗ mũi, miệng rộng cười
    them(c) {
      const [a, b] = [Math.min(...c.giua), Math.max(...c.giua)];
      const n = c.ngang ? 1 : 0;
      for (let v = -6; v <= c.my; v++) {
        const w = c.nua(v);
        for (let x = Math.floor(c.ox - w) - 1; x <= c.ox + w + 1; x++) {
          const u = Math.abs(x + 0.5 - c.ox);
          if (u > w) continue;
          const mep = w - u < (c.cheo ? 2.4 : 1.7) && !(c.ngang && x > c.ox);
          if (mep || v < -2 || (v === -2 && (c.cheo || u < 1.2)))
            c.cham(x, v, GRIP, v < -3 ? 0 : 1);
        }
      }
      // cỡ nhỏ cằm hẹp nên mũi miệng nhấc lên một hàng
      const y = c.my + (c.day > 1 ? 1 : 0);
      c.cham(a - 1 + n, y - 2, GRIP, 3);
      if (!n) c.cham(b + 1, y - 2, GRIP, 3);
      for (let x = a - 2 + n; x <= b + 2 - n; x++) c.cham(x, y, LIP, 2);
      c.cham(a - 3 + n, y - 1, LIP, 2);
      if (!n) c.cham(b + 3, y - 1, LIP, 2);
    },
  },
  109: {
    ten: "thải hồng trang",
    cho: "nu",
    may: [null, [-3, 1], [-3, 1]],
    duoi: -1,
    mo: 1,
    moi: [[0, 0, 1]],
    // cầu vồng hai dải vắt ngang má và sống mũi, chấm vàng giữa trán
    them(c) {
      const w = Math.ceil(c.nua(c.day + 1));
      for (let x = Math.floor(c.ox) - w; x <= c.ox + w; x++) {
        // dải cong: giữa mặt cao hơn hai má một hàng; cỡ nhỏ thì phẳng cho khỏi che mắt
        const v = c.day + (c.day > 1 && Math.abs(x + 0.5 - c.ox) < 2 ? 0 : 1);
        c.cham(x, v, LIP, 1);
        c.cham(x, v + 1, GOLD, 0);
      }
      for (const x of c.giua) c.cham(x, -3, GOLD, 1);
    },
  },
  110: {
    ten: "khôi lỗi",
    cho: "chung",
    may: [null, [-3, 2], [-3, 2]],
    duoi: null,
    mo: 1,
    moi: [],
    // con rối gỗ: hàm rời có hai khe dọc từ khoé miệng xuống cằm, má tròn đỏ
    them(c) {
      const [a, b] = [Math.min(...c.giua), Math.max(...c.giua)];
      for (const [x, s] of c.trong)
        for (const i of [1, 2]) for (const j of [0, 1]) c.cham(x + s * i, c.day + 1 + j, LIP, 1);
      const [l, r] = [a - 1, b + (c.ngang ? 0 : 1)];
      for (let x = l; x <= r; x++) c.cham(x, c.my, LIP, 3);
      for (let v = c.my + 1; v <= c.my + 4; v++) {
        c.cham(l, v, GRIP, 2);
        if (!c.ngang) c.cham(r, v, GRIP, 2);
      }
    },
  },
};
export const MA_MAT_LO_23 = Object.keys(MAT_LO_23).map(Number);

/** Phụ kiện 91-94: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_23 = {
  // voi con đi bên chân, vòi đung đưa
  91: {
    ten: "Tiểu tượng tuỳ thân",
    id: "acc_voi_con",
    ve({ S, J, k, hong, ngang, sau, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 1], o: [MAIN, 2], s: [SUB, 0], S: [SUB, 1], w: [WHITE, 0], k: [GRIP, 3] }; // prettier-ignore
      const NGANG = [".......kkkk...", "..kkkkkmmmmk..", ".kmmmmknnmmmk.", "kmmmmmknsnmkmk", "kmmmmmknsnmmmk", "knmmmmmknkmwmk", "knnmmmmmkkkkmk", ".knnknnmk..kmk", ".knkk.knk..kk."]; // prettier-ignore
      const TRUOC = ["...kkkkk...", ".kkmmmmmkk.", "ksnmmmmmnsk", "ksnkmmmknsk", "ksnmmmmmnsk", ".kkwmnmwkk.", "..kmknkmk..", "..knknknk..", "..kkknkkk.."]; // prettier-ignore
      const SAU = ["...kkkkk...", ".kkmmmmmkk.", "knnmmmmmnnk", "knnmmmmmnnk", "knnmmkmmnnk", ".kkmmkmmkk.", "..kmmnmmk..", "..knknknk..", "..kk.k.kk.."]; // prettier-ignore
      const h = sau ? SAU : ngang ? NGANG : TRUOC;
      const w = 13;
      const nam = Math.abs(J.headAnchor.x - hong.x) > 8 * k;
      const x = ngang || nam ? hong.x - 14 * k - w / 2 : hong.x + (sau ? 1 : -1) * 15 * k - w / 2;
      const X = Math.max(2, Math.min(S.W - w - 3, x));
      const Y = S.ground - h.length;
      dong(cham, S, h.slice(-1), B, X + (phat > 0 ? 1 : 0), S.ground - 1, 300);
      dong(cham, S, h.slice(0, -1), B, X, Y - (phat > 0.5 ? 1 : 0), 301);
      return 0;
    },
  },
  // ong mật bay cạnh đầu, vỗ cánh
  92: {
    ten: "Mật phong tuỳ thân",
    id: "acc_ong_mat",
    ve({ S, J, k, ngang, sau, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 1], s: [SUB, 0], S: [SUB, 1], w: [WHITE, 0], k: [GRIP, 3] }; // prettier-ignore
      const THAN = ["..kkkkkkk..", ".kmkmmkmmk.", "kkmkmmkmkmk", ".kmknnkmmmk", "..kkkkkkk.."];
      const CANH = ["..sss.sss..", ".sswssswss.", ".sswssswss.", "..sssssss.."];
      const CUP = ["...........", "...........", "sss.....sss", ".sswssswss."];
      const X = canhDau(S, J, k, ngang || sau ? -1 : 1, 11);
      const Y = Math.max(2, J.headAnchor.y - 6 * k - (phat > 0 ? 1 : 0));
      dong(cham, S, phat > 0 ? CANH : CUP, B, X, Y, 299);
      dong(cham, S, THAN, B, X, Y + 4, 300);
      return 0;
    },
  },
  // tinh thạch mọc quanh chân, cây nhô cây thụt theo nhịp
  93: {
    ten: "Tinh thạch hoàn túc",
    id: "acc_tinh_thach",
    ve({ S, J, k, hong, phat, cham }) {
      const B = {
        m: [MAIN, 0],
        n: [MAIN, 1],
        o: [MAIN, 2],
        w: [WHITE, 0],
        s: [SUB, 0],
        S: [SUB, 1],
      };
      const TO = ["...o...", "..owo..", ".owmno.", ".owmno.", ".owmnoo", "sowmnsS", "ssomnSS"];
      const BE = ["..o..", ".owo.", "owmno", "owmno", "somnS"];
      const nam = Math.abs(J.headAnchor.x - hong.x) > 8 * k;
      [-15.5, -8.5, 8.5, 15.5].forEach((x, i) => {
        const h = i === 0 || i === 2 ? TO : BE;
        const w = h[0].length;
        const X = Math.max(2, Math.min(S.W - w - 2, hong.x + x * k - w / 2));
        // nằm gục sát đất thì tinh thạch không mọc đè lên mặt
        if (nam && Math.abs(X + w / 2 - J.headAnchor.x) < S.headR + 4) return;
        const xa = Math.abs(x) > 10;
        const nhun = (i % 2 === 0) === phat > 0 ? 1 : 0;
        dong(cham, S, h, B, X, S.ground - h.length - (xa ? 1 : 0) - nhun, xa ? 299 : 301);
      });
      return 0;
    },
  },
  // chân nhện sau lưng: mỗi bên ba chân gập khớp, chót có vuốt sáng
  94: {
    ten: "Chu mâu bát túc",
    id: "acc_chan_nhen",
    ve({ L, S, k, vai, hong, ngang, sau, phat, khoetThan }) {
      const [x0, y0] = [vai.x - (ngang ? 2 * k : 0), lerp(vai.y, hong.y, 0.4)];
      const d = sau ? 80 : 40;
      for (const s of ngang ? [-1] : [-1, 1]) {
        const cho = Math.min(17 * k, (s < 0 ? x0 : S.W - x0) - 3);
        // gốc -> khớp gối (nhô cao) -> chót chúc xuống
        [
          [0.62, -13, 0.98, -4],
          [0.74, -5, 1, 7],
          [0.6, 4, 0.86, 16],
        ].forEach(([gx, gy, cx, cy], n) => {
          const nhip = phat * (n % 2 ? -1 : 1) * 1.2;
          const P = [
            [0, 0],
            [gx * cho, (gy + nhip) * k],
            [cx * cho, (cy + nhip) * k],
          ];
          for (const m of [0, 1])
            for (let i = 0; i <= 40; i++) {
              const t = i / 40;
              const [px, py] = [lerp(P[m][0], P[m + 1][0], t), lerp(P[m][1], P[m + 1][1], t)];
              const r = m ? lerp(1.5, 0.5, t) : 1.4;
              const chot = m && t > 0.72;
              const khop = m === 0 && t > 0.88;
              for (let v = Math.floor(y0 + py - r); v <= y0 + py + r; v++)
                for (let u = Math.floor(x0 + s * px - r); u <= x0 + s * px + r; u++) {
                  const [a, b] = [u + 0.5 - (x0 + s * px), v + 0.5 - (y0 + py)];
                  if (Math.hypot(a, b) > r || u < 2 || u > S.W - 3 || v < 2 || v >= S.ground - 1) continue; // prettier-ignore
                  L.put(u, v, chot || khop ? SUB : MAIN, chot ? 0 : khop ? 1 : b < 0 ? 0 : 2, 71 + s * (n + 1), d + n * 0.1 + (khop ? 0.05 : 0)); // prettier-ignore
                }
            }
        });
      }
      if (!sau) khoetThan(0.4 * k);
      return sau ? 60 : 260;
    },
  },
};
export const PHU_KIEN_23_MAU = {
  91: [0x8ca4c0, 0xf0a8b8],
  92: [0xf8c838, 0xc8e8f8],
  93: [0x9868e0, 0x707888],
  94: [0x6c4888, 0xe84858],
};
export const MA_PHU_KIEN_23 = Object.keys(PHU_KIEN_23);

/** Ngoại hình vũ khí 96-99: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_23 = {
  // cờ lê: đầu hở hàm, tay cầm bọc màu phụ
  96: {
    ten: "Thiết kiềm trượng",
    id: "ws_co_le",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      const a = t - (dai - 4.4);
      const q = Math.hypot(a, s);
      if (q < 4.7) {
        // hàm hở về phía mũi
        if (a > -0.6 && Math.abs(s) < 1.7) return null;
        return [MAIN, s < -1.4 ? 0 : s > 2.6 ? 2 : 1];
      }
      if (t < 0 || a > 0 || Math.abs(s) > 1.7) return null;
      return t < dai * 0.42 ? [SUB, s < 0 ? 0 : 1] : [MAIN, s < -0.4 ? 0 : 1];
    },
  },
  // kẹo mút xoáy hai màu, thắt nơ
  97: {
    ten: "Toàn đường trượng",
    id: "ws_keo_mut",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      const a = t - (dai - 5.2);
      const q = Math.hypot(a, s);
      if (q < 5.4) {
        const goc = Math.atan2(s, a) / (Math.PI * 2);
        return q > 4.6 || Math.floor((goc + q / 7 + 4) * 3) % 3 === 0 ? [MAIN, s > 2 ? 1 : 0] : [WHITE, 0]; // prettier-ignore
      }
      if (a > -8.4 && a < -5 && Math.abs(s) < 0.8 + Math.abs(a + 6.8) * 1.5 && Math.abs(s) < 3.2) return [SUB, 0]; // prettier-ignore
      return t > 0 && a < 0 && Math.abs(s) < 1 ? [WHITE, s < 0 ? 0 : 2] : null;
    },
  },
  // mũi khoan xoắn ốc, bệ tròn màu phụ
  98: {
    ten: "Toàn phong toản",
    id: "ws_mui_khoan",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const g = dai * 0.22;
      if (t < g) return Math.abs(s) < 4 ? [SUB, s < 0 ? 0 : 1] : null;
      const w = 4 * (1 - ((t - g) / (dai - g)) ** 1.5) + 0.4;
      if (Math.abs(s) > w) return null;
      // rãnh xoắn chếch, sống sáng ở mép trên
      const r = (((t + s * 0.6) % 4) + 4) % 4;
      return r < 1.4 ? [MAIN, 3] : [MAIN, s < w * 0.1 ? 0 : 1];
    },
  },
  // quả cà tím: tai lá xanh ở phía tay, thân phình về mũi, vệt sáng dọc
  99: {
    ten: "Tử già chuỳ",
    id: "ws_ca_tim",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const u = t / dai;
      const w = u > 0.7 ? 4.7 * Math.sqrt(Math.max(0, 1 - ((u - 0.7) / 0.31) ** 2)) : 1.6 + 3.1 * Math.sin((u / 0.7) * Math.PI * 0.5) ** 1.6; // prettier-ignore
      if (Math.abs(s) > w) return null;
      // tai lá răng cưa ôm cuống
      if (u < 0.3 + (Math.floor(s + 40.5) % 3 === 0 ? 0.12 : 0)) return [SUB, s < 0 ? 0 : 1];
      if (Math.abs(s + w * 0.45) < 0.55 && u > 0.46 && u < 0.84) return [WHITE, 0];
      return [MAIN, s < w * 0.3 ? 0 : 2];
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_23_MAU = {
  96: [0x98a8bc, 0xd84838],
  97: [0xf05890, 0x58b8e0],
  98: [0x8ca0b8, 0xe8a030],
  99: [0x7848a8, 0x58a848],
};
export const MA_KIEM_LO_23 = Object.keys(KIEM_LO_23);
