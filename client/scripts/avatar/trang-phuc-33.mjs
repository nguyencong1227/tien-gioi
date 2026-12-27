// Trang phục đợt ba mươi ba (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 147-150, mũ 103-105, áo choàng 67-68. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-32.mjs`; món nào người dùng tick thì mới nối vào gói.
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

/** Lồng đứng yên, riêng con chim (tám cột trong lồng, vẽ mỏ quay trái) lật theo hướng đi (N góp ý ở #3267). */
const longChim = (hinh, cach) => {
  const lat = hinh.map((r) => r.slice(0, 2) + [...r.slice(2, 10)].reverse().join("") + r.slice(10));
  const [trai, phai] = [hinhVat(hinh, cach), hinhVat(lat, cach)];
  return (L, S, J, o) => ((J.cheo ?? J.dir).endsWith("right") ? phai : trai)(L, S, J, o);
};

export const OUTFITS_TP33 = {
  // voi con nhìn thẳng: hai tai rộng lòng sẫm, vòi cuộn, đôi ngà trắng
  147: {
    ten: "Tiểu tượng bào",
    id: "outfit_voi_con",
    cho: "chung",
    ...AO,
    ve: hinhVat(
      [
        "....sssSS....",
        ".ssssssSSSSS.",
        "sDDsssssSSDDS",
        "sDDskssskSDDS",
        "sDDsssssSSDDS",
        ".sDsssssSSDS.",
        "..S.sDDDS.S..",
        "...wsssSSw...",
        "...w.DDD.w...",
        ".....sSS.....",
        ".....DDD.SS..",
        "......sSSS...",
      ],
      2,
    ),
  },
  // lửa trại: ngọn lửa màu phụ ruột vàng, lõi trắng, hai khúc củi gác chéo
  148: {
    ten: "Câu hoả bào",
    id: "outfit_lua_trai",
    cho: "nam",
    ...AO,
    ve: hinhVat(
      [
        "......s......",
        ".....ss......",
        "..s..sss..S..",
        "....ssssS....",
        "....sssSSS...",
        "...ssggSSS...",
        "..sssgggSSS..",
        "..ssgwwgGSS..",
        "..ssgwwgGSS..",
        "...sggggSS...",
        ".bb.sgGSS.bb.",
        ".kbbb...bbbk.",
        "...bbbbbbb...",
        ".bbbk...kbbb.",
      ],
      2,
    ),
  },
  // lồng chim vàng mái vòm, quai móc trên đỉnh, chim nhỏ màu phụ đậu bên trong
  149: {
    ten: "Điểu lung quần",
    id: "outfit_long_chim",
    cho: "nu",
    ...AO,
    ve: longChim(
      [
        "......g......",
        ".....g.G.....",
        "......g......",
        "....gggGG....",
        "..gg.....GG..",
        ".g..sss...G..",
        ".g.wsksS..G..",
        ".g..ssssS.G..",
        ".g..sssSSSG..",
        ".g...sSS..G..",
        ".g..bbbbb.G..",
        ".gggggGGGGG..",
        ".gGgGgGgGgG..",
      ],
      1,
    ),
  },
  // nhím con nhìn nghiêng: lưng gai màu phụ lởm chởm, mặt và bụng trắng, mũi sẫm
  150: {
    ten: "Thích vị bào",
    id: "outfit_nhim",
    cho: "chung",
    ...AO,
    ve: hinhThu(
      [
        ".....s.s.S...",
        "...s.sSsSsS..",
        "...sSsDsDsDS.",
        "..sssDsDsDsSS",
        "..wwsDsDsDsD.",
        ".wwwwsDsDsDSS",
        "wwkwwsDsDsDS.",
        "kwwwwwsDsDSSS",
        ".wwwwwwwWWW..",
        "...ww...WW...",
      ],
      2,
    ),
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP33_MAU = {
  147: [0x6c4c40, 0x8ca4c4],
  148: [0x343c5c, 0xf07030],
  149: [0x3c6c64, 0x58a8e8],
  150: [0x5c7c44, 0x9c6c44],
};

export const MU_TP33 = {
  // nhà nhỏ úp đầu: tường, mái dốc màu phụ có hàng ngói, ống khói, cửa sổ vàng
  103: {
    ten: "Tiểu ốc mạo",
    id: "hat_nha_nho",
    cho: "chung",
    ve({ R, cx, ngang, sau, Y, khoi, nho }) {
      const cot = (sau ? -1 : 1) * R * 0.62;
      khoi(-2.5, -1.7, () => 1.6, GRIP, 53, 4, { lech: () => cot, sac: (u) => (u < 0 ? 1 : 2) });
      khoi(-1.7, -0.74, () => R * 1.02, MAIN, 50, 5);
      const y0 = Y(-2.2);
      khoi(-2.2, -1.5, (t) => R * (0.74 + 0.56 * t), SUB, 51, 6, {
        sac: (u, _t, _x, y) => ((y - y0) % 3 === 2 ? 2 : u > 0.3 ? 2 : u < -0.3 ? 0 : 1),
      });
      const c = Math.round(cx + (ngang ? R * 0.3 : 0));
      if (sau) return;
      dongNho(nho, ["kkkkk", "kgkGk", "kgkGk", "kkkkk"], B, c - 3, Y(-1.36));
    },
  },
  // củ hành tím: thân phình có sọc dọc, chóp thắt lại, mầm lá màu phụ xoè trên đỉnh
  104: {
    ten: "Dương thông mạo",
    id: "hat_cu_hanh",
    cho: "nam",
    ve({ R, cx, sau, Y, khoi, nho }) {
      for (const s of [-1, 1])
        khoi(-2.5, -1.9, () => 1.9, SUB, 53, 4, { lech: (t) => s * (3 - 2 * t) });
      khoi(
        -2.16,
        -0.74,
        (t) =>
          R *
          (t < 0.2
            ? 0.24
            : 0.24 +
              0.98 * Math.min(0.93, Math.sin(Math.PI * Math.min(0.62, (t - 0.2) * 0.95 + 0.06)))),
        MAIN,
        50,
        5,
        {
          // gân nhạt hơn viền một bậc: cùng sắc viền thì củ bị chia ba như măng cụt (M góp ý ở #3267)
          sac: (u) => (Math.abs(Math.abs(u) - 0.3) < 0.1 ? 2 : u > 0.62 ? 2 : u < -0.55 ? 0 : 1),
        },
      );
      const x = Math.round(cx + (sau ? 0.7 : -0.8) * R);
      for (const j of [0, 1]) nho.push([x, Y(-1.3) + j, WHITE, 0]);
    },
  },
  // mây cười: ba cụm mây phồng, mắt nhắm cười, má màu phụ, sao vàng trên chóp
  105: {
    ten: "Vân đoá mạo",
    id: "hat_dam_may",
    cho: "nu",
    ve({ R, cx, ngang, sau, Y, khoi, nho }) {
      // mỗi cụm là một nửa hình tròn: khe giữa hai cụm phải thấy ở đường viền ngoài
      const tron = (r) => (t) =>
        R * r * Math.sqrt(Math.max(0.2, 1 - (1 - Math.min(1, t * 1.6)) ** 2));
      khoi(-1.86, -0.74, tron(0.56), MAIN, 50, 5, { lech: () => -R * 0.84 });
      khoi(-1.7, -0.74, tron(0.52), MAIN, 51, 5, { lech: () => R * 0.88 });
      khoi(-2.4, -0.74, tron(0.68), MAIN, 52, 6, { lech: () => -R * 0.02 });
      if (sau) return;
      const c = Math.round(cx + (ngang ? R * 0.4 : 0));
      dongNho(
        nho,
        ngang ? ["k..k", "s.ks"] : ["k....k", "s.kk.s"],
        B,
        c - (ngang ? 2 : 3),
        Y(-1.42),
      );
    },
  },
};
export const MU_TP33_MAU = {
  103: [0xe8d4a8, 0xc85040],
  104: [0xa04c8c, 0x6cb84c],
  105: [0xc8e0f4, 0xf48ca8],
};

export const CHOANG_TP33 = {
  // đầu sư tử nhìn thẳng: mặt vàng, bờm màu phụ lởm chởm, mõm trắng
  67: {
    ten: "Hùng sư phi phong",
    id: "cloak_dau_su_tu",
    cho: "nam",
    dai: 0.04,
    xoe: 5.6,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        "...s..ss.SD.D...",
        ".s.sssssssSSD.D.",
        ".ssssssssssSSDD.",
        "ssssgggggGGsSSDD",
        ".sssggggggGGSDD.",
        "sssgkkgggkkGSSDD",
        ".ssgkwgggkwGSDD.",
        "ssssggwwwwGGSSDD",
        ".sssgwwkkwwGSDD.",
        "ssssggwkkwGGSSDD",
        ".sssswwwwWWSSDD.",
        "..ssssskksSSDD..",
        "...ssssssSSDD...",
        ".....s.sD.D.....",
      ],
      8,
      (_y0, _cao, day) => day - 15,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
  // cú mèo màu phụ đậu cành: mắt tròn viền trắng, mỏ vàng, bụng vằn
  68: {
    ten: "Dạ hào phi phong",
    id: "cloak_cu_meo",
    cho: "nu",
    dai: 0.04,
    xoe: 5.6,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        "...s........s...",
        "...sss....sss...",
        "...ssssssssss...",
        "..swwwwsswwwwD..",
        "..swkkwsswkkwD..",
        "..swkkwggwkkwD..",
        "..sswwwgGwwwsD..",
        "..ssssssssssDD..",
        ".ssDsDsDsDsssDD.",
        ".DssDsDsDssssDD.",
        ".ssDsDsDsDsssDD.",
        "..DssssssssSDD..",
        "bbbggbbbbbbggbbb",
        ".....sssDDD.....",
      ],
      8,
      (_y0, _cao, day) => day - 15,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
};
export const CHOANG_TP33_MAU = { 67: [0x3c5c4c, 0xb0602c], 68: [0x34406c, 0xa884d8] };

export const MA_OUTFIT_TP33 = Object.keys(OUTFITS_TP33);
export const MA_MU_TP33 = Object.keys(MU_TP33);
export const MA_CHOANG_TP33 = Object.keys(CHOANG_TP33);
