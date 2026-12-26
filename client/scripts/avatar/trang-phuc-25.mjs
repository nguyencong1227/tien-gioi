// Trang phục đợt hai mươi lăm (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 115-118, mũ 79-81, áo choàng 51-52. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-24.mjs`; món nào người dùng tick thì mới nối vào gói.
import { RAMP } from "./layers.mjs";
import { dongNho } from "./trang-phuc-13.mjs";
import { tranh } from "./trang-phuc-14.mjs";
import { B, hinhVat } from "./trang-phuc-15.mjs";
import { gan } from "./trang-phuc-17.mjs";
import { du, vat, vatNu } from "./trang-phuc-2.mjs";

const { MAIN, SUB } = RAMP;
const TAY = {
  nam: { sleeve: { len: 0.92, flare: 2 }, skirt: vat(2.2) },
  nu: { sleeve: { len: 0.94, flare: 2.6 }, skirt: vatNu(3) },
};

export const OUTFITS_TP25 = {
  // đầu ngựa nhìn nghiêng như quân cờ, bờm sẫm, đế vàng
  115: {
    ten: "Tuấn mã bào",
    id: "outfit_tuan_ma",
    cho: "nam",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    ...TAY,
    ve: hinhVat(
      [
        ".....s.s.....",
        "....sssskk...",
        "...ssssskkk..",
        "..skssssSkk..",
        ".sssssssSkkk.",
        "ssssssssSkkk.",
        "sksss.sssSkk.",
        ".ss...sssSkk.",
        ".....ssssSk..",
        "....sssssSk..",
        "...ggggggggg.",
        "...GGGGGGGGG.",
      ],
      2,
    ),
  },
  // ô giấy dầu xoè: múi trắng xen múi màu, cán vàng cong
  116: {
    ten: "Du tán quần",
    id: "outfit_o_giay",
    cho: "nu",
    collar: "tim",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    ...TAY,
    ve: hinhVat(
      [
        "......g......",
        "....sswSS....",
        "..ssswwwSSS..",
        ".sssswwwSSSS.",
        "sssswwwwwSSSS",
        "sssswwwwwSSSS",
        "s.ss.www.SS.S",
        "......g......",
        "......g......",
        "......G......",
        "......g......",
        "....g.G......",
        "....ggg......",
      ],
      2,
    ),
  },
  // cừu bông nhìn nghiêng: lông trắng, mặt và chân sẫm, lục lạc
  117: {
    ten: "Miên dương bào",
    id: "outfit_cuu_bong",
    cho: "chung",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    ...TAY,
    ve: hinhVat(
      [
        "...ww.ww.ww..",
        "..wwwwwwwwww.",
        ".wwwwwwwwwwww",
        "kkkwwWwwwWwww",
        "kwkkwwwwwwwwW",
        "kkkkwWwwwWwwW",
        ".kkgwwwwwwwWW",
        "...ggWwwwWWW.",
        "....WWWWWWW..",
        "....kk..kk...",
        "....kk..kk...",
      ],
      2,
    ),
  },
  // ngọn nến cháy, sáp chảy, đĩa vàng có quai
  118: {
    ten: "Lạp chúc bào",
    id: "outfit_ngon_nen",
    cho: "chung",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    ...TAY,
    ve: hinhVat(
      [
        "......g......",
        ".....ggg.....",
        ".....gwg.....",
        ".....GwG.....",
        "......k......",
        "....sssss....",
        "....swssS....",
        "....swssS....",
        "....swssS....",
        "....sssSS....",
        "..ggggggggg.g",
        "..GGGGGGGGGg.",
      ],
      2,
    ),
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP25_MAU = {
  115: [0x2c5848, 0xb87850],
  116: [0x44548c, 0xe05868],
  117: [0x4c84b0, 0xe8a0b8],
  118: [0x342c54, 0xd84848],
};

export const MU_TP25 = {
  // voi con: tai lớn lòng hồng hai bên, vòi có ngấn giữa trán, ngà trắng
  79: {
    ten: "Mũ voi con",
    id: "hat_voi_con",
    cho: "chung",
    ve({ L, R, T, cx, ngang, sau, Y, khoi, nho }) {
      khoi(-2.16, -0.74, (t) => R * 1.02 * Math.sqrt(Math.min(1, 0.3 + t * 1.5)), MAIN, 50, 5);
      const c = Math.round(cx);
      const v = Math.round(R);
      const TAI = [".mmm.", "mmssm", "msssm", "msSsm", "mmSsm", ".mmm."];
      const lung = TAI.map((h) => h.replaceAll(/[sS]/g, "M"));
      const yt = Y(-0.74) - 6;
      if (ngang) gan(L, T, TAI, c - 5, yt, 49, 7);
      else for (const s of [-1, 1]) gan(L, T, sau ? lung : TAI, s < 0 ? c - v - 4 : c + v - 1, yt, 49, 4, s > 0); // prettier-ignore
      if (sau) dongNho(nho, [".d.", ".d.", ".d.", "sSs"], B, c - 2, Y(-1.3));
      else if (ngang) dongNho(nho, ["k......", "..dddd.", "..mmmMd", "..wwdmd", "...wdmd", "....dmd", "....ddd"], B, c + v - 3, yt + 1); // prettier-ignore
      else dongNho(nho, ["k..mm..k", "..dmMd..", ".wdmMdw.", ".wdMMdw.", "..dmMd..", "..dmMd..", "...dd..."], B, c - 4, yt + 1); // prettier-ignore
    },
  },
  // sứa biển: chuông tròn đốm trắng, viền lượn sóng, tua rủ hai bên má
  80: {
    ten: "Mũ sứa biển",
    id: "hat_sua_bien",
    cho: "nu",
    ve({ L, R, T, cx, ngang, sau, Y, khoi, nho }) {
      khoi(-2.2, -0.74, (t) => R * 1.2 * Math.sqrt(Math.min(1, 0.2 + t * 1.5)), MAIN, 50, 5);
      const c = Math.round(cx);
      const v = Math.round(R);
      const day = Y(-0.74);
      for (let y = day - 4; y <= day; y++)
        for (let x = 1; x < T.w - 1; x++) {
          if (L.at(x, y) !== MAIN) continue;
          if (y >= day - 2 - (du(x - c, 4) < 2 ? 1 : 0)) nho.push([x, y, SUB, y === day - 1 ? 1 : 0]); // prettier-ignore
        }
      dongNho(nho, [".ww.....", ".ww..ww.", "w....ww."], B, c - 4, Y(-1.86));
      // tua đặt sau viền mực: nét mảnh vẽ thành khối thì bị mực nuốt
      const TUA = ["sS", "sS", "Ss", "Ss", "sS", "sS", "Ss", ".s"];
      const cot = ngang ? [c - v - 2, c - v + 2] : sau ? [c - v - 2, c - 4, c + 2, c + v] : [c - v - 2, c + v]; // prettier-ignore
      cot.forEach((x, i) => dongNho(nho, i % 2 ? TUA.slice(0, 6) : TUA, B, x, day + 1));
    },
  },
  // sư tử con: bờm nâu xù thành múi, mặt vàng, tai tròn, mũi sẫm
  81: {
    ten: "Mũ sư tử con",
    id: "hat_su_tu_con",
    cho: "nam",
    ve({ L, R, T, cx, ngang, sau, Y, khoi, nho }) {
      const be = (t) => R * 1.14 * Math.sqrt(Math.min(1, 0.4 + t * 1.6));
      khoi(-1.96, -0.74, be, SUB, 50, 5);
      const c = Math.round(cx);
      const v = Math.round(R);
      const [t0, day] = [Y(-1.96), Y(-0.74)];
      // múi bờm chạy quanh mép
      for (let i = -2; i <= 2; i++) gan(L, T, [".ss.", "sssS", "ssSD"], c - 2 + i * 3, t0 - (i % 2 ? 1 : 2) + (Math.abs(i) > 1 ? 1 : 0), 50, 5); // prettier-ignore
      for (const s of [-1, 1]) for (const y of [t0 + 1, day - 3]) gan(L, T, [".s.", "ssS", ".S."], Math.round(cx + s * (be((y - t0) / (day - t0)) + 0.6)) - 1, y, 50, 5); // prettier-ignore
      if (sau) {
        dongNho(nho, ["D..DD..D", ".DD..DD.", "D..DD..D", ".DD..DD."], B, c - 4, Y(-1.7));
        return;
      }
      if (ngang) dongNho(nho, [".mm...", "mSmmm.", "mmmmmm", "mmmkmm", "mmmmwk", ".mmmww"], B, c + v - 5, day - 6); // prettier-ignore
      else dongNho(nho, ["mm......mm", "mSmmmmmmSm", ".mmmmmmmm.", ".mkmmmmkm.", ".mmwkkwmm.", "..mwwwwm.."], B, c - 5, day - 6); // prettier-ignore
    },
  },
};
export const MU_TP25_MAU = {
  79: [0x8ca0c0, 0xf0a0b8],
  80: [0xc888e8, 0xf0a8d8],
  81: [0xf0b848, 0xa85828],
};

export const CHOANG_TP25 = {
  // mặt cáo: tai nhọn lòng sẫm, hai má trắng, mũi đen
  51: {
    ten: "Hồ diện phi phong",
    id: "cloak_mat_cao",
    cho: "nu",
    dai: 0.04,
    xoe: 5.1,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        "s..............s",
        "sks..........sks",
        "skks.ssssss.skks",
        "skssssssssssssks",
        "sssssssssssssssS",
        "ssskksssssskkssS",
        "wwwwksssssskwwww",
        "wwwwwwsssswwwwww",
        ".wwwwwwsswwwwww.",
        "..wwwwwwwwwwww..",
        "....wwwwwwww....",
        "......wkkw......",
        ".......kk.......",
      ],
      8,
      (_y0, _cao, day) => day - 14,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
  // cá mập nhìn thẳng: vây lưng, miệng há, hai hàm răng nhọn
  52: {
    ten: "Sa ngư phi phong",
    id: "cloak_ca_map",
    cho: "nam",
    dai: 0.04,
    xoe: 5.9,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        ".......ss.......",
        "......ssss......",
        "....ssssssss....",
        "..ssssssssssss..",
        ".sskssssssssksS.",
        ".ssssssssssssSS.",
        "sswwwwwwwwwwwwSS",
        "swwkwwkwwkwwkwwS",
        "swkkkwkkkkwkkkwS",
        "swkkkkkkkkkkkkwS",
        "swkwkkwkkwkkwkwS",
        ".wwwwwwwwwwwwww.",
        "..wwwwwwwwwwww..",
        "....wwwwwwww....",
      ],
      8,
      (_y0, _cao, day) => day - 16,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
};
export const CHOANG_TP25_MAU = { 51: [0x3c5c54, 0xf08848], 52: [0x283c5c, 0x7c9cc0] };

export const MA_OUTFIT_TP25 = Object.keys(OUTFITS_TP25);
export const MA_MU_TP25 = Object.keys(MU_TP25);
export const MA_CHOANG_TP25 = Object.keys(CHOANG_TP25);
