// Lô ngoại hình hai mươi bảy (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 125-128, mặt 123-126, phụ kiện 107-110, ngoại hình vũ khí 112-115. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và bút vẽ với `lo-26.mjs`; món nào người dùng tick thì mới nối vào gói.
import { benBay, canhDau, dangNam } from "./ben-mon.mjs";
import { RAMP } from "./layers.mjs";
import { dong } from "./lo-13.mjs";
import { kieu } from "./lo-14.mjs";

const { LIP, MAIN, SUB, GOLD, WHITE, GRIP } = RAMP;

const LY_KEM = [
  "........ss.......",
  ".......ssss......",
  "......wwssww.....",
  ".....wwwwwwww....",
  ".....wvvwwvvw....",
  "....wwwwwwwwww...",
  "...ggggggggggg...",
  "...gGgGgGgGgGg...",
  "....GgGgGgGgG....",
  ".....ggggggg.....",
  "....hhhhhhhhh....",
];
const HAI_DANG = [
  ".......sss....gg.",
  "......sssss.gggg.",
  "......kwwwkggggg.",
  "......kwwwk.gggg.",
  "......sssss...gg.",
  "......wwwww......",
  ".....sssssss.....",
  ".....wwwwwww.....",
  ".....sssssss.....",
  "....hhhhhhhhh....",
];
const DONG_HO = [
  "...ggg..k..ggg...",
  "...gGsssssssGg...",
  "....sswwkwwss....",
  "....swwwkwwws....",
  "....swwwkkkws....",
  "....swwwwwwws....",
  "....sswwwwwss....",
  ".....sssssss.....",
  "....kk.....kk....",
  "....hhhhhhhhh....",
];
// nhìn từ sau: lưng đồng hồ kín, một núm vặn
const DONG_HO_SAU = DONG_HO.map((h, j) =>
  j < 2 || j > 6 ? h : j === 4 ? "....ssssgssss...." : "....sssssssss....",
);
const TRUNG_NO = [
  "......ggggg......",
  ".....ggggggg.....",
  ".....gkgggkg.....",
  ".....gggkggg.....",
  "....wggkkkggw....",
  "....wwgwgwgww....",
  "....wwwwwwwww....",
  "....wwwwwwwww....",
  ".....wwwwwww.....",
  "....hhhhhhhhh....",
];
const TRUNG_NO_SAU = TRUNG_NO.map((h, j) => (j < 5 ? h.replaceAll("k", "g") : h));
export const TOC_LO_27 = {
  // ly kem hai tầng trong vỏ bánh quế, quả anh đào trên đỉnh
  125: { ten: "tuyết cao kế", bop_xa: 0.86, cho: "nu", dai: 2.3, rong: 1.0, mai: "thua", mai_ben: 1.4, ...kieu(LY_KEM, -0.72) }, // prettier-ignore
  // hải đăng rọi hai luồng sáng
  126: { ten: "hải đăng kế", bop_xa: 0.86, giu_ben: true, cho: "nam", dai: 1.5, rong: 1.0, mai: "vuot", mai_ben: 1.0, ...kieu(HAI_DANG, -0.8) }, // prettier-ignore
  // đồng hồ báo thức hai chuông
  127: { ten: "báo thời kế", bop_xa: 0.86, cho: "nam", dai: 1.3, rong: 1.0, mai: "lech", mai_ben: 1.0, ...kieu(DONG_HO, -0.8, DONG_HO_SAU) }, // prettier-ignore
  // gà con vừa nở, còn ngồi trong vỏ trứng
  128: { ten: "xuất xác kế", bop_xa: 0.86, cho: "nu", dai: 2.0, rong: 1.0, mai: "ngoi", mai_ben: 1.5, ...kieu(TRUNG_NO, -0.8, TRUNG_NO_SAU) }, // prettier-ignore
};
export const MA_TOC_LO_27 = Object.keys(TOC_LO_27).map(Number);

