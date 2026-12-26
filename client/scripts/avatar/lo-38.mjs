// Lô ngoại hình ba mươi tám (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 169-172, mặt 167-170, phụ kiện 151-154, ngoại hình vũ khí 156-159. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và bút vẽ với `lo-37.mjs`; món nào người dùng tick thì mới nối vào gói.
import { benBay, canhDau, moRaNgoai } from "./ben-mon.mjs";
import { RAMP } from "./layers.mjs";
import { dong } from "./lo-13.mjs";
import { kieu } from "./lo-14.mjs";
import { conBenChan, KIN, MAU_PK, phu } from "./lo-31.mjs";

const { LIP, MAIN, SUB, GOLD, WHITE, GRIP, STEEL } = RAMP;

const TRA_SUA = [
  ".........sssS....",
  "........sss......",
  ".....wwwsswww....",
  "....wwwwsswwwv...",
  "...sssssssssssS..",
  "...gggggggggGG...",
  "...gggggggggGG...",
  "....ggkgggkGG....",
  "....kgggkgggk....",
  ".....gkgggkG.....",
  "..hhhGGGGGGGhhh..",
  "..hhhhhhhhhhhhh..",
];
const DAU_KHI = [
  "......sssss......",
  "....sssssssSS....",
  ".ss.sssssssSS.SS.",
  "swwsswwwswwwSSwwS",
  "swwsswkwwwkwSSwwS",
  ".sssswwwwwwwSSSS.",
  "...sswwwkwwwSS...",
  "...sswkkkkkwSS...",
  "....sswwwwwSS....",
  "..hhhhhhhhhhhhh..",
];
// nhìn sau lưng: hai tai và gáy trơn
const DAU_KHI_SAU = [
  "......sssss......",
  "....sssssssSS....",
  ".ss.sssssssSS.SS.",
  "ssssssssssssSSssS",
  "ssssssssssssSSssS",
  ".sssssssssssSSSS.",
  "...sssssssssSS...",
  "...sssssssssSS...",
  "....sssssssSS....",
  "..hhhhhhhhhhhhh..",
];
const SUA = [
  ".....sssssss.....",
  "...sswwssssssS...",
  "..sswwsssssssSS..",
  "..sswssssswssSS..",
  ".ssssssssssssSSS.",
  ".SSSSSSSSSSSSSSS.",
  "..wwwssswwwsssS..",
  "..wwwssswwwsssS..",
  "...wwwssswwwsss..",
  "..hwwhsshhwwhssh.",
  "..hhhhhhhhhhhhh..",
];
const SO_NGUOI = [
  "....wwwwwwwww....",
  "...wwwwwwwwwvv...",
  "..wwwwwwwwwwwvv..",
  "..wwwwwwwwwwwvv..",
  "..wkkkwwwwwkkkv..",
  "..wkkkwwkwwkkkv..",
  "..wwkkwwkwwkkwv..",
  "...wwwwwwwwwvv...",
  "....wkwkwkwkv....",
  "....wwwwwwwvv....",
  "..sssssssssssSS..",
  "..hhhhhhhhhhhhh..",
];
const SO_NGUOI_SAU = [
  "....wwwwwwwww....",
  "...wwwwvwwwwvv...",
  "..wwwwwwvwwwwvv..",
  "..wwwwwvwwwwwvv..",
  "..wwwwwwvwwwwwv..",
  "..wwwwwvwwwwwwv..",
  "..wwwwwwvwwwwwv..",
  "...wwwwvwwwwvv...",
  "....wwwwwwwwv....",
  "....wwwwwwwvv....",
  "..sssssssssssSS..",
  "..hhhhhhhhhhhhh..",
];
export const TOC_LO_38 = {
  // ly trà sữa: nắp vòm trắng vành màu dây, ống hút màu dây, trân châu sẫm lắng đáy
  169: { ten: "nãi trà kế", lien_khoi: true, bop_xa: 0.86, cho: "nu", dai: 2.1, rong: 1.0, mai: "ngoi", mai_ben: 1.3, ...kieu(TRA_SUA, -0.72) }, // prettier-ignore
  // đầu khỉ tai tròn màu dây, mặt trắng hình tim
  170: { ten: "tiểu hầu kế", lien_khoi: true, bop_xa: 0.86, cho: "nam", dai: 1.6, rong: 1.0, mai: "vuot", mai_ben: 1.0, ...kieu(DAU_KHI, -0.72, DAU_KHI_SAU) }, // prettier-ignore
  // con sứa màu dây úp trên búi, tua trắng xen màu rủ xuống
  171: { ten: "hải triết kế", lien_khoi: true, bop_xa: 0.86, cho: "nu", dai: 2.2, rong: 1.0, mai: "thua", mai_ben: 1.4, ...kieu(SUA, -0.72) }, // prettier-ignore
  // hộp sọ trắng hốc mắt sẫm, dây màu buộc dưới
  172: { ten: "khô lâu kế", lien_khoi: true, bop_xa: 0.86, cho: "nam", dai: 1.7, rong: 1.0, mai: "lech", mai_ben: 1.0, ...kieu(SO_NGUOI, -0.72, SO_NGUOI_SAU) }, // prettier-ignore
};
export const MA_TOC_LO_38 = Object.keys(TOC_LO_38).map(Number);

