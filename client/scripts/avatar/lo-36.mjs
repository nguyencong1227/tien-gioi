// Lô ngoại hình ba mươi sáu (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 161-164, mặt 159-162, phụ kiện 143-146, ngoại hình vũ khí 148-151. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và bút vẽ với `lo-35.mjs`; món nào người dùng tick thì mới nối vào gói.
import { benBay, canhDau } from "./ben-mon.mjs";
import { RAMP } from "./layers.mjs";
import { dong } from "./lo-13.mjs";
import { kieu } from "./lo-14.mjs";
import { conBenChan, KIN, MAU_PK, phu } from "./lo-31.mjs";
import { satMat } from "./lo-32.mjs";

const { LIP, MAIN, SUB, GOLD, WHITE, GRIP } = RAMP;

const BAP_RANG = [
  "......wg.gw......",
  "....gwwGwwgwG....",
  "...wGwwgwwGwgw...",
  "..gwwGwwwgwwGwg..",
  "..sswwsswwsswws..",
  "..sswwsswwsswws..",
  "...swwsswwsswS...",
  "...swwsswwsswS...",
  "....wwsswwssw....",
  "....wwsswwssw....",
  "....hhhhhhhhh....",
];
const CUP = [
  "...ggggggggGGG...",
  "..g.ggwgggGGG.G..",
  ".g..ggwgggGGG..G.",
  ".g..gwgsgGGGG..G.",
  "..g.ggsssgGGG.G..",
  "....gggsgggGG....",
  ".....ggggGGG.....",
  ".......ggG.......",
  "........g........",
  ".......ggG.......",
  "..hhssssssSSShh..",
  "..hsssssssSSSSh..",
  "..hhhhhhhhhhhhh..",
];
const BANH_KEP = [
  ".....ggggwgg.....",
  "...gwggggggwgg...",
  "..ggggwgggggggG..",
  "..ggggggggggGGG..",
  ".wwwwwwwwwwwwwww.",
  ".ssswsssswssswss.",
  "..kkkkkkkkkkkkk..",
  "..kkkkkkkkkkkkk..",
  "..gggggggggggGG..",
  "...ggggggggGGG...",
  "....hhhhhhhhh....",
];
const DAU_CHUOT = [
  ".sssss.....sssss.",
  "ssssSss...ssssSSs",
  "sswwsss...sswwSSs",
  "sswwwssssssswwwSs",
  "sssswssssssswssSs",
  ".ssssssssssssSSs.",
  "...ssksssssksS...",
  "...ssksssssksS...",
  "...sssswwwsssS...",
  "....ssswkwssS....",
  "..hhhsswwwsShhh..",
  "..hhhhhhhhhhhhh..",
];
// nhìn sau lưng: hai tai tròn và gáy trơn
const DAU_CHUOT_SAU = [
  ".sssss.....sssss.",
  "ssssSss...ssssSSs",
  "sssssss...ssssSSs",
  "sssssssssssssssSs",
  "ssssssssssssssSSs",
  ".ssssssssssssSSs.",
  "...ssssssssssS...",
  "...ssssssssssS...",
  "...sssssssssSS...",
  "....ssssssSSS....",
  "..hhhsssssSShhh..",
  "..hhhhhhhhhhhhh..",
];
export const TOC_LO_36 = {
  // hộp bắp rang: hộp sọc màu dây xen trắng, bắp nở trắng vàng trào lên
  161: { ten: "bạo mễ kế", lien_khoi: true, bop_xa: 0.86, cho: "nu", dai: 2.2, rong: 1.0, mai: "thua", mai_ben: 1.3, ...kieu(BAP_RANG, -0.72) }, // prettier-ignore
  // cúp vàng hai quai, ngôi sao và đế màu dây
  162: { ten: "kim bôi kế", lien_khoi: true, bop_xa: 0.86, cho: "nam", dai: 1.6, rong: 1.0, mai: "vuot", mai_ben: 1.0, ...kieu(CUP, -0.72) }, // prettier-ignore
  // bánh mì kẹp: hai nửa bánh vàng rắc mè, xà lách trắng, lát cà màu dây, thịt sẫm
  163: { ten: "hán bảo kế", lien_khoi: true, bop_xa: 0.86, cho: "nu", dai: 2.0, rong: 1.0, mai: "ngoi", mai_ben: 1.4, ...kieu(BANH_KEP, -0.72) }, // prettier-ignore
  // đầu chuột tai tròn to màu dây, lòng tai và mõm trắng
  164: { ten: "linh thử kế", lien_khoi: true, bop_xa: 0.86, cho: "nam", dai: 1.5, rong: 1.0, mai: "lech", mai_ben: 1.0, ...kieu(DAU_CHUOT, -0.72, DAU_CHUOT_SAU) }, // prettier-ignore
};
export const MA_TOC_LO_36 = Object.keys(TOC_LO_36).map(Number);

