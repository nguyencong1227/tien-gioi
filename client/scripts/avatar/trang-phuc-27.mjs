// Trang phục đợt hai mươi bảy (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 123-126, mũ 85-87, áo choàng 55-56. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-26.mjs`; món nào người dùng tick thì mới nối vào gói.
import { RAMP } from "./layers.mjs";
import { dongNho } from "./trang-phuc-13.mjs";
import { tranh } from "./trang-phuc-14.mjs";
import { B, hinhVat } from "./trang-phuc-15.mjs";
import { gan } from "./trang-phuc-17.mjs";
import { vat, vatNu } from "./trang-phuc-2.mjs";

const { GOLD, MAIN, SUB } = RAMP;
const TAY = {
  nam: { sleeve: { len: 0.92, flare: 2 }, skirt: vat(2.2) },
  nu: { sleeve: { len: 0.94, flare: 2.6 }, skirt: vatNu(3) },
};
const AO = { collar: "cheo", belt: true, chua_mep: true, hem: true, cuff: true, ...TAY };

export const OUTFITS_TP27 = {
  // viên kim cương mài giác: mặt trên bẹt, nửa trái sáng, chóp nhọn dưới
  123: {
    ten: "Kim cương bào",
    id: "outfit_kim_cuong",
    cho: "chung",
    ...AO,
    ve: hinhVat(
      [
        "...wwsssSS...",
        "..wwwsssSSS..",
        ".wwwwsssSSSS.",
        "wwwwwsssSSSSS",
        "DDDDDDDDDDDDD",
        ".wwwsssssSSD.",
        "..wwsssssSD..",
        "...wwsssSD...",
        "....wsssD....",
        ".....wsD.....",
        "......D......",
      ],
      2,
    ),
  },
  // rương báu mở nắp, vàng và ngọc đầy ắp, ổ khoá giữa thân rương
  124: {
    ten: "Bảo sương bào",
    id: "outfit_ruong_bau",
    cho: "nam",
    ...AO,
    ve: hinhVat(
      [
        "..kbbbbbbbk..",
        ".kbGbbbbbGbk.",
        ".bbGbbbbbGbb.",
        ".kkkkkkkkkkk.",
        "...gg.gwg....",
        ".gsgggggggwg.",
        "gggwggsgggggg",
        "GGGGGGGGGGGGG",
        "bbGbbgggbbGbb",
        "bbGbbgkgbbGbb",
        "bbGbbbbbbbGbb",
        "kkkkkkkkkkkkk",
      ],
      2,
    ),
  },
  // bông bồ công anh trắng xốp (nhuỵ vàng thì ra hoa cúc), hạt bay theo gió, hai lá xanh
  125: {
    ten: "Bồ công quần",
    id: "outfit_bo_cong_anh",
    cho: "nu",
    ...AO,
    collar: "tim",
    ve: hinhVat(
      [
        "...w.w.w....w",
        ".w..w.w..w...",
        "..w.wWw.w..w.",
        "w..wWwWw..w..",
        ".wwWwvwWww...",
        "w..wvGvw..w..",
        ".wwWwvwWww..w",
        "w..wWwWw..w..",
        "..w.wsw.w....",
        "....wsw......",
        ".ss..s.ss....",
        "..sSsSsS.....",
        "....SsS......",
      ],
      1,
    ),
  },
  // bánh lái thuyền: vành vàng tám tay cầm, nan gỗ, ngọc màu phụ ở trục
  126: {
    ten: "Đà luân bào",
    id: "outfit_banh_lai",
    cho: "chung",
    ...AO,
    ve: hinhVat(
      [
        "......G......",
        ".G...ggg...G.",
        "..Ggg.g.ggG..",
        "..gGbbgbbGg..",
        ".gg.bG.Gb.gg.",
        ".g..b.g.b..g.",
        "GgbbbgsgbbbgG",
        ".g..b.g.b..g.",
        ".gg.bG.Gb.gg.",
        "..gGbbgbbGg..",
        "..Ggg.g.ggG..",
        ".G...ggg...G.",
        "......G......",
      ],
      2,
    ),
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP27_MAU = {
  123: [0x4c3c80, 0x60c8f0],
  124: [0x2c6470, 0xe84858],
  125: [0x4c80b4, 0x60b050],
  126: [0x2c5c88, 0xe85858],
};

export const MU_TP27 = {
  // xúc xắc: khối vuông trắng có mặt trên sáng, chấm sẫm, chấm giữa màu phụ
  85: {
    ten: "Mũ xúc xắc",
    id: "hat_xuc_xac",
    cho: "chung",
    ve({ L, R, cx, ngang, sau, Y, khoi, nho }) {
      const [t0, day] = [Math.max(2, Y(-2.2)), Y(-0.7)];
      khoi(-2.2, -0.7, () => R * 1.04, MAIN, 50, 5, { sac: (u) => (u > 0.72 ? 1 : 0) });
      const c = Math.round(cx);
      // mép dưới và mép phải sẫm hơn cho ra khối
      for (let x = 1; x < L.w - 1; x++) if (L.at(x, day) === MAIN) nho.push([x, day, MAIN, 2]);
      const e = Math.round(R * 0.54);
      const [tren, giua, duoi] = [t0 + 1, Math.round((t0 + day - 2) / 2), day - 3];
      const cham = (x, y, q) => dongNho(nho, [q + q, q + q], B, c - 1 + x, y);
      // trước mặt năm chấm, bên cạnh ba chấm, sau lưng hai chấm
      cham(-e, tren, "k");
      cham(e, duoi, "k");
      if (!ngang && !sau) {
        cham(e, tren, "k");
        cham(-e, duoi, "k");
      }
      if (!sau) cham(0, giua, "s");
    },
  },
  // mũ thuỷ thủ: chỏm trắng phồng, băng màu phụ có mỏ neo vàng, chùm bông trên đỉnh, hai dải buông sau gáy
  86: {
    ten: "Mũ thuỷ thủ",
    id: "hat_thuy_thu",
    cho: "nam",
    ve({ L, R, T, cx, ngang, sau, Y, khoi, nho }) {
      khoi(-1.98, -1.2, (t) => R * (0.98 + 0.34 * Math.sin(Math.PI * Math.min(1, 0.16 + t * 0.7))), MAIN, 52, 6); // prettier-ignore
      khoi(-1.24, -0.76, () => R * 1.04, SUB, 50, 5);
      const c = Math.round(cx);
      const v = Math.round(R);
      gan(L, T, [".ss.", "sssS", ".SS."], c - 2, Y(-1.98) - 2, 53, 6.4);
      const DAI = ["ss.", "ss.", ".ss", ".ss", "..s", "..s"];
      if (ngang) gan(L, T, DAI, c - v - 2, Y(-0.8), 49, 3, true);
      if (sau) for (const s of [-1, 1]) gan(L, T, DAI, c + (s < 0 ? -4 : 1), Y(-0.8), 49, 6, s < 0);
      if (sau) return;
      // mỏ neo gọn trong băng: lên chỏm trắng thì vàng chìm mất
      dongNho(nho, ["..g..", "g.g.g", ".ggg."], B, ngang ? c + 1 : c - 3, Y(-1.2) + 1);
    },
  },
  // bút chì: thân sáu cạnh, đầu gỗ gọt nhọn, ngòi màu
  87: {
    ten: "Mũ bút chì",
    id: "hat_but_chi",
    cho: "nu",
    ve({ L, R, T, cx, Y, khoi, nho }) {
      khoi(-2.5, -1.3, (t) => R * (0.12 + 0.8 * t), GOLD, 51, 5, {
        sac: (u) => (u > 0.36 ? 1 : 0),
      });
      khoi(-1.36, -0.72, () => R * 1.04, MAIN, 50, 5.2);
      const c = Math.round(cx);
      const [t0, noi, day] = [Math.max(1, Y(-2.5)), Y(-1.36), Y(-0.72)];
      for (let y = t0; y <= day; y++)
        for (let x = 1; x < T.w - 1; x++) {
          const r = L.at(x, y);
          const o = (x - c + 32) % 4;
          // ngòi màu ở chóp
          if (r === GOLD && y < t0 + 3) nho.push([x, y, SUB, x < c ? 0 : 1]);
          if (r !== MAIN) continue;
          // gỗ khoét vòm vào thân sơn (chừa hai mép: góc chéo dời một điểm thì khỏi lọt ra ngoài), dưới mỗi vòm là một mặt thân bút, giữa hai mặt là cạnh sẫm
          if (y === noi && o && Math.abs(x + 0.5 - cx) < R * 1.04 - 2.4)
            nho.push([x, y, GOLD, x > c + 3 ? 1 : 0]);
          else if (y > noi && !o) nho.push([x, y, MAIN, 3]);
        }
    },
  },
};
export const MU_TP27_MAU = {
  85: [0xf4f4fc, 0xe83c48],
  86: [0xf4f8fc, 0x2c5cb0],
  87: [0x38a878, 0xd83c78],
};

export const CHOANG_TP27 = {
  // bông tuyết sáu nhánh lớn giữa lưng, lõi xanh
  55: {
    ten: "Lục xuất phi phong",
    id: "cloak_bong_tuyet",
    cho: "nu",
    dai: 0.04,
    xoe: 5.1,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        ".......wW.......",
        ".....w.wW.W.....",
        ".w....wwWW....W.",
        ".ww.w..wW..W.WW.",
        "...ww..wW..WW...",
        ".wwwww.wW.WWWWW.",
        "....wwwsswWW....",
        "......wssW......",
        "....wwwsswWW....",
        ".wwwww.wW.WWWWW.",
        "...ww..wW..WW...",
        ".ww.w..wW..W.WW.",
        ".w....wwWW....W.",
        ".....w.wW.W.....",
        ".......wW.......",
      ],
      8,
      (_y0, _cao, day) => day - 16,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
  // đinh ba vàng, ba mũi đầu trắng, nạm ngọc giữa, cán có đai màu
  56: {
    ten: "Tam xoa phi phong",
    id: "cloak_dinh_ba",
    cho: "nam",
    dai: 0.04,
    xoe: 5.9,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        ".w.....ww.....w.",
        "wgG....wg....wgG",
        "wgG...wggG...wgG",
        ".gG....gG....gG.",
        ".gG....gG....gG.",
        ".gG....gG....gG.",
        ".gGG...gG...gGG.",
        "..gGGGssssGGGG..",
        "...GGGssssGGG...",
        "......gssG......",
        ".......gG.......",
        ".......gG.......",
        "......ssss......",
        ".......gG.......",
        ".......gG.......",
      ],
      8,
      (_y0, _cao, day) => day - 16,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
};
export const CHOANG_TP27_MAU = { 55: [0x3c64a8, 0x80d8f8], 56: [0x1c6068, 0xe85060] };

export const MA_OUTFIT_TP27 = Object.keys(OUTFITS_TP27);
export const MA_MU_TP27 = Object.keys(MU_TP27);
export const MA_CHOANG_TP27 = Object.keys(CHOANG_TP27);
