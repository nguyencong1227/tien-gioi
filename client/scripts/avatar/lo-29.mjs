// Lô ngoại hình hai mươi chín (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 133-136, mặt 131-134, phụ kiện 115-118, ngoại hình vũ khí 120-123. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và bút vẽ với `lo-28.mjs`; món nào người dùng tick thì mới nối vào gói.
import { RAMP } from "./layers.mjs";
import { canhDau, dong } from "./lo-13.mjs";
import { kieu } from "./lo-14.mjs";

const { MAIN, SUB, GOLD, WHITE, GRIP, STEEL } = RAMP;

const TULIP = [
  "....s...s...s....",
  "....ss.sss.ss....",
  "....ssssssSSS....",
  "....swsssSsSS....",
  "....swsssSsSS....",
  "....sswssSSSS....",
  ".....sssSSSS.....",
  ".......SSS.......",
  "....g...gG..g....",
  "....gg..gG.gG....",
  ".....gg.gGgG.....",
  "......ggggG......",
  "....hhhhhhhhh....",
];
const GAU_TRUC = [
  "...kk.......kk...",
  "..kkkk.....kkkk..",
  "..kkkwwwwwwwkkk..",
  "...wwwwwwwwwww...",
  "...wwkkwwwkkww...",
  "...wkkwkwkwkkw...",
  "...wkkkwwwkkkw...",
  "...wwwwwkwwwww...",
  "....wwwwwwwww....",
  "....ssssgssss....",
  "....hhhhhhhhh....",
];
const GAU_TRUC_SAU = [
  "...kk.......kk...",
  "..kkkk.....kkkk..",
  "..kkkwwwwwwwkkk..",
  "...wwwwwwwwwww...",
  "...wwwwwwwwwww...",
  "...wwwwwwwwwvw...",
  "...vwwwwwwwvvw...",
  "...vvwwwwwvvvv...",
  "....vvvvvvvvv....",
  "....ssssgssss....",
  "....hhhhhhhhh....",
];
const BONG_DEN = [
  ".....ggggggg.....",
  "....gwwggggGg....",
  "...gwwgggggGGg...",
  "...gwggkgkggGg...",
  "...ggggkkkggGg...",
  "....ggggkggGg....",
  ".....ggGkGGg.....",
  "......ggkGg......",
  "......vvvvv......",
  "......kkkkk......",
  "......vvvvv......",
  "....hhhhhhhhh....",
];
const THAP = [
  "........g........",
  ".......ggg.......",
  "......sssss......",
  "....SSsssssSS....",
  "......wwkww......",
  "...s.sssssss.s...",
  "...SSsssssssSS...",
  ".....wwkkkww.....",
  ".s.sssssssssss.s.",
  ".SSsssssssssssSS.",
  "....wwwkkkwww....",
  "....hhhhhhhhh....",
];
export const TOC_LO_29 = {
  // bông uất kim hương khép, hai lá vàng ôm cuống
  133: { ten: "uất kim hương kế", bop_xa: 0.86, cho: "nu", dai: 2.2, rong: 1.0, mai: "ngoi", mai_ben: 1.4, ...kieu(TULIP, -0.74) }, // prettier-ignore
  // đầu gấu trúc thắt nơ cổ
  134: { ten: "hùng miêu kế", bop_xa: 0.86, cho: "nu", dai: 1.9, rong: 1.0, mai: "thua", mai_ben: 1.5, ...kieu(GAU_TRUC, -0.76, GAU_TRUC_SAU) }, // prettier-ignore
  // bóng đèn tròn sáng, dây tóc sẫm, đui xám
  135: { ten: "linh quang đăng kế", bop_xa: 0.86, cho: "nam", dai: 1.7, rong: 1.0, mai: "vuot", mai_ben: 1.0, ...kieu(BONG_DEN, -0.72) }, // prettier-ignore
  // bảo tháp ba tầng mái cong, chỏm vàng
  136: { ten: "bảo tháp kế", lien_khoi: true, bop_xa: 0.86, cho: "nam", dai: 1.4, rong: 1.0, mai: "lech", mai_ben: 1.0, ...kieu(THAP, -0.74) }, // prettier-ignore
};
export const MA_TOC_LO_29 = Object.keys(TOC_LO_29).map(Number);

