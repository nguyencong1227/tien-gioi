// Lô ngoại hình bốn mươi sáu (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 201-204, mặt 199-202, phụ kiện 183-186, ngoại hình vũ khí 188-191. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và bút vẽ với `lo-45.mjs`; món nào người dùng tick thì mới nối vào gói.
import { benBay, canhDau, moRaNgoai } from "./ben-mon.mjs";
import { RAMP } from "./layers.mjs";
import { dong } from "./lo-13.mjs";
import { kieu } from "./lo-14.mjs";
import { conBenChan, KIN, MAU_PK, phu } from "./lo-31.mjs";

const { LIP, MAIN, SUB, WHITE, GRIP, GOLD, STEEL } = RAMP;

const CA_SAU = [
  "...sss.....sss...",
  "..sgggS...sgggS..",
  "..sgkgSsssSgkgS..",
  "...sssssssssSS...",
  "....ssSsssSsS....",
  "....sssssssSS....",
  "...skksssskkSS...",
  ".ssssssssssssSSS.",
  ".kwkwkwkwkwkwkwk.",
  ".kkkkkkkkkkkkkkk.",
  ".sswsswsswsswsSS.",
  "..hhhhhhhhhhhhh..",
];
// nhìn sau lưng: ba hàng gai vàng, hai u mắt
const CA_SAU_SAU = [
  "...sss.....sss...",
  "..ssssS...ssssS..",
  "..ssssSsssssssS..",
  "..ssssssssssSSS..",
  "...ssgssgssgsS...",
  "..sssssssssssSS..",
  ".ssgssgssgssgsSS.",
  ".ssssssssssssSSS.",
  ".sgssgssgssgssSS.",
  ".ssssssssssssSSS.",
  "..sSSSSSSSSSSSS..",
  "..hhhhhhhhhhhhh..",
];
const DUONG_CAM = [
  "..sssssssssssSS..",
  "..sSSSSSSSSSSSS..",
  "..sSwwwwwwwwwSS..",
  "..sSwkwkkwkkwSS..",
  "..sSwwwwwwwwwSS..",
  ".sssssssssssssSS.",
  ".wkwkwwkwkwkwwkw.",
  ".wkwkwwkwkwkwwkw.",
  ".wwwwwwwwwwwwwww.",
  ".SSSSSSSSSSSSSSS.",
  "..sSkkkgkgkkksS..",
  "..hhhhhhhhhhhhh..",
];
// nhìn sau lưng: ván lưng ba ô, không thấy phím
const DUONG_CAM_SAU = [
  "..sssssssssssSS..",
  "..sSSSSSSSSSSSS..",
  "..sSsssSsssSsSS..",
  "..sSsssSsssSsSS..",
  "..sSsssSsssSsSS..",
  "..sSsssSsssSsSS..",
  "..sSsssSsssSsSS..",
  "..sSSSSSSSSSSSS..",
  "..sssssssssssSS..",
  "..SSSSSSSSSSSSS..",
  "..ssssssssssSSS..",
  "..hhhhhhhhhhhhh..",
];
const PHI_CO = [
  "......sssss......",
  ".....swwwwwS.....",
  ".....swkkkwS.....",
  ".....sssgsSS.....",
  "wwssssssgssssssww",
  "wwsssssgggsssssww",
  "wwSSSSkGgGkSSSSww",
  "wwSSSSSgggSSSSSww",
  ".....sssgSSS.....",
  ".....kk.g.kk.....",
  "..sssssssssssSS..",
  "..hhhhhhhhhhhhh..",
];
// nhìn sau lưng: đuôi đứng và cánh đuôi, không thấy cánh quạt
const PHI_CO_SAU = [
  "........s........",
  "........S........",
  ".......sSs.......",
  "...wssssSsssSw...",
  "......sssSS......",
  "wwssssssssSssssww",
  "wwssssssssSssssww",
  "wwSSSSssssSSSSSww",
  ".....ssssSSS.....",
  ".....kksSSkk.....",
  "..sssssssssssSS..",
  "..hhhhhhhhhhhhh..",
];
const LONG_CHIM = [
  ".......ggg.......",
  ".......g.g.......",
  ".....ggggggg.....",
  "...ggkkkgkkkgg...",
  "..gkkgkkgkkgkkg..",
  "..gkkgssskkgkkg..",
  "..gkkgsksgkgkkg..",
  "..gkssssswkgkkg..",
  "..gkkgsswwkgkkg..",
  "..ggggggggggggg..",
  "..GGGGGGGGGGGGG..",
  "..hhhhhhhhhhhhh..",
];
// nhìn sau lưng: khăn màu dây viền trắng phủ lồng
const LONG_CHIM_SAU = [
  ".......ggg.......",
  ".......g.g.......",
  ".....sssssss.....",
  "...ssssssssSSS...",
  "..sssSsssSssSSS..",
  "..sssSsssSssSSS..",
  "..sssSsssSssSSS..",
  "..wwwwwwwwwwwww..",
  "..gkkgkkgkkgkkg..",
  "..ggggggggggggg..",
  "..GGGGGGGGGGGGG..",
  "..hhhhhhhhhhhhh..",
];
export const TOC_LO_46 = {
  // đầu cá sấu màu dây nhìn thẳng: hai mắt lồi trên đỉnh, mõm bè, hai hàm răng trắng
  201: { ten: "ngạc ngư kế", lien_khoi: true, bop_xa: 0.86, cho: "nam", dai: 1.7, rong: 1.0, mai: "lech", mai_ben: 1.0, ...kieu(CA_SAU, -0.72, CA_SAU_SAU) }, // prettier-ignore
  // đàn dương cầm đứng màu dây: bản nhạc trắng, hàng phím trắng đen, bàn đạp vàng
  202: { ten: "cương cầm kế", lien_khoi: true, bop_xa: 0.86, cho: "nu", dai: 2.3, rong: 1.0, mai: "lech", mai_ben: 1.4, ...kieu(DUONG_CAM, -0.72, DUONG_CAM_SAU) }, // prettier-ignore
  // máy bay cánh quạt nhìn thẳng: thân màu dây, cánh ngang chót trắng, cánh quạt vàng dựng giữa mũi, đỗ trên đường băng
  203: { ten: "phi cơ kế", lien_khoi: true, bop_xa: 0.86, cho: "nam", dai: 1.6, rong: 1.0, mai: "vuot", mai_ben: 1.0, ...kieu(PHI_CO, -0.72, PHI_CO_SAU) }, // prettier-ignore
  // lồng chim nan vàng, chim nhỏ màu dây ngực trắng đậu bên trong
  204: { ten: "điểu lung kế", lien_khoi: true, bop_xa: 0.86, cho: "nu", dai: 2.4, rong: 1.0, mai: "thua", mai_ben: 1.5, ...kieu(LONG_CHIM, -0.72, LONG_CHIM_SAU) }, // prettier-ignore
};
export const MA_TOC_LO_46 = Object.keys(TOC_LO_46).map(Number);

