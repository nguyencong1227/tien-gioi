// Lô ngoại hình hai mươi bốn (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 113-116, mặt 111-114, phụ kiện 95-98, ngoại hình vũ khí 100-103. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và bút vẽ với `lo-23.mjs`; món nào người dùng tick thì mới nối vào gói.
import { RAMP } from "./layers.mjs";
import { canhDau, dong } from "./lo-13.mjs";
import { kieu } from "./lo-14.mjs";

const { LIP, MAIN, SUB, GOLD, WHITE, GRIP } = RAMP;

const BOM = [
  "............g....",
  "...........gwg...",
  ".........kk.g....",
  "........kk.......",
  ".......GGG.......",
  ".....kkkkkkk.....",
  "....kkwwkkkkk....",
  "...kkwwkkkkkkk...",
  "...kkwkkkkkkkk...",
  "...sssssssssss...",
  "....sssssssss....",
  ".....kkkkkkk.....",
  "......hhhhh......",
];
const MAY_BAY = [
  "..............ww.",
  "...........wwwwv.",
  "........wwwwwsv..",
  ".....wwwwwwssvv..",
  "..wwwwwwwwssvv...",
  ".wwwwwwwwssvvv...",
  "...wwwwwssvvvv...",
  ".....wwsssvvv....",
  "......ws.svvv....",
  "......s...svv....",
  "....hhhhhhhhh....",
];
const DUA_HAU = [
  "........s........",
  ".......sss.......",
  "......sskss......",
  ".....sssssss.....",
  "....sskssskss....",
  "...sssssssssss...",
  "..ssskssskssss...",
  "..sssssssssssss..",
  ".wwwwwwwwwwwwwww.",
  ".GGGGGGGGGGGGGGG.",
  "...hhhhhhhhhhh...",
];
const NHA = [
  "............w....",
  "...........kk....",
  "........s..kk....",
  ".......sss.kk....",
  "......sssssSk....",
  ".....sssssssS....",
  "....sssssssssS...",
  "...ssssssssssSS..",
  "....wwwwwwwwwv...",
  "....wggwwkkwwv...",
  "....wggwwkkwwv...",
  "....wwwwwkkwwv...",
  "....hhhhhhhhhh...",
];
export const TOC_LO_24 = {
  // quả bom tròn, ngòi đang cháy
  113: { ten: "tạc đạn kế", bop_xa: 0.86, cho: "nam", dai: 1.4, rong: 1.0, mai: "lech", mai_ben: 1.0, ...kieu(BOM, -0.74) }, // prettier-ignore
  // máy bay giấy chếch mũi sang phải: một cánh sáng rộng, cánh kia khuất bóng
  114: { ten: "chỉ diên kế", bop_xa: 0.86, cho: "nam", dai: 1.8, rong: 1.0, mai: "vuot", mai_ben: 1.0, ...kieu(MAY_BAY, -0.66) }, // prettier-ignore
  // miếng dưa hấu
  115: { ten: "tây qua kế", bop_xa: 0.86, cho: "nu", dai: 2.2, rong: 1.0, mai: "ngoi", mai_ben: 1.5, ...kieu(DUA_HAU, -0.6) }, // prettier-ignore
  // ngôi nhà nhỏ có ống khói
  116: { ten: "tiểu ốc kế", bop_xa: 0.86, cho: "nu", dai: 1.8, rong: 1.0, mai: "thua", mai_ben: 1.4, ...kieu(NHA, -0.72) }, // prettier-ignore
};
export const MA_TOC_LO_24 = Object.keys(TOC_LO_24).map(Number);