/** Khuôn mặt 123-126: cùng trường với `MAT_LO_3`. */
export const MAT_LO_27 = {
  123: {
    ten: "miêu khẩu trang",
    cho: "nu",
    may: [null, [-3, 2], [-3, 2]],
    duoi: -1,
    mo: 1,
    moi: [],
    // khẩu trang trắng che nửa mặt dưới, mũi hồng, miệng mèo xám nhạt (nền đỏ nhìn như miệng dính máu, miệng sẫm trên nền trắng nhìn như răng)
    them(c) {
      const a = Math.min(...c.giua);
      for (let v = c.my - 1; v <= c.my + 3; v++)
        for (let x = a - 9; x <= a + 9; x++)
          if (Math.abs(x + 0.5 - c.ox) <= c.nua(v) - 0.5) c.cham(x, v, WHITE, v > c.my + 2 ? 1 : 0);
      const b = c.ngang ? a : a + 1;
      for (const x of [a, b]) c.cham(x, c.my - 1, LIP, 0);
      for (const x of c.ngang ? [a - 2, a] : [a - 2, a, b, b + 2]) c.cham(x, c.my, WHITE, 2);
      for (const x of c.ngang ? [a - 1] : [a - 1, b + 1]) c.cham(x, c.my + 1, WHITE, 2);
    },
  },
  124: {
    ten: "đoàn hồng trang",
    cho: "chung",
    may: [null, [-3, 2], [-3, 2]],
    duoi: -1,
    mo: 1,
    moi: [[0, 0, 1]],
    // hai má hồng tròn to như búp bê
    them(c) {
      const MA = c.day > 1 ? ["rrr", "rrr", ".r."] : ["rrr", ".r."];
      for (const [x, s] of c.trong)
        MA.forEach(
          (h, j) =>
          [...h].forEach((q, i) => q === "r" && c.cham(x + s * i, c.day + 1 + j, LIP, j ? 1 : 0)), // prettier-ignore
        );
    },
  },
  125: {
    ten: "thuỵ nhãn tráo",
    cho: "chung",
    may: [null, null, null],
    duoi: null,
    mo: 1,
    moi: [[0, 0, 1]],
    // bịt mắt ngủ hồng che kín hai mắt, vẽ hai mí nhắm trắng
    them(c) {
      const a = Math.min(...c.giua);
      for (let v = -1; v <= c.day + 1; v++)
        for (let x = a - 9; x <= a + 10; x++)
          if (Math.abs(x + 0.5 - c.ox) <= c.nua(v))
            c.cham(x, v, LIP, v < 0 ? 0 : v > c.day ? 2 : 1);
      for (const [x, s] of c.trong)
        for (const [i, v] of [
          [-1, 0],
          [0, 1],
          [1, 1],
          [2, 0],
        ])
          c.cham(x + s * i, v, WHITE, 0);
    },
  },
  126: {
    ten: "phòng độc diện",
    cho: "chung",
    may: [null, [-3, 3], [-3, 3]],
    duoi: null,
    mo: 1,
    moi: [],
    // mặt nạ phòng độc sẫm, hai hộp lọc tròn viền vàng hai bên; cỡ nhỏ hộp xám chấm vàng (viền vàng dính mảng nâu thành râu)
    them(c) {
      const a = Math.min(...c.giua);
      for (let v = c.my - 2; v <= c.my + 2; v++)
        for (let x = a - 3; x <= a + 4; x++)
          if (Math.abs(x - a - 0.5) < 2.6 + (v - c.my) * 0.5) c.cham(x, v, GRIP, v < c.my ? 1 : 3);
      const LOC = c.day > 1 ? [".gg.", "gwwg", "gwwg", ".gg."] : ["www", "wgw", "www"];
      const w = LOC.length;
      const B = { g: [GOLD, 1], w: [WHITE, 2] };
      const cot = c.ngang || c.cheo ? [a - w] : [a - w, a + 2];
      for (const x0 of cot)
        LOC.forEach((h, j) =>
          [...h].forEach((q, i) => B[q] && c.cham(x0 + i, c.my - 1 + j, ...B[q])),
        );
    },
  },
};
export const MA_MAT_LO_27 = Object.keys(MAT_LO_27).map(Number);