/** Phủ cả mặt từ hàng `v0` tới `v1`, chừa hai mắt. */
const phu = (c, v0, v1, ve) => {
  const a = Math.min(...c.giua);
  const mat = (x, v) => v >= 0 && v <= c.day && c.trong.some(([t, s]) => (x - t) * s >= 0 && (x - t) * s <= 1); // prettier-ignore
  for (let v = v0; v <= v1; v++)
    for (let x = a - 9; x <= a + 10; x++)
      if (Math.abs(x + 0.5 - c.ox) <= c.nua(v) && !mat(x, v)) ve(x, v);
};
/** Khuôn mặt 131-134: cùng trường với `MAT_LO_3`. */
export const MAT_LO_29 = {
  131: {
    ten: "cơ quan diện",
    cho: "chung",
    may: [null, null, null],
    duoi: -1,
    mo: 1,
    moi: [],
    // mặt nạ thép: dải mắt đen kín ngang mặt có hai đèn vàng, lưới thở ở miệng
    them(c) {
      const a = Math.min(...c.giua);
      for (let v = -4; v <= c.my + 4; v++)
        for (let x = a - 9; x <= a + 10; x++) {
          if (Math.abs(x + 0.5 - c.ox) > c.nua(v)) continue;
          if (v >= -1 && v <= c.day) c.cham(x, v, GRIP, 3);
          else c.cham(x, v, STEEL, v === -2 || v === -4 ? 0 : x > c.ox + 1 ? 2 : 1);
        }
      for (const [x, s] of c.trong)
        for (let i = 0; i <= 1; i++) for (let v = 0; v < c.day; v++) c.cham(x + s * i, v, GOLD, 0);
      const n = c.ngang ? 0 : 2;
      for (let x = a - 2; x <= a + 1 + n; x += 2) c.cham(x, c.my, GRIP, 3);
    },
  },
  132: {
    ten: "tuyết nhân diện",
    cho: "chung",
    may: [null, null, null],
    duoi: -1,
    mo: 1,
    moi: [],
    // mặt nạ người tuyết: nền trắng, mũi cà rốt chĩa ngang, miệng chấm than
    them(c) {
      const a = Math.min(...c.giua);
      const b = c.ngang ? a : a + 1;
      phu(c, -4, c.my + 4, (x, v) => c.cham(x, v, WHITE, x > c.ox + 3 || v > c.my + 1 ? 1 : 0));
      const dai = c.ngang ? 1 : 3;
      for (let i = 0; i <= dai; i++) c.cham(a + i, c.day + 1, GOLD, i > 1 ? 2 : 1);
      const n = c.ngang ? 0 : 2;
      for (let x = a - 2; x <= b + n; x += c.ngang ? 2 : 1)
        if ((x - a + 8) % 2 === 0 || x === b + n) c.cham(x, c.my + (x === a - 2 || x === b + n ? 0 : 1), GRIP, 3); // prettier-ignore
    },
  },
  133: {
    ten: "kỳ bàn diện",
    cho: "chung",
    may: [null, null, null],
    duoi: -1,
    mo: 1,
    moi: [],
    // mặt nạ bàn cờ: ô đen trắng hai điểm xen nhau
    them(c) {
      const a = Math.min(...c.giua);
      const o = (n) => Math.floor((n + 40) / 2);
      phu(c, -4, c.my + 4, (x, v) => ((o(x - a) + o(v)) % 2 ? c.cham(x, v, GRIP, 3) : c.cham(x, v, WHITE, 0))); // prettier-ignore
    },
  },
  134: {
    ten: "ô nha diện",
    cho: "chung",
    may: [null, null, null],
    duoi: -1,
    mo: 1,
    moi: [],
    // mặt nạ quạ: lông đen trùm kín mặt, mỏ vàng nhọn chúc xuống che miệng
    them(c) {
      const a = Math.min(...c.giua);
      const b = c.ngang ? a : a + 1;
      // vài sợi lông xám xanh ở trán, má để tách khỏi màu tóc
      phu(c, -4, c.my + 4, (x, v) => c.cham(x, v, STEEL, (x - a + v * 2 + 40) % 5 === 0 ? 2 : 3));
      const y = c.day + 1;
      const cao = c.my - y + 2;
      for (let j = 0; j <= cao; j++) {
        const w = j < cao / 2 ? 1 : 0;
        for (let x = a - w; x <= b + w; x++) c.cham(x, y + j, GOLD, x > a ? 2 : 0);
      }
    },
  },
};
export const MA_MAT_LO_29 = Object.keys(MAT_LO_29).map(Number);