/** Khuôn mặt 111-114: cùng trường với `MAT_LO_3`. */
export const MAT_LO_24 = {
  111: {
    ten: "thần ấn",
    cho: "chung",
    may: [null, [-3, 2], [-3, 2]],
    duoi: null,
    mo: 1,
    moi: [[0, 0, 1]],
    // dấu môi son in trên một bên má
    them(c) {
      const [x, s] = c.trong[c.trong.length - 1];
      const DAU = c.day > 1 ? ["l..l", "llll", ".ll."] : ["l.l", "lll", ".l."];
      DAU.forEach((h, j) =>
        [...h].forEach((q, i) => q !== "." && c.cham(x + s * i, c.day + 1 + j, LIP, j ? 2 : 1)),
      );
    },
  },
  112: {
    ten: "tinh thiếp",
    cho: "nu",
    may: [null, [-3, 1], [-3, 1]],
    duoi: -1,
    mo: 1,
    moi: [[0, 0, 0]],
    // mỗi má dán một ngôi sao vàng
    them(c) {
      for (const [x, s] of c.trong) {
        const [X, Y] = [x + s, c.day + 2];
        for (const [i, j] of [[0, -1], [-1, 0], [0, 0], [1, 0], [0, 1]]) c.cham(X + i, Y + j, GOLD, i || j ? 0 : 1); // prettier-ignore
      }
    },
  },
  113: {
    ten: "áp chuỷ",
    cho: "chung",
    may: [null, [-3, 2], [-3, 2]],
    duoi: null,
    mo: 1,
    moi: [],
    // mỏ vịt vàng dẹt rộng, khe mỏ sẫm, hai lỗ mũi
    them(c) {
      const [a, b] = [Math.min(...c.giua), Math.max(...c.giua)];
      const y = c.my - (c.day > 1 ? 0 : 1);
      const phai = c.ngang ? 2 : 0;
      for (let x = a - 1; x <= b + 1 + phai; x++) c.cham(x, y - 1, GOLD, 0);
      for (let x = a - 2; x <= b + 2 + phai; x++) {
        c.cham(x, y, GOLD, 0);
        c.cham(x, y + 1, GOLD, 2);
      }
      c.cham(a, y - 1, GRIP, 3);
      if (!c.ngang) c.cham(b, y - 1, GRIP, 3);
    },
  },
  114: {
    ten: "nhũ mạt tu",
    cho: "chung",
    may: [null, [-3, 2], [-3, 2]],
    duoi: null,
    mo: 1,
    moi: [],
    // ria bọt sữa trắng trên môi, miệng cười
    them(c) {
      const [a, b] = [Math.min(...c.giua), Math.max(...c.giua)];
      const y = c.my - (c.day > 1 ? 2 : 1);
      // ria một hàng, hai chót rủ xuống; miệng hồng chừa một khe da để không thành hàm răng
      for (let x = a - 2; x <= b + (c.ngang ? 0 : 2); x++)
        if (x < a || x > b) c.cham(x, y, WHITE, 0);
      if (c.day > 1) for (const x of c.giua) c.cham(x, y, WHITE, 2);
      const ru = c.day > 1 ? 3 : 2;
      c.cham(a - ru, y + 1, WHITE, 1);
      if (!c.ngang) c.cham(b + ru, y + 1, WHITE, 1);
      for (const x of c.giua) c.cham(x, c.my, LIP, 1);
    },
  },
};
export const MA_MAT_LO_24 = Object.keys(MAT_LO_24).map(Number);

