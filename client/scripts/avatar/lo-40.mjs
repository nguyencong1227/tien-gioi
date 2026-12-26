// Lô ngoại hình bốn mươi (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 177-180, mặt 175-178, phụ kiện 159-162, ngoại hình vũ khí 164-167. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và bút vẽ với `lo-39.mjs`; món nào người dùng tick thì mới nối vào gói.
import { benBay, canhDau, moRaNgoai } from "./ben-mon.mjs";
import { RAMP } from "./layers.mjs";
import { dong } from "./lo-13.mjs";
import { kieu } from "./lo-14.mjs";
import { conBenChan, KIN, MAU_PK, phu } from "./lo-31.mjs";

const { LIP, MAIN, SUB, WHITE, GRIP } = RAMP;

const THO = [
  "...ww.......ww...",
  "..wsww.....wsww..",
  "..wssw.....wssw..",
  "..wssw.....wssw..",
  "...wwwwwwwwwwv...",
  "..wwwwwwwwwwwwv..",
  "..wwkwwwwwwkwwv..",
  ".wwwkwwwwwwkwwwv.",
  ".wsswwwsSwwwwssv.",
  "..wwwwwkkwwwwwv..",
  "...hhhhhhhhhhh...",
  "..hhhhhhhhhhhhh..",
];
// nhìn sau lưng: tai không lòng, gáy trơn
const THO_SAU = [
  "...ww.......ww...",
  "..wwwv.....wwwv..",
  "..wwwv.....wwwv..",
  "..wwwv.....wwwv..",
  "...wwwwwwwwwwv...",
  "..wwwwwwwwwwwwv..",
  "..wwwwwwwwwwwwv..",
  ".wwwwwwwwwwwwwwv.",
  ".wwwwwwwwwwwwwwv.",
  "..wwwwwwwwwwwvv..",
  "...hhhhhhhhhhh...",
  "..hhhhhhhhhhhhh..",
];
const KIM_TU = [
  "........g........",
  ".......ggG.......",
  "......gggGG......",
  "......GGgGG......",
  ".....ggggGGG.....",
  "....gggGggGGG....",
  "....GGgggGGGG....",
  "...ggggggGGgGG...",
  "...gggsssgGGGG...",
  "..gGGgskssGGGGG..",
  "..gggsskksgGGgG..",
  ".ggggskkksgGGGGG.",
  "..hhhhhhhhhhhhh..",
];
const TRANG_MAY = [
  "......gg.........",
  "....ggg....s.....",
  "...ggg....sss....",
  "..gggG...sssss...",
  "..gggG....sSs....",
  "..ggggG..........",
  "...ggggGG...gg...",
  "....gggggggggG...",
  "..wwwwggggGwwww..",
  ".wwwwwwwwwwwwwwv.",
  "wwwwvwwwwvwwwwwvv",
  "..hhhhhhhhhhhhh..",
];
const MAY_ANH = [
  "...........gg....",
  "....kkkkk..gg....",
  ".kkkkkkkkkkkkkkk.",
  ".wwwwkkkkkkkwwwv.",
  ".wwwkksssssSkwwv.",
  ".wwwkswwkksSkwwv.",
  ".wwwkswkkksSkwwv.",
  ".wwwkkssssSSkwwv.",
  ".kkkkkkkkkkkkkkk.",
  "..hhhhhhhhhhhhh..",
];
export const TOC_LO_40 = {
  // đầu thỏ trắng: tai dài lòng màu dây, má và mũi màu dây
  177: { ten: "tiểu thố kế", lien_khoi: true, bop_xa: 0.86, cho: "nu", dai: 2.2, rong: 1.0, mai: "ngoi", mai_ben: 1.4, ...kieu(THO, -0.72, THO_SAU) }, // prettier-ignore
  // kim tự tháp vàng xếp tầng gạch, cửa màu dây, một mặt trong bóng
  178: { ten: "kim tháp kế", lien_khoi: true, bop_xa: 0.86, cho: "nam", dai: 1.6, rong: 1.0, mai: "vuot", mai_ben: 1.0, ...kieu(KIM_TU, -0.72) }, // prettier-ignore
  // trăng khuyết vàng nằm trên mây trắng, ngôi sao màu dây trong lòng trăng; `giu_ben`: góc chéo không lật sao sang lưng trăng
  179: { ten: "vân nguyệt kế", lien_khoi: true, bop_xa: 0.86, cho: "nu", dai: 2.4, rong: 1.0, mai: "thua", mai_ben: 1.5, giu_ben: true, ...kieu(TRANG_MAY, -0.72) }, // prettier-ignore
  // hộp ảnh: thân sẫm hai dải trắng, ống kính vành màu dây, nút bấm vàng
  180: { ten: "lưu ảnh kế", lien_khoi: true, bop_xa: 0.86, cho: "nam", dai: 1.7, rong: 1.0, mai: "lech", mai_ben: 1.0, ...kieu(MAY_ANH, -0.72) }, // prettier-ignore
};
export const MA_TOC_LO_40 = Object.keys(TOC_LO_40).map(Number);

