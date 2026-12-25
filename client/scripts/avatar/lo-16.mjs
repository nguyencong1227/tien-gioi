// Lô ngoại hình mười sáu (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 81-84, mặt 79-82, phụ kiện 63-66, ngoại hình vũ khí 68-71. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và bút vẽ với `lo-15.mjs`; món nào người dùng tick thì mới nối vào gói.
import { lerp, RAMP } from "./layers.mjs";
import { canhDau, chamMat, dong } from "./lo-13.mjs";
import { kieu } from "./lo-14.mjs";

const { LIP, MAIN, SUB, GOLD, WHITE, GRIP, SKIN } = RAMP;

const KIEM = [
  ".......ggg.......",
  ".......gGg.......",
  ".......sSs.......",
  ".......sSs.......",
  "....ggggggggG....",
  "....gGGGGGGGG....",
  ".......wwv.......",
  ".......wwv.......",
  ".....hhwwvhh.....",
  "....hhhwwvhhh....",
  "...hhhhhhhhhhh...",
  "..hhhhhhhhhhhhh..",
];
const NAM = [
  "......sssss......",
  ".....sssssss.....",
  "....sswwssssS....",
  "....sswwsswSS....",
  ".....SSSSSSS.....",
  ".sss...wwv...sss.",
  "sswss..wwv..ssssS",
  "sssSS..wwv..sswSS",
  "..wv.hhwwvhh.wv..",
  "..wvhhhhhhhhhwv..",
  "..hhhhhhhhhhhhh..",
];
const SAO = [
  "........g........",
  ".......ggg.......",
  ".......ggG.......",
  "..gggggwggggggG..",
  "...gggwwggggGG...",
  "....ggwggggGG....",
  "....ggggggggG....",
  "...ggggGGGgggG...",
  "...ggGG...GGgG...",
  "...hhhhhhhhhhh...",
  "..hhhhhhhhhhhhh..",
];
const MEO = [
  ".ww...ww.........",
  ".wsw.wsw..wwww...",
  ".wwwwwwwwwwwwww..",
  ".wkkwkkwvwwwwwww.",
  ".wwwswwwvwwwwwwv.",
  "..wwwwwvwwwwwwvv.",
  "...vvvvvvvvvvvww.",
  "...hhhhhhhhhhhww.",
  "..hhhhhhhhhhhhww.",
];
const MEO_LUNG = [
  ".ww...ww.........",
  ".www.www..wwww...",
  ".wwwwwwwwwwwwww..",
  ".wwwwwwwvwwwwwww.",
  ".wwwwwwwvwwwwwwv.",
  "..wwwwwvwwwwwwvv.",
  "...vvvvvvvvvvvww.",
  "...hhhhhhhhhhhww.",
  "..hhhhhhhhhhhhww.",
];
export const TOC_LO_16 = {
  // thanh kiếm cắm thẳng xuống búi tóc
  81: { ten: "xuyên kiếm kế", cho: "nam", dai: 1.8, rong: 0.95, mai: "vuot", mai_ben: 1.0, ...kieu(KIEM, -0.66) }, // prettier-ignore
  // ba cây nấm mũ đốm
  82: { ten: "linh cô kế", cho: "nam", dai: 1.4, rong: 1.0, mai: "lech", mai_ben: 1.1, ...kieu(NAM, -0.62) }, // prettier-ignore
  // ngôi sao vàng năm cánh
  83: { ten: "tinh quang kế", bop_xa: 0.86, cho: "nu", dai: 2.6, rong: 1.0, mai: "ngoi", mai_ben: 1.6, ...kieu(SAO, -0.62) }, // prettier-ignore
  // mèo trắng nằm ngủ
  84: { ten: "miêu miên kế", cho: "nu", dai: 1.5, rong: 1.0, mai: "thua", mai_ben: 1.3, ...kieu(MEO, -0.6, MEO_LUNG) }, // prettier-ignore
};
export const MA_TOC_LO_16 = Object.keys(TOC_LO_16).map(Number);