const du = (a, b) => ((a % b) + b) % b;
/** Khuôn mặt 167-170: cùng trường với `MAT_LO_3`. */
export const MAT_LO_38 = {
  167: {
    ten: "phong xa diện",
    ...KIN,
    // mặt nạ chong chóng: bốn cánh đỏ trắng xoáy quanh trục vàng
    them(c) {
      const a = Math.min(...c.giua) + (c.ngang ? 0 : 0.5);
      const o = c.my / 2;
      phu(c, -4, c.my + 4, (x, v) => {
        const r = Math.hypot(x - a, v - o);
        if (r < 1) return c.cham(x, v, GOLD, 0);
        const do_ = du(Math.floor((Math.atan2(v - o, x - a) - 0.3 + r * 0.16) / (Math.PI / 2)), 2);
        c.cham(x, v, do_ ? LIP : WHITE, do_ ? 1 : 0);
      });
    },
  },
  168: {
    ten: "đoạn thiết diện",
    ...KIN,
    // mặt nạ thợ rèn: tấm thép xám, ô kính vàng ngang mắt viền sẫm trên dưới, hai lỗ thở ở cằm
    them(c) {
      const a = Math.min(...c.giua) + (c.ngang ? 0 : 0.5);
      phu(c, -4, c.my + 4, (x, v) => {
        const i = Math.abs(x - a);
        if (v >= 0 && v <= c.day && i < 5) return c.cham(x, v, GOLD, v ? 1 : 0);
        const khung = (v === -1 || v === c.day + 1) && i < 5;
        const lo = v === c.my + 1 && i >= 1 && i < 2;
        c.cham(
          x,
          v,
          khung || lo ? GRIP : STEEL,
          khung || lo ? 3 : x < a - 2 ? 0 : x > a + 2 ? 2 : 1,
        );
      });
    },
  },
  169: {
    ten: "linh hầu diện",
    ...KIN,
    // mặt nạ khỉ: lông nâu sẫm, hai quầng mắt và mõm vàng nhạt, má lõm, miệng cười
    them(c) {
      const a = Math.min(...c.giua) + (c.ngang ? 0 : 0.5);
      phu(c, -4, c.my + 4, (x, v) => {
        const i = Math.abs(x - a);
        const quang = v >= -1 && v <= c.day && i > (v < 0 ? 1.6 : 0) && i < (v < 0 ? 3.8 : 4.8);
        const mom = v > c.day && v <= c.my + 2 && i < 3;
        const mieng = (v === c.my - 1 && i > 1.6 && i < 3) || (v === c.my && i < 1.6);
        const sang = (quang || mom) && !mieng;
        c.cham(x, v, sang ? GOLD : GRIP, mieng ? 3 : sang ? 0 : 1);
      });
    },
  },
  170: {
    ten: "thải hồng diện",
    ...KIN,
    // mặt nạ cầu vồng: các dải đỏ, vàng, xanh thép, trắng cong vồng, mỗi dải hai hàng
    them(c) {
      const a = Math.min(...c.giua) + (c.ngang ? 0 : 0.5);
      phu(c, -4, c.my + 4, (x, v) => {
        const k = du(Math.floor((v + 4 - Math.floor(Math.abs(x - a) / 2.5)) / 2), 4);
        c.cham(x, v, [LIP, GOLD, STEEL, WHITE][k], [1, 0, 2, 0][k]);
      });
    },
  },
};
export const MA_MAT_LO_38 = Object.keys(MAT_LO_38).map(Number);

