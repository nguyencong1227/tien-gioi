// Trang phục đợt ba mươi chín (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 171-174, mũ 121-123, áo choàng 79-80. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-38.mjs`; món nào người dùng tick thì mới nối vào gói.
import { RAMP } from "./layers.mjs";
import { tranh } from "./trang-phuc-14.mjs";
import { hinhVat } from "./trang-phuc-15.mjs";
import { vat, vatNu } from "./trang-phuc-2.mjs";

const { GOLD, GRIP, MAIN, SUB, WHITE } = RAMP;
const TAY = {
  nam: { sleeve: { len: 0.92, flare: 2 }, skirt: vat(2.2) },
  nu: { sleeve: { len: 0.94, flare: 2.6 }, skirt: vatNu(3) },
};
const AO = { collar: "cheo", belt: true, chua_mep: true, hem: true, cuff: true, ...TAY };

export const OUTFITS_TP39 = {
  // ấm trà màu phụ: vòi trái, quai phải, đai trắng điểm vàng, núm và đế vàng, làn hơi trắng
  171: {
    ten: "Trà hồ bào",
    id: "outfit_am_tra",
    cho: "nam",
    ...AO,
    ve: hinhVat(
      [
        "......w......",
        ".....w.......",
        "......w......",
        "......g......",
        "....sssSS....",
        "s..sssssSS.SS",
        "ssssssssSSS.S",
        ".sswwwwwwwW.S",
        "..swgwwgwwWSS",
        "..sswwwwwWSS.",
        "...sssssSS...",
        "...GgggggG...",
      ],
      1,
    ),
  },
  // ly trà sữa: nắp vòm màu phụ, ống hút vàng, lớp kem trắng chảy xuống trà nâu, trân châu sẫm dưới đáy
  172: {
    ten: "Nãi trà quần",
    id: "outfit_tra_sua",
    cho: "nu",
    ...AO,
    ve: hinhVat(
      [
        ".......gG....",
        "......gG.....",
        "....sgGsS....",
        "...sssssSS...",
        "..sssssssSS..",
        ".wwwwwwwwwWW.",
        "..wwwwwwwWW..",
        "..wbwwbbwbW..",
        "..wbbwbbbbW..",
        "..wbbbbbbbW..",
        "...wbbbbbW...",
        "...wkbkbkW...",
        "...wbkbkbW...",
        "....WWWWW....",
      ],
      1,
    ),
  },
  // ong mật nhìn từ trên: mình vàng sọc sẫm, hai cặp cánh trắng viền màu phụ, đuôi nhọn
  173: {
    ten: "Mật phong bào",
    id: "outfit_ong_mat",
    cho: "chung",
    ...AO,
    ve: hinhVat(
      [
        "...k.....k...",
        "....k...k....",
        "....ggggG....",
        "....gkgkG....",
        ".sswgggGGwss.",
        "swwwkkkkkwwws",
        "swwwgggGGwwws",
        ".swwkkkkkwws.",
        "..ssgggGGss..",
        "....kkkkk....",
        "....ggGGG....",
        ".....kkk.....",
        "......k......",
      ],
      1,
    ),
  },
  // người tuyết đội mũ đen băng màu phụ, mũi cà rốt vàng, khăn quàng, hai cúc áo
  174: {
    ten: "Tuyết nhân bào",
    id: "outfit_nguoi_tuyet",
    cho: "chung",
    ...AO,
    ve: hinhVat(
      [
        "....kkkkk....",
        "....kkkkk....",
        "....sssss....",
        "..kkkkkkkkk..",
        "...wwwwwWW...",
        "...wkwwwkW...",
        "...wwwggGW...",
        "....wwwwW....",
        "...sssssSS...",
        "..wwwwsSwWW..",
        ".wwwwwsSwwWW.",
        ".wwwkwwwwwWW.",
        ".wwwwwwwwwWW.",
        "..wwkwwwwWW..",
      ],
      1,
    ),
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP39_MAU = {
  171: [0x486848, 0x3868b0],
  172: [0x8878b8, 0xf090a8],
  173: [0x6c8c50, 0x90b8e0],
  174: [0x4878a8, 0xd84848],
};

export const MU_TP39 = {
  // vọng lâu: thân đá màu chính xếp gạch, ba ụ tường răng, đai màu phụ, cửa sổ sẫm
  121: {
    ten: "Vọng lâu mạo",
    id: "hat_vong_lau",
    cho: "nam",
    ve({ R, cx, Y, khoi, nho }) {
      const y0 = Y(-1.74);
      khoi(-1.74, -0.72, (t) => R * (1.02 + 0.22 * t * t), MAIN, 50, 5, {
        sac: (u, _t, x, y) =>
          (y - y0) % 3 === 1 || (x + ((y - y0) % 6 > 2 ? 2 : 0) + 400) % 6 === 0
            ? 2
            : u > 0.5
              ? 1
              : 0,
      });
      for (const i of [-1, 0, 1])
        khoi(-2.38, -1.78, () => R * 0.32, MAIN, 52 + i, 5, {
          lech: () => R * 0.96 * i,
          sac: () => 0,
        });
      khoi(-1.78, -1.78, () => R * 1.22, SUB, 54, 6);
      // cửa sổ vòm là chi tiết rời, dời theo góc chéo
      for (let y = Y(-1.5); y <= Y(-1.02); y++)
        for (const i of [-1, 0, 1])
          if (i === 0 || y > Y(-1.5)) nho.push([Math.round(cx) + i, y, GRIP, 3]);
    },
  },
  // chao đèn: hình thang màu chính xếp nếp dọc, viền vàng trên dưới, hạt cườm màu phụ
  122: {
    ten: "Đăng tráo mạo",
    id: "hat_chao_den",
    cho: "nu",
    ve({ R, cx, Y, khoi, nho }) {
      khoi(-2.24, -0.96, (t) => R * (0.62 + 0.68 * t), MAIN, 50, 5, {
        sac: (u) => (Math.floor((u + 1) * 3.5) % 2 ? 2 : 0),
      });
      khoi(-2.4, -2.24, () => R * 0.68, GOLD, 51, 6);
      khoi(-0.94, -0.74, () => R * 1.36, GOLD, 52, 6, { sac: () => 0 });
      for (const i of [-1, -0.5, 0, 0.5, 1]) nho.push([Math.round(cx + R * i), Y(-0.84), SUB, 0]);
    },
  },
  // cốc bọt: thân màu chính, bọt trắng phồng trào một bên, quai màu phụ
  123: {
    ten: "Phao mạt bôi mạo",
    id: "hat_coc_bot",
    cho: "chung",
    ve({ R, cx, Y, sau, khoi, nho }) {
      const s = sau ? -1 : 1;
      khoi(-1.86, -0.72, () => R * 1.04, MAIN, 50, 5, {
        sac: (u) => (Math.abs(Math.abs(u) - 0.4) < 0.14 ? 0 : u > 0.6 ? 2 : 1),
      });
      khoi(
        -2.36,
        -1.76,
        (t) => R * (0.8 + 0.42 * Math.sin(Math.PI * Math.min(1, 0.2 + t * 0.6))),
        WHITE,
        51,
        6,
        { sac: (u, t) => (u > 0.4 || t > 0.8 ? 1 : 0) },
      );
      // quai đặc có lỗ là chấm sẫm: quai rỗng một nét thì viền nuốt hết màu
      khoi(-1.66, -0.84, (t) => R * (t < 0.15 || t > 0.85 ? 0.42 : 0.52), SUB, 53, 4, {
        lech: () => s * R * 1.2,
        sac: () => 0,
      });
      for (let y = Y(-1.42); y <= Y(-1.12); y++)
        nho.push([Math.round(cx + s * R * 1.32 - 0.5), y, GRIP, 3]);
      // giọt bọt trào
      for (let y = Y(-1.7); y <= Y(-1.3); y++)
        for (const i of [0, 1]) nho.push([Math.round(cx - s * R * 0.5) + i, y, WHITE, i]);
    },
  },
};
export const MU_TP39_MAU = {
  121: [0x98a0b0, 0xc84848],
  122: [0xf0b8a0, 0xd85878],
  123: [0xe0a030, 0x5878b0],
};

export const CHOANG_TP39 = {
  // đồng tiền vàng lỗ vuông, gờ mép sẫm, bốn nét chạm quanh lỗ, dây màu phụ xỏ trên dưới
  79: {
    ten: "Cổ tiền phi phong",
    id: "cloak_dong_tien",
    cho: "nam",
    dai: 0.04,
    xoe: 5.6,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        ".......ss.......",
        ".....GGssGG.....",
        "...GGggggggGG...",
        "..GggbbbbbbggG..",
        "..GggggggggggG..",
        ".GgbgGGGGGGgbgG.",
        ".GgbgG....GgbgG.",
        ".GgbgG....GgbgG.",
        ".GgbgG....GgbgG.",
        ".GgbgGGGGGGgbgG.",
        "..GggggggggggG..",
        "..GggbbbbbbggG..",
        "...GGggggggGG...",
        ".....GGssGG.....",
        ".......ss.......",
      ],
      8,
      (_y0, _cao, day) => day - 15,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
  // giỏ mây đan đầy hoa trắng và hoa màu phụ nhuỵ vàng, quai cong
  80: {
    ten: "Hoa lam phi phong",
    id: "cloak_gio_hoa",
    cho: "nu",
    dai: 0.04,
    xoe: 5.6,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        "......bbbb......",
        "....bb....bb....",
        "...b........b...",
        "...b.ww..ss.b...",
        "..b.wwwwssww.b..",
        "..bwwgwwsgswgb..",
        "..wwwwwgwsswwww.",
        ".sswgwwwgwwwgws.",
        ".bbbbbbbbbbbbbb.",
        ".DbDbDbDbDbDbDb.",
        ".bDbDbDbDbDbDbD.",
        "..DbDbDbDbDbDb..",
        "..bDbDbDbDbDbD..",
        "...bbbbbbbbbb...",
      ],
      8,
      (_y0, _cao, day) => day - 15,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
};
export const CHOANG_TP39_MAU = { 79: [0x3c5878, 0xd04848], 80: [0x70a078, 0xe87898] };

export const MA_OUTFIT_TP39 = Object.keys(OUTFITS_TP39);
export const MA_MU_TP39 = Object.keys(MU_TP39);
export const MA_CHOANG_TP39 = Object.keys(CHOANG_TP39);