const giua = (c) => Math.min(...c.giua) + (c.ngang ? 0 : 0.5);
/** Khuôn mặt 175-178: cùng trường với `MAT_LO_3`. */
export const MAT_LO_40 = {
  175: {
    ten: "túc cầu diện",
    ...KIN,
    // mặt nạ quả cầu da: nền trắng, mảng sẫm năm cạnh giữa mặt, bốn mảng sẫm ở rìa
    them(c) {
      const a = giua(c);
      phu(c, -4, c.my + 4, (x, v) => {
        const i = Math.abs(x - a);
        const tam = v >= -1 && v <= 2 && i < [1, 2, 3, 2][v + 1];
        const ria = (v < -2 && i > 1.9) || (v >= c.my && i > 1.9) || i > 5;
        c.cham(x, v, tam || ria ? GRIP : WHITE, tam || ria ? 2 : x > a + 3 ? 1 : 0);
      });
    },
  },
  176: {
    ten: "tiểu sửu ngư diện",
    ...KIN,
    // mặt nạ cá hề: nền đỏ, hai vạch trắng dọc viền sẫm chạy qua hai má
    them(c) {
      const a = giua(c);
      phu(c, -4, c.my + 4, (x, v) => {
        const i = Math.abs(x - a) - (v < -1 ? 0.5 : 0);
        const tr = i >= 2 && i < 4;
        const vien = i >= 4 && i < 5;
        c.cham(x, v, tr ? WHITE : vien ? GRIP : LIP, tr ? 0 : vien ? 3 : 1);
      });
    },
  },
  177: {
    ten: "cầm kiện diện",
    ...KIN,
    // mặt nạ phím đàn: phím trắng dọc, phím đen ngắn từ trán xuống
    them(c) {
      const a = giua(c);
      phu(c, -4, c.my + 4, (x, v) => {
        const m = (((x - Math.floor(a)) % 3) + 3) % 3;
        const den = m !== 1 && v < 0;
        c.cham(x, v, den || (m === 0 && v > 0) ? GRIP : WHITE, den ? 3 : m === 0 && v > 0 ? 1 : 0);
      });
    },
  },
  178: {
    ten: "phương khối diện",
    ...KIN,
    // mặt nạ quân rô: hình thoi đỏ lớn giữa mặt trên nền trắng, viền sẫm
    them(c) {
      const a = giua(c);
      phu(c, -4, c.my + 4, (x, v) => {
        const r = Math.abs(x - a) + Math.abs(v - 0.5) * 0.9;
        c.cham(
          x,
          v,
          r < 3.4 ? LIP : r < 4.4 ? GRIP : WHITE,
          r < 3.4 ? 1 : r < 4.4 ? 3 : x > a + 3 ? 1 : 0,
        );
      });
    },
  },
};
export const MA_MAT_LO_40 = Object.keys(MAT_LO_40).map(Number);

