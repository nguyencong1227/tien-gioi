// Lô ngoại hình hai mươi tám (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 129-132, mặt 127-130, phụ kiện 111-114, ngoại hình vũ khí 116-119. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và bút vẽ với `lo-27.mjs`; món nào người dùng tick thì mới nối vào gói.
import { RAMP } from "./layers.mjs";
import { canhDau, dong } from "./lo-13.mjs";
import { kieu } from "./lo-14.mjs";

const { MAIN, SUB, GOLD, WHITE, GRIP, STEEL } = RAMP;

const XUONG_RONG = [
  ".......sss.......",
  "......sssSS......",
  "......swsSS.sss..",
  "..sss.sssSS.sSS..",
  "..sSS.swsSS.sSS..",
  "..sSSsssssSSSSS..",
  "...sSSswsSSSSS...",
  "......sssSS......",
  "......swsSS......",
  ".....ggggggg.....",
  "....hhhhhhhhh....",
];
const DAU_TAY = [
  "........s........",
  ".......sss.......",
  "......swssS......",
  ".....ssssswS.....",
  ".....swssssS.....",
  "....ssssswssS....",
  "....sswssssSS....",
  "...ggssgsgSSgg...",
  "...GgggggggggG...",
  "....hhhhhhhhh....",
];
const CU_MEO = [
  "....ss.....ss....",
  "....sssssssss....",
  "....wwwwswwww....",
  "....wkkwswkkw....",
  "....wkkwgwkkw....",
  "....swwsgswws....",
  "...SswwwwwwwsS...",
  "...SswSwSwSwsS...",
  "....swwwwwwws....",
  "....hhhhhhhhh....",
];
// nhìn từ sau: lưng màu dây, hai cánh sẫm khép, không mắt không mỏ
const CU_MEO_SAU = [
  "....ss.....ss....",
  "....sssssssss....",
  "....sssssssss....",
  "....sssssssss....",
  "....sssssssss....",
  "...SSsssssssSS...",
  "...SSSsssssSSS...",
  "...SSSSsssSSSS...",
  "....SSSsssSSS....",
  "....hhhhhhhhh....",
];
const CAY_DUA = [
  "...ssss...ssss...",
  "..ssssssssssSSs..",
  ".sssSSsssssSSSSs.",
  ".sss.ssSsSSs.SSs.",
  ".ss.sss.g.SSS.Ss.",
  "....ss.gGg.SS....",
  ".......gGg.......",
  ".......GGg.......",
  ".......gGg.......",
  "......ggGgg......",
  "....hhhhhhhhh....",
];
export const TOC_LO_28 = {
  // xương rồng hai nhánh mập, chậu vàng
  129: { ten: "tiên nhân chưởng kế", bop_xa: 0.86, cho: "nam", dai: 1.4, rong: 1.0, mai: "lech", mai_ben: 1.0, ...kieu(XUONG_RONG, -0.72) }, // prettier-ignore
  // quả dâu tây chỏm nhọn, hạt trắng, ngồi trên vòng lá vàng
  130: { ten: "thảo môi kế", bop_xa: 0.86, cho: "nu", dai: 2.2, rong: 1.0, mai: "ngoi", mai_ben: 1.4, ...kieu(DAU_TAY, -0.78) }, // prettier-ignore
  // cú mèo mắt to đậu trên đầu
  131: { ten: "miêu đầu ưng kế", bop_xa: 0.86, cho: "nu", dai: 1.9, rong: 1.0, mai: "thua", mai_ben: 1.5, ...kieu(CU_MEO, -0.78, CU_MEO_SAU) }, // prettier-ignore
  // cây dừa tán xoè, thân vàng có đốt
  132: { ten: "dừa xiêm kế", bop_xa: 0.86, cho: "nam", dai: 1.7, rong: 1.0, mai: "vuot", mai_ben: 1.0, ...kieu(CAY_DUA, -0.72) }, // prettier-ignore
};
export const MA_TOC_LO_28 = Object.keys(TOC_LO_28).map(Number);