/** Khuôn mặt 79-82: cùng trường với `MAT_LO_3`. */
export const MAT_LO_16 = {
  79: {
    ten: "choáng váng",
    cho: "chung",
    may: [null, null, null],
    duoi: null,
    mo: 1,
    moi: [],
    // hai mắt thành dấu X ba điểm trên nền da, miệng lượn sóng
    them(c) {
      for (const [x, s] of c.trong)
        for (let v = -1; v <= c.day + 1; v++)
          for (let i = 0; i < 3; i++) {
            const net = v < 2 && (v === 0 ? i === 1 : i !== 1);
            c.cham(x + s * i, v, ...(net ? [GRIP, 3] : [SKIN, 1]));
          }
      const a = Math.min(...c.giua) - (c.ngang ? 2 : 1);
      for (let i = 0; i < (c.ngang ? 3 : 4); i++) c.cham(a + i, c.my + (i % 2), LIP, 3);
    },
  },
  80: {
    ten: "hàm nhận",
    cho: "nam",
    may: [[-2, 3], [-3, 3], [-3, 3]], // prettier-ignore
    duoi: null,
    mo: 1,
    moi: [],
    // dao găm ngậm ngang miệng: chuôi vàng một bên, lưỡi trắng sang bên kia
    them(c) {
      const [a, b] = [Math.min(...c.giua), Math.max(...c.giua)];
      const chan = a - (c.ngang ? 3 : 1);
      const [dau, cuoi] = [chan - 3, b + (c.ngang ? 1 : 4)];
      for (let x = dau; x <= cuoi; x++)
        if (x === chan) for (const j of [-1, 0, 1, 2]) c.cham(x, c.my + j, GOLD, j > 0 ? 1 : 0);
        else {
          const chuoi = x < chan;
          c.cham(x, c.my, ...(chuoi ? [LIP, 2] : [WHITE, 0]));
          // sống dao sẫm bên dưới để lưỡi không giống hàm răng
          if (x < cuoi) c.cham(x, c.my + 1, ...(chuoi ? [LIP, 3] : [GRIP, 3]));
        }
    },
  },
  81: {
    ten: "cười toe",
    cho: "chung",
    may: [[-3, 3], [-4, 3], [-3, 3]], // prettier-ignore
    duoi: null,
    mo: "cuoi",
    moi: [],
    // hai hàng răng trắng ngăn bằng vạch sẫm, khoé miệng kéo lên
    them(c) {
      const [a, b] = [Math.min(...c.giua) - 2, Math.max(...c.giua) + (c.ngang ? 1 : 2)];
      for (let x = a; x <= b; x++) {
        const mep = x === a || x === b;
        c.cham(x, c.my - 1, ...(mep ? [LIP, 3] : [WHITE, 0]));
        c.cham(x, c.my, ...(mep ? [LIP, 3] : [GRIP, 2]));
        if (!mep) c.cham(x, c.my + 1, WHITE, 0);
        if (!mep) c.cham(x, c.my + 2, LIP, 3);
      }
    },
  },
  82: {
    ten: "hoa che mắt",
    cho: "nu",
    may: [null, [-3, 2], [-3, 2]],
    duoi: -1,
    mo: 1,
    moi: [[0, 0, 3]],
    // bông hoa trắng nhuỵ vàng, kẽ cánh hồng sẫm, che con mắt bên trái ảnh (bên gần khi quay chéo)
    them(c) {
      const [x] = c.trong.find(([, s]) => s < 0);
      [".ww.ww.", "wwwrwww", "rwwgwwr", ".wgggw.", "wwwgwww", ".wwrww."].forEach((h, j) =>
        [...h].forEach((q, i) => {
          if (q !== ".") c.cham(x - 4 + i, j - 2, ...(q === "g" ? [GOLD, 0] : q === "w" ? [WHITE, 0] : [LIP, 2])); // prettier-ignore
        }),
      );
    },
  },
};
export const MA_MAT_LO_16 = Object.keys(MAT_LO_16).map(Number);