const du = (a, b) => ((a % b) + b) % b;
/** Khuôn mặt 159-162: cùng trường với `MAT_LO_3`. */
export const MAT_LO_36 = {
  159: {
    ten: "nguyệt nha diện",
    ...KIN,
    // mặt nạ trăng khuyết: nửa trái là vành trăng vàng, nửa kia trời đêm sẫm điểm sao trắng
    them(c) {
      const a = Math.min(...c.giua);
      phu(c, -4, c.my + 4, (x, v) => {
        const d = Math.hypot(x - a - (c.ngang ? 5 : 3.4), (v - c.my / 2) * 0.8);
        const trang = d > (c.ngang ? 5 : 3.9) && x <= a + 1;
        const sao = !trang && du(v * 2 + x - a, 5) === 0 && !satMat(c, x, v);
        if (trang) c.cham(x, v, GOLD, d > 6 ? 1 : 0);
        else if (satMat(c, x, v)) c.cham(x, v, GOLD, 1);
        else c.cham(x, v, sao ? WHITE : GRIP, sao ? 0 : 3);
      });
    },
  },
  160: {
    ten: "thời chung diện",
    ...KIN,
    // mặt nạ đồng hồ: mặt số trắng, vành vàng, vạch giờ sẫm, kim dọc và kim ngang chụm ở giữa
    them(c) {
      const a = Math.min(...c.giua);
      const b = c.ngang ? a : a + 1;
      phu(c, -4, c.my + 4, (x, v) => {
        const vanh = v < -2 || v > c.my + 1 || Math.abs(x + 0.5 - c.ox) > c.nua(v) - 1;
        c.cham(x, v, vanh ? GOLD : WHITE, vanh ? 1 : 0);
      });
      for (let x = a; x <= b; x++) c.cham(x, -2, GRIP, 3);
      // nhìn ngang kim dọc trùng cột tròng mắt nên bắt đầu dưới mắt
      for (let v = c.ngang ? c.day + 1 : 1; v < c.my; v++) c.cham(a, v, GRIP, 3);
      for (let x = a; x <= b + 2; x++) c.cham(x, c.my - 1, GRIP, 3);
      c.cham(a, c.my - 1, LIP, 1);
      for (let x = a; x <= b; x++) c.cham(x, c.my + 1, GRIP, 3);
    },
  },
  161: {
    ten: "khúc kỳ diện",
    ...KIN,
    // mặt nạ bánh quy: nền vàng nướng, hạt sô-cô-la sẫm hai điểm rải lệch, mép sẫm hơn
    them(c) {
      const a = Math.min(...c.giua);
      phu(c, -4, c.my + 4, (x, v) => {
        const g = satMat(c, x, v);
        const hat =
          !g && du(v, 3) !== 1 && du(Math.floor((x - a) / 2) + Math.floor(v / 3) * 2, 3) === 0;
        const mep = v > c.my + 1 || Math.abs(x + 0.5 - c.ox) > c.nua(v) - 1;
        c.cham(x, v, hat ? GRIP : GOLD, hat ? (du(v, 3) ? 3 : 2) : g ? 0 : mep ? 2 : 1);
      });
    },
  },
  162: {
    ten: "hồng tước diện",
    ...KIN,
    // mặt nạ chim đỏ: đầu đỏ, mảng sẫm quanh mỏ, mỏ vàng nhọn xuống
    them(c) {
      const a = Math.min(...c.giua);
      const b = c.ngang ? a : a + 1;
      phu(c, -4, c.my + 4, (x, v) => {
        const xa = Math.max(a - x, x - b, 0);
        const g = satMat(c, x, v);
        const den = !g && v > 1 && xa < 4 - Math.abs(v - c.my + 1);
        c.cham(x, v, den ? GRIP : LIP, den ? 3 : g ? 0 : v < 0 && du(x - a, 3) === 0 ? 2 : 1);
      });
      for (let x = a - (c.ngang ? 0 : 1); x <= b + 1; x++) c.cham(x, c.my - 1, GOLD, 0);
      for (let x = a; x <= b; x++) c.cham(x, c.my, GOLD, 1);
    },
  },
};
export const MA_MAT_LO_36 = Object.keys(MAT_LO_36).map(Number);