const giua = (c) => Math.min(...c.giua) + (c.ngang ? 0 : 0.5);
/** Khuôn mặt 199-202: cùng trường với `MAT_LO_3`. */
export const MAT_LO_46 = {
  199: {
    ten: "tuyền qua diện",
    ...KIN,
    // mặt nạ xoáy ốc: một dải đỏ cuộn từ sống mũi ra mép trên nền trắng
    them(c) {
      const a = giua(c);
      phu(c, -4, c.my + 4, (x, v) => {
        const [dx, dy] = [x - a, v - 0.5];
        const vong = Math.hypot(dx, dy) - (Math.atan2(dy, dx) / (2 * Math.PI)) * 4;
        const do_ = (vong + 40) % 4 < 2;
        c.cham(x, v, do_ ? LIP : WHITE, do_ ? 1 : 0);
      });
    },
  },
  200: {
    ten: "thiểm điện diện",
    ...KIN,
    // mặt nạ tia chớp: nền thép sẫm, một tia vàng gấp khúc từ trán xuống cằm
    them(c) {
      const a = giua(c);
      phu(c, -4, c.my + 4, (x, v) => {
        const gap = c.my - 1;
        const tam = v < gap ? 1.5 - (v + 4) * 0.6 : v === gap ? 0 : 2.5 - (v - gap) * 0.9;
        const chop = Math.abs(x - a - tam) < (v === gap ? 4 : v < gap ? 1.7 : 1.4);
        c.cham(x, v, chop ? GOLD : STEEL, chop ? 0 : 3);
      });
    },
  },
  201: {
    ten: "biên bức diện",
    ...KIN,
    // mặt nạ dơi: bóng dơi sẫm sải cánh ngang mắt, hai tai nhọn, mép cánh lượn, trên nền trăng trắng
    them(c) {
      const a = giua(c);
      phu(c, -4, c.my + 4, (x, v) => {
        const i = Math.floor(Math.abs(x - a));
        const tren = i < 1 ? -2 : i < 2 ? -4 : i < 3 ? -1 : -2;
        const duoi = i < 1 ? c.my : c.my - 1 - (i % 3 === 0 ? 2 : i % 3 === 1 ? 0 : 1);
        const doi = v >= tren && v <= duoi;
        c.cham(x, v, doi ? GRIP : WHITE, doi ? 3 : 0);
      });
    },
  },
  202: {
    ten: "lăng văn diện",
    ...KIN,
    // mặt nạ hề cung đình: lưới hình thoi đỏ và trắng xen nhau, đốm vàng ở giao điểm
    them(c) {
      const a = Math.floor(giua(c));
      phu(c, -4, c.my + 4, (x, v) => {
        const [p, q] = [x - a + v + 61, x - a - v + 61];
        const nut = p % 4 === 0 && q % 4 === 0;
        const do_ = (Math.floor(p / 4) + Math.floor(q / 4)) % 2;
        c.cham(x, v, nut ? GOLD : do_ ? LIP : WHITE, nut ? 0 : do_ ? 1 : 0);
      });
    },
  },
};
export const MA_MAT_LO_46 = Object.keys(MAT_LO_46).map(Number);

