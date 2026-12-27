// Trang phục đợt bốn mươi hai (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 183-186, mũ 130-132, áo choàng 85-86. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-41.mjs`; món nào người dùng tick thì mới nối vào gói.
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

// tấm kính mũ phi hành gia (MU-130) và cây thông trong cầu tuyết (MU-131), cột 4 là giữa
const KINH = [".sssssss.", "swwssssss", "swsssssss", "sssssssss", ".sssssss."];
const THONG = [".w..s....", "...sss.w.", "..sssss..", "....k....", ".wwwwwww."];
// lá quả lê (MU-132)
const LA = ["..eee.", ".essSe", "eeeee."];

export const OUTFITS_TP42 = {
  // hộp khoai tây chiên: que vàng so le, hộp màu phụ có miếng trắng
  183: {
    ten: "Kim điều bào",
    id: "outfit_khoai_chien",
    cho: "nam",
    ...AO,
    ve: hinhVat(
      [
        "...g...g.....",
        ".g.gG.gG.g.g.",
        ".gGgG.gGgGgG.",
        ".gGgGgGgGgGg.",
        ".gGgGgGgGgGg.",
        ".ssgGgGgGgSS.",
        ".sssssssssSS.",
        ".ssswwwwwSSS.",
        ".sswwwwwwwSS.",
        "..ssswwwsSS..",
        "..sssssssSS..",
        "..ssssssSSS..",
        "...sssssSS...",
      ],
      1,
    ),
  },
  // miếng bánh nướng nhọn đáy: viền và phô mai vàng, lát xúc xích màu phụ, nấm trắng
  184: {
    ten: "Bính tam quần",
    id: "outfit_banh_pizza",
    cho: "nu",
    ...AO,
    ve: hinhVat(
      [
        "..ggggggggG..",
        ".gggggggggGG.",
        ".GGGGGGGGGGG.",
        ".sssssssssSS.",
        "..gggssggwG..",
        "..gwgssgggG..",
        "...gggggssG..",
        "...gssggss...",
        "....ssgwG....",
        "....gggGG....",
        ".....gssG....",
        ".....gsG.....",
        "......g......",
      ],
      1,
    ),
  },
  // đầu hà mã màu phụ: tai nhỏ, mõm bè hai lỗ mũi, miệng sẫm hai răng trắng
  185: {
    ten: "Hà mã bào",
    id: "outfit_ha_ma",
    cho: "chung",
    ...AO,
    ve: hinhVat(
      [
        "..ss.....SS..",
        "..sssssssSS..",
        "...sssssSS...",
        "..skkssskkS..",
        "..skkssskkS..",
        "..SSSSSSSSS..",
        ".sssssssssSS.",
        "ssskssssskSSS",
        "ssskssssskSSS",
        "sssssssssssSS",
        ".sskkkkkkkSS.",
        ".sswwkkkwwSS.",
        "..ssssssssS..",
      ],
      1,
    ),
  },
  // quả trứng tô màu: dải gấp khúc trắng, đai vàng, chấm vàng
  186: {
    ten: "Thái đản bào",
    id: "outfit_trung_mau",
    cho: "chung",
    ...AO,
    ve: hinhVat(
      [
        "....sssSS....",
        "...ssssSSS...",
        "..sssssssSS..",
        "..wssswsssw..",
        ".wswswswswsw.",
        ".ssswssswsSS.",
        ".gggggggggGG.",
        ".sssssssssSS.",
        ".ssgssgssgSS.",
        ".sssssssssSS.",
        "..wwwwwwwWW..",
        "...sssssSS...",
        "....sssSS....",
      ],
      1,
    ),
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP42_MAU = {
  183: [0x506890, 0xd84840],
  184: [0x709070, 0xc84038],
  185: [0x60a090, 0x9080a8],
  186: [0xd8a8c0, 0x7070c8],
};

export const MU_TP42 = {
  // mũ phi hành gia: vỏ tròn màu chính, tấm kính màu phụ có vệt loá trắng, tai nghe và vòng cổ vàng; nhìn sau chỉ thấy hai vạch vàng
  130: {
    ten: "Thiên du khôi",
    id: "hat_phi_hanh",
    cho: "nam",
    ve({ R, cx, Y, ngang, sau, khoi, nho }) {
      khoi(
        -2.36,
        -0.98,
        (t) => R * 1.12 * Math.sqrt(Math.max(0.16, 1 - ((t - 0.56) / 0.62) ** 2)),
        MAIN,
        50,
        5,
      );
      khoi(-0.96, -0.72, () => R * (ngang && R > 6 ? 1.1 : 1.16), GOLD, 51, 6, {
        sac: (u) => (u > 0.4 ? 1 : 0),
      });
      const x = Math.round(cx - 0.5 + (ngang ? R * (R > 6 ? 0.3 : 0.2) : 0));
      const y = Y(-1.98);
      if (sau) {
        for (let j = 0; j < 4; j++)
          for (const i of [-2, 1]) nho.push([Math.round(cx) + i, y + 1 + j, GOLD, 1]);
        return;
      }
      KINH.forEach((h, j) =>
        [...h].forEach((c, i) => {
          if (c !== ".")
            nho.push([x - 4 + i, y + j, c === "w" ? WHITE : SUB, c === "w" ? 0 : i > 5 ? 2 : 1]);
        }),
      );
    },
  },
  // quả cầu tuyết: bầu kính màu chính, cây thông màu phụ trên đụn tuyết trắng, bông tuyết rơi, đế vàng
  131: {
    ten: "Tuyết cầu mạo",
    id: "hat_cau_tuyet",
    cho: "nu",
    ve({ R, cx, Y, sau, khoi, nho }) {
      khoi(
        -2.5,
        -1.0,
        (t) => R * 1.12 * Math.sqrt(Math.max(0.42, 1 - ((t - 0.5) / 0.6) ** 2)),
        MAIN,
        50,
        5,
        { sac: (u) => (u > 0.55 ? 1 : 0) },
      );
      khoi(-0.98, -0.72, () => R * 1.14, GOLD, 51, 6, { sac: (u) => (u > 0.4 ? 1 : 0) });
      const s = sau ? -1 : 1;
      const x = Math.round(cx - 0.5);
      THONG.forEach((h, j) =>
        [...h].forEach((c, i) => {
          if (c !== ".")
            nho.push([
              x + s * (i - 4),
              Y(-1.0) - THONG.length + j,
              c === "w" ? WHITE : c === "k" ? GRIP : SUB,
              c === "w" ? 0 : i > 4 ? 2 : 1,
            ]);
        }),
      );
    },
  },
  // quả lê: đáy phình đầu thuôn màu chính, cuống sẫm, lá màu phụ, vệt loá trắng, chấm lấm tấm
  132: {
    ten: "Lê quả mạo",
    id: "hat_qua_le",
    cho: "chung",
    ve({ R, cx, Y, sau, khoi, nho }) {
      const s = sau ? -1 : 1;
      const x = Math.round(cx - 0.5);
      // tâm thân dóng theo cột của cuống: nhìn ngang tâm mũ lệch lẻ điểm làm một bên có bậc vuông
      khoi(
        -2.1,
        -0.72,
        (t) =>
          R *
          (t < 0.38
            ? 0.44 + 0.3 * t
            : 0.98 * Math.sqrt(Math.max(0.3, 1 - ((t - 0.76) / 0.5) ** 2))),
        MAIN,
        50,
        5,
        { lech: () => x - cx },
      );
      for (const j of [1, 2]) nho.push([x, Y(-2.1) - j, GRIP, 3]);
      // lá có viền riêng (sắc 3) để không lẫn vào nền
      LA.forEach((h, j) =>
        [...h].forEach((c, i) => {
          if (c !== ".")
            nho.push([x + s * (i + 2), Y(-2.1) - 1 + j, SUB, c === "e" ? 3 : c === "S" ? 2 : 0]);
        }),
      );
      for (const j of [0, 1, 2]) nho.push([x - s * 3, Y(-1.36) + j, WHITE, 0]);
      for (const [i, v] of [
        [1, -1.5],
        [3, -1.16],
        [0, -1.02],
      ])
        nho.push([x + s * i, Y(v), GRIP, 1]);
    },
  },
};
export const MU_TP42_MAU = {
  130: [0xd8dce8, 0x3870b0],
  131: [0x78b0e0, 0x2f7a4c],
  132: [0xc8d050, 0x58b858],
};

export const CHOANG_TP42 = {
  // cánh diều hình thoi bốn mảnh màu phụ và trắng, đuôi nơ vàng
  85: {
    ten: "Phong diên phi phong",
    id: "cloak_canh_dieu",
    cho: "nam",
    dai: 0.04,
    xoe: 5.6,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        ".......sw.......",
        "......ssww......",
        ".....ssswww.....",
        "....sssswwww....",
        "...ssssswwwww...",
        "..sssssswwwwww..",
        "..wwwwwwSSSSSS..",
        "...wwwwwSSSSS...",
        "....wwwwSSSS....",
        ".....wwwSSS.....",
        "......wwSS......",
        ".......gg.......",
        "....gg.gg.gg....",
        ".....gggggg.....",
        "....gg....gg....",
      ],
      8,
      (_y0, _cao, day) => day - 15,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
  // bể kính tròn miệng trắng, nước màu phụ, cá vàng mắt sẫm, đáy cát vàng
  86: {
    ten: "Kim ngư phi phong",
    id: "cloak_be_ca",
    cho: "nu",
    dai: 0.04,
    xoe: 5.6,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        "................",
        "...wwwwwwwwww...",
        "....w......w....",
        "...wssssssssw...",
        "..wssssssssssw..",
        ".wswssssssssssw.",
        ".wsssGGGssGssSw.",
        ".wssGkGGGGGssSw.",
        ".wssGGGGGGssSSw.",
        ".wsssGGGGsGssSw.",
        ".wssssssssssssw.",
        "..wsssssssssSw..",
        "..wggggggggggw..",
        "...wwwwwwwwww...",
        "................",
      ],
      8,
      (_y0, _cao, day) => day - 15,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
};
export const CHOANG_TP42_MAU = { 85: [0x4878b0, 0xe05848], 86: [0x70589c, 0x58a8e0] };

export const MA_OUTFIT_TP42 = Object.keys(OUTFITS_TP42);
export const MA_MU_TP42 = Object.keys(MU_TP42);
export const MA_CHOANG_TP42 = Object.keys(CHOANG_TP42);