/** Chỗ đứng của con vật bên chân (như cua con PK-103). */
const benChan = ({ S, J, k, hong, ngang, sau }, w) => {
  const nam = dangNam(J, hong, k);
  const x = ngang || nam ? hong.x - 14 * k - w / 2 : hong.x + (sau ? 1 : -1) * 15 * k - w / 2;
  return Math.max(2, Math.min(S.W - w - 3, x));
};
/** Phụ kiện 107-110: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_27 = {
  // gấu bông ngồi bên chân, vẫy tay
  107: {
    ten: "Bố hùng tuỳ thân",
    id: "acc_gau_bong",
    ve(c) {
      const { S, sau, phat, cham } = c;
      const B = { m: [MAIN, 0], n: [MAIN, 2], s: [SUB, 0], w: [WHITE, 0], k: [GRIP, 3] };
      const h = [
        "..kk...kk..",
        ".kmmkkkmmk.",
        ".kmmmmmmmk.",
        "..kmkmkmk..",
        "..kmwkwmk..",
        phat > 0 ? "kk.kwwwk.kk" : "...kwwwk...",
        phat > 0 ? "kmkmsssmkmk" : ".kkmsssmkk.",
        phat > 0 ? ".kmmsssmmk." : "kmmmsssmmmk",
        "..kmsssmk..",
        ".kmmkkkmmk.",
        ".kwwk.kwwk.",
      ].map((r, j) => (!sau ? r : j === 3 || j === 4 ? "..kmmmmmk.." : j === 5 ? r.replace("www", "mmm") : r.replace("sss", "mmm").replaceAll("w", "n"))); // prettier-ignore
      dong(cham, S, h, B, benChan(c, 11), S.ground - h.length, 300);
      return 0;
    },
  },
  // quả cầu tuyết: cây thông trong bầu kính, tuyết rơi theo nhịp
  108: {
    ten: "Tuyết cảnh cầu",
    id: "acc_cau_tuyet",
    ve({ S, J, k, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 1], s: [SUB, 0], S: [SUB, 2], w: [WHITE, 0], g: [GOLD, 0], G: [GOLD, 2], k: [GRIP, 3] }; // prettier-ignore
      const p = phat > 0;
      const h = [
        "..kkkkk..",
        p ? ".kmwmmmk." : ".kwmmwmk.",
        p ? "kmmmsmwmk" : "kmmmsmmmk",
        p ? "kwmsssmmk" : "kmwsssmwk",
        "kmsssSSmk",
        "kwwwkwwwk",
        ".kwwwwwk.",
        ".ggggggg.",
        "gGGGGGGGg",
      ];
      dong(
        cham,
        S,
        h,
        B,
        canhDau(S, J, k, benBay(J, 1), 9),
        Math.max(2, J.headAnchor.y - 7 * k),
        300,
      );
      return 0;
    },
  },
  // chuông gió: chén thuỷ tinh, ba ống vàng, mảnh giấy đung đưa
  109: {
    ten: "Phong linh tuỳ thân",
    id: "acc_chuong_gio",
    ve({ S, J, k, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 2], s: [SUB, 0], w: [WHITE, 0], g: [GOLD, 0], G: [GOLD, 2], k: [GRIP, 3] }; // prettier-ignore
      const p = phat > 0;
      const h = [
        "....k....",
        "...kkk...",
        "..kmmmk..",
        ".kmwmmnk.",
        "kmwmmmmnk",
        "kkkkkkkkk",
        ".g..g..g.",
        ".g..g..g.",
        ".G..G..G.",
        "....k....",
        p ? "...sss..." : "....sss..",
        p ? "..sss...." : "....sss..",
        p ? "..sss...." : ".....sss.",
      ];
      dong(
        cham,
        S,
        h,
        B,
        canhDau(S, J, k, benBay(J, 1), 9),
        Math.max(2, J.headAnchor.y - 9 * k),
        300,
      );
      return 0;
    },
  },
  // khủng long con lẽo đẽo bên chân
  110: {
    ten: "Tiểu cổ long",
    id: "acc_khung_long",
    ve(c) {
      const { S, phat, cham } = c;
      const B = { m: [MAIN, 0], n: [MAIN, 2], s: [SUB, 0], w: [WHITE, 0], k: [GRIP, 3] };
      const h = [
        ".....kkkkk...",
        "...skmmmmmk..",
        "....kmmkmmmk.",
        "...skmmmmmmk.",
        "....kmmwwwk..",
        "k.skmmmkkk...",
        "kkkmmmmmk....",
        "kmmmmwwmkk...",
        ".knmmwwwmk...",
        "..knmwwmk....",
        phat > 0 ? "..kmkkkmk...." : "...kmkkmk....",
        phat > 0 ? "..kkk..kkk..." : "...kkkkkk....",
      ];
      dong(cham, S, h, B, benChan(c, 13), S.ground - h.length, 300);
      return 0;
    },
  },
};
export const PHU_KIEN_27_MAU = {
  107: [0xc08850, 0xe85068],
  108: [0x90c8f0, 0x40a060],
  109: [0x80d0e0, 0xf07090],
  110: [0x68b850, 0xf0a030],
};
export const MA_PHU_KIEN_27 = Object.keys(PHU_KIEN_27);

/** Ngoại hình vũ khí 112-115: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_27 = {
  // thước kẻ: bản phẳng, vạch chia một bên
  112: {
    ten: "Lượng thiên xích",
    id: "ws_thuoc_ke",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai || Math.abs(s) > 2.6) return null;
      // vạch đỏ, vạch dài xen vạch ngắn; vạch đen ăn vào viền thì nhìn ra cái lược
      const n = Math.floor(t) % 4;
      if (s > 0 && s < 2 && (n === 1 ? s > 0 : n === 3 && s > 1)) return [SUB, 1];
      return [MAIN, s < -1 ? 1 : 0];
    },
  },
  // cây kéo: hai vòng tay cầm, chốt vàng, hai lưỡi hé
  113: {
    ten: "Song nhận tiễn",
    id: "ws_cay_keo",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      const u = t / dai;
      if (t < 0 || u > 1) return null;
      const b = Math.abs(s);
      const r = Math.hypot(t - 2.6, b - 2.4);
      if (r < 2.5) return r > 1 ? [SUB, s < 0 ? 0 : 1] : null;
      if (u < 0.4) return b < 1.4 ? [SUB, 1] : null;
      if (u < 0.52) return b < 1.6 ? [GOLD, s < 0 ? 0 : 1] : null;
      // hai lưỡi tách dần, mỗi lưỡi thuôn về mũi
      const giua = 1.2 + (u - 0.52) * 5;
      return Math.abs(b - giua) < 2.1 - (u - 0.52) * 1.8 ? [WHITE, s < 0 ? 0 : 2] : null;
    },
  },
  // kèn đồng: ống thon, ba phím bấm, loa loe rộng
  114: {
    ten: "Hiệu giác đồng",
    id: "ws_ken_dong",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      const u = t / dai;
      if (t < 0 || u > 1) return null;
      const w = 1.2 + Math.max(0, (u - 0.6) / 0.4) ** 1.6 * 3.2;
      if (u > 0.93) return Math.abs(s) < w + 0.4 ? (Math.abs(s) < w - 1 ? [GRIP, 3] : [MAIN, 0]) : null; // prettier-ignore
      if (Math.abs(s) <= w) return [MAIN, s < -w * 0.3 ? 0 : s < w * 0.4 ? 1 : 2];
      // ba phím nhô lên một bên
      if (u > 0.18 && u < 0.6 && s < 0 && s > -3.4 && Math.floor(t) % 2 === 0) return s < -2.2 ? [WHITE, 0] : [SUB, 0]; // prettier-ignore
      return null;
    },
  },
  // cái muỗng: cán thon, lòng muỗng bầu dục lõm
  115: {
    ten: "Ngân chuỷ",
    id: "ws_cai_muong",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const a = Math.min(4.4, dai * 0.36);
      const e = Math.hypot((t - (dai - a)) / a, s / 3);
      if (e <= 1) return [MAIN, e < 0.5 ? (s < 0 ? 2 : 1) : 0];
      return t < dai - a && Math.abs(s) < 1.2 ? [MAIN, s < 0 ? 0 : 2] : null;
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_27_MAU = {
  112: [0xf0c850, 0xc04848],
  113: [0xc8d0dc, 0xe04050],
  114: [0xe8b040, 0xd04848],
  115: [0xc8d4e4, 0x5080c8],
};
export const MA_KIEM_LO_27 = Object.keys(KIEM_LO_27);
