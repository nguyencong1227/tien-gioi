// Trang phục đợt mười bảy (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 83-86, mũ 55-57, áo choàng 35-36. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-16.mjs`; món nào người dùng tick thì mới nối vào gói.
import { RAMP } from "./layers.mjs";
import { dongNho } from "./trang-phuc-13.mjs";
import { tranh } from "./trang-phuc-14.mjs";
import { B, hinhVat } from "./trang-phuc-15.mjs";
import { du, vat, vatNu } from "./trang-phuc-2.mjs";

const { MAIN, WHITE } = RAMP;

export const OUTFITS_TP17 = {
  // gà trống trắng mào đỏ, đuôi cong
  83: {
    ten: "Hùng kê bào",
    id: "outfit_hung_ke",
    cho: "nam",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    nam: { sleeve: { len: 0.92, flare: 2.1 }, skirt: vat(2.2) },
    nu: { sleeve: { len: 0.94, flare: 2.5 }, skirt: vatNu(2.8) },
    ve: hinhVat(
      [
        "..s.s........",
        "..sss.....s..",
        ".wwww....sss.",
        ".wkww...ssSs.",
        "ggwww..ssS.S.",
        ".sswwwwsS.SS.",
        ".s.wwwwwwSS..",
        "...wwwwwWWS..",
        "...wwwwwWW...",
        "....wwwWW....",
        ".....g.g.....",
        "....gg.gg....",
      ],
      1,
    ),
  },
  // bó uất kim hương ba màu buộc nơ
  84: {
    ten: "Uất kim hương quần",
    id: "outfit_uat_kim_huong",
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
        "....w.w.w....",
        "....wwwWw....",
        "s.s.wwwWW.g.g",
        "sss.wwwWW.ggg",
        "ssS..WWW..ggG",
        ".S....m....G.",
        ".m..m.m....m.",
        ".mm.mmm...mm.",
        "..m..mm..mm..",
        "..mm..m.mm...",
        "...mm.mmm....",
        "...sssssS....",
        "...mmsSmm....",
      ],
      1,
      2,
      2,
    ),
  },
  // bạch tuộc đỏ tám vòi
  85: {
    ten: "Chương ngư dạ y",
    id: "outfit_chuong_ngu",
    cho: "chung",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: true,
    nam: { sleeve: { len: 0.92, flare: 2 }, skirt: vat(2.2) },
    nu: { sleeve: { len: 0.94, flare: 2.5 }, skirt: vatNu(2.8) },
    ve: hinhVat(
      [
        "....sssss....",
        "...sssssss...",
        "..sswssssSS..",
        "..swssssSSS..",
        "..swwssswwS..",
        "..swkssswkS..",
        "..ssssssSSS..",
        "...ssskssS...",
        "ss.sssssSS.ss",
        ".s.ss.s.SS.S.",
        ".sss.ss.S.SS.",
        "....ss..SS...",
        "..sss....SSS.",
      ],
      1,
      2,
      3,
    ),
  },
  // cá nóc phồng tròn, gai tua tủa
  86: {
    ten: "Hà đồn hải phục",
    id: "outfit_ha_don",
    cho: "nam",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: false,
    nam: { sleeve: { len: 0.9, flare: 1.9 }, skirt: vat(2.2) },
    nu: { sleeve: { len: 0.92, flare: 2.4 }, skirt: vatNu(2.8) },
    ve: hinhVat(
      [
        "...s..s..s...",
        ".s..sssss..s.",
        "...sssssss...",
        "..ssssssssS..",
        "s.swwssswwS.s",
        ".sswkssswkSS.",
        "sssssskssSSSS",
        ".swwwwwwwWSS.",
        "s.wwwwwwwW..S",
        "...wwwwwW....",
        ".s..wwww...S.",
        "...s....S....",
      ],
      2,
    ),
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP17_MAU = {
  83: [0x2c5468, 0xe04430],
  84: [0x3c8c58, 0xf0709c],
  85: [0x344470, 0xf06850],
  86: [0x3888a8, 0xf0c040],
};

/** Hình ký tự gắn lên mũ: `lat` lật gương. */
export const gan = (L, T, h, x, y, phan, sau, lat) =>
  h.forEach((r, j) =>
    [...(lat ? [...r].reverse().join("") : r)].forEach((q, i) => {
      if (B[q] && y + j > 0 && x + i > 0 && x + i < T.w - 1) L.put(x + i, y + j, ...B[q], phan, sau); // prettier-ignore
    }),
  );
export const MU_TP17 = {
  // cừu bông: viền lông xoăn thành cụm, mặt màu da bò, tai rủ ngang
  55: {
    ten: "Mũ cừu bông",
    id: "hat_cuu_bong",
    cho: "chung",
    ve({ L, R, T, cx, ngang, sau, Y, khoi, nho }) {
      const be = (t) => R * 1.08 * Math.sqrt(Math.min(1, 0.42 + t * 1.6));
      khoi(-1.84, -0.76, be, MAIN, 50, 5);
      const c = Math.round(cx);
      const v = Math.round(R);
      const t0 = Y(-1.84);
      const day = Y(-0.76);
      // cụm lông tròn chạy quanh mép mũ
      for (let i = -2; i <= 2; i++) gan(L, T, [".mm.", "mmmM", "mmMM"], c - 2 + i * 3, t0 - (i % 2 ? 1 : 2) + (Math.abs(i) > 1 ? 1 : 0), 50, 5); // prettier-ignore
      for (const s of [-1, 1]) for (const y of [t0 + 2, t0 + 5]) gan(L, T, [".m.", "mmM", ".M."], Math.round(cx + s * (be((y - t0) / (day - t0)) + 0.4)) - 1, y, 50, 5); // prettier-ignore
      // vân xoăn trên thân
      for (let y = t0 + 1; y < day; y++)
        for (let x = 1; x < T.w - 1; x++)
          if (L.at(x, y) === MAIN && du(x - c + (du(y - t0, 6) < 3 ? 0 : 2), 5) < 2 && du(y - t0, 3) === 2) nho.push([x, y, MAIN, 2]); // prettier-ignore
      for (const s of [-1, 1]) {
        if (ngang && s > 0) continue;
        gan(L, T, ["SSS.", "SSSD", "SDDD", ".DD."], ngang ? c - 3 : s < 0 ? c - v - 2 : c + v - 1, Y(-1.3), 53, 5.6, s > 0); // prettier-ignore
      }
      if (sau) return;
      if (ngang) {
        gan(L, T, ["SSS.", "SSSS", "SSSS", "SSS."], c + v - 3, Y(-1.44), 54, 6);
        dongNho(nho, ["wk", "wk"], B, c + v - 2, Y(-1.36));
      } else
        dongNho(
          nho,
          ["..SSSS..", ".SwSSwS.", ".SkSSkS.", ".SSSSSD.", "..SkkD.."],
          B,
          c - 4,
          Y(-1.44),
        );
    },
  },
  // quả đào tiên: chóp nhọn, rãnh cong, hai lá xanh
  56: {
    ten: "Mũ đào tiên",
    id: "hat_dao_tien",
    cho: "nu",
    ve({ L, R, T, cx, ngang, sau, Y, khoi, nho }) {
      khoi(-1.78, -0.74, (t) => R * 1.16 * Math.sqrt(Math.min(1, 0.36 + t * 1.8)), MAIN, 50, 5);
      const c = Math.round(cx);
      const v = Math.round(R);
      const t0 = Y(-1.78);
      gan(L, T, ["..m...", "..mm..", ".mmmM.", "mmmMMM"], c - 2, t0 - 3, 50, 5);
      // rãnh giữa cong từ chóp xuống
      const lech = ngang ? 3 : sau ? 0 : 1;
      for (let y = t0 - 1; y < Y(-0.9); y++) {
        const u = (y - t0) / (Y(-0.9) - t0);
        nho.push([c + Math.round(Math.sin(Math.max(0, u) * Math.PI) * lech) - (sau ? 1 : 0), y, MAIN, u > 0.6 ? 2 : 3]); // prettier-ignore
      }
      // lá mọc từ cuống ở gáy, chìa sang hai bên
      const LA = ["ss...", "ssss.", ".ssSS", "..SSS"];
      for (const s of [-1, 1]) {
        if (ngang && s > 0) continue;
        gan(L, T, LA, ngang ? c - v - 2 : s < 0 ? c - v - 2 : c + v - 3, Y(-1.16), 53, 5.6, s > 0);
      }
    },
  },
  // khỉ con: mặt màu da hình trái tim, tai tròn hai bên
  57: {
    ten: "Mũ khỉ con",
    id: "hat_khi_con",
    cho: "nam",
    ve({ L, R, T, cx, ngang, sau, Y, khoi, nho }) {
      khoi(-1.9, -0.76, (t) => R * 1.04 * Math.sqrt(Math.min(1, 0.42 + t * 1.6)), MAIN, 50, 5);
      const c = Math.round(cx);
      const v = Math.round(R);
      // chỏm lông dựng trên đỉnh
      gan(L, T, ["m..m.", ".mmM."], c - 2, Y(-1.9) - 2, 50, 5);
      const TAI = [".mm.", "mssm", "mssM", ".mM."];
      for (const s of [-1, 1]) {
        if (ngang && s > 0) continue;
        gan(L, T, sau ? TAI.map((h) => h.replaceAll("s", "M")) : TAI, ngang ? c - 3 : s < 0 ? c - v - 3 : c + v - 1, Y(-1.46), 53, 5.6, s > 0); // prettier-ignore
      }
      if (sau) {
        // xoáy lông sau gáy
        dongNho(nho, [".dd.", "d..d", "d.d.", ".d.."], B, c - 2, Y(-1.5));
        return;
      }
      if (ngang) {
        gan(L, T, ["sss", "skS", "skS", "sSS"], c + v - 2, Y(-1.5), 54, 6);
      } else dongNho(nho, [".ss..ss.", "sksssskS", "sksssskS", ".sskkSS.", "..sSSS.."], B, c - 4, Y(-1.6)); // prettier-ignore
    },
  },
};
export const MU_TP17_MAU = {
  55: [0xf4eee0, 0x8c6048],
  56: [0xf898a8, 0x58b058],
  57: [0x8c5838, 0xf0c090],
};

export const CHOANG_TP17 = {
  // cá heo nhảy qua trăng tròn trên sóng
  35: {
    ten: "Ngọc đồn phi phong",
    id: "cloak_ngoc_don",
    cho: "nu",
    dai: 0.04,
    xoe: 5.4,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        "......ggggg.....",
        "....sggggggg....",
        "....sssgggggg...",
        "..sssssssssgg...",
        "..sksssssssssg..",
        "SSSssswwSsssss..",
        "..wwwwgggSsssss.",
        ".....gggSs.Ssss.",
        "........SS..Ssss",
        ".............SSs",
        "............ss.s",
        "S....w....w.....",
        "..wwwwww.wwww.ww",
        "wwwvwwwwwwvwwwvw",
      ],
      8,
      (_y0, _cao, day) => day - 15,
      (a, b, cao) => (du(a * 7 + b * 5, 41) === 0 && b < cao * 0.6 ? [WHITE, 0] : [MAIN, b < cao * 0.35 ? 2 : 1]), // prettier-ignore
    ),
  },
  // bọ cạp vàng giơ càng, đuôi cong có ngòi đỏ
  36: {
    ten: "Thiên hạt phi phong",
    id: "cloak_thien_hat",
    cho: "nam",
    dai: 0.04,
    xoe: 5.2,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        ".g.g........g.g.",
        "gg.gg......gg.gg",
        "gggG........gggG",
        ".ggG........ggG.",
        "...gG.gggG.gG...",
        "....gggkgkGG....",
        "g.g..gggggG..g.G",
        ".g.gggggGGGgG.G.",
        "..g..gggGGG..G..",
        ".g.gggggGGGgG.G.",
        "g..g..gggG..G..G",
        "......gggG......",
        ".......gG...ss..",
        ".......gG....sS.",
        ".......ggG..gG..",
        "........ggggG...",
      ],
      8,
      (_y0, _cao, day) => day - 18,
      // nền cát sẫm có vệt gió
      (a, b, cao) => (du(b, 6) === 0 && du(a + b, 9) < 4 ? [MAIN, 1] : [MAIN, b < cao * 0.35 ? 3 : 2]), // prettier-ignore
    ),
  },
};
export const CHOANG_TP17_MAU = { 35: [0x38589c, 0x88c0e8], 36: [0x6c4468, 0xe84838] };

export const MA_OUTFIT_TP17 = Object.keys(OUTFITS_TP17);
export const MA_MU_TP17 = Object.keys(MU_TP17);
export const MA_CHOANG_TP17 = Object.keys(CHOANG_TP17);
