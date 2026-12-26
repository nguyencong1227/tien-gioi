// Trang phục đợt ba mươi tư (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 151-154, mũ 106-108, áo choàng 69-70. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-33.mjs`; món nào người dùng tick thì mới nối vào gói.
import { RAMP } from "./layers.mjs";
import { dongNho } from "./trang-phuc-13.mjs";
import { tranh } from "./trang-phuc-14.mjs";
import { B, hinhThu, hinhVat } from "./trang-phuc-15.mjs";
import { vat, vatNu } from "./trang-phuc-2.mjs";

const { MAIN, SUB, WHITE, GRIP } = RAMP;
const TAY = {
  nam: { sleeve: { len: 0.92, flare: 2 }, skirt: vat(2.2) },
  nu: { sleeve: { len: 0.94, flare: 2.6 }, skirt: vatNu(3) },
};
const AO = { collar: "cheo", belt: true, chua_mep: true, hem: true, cuff: true, ...TAY };

export const OUTFITS_TP34 = {
  // khủng long con nhìn nghiêng: hàm răng trắng, gai lưng vàng, bụng trắng, đuôi dài
  151: {
    ten: "Tiểu khủng long bào",
    id: "outfit_khung_long",
    cho: "chung",
    ...AO,
    ve: hinhThu(
      [
        "..ssssg......",
        ".skssSSg.....",
        ".ssssSS......",
        ".wwwsSSg.....",
        "...ssSS......",
        "..sssSSSg....",
        ".s.wsssSS....",
        "...wwssSSg...",
        "...wwssSSS..S",
        "...wwssSSSSSS",
        "....sssSSSSS.",
        "....ss..SS...",
        "...sss.SSS...",
      ],
      2,
    ),
  },
  // bọ hung một sừng nhìn từ trên xuống: sừng chẻ đôi, sáu chân, cánh giáp chấm vàng có khe giữa
  152: {
    ten: "Độc giác tiên bào",
    id: "outfit_bo_hung",
    cho: "nam",
    ...AO,
    ve: hinhVat(
      [
        "....s...S....",
        ".....s.S.....",
        "......s......",
        ".k...ssS...k.",
        "..k.sssSS.k..",
        "...ksssSSk...",
        "...kkkkkkk...",
        "...sssDSSS...",
        ".kssgsDSgSSk.",
        "k..sssDSSS..k",
        ".kssgsDSgSSk.",
        "k..sssDSSS..k",
        "....ssDSS....",
        ".....sDS.....",
      ],
      1,
    ),
  },
  // lát cam tròn: vỏ màu phụ, vành cùi trắng, múi chia nan quạt
  153: {
    ten: "Cam quất quần",
    id: "outfit_lat_cam",
    cho: "nu",
    ...AO,
    ve: hinhVat(
      [
        "....SSSSS....",
        "..SSwwwwwSS..",
        ".SwsswswsswS.",
        ".SwssswssswS.",
        "SwwsswswsswwS",
        "SwswwswswwswS",
        "SwssswwwssswS",
        "SwswwswswwswS",
        "SwwsswswsswwS",
        ".SwssswssswS.",
        ".SwsswswsswS.",
        "..SSwwwwwSS..",
        "....SSSSS....",
      ],
      1,
    ),
  },
  // lười con treo mình dưới cành: hai tay móc cành, mặt trắng quầng mắt sẫm, bụng sáng
  154: {
    ten: "Thụ lãn bào",
    id: "outfit_luoi",
    cho: "chung",
    ...AO,
    ve: hinhVat(
      [
        ".sss.....SSS.",
        "bbssbbbbbSSbb",
        ".bssbbbbbSSb.",
        "..ss.....SS..",
        "..sssssssSS..",
        "..sswwwwwSS..",
        "..swkkwkkwS..",
        "..swwwkwwwS..",
        "..sswwwwwSS..",
        "..ssssssSSS..",
        "..ssDDDDDSS..",
        "...sDDDDDS...",
        "...sssssSS...",
        "...kss.SSk...",
      ],
      1,
    ),
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP34_MAU = {
  151: [0x5c5088, 0x58b070],
  152: [0x4c6c50, 0x8c4c30],
  153: [0x5c8c5c, 0xf08c28],
  154: [0x4c7c84, 0xa88460],
};

export const MU_TP34 = {
  // lều trại: vải chính sọc nhạt, diềm và cờ màu phụ, cửa lều mở tối phía trước
  106: {
    ten: "Trướng bồng mạo",
    id: "hat_leu_trai",
    cho: "chung",
    ve({ R, cx, ngang, sau, Y, khoi, nho }) {
      khoi(-2.08, -0.74, (t) => R * (0.12 + 1.12 * t), MAIN, 50, 5, {
        sac: (u) => (Math.abs(Math.abs(u) - 0.45) < 0.13 ? 2 : u < 0 ? 0 : 1),
      });
      khoi(-1.04, -0.74, () => R * 1.24, SUB, 51, 6);
      const x = Math.round(cx);
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 4 - j; i++)
          nho.push([x + (sau ? -i - 1 : i), Y(-2.08) - 2 + j, SUB, j]);
      nho.push([x, Y(-2.08), SUB, 2]);
      if (sau) return;
      khoi(-1.4, -0.74, (t) => R * (0.12 + 0.2 * t), GRIP, 53, 7, {
        lech: () => (ngang ? R * 0.42 : 0),
        sac: () => 3,
      });
    },
  },
  // thùng gỗ: thanh ghép phình giữa, hai đai màu phụ, nắp lõm trên đỉnh
  107: {
    ten: "Mộc dũng mạo",
    id: "hat_thung_go",
    cho: "nam",
    ve({ R, cx, ngang, sau, Y, khoi, nho }) {
      const be = (v) => R * (0.94 + 0.24 * Math.sin((Math.PI * (v + 2.2)) / 1.46));
      khoi(-2.2, -0.74, (t) => be(-2.2 + 1.46 * t), MAIN, 50, 5, {
        sac: (u) => (Math.abs(Math.abs(u) - 0.36) < 0.09 ? 2 : u < -0.36 ? 0 : 1),
      });
      khoi(-1.83, -1.83, () => be(-1.83), SUB, 51, 6);
      khoi(-1.05, -1.05, () => be(-1.05), SUB, 52, 6);
      // trước có vòi rót giữa hai đai, sau lưng chỉ còn một mắt gỗ
      const c = Math.round(cx + (ngang ? R * 0.4 : 0));
      const y = Y(-1.44);
      if (sau) for (const i of [0, 1]) nho.push([c + 1 + i, y, GRIP, 2]);
      else
        for (const [i, j, r, s] of [
          [-1, 0, GRIP, 3],
          [0, 0, GRIP, 3],
          [-1, 1, GRIP, 3],
          [0, 1, SUB, 0],
        ])
          nho.push([c + i, y + j, r, s]);
    },
  },
  // đôi anh đào: hai quả tròn màu chính có vệt sáng, cuống chụm và một lá màu phụ
  108: {
    ten: "Anh đào mạo",
    id: "hat_doi_anh_dao",
    cho: "nu",
    ve({ R, cx, sau, Y, khoi, nho }) {
      const tron = (r) => (t) =>
        R * r * Math.sqrt(Math.max(0.15, 1 - (1 - Math.min(1, t * 1.5)) ** 2));
      for (const s of [-1, 1])
        khoi(-2.5, -1.6, () => 1, GRIP, 53, 4, { lech: (t) => s * R * 0.6 * t, sac: () => 1 });
      khoi(-1.8, -0.74, tron(0.66), MAIN, 50, 5, { lech: () => -R * 0.6 });
      khoi(-1.8, -0.74, tron(0.66), MAIN, 51, 5, { lech: () => R * 0.6 });
      khoi(-2.56, -2.1, (t) => R * (0.16 + 0.42 * Math.sin(Math.PI * t)), SUB, 52, 6, {
        lech: () => R * 0.46,
      });
      for (const s of [-1, 1]) {
        const x = Math.round(cx + s * R * 0.6 - 2 + (sau ? 2 : 0));
        for (const [i, j] of [
          [0, 0],
          [1, 0],
          [0, 1],
        ])
          nho.push([x + i, Y(-1.5) + j, WHITE, 0]);
      }
    },
  },
};
export const MU_TP34_MAU = {
  106: [0xf0e4c8, 0xd84c3c],
  107: [0xa8703c, 0x8ca0b4],
  108: [0xd83048, 0x58a848],
};

export const CHOANG_TP34 = {
  // hai rìu chiến bắt chéo: lưỡi trắng, cán gỗ, dây màu phụ buộc ở chỗ giao
  69: {
    ten: "Song phủ phi phong",
    id: "cloak_song_riu",
    cho: "nam",
    dai: 0.04,
    xoe: 5.6,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        "W...bb....bb...W",
        "Ww..sbb..bbs..wW",
        "WwwwwsbbbbswwwwW",
        "WwwwwwsbbswwwwwW",
        "Wwwww..bb..wwwwW",
        "Www...bbbb...wwW",
        "......sSSs......",
        ".....bsSSsb.....",
        "....bbb..bbb....",
        "...bbb....bbb...",
        "..bbb......bbb..",
        ".bbb........bbb.",
        ".sb..........bs.",
        "ss............ss",
      ],
      8,
      (_y0, _cao, day) => day - 15,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
  // ba thiên đăng bay lên: chụp đèn màu phụ, ruột vàng, ngọn sáng trắng
  70: {
    ten: "Thiên đăng phi phong",
    id: "cloak_thien_dang",
    cho: "nu",
    dai: 0.04,
    xoe: 5.6,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        "....ssss........",
        "...ssssSS.......",
        "..ssgggsSS......",
        "..sggwggSS......",
        "..sggwggSS.ssS..",
        "..ssgggsSS.sssS.",
        "...sgggSS.sggsSS",
        "....bbbb..sgwgSS",
        ".....gg...sggsSS",
        ".ssS.......sgSS.",
        "sssSS......bbb..",
        "sgwgS.......g...",
        "sggSS...........",
        ".bbb............",
      ],
      8,
      (_y0, _cao, day) => day - 15,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
};
export const CHOANG_TP34_MAU = { 69: [0x5c3434, 0xd8a040], 70: [0x2c3464, 0xe86c50] };

export const MA_OUTFIT_TP34 = Object.keys(OUTFITS_TP34);
export const MA_MU_TP34 = Object.keys(MU_TP34);
export const MA_CHOANG_TP34 = Object.keys(CHOANG_TP34);
