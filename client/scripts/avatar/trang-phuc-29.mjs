// Trang phục đợt hai mươi chín (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 131-134, mũ 91-93, áo choàng 59-60. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-28.mjs`; món nào người dùng tick thì mới nối vào gói.
import { RAMP } from "./layers.mjs";
import { dongNho } from "./trang-phuc-13.mjs";
import { tranh } from "./trang-phuc-14.mjs";
import { B, hinhVat } from "./trang-phuc-15.mjs";
import { gan } from "./trang-phuc-17.mjs";
import { vat, vatNu } from "./trang-phuc-2.mjs";

const { MAIN, WHITE, GOLD, GRIP } = RAMP;
const TAY = {
  nam: { sleeve: { len: 0.92, flare: 2 }, skirt: vat(2.2) },
  nu: { sleeve: { len: 0.94, flare: 2.6 }, skirt: vatNu(3) },
};
const AO = { collar: "cheo", belt: true, chua_mep: true, hem: true, cuff: true, ...TAY };

export const OUTFITS_TP29 = {
  // ấn ngọc: thú nằm trên nóc, khối ấn vuông mài cạnh, đế vàng, tua rủ một bên
  131: {
    ten: "Ngọc tỷ bào",
    id: "outfit_ngoc_ty",
    cho: "chung",
    ...AO,
    ve: hinhVat(
      [
        "..s.s........",
        ".sssss....ss.",
        ".skssS.....S.",
        "kwsssSssssSS.",
        "..ssssSSSSS..",
        "..sS.sS.SSD..",
        ".kkkkkkkkkkk.",
        ".wSSSSSSSDDk.",
        ".wSSSSSSDDDk.",
        ".wDDDDDDDDDk.",
        "ggggggggggggG",
        "gGGGGGGGGGGGG",
      ],
      2,
    ),
  },
  // quả lựu bổ nửa: vỏ đỏ, tai lựu trên chóp, khoang trong đầy hạt sáng
  132: {
    ten: "Thạch lựu quần",
    id: "outfit_thach_luu",
    cho: "nu",
    ...AO,
    ve: hinhVat(
      [
        "....s.S.S....",
        "....sSSSD....",
        ".....sSD.....",
        "...ssSSSSD...",
        "..ssgggggSD..",
        ".ssgDsDsDgSD.",
        ".sgDsgDsDsgD.",
        ".sgsDsgsgDgD.",
        ".sgDsDgDsDgD.",
        ".SsgsDgsDgSD.",
        "..SSgggggSD..",
        "...SSSSSDD...",
        ".....DDD.....",
      ],
      2,
    ),
  },
  // bắp ngô: hạt vàng so le, hai lá bẹ xanh ôm hai bên, râu ngô trên chóp
  133: {
    ten: "Ngọc mễ bào",
    id: "outfit_bap_ngo",
    cho: "chung",
    ...AO,
    ve: hinhVat(
      [
        "......b......",
        ".....gGg.....",
        "....gGgGg....",
        "....GgGgG....",
        ".s..gGgGg..S.",
        ".ss.GgGgG.SS.",
        ".sssgGgGgSSD.",
        ".ssSkGgGkSSD.",
        "..ssSkgkSSD..",
        "..sssSkSSSD..",
        "...ssSSSSD...",
        "....sSSSD....",
        ".....SSD.....",
      ],
      2,
    ),
  },
  // sách mở: hai trang trắng có dòng chữ, gáy giữa, bìa màu, dải đánh dấu vàng
  134: {
    ten: "Thư quyển bào",
    id: "outfit_sach_mo",
    cho: "nam",
    ...AO,
    ve: hinhVat(
      [
        "..sss...sss..",
        ".swwwsssvwwS.",
        ".swwwwSvwwwS.",
        ".swvvwSvvvwS.",
        ".swwwwSvwwwS.",
        ".swvvwSvvvwS.",
        ".swwwwSvwwwS.",
        ".swwwwSvwwwS.",
        ".sswwwSvwwSS.",
        "..SSSSSSSSS..",
        ".....gG......",
        ".....gG......",
        ".....g.......",
      ],
      2,
    ),
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP29_MAU = {
  131: [0x7c3040, 0x58c898],
  132: [0x2c6458, 0xe04858],
  133: [0x6c4828, 0x58b048],
  134: [0x3c4c80, 0xc84848],
};

export const MU_TP29 = {
  // mũ cử nhân: chỏm ôm đầu, tấm vuông dẹt phía trên, khuy và tua vàng rủ một bên
  91: {
    ten: "Mũ cử nhân",
    id: "hat_cu_nhan",
    cho: "chung",
    ve({ cx, R, Y, khoi, nho, ngang, sau }) {
      khoi(-1.5, -0.74, () => R * 1.04, MAIN, 50, 5, { sac: (u, t) => (t > 0.7 ? 3 : u > 0.5 ? 2 : 1) }); // prettier-ignore
      // tấm vuông nhìn chếch: hình thoi dẹt
      khoi(-2.06, -1.36, (t) => R * (t < 0.5 ? 0.35 + 2.1 * t : 1.4 - 2.1 * (t - 0.5)), MAIN, 52, 6.4, { sac: (u, t) => (t > 0.62 ? 2 : 0) }); // prettier-ignore
      const c = Math.round(cx);
      const y = Y(-1.72);
      nho.push([c - 1, y, GOLD, 0], [c, y, GOLD, 1]);
      const s = sau ? -1 : 1;
      const n = Math.round(R * (ngang ? 0.7 : 0.95));
      for (let i = 1; i <= n; i++) nho.push([c + s * i, y + Math.round((i / n) * 1), GOLD, 1]);
      dongNho(nho, ["gG", "gG", "ss", "sS", "sS"], B, c + s * n - (s < 0 ? 0 : 1), y + 2);
    },
  },
  // mũ phi hành da: chỏm da ôm sát, tai che, kính tròn hai mắt đẩy lên trán
  92: {
    ten: "Mũ da kính gió",
    id: "hat_kinh_gio",
    cho: "nam",
    ve({ L, R, T, cx, ngang, sau, Y, khoi, nho }) {
      khoi(-1.95, -0.7, (t) => R * (0.5 + 0.62 * Math.sin((Math.PI / 2) * Math.min(1, t * 1.5))), MAIN, 52, 5); // prettier-ignore
      const c = Math.round(cx);
      const y = Y(-1.3);
      // kính tròn hai mắt; quai sáng viền sẫm vòng quanh chỏm, nhìn sau vẫn thấy
      if (!sau) {
        // cỡ nhỏ: mắt kính bốn điểm, để góc chéo dời một điểm vẫn nằm trong chỏm
        const kinh = T.w < 26 ? [".gg.", "gwsG", "gssG", "gsSG", ".GG."] : [".ggg.", "gwssG", "gsssG", "gssSG", ".GGG."]; // prettier-ignore
        if (ngang) gan(L, T, kinh, c + Math.round(R * 0.25), y - 2, 53, 6.6);
        else gan(L, T, kinh.map((h) => h + h), c - kinh[0].length, y - 2, 53, 6.6); // prettier-ignore
      }
      // chừa một điểm mỗi mép cho viền mũ
      for (let x = 1; x < T.w - 1; x++)
        for (const j of [0, 1])
          if (L.at(x, y + j) === MAIN && L.at(x - 1, y + j) >= 0 && L.at(x + 1, y + j) >= 0)
            nho.push([x, y + j, ...(j ? [GRIP, 2] : [WHITE, 1])]);
      if (!ngang)
        for (let k = Math.max(1, Y(-1.95)); k < y - 1; k++)
          if (L.at(c, k) === MAIN) nho.push([c, k, MAIN, 3]);
    },
  },
  // hộp bỏng ngô: hộp sọc hai màu loe lên, bỏng trắng vàng ụ đầy miệng hộp
  93: {
    ten: "Mũ bỏng ngô",
    id: "hat_bong_ngo",
    cho: "nu",
    ve({ L, R, T, cx, Y, khoi, nho }) {
      khoi(-1.62, -0.72, (t) => R * (1.12 - 0.14 * t), WHITE, 50, 6);
      const c = Math.round(cx);
      for (let y = Y(-1.62); y <= Y(-0.72); y++)
        for (let x = 1; x < T.w - 1; x++)
          // chừa một điểm mỗi mép: góc chéo sọc dời một điểm mà không thò ra ngoài
          if (
            L.at(x, y) === WHITE &&
            L.at(x - 1, y) === WHITE &&
            L.at(x + 1, y) === WHITE &&
            (x - c + 31) % 6 < 3
          )
            // prettier-ignore
            nho.push([x, y, MAIN, x > c + 3 ? 2 : 0]);
      gan(
        L,
        T,
        [
          "......www......",
          "...wwgwwWww....",
          ".wwgwwWwwgwww..",
          "wwwwWwwgwwwWwW.",
          "wgwwwwwwWwwwgW.",
        ].map((h) => h.slice(0, 14)),
        c - 7,
        Math.max(1, Y(-1.62) - 4),
        53,
        6.4,
      );
    },
  },
};
export const MU_TP29_MAU = {
  91: [0x343a5c, 0xe04848],
  92: [0x8c5830, 0x58b8e0],
  93: [0xe04450, 0xf0c040],
};

export const CHOANG_TP29 = {
  // cây cổ thụ: tán tròn nhiều tầng lá, quả vàng, thân gỗ xoè rễ
  59: {
    ten: "Cổ thụ phi phong",
    id: "cloak_co_thu",
    cho: "nu",
    dai: 0.04,
    xoe: 5.5,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        ".....sssss......",
        "...sssssSSSS....",
        "..ssgsssSSgSS...",
        ".ssssSSssSSSSD..",
        ".ssSSDssssSSDD..",
        "sssSDsssgsSSSDD.",
        "ssgssssssSSDgSD.",
        "sSSsssDSSSDSSDD.",
        ".SSSDDbSSDDSSD..",
        "..DD..bbkb.DD...",
        "......bbkk......",
        "......bbk.......",
        "......bbk.......",
        ".....bbbkk......",
        "...bbb.bk.kk....",
      ],
      8,
      (_y0, _cao, day) => day - 16,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
  // đồng hồ quả quýt: núm vặn trên, vành vàng, mặt trắng có vạch giờ, hai kim sẫm
  60: {
    ten: "Thời luân phi phong",
    id: "cloak_dong_ho",
    cho: "nam",
    dai: 0.04,
    xoe: 5.7,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        "......gggG......",
        "......g..G......",
        ".......gG.......",
        "....ggggggGG....",
        "...gswwskwwsG...",
        "..gwwwwwkwwwWG..",
        ".gswwwwwkwwwWsG.",
        ".gwwwwwwkwwwwWG.",
        ".gswwwwwkkkkwsG.",
        ".gwwwwwwwwwwwWG.",
        ".gswwwwwwwwwWsG.",
        "..gwwwwwwwwwWG..",
        "...gswwswwWsG...",
        "....GGGGGGGG....",
      ],
      8,
      (_y0, _cao, day) => day - 16,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
};
export const CHOANG_TP29_MAU = { 59: [0x4c3c70, 0x60c060], 60: [0x24485c, 0xd85048] };

export const MA_OUTFIT_TP29 = Object.keys(OUTFITS_TP29);
export const MA_MU_TP29 = Object.keys(MU_TP29);
export const MA_CHOANG_TP29 = Object.keys(CHOANG_TP29);