/** Phụ kiện 95-98: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_24 = {
  // heo con lon ton bên chân
  95: {
    ten: "Tiểu trư tuỳ thân",
    id: "acc_heo_con",
    ve({ S, J, k, hong, ngang, sau, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 1], s: [SUB, 0], S: [SUB, 1], k: [GRIP, 3] };
      const NGANG = ["........kk.k.", "..kkkkkknmkmk", ".kmmmmmmmmmmk", "kkmmmmmmmkmsk", ".kmmmmmmmmmss", ".knmmmmmmmnk.", ".knnnnnnnnk..", ".knkknkknknk.", ".kk.kk.kk.kk."]; // prettier-ignore
      const TRUOC = [".kk.....kk.", ".kmkkkkkmk.", ".kmmmmmmmk.", "kmmkmmmkmmk", "kmmsssssmmk", "kmmskSksmmk", ".kmmmmmmmk.", ".knnkkknnk.", ".kkk...kkk."]; // prettier-ignore
      const SAU = [".kk.....kk.", ".kmkkkkkmk.", ".kmmmmmmmk.", "kmmmmmmmmmk", "kmmmmSSmmmk", "kmmmmmSmmmk", ".kmmmmSmmk.", ".knnkkknnk.", ".kkk...kkk."]; // prettier-ignore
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
  // đám mây nhỏ đổ mưa cạnh đầu
  96: {
    ten: "Tiểu vũ vân",
    id: "acc_may_mua",
    ve({ S, J, k, ngang, sau, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 1], o: [MAIN, 2], w: [WHITE, 0], s: [SUB, 0] };
      const MAY = ["....www....", "..wwwmmww..", ".wmmmmmmmm.", "wmmmmmmmmmn", "nnmmnnnmnnn", ".oonooonoo."]; // prettier-ignore
      const MUA = phat > 0 ? [".s...s...s.", ".s...s...s.", "...........", "...s...s...", "...s...s..."] : ["...s...s...", "...s...s...", "...........", ".s...s...s.", ".s...s...s."]; // prettier-ignore
      const X = canhDau(S, J, k, ngang || sau ? -1 : 1, 11);
      const Y = Math.max(2, J.headAnchor.y - 9 * k);
      dong(cham, S, MAY, B, X, Y, 300);
      dong(cham, S, MUA, B, X, Y + 7, 299);
      return 0;
    },
  },
  // sáu ngôi sao bay thành vòng quanh hông
  97: {
    ten: "Tinh hoàn hộ thể",
    id: "acc_vong_sao",
    ve({ S, J, k, hong, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 1], s: [SUB, 0], S: [SUB, 1], w: [WHITE, 0] };
      const TO = [["..m..", ".mmm.", "mmwmm", ".mmm.", ".n.n."], ["..s..", ".sss.", "sswss", ".sss.", ".S.S."]]; // prettier-ignore
      const BE = [[".m.", "mwm", ".n."], [".s.", "sws", ".S."]]; // prettier-ignore
      const nam = Math.abs(J.headAnchor.x - hong.x) > 8 * k;
      for (let i = 0; i < 6; i++) {
        const g = (i / 6) * Math.PI * 2 + 0.35 + phat * 0.22;
        const [x, y] = [Math.cos(g) * 15 * k, Math.sin(g) * 5 * k];
        const truoc = y > 0;
        // sao ở nửa sau vòng: bị thân che thì không vẽ
        if (!truoc && Math.abs(x) < 8.5 * k) continue;
        const h = (truoc ? TO : BE)[i % 2];
        const r = h.length / 2;
        const X = Math.max(2, Math.min(S.W - h.length - 2, hong.x + x - r));
        const Y = Math.min(S.ground - h.length, hong.y + 3 * k + y - r);
        if (nam && Math.hypot(X + r - J.headAnchor.x, Y + r - J.headAnchor.y) < S.headR + 2) continue; // prettier-ignore
        dong(cham, S, h, B, X, Y, truoc ? 301 : 299);
      }
      return 0;
    },
  },
  // ống tên đeo chéo lưng, ba mũi tên thò lông vũ
  98: {
    ten: "Vũ tiễn nang",
    id: "acc_ong_ten",
    ve({ L, S, k, vai, hong, ngang, sau, phat, khoetThan }) {
      const d = sau ? 80 : 40;
      // đáy ống ở hông trái, miệng ống nhô khỏi vai phải (nhìn từ sau); nhìn trước thì đảo bên
      const s = sau ? 1 : -1;
      const [x0, y0] = [
        (ngang ? vai.x - 5 * k : hong.x) - s * (ngang ? 0 : 4.5 * k),
        hong.y + 2 * k,
      ];
      const [x1, y1] = [vai.x + s * (ngang ? 5 : 8) * k, vai.y - 3 * k + phat * 0.4];
      const dai = Math.hypot(x1 - x0, y1 - y0);
      const [cx, cy] = [(x1 - x0) / dai, (y1 - y0) / dai];
      for (let y = 2; y < S.ground - 1; y++)
        for (let x = 2; x < S.W - 2; x++) {
          const [i, j] = [x + 0.5 - x0, y + 0.5 - y0];
          const u = i * cx + j * cy;
          const v = -i * cy + j * cx;
          const w = 3.1 * k;
          if (u >= 0 && u <= dai && Math.abs(v) < w) {
            const dai_vang = u > dai - 2 || Math.abs(u - dai * 0.3) < 1;
            L.put(x, y, dai_vang ? GOLD : MAIN, dai_vang ? (v > 0 ? 1 : 0) : v < -w * 0.3 ? 0 : v > w * 0.4 ? 2 : 1, 71, d + 1); // prettier-ignore
          } else if (u > dai && u < dai + 8.6 * k) {
            // ba lông vũ xoè nhẹ khỏi miệng ống
            const e = u - dai;
            for (const [n, c] of [
              [-1, 0],
              [0, 1],
              [1, 2],
            ]) {
              const g = Math.abs(v - n * (2 * k + e * 0.36));
              if (e < 2 * k ? g < 0.6 : g < 1.45 && e < (n ? 6.6 : 8.2) * k)
                L.put(x, y, e < 2 * k ? GRIP : n ? SUB : WHITE, e < 2 * k ? 1 : g < 0.5 ? 0 : 1, 72 + c, d); // prettier-ignore
            }
          }
        }
      if (!sau) khoetThan(0.4 * k);
      return sau ? 60 : 260;
    },
  },
};
export const PHU_KIEN_24_MAU = {
  95: [0xf8a8b8, 0xe06888],
  96: [0xa8b8d0, 0x48a8f0],
  97: [0xf8c840, 0x70c8f0],
  98: [0x9c5c34, 0xe04848],
};
export const MA_PHU_KIEN_24 = Object.keys(PHU_KIEN_24);

/** Ngoại hình vũ khí 100-103: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_24 = {
  // miếng bánh pizza: vành nướng phía tay, chót nhọn ở mũi, lát xúc xích đỏ, phô mai chảy ở mép
  100: {
    ten: "Tam giác bính",
    id: "ws_banh_pizza",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      if (t < 3) return Math.abs(s) < 6 - (t < 1 ? 1 : 0) ? [GRIP, t < 1.5 ? 0 : 1] : null;
      const u = (t - 3) / (dai - 3);
      if (Math.abs(s) > 5.4 * (1 - u) + 0.5) return null;
      for (const [a, b] of [[5.2, -2], [6.4, 2.2], [9.4, -0.3]]) if (Math.hypot(t - a, s - b) < 1.3) return [SUB, t - a > 0.4 ? 1 : 0]; // prettier-ignore
      return [MAIN, s < 1.5 ? 0 : 1];
    },
  },
  // con ky gỗ sơn trắng, hai vạch màu ở cổ
  101: {
    ten: "Mộc bình chuỳ",
    id: "ws_con_ky",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const u = t / dai;
      const w = u < 0.3 ? 1.5 + 1.1 * Math.sin((u / 0.3) * Math.PI) : 1.5 + 2.5 * Math.sin(((u - 0.3) / 0.7) * Math.PI * 0.84) ** 1.2; // prettier-ignore
      if (Math.abs(s) > w) return null;
      if ((u > 0.28 && u < 0.36) || (u > 0.42 && u < 0.5)) return [SUB, s < 0.5 ? 0 : 1];
      return [MAIN, s < w * 0.25 ? 0 : s < w * 0.7 ? 1 : 2];
    },
  },
  // đùi gà nướng: xương phía tay, thịt phình về mũi, vệt mỡ bóng
  102: {
    ten: "Kê thoái bổng",
    id: "ws_dui_ga",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      const g = dai * 0.26;
      if (t >= 0 && t < g + 1 && Math.abs(s) < (t < 2.4 ? 2.3 - (Math.abs(s) < 0.6 && t < 1 ? 2 : 0) : 1.1)) return [WHITE, s < 0 ? 0 : 1]; // prettier-ignore
      const u = (t - g) / (dai - g);
      if (u < 0 || u > 1) return null;
      const w =
        u < 0.62
          ? 1.3 + 3.9 * Math.sin((u / 0.62) * Math.PI * 0.5) ** 1.4
          : 5.2 * Math.sqrt(Math.max(0, 1 - ((u - 0.62) / 0.39) ** 2));
      if (Math.abs(s) > w) return null;
      if (Math.abs(s + w * 0.42) < 0.7 && u > 0.42 && u < 0.76) return [SUB, 0];
      return [MAIN, s < w * 0.15 ? 0 : s < w * 0.62 ? 1 : 2];
    },
  },
  // cái xẻng: lưỡi thép vuông vai nhọn mũi, sống giữa, cán gỗ
  103: {
    ten: "Khai sơn sạn",
    id: "ws_cai_xeng",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const g = dai * 0.52;
      if (t < g) return Math.abs(s) < (t < 2 ? 2.6 : 1.1) ? [SUB, s < 0 ? 0 : 1] : null;
      const u = (t - g) / (dai - g);
      const w = u < 0.45 ? 4.4 : 4.4 * Math.sqrt(Math.max(0, 1 - ((u - 0.45) / 0.56) ** 2));
      if (Math.abs(s) > w) return null;
      if (Math.abs(s) < 0.6 && u < 0.6) return [MAIN, 3];
      return [MAIN, u < 0.12 ? 2 : s < 0 ? 0 : 1];
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_24_MAU = {
  100: [0xf8c448, 0xd04030],
  101: [0xf0e8d8, 0xd83840],
  102: [0xc87030, 0xf8d080],
  103: [0x90a4b8, 0xa86c3c],
};
export const MA_KIEM_LO_24 = Object.keys(KIEM_LO_24);