/** Phụ kiện 143-146: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_36 = {
  // chồn hôi con, đuôi xù cong lên viền trắng, sọc trắng trên lưng
  143: {
    ten: "Tiểu xú dứu",
    id: "acc_chon_hoi_con",
    ve: conBenChan(
      [
        "..kkkk........",
        ".kwwwwk.......",
        "kwwnnwwk......",
        "kwnnnnwk..k...",
        "kwnkknwk.kwkk.",
        ".knk.kwwkwnnnk",
        "..k.knwwknwnnk",
        "...knnnnknnnwk",
        "...knnnnnkkkk.",
        "...knnnnnk....",
        "...knkkknk....",
        "...kk..kkk....",
      ],
      [
        "..............",
        "...kkkk.......",
        "..kwwwwk......",
        ".kwwnnwwk.....",
        ".kwnnnnwk.k...",
        ".kwnkknwkkwkk.",
        "..knkkwwkwnnnk",
        "....knwwknwnnk",
        "...knnnnknnnwk",
        "...knnnnnkkkk.",
        "...kknkknk....",
        "....kk..kk....",
      ],
    ),
  },
  // chuột túi mẹ, túi màu phụ có con ló đầu
  144: {
    ten: "Tiểu đại thử",
    id: "acc_chuot_tui",
    ve: conBenChan(
      [
        ".........k.k..",
        "........kmkmk.",
        "........kmkmk.",
        "........kmmmk.",
        "........kmkmmk",
        "........kmmmsk",
        ".......kmmkkk.",
        "......kmmmk...",
        ".....kmmsmmk..",
        "....kmmssskmk.",
        "....kmmswsk.k.",
        "k..kmmmssSk...",
        "mk.kmmmmsk....",
        ".kmmkmmmk.....",
        "..kk.kmkkk....",
        ".....kmmmmk...",
        "......kkkk....",
      ],
      [
        "..............",
        "..............",
        ".........k.k..",
        "........kmkmk.",
        "........kmkmk.",
        "........kmmmk.",
        "........kmkmmk",
        "........kmmmsk",
        ".......kmmkkk.",
        "......kmmmk...",
        ".....kmmsmmk..",
        "....kmmsssmmk.",
        "....kmmswskkk.",
        "k..kmmmssSk...",
        "mkkmmmmmsk....",
        ".kmmkkmkkkk...",
        "..kk.kmmmmk...",
      ],
    ),
  },
  // thú mỏ vịt, mỏ và chân màu phụ, đuôi dẹt to có vân ô
  145: {
    ten: "Áp chuỷ thú",
    id: "acc_thu_mo_vit",
    ve: conBenChan(
      [
        ".......kkkkk....",
        ".kkkk.kmmmmmk...",
        "knmnmkmmmmkmmk..",
        "kmnmnmmmmmmmsssk",
        "knmnmmmmmmmssssk",
        ".kmnmmmmmmmkkkk.",
        "..kkkmnnnmmk....",
        "....kskkksk.....",
        "....sss.sss.....",
      ],
      [
        "................",
        ".......kkkkk....",
        ".kkkk.kmmmmmk...",
        "knmnmkmmmmkmmk..",
        "kmnmnmmmmmmmsssk",
        "knmnmmmmmmmssssk",
        ".kmnmmmmmmmkkkk.",
        "..kkkmsnnmsk....",
        "....sss..sss....",
      ],
    ),
  },
  // đom đóm bay cạnh đầu, bụng sáng vàng, quầng sáng chớp theo nhịp
  146: {
    ten: "Tiểu huỳnh hoả",
    id: "acc_dom_dom",
    ve(c) {
      const { S, J, k, phat, cham } = c;
      const h =
        phat > 0
          ? [
              "g...www......",
              "...wwwww.k.k.",
              ".gg.wwwwkkk..",
              "ggggkkkkmmmk.",
              "gwwgGsskmkmk.",
              "ggggkkkkmmmk.",
              ".gg.....kkk..",
              "g...g........",
            ]
          : [
              ".............",
              ".........k.k.",
              "........kkk..",
              ".gg.kkkkmmmk.",
              "gwwgGsskmkmk.",
              ".gg.kkkkmmmk.",
              "...wwwwwkkk..",
              "...www.......",
            ];
      const x = canhDau(S, J, k, benBay(J, 1), 13);
      dong(cham, S, h, MAU_PK, x, Math.max(2, J.headAnchor.y - 5 * k), 300);
      return 0;
    },
  },
};
export const PHU_KIEN_36_MAU = {
  143: [0x2c2838, 0xe890a8],
  144: [0xc88850, 0xf0d0a0],
  145: [0x8c5c40, 0xe89830],
  146: [0x586098, 0xd85048],
};
export const MA_PHU_KIEN_36 = Object.keys(PHU_KIEN_36);

const DO = { chan: "khong", mau_chan: SUB, tua: SUB };
/** Ngoại hình vũ khí 148-151: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_36 = {
  // nĩa ăn khổng lồ: cán có khoen màu phụ, đầu bè ba răng
  148: {
    ten: "Tam xỉ thực xoa",
    id: "ws_nia_an",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const a = Math.abs(s);
      const g = t - (dai - 8);
      if (t > dai * 0.1 && t < dai * 0.26) return a < 1.8 ? [SUB, s < 0 ? 0 : 1] : null;
      if (g < 0) return a < 1.2 ? [MAIN, s < 0 ? 0 : 2] : null;
      if (g < 3) return a < Math.min(5.6, 1.6 + g * 2) ? [MAIN, s < 0 ? 0 : 1] : null;
      return a < 1 || (a > 3.2 && a < 5.6) ? [MAIN, s < 0 ? 0 : 1] : null;
    },
  },
  // đàn nhị: cần dài, hai trục vặn dây, bầu tròn vành màu phụ, mặt da trắng
  149: {
    ten: "Nhị hồ",
    id: "ws_dan_nhi",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const a = Math.abs(s);
      // bầu tròn: vành màu phụ, mặt da sáng (bầu vuông một màu thì thành cái xẻng)
      const r = Math.hypot(t - (dai - 3.6), s);
      if (r < 3.7) return r < 2 ? [WHITE, s < 0 ? 0 : 1] : [SUB, s < 0 ? 0 : 2];
      // hai trục vặn dây cùng một bên, cách xa nhau
      if ((Math.abs(t - dai * 0.12) < 0.6 || Math.abs(t - dai * 0.36) < 0.6) && s < 0 && s > -4)
        return [GOLD, s < -3 ? 0 : 1];
      return a < 1.2 ? [MAIN, s < 0 ? 0 : 1] : null;
    },
  },
  // xiên nướng: que gỗ nhọn, thịt màu chính xen rau màu phụ, đầu que ló ra
  150: {
    ten: "Khảo nhục xuyến",
    id: "ws_xien_nuong",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const a = Math.abs(s);
      // năm miếng bề ngang gần bằng nhau, chừa đầu que nhọn: hai đầu to giữa thắt thì thành cái nơ (M, N góp ý ở #3270)
      // miếng thịt dài hơn miếng ớt: dài bằng nhau thì xanh lấn thịt, trông như ống tre (N góp ý ở #3273)
      const u = (t / (dai - 2.6)) * 5.1;
      const i = u >= 5.1 ? 5 : Math.floor(u / 1.95) * 2 + (u % 1.95 >= 1.2 ? 1 : 0);
      if (i > 4) return a < 0.8 ? [GOLD, 0] : null;
      const w = i & 1 ? 2.2 : 2.9;
      if (a > w) return null;
      return [i & 1 ? SUB : MAIN, s < -w * 0.3 ? 0 : s > w * 0.4 ? 2 : 1];
    },
  },
  // nến lớn: đĩa hứng màu phụ, thân màu chính, sáp trắng chảy, ngọn lửa vàng
  151: {
    ten: "Long phụng chúc",
    id: "ws_nen_lon",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const a = Math.abs(s);
      const g = t - (dai - 4.6);
      if (g > 0) {
        const r = Math.min(g * 1.6 + 1, 4.6 - g + 0.4, 2.7);
        return a > r ? null : a < 0.7 && g < 2.6 ? [WHITE, 0] : [GOLD, s < 0 ? 0 : 1];
      }
      if (t < dai * 0.06) return a < 1.2 ? [SUB, s < 0 ? 0 : 1] : null;
      if (t < dai * 0.17) return a < 3.6 ? [SUB, s < 0 ? 0 : 1] : null;
      if (a > 2.4) return null;
      const sap = s < -1 ? 0.8 : s < 0.6 ? 1.8 : 0.6;
      return g > -sap ? [WHITE, s < 0 ? 0 : 1] : [MAIN, s < -0.9 ? 0 : s > 1.2 ? 2 : 1];
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_36_MAU = {
  148: [0xb0bccc, 0x4878c0],
  149: [0x9c5430, 0xc88040],
  150: [0xa85030, 0x68b048],
  151: [0xd83838, 0xd8a038],
};
export const MA_KIEM_LO_36 = Object.keys(KIEM_LO_36);