/** Phụ kiện 151-154: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_38 = {
  // sư tử con bờm màu phụ, chóp đuôi màu phụ
  151: {
    ten: "Tiểu sư tử",
    id: "acc_su_tu_con",
    ve: conBenChan(
      [
        ".....kkkkkkk...",
        "....ksssssssk..",
        "...kssmmmmmssk.",
        "...kssmkmkmssk.",
        "kk.kssmmmmmssk.",
        "ksk.kssmkmssk..",
        ".kmkkkssssskk..",
        "..kmmmmsssmk...",
        "..kmmmmmmmmk...",
        "..knmkkkknmk...",
        "..kmk...kmk....",
        "..kkk...kkk....",
      ],
      [
        "...............",
        ".....kkkkkkk...",
        "....ksssssssk..",
        "...kssmmmmmssk.",
        "kk.kssmkmkmssk.",
        "ksk.ksmmmmmsk..",
        ".kmkkssmkmssk..",
        "..kmmksssssk...",
        "..kmmmmsssmk...",
        "..kmmmmmmmmk...",
        "...kmnkknmk....",
        "...kkkkkkk.....",
      ],
    ),
  },
  // hải ly con đuôi dẹt màu phụ, răng cửa trắng
  152: {
    ten: "Tiểu hải ly",
    id: "acc_hai_ly",
    ve: conBenChan(
      [
        ".........kkkk...",
        "........kmmmmkk.",
        "........kmkmmmkk",
        "....kkkkmmmmmmkk",
        ".kkkmmmmmmmmkwk.",
        "kssskmmmmmmmkwk.",
        "ksSskmmmmmmmkk..",
        "kssskmmmnmmmk...",
        ".kkkkmmkkmmk....",
        "....kkk..kkk....",
      ],
      [
        ".........kkkk...",
        "........kmmmmkk.",
        ".kkk....kmkmmmkk",
        "kssskkkkmmmmmmkk",
        "ksSskmmmmmmmkwk.",
        "kssskmmmmmmmkwk.",
        ".kkkkmmmmmmmkk..",
        "....kmmmnmmmk...",
        "....kkmmkkmmk...",
        ".....kkk..kkk...",
      ],
    ),
  },
  // tắc kè hoa đuôi cuộn, vằn màu phụ, mắt lồi trắng
  153: {
    ten: "Tiểu biến sắc long",
    id: "acc_tac_ke",
    ve: conBenChan(
      [
        "................",
        ".kkkk...kkk.....",
        "kmmmmk.kmmmkk...",
        "kmkkmkkmmmwwmk..",
        "kmkmmkmmsmwkmmk.",
        "kmkkkmmsmmmmmmk.",
        "kmmmmmsmmsmkkk..",
        ".kkkmmmmsmmk....",
        "...kmknnkmk.....",
        "...kkk..kkk.....",
      ],
      [
        ".kkkk...........",
        "kmmmmk..kkk.....",
        "kmkkmk.kmmmkk...",
        "kmkmmkkmmmwwmk..",
        "kmkkkmmmsmwkmmk.",
        "kmmmmmmsmmmmmmk.",
        ".kkkmmsmmsmkkk..",
        "...kkmmmsmkk....",
        "....kmkkmk......",
        "....kkkkkk......",
      ],
    ),
  },
  // chim ruồi mỏ dài đứng cánh cạnh đầu, họng màu phụ
  154: {
    ten: "Tiểu phong điểu",
    id: "acc_chim_ruoi",
    ve(c) {
      const { S, J, k, phat, cham } = c;
      // mỏ luôn quay ra ngoài: nhìn ngang và nhìn chéo, chim ở sau lưng nên quay về phía sau
      const h =
        phat > 0
          ? [
              "..kk.......",
              ".kwwk.kkk..",
              ".kwwwkmkmk.",
              "..kwwkmmmgg",
              ".kkmmmmssk.",
              "kmmmmmssk..",
              ".kkkkkkk...",
              "...........",
            ]
          : [
              "...........",
              "......kkk..",
              ".....kmkmk.",
              ".kkkkmmmmgg",
              "kmmwwwmssk.",
              ".kwwwwwsk..",
              ".kwwwkkk...",
              "..kkk......",
            ];
      const x = canhDau(S, J, k, benBay(J, 1), 11);
      dong(cham, S, moRaNgoai(J, h, x), MAU_PK, x, Math.max(2, J.headAnchor.y - 5 * k), 300);
      return 0;
    },
  },
};
export const PHU_KIEN_38_MAU = {
  151: [0xf0c060, 0x903818],
  152: [0x9c6438, 0x4c3838],
  153: [0x68b850, 0xe8c840],
  154: [0x38a888, 0xe04860],
};
export const MA_PHU_KIEN_38 = Object.keys(PHU_KIEN_38);

const DO = { chan: "khong", mau_chan: SUB, tua: SUB };
/** Ngoại hình vũ khí 156-159: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_38 = {
  // đôi đũa: hai que tách nhau, đầu cầm màu phụ
  156: {
    ten: "Song trợ",
    id: "ws_doi_dua",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      // sát tay nối liền hai que, để vung chéo không rời khỏi bàn tay
      if (t < 1.5 && Math.abs(s) < 2) return [SUB, 1];
      const u = Math.abs(s) - 2.5 - (t / dai) * 0.4;
      if (Math.abs(u) > 1.5) return null;
      return [t < dai * 0.36 ? SUB : MAIN, u * s < 0 ? 0 : 1];
    },
  },
  // hành lá: gốc trắng phía tay, lá màu phụ xoè ba nhánh
  157: {
    ten: "Đại thông",
    id: "ws_hanh_la",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const a = Math.abs(s);
      const g = t - dai * 0.36;
      if (g < 0) return a < (t < dai * 0.26 ? 3 : 1.8) ? [MAIN, s < 0 ? 0 : 1] : null;
      if (a < 1.4 && g < dai * 0.5) return [SUB, s < 0 ? 0 : 1];
      return Math.abs(a - 0.6 - g * 0.42) < 1.5 ? [SUB, s < 0 ? 0 : 2] : null;
    },
  },
  // ấn ngọc: núm vàng phía tay, khối ngọc vuông, mặt ấn màu phụ
  158: {
    ten: "Ngọc tỷ",
    id: "ws_an_ngoc",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const a = Math.abs(s);
      if (t < dai * 0.34) return a < (t < dai * 0.22 ? 3 : 1.6) ? [GOLD, s < 0 ? 0 : 1] : null;
      if (a > 4.4) return null;
      return t > dai * 0.8 ? [SUB, s < 0 ? 0 : 1] : [MAIN, s < -1.4 ? 0 : s > 1.4 ? 2 : 1];
    },
  },
  // súp lơ xanh: cuống nhạt chẻ nhánh, tán bông màu phụ tròn nhiều múi
  159: {
    ten: "Lục hoa thái",
    id: "ws_sup_lo",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const a = Math.abs(s);
      const g = t - (dai - 4);
      if (Math.hypot(g - 0.4, s) < 3.6 || Math.hypot(g + 0.4, a - 3.2) < 2.8)
        return [SUB, Math.hypot(du(t + 0.4, 3) - 1, du(s + 1, 3) - 1) < 1 ? 0 : s < 0 ? 1 : 2];
      return a < 1.7 && g < 0 ? [MAIN, s < 0 ? 0 : 1] : null;
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_38_MAU = {
  156: [0xd8a868, 0xc03838],
  157: [0xf0f4e0, 0x58b050],
  158: [0x78d0a8, 0xd83838],
  159: [0xb0d078, 0x3c9848],
};
export const MA_KIEM_LO_38 = Object.keys(KIEM_LO_38);
