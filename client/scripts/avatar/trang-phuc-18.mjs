// Trang phục đợt mười tám (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 87-90, mũ 58-60, áo choàng 37-38. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-17.mjs`; món nào người dùng tick thì mới nối vào gói.
import { RAMP } from "./layers.mjs";
import { dongNho } from "./trang-phuc-13.mjs";
import { tranh } from "./trang-phuc-14.mjs";
import { B, hinhVat } from "./trang-phuc-15.mjs";
import { gan } from "./trang-phuc-17.mjs";
import { du, vat, vatNu } from "./trang-phuc-2.mjs";

const { GOLD, MAIN, SUB, WHITE } = RAMP;

export const OUTFITS_TP18 = {
  // bọ rùa đỏ chấm đen nhìn từ trên
  87: {
    ten: "Hồng giáp trùng bào",
    id: "outfit_bo_rua",
    cho: "nam",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    nam: { sleeve: { len: 0.92, flare: 2 }, skirt: vat(2.2) },
    nu: { sleeve: { len: 0.94, flare: 2.4 }, skirt: vatNu(2.8) },
    ve: hinhVat(
      [
        "...k.....k...",
        "....k.k.k....",
        "....kkkkk....",
        "....wkkkw....",
        "...ssskssS...",
        "..ssssksssS..",
        ".skkssksskkS.",
        ".skkssksskkS.",
        ".sssssksssSS.",
        ".sskkskskkSS.",
        "..skkskskkS..",
        "...ssskSSS...",
        ".....SkS.....",
      ],
      1,
    ),
  },
  // hai quả anh đào chung cuống, lá sáng
  88: {
    ten: "Anh đào quần",
    id: "outfit_anh_dao",
    cho: "nu",
    collar: "tim",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    nam: { sleeve: { len: 0.9, flare: 2 }, skirt: vat(2.2) },
    nu: { sleeve: { len: 0.94, flare: 2.8 }, skirt: vatNu(3) },
    ve: hinhVat(
      [
        "......kmmmk..",
        ".....kmmmmmk.",
        "....kk.kkkk..",
        "...k...k.....",
        "..k.....k....",
        ".sss....sss..",
        "swsss..swsss.",
        "swsSS..swsSS.",
        "sssSS..sssSS.",
        ".sSS....sSS..",
      ],
      3,
    ),
  },
  // hải đăng đỏ trắng rọi hai luồng sáng trên sóng
  89: {
    ten: "Hải đăng dạ bào",
    id: "outfit_hai_dang",
    cho: "chung",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: false,
    nam: { sleeve: { len: 0.92, flare: 2 }, skirt: vat(2.2) },
    nu: { sleeve: { len: 0.94, flare: 2.5 }, skirt: vatNu(2.8) },
    ve: hinhVat(
      [
        "......s......",
        ".....ssS.....",
        "gg..ssssS..gg",
        ".gggkgggkggg.",
        "gg..kgggk..gg",
        "....wwwWW....",
        "....sssSS....",
        "....sssSS....",
        "...wwwwWWW...",
        "...wwwwWWW...",
        "...ssssSSS...",
        "w.wsssssSSw.w",
        "wwwmwwwmwwwww",
      ],
      1,
      2,
      3,
    ),
  },
  // hồng hạc co một chân
  90: {
    ten: "Hồng hạc thuỷ y",
    id: "outfit_hong_hac",
    cho: "nu",
    collar: "tim",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: false,
    nam: { sleeve: { len: 0.9, flare: 1.9 }, skirt: vat(2.2) },
    nu: { sleeve: { len: 0.92, flare: 2.6 }, skirt: vatNu(3) },
    ve: hinhVat(
      [
        "..sss........",
        ".sskss.......",
        ".ww.sS.......",
        ".k..sS.......",
        "...sS..sss...",
        "..sS.sssssss.",
        "..sSssssssSSS",
        "...sssssSSS..",
        ".....sSSs....",
        "......s..s...",
        "......s.s....",
        "......sss....",
        "......s......",
      ],
      2,
    ),
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP18_MAU = {
  87: [0x4c8c58, 0xe04038],
  88: [0x3c8460, 0xe03c54],
  89: [0x344878, 0xe05048],
  90: [0x3898a0, 0xf888a8],
};

export const MU_TP18 = {
  // gấu túi: tai to xù lòng trắng, mũi đen lớn
  58: {
    ten: "Mũ gấu túi",
    id: "hat_gau_tui",
    cho: "chung",
    ve({ L, R, T, cx, ngang, sau, Y, khoi, nho }) {
      khoi(-1.84, -0.76, (t) => R * 1.04 * Math.sqrt(Math.min(1, 0.42 + t * 1.6)), MAIN, 50, 5);
      const c = Math.round(cx);
      const v = Math.round(R);
      const TAI = [".mm..", "mmmm.", "mwwmm", "mwwwM", ".MMM."];
      for (const s of [-1, 1]) {
        if (ngang && s > 0) continue;
        gan(L, T, sau ? TAI.map((h) => h.replaceAll("w", "M")) : TAI, ngang ? c - 4 : s < 0 ? c - v - 3 : c + v - 2, Y(-1.8), 53, 5.6, s > 0); // prettier-ignore
      }
      if (sau) return;
      if (ngang) {
        dongNho(nho, ["k..", "..k", ".kk", ".kk"], B, c + v - 3, Y(-1.5));
      } else dongNho(nho, ["k..kk..k", "...kk...", "...kk...", "..wwww.."], B, c - 4, Y(-1.5));
    },
  },
  // bánh vòng: lớp kem màu chảy viền trên cốt bánh, hạt đường rắc, lỗ giữa
  59: {
    ten: "Mũ bánh vòng",
    id: "hat_banh_vong",
    cho: "nu",
    ve({ L, R, cx, Y, khoi, nho }) {
      khoi(-2.1, -0.74, (t) => R * 1.24 * Math.sqrt(Math.min(1, 0.4 + t * 2.2, 0.5 + (1 - t) * 2)), SUB, 50, 5); // prettier-ignore
      const c = Math.round(cx);
      const [t0, day] = [Y(-2.1), Y(-0.74)];
      for (let y = t0 - 1; y <= day; y++)
        for (let x = 1; x < L.w - 1; x++) {
          if (L.at(x, y) !== SUB) continue;
          const i = x - c;
          // mép kem chảy lượn sóng
          const chay = t0 + 6 + [0, 1, 1, 0, -1][du(i, 5)];
          if (y > chay) continue;
          const hat = du(i * 3 + (y - t0) * 5, 17);
          nho.push([x, y, ...(hat === 0 ? [WHITE, 0] : hat === 6 ? [GOLD, 0] : [MAIN, i > R * 0.7 ? 1 : 0])]); // prettier-ignore
        }
      // lỗ giữa nhìn chếch từ trên, kem bao kín quanh lỗ
      dongNho(nho, [".dddddd.", "dddddddd", ".DDDDDD."], B, c - 4, t0 + 1);
    },
  },
  // gấu mèo: tai nhọn, mặt nạ sẫm quanh mắt, mõm trắng
  60: {
    ten: "Mũ gấu mèo",
    id: "hat_gau_meo",
    cho: "nam",
    ve({ L, R, T, cx, ngang, sau, Y, khoi, nho }) {
      khoi(-1.84, -0.76, (t) => R * 1.06 * Math.sqrt(Math.min(1, 0.42 + t * 1.6)), MAIN, 50, 5);
      const c = Math.round(cx);
      const v = Math.round(R);
      const TAI = ["mm..", "mwm.", "mwwm", "mmmm"];
      for (const s of [-1, 1]) {
        if (ngang && s > 0) continue;
        gan(L, T, sau ? TAI.map((h) => h.replaceAll("w", "M")) : TAI, ngang ? c - 2 : s < 0 ? c - v : c + v - 4, Y(-1.84) - 2, 53, 5.6, s > 0); // prettier-ignore
      }
      if (sau) {
        // đuôi khoanh sọc sau gáy
        dongNho(nho, [".SSSSSS.", "........", ".SSSSSS.", "........", "..SSSS.."], B, c - 4, Y(-1.5)); // prettier-ignore
        return;
      }
      if (ngang) {
        dongNho(nho, ["wwww", "DDwD", "DDkD", "wwww", ".wwk"], B, c + v - 4, Y(-1.56));
      } else dongNho(nho, [".wwmmww.", "DDDwwDDD", "DwkwwkwD", ".SwwwwS.", "..wkkw.."], B, c - 4, Y(-1.56)); // prettier-ignore
    },
  },
};
export const MU_TP18_MAU = {
  58: [0xa8b0bc, 0x707888],
  59: [0xf890b0, 0xd89850],
  60: [0x989ca4, 0x383c48],
};

export const CHOANG_TP18 = {
  // pháo hoa nở trên trời đêm: ba chùm vàng, đỏ, trắng
  37: {
    ten: "Yên hoa phi phong",
    id: "cloak_yen_hoa",
    cho: "nu",
    dai: 0.04,
    xoe: 5.4,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        "...g............",
        "g..g..g....s....",
        ".g.g.g..s..s..s.",
        "..ggg....s.s.s..",
        "gggwggg...sss...",
        "..ggg...ssswsss.",
        ".g.g.g....sss...",
        "g..g..g..s.s.s..",
        "...G....s..s..s.",
        "...G...w...S....",
        "....w..w..w.....",
        ".....w.w.w..S...",
        "......www.......",
        "...wwwwgwwww....",
        "......www.......",
        ".....w.w.w......",
        "....w..w..w.....",
      ],
      8,
      (_y0, _cao, day) => day - 18,
      (a, b, cao) => (du(a * 5 + b * 7, 43) === 0 ? [WHITE, 2] : [MAIN, b < cao * 0.35 ? 3 : 2]), // prettier-ignore
    ),
  },
  // hổ mang nhìn nghiêng: ngóc đầu bành mang, lưỡi chẻ, thân cuộn (hình gói trong 13 hàng dưới, trên nữa là tóc dài che)
  38: {
    ten: "Mãng xà phi phong",
    id: "cloak_mang_xa",
    cho: "nam",
    dai: 0.04,
    xoe: 5.2,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        ".....kkkkk......",
        "....ksssssk.....",
        "g..ksskssssk....",
        ".ggssssswssSk...",
        "g..kkkkWwssSk...",
        "......kwWssSk...",
        ".....ksWwsSk....",
        "....kssWssSk....",
        "...ksswsSSk.....",
        "..kkkkkkkkkkkk..",
        ".ksssssssssssSk.",
        "ksSkkkkkkkkkkSsk",
        ".kkSSSSSSSSSSkk.",
      ],
      8,
      (_y0, _cao, day) => day - 14,
      (a, b, cao) => (du(b, 7) === 0 && du(a + b, 11) < 3 ? [MAIN, 1] : [MAIN, b < cao * 0.35 ? 3 : 2]), // prettier-ignore
    ),
  },
};
export const CHOANG_TP18_MAU = { 37: [0x3c3c80, 0xf06078], 38: [0x5c4480, 0x68b85c] };

export const MA_OUTFIT_TP18 = Object.keys(OUTFITS_TP18);
export const MA_MU_TP18 = Object.keys(MU_TP18);
export const MA_CHOANG_TP18 = Object.keys(CHOANG_TP18);