/** Phụ kiện 183-186: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_46 = {
  // chuột lang nước thân tròn mõm vuông trắng, đội quả cam màu phụ
  183: {
    ten: "Tiểu thuỷ đồn",
    id: "acc_chuot_lang",
    ve: conBenChan(
      [
        "..........ss....",
        ".........ksskk..",
        "........kkkkkk..",
        ".kkkkkkkmmmmmmk.",
        "kmmmmmmmmmkmmmmk",
        "kmmmmmmmmmmmmwwk",
        "kmmmmmmmmmmmmwkk",
        "kmmmmmmmmmkkkkk.",
        "kmmmmmmmmmk.....",
        ".kmkkkkkmmk.....",
        ".kmk...kmk......",
        ".kkk...kkk......",
      ],
      [
        "..........ss....",
        ".........ksskk..",
        "........kkkkkk..",
        ".kkkkkkkmmmmmmk.",
        "kmmmmmmmmmkmmmmk",
        "kmmmmmmmmmmmmwwk",
        "kmmmmmmmmmmmmwkk",
        "kmmmmmmmmmkkkkk.",
        "kmmmmmmmmmk.....",
        ".kkmmkkmmkk.....",
        "..kmk.kmk.......",
        "..kkk.kkk.......",
      ],
    ),
  },
  // thú ăn kiến mõm dài, vai vệt trắng, đuôi xù màu phụ dựng lên hạ xuống
  184: {
    ten: "Tiểu thực nghĩ",
    id: "acc_an_kien",
    ve: conBenChan(
      [
        "................",
        ".kk.............",
        "kssk..kkkk......",
        "ksssskmmmmkkk...",
        "ksssmmmmmmmmkmk.",
        "kssmmmmwwmmmmmmk",
        ".kkmmmwwmmmkkkmk",
        "...kmmmmmmk...kk",
        "...kmkkkkmk.....",
        "...kmk..kmk.....",
        "...kkk..kkk.....",
      ],
      [
        "................",
        "................",
        ".kkkkkkkkk......",
        "kssssmmmmmkkk...",
        "ksssmmmmmmmmkmk.",
        "kssmmmmwwmmmmmmk",
        ".kkmmmwwmmmkkkmk",
        "...kmmmmmmk..kk.",
        "...kkmmkmmk.....",
        "....kmkkmk......",
        "....kkkkkk......",
      ],
    ),
  },
  // bò rừng bướu cao dốc xuống mông, bờm vai màu phụ, sừng trắng vểnh, gật đầu
  185: {
    ten: "Tiểu dã ngưu",
    id: "acc_bo_rung",
    ve: conBenChan(
      [
        "......kkkk......",
        ".....kssssk.....",
        "..kkkssssssk...w",
        ".kmmmmssssssk.kw",
        "kmmmmmssssssskwk",
        "kmmmmmsssssssssk",
        ".kmmmmsssssskwsk",
        ".kmmmmmsssssssmk",
        ".kmmmkmmsssssskk",
        ".kmmk..kmmkkssk.",
        ".kmmk..kmmk.kk..",
        ".kkkk..kkkk.....",
      ],
      [
        "................",
        "......kkkk......",
        ".....kssssk.....",
        "..kkkssssssk...w",
        ".kmmmmssssssk.kw",
        "kmmmmmssssssskwk",
        "kmmmmmsssssssssk",
        ".kmmmmsssssskwsk",
        ".kmmmmmsssssssmk",
        ".kmmmkmmsssssskk",
        "..kmmkkkmmkkssk.",
        "..kkkk.kkkk.kk..",
      ],
    ),
  },
  // chim mỏ lớn bay cạnh đầu: mỏ màu phụ dài, yếm trắng, vỗ cánh
  186: {
    ten: "Tiểu cự chuỷ",
    id: "acc_chim_mo_lon",
    ve(c) {
      const { S, J, k, phat, cham } = c;
      const h =
        phat > 0
          ? [
              "kk..........",
              "kmk..kkk....",
              "kmmkkmmmkkk.",
              "kmmmmmkwsssk",
              ".kmmmmwwsssk",
              "..kmmmwwkksk",
              "..kmmmmk..k.",
              ".kmmmkk.....",
              "kmmkk.......",
              "kkk.........",
            ]
          : [
              ".....kkk....",
              "...kkmmmkkk.",
              "..kmmmkwsssk",
              "..kmmmwwsssk",
              ".kmmmwwwkksk",
              ".kmmmmmk..k.",
              "kmmmmkk.....",
              "kmmkmk......",
              "kkkmmk......",
              "..kkk.......",
            ];
      const x = canhDau(S, J, k, benBay(J, 1), 12);
      dong(cham, S, moRaNgoai(J, h, x), MAU_PK, x, Math.max(2, J.headAnchor.y - 7 * k), 300);
      return 0;
    },
  },
};
export const PHU_KIEN_46_MAU = {
  183: [0xa87850, 0xf09030],
  184: [0xb0a8b0, 0x40303c],
  185: [0xb07038, 0x402418],
  186: [0x202838, 0xf0a030],
};
export const MA_PHU_KIEN_46 = Object.keys(PHU_KIEN_46);

const DO = { chan: "khong", mau_chan: SUB, tua: SUB };
/** Ngoại hình vũ khí 188-191: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_46 = {
  // ống tiêm: kim thép mảnh, đầu nối màu phụ, thuốc màu chính trong ống trắng, tay đẩy màu phụ
  188: {
    ten: "Châm đồng",
    id: "ws_ong_tiem",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const [g, a] = [dai - t, Math.abs(s)];
      const n = dai * 0.28;
      if (g < n) return a < 1 ? [STEEL, 0] : null;
      if (g < n + 1.5) return a < 2 ? [SUB, 0] : null;
      if (t < 2) return a < 4 ? [SUB, s < 0 ? 0 : 1] : null;
      return a < 3 ? [t > dai * 0.36 ? MAIN : WHITE, s < 0 ? 0 : 1] : null;
    },
  },
  // cà vạt: nút thắt màu phụ phía tay, thân loe dần, chót nhọn, sọc chéo màu phụ
  189: {
    ten: "Lĩnh đới",
    id: "ws_ca_vat",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const [g, a] = [dai - t, Math.abs(s)];
      if (t < 2.6) return a < 3 - t * 0.4 ? [SUB, s < 0 ? 0 : 1] : null;
      if (a >= Math.min(0.5 + g * 0.8, 4.6 - (g - 4) * 0.32)) return null;
      return [(g + s + 20) % 5 < 1.8 ? SUB : MAIN, s < 0 ? 0 : 1];
    },
  },
  // chân nhái: phiến loe rộng về chót có khía đuôi cá, hai gân sẫm, túi xỏ chân màu phụ
  190: {
    ten: "Áp chưởng",
    id: "ws_chan_nhai",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const [g, a] = [dai - t, Math.abs(s)];
      if (t < dai * 0.3) return a < 3 ? [SUB, s < 0 ? 0 : 1] : null;
      if (a >= 5.4 - g * 0.28 || g < 2 - a * 0.7) return null;
      return [MAIN, a >= 1 && a < 2 ? 2 : s < 0 ? 0 : 1];
    },
  },
  // phích cắm: hai chấu thép song song, thân màu chính bè, vành màu phụ, dây điện
  191: {
    ten: "Điện sáp",
    id: "ws_phich_cam",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const [g, a] = [dai - t, Math.abs(s)];
      const n = dai * 0.32;
      if (g < n) return a >= 1 && a < 3.4 ? [STEEL, s < 0 ? 0 : 1] : null;
      if (g < n + 1.6) return a < 5 ? [SUB, s < 0 ? 0 : 1] : null;
      if (g < n + 5.4) return a < 5 - (g - n - 1.6) * 0.6 ? [MAIN, s < 0 ? 0 : 1] : null;
      return a < 1.5 ? [t % 3 < 1 ? SUB : MAIN, 1] : null;
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_46_MAU = {
  188: [0x60c870, 0x5070b0],
  189: [0xb03848, 0xf0c050],
  190: [0x38a8b0, 0x384058],
  191: [0xe8e0d0, 0xd06048],
};
export const MA_KIEM_LO_46 = Object.keys(KIEM_LO_46);
