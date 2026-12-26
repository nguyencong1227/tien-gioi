// Lô ngoại hình hai mươi (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 97-100, mặt 95-98, phụ kiện 79-82, ngoại hình vũ khí 84-87. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và bút vẽ với `lo-19.mjs`; món nào người dùng tick thì mới nối vào gói.
import { RAMP } from "./layers.mjs";
import { canhDau, dong } from "./lo-13.mjs";
import { kieu } from "./lo-14.mjs";
import { kieuGiu, thayMat } from "./lo-18.mjs";

const { LIP, MAIN, SUB, GOLD, WHITE, GRIP, STEEL } = RAMP;

const CUA = [
  "sss.ss.....ss.sss",
  "ssss.s.....s.ssss",
  "sssss.......sssss",
  ".ssss.w...w.ssss.",
  "..SS..k...k..SS..",
  "...S.sssssss.S...",
  "...Sssssssssss...",
  "...sswssssswssS..",
  "S.SsssskkkssssS.S",
  ".S.SssssssssSS.S.",
  "..hhhhhhhhhhhhh..",
];
const RUA = [
  ".....sssss.......",
  "...sssSsssss.....",
  "..ssSsssSsssS.ggg",
  ".sSsssSsssSssgggg",
  ".ssSsssSsssSsggkg",
  "sSsssSsssSsssgggg",
  "GgGgGgGgGgGgGgg..",
  ".gggg.....gggg...",
  ".ggG......ggG....",
  "..hhhhhhhhhhhhh..",
];
const O = [
  "........g........",
  "......sswSS......",
  "....ssswwwSSS....",
  "..ssssswwwSSSSS..",
  ".ssssswwwwwSSSSS.",
  "ssssswwwwwwwSSSSS",
  "ss.ss.ww.ww.SS.SS",
  "s...s...G...S...S",
  "........g........",
  "........G........",
  "..hhhhhhhhhhhhh..",
];
const SO = [
  "....ss.sss.ss....",
  "..sssSsssssSsss..",
  ".ssSssSsssSssSss.",
  ".sssSssSsSssSsss.",
  "..ssSssSsSssSss..",
  "...sskkkkkkkss...",
  "....kkkwwwkkk....",
  ".ss.kkwwwwvkk.ss.",
  "ssssskwwwvvksssss",
  ".SsssSssssSsssSS.",
  "...SSSSSSSSSSS...",
  "..hhhhhhhhhhhhh..",
];
export const TOC_LO_20 = {
  // con cua giơ hai càng, mắt lồi
  97: { ten: "hoành giải kế", bop_xa: 0.86, cho: "nam", dai: 1.4, rong: 1.0, mai: "lech", mai_ben: 1.0, ...kieu(CUA, -0.62) }, // prettier-ignore
  // rùa vàng cõng mai, đầu quay cùng phía mặt
  98: { ten: "kim quy kế", bop_xa: 0.86, cho: "nam", dai: 1.8, rong: 1.0, mai: "vuot", mai_ben: 1.0, ...kieuGiu(RUA, -0.62) }, // prettier-ignore
  // ô giấy xoè tròn
  99: { ten: "chỉ tán kế", bop_xa: 0.86, cho: "nu", dai: 2.4, rong: 1.0, mai: "ngoi", mai_ben: 1.5, ...kieu(O, -0.6) }, // prettier-ignore
  // vỏ sò hé mở ngậm ngọc trai
  100: { ten: "minh châu kế", bop_xa: 0.86, cho: "nu", dai: 1.8, rong: 1.0, mai: "thua", mai_ben: 1.4, ...kieu(SO, -0.6) }, // prettier-ignore
};
export const MA_TOC_LO_20 = Object.keys(TOC_LO_20).map(Number);