/** Chỗ đứng của món bên chân (như gấu bông PK-107). */
const benChan = ({ S, J, k, hong, ngang, sau }, w) => {
  const nam = Math.abs(J.headAnchor.x - hong.x) > 8 * k;
  const x = ngang || nam ? hong.x - 14 * k - w / 2 : hong.x + (sau ? 1 : -1) * 15 * k - w / 2;
  return Math.max(2, Math.min(S.W - w - 3, x));
};
/** Bên bay cạnh đầu: chéo sau thì sang trái, vì tay phải giơ lên khi bổ. */
const benDau = (J) => ((J.cheo ?? J.dir) === "up_right" ? -1 : 1);
/** Phụ kiện 115-118: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_29 = {
  // cừu con lông xoăn đứng bên chân, cúi gặm cỏ
  115: {
    ten: "Tiểu miên dương",
    id: "acc_cuu_con",
    ve(c) {
      const { S, phat, cham } = c;
      const B = { m: [MAIN, 0], n: [MAIN, 2], s: [SUB, 0], S: [SUB, 2], w: [WHITE, 0], k: [GRIP, 3] }; // prettier-ignore
      const p = phat > 0;
      const h = p
        ? [
            "..kk.kk.kk...",
            ".kmmkmmkmmk..",
            "kmmmmmmmmmmk.",
            "kmnmmnmmnkkk.",
            "kmmmmmmmksssk",
            "knmmnmmnkskss",
            ".knnnnnnkssss",
            "..kSkkkSkkssk",
            "..kSk.kSk.kk.",
          ]
        : [
            "..kk.kk.kkk..",
            ".kmmkmmkkssk.",
            "kmmmmmmkssssk",
            "kmnmmnmkskssk",
            "kmmmmmmmksssk",
            "knmmnmmnmkkk.",
            ".knnnnnnnk...",
            "..kSkkkSk....",
            "..kSk.kSk....",
          ];
      dong(cham, S, h, B, benChan(c, 13), S.ground - h.length + 1, 300);
      return 0;
    },
  },
  // cơ quan nhân tí hon: đầu hộp mắt sáng, ăng ten nháy
  116: {
    ten: "Tiểu cơ quan nhân",
    id: "acc_co_quan_nhan",
    ve(c) {
      const { S, phat, cham } = c;
      const B = { m: [MAIN, 0], n: [MAIN, 2], s: [SUB, 0], g: [GOLD, 0], k: [GRIP, 3] };
      const p = phat > 0;
      const h = [
        p ? ".....g....." : ".....s.....",
        ".....k.....",
        "..kkkkkkk..",
        "..kmmmmmk..",
        "..kkskskk..",
        "..kmmmmnk..",
        "..kkkkkkk..",
        p ? "k.kmmmnk.k." : "..kmmmnk...",
        p ? "kkkmgmnkkk." : "kkkmgmnkkk.",
        p ? "..kmmmnk..." : "k.kmmmnk.k.",
        "..kkkkkk...",
        "..kn..nk...",
        "..kkk.kkk..",
      ];
      dong(cham, S, h, B, benChan(c, 11), S.ground - h.length + 1, 300);
      return 0;
    },
  },
  // cá voi con bay cạnh đầu, phun nước
  117: {
    ten: "Phi thiên kình",
    id: "acc_ca_voi",
    ve({ S, J, k, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 2], s: [SUB, 0], w: [WHITE, 0], k: [GRIP, 3] };
      const p = phat > 0;
      const h = [
        p ? "......s.s.." : "...........",
        p ? ".......s..." : ".......s...",
        p ? "k.k..kkkk.." : "....kkkkk..",
        "mkm.kmmmmk.".replace(/^mkm/, p ? "mkm" : "k.k"),
        p ? "kmkkmmmmmmk" : "mkmkmmmmmmk",
        ".kmmmmmmkmk",
        "..kmmnmmmmk",
        "...kwwwwwk.",
        "....kkkkk..",
      ];
      const X = canhDau(S, J, k, benDau(J), 11);
      const xa = X + 5 > J.headAnchor.x;
      dong(cham, S, xa ? h : h.map((r) => [...r].reverse().join("")), B, X, Math.max(2, J.headAnchor.y - 6 * k), 300); // prettier-ignore
      return 0;
    },
  },
  // hộp bất ngờ: chú hề lò xo bật lên thụt xuống
  118: {
    ten: "Kinh hỉ hạp",
    id: "acc_hop_bat_ngo",
    ve(c) {
      const { S, phat, cham } = c;
      const B = { m: [MAIN, 0], n: [MAIN, 2], s: [SUB, 0], S: [SUB, 2], w: [WHITE, 0], g: [GOLD, 0], k: [GRIP, 3] }; // prettier-ignore
      const dau = ["....s.s....", "...sssss...", "..kwwwwwk..", "..wkwwwkw..", "..kwwswwk..", "...kkkkk..."]; // prettier-ignore
      const xo = ["....ggg....", "...g...g...", "....ggg...."];
      const hop = ["kkkkkkkkkkk", "kmmmmmmmmnk", "kmmmgmgmmnk", "kmmmgggmmnk", "kmmmmgmmmnk", "kkkkkkkkkkk"]; // prettier-ignore
      const h = phat > 0 ? [...dau, ...xo, ...hop] : [...dau, ...hop];
      dong(cham, S, h, B, benChan(c, 11), S.ground - h.length + 1, 300);
      return 0;
    },
  },
};
export const PHU_KIEN_29_MAU = {
  115: [0xf8f4ec, 0x6c5450],
  116: [0xa8b8c8, 0x50d8e8],
  117: [0x4c88d0, 0xa8e0f8],
  118: [0x7848b0, 0xe04858],
};
export const MA_PHU_KIEN_29 = Object.keys(PHU_KIEN_29);

/** Ngoại hình vũ khí 120-123: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_29 = {
  // chày cán bột: trụ gỗ to đều, hai đầu tay cầm nhỏ
  120: {
    ten: "Can diện trượng",
    id: "ws_chay_can_bot",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      const u = t / dai;
      if (t < 0 || u > 1) return null;
      if (u < 0.2 || u > 0.82) return Math.abs(s) < 1.3 ? [SUB, s < 0 ? 0 : 2] : null;
      if (Math.abs(s) > 3.3) return null;
      return [MAIN, s < -1.6 ? 0 : s < 1 ? 1 : 2];
    },
  },
  // nhiệt kế: ống trắng, cột đỏ, bầu đỏ tròn ở đầu, vạch chia
  121: {
    ten: "Hàn thử châm",
    id: "ws_nhiet_ke",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const r = Math.hypot(t - (dai - 3.4), s);
      // cột đỏ chạy liền vào bầu
      if (Math.abs(s) < 1.1 && t > dai * 0.14 && t < dai - 5) return [MAIN, 1];
      if (r < 3.4) return r < 2.6 ? [MAIN, s < -0.6 ? 0 : 1] : [WHITE, 1];
      if (Math.abs(s) > 2.3) return null;
      return s > 1.1 && Math.floor(t) % 3 === 1 ? [GRIP, 3] : [WHITE, s < 0 ? 0 : 1];
    },
  },
  // cây lau nhà: cán dài, đầu kẹp, chùm sợi trắng xoè
  122: {
    ten: "Tha bả trượng",
    id: "ws_cay_lau_nha",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      const u = t / dai;
      if (t < 0 || u > 1) return null;
      if (u < 0.42) return Math.abs(s) < 1.2 ? [MAIN, s < 0 ? 0 : 2] : null;
      if (u < 0.5) return Math.abs(s) < 2.6 ? [SUB, s < 0 ? 0 : 1] : null;
      const w = 2.8 + (u - 0.5) * 5;
      if (Math.abs(s) > w) return null;
      // sợi bông: khe tối giữa các sợi, đầu sợi so le
      const n = Math.floor(((s + w) / (2 * w)) * 5);
      if (u > 0.93 && n % 2) return null;
      return [WHITE, n % 2 ? 2 : 0];
    },
  },
  // chiếc thang: hai thanh dọc, bậc ngang đều
  123: {
    ten: "Đăng vân thê",
    id: "ws_cai_thang",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const a = Math.abs(s);
      if (a > 3.7) return null;
      if (a > 2.1) return [MAIN, s < 0 ? 0 : 2];
      return (t + 1) % 4.4 < 1.5 ? [SUB, 0] : null;
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_29_MAU = {
  120: [0xe0a868, 0xc84040],
  121: [0xe03c40, 0x5890d0],
  122: [0xa87040, 0x3c8cc8],
  123: [0xc08848, 0xf0c878],
};
export const MA_KIEM_LO_29 = Object.keys(KIEM_LO_29);
