// Trang phục đợt ba mươi lăm (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 155-158, mũ 109-111, áo choàng 71-72. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-34.mjs`; món nào người dùng tick thì mới nối vào gói.
import { RAMP } from "./layers.mjs";
import { tranh } from "./trang-phuc-14.mjs";
import { hinhThu, hinhVat } from "./trang-phuc-15.mjs";
import { vat, vatNu } from "./trang-phuc-2.mjs";

const { MAIN, SUB, WHITE, GRIP } = RAMP;
const TAY = {
  nam: { sleeve: { len: 0.92, flare: 2 }, skirt: vat(2.2) },
  nu: { sleeve: { len: 0.94, flare: 2.6 }, skirt: vatNu(3) },
};
const AO = { collar: "cheo", belt: true, chua_mep: true, hem: true, cuff: true, ...TAY };

export const OUTFITS_TP35 = {
  // cua đỏ nhìn trước: hai càng giơ cao, mắt cuống trắng, tám chân
  155: {
    ten: "Hoành hành bào",
    id: "outfit_cua",
    cho: "chung",
    ...AO,
    ve: hinhVat(
      [
        ".ss.......SS.",
        "ss.s.w.w.S.SS",
        "ssss.k.k.SSSS",
        ".ss..s.S..SS.",
        "..s.sssSS.S..",
        "..sssssssSS..",
        "..ssskkksSS..",
        "...sssssSS...",
        ".s.sDDDDDS.S.",
        "s.s.sDDDS.S.S",
        "s.s.s...S.S.S",
        "..s.......S..",
      ],
      2,
    ),
  },
  // bạch tuộc: đầu tròn có vệt sáng, hai mắt to, tua cuộn hai bên
  156: {
    ten: "Bát trảo bào",
    id: "outfit_bach_tuoc",
    cho: "nam",
    ...AO,
    ve: hinhVat(
      [
        "....sssSS....",
        "...swssssS...",
        "..swwssssSS..",
        "..swsssssSS..",
        "..swwssswwS..",
        "..swkssswkS..",
        "..ssssksssS..",
        "...ssssssS...",
        ".s.ssssssS.S.",
        "s.ss.sss.SS.S",
        "s.s..s.S..S.S",
        ".ss.s..S..SS.",
        "...ss...SS...",
      ],
      1,
    ),
  },
  // cây nấm: mũ màu phụ chấm trắng, vành sẫm, chân nấm trắng có mắt
  157: {
    ten: "Linh khuẩn quần",
    id: "outfit_nam",
    cho: "nu",
    ...AO,
    ve: hinhVat(
      [
        "....sssSS....",
        "..ssswwssSS..",
        ".sssswwsssSS.",
        ".wwsssssssSS.",
        "swwsswwsswwSS",
        "ssssswwsswwSS",
        ".DDDDDDDDDDD.",
        "....wwwwW....",
        "....wkwkW....",
        "....wwwwW....",
        "...wwwwwWW...",
        "...wwwwwWW...",
      ],
      2,
    ),
  },
  // cá voi nhìn nghiêng phun nước: bụng trắng có rãnh, đuôi chẻ vểnh lên
  158: {
    ten: "Kình ngư bào",
    id: "outfit_ca_voi",
    cho: "chung",
    ...AO,
    ve: hinhThu(
      [
        "..w.w........",
        ".w.w.w.......",
        "...w......S.S",
        "...w......SSS",
        "..ssss.....S.",
        ".ssssssS...S.",
        "ssssssssS.SS.",
        "skssssssssSS.",
        "ssssssssssSS.",
        "wwwwwssssSS..",
        ".wvwvwwsSS...",
        "..wwwwSSS....",
      ],
      2,
    ),
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP35_MAU = {
  155: [0x4c7088, 0xe05838],
  156: [0x486c54, 0xa860b8],
  157: [0x7c6ca8, 0xe04848],
  158: [0x8c5c48, 0x4888c8],
};

export const MU_TP35 = {
  // quả dứa: thân vàng mắt chéo, chùm lá nhọn màu phụ
  109: {
    ten: "Ba la mạo",
    id: "hat_qua_dua",
    cho: "chung",
    ve({ R, khoi }) {
      khoi(
        -1.86,
        -0.74,
        (t) => R * (0.78 + 0.4 * Math.min(0.9, Math.sin(Math.PI * Math.min(0.6, 0.12 + t * 0.62)))),
        MAIN,
        50,
        5,
        {
          sac: (u, _t, x, y) => ((x + y) % 4 === 0 || (x - y + 400) % 4 === 0 ? 2 : u < 0 ? 0 : 1),
        },
      );
      for (const s of [-1, 1])
        khoi(-2.3, -1.8, (t) => 1.1 + 1.1 * t, SUB, 52, 6, {
          lech: (t) => s * R * (0.72 - 0.5 * t),
          sac: () => (s < 0 ? 0 : 2),
        });
      khoi(-2.56, -1.8, (t) => 0.6 + 1.8 * t, SUB, 53, 7, { sac: () => 1 });
    },
  },
  // mũ nấm: tán tròn rộng chấm trắng, phiến nấm màu phụ dưới tán
  110: {
    ten: "Linh khuẩn mạo",
    id: "hat_cay_nam",
    cho: "nu",
    ve({ R, cx, ngang, sau, Y, khoi, nho }) {
      khoi(-1.02, -0.74, (t) => R * (1.3 - 0.14 * t), SUB, 51, 5, { sac: () => 2 });
      khoi(
        -2.36,
        -1.02,
        (t) => (R + 3.4) * Math.sqrt(1 - (1 - Math.min(1, t * 0.92 + 0.08)) ** 2),
        MAIN,
        50,
        6,
      );
      const x = Math.round(cx);
      const dom = sau
        ? [
            [-5, -1.4],
            [2, -1.96],
            [1, -1.3],
          ]
        : [
            [-3, -1.96],
            [3, -1.5],
            [-6, -1.36],
            [-1, -1.36],
          ];
      for (const [i, v] of ngang ? dom.slice(0, 3) : dom)
        for (const [a, b] of [
          [0, 0],
          [1, 0],
          [0, 1],
          [1, 1],
        ])
          nho.push([x + i + a, Y(v) + b, WHITE, a && b ? 1 : 0]);
    },
  },
  // tổ ong: bốn vành mật xếp chồng, cửa tổ tối phía trước, mật chảy từ chóp
  111: {
    ten: "Phong sào mạo",
    id: "hat_to_ong",
    cho: "nam",
    ve({ R, cx, ngang, sau, Y, khoi, nho }) {
      // thân vòm trơn, ngấn sẫm cứ ba hàng một vành: nhiều khối xếp bậc thì trông như cái bát úp
      const y0 = Y(-2.4);
      khoi(
        -2.4,
        -0.74,
        (t) => R * (0.42 + 0.78 * Math.sin((Math.PI / 2) * Math.min(1, t * 1.25))),
        MAIN,
        50,
        5,
        {
          sac: (u, _t, _x, y) => ((y - y0) % 3 === 2 ? 2 : u < -0.1 ? 0 : 1),
        },
      );
      const c = Math.round(cx + (ngang ? R * 0.42 : 0));
      if (!sau)
        for (const [i, j] of [
          [-1, 0],
          [0, 0],
          [-2, 1],
          [-1, 1],
          [0, 1],
          [1, 1],
          [-2, 2],
          [-1, 2],
          [0, 2],
          [1, 2],
        ])
          nho.push([c + i, Y(-1.32) + j, GRIP, 3]);
      // mật màu phụ chảy từ chóp, năm dòng dài ngắn khác nhau; đầu giọt sẫm hơn (con ong nhỏ đậu bên thì đọc thành con mắt)
      const x = Math.round(cx);
      const dong = sau ? [2, 5, 3, 6, 2] : [3, 6, 2, 4, 3];
      dong.forEach((n, i) => {
        for (let k = 0; k < n; k++)
          nho.push([
            x - 3 + i,
            y0 + 1 + k + (i === 0 || i === 4 ? 1 : 0),
            SUB,
            k === n - 1 ? 2 : i < 2 ? 0 : 1,
          ]);
      });
    },
  },
};
export const MU_TP35_MAU = {
  109: [0xf0b838, 0x4c9c50],
  110: [0xd84444, 0xf0e0c0],
  111: [0xe0a040, 0xfff070],
};

export const CHOANG_TP35 = {
  // thuyền buồm: hai cánh buồm trắng, cờ đuôi nheo, mạn vàng, thân gỗ có ô cửa vàng, sóng màu phụ
  71: {
    ten: "Viễn phàm phi phong",
    id: "cloak_thuyen_buom",
    cho: "nam",
    dai: 0.04,
    xoe: 5.6,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        ".......bSS......",
        "......wbwSS.....",
        ".....wwbwv......",
        "....wwwbwwv.....",
        "...wwwwbwwwv....",
        "..wwwwwbwwwwv...",
        ".wwwwwwbwwwwwv..",
        ".......b........",
        "gggggggbggggggg.",
        ".bbgbbgbbgbbgbb.",
        "..bbbbbbbbbbbb..",
        "...bbbbbbbbbb...",
        "ss.sSss.sSss.sSs",
        ".sSs.sSss.sSs.s.",
      ],
      8,
      (_y0, _cao, day) => day - 15,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
  // hoa hướng dương: cánh vàng nhọn, nhị nâu lấm tấm, hai lá màu phụ
  72: {
    ten: "Quỳ hoa phi phong",
    id: "cloak_huong_duong",
    cho: "nu",
    dai: 0.04,
    xoe: 5.6,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        "......gg.gG.....",
        "..gg.ggggG.gG...",
        "..ggggbbbbggG...",
        "...ggbbkbbbgG...",
        ".gggbbbbbkbbgGG.",
        ".gggbkbbbbbbgGG.",
        "...gbbbbkbbbgG..",
        ".gggbbkbbbbbGGG.",
        ".gg.gbbbbbbgG.G.",
        "...gggbbbbggGG..",
        "...gg.ggGg.GG...",
        "......gs.GG.....",
        ".sss...s...SSS..",
        "...sssssSSSS....",
      ],
      8,
      (_y0, _cao, day) => day - 15,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
};
export const CHOANG_TP35_MAU = { 71: [0x2c5c70, 0x78c8e0], 72: [0x5c4474, 0x68b050] };

export const MA_OUTFIT_TP35 = Object.keys(OUTFITS_TP35);
export const MA_MU_TP35 = Object.keys(MU_TP35);
export const MA_CHOANG_TP35 = Object.keys(CHOANG_TP35);