/** Khuôn mặt 127-130: cùng trường với `MAT_LO_3`. */
export const MAT_LO_28 = {
  127: {
    ten: "mặc ngân giáp",
    cho: "nam",
    may: [null, [-3, 2], [-3, 2]],
    duoi: -1,
    mo: 1,
    moi: [[0, 0, 1]],
    // mỗi má một vệt than ngay dưới mắt, chừa khoảng da giữa mặt (nối vào giữa thì ra ria mép)
    them(c) {
      for (const [x, s] of c.trong)
        for (let i = 0; i <= 2; i++) c.cham(x + s * i, c.day + 1, GRIP, 3);
    },
  },
  128: {
    ten: "nhất tự mi",
    cho: "nam",
    may: [null, null, null],
    duoi: -1,
    mo: 1,
    moi: [[0, 0, 1]],
    // hai mày rậm nối liền thành một vệt dày ngay trên mắt
    them(c) {
      const a = Math.min(...c.giua);
      const n = c.day > 1 ? 5 : 4;
      for (let x = a - n; x <= (c.ngang ? a + 1 : a + 1 + (c.cheo ? 2 : n)); x++) {
        const mep = x === a - n || (!c.ngang && !c.cheo && x === a + 1 + n);
        c.cham(x, -1, GRIP, 3);
        if (!mep) c.cham(x, -2, GRIP, 3);
      }
    },
  },
  129: {
    ten: "ám hành diện",
    cho: "chung",
    may: [null, null, null],
    duoi: -1,
    mo: 1,
    moi: [],
    // vải lam sẫm (nâu thì ra râu) trùm kín mặt, chỉ chừa một khe ngang mắt; nếp vải sáng trên sống mũi
    them(c) {
      const a = Math.min(...c.giua);
      for (let v = -4; v <= c.my + 4; v++) {
        if (v >= -1 && v <= c.day) continue;
        for (let x = a - 9; x <= a + 10; x++)
          if (Math.abs(x + 0.5 - c.ox) <= c.nua(v)) c.cham(x, v, STEEL, v === c.day + 1 || v === -2 ? 2 : 3); // prettier-ignore
      }
    },
  },
  130: {
    ten: "nam qua diện",
    cho: "chung",
    may: [null, null, null],
    duoi: -1,
    mo: 1,
    moi: [],
    // mặt nạ bí ngô vàng: múi sẫm, mũi tam giác, miệng răng cưa
    them(c) {
      const a = Math.min(...c.giua);
      const b = c.ngang ? a : a + 1;
      for (let v = -4; v <= c.my + 4; v++)
        for (let x = a - 9; x <= a + 10; x++) {
          if (Math.abs(x + 0.5 - c.ox) > c.nua(v)) continue;
          if (v >= 0 && v <= c.day && c.trong.some(([t, s]) => (x - t) * s >= 0 && (x - t) * s <= 2)) continue; // prettier-ignore
          c.cham(x, v, GOLD, (x - a + 12) % 4 === 0 ? 2 : 1);
        }
      // cỡ nhỏ nhìn ngang mũi trùng cột mắt thì bỏ mũi, giữ mắt
      for (const x of [a, b]) if (!c.trong.some(([t]) => t === x)) c.cham(x, c.day, GRIP, 3);
      // cuống nâu giữa trán
      for (const v of [-4, -3]) c.cham(b, v, GRIP, 1);
      const n = c.ngang ? 0 : c.cheo ? 2 : 3;
      for (let x = a - 3; x <= b + n; x++) c.cham(x, c.my + ((x - a + 8) % 2), GRIP, 3);
      for (let x = a - 2; x <= b + Math.max(0, n - 1); x++) c.cham(x, c.my + 1, GRIP, 3);
    },
  },
};
export const MA_MAT_LO_28 = Object.keys(MAT_LO_28).map(Number);