/** Phụ kiện 159-162: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_40 = {
  // ngựa vằn con trắng sọc sẫm, mõm màu chính
  159: {
    ten: "Tiểu ban mã",
    id: "acc_ngua_van",
    ve: conBenChan(
      [
        "..........k.k...",
        ".........kkwkk..",
        "kk......kwkwkwk.",
        "k.k....kkwwkwmkk",
        ".k.kkkkkwkwwwwmk",
        ".kkwkwkwkwkkkmmk",
        "..kkwkwkwkk.kkk.",
        "..kwkwkwkwk.....",
        "..kwkkkkkwk.....",
        "..kkk...kkk.....",
        "..kkk...kkk.....",
      ],
      [
        "................",
        "..........k.k...",
        ".........kkwkk..",
        "kk......kwkwkwk.",
        "k.kkkkkkkwwkwmkk",
        ".kkwkwkwkkwwwwmk",
        "..kkwkwkwkwkkmmk",
        "..kwkwkwkwk.kkk.",
        "...kwkkkwk......",
        "...kkkkkk.......",
        "....kkkk........",
      ],
    ),
  },
  // công con: đuôi xoè màu phụ có mắt lông vàng
  160: {
    ten: "Tiểu khổng tước",
    id: "acc_cong_con",
    ve: conBenChan(
      [
        "...kkkkk........",
        "..ksgskskk......",
        ".ksskgsssk.kkk..",
        "kgsskssgsk.kmkk.",
        "ksskgskskkkmwmgg",
        "kskssksgskkmmkk.",
        ".kgskskssskmk...",
        "..kkskmmmmmmk...",
        "....kkmmmmmk....",
        "......kkkkk.....",
        "......g..g......",
      ],
      [
        "................",
        "...kkkkk........",
        "..ksgskskk.kkk..",
        ".ksskgsssk.kmkk.",
        "kgsskssgskkmwmgg",
        "ksskgskskkkmmkk.",
        "kskssksgskkmk...",
        ".kkskmmmmmmmk...",
        "...kkmmmmmmk....",
        "......kkkkk.....",
        ".......gg.......",
      ],
    ),
  },
  // gấu túi: hai tai xù to lòng màu phụ, mũi sẫm to
  161: {
    ten: "Tiểu thụ hùng",
    id: "acc_gau_tui",
    ve: conBenChan(
      [
        "......kk....kk..",
        ".....kmmkkkkmmk.",
        ".....kmsmmmmsmk.",
        ".....kkmmmmmmkk.",
        "..kkkkkwmkkmwk..",
        ".kmmmmkmmkkmmk..",
        "kmmmmmmkmkkmk...",
        "kmmmmmmmkkkk....",
        "kmmmmmssssk.....",
        ".kmmkkmmkk......",
        ".kkkkkkkk.......",
      ],
      [
        "................",
        "......kk....kk..",
        ".....kmmkkkkmmk.",
        ".....kmsmmmmsmk.",
        "..kkkkkmmmmmmkk.",
        ".kmmmmkwmkkmwk..",
        "kmmmmmkmmkkmmk..",
        "kmmmmmmkmkkmk...",
        "kmmmmmssskkk....",
        ".kkmmkmmkk......",
        "..kkkkkkk.......",
      ],
    ),
  },
  // bồ nông trắng mỏ vàng túi to, vỗ cánh cạnh đầu
  162: {
    ten: "Tiểu đề hồ",
    id: "acc_bo_nong",
    ve(c) {
      const { S, J, k, phat, cham } = c;
      const h =
        phat > 0
          ? [
              "..kkk.......",
              ".ksmmk.kk...",
              ".kssmmkmmk..",
              "..ksmmmkmk..",
              "kkkmmmkmggGG",
              "kmmmmmmmgGGk",
              ".kkmmmmkkGk.",
              "...kkkk..k..",
            ]
          : [
              "............",
              ".......kk...",
              "......kmmk..",
              "......kkmk..",
              "kkkkkkkmggGG",
              "kmmmmmmmgGGk",
              ".kksmmmkkGk.",
              "..kssmk..k..",
              "...kkk......",
            ];
      const x = canhDau(S, J, k, benBay(J, 1), 12);
      dong(cham, S, moRaNgoai(J, h, x), MAU_PK, x, Math.max(2, J.headAnchor.y - 5 * k), 300);
      return 0;
    },
  },
};
export const PHU_KIEN_40_MAU = {
  159: [0xd0a0a0, 0x505060],
  160: [0x3068c8, 0x28a070],
  161: [0x98a0b0, 0xe0a8b0],
  162: [0xe8f0f8, 0x7890b0],
};
export const MA_PHU_KIEN_40 = Object.keys(PHU_KIEN_40);

const DO = { chan: "khong", mau_chan: SUB, tua: SUB };
/** Ngoại hình vũ khí 164-167: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_40 = {
  // kính lúp: cán màu phụ, vành màu chính, mặt kính trắng có vệt sáng
  164: {
    ten: "Hiển vi kính",
    id: "ws_kinh_lup",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const r = Math.hypot(t - (dai - 4.6), s);
      if (r < 4.8)
        return r > 3 ? [MAIN, s < 0 ? 0 : 1] : [WHITE, Math.abs(t - (dai - 4.6) + s) < 0.8 ? 0 : 1];
      return t < dai - 4 && Math.abs(s) < 1.6 ? [SUB, s < 0 ? 0 : 1] : null;
    },
  },
  // móng mèo: cẳng màu chính, bàn chân tròn, đệm thịt màu phụ
  165: {
    ten: "Miêu trảo",
    id: "ws_mong_meo",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const a = Math.abs(s);
      const g = dai - t;
      // bàn chân tròn; đệm lớn phía cẳng, ba đệm ngón xếp vòng cung phía ngoài
      const dem = Math.min(
        Math.hypot(g - 2, s) - 1,
        Math.hypot(g - 3.2, a - 2.9) - 1,
        Math.hypot(g - 6, s * 0.75) - 1.5,
      );
      if (dem < 0) return [SUB, 0];
      if (Math.hypot(g - 4.8, s) < 5) return [MAIN, s < 0 ? 0 : 1];
      return g > 5 && a < 2 ? [MAIN, s < 0 ? 0 : 1] : null;
    },
  },
  // cây thông: gốc màu phụ, ba tầng lá màu chính
  166: {
    ten: "Thanh tùng",
    id: "ws_cay_thong",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const a = Math.abs(s);
      const g = (t - dai * 0.22) / (dai * 0.78);
      if (g < 0) return a < 1.5 ? [SUB, s < 0 ? 0 : 1] : null;
      // thân ngắn thì chỉ còn hai tầng, ba tầng sẽ nát nét
      const n = dai > 13 ? 3 : 2;
      const tang = Math.min(n - 1, Math.floor(g * n));
      const u = g * n - tang;
      const w = 5.4 - tang * (n > 2 ? 0.9 : 1.3) - u * (tang === n - 1 ? 3.6 : 2.6);
      return a < w ? [MAIN, u < 0.25 ? 2 : s < 0 ? 0 : 1] : null;
    },
  },
  // bánh răng gắn cán: vành màu chính có răng, lỗ giữa tô sẫm (để rỗng thì viền ăn vành còn một nét)
  167: {
    ten: "Xỉ luân trượng",
    id: "ws_banh_rang",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const u = t - (dai - 4.8);
      const r = Math.hypot(u, s);
      const rang = Math.cos(Math.atan2(s, u) * 8) > -0.1;
      if (r < (rang ? 5.2 : 4)) return r > 1.7 ? [MAIN, s < 0 ? 0 : 1] : [GRIP, 3];
      return u < 0 && Math.abs(s) < 1.5 ? [SUB, s < 0 ? 0 : 1] : null;
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_40_MAU = {
  164: [0xe0b040, 0x804830],
  165: [0xf0e0d0, 0xf08098],
  166: [0x389850, 0x805030],
  167: [0xa8b0c0, 0x885838],
};
export const MA_KIEM_LO_40 = Object.keys(KIEM_LO_40);