/** Phụ kiện 63-66: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_16 = {
  // ba gà con chạy theo chân
  63: {
    ten: "Kê tử tuỳ hành",
    id: "acc_ga_con",
    ve({ S, J, k, hong, sau, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 1], s: [SUB, 0], k: [GRIP, 3] };
      const GA = ["..kkkk..", ".kmmmmk.", ".kmmkmsk", "kkmmmmk.", "kmmmmmk.", ".knmmnk.", "..kskk.."]; // prettier-ignore
      const GA_SAU = GA.map((h) => h.replace("mmkmsk", "mmmmk."));
      const nam = Math.abs(J.headAnchor.x - hong.x) > 8 * k;
      const h = sau ? GA_SAU : GA;
      // hai con một bên, con thứ ba chạy trước; thay nhau nhảy
      for (const [i, [dx, dy]] of [
        [-15, 0],
        [-9, -4],
        [14, 0],
      ].entries()) {
        const X = Math.max(2, Math.min(S.W - 10, hong.x + dx * k - 4));
        const Y = S.ground - 7 + dy - ((i % 2 === 0) === phat > 0 ? 1 : 0);
        if (nam && chamMat(S, J, X + 4, Y + 3, 4)) continue;
        dong(cham, S, h, B, X, Y, dy < 0 ? 40 : 300 + i);
      }
      return 0;
    },
  },
  // cánh dơi: xương sẫm, màng đỏ, mép dưới khuyết ba vòm
  64: {
    ten: "Biên bức dực",
    id: "acc_canh_doi",
    ve({ be, khep, L, S, k, vai, hong, ngang, sau, phat, khoetThan }) {
      const [x0, y0] = [vai.x - (ngang ? 3 * k : 0), lerp(vai.y, hong.y, 0.25)];
      const d = sau ? 80 : 40;
      for (const s of ngang ? [-1] : [-1, 1]) {
        const rong = 17 * k * be(s) * khep(x0, s, 17 * k * be(s), 0);
        for (let x = 2; x < S.W - 2; x++) {
          const u = ((x + 0.5 - x0) * s) / rong;
          if (u < 0 || u > 1) continue;
          const vo = phat * 1.2 * u;
          // mép trên vút lên khớp cánh rồi gập xuống chót
          const tren = (u < 0.62 ? lerp(0, -13, u / 0.62) : lerp(-13, -3, (u - 0.62) / 0.38)) + vo;
          const vom = Math.abs(Math.sin(u * 3 * Math.PI));
          const duoi = lerp(11, 6, u) - 5 * vom + vo;
          for (let y = 2; y < S.ground - 1; y++) {
            const v = (y + 0.5 - y0) / k;
            if (v < tren || v > duoi) continue;
            // xương: mép trên và hai ngón toả từ khớp cánh xuống mũi vòm
            const q = (v - tren) / Math.max(1, duoi - tren);
            const ngon = [1 / 3, 2 / 3].some((m) => Math.abs(u - lerp(0.62, m, q)) * rong < 0.8);
            const xuong = v - tren < 2.3 || ngon;
            L.put(x, y, xuong ? MAIN : SUB, xuong ? (v - tren < 1.2 ? 0 : 1) : q > 0.55 ? 1 : 0, 71 + s, d + (xuong ? 0.2 : 0)); // prettier-ignore
          }
        }
      }
      if (!sau) khoetThan(0.4 * k);
      return sau ? 60 : 260;
    },
  },
  // mặt trời nhỏ cười, tia nắng xoay
  65: {
    ten: "Tiểu thái dương",
    id: "acc_mat_troi",
    ve({ S, J, k, ngang, sau, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 1], s: [SUB, 0], w: [WHITE, 0], k: [GRIP, 3] };
      const THANG = ["......s......", ".....sss.....", ".............", "....mmmmm....", "...mmmmmmm...", ".s.mkmmmkm.s.", "ss.mmmmmmm.ss", ".s.mkmmmkn.s.", "...mmkkkmn...", "....mmnnn....", ".............", ".....sss.....", "......s......"]; // prettier-ignore
      const CHEO = [".............", ".sss.....sss.", ".ss.......ss.", ".s..mmmmm..s.", "...mmmmmmm...", "...mkmmmkm...", "...mmmmmmm...", "...mkmmmkn...", "...mmkkkmn...", ".s..mmnnn..s.", ".ss.......ss.", ".sss.....sss.", "............."]; // prettier-ignore
      const h = phat > 0 ? THANG : CHEO;
      const X = canhDau(S, J, k, ngang || sau ? -1 : 1, 13);
      const Y = Math.max(2, J.headAnchor.y - 9 * k);
      dong(cham, S, sau ? h.map((r, j) => (j > 3 && j < 9 ? r.replaceAll("k", "m") : r)) : h, B, X, Y, 300); // prettier-ignore
      return 0;
    },
  },
  // đứng trên phi kiếm, ánh loá chạy dọc lưỡi
  66: {
    ten: "Ngự kiếm phi hành",
    id: "acc_ngu_kiem",
    ve({ S, J, k, hong, ngang, sau, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 1], s: [SUB, 0], S: [SUB, 1], g: [GOLD, 0], G: [GOLD, 1], w: [WHITE, 0], k: [GRIP, 3] }; // prettier-ignore
      const luoi = Math.round(19 * k);
      const cot = [];
      // từng cột từ chuôi tới mũi
      const them = (n, s) => { for (let i = 0; i < n; i++) cot.push(s); }; // prettier-ignore
      them(2, "kggGk");
      them(Math.round(5 * k), "ksSSk");
      them(2, "ggggG");
      them(luoi, "kwmnk");
      cot.push("kwmnk", ".kmk.", "..k..");
      const hang = [0, 1, 2, 3, 4].map((j) => cot.map((c) => c[j]).join(""));
      const h = sau ? hang.map((r) => [...r].reverse().join("")) : hang;
      const w = cot.length;
      const X = Math.max(2, Math.min(S.W - w - 2, hong.x - w / 2));
      const Y = S.ground - 5;
      // gấu áo và giày đứng TRÊN lưỡi: trong bề ngang của thân chỉ vẽ mép gần
      const than = (ngang ? 5 : 6.5) * k;
      const nam = Math.abs(J.headAnchor.x - hong.x) > 8 * k;
      // ánh loá chạy dọc lưỡi theo nhịp
      const loa = Math.round(w * (0.5 + phat * 0.3));
      const ve = h.map((r, y) =>
        [...r]
          .map((c, x) => {
            if (!nam && y < 3 && Math.abs(X + x + 0.5 - hong.x) < than) return ".";
            return "mn".includes(c) && Math.abs(x + y - loa) < 2 ? "w" : c;
          })
          .join(""),
      );
      dong(cham, S, ve, B, X, Y, 40);
      return 0;
    },
  },
};
export const PHU_KIEN_16_MAU = {
  63: [0xf8d850, 0xf08838],
  64: [0x585070, 0xc83848],
  65: [0xf8c840, 0xf08830],
  66: [0x88c8f0, 0x3868b0],
};
export const MA_PHU_KIEN_16 = Object.keys(PHU_KIEN_16);

/** Ngoại hình vũ khí 68-71: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_16 = {
  // bắp ngô: hạt vàng xếp ô, lá bẹ xanh ôm gốc
  68: {
    ten: "Kim ngọc mễ",
    id: "ws_bap_ngo",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      const u = (t - dai * 0.14) / (dai * 0.86);
      const b = Math.abs(s);
      if (u > 1) return null;
      // hai lá bẹ mở ra hai bên, chót nhọn chìa khỏi bắp
      const la = u < 0 ? 1.4 + (0.16 + Math.max(-0.16, u)) * 14 : 3.6 + u * 4;
      if (u < 0.4 && b < la && b > (u < 0 ? -1 : u * 10)) return [SUB, s < 0 ? 0 : 1];
      const w = 3.3 * Math.min(1, (1 - u) * 3.2) ** 0.5;
      if (u < 0 || b > w) return null;
      if (Math.floor(t) % 3 === 0 && Math.floor(s + 9) % 2) return [MAIN, 3];
      return [MAIN, s < -w * 0.25 ? 0 : s < w * 0.5 ? 1 : 2];
    },
  },
  // gương đồng: mặt sáng có vệt loá chéo
  69: {
    ten: "Đồng kính",
    id: "ws_guong_dong",
    chan: "khong",
    mau_chan: GOLD,
    tua: SUB,
    hinh({ t, s, dai }) {
      const r = 6.4;
      const a = t - (dai - r);
      const e = Math.hypot(a, s);
      if (e < r - 1.9) return Math.abs(a - s - 0.5) < 1.3 ? [WHITE, 0] : [SUB, a > s ? 0 : 1];
      if (e < r) return [MAIN, s < 0 ? 0 : 1];
      return Math.abs(s) < 1.5 && a < 0 ? [MAIN, s < 0 ? 1 : 2] : null;
    },
  },
  // hoa hướng dương: đĩa nâu, cánh vàng nhọn, một lá trên cuống
  70: {
    ten: "Hướng dương trượng",
    id: "ws_huong_duong",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      const r = 7;
      const a = t - (dai - r);
      const e = Math.hypot(a, s);
      if (e < 2.7) return [GRIP, (Math.floor(t) + Math.floor(s + 20)) % 2 ? 1 : 3];
      const g = Math.abs(((Math.atan2(s, a) / (Math.PI / 4) + 8.5) % 1) - 0.5) * 2;
      if (e < r - g * 1.7) return [MAIN, g > 0.75 ? 2 : s < 0 ? 0 : 1];
      if (a > 0) return null;
      if (Math.hypot((t - dai * 0.3) / 1.6, (s - 2.4) / 2.6) < 1) return [SUB, 0];
      return Math.abs(s) < 1.4 ? [SUB, s < 0 ? 0 : 1] : null;
    },
  },
  // dao phay: bản vuông lệch một bên cán, lỗ treo ở góc
  71: {
    ten: "Đồ long thái đao",
    id: "ws_dao_phay",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      const a = t - dai * 0.36;
      if (a < 0) return Math.abs(s) < 1.6 ? [SUB, s < 0 ? 0 : 1] : null;
      if (t > dai || s < -2.4 || s > 5.8) return null;
      if (Math.hypot(t - (dai - 2.6), s + 0.2) < 1.1) return [GRIP, 3];
      return s > 4 ? [WHITE, 0] : [MAIN, s < -1 ? 2 : (a - s) % 9 < 2 ? 0 : 1];
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_16_MAU = {
  68: [0xf8d040, 0x60b850],
  69: [0xd8a040, 0x90c8e0],
  70: [0xf8c830, 0x50a848],
  71: [0xa8b8cc, 0x8c5434],
};
export const MA_KIEM_LO_16 = Object.keys(KIEM_LO_16);