/** Khuôn mặt 95-98: cùng trường với `MAT_LO_3`. */
export const MAT_LO_20 = {
  95: {
    ten: "song sắc kính",
    cho: "chung",
    may: [null, [-3, 3], [-3, 3]],
    duoi: null,
    mo: 1,
    moi: [[0, 0, 2]],
    // mỗi mắt một tròng vuông: bên trái đỏ, bên phải lam, gọng sẫm nối qua mũi
    them(c) {
      const X = c.trong.map((q) => q[0]);
      if (!c.ngang) for (let x = Math.min(...X); x <= Math.max(...X); x++) c.cham(x, 0, GRIP, 3);
      const h = c.day > 1 ? ["kkkk", "kwmk", "kmmk", "kmnk", "kkkk"] : ["kkkk", "kwmk", "kmnk", "kkkk"]; // prettier-ignore
      for (const [x, s] of c.trong) {
        const T = s < 0 ? LIP : STEEL;
        // góc chéo: mắt xa chỉ còn một cột tròng, bỏ đốm loá để còn thấy màu
        const g = c.cheo && s > 0 ? h.map((q) => q.replace("w", "m")) : h;
        thayMat({ ...c, trong: [[x, s]] }, g, -1, { k: [GRIP, 3], w: [WHITE, 0], m: [T, s < 0 ? 1 : 2], n: [T, s < 0 ? 2 : 3] }); // prettier-ignore
      }
    },
  },
  96: {
    ten: "toát mồ hôi",
    cho: "chung",
    may: [[-3, 3], [-3, 3], [-2, 3]], // prettier-ignore
    duoi: null,
    mo: 1,
    moi: [],
    // giọt mồ hôi lớn chảy từ thái dương, miệng méo gợn sóng
    them(c) {
      const [a, b] = [Math.min(...c.giua), Math.max(...c.giua)];
      for (let x = a - 1; x <= b + (c.ngang ? 0 : 1); x++) c.cham(x, c.my - ((x - a) & 1), LIP, 3);
      const [x, s] = c.trong.at(-1);
      const X = x + s * (c.day > 1 ? 3 : 2);
      const G = [".v.", ".v.", "vwv", "vvv"];
      G.forEach((h, j) =>
        [...h].forEach((q, i) => {
          if (q !== ".") c.cham(X - 1 + i - (c.ngang ? 1 : 0), j - (c.ngang ? 2 : 1), ...(q === "w" ? [WHITE, 0] : [STEEL, j > 2 ? 2 : 1])); // prettier-ignore
        }),
      );
    },
  },
  97: {
    ten: "hoá thạch",
    cho: "nam",
    may: [null, [-2, 3], [-2, 3]],
    duoi: null,
    mo: 1,
    moi: [],
    // cả mặt hoá đá xám, vết nứt chạy từ trán xuống má; chừa mắt và mày
    them(c) {
      const [a, b] = [Math.min(...c.giua), Math.max(...c.giua)];
      const nut = new Set(["0,-5", "0,-4", "1,-3", "1,-2", "0,-1", "0,0", "1,1", "2,2", "3,2"]);
      for (let v = -7; v <= c.my + 5; v++)
        for (let x = a - 9; x <= b + 9; x++) {
          const mep = c.nua(v) - Math.abs(x + 0.5 - c.ox);
          if (mep < 0) continue;
          const net = c.trong.some(([q, s]) => {
            const i = (x - q) * s;
            if (v === -2) return i >= 0 && i < 2;
            // nhắm mắt: chỉ chừa vòng mi, chỗ mắt mở cũng là đá
            if (c.nham) return v === 1 ? i >= 0 && i < 2 : v === 0 && i === 2;
            return i >= 0 && i < 2 && v >= 0 && v <= c.day;
          });
          if (net) continue;
          if (nut.has(`${x - a},${v}`)) c.cham(x, v, GRIP, 3);
          else c.cham(x, v, STEEL, mep < 1.2 || v > c.my + 1 ? 2 : 1);
        }
      for (const x of c.giua) c.cham(x, c.my, STEEL, 3);
    },
  },
  98: {
    ten: "hồng cái đầu",
    cho: "nu",
    may: [null, null, null],
    duoi: null,
    mo: 1,
    moi: [],
    // khăn đỏ phủ kín từ trán xuống cằm, nếp dọc, viền vàng và tua ở gấu
    them(c) {
      const [a, b] = [Math.min(...c.giua), Math.max(...c.giua)];
      const day = c.my + 1;
      for (let v = -7; v <= day; v++)
        for (let x = a - 9; x <= b + 9; x++) {
          const mep = c.nua(v) - Math.abs(x + 0.5 - c.ox);
          if (mep < 0) continue;
          if (v >= day - 1) {
            if (v === day - 1 || (x - a) % 2 === 0) c.cham(x, v, GOLD, v === day ? 1 : 0);
          } else c.cham(x, v, LIP, mep < 1.2 || (x - a + 20) % 4 === 3 ? 2 : 1);
        }
      // một viên ngọc nhỏ cài giữa trán (hoa to ở giữa khăn thành con mắt)
      for (const x of c.giua) c.cham(x, -3, GOLD, 0);
    },
  },
};
export const MA_MAT_LO_20 = Object.keys(MAT_LO_20).map(Number);