/** Chỗ đứng của món bên chân (như gấu bông PK-107). */
const benChan = ({ S, J, k, hong, ngang, sau }, w) => {
  const nam = Math.abs(J.headAnchor.x - hong.x) > 8 * k;
  const x = ngang || nam ? hong.x - 14 * k - w / 2 : hong.x + (sau ? 1 : -1) * 15 * k - w / 2;
  return Math.max(2, Math.min(S.W - w - 3, x));
};
/** Bên bay cạnh đầu: chéo sau thì sang trái, vì tay phải giơ lên khi bổ. */
const benDau = (J) => ((J.cheo ?? J.dir) === "up_right" ? -1 : 1);
/** Phụ kiện 111-114: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_28 = {
  // ốc sên bò bên chân, hai mắt cuống thò thụt
  111: {
    ten: "Oa ngưu tuỳ thân",
    id: "acc_oc_sen",
    ve(c) {
      const { S, phat, cham } = c;
      const B = { m: [MAIN, 0], n: [MAIN, 2], s: [SUB, 0], S: [SUB, 2], w: [WHITE, 0], k: [GRIP, 3] }; // prettier-ignore
      const p = phat > 0;
      const h = [
        "...kkkk......",
        "..kssssk.....",
        p ? ".ksSSSssk.k.k" : ".ksSSSssk....",
        p ? "ksSsssSsk.m.m" : "ksSsssSsk.k.k",
        "ksSsSsSskkmkm",
        "ksSssSSskmmmk",
        ".ksSSSskkmkmk",
        "kkmmmmmmmmmmk",
        "kmmnnnnnnmmk.",
        ".kkkkkkkkkk..",
      ];
      dong(cham, S, h, B, benChan(c, 13), S.ground - h.length + 1, 300);
      return 0;
    },
  },
  // phong thư có đôi cánh vỗ, dán xi
  112: {
    ten: "Phi thư truyền tín",
    id: "acc_phi_thu",
    ve({ S, J, k, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 2], s: [SUB, 0], w: [WHITE, 0], v: [WHITE, 2], k: [GRIP, 3] }; // prettier-ignore
      const p = phat > 0;
      const h = [
        p ? "ww.......ww" : "...........",
        p ? "wwv.....vww" : "...........",
        p ? ".wvkkkkkvw." : "..kkkkkkk..",
        "..knmmmnk..",
        p ? "..kmnmnmk.." : "wwkmnmnmkww",
        p ? "..kmmsmmk.." : "wwkmmsmmkww",
        p ? "..kmmmmmk.." : ".vkmmmmmkv.",
        "..kkkkkkk..",
      ];
      dong(cham, S, h, B, canhDau(S, J, k, benDau(J), 11), Math.max(2, J.headAnchor.y - 6 * k), 300); // prettier-ignore
      return 0;
    },
  },
  // máy bay giấy lượn cạnh đầu, vệt gió phía sau
  113: {
    ten: "Chỉ phi cơ",
    id: "acc_may_bay_giay",
    ve({ S, J, k, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 2], s: [SUB, 0], k: [GRIP, 3] };
      const h = [
        "kkk........",
        "kmmkkk.....",
        ".kmmmmkkk..",
        "..knmmmmmkk",
        "..kknnnnkk.",
        "..knmkkk...",
        "...kk......",
        phat > 0 ? "s.s........" : ".s.s.......",
      ];
      const X = canhDau(S, J, k, benDau(J), 11);
      // mũi bay ra xa đầu
      const xa = X + 5 > J.headAnchor.x;
      dong(cham, S, xa ? h : h.map((r) => [...r].reverse().join("")), B, X, Math.max(2, J.headAnchor.y - 6 * k - (phat > 0 ? 1 : 0)), 300); // prettier-ignore
      return 0;
    },
  },
  // ngựa gỗ bập bênh bên chân
  114: {
    ten: "Mộc mã dao dao",
    id: "acc_ngua_go",
    ve(c) {
      const { S, phat, cham } = c;
      const B = { m: [MAIN, 0], n: [MAIN, 2], s: [SUB, 0], S: [SUB, 2], g: [GOLD, 2], k: [GRIP, 3] }; // prettier-ignore
      const p = phat > 0;
      const h = [
        ".......k.k...",
        "......ggmmk..",
        ".....ggmkmmk.",
        ".....ggmmmmmk",
        "g....ggmmkkk.",
        "gg.sssgmmk...",
        "gkmmsmmmmk...",
        ".kmmmmmmmk...",
        ".kmk...kmk...",
        p ? "S.kmk.kmk...." : ".kmk...kmk..S",
        p ? "SSkmk.kmk..S." : ".Skmk.kmk..SS",
        p ? ".SSSSSSSSSS.." : "..SSSSSSSSSS.",
        p ? "..SSSSSS....." : ".....SSSSSS..",
      ];
      dong(cham, S, h, B, benChan(c, 13), S.ground - h.length + 1, 300);
      return 0;
    },
  },
};
export const PHU_KIEN_28_MAU = {
  111: [0xf0c890, 0xc86848],
  112: [0xf4e4c0, 0xd83c48],
  113: [0xe8f0f8, 0x60a8e8],
  114: [0xc88848, 0xd84850],
};
export const MA_PHU_KIEN_28 = Object.keys(PHU_KIEN_28);

/** Ngoại hình vũ khí 116-119: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_28 = {
  // chổi lông gà: cán ngắn, chùm lông xù nhiều lớp
  116: {
    ten: "Kê mao đạn",
    id: "ws_choi_long_ga",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      const u = t / dai;
      if (t < 0 || u > 1) return null;
      if (u < 0.24) return Math.abs(s) < 1.2 ? [GOLD, s < 0 ? 0 : 1] : null;
      const v = (u - 0.24) / 0.76;
      const w = 2.2 + Math.sin(Math.min(1, v * 1.15) * Math.PI * 0.86) * 1.9 + (Math.floor(t) % 3 === 0 ? 0.7 : 0); // prettier-ignore
      if (Math.abs(s) > w) return null;
      // từng lớp lông xéo xen hai màu
      const n = (((Math.floor(t + Math.abs(s) * 0.7) % 4) + 4) % 4) | 0;
      return n === 0 ? [SUB, 0] : [MAIN, n === 1 ? 0 : s > 0 ? 2 : 1];
    },
  },
  // ô khép: thân thon về mũi, múi xen màu, đai buộc
  117: {
    ten: "Thu hợp tán",
    id: "ws_o_khep",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      const u = t / dai;
      if (t < 0 || u > 1) return null;
      if (u < 0.12) return Math.abs(s) < 1.2 ? [GRIP, 1] : null;
      if (u > 0.9) return Math.abs(s) < 1 ? [GOLD, 0] : null;
      const w = 3.6 * (1 - (u - 0.12) * 0.86);
      if (Math.abs(s) > w) return null;
      if (Math.abs(u - 0.42) < 0.05) return [GOLD, s < 0 ? 0 : 1];
      return Math.abs(s) < w * 0.36 ? [SUB, s < 0 ? 0 : 1] : [MAIN, s < 0 ? 0 : 2];
    },
  },
  // xiên thịt nướng: thịt và rau củ xen nhau trên que
  118: {
    ten: "Khảo nhục xuyến",
    id: "ws_xien_nuong",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const que = Math.abs(s) < 0.9 ? [GOLD, 0] : null;
      const o = dai / 5.4;
      const j = Math.floor(t / o - 0.5);
      const f = (t / o - 0.5) % 1;
      if (j < 0 || j > 3 || f < 0 || f > 0.8) return que;
      const w = j % 2 ? 2.4 : 3.2;
      if (Math.abs(s) > w) return null;
      return j % 2 ? [SUB, s < 0 ? 0 : 1] : [MAIN, s < -1 ? 0 : s < 1.4 ? 1 : 3];
    },
  },
  // kính viễn vọng: ba đốt ống to dần, khoen vàng, tròng kính trắng
  119: {
    ten: "Thiên lý kính",
    id: "ws_kinh_vien_vong",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      const u = t / dai;
      if (t < 0 || u > 1) return null;
      const d = u < 0.34 ? 0 : u < 0.66 ? 1 : 2;
      const w = [1.2, 1.7, 2.6][d];
      const khoen = [0.34, 0.66].some((m) => u >= m && t - m * dai < 1.3) || u < 0.07;
      if (Math.abs(s) > w + (khoen ? 0.5 : 0)) return null;
      if (khoen) return [GOLD, s < 0 ? 0 : 1];
      if (u > 0.92) return [WHITE, s < 0 ? 0 : 1];
      return [d === 1 ? SUB : MAIN, s < -w * 0.3 ? 0 : s < w * 0.4 ? 1 : 3];
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_28_MAU = {
  116: [0xd86038, 0xf0c050],
  117: [0x4868c8, 0xf0f0f8],
  118: [0xa85830, 0x58a848],
  119: [0x8c5030, 0x3c5c90],
};
export const MA_KIEM_LO_28 = Object.keys(KIEM_LO_28);
