// Trang phục đợt ba mươi hai (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 143-146, mũ 100-102, áo choàng 65-66. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-31.mjs`; món nào người dùng tick thì mới nối vào gói.
import { RAMP } from "./layers.mjs";
import { dongNho } from "./trang-phuc-13.mjs";
import { tranh } from "./trang-phuc-14.mjs";
import { B, hinhVat } from "./trang-phuc-15.mjs";
import { vat, vatNu } from "./trang-phuc-2.mjs";

const { MAIN, SUB, WHITE, GOLD, GRIP } = RAMP;
const TAY = {
  nam: { sleeve: { len: 0.92, flare: 2 }, skirt: vat(2.2) },
  nu: { sleeve: { len: 0.94, flare: 2.6 }, skirt: vatNu(3) },
};
const AO = { collar: "cheo", belt: true, chua_mep: true, hem: true, cuff: true, ...TAY };

export const OUTFITS_TP32 = {
  // củ cải trắng: thân trắng thuôn nhọn, vân ngang mờ, chùm lá màu phụ
  143: {
    ten: "La bặc bào",
    id: "outfit_cu_cai",
    cho: "chung",
    ...AO,
    ve: hinhVat(
      [
        "..s...s...S..",
        "..ss..s..SS..",
        "...ss.sS.S...",
        "....ssSSS....",
        "....wwwWW....",
        "...wwwwWWW...",
        "...wwvvWWW...",
        "...wwwwWWW...",
        "....wwwvv....",
        "....wwwWW....",
        ".....vwW.....",
        ".....wwW.....",
        "......W......",
      ],
      2,
    ),
  },
  // tôm hùm: hai càng giơ cao, mắt cuống, mình chia đốt, đuôi xoè
  144: {
    ten: "Long hà bào",
    id: "outfit_tom_hum",
    cho: "nam",
    ...AO,
    ve: hinhVat(
      [
        ".ss.......SS.",
        "s.ss.k.k.SS.S",
        "ssss.s.S.SSSS",
        ".ss..sss..SS.",
        "..s.ssSSS.S..",
        "...sssSSSS...",
        ".s..sssSS..S.",
        "..s.DDDDD.S..",
        ".s..sssSS..S.",
        "....DDDDD....",
        "....sssSS....",
        "...ss.S.SS...",
        "..ss..S..SS..",
      ],
      1,
    ),
  },
  // mèo chiêu tài: mèo trắng giơ một chân vẫy, vòng cổ màu phụ đeo chuông vàng
  145: {
    ten: "Chiêu tài quần",
    id: "outfit_meo_chieu_tai",
    cho: "nu",
    ...AO,
    ve: hinhVat(
      [
        "..w.....W.ww.",
        "..ws...sW.ws.",
        "..wwwwwwW.wW.",
        ".wwwwwwwWWwW.",
        ".wwkwwwkWWwW.",
        ".wwwwkwwWWWW.",
        "..wwwwwwWWW..",
        "..sssgGSSS...",
        "..wwwgGwWW...",
        ".wwwwwwwWWW..",
        ".wwwwwwwwWW..",
        ".wwwvwwwvWW..",
        ".WWW.WWWWW...",
      ],
      1,
    ),
  },
  // trống trận: mặt trắng, tang màu phụ đóng đinh vàng, hai dùi gác chéo
  146: {
    ten: "Chiến cổ bào",
    id: "outfit_trong_tran",
    cho: "chung",
    ...AO,
    ve: hinhVat(
      [
        ".k.........k.",
        "..k.......k..",
        "...k.....k...",
        "..wwwwwwwWW..",
        ".wwwwwwwwWWW.",
        ".gGgGgGgGgGg.",
        ".ssssssSSSSS.",
        "ssssssssSSSSS",
        "ssssssssSSSSS",
        ".ssssssSSSSS.",
        ".gGgGgGgGgGg.",
        "..k.......k..",
        ".kk.......kk.",
      ],
      2,
    ),
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP32_MAU = {
  143: [0x4c6440, 0x6cbc50],
  144: [0x2c4470, 0xe04c38],
  145: [0xa83c4c, 0xf0506c],
  146: [0x4c3c58, 0xc83c38],
};

export const MU_TP32 = {
  // mũ lưỡi trai: chỏm tròn chia múi, nút trên đỉnh, lưỡi trai màu phụ chìa phía trước, huy hiệu vàng
  100: {
    ten: "Mũ lưỡi trai",
    id: "hat_luoi_trai",
    cho: "chung",
    ve({ R, cx, ngang, sau, Y, khoi, nho }) {
      khoi(-2, -0.8, (t) => R * 1.16 * Math.sqrt(1 - (1 - t) ** 2 * 0.8), MAIN, 50, 5, {
        sac: (u) => (Math.abs(Math.abs(u) - 0.45) < 0.09 ? 3 : u > 0.45 ? 2 : u < -0.45 ? 0 : 1),
      });
      khoi(R < 7 ? -2.3 : -2.16, -2, () => 1.6, SUB, 51, 6);
      // nút đỉnh ở 40x52 quá thấp, viền nuốt hết màu: cao thêm một hàng và chấm lại hai điểm sáng dưới viền đỉnh
      if (R < 7) for (const i of [-1, 0]) nho.push([Math.round(cx) + i, Y(-2), SUB, i + 1]);
      const y = Y(-1.3);
      if (sau) {
        // quai cài phía sau: khe tóc hở hình bán nguyệt, khoá vàng
        for (const i of [-2, -1, 0, 1])
          nho.push([Math.round(cx) + i, Y(-0.95), i === -2 ? GOLD : SUB, 1]);
        return;
      }
      if (ngang) {
        khoi(R < 7 ? -1.1 : -0.96, -0.74, () => R * 0.86, SUB, 52, 7, { lech: () => R * 0.66 });
        // lưỡi trai ở 40x52 dày ba hàng: chót giữ màu ở hàng giữa mà vẫn đủ viền trên, dưới
        if (R < 7)
          for (const i of [2, 3]) nho.push([Math.floor(cx + R * 1.52) - i + 1, Y(-0.85), SUB, 1]);
      }
      if (!ngang) khoi(-0.96, -0.74, (t) => R * (1.0 + 0.16 * t), SUB, 52, 7);
      const c = Math.round(cx + (ngang ? R * 0.62 : 0));
      dongNho(nho, [".gg.", "gggG", ".GG."], B, c - 2, y - 1);
    },
  },
  // chuông đồng úp đầu: quai trên đỉnh, vai dốc tròn, một đai ngang, núm gõ to màu phụ, miệng loe sáng
  101: {
    ten: "Kim chung",
    id: "hat_chuong",
    cho: "nam",
    ve({ R, cx, Y, khoi, nho, sau }) {
      khoi(-2.46, -2.18, () => R * 0.36, SUB, 53, 6);
      // vai dốc tròn, miệng loe; đai ngang sẫm hơn một bậc (gân dọc cùng sắc viền làm thân trông như mũ trụ)
      const y1 = Y(-0.74);
      const nua = (t) => R * (0.94 * Math.sqrt(Math.min(1, t * 1.7 + 0.2)) + 0.24 * t ** 4);
      khoi(-2.2, -0.74, nua, MAIN, 50, 5, {
        sac: (u, t, _x, y) =>
          y >= y1 - 1 ? 0 : t > 0.2 && t < 0.36 ? 2 : u > 0.5 ? 2 : u < -0.5 ? 0 : 1,
      });
      // núm gõ tròn màu phụ giữa thân, vệt sáng dưới đai
      const c = Math.round(cx);
      dongNho(nho, [".ss.", "ssSS", ".SS."], B, c - 2, Y(-1.36) - 1);
      const x = Math.round(cx + (sau ? 0.5 : -0.56) * R);
      for (const j of [0, 1]) nho.push([x, Y(-1.5) + j, WHITE, 0]);
    },
  },
  // quả táo úp đầu: vai phồng, cuống sẫm, một lá màu phụ, vệt sáng
  102: {
    ten: "Bình quả mạo",
    id: "hat_qua_tao",
    cho: "nu",
    ve({ R, cx, sau, Y, khoi, nho }) {
      khoi(-2.3, -1.9, () => 0.9, GRIP, 53, 6, { sac: () => 1 });
      khoi(-2, -0.74, (t) => R * 1.26 * Math.sin(Math.PI * (0.24 + 0.4 * t)), MAIN, 50, 5);
      const c = Math.round(cx);
      // lá có viền riêng (e) để không lẫn vào nền
      const la = ["..eee", ".essSe", "esSSe.", ".eee.."];
      const h = sau ? la.map((r) => [...r.padEnd(6, ".")].reverse().join("")) : la;
      dongNho(nho, h, { ...B, e: [SUB, 3] }, sau ? c - 6 : c + 1, Y(-2.1) - 2);
      const x = c + (sau ? 4 : -5);
      for (const j of [0, 1]) nho.push([x, Y(-1.5) + j, WHITE, 0]);
    },
  },
};
export const MU_TP32_MAU = {
  100: [0x3c64b0, 0xe04848],
  101: [0xb8803c, 0xc84038],
  102: [0xe04440, 0x5cb04c],
};

export const CHOANG_TP32 = {
  // đầu gấu nâu nhìn thẳng: hai tai tròn, mõm trắng, mũi sẫm
  65: {
    ten: "Hùng bi phi phong",
    id: "cloak_dau_gau",
    cho: "nam",
    dai: 0.04,
    xoe: 5.6,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        "..sss......SSS..",
        ".ssDss....SSDSS.",
        ".sDDsssssSSSDDS.",
        ".ssssssssssSSSS.",
        "..sssssssssSSS..",
        ".ssssssssssSSSS.",
        ".sskksssssSkkSS.",
        ".sskwsssssSkwSS.",
        ".ssssswwwwSSSSS.",
        ".sssswwkkwwSSSS.",
        "..ssswwkkwwSSS..",
        "..ssswwwwwWSSS..",
        "...ssswkkWSSS...",
        ".....sssSSS.....",
      ],
      8,
      (_y0, _cao, day) => day - 15,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
  // chong chóng giấy bốn cánh vàng và màu phụ, trục trắng
  66: {
    ten: "Phong xa phi phong",
    id: "cloak_chong_chong",
    cho: "nu",
    dai: 0.04,
    xoe: 5.6,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        "...ss.....gggg..",
        "..sss....ggggg..",
        ".ssss...gggggG..",
        ".sssss..ggggG...",
        ".sssssS.gggG....",
        "...ssSSkgG......",
        "......kwwk......",
        "......kwwk......",
        "......GgkSSss...",
        "....Gggg.Ssssss.",
        "...Ggggg..Sssss.",
        "..Gggggg..Sssss.",
        "..ggggg...ssss..",
        "..gggg....sss...",
      ],
      8,
      (_y0, _cao, day) => day - 15,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
};
export const CHOANG_TP32_MAU = { 65: [0x2c4a54, 0xa8703c], 66: [0x6c4c94, 0xf07890] };

export const MA_OUTFIT_TP32 = Object.keys(OUTFITS_TP32);
export const MA_MU_TP32 = Object.keys(MU_TP32);
export const MA_CHOANG_TP32 = Object.keys(CHOANG_TP32);