/** Phụ kiện 79-82: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_20 = {
  // hươu con đốm trắng, cặp gạc nhỏ
  79: {
    ten: "Linh lộc tuỳ thân",
    id: "acc_huou_con",
    ve({ S, J, k, hong, ngang, sau, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 1], w: [WHITE, 0], s: [SUB, 0], g: [GOLD, 0], k: [GRIP, 3] }; // prettier-ignore
      const NGANG = [".......g.g.g", ".......gg.gg", "........g.g.", "......kkkkk.", "......kmmkmk", ".......kmmmk", "kk.....kmkk.", "kwkkkkkkmk..", "kmmwmmwmsk..", ".kmmmwmmmk..", ".knmmmmnnk..", ".kmkkkkkmk..", ".kmk...kmk..", ".kk....kk..."]; // prettier-ignore
      const TRUOC = ["g.g...g.g", "gg.....gg", ".gg...gg.", "kk.kkk.kk", "kmkmmmkmk", ".kkmmmkk.", "..kkmkk..", "..kmmmk..", "..kwkwk..", "...ksk...", "..kmwmk..", ".kmwwwmk.", ".kmwwwmk.", ".kmkkkmk.", ".kk...kk."]; // prettier-ignore
      const SAU = ["g.g...g.g", "gg.....gg", ".gg...gg.", "kk.kkk.kk", "kmkmmmkmk", ".kkmmmkk.", "..kmmmk..", "..kmmmk..", ".kmwmwmk.", ".kmmwmmk.", ".kmkwkmk.", ".kmkwkmk.", ".knmmmnk.", ".kmkkkmk.", ".kk...kk."]; // prettier-ignore
      const h = sau ? SAU : ngang ? NGANG : TRUOC;
      const w = h[0].length;
      const nam = Math.abs(J.headAnchor.x - hong.x) > 8 * k;
      const x = ngang || nam ? hong.x - 14 * k - w / 2 : hong.x + (sau ? 1 : -1) * 15 * k - w / 2;
      const X = Math.max(2, Math.min(S.W - w - 2, x));
      // nhún theo nhịp, chân đứng yên
      dong(cham, S, h.slice(-2), B, X, S.ground - 2, 300);
      dong(cham, S, h.slice(0, -1), B, X, S.ground - h.length - (phat > 0.5 ? 1 : 0), 301);
      return 0;
    },
  },
  // hai bánh răng ăn khớp lơ lửng cạnh đầu, quay ngược chiều nhau
  80: {
    ten: "Thiên cơ luân",
    id: "acc_banh_rang",
    ve({ S, J, k, ngang, sau, phat, cham }) {
      const X = canhDau(S, J, k, ngang || sau ? -1 : 1, 14);
      const ngoai = X > J.headAnchor.x ? 1 : -1;
      const Y = Math.max(2, J.headAnchor.y - 9 * k);
      const luan = (cx, cy, R, n, xoay, ramp) => {
        // răng vuông, lỗ trục ở giữa
        const co = (x, y) => {
          const [a, b] = [x + 0.5 - cx, y + 0.5 - cy];
          const q = Math.hypot(a, b);
          return q > 1.3 && q <= (Math.cos(Math.atan2(b, a) * n + xoay) > 0 ? R : R - 1.6);
        };
        for (let y = Math.floor(cy - R - 2); y <= cy + R + 2; y++)
          for (let x = Math.floor(cx - R - 2); x <= cx + R + 2; x++) {
            if (x < 1 || x > S.W - 2 || y < 1) continue;
            const b = y + 0.5 - cy;
            if (co(x, y)) cham(x, y, ramp, b < 0 ? 0 : 1, 300);
            else if (co(x - 1, y) || co(x + 1, y) || co(x, y - 1) || co(x, y + 1)) cham(x, y, GRIP, 3, 299); // prettier-ignore
          }
      };
      const r = phat > 0 ? Math.PI : 0;
      const x0 = Math.floor(X + 7) + 0.5;
      const y0 = Math.floor(Y + 6) + 0.5;
      luan(x0, y0, 5, 6, r, MAIN);
      luan(x0 + ngoai, y0 + 9, 3.6, 5, r + 1, SUB);
      return 0;
    },
  },
  // tinh cầu có vành đai nghiêng, trôi lên xuống cạnh đầu
  81: {
    ten: "Tinh hoàn cầu",
    id: "acc_tinh_cau",
    ve({ S, J, k, ngang, sau, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 1], o: [MAIN, 2], s: [SUB, 0], S: [SUB, 1], w: [WHITE, 0], k: [GRIP, 3] }; // prettier-ignore
      const CAU = ["....kkkkk...ss", "...kmmmmnk.sSs", "..kmwwmmmnkSs.", ".kmwmmmmnnsS..", ".kmmmmnnsSSk..", ".knnmmsSSmnk..", ".kmmsSSmmnok..", ".ssSSmmmnnok..", "sSsknnnnnok...", "ss..knnook....", ".....kkkk....."]; // prettier-ignore
      const X = canhDau(S, J, k, ngang || sau ? -1 : 1, 14);
      const Y = Math.max(2, J.headAnchor.y - 7 * k - phat * 1.4);
      dong(cham, S, CAU, B, X, Y, 300);
      // vệ tinh nhỏ đổi chỗ theo nhịp
      dong(cham, S, ["w"], B, X + (phat > 0 ? 2 : 12), Y + (phat > 0 ? 0 : 9), 300);
      return 0;
    },
  },
  // hoa nở dưới chân, mỗi nhịp bông này nở thì bông kia khép
  82: {
    ten: "Bộ bộ sinh hoa",
    id: "acc_hoa_chan",
    ve({ S, J, k, hong, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 1], s: [SUB, 0], S: [SUB, 1], w: [WHITE, 0], g: [GOLD, 0] }; // prettier-ignore
      const NO = [".mm.mm.", "mmmgmmm", ".mgggm.", "nmmgmmn", ".nn.nn.", "..sSs.."];
      const BE = [".......", "..m.m..", ".mmmmm.", ".nmmmn.", "..nsn..", ".ss.SS."];
      const nam = Math.abs(J.headAnchor.x - hong.x) > 8 * k;
      [-15, -7.5, 7.5, 15].forEach((x, i) => {
        const h = (i % 2 === 0) === phat > 0 ? NO : BE;
        const X = Math.max(2, Math.min(S.W - 9, hong.x + x * k - 3.5));
        // nằm gục sát đất thì hoa không mọc đè lên mặt
        if (nam && Math.abs(X + 3.5 - J.headAnchor.x) < S.headR + 4) return;
        const xa = Math.abs(x) > 10;
        dong(cham, S, h, B, X, S.ground - h.length - (xa ? 2 : 0), xa ? 299 : 301);
      });
      return 0;
    },
  },
};
export const PHU_KIEN_20_MAU = {
  79: [0xb87848, 0xe04848],
  80: [0xd8a048, 0x90a0b0],
  81: [0x5088d8, 0xf0c050],
  82: [0xf080a8, 0x58a858],
};
export const MA_PHU_KIEN_20 = Object.keys(PHU_KIEN_20);

/** Ngoại hình vũ khí 84-87: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_20 = {
  // bút chì khổng lồ: thân vàng ba mặt, đầu gọt gỗ, ngòi than
  84: {
    ten: "Thạch mặc bút",
    id: "ws_but_chi",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      const a = dai - t; // tính từ ngòi về
      const b = Math.abs(s);
      if (a < 0 || t < 0) return null;
      if (a < 6) {
        // phần gọt: chóp gỗ nhạt, ngòi than ở chót
        if (b > 0.7 + a * 0.45) return null;
        return a < 2.4 ? [GRIP, 3] : [WHITE, s < 0.8 ? 0 : 2];
      }
      if (b > 3.3) return null;
      return s < -1.1 ? [MAIN, 0] : s < 1.1 ? [MAIN, 1] : [SUB, 1];
    },
  },
  // gậy kẹo sọc xoắn, đầu uốn móc
  85: {
    ten: "Đường quải trượng",
    id: "ws_gay_keo",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      const c = dai - 5;
      const e = s - 3.4; // tâm vòng móc lệch sang một bên
      let doc;
      if (t < c) {
        if (Math.abs(s) < 1.5) doc = t + s;
        else if (t > c - 3 && Math.abs(s - 6.8) < 1.5) doc = -t + s;
        else return null;
      } else {
        const q = Math.hypot(t - c, e);
        if (Math.abs(q - 3.4) > 1.5) return null;
        doc = c + (Math.atan2(t - c, -e) / Math.PI) * 11;
      }
      return Math.floor((doc + 40) / 2) % 2 ? [WHITE, 0] : [MAIN, s < 0.4 ? 0 : 1];
    },
  },
  // trượng trái tim: tim hồng lớn, vệt sáng, cổ vàng
  86: {
    ten: "Ái tâm trượng",
    id: "ws_trai_tim",
    chan: "khong",
    mau_chan: SUB,
    tua: MAIN,
    hinh({ t, s, dai }) {
      const a = t - (dai - 9.4);
      const b = Math.abs(s);
      if (a < 1.8 && b < 0.9) return a > -2 ? [GOLD, 0] : [SUB, s < 0 ? 0 : 1];
      if (a < -0.6) return b < 1.3 ? (a > -2 ? [GOLD, 0] : [SUB, s < 0 ? 0 : 1]) : null;
      // hai thuỳ tròn ở phía cán, chót nhọn ở mũi: chúc xuống thì trái tim đứng đúng chiều
      const trong =
        a > 3 ? b < 5.7 * (1 - ((a - 3) / 6.8) ** 1.4) : Math.hypot(a - 2.7, b - 2.9) < 3;
      if (!trong) return null;
      if (Math.hypot(a - 2.6, s + 3) < 1) return [WHITE, 0];
      return [MAIN, s < 1.6 ? 0 : 1];
    },
  },
  // cành san hô: thân uốn, ba nhánh chẽ, chót tròn sáng
  87: {
    ten: "San hô trượng",
    id: "ws_san_ho",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      const a = t - (dai - 13);
      if (a > 13) return null;
      if (a < 0) return Math.abs(s) < 1.3 ? [SUB, s < 0 ? 0 : 1] : null;
      for (const [a0, s0, a1, s1] of [
        [0, 0, 12.2, 0.4],
        [2.4, 0, 6.6, -5],
        [6.6, -5, 9.6, -4.6],
        [4.6, 0, 7.8, 4.8],
        [7.8, 4.8, 11, 4.4],
      ]) {
        const [u, v] = [a1 - a0, s1 - s0];
        const p = Math.max(0, Math.min(1, ((a - a0) * u + (s - s0) * v) / (u * u + v * v)));
        const q = Math.hypot(a - a0 - p * u, s - s0 - p * v);
        if (q < 1.15) return p > 0.8 && a1 > 9 ? [WHITE, 0] : [MAIN, s - s0 - p * v < 0 ? 0 : 1];
      }
      return null;
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_20_MAU = {
  84: [0xf8c838, 0xe08828],
  85: [0xe83848, 0xf8f0e8],
  86: [0xf05888, 0xf8d8e0],
  87: [0xf05850, 0x906848],
};
export const MA_KIEM_LO_20 = Object.keys(KIEM_LO_20);
