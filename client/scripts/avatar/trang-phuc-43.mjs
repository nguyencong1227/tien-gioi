// Trang phục đợt bốn mươi ba (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 187-190, mũ 133-135, áo choàng 87-88. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-42.mjs`; món nào người dùng tick thì mới nối vào gói.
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

// mặt số và núm vặn đồng hồ (MU-133), chùm tai và vảy thanh long (MU-134), màn hình và khe tản nhiệt (MU-135)
const MAT_SO = [".wwwww.", "wwwkwww", "wwwkkww", "wwwwwww", ".wwwww."];
const CHUONG = [".eeekkkeee.", "eggGekeggGe"];
const CHUONG_NHO = [".eekkkee.", "egGekegGe"];
const NUM = [".......", "..sss..", "...s...", "..sss.."];
const TUM = ["..e.e.e..", ".esesese.", "..sssss.."];
const VAY = [".e", "ss", "eS"];
const MAN = ["kkkkkkkkk", "kkssksskk", "kkssksskk", "kkkkkkkkk", "kkwkwkwkk"];
const ANG = [".eee.", "eggge", ".eke."];
const KHE = [".........", "..kkkkk..", ".........", "..kkkkk.."];

export const OUTFITS_TP43 = {
  // máy ảnh: thân màu phụ dải trắng, ống kính sẫm, nút và đèn nháy vàng
  187: {
    ten: "Lưu ảnh bào",
    id: "outfit_may_anh",
    cho: "nam",
    ...AO,
    ve: hinhVat(
      [
        "...sssssS....",
        "...skkksS.gg.",
        "sssssssssssSS",
        "swwsskkkssgSS",
        "swwskwwwkssSS",
        "wwwkwsssSkwww",
        "wwwkwsgsSkwww",
        "wwwkwsssSkwww",
        "sssskwsSkssSS",
        "ssssskkkssSSS",
        "SSSSSSSSSSSSS",
      ],
      1,
    ),
  },
  // bảng pha màu trắng: vệt màu phụ và vàng, lỗ ngón cái sẫm
  188: {
    ten: "Thải bàn quần",
    id: "outfit_bang_mau",
    cho: "nu",
    ...AO,
    ve: hinhVat(
      [
        "....wwwwww...",
        "..wwwggwwwww.",
        ".wssggwwsswww",
        ".wsswwwwsswww",
        "wwwwwwwwwwwww",
        "wggwwwwwwwggw",
        "wggwwwwwwwggw",
        "wwwwwwwwwwwww",
        ".wsswwkkwwww.",
        ".wsswwkkwww..",
        "..wwwwwwww...",
        "....wwww.....",
      ],
      1,
    ),
  },
  // đầu tàu hoả nhìn thẳng: ống khói vành vàng, đèn pha trắng viền vàng, thanh chắn trắng, lưới gạt
  189: {
    ten: "Hoả xa bào",
    id: "outfit_tau_hoa",
    cho: "chung",
    ...AO,
    ve: hinhVat(
      [
        "...ggggggG...",
        "....kkkkk....",
        "....kkkkk....",
        "..sssssssSS..",
        ".sskkkkkkkSS.",
        ".sskkwwwkkSS.",
        ".sskkwgwkkSS.",
        ".sskkwwwkkSS.",
        ".ssskkkkkSSS.",
        "ggggggggggggG",
        ".kwkwkwkwkwk.",
        "kwwkwkwkwkwwk",
      ],
      1,
    ),
  },
  // đầu trâu màu phụ: sừng trắng cong, tai cụp, mõm trắng hai lỗ mũi, khoen vàng
  190: {
    ten: "Thuỷ ngưu bào",
    id: "outfit_dau_trau",
    cho: "chung",
    ...AO,
    ve: hinhVat(
      [
        "ww.........ww",
        "www.......www",
        ".wwww...wwww.",
        "..wwssssSww..",
        "ss.sssssSS.SS",
        ".sssssssssSS.",
        "..skkssskkS..",
        "..skkssskkS..",
        "...sssssSS...",
        "...sssssSS...",
        "..wwwwwwwww..",
        "..wkkwwwkkw..",
        "...wwgggww...",
      ],
      1,
    ),
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP43_MAU = {
  187: [0xc87848, 0x485068],
  188: [0x7050a0, 0xe05078],
  189: [0x4878a0, 0xb83838],
  190: [0x78a058, 0x585868],
};

export const MU_TP43 = {
  // đồng hồ báo thức: thân tròn màu chính, mặt số trắng hai kim sẫm, hai chuông vàng, đế màu phụ; nhìn sau chỉ thấy núm vặn
  133: {
    ten: "Náo chung mạo",
    id: "hat_dong_ho",
    cho: "nam",
    ve({ R, cx, Y, ngang, sau, khoi, nho }) {
      khoi(
        -2.16,
        -0.98,
        (t) => R * 1.06 * Math.sqrt(Math.max(0.66, 1 - ((t - 0.5) / 0.62) ** 2)),
        MAIN,
        50,
        5,
      );
      khoi(-0.96, -0.72, () => R * 1.12, SUB, 51, 6);
      // hai chuông liền nhau, búa ở giữa (tách rời thì đọc ra tai mèo)
      const g = Math.round(cx - 0.5);
      const cum = R > 6 ? CHUONG : CHUONG_NHO;
      cum.forEach((r, j) =>
        [...r].forEach((c, i) => {
          if (c !== ".")
            nho.push([
              g - (r.length >> 1) + i,
              Y(-2.16) - cum.length + j,
              c === "k" ? GRIP : GOLD,
              c === "g" ? 0 : c === "G" ? 1 : 3,
            ]);
        }),
      );
      const x = Math.round(cx - 0.5 + (ngang ? R * (R > 6 ? 0.3 : 0.2) : 0));
      const y = Y(-1.9);
      const h = sau ? NUM : MAT_SO;
      h.forEach((r, j) =>
        [...r].forEach((c, i) => {
          if (c !== ".")
            nho.push([
              x - 3 + i,
              y + j,
              c === "w" ? WHITE : c === "k" ? GRIP : SUB,
              c === "k" ? 3 : c === "w" ? 0 : 1,
            ]);
        }),
      );
    },
  },
  // quả thanh long: thân bầu màu chính, tai vảy màu phụ chĩa lên, chùm tai trên đỉnh
  134: {
    ten: "Hoả long quả mạo",
    id: "hat_thanh_long",
    cho: "nu",
    ve({ R, cx, Y, sau, khoi, nho }) {
      const s = sau ? -1 : 1;
      const x = Math.round(cx - 0.5);
      const dinh = R > 6 ? -2.18 : -2.06;
      khoi(
        dinh,
        -0.72,
        (t) => R * 1.12 * Math.sqrt(Math.max(0.3, 1 - ((t - 0.6) / 0.66) ** 2)),
        MAIN,
        50,
        5,
        { lech: () => x - cx },
      );
      TUM.forEach((r, j) =>
        [...r].forEach((c, i) => {
          if (c !== ".") nho.push([x - 4 + i, Y(dinh) - 2 + j, SUB, c === "e" ? 3 : 0]);
        }),
      );
      for (const [i, v] of [
        [-4, -1.5],
        [2, -1.62],
        [-1, -1.28],
        [4, -1.28],
      ])
        VAY.forEach((r, j) =>
          [...r].forEach((c, k) => {
            if (c !== ".")
              nho.push([
                x + s * (Math.round((i * R) / 7) + k - 1),
                Y(v) + j,
                SUB,
                c === "s" ? 0 : 2,
              ]);
          }),
        );
    },
  },
  // đầu người máy: hộp vuông màu chính, màn hình tối có hai mắt màu phụ và hàng răng trắng, ăng-ten vàng; nhìn sau là khe tản nhiệt
  135: {
    ten: "Cơ giáp mạo",
    id: "hat_nguoi_may",
    cho: "chung",
    ve({ R, cx, Y, ngang, sau, khoi, nho }) {
      khoi(-1.98, -0.72, (t) => R * (t < 0.1 ? 1 : 1.12), MAIN, 50, 5);
      const g = Math.round(cx - 0.5);
      ANG.forEach((r, j) =>
        [...r].forEach((c, i) => {
          if (c !== ".")
            nho.push([g - 2 + i, Y(-1.98) - 3 + j, c === "k" ? GRIP : GOLD, c === "g" ? 0 : 3]);
        }),
      );
      const x = g + (ngang ? 1 : 0);
      const h = sau ? KHE : MAN;
      h.forEach((r, j) =>
        [...r].forEach((c, i) => {
          if (c !== ".")
            nho.push([
              x - 4 + i,
              Y(-1.76) + j,
              c === "w" ? WHITE : c === "k" ? GRIP : SUB,
              c === "k" ? 3 : 0,
            ]);
        }),
      );
    },
  },
};
export const MU_TP43_MAU = {
  133: [0xd84848, 0x504868],
  134: [0xe0508c, 0x60b040],
  135: [0x90a4b8, 0x40d0d8],
};

export const CHOANG_TP43 = {
  // bản đồ kho báu cuộn hai đầu vàng: dấu chéo màu phụ, đường chấm sẫm, la bàn vàng
  87: {
    ten: "Tàng bảo đồ phi phong",
    id: "cloak_ban_do",
    cho: "nam",
    dai: 0.04,
    xoe: 5.6,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        "................",
        ".gGGGGGGGGGGGGg.",
        "..wwwwwwwwwwww..",
        "..wwwwwSSwwSSw..",
        "..wwwwwwSSSSww..",
        "..wwwwwwwSSwww..",
        "..wwwwwwSSSSww..",
        "..wwwkwSSwwSSw..",
        "..wwkwwwwwwwww..",
        "..wwwwwwwggwww..",
        "..wkwwwwggggww..",
        "..wwwwwwwggwww..",
        "..wwwwwwwwwwww..",
        ".gGGGGGGGGGGGGg.",
        "................",
      ],
      8,
      (_y0, _cao, day) => day - 15,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
  // gương soi cầm tay: khung màu phụ nạm vàng, mặt gương trắng có vệt loá, cán chuốt vàng
  88: {
    ten: "Bảo kính phi phong",
    id: "cloak_guong",
    cho: "nu",
    dai: 0.04,
    xoe: 5.6,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        "......SSSS......",
        "....SSggggSS....",
        "...SSwwwwwwSS...",
        "..SSwwwwwwwwSS..",
        "..SSgwSSwwwgSS..",
        "..SSgSwwwwwgSS..",
        "..SSwwwwwwwwSS..",
        "...SSwwwwwwSS...",
        "....SSggggSS....",
        "......SSSS......",
        ".......gg.......",
        "......SSSS......",
        ".......SS.......",
        "......gSSg......",
        ".......gg.......",
      ],
      8,
      (_y0, _cao, day) => day - 15,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
};
export const CHOANG_TP43_MAU = { 87: [0x386858, 0xc83838], 88: [0x7c3458, 0xe898b8] };

export const MA_OUTFIT_TP43 = Object.keys(OUTFITS_TP43);
export const MA_MU_TP43 = Object.keys(MU_TP43);
export const MA_CHOANG_TP43 = Object.keys(CHOANG_TP43);
