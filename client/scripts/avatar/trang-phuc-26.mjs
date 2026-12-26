// Trang phục đợt hai mươi sáu (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 119-122, mũ 82-84, áo choàng 53-54. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-25.mjs`; món nào người dùng tick thì mới nối vào gói.
import { RAMP } from "./layers.mjs";
import { dongNho } from "./trang-phuc-13.mjs";
import { tranh } from "./trang-phuc-14.mjs";
import { B, hinhThu, hinhVat } from "./trang-phuc-15.mjs";
import { gan } from "./trang-phuc-17.mjs";
import { vat, vatNu } from "./trang-phuc-2.mjs";

const { MAIN, SUB, WHITE } = RAMP;
const TAY = {
  nam: { sleeve: { len: 0.92, flare: 2 }, skirt: vat(2.2) },
  nu: { sleeve: { len: 0.94, flare: 2.6 }, skirt: vatNu(3) },
};
const AO = { collar: "cheo", belt: true, chua_mep: true, hem: true, cuff: true, ...TAY };

export const OUTFITS_TP26 = {
  // vẹt nhìn nghiêng đậu trên cành: mỏ vàng khoằm, cánh pha vàng, đuôi dài thòng dưới cành
  119: {
    ten: "Anh vũ bào",
    id: "outfit_vet",
    cho: "chung",
    ...AO,
    ve: hinhThu(
      [
        "...sssss.....",
        "..sssssss....",
        ".gwwssssS....",
        "ggwkwssSSS...",
        "gGwwsssgSSS..",
        ".GssssggGSSS.",
        "..ssssgggGSS.",
        "..sssssggGGSS",
        "...sssssgGGSS",
        "bbbbkbkbbbbbb",
        ".......gGgGG.",
        "........gGGG.",
        ".........GG..",
      ],
      1,
    ),
  },
  // nải chuối vàng: ba quả cong chụm một cuống
  120: {
    ten: "Hương tiêu bào",
    id: "outfit_chuoi",
    cho: "chung",
    ...AO,
    ve: hinhVat(
      [
        "..........kk.",
        ".........bkk.",
        "........gbbg.",
        ".......ggbgGb",
        "......ggGbgGb",
        ".k...ggGbggGb",
        ".gg.ggGbggGb.",
        "..gggGbbgGGb.",
        "k...bbggGGb..",
        "gggggggGGb...",
        ".ggGGGGGb....",
        "...bbbbb.....",
      ],
      2,
    ),
  },
  // bóng dơi dang cánh trước trăng vàng, hai mắt trắng
  121: {
    ten: "Tiểu bức bào",
    id: "outfit_doi_con",
    cho: "nam",
    ...AO,
    ve: hinhVat(
      [
        "....ggggg....",
        "..ggggggggg..",
        ".kgggkgkgggk.",
        "kkkggkkkggkkk",
        "kkkkkwkwkkkkk",
        "kkkkkkkkkkkkk",
        "kkgkkkkkkkgkk",
        "kggggkkkggggk",
        ".ggGggkggGgG.",
        "..GGGGGGGGG..",
        "....GGGGG....",
      ],
      3,
    ),
  },
  // vương miện vàng năm chóp nạm ngọc
  122: {
    ten: "Kim quan quần",
    id: "outfit_vuong_mien",
    cho: "nu",
    ...AO,
    collar: "tim",
    ve: hinhVat(
      [
        "......s......",
        "w....gsg....w",
        "g..w.ggg.w..g",
        "gg.g.ggg.g.gG",
        "ggggggggGgGGG",
        "gggggsssgGGGG",
        "gsgggsssgGGsG",
        "ggggggsgGGGGG",
        "wGwGwGwGwGwGw",
        "GGGGGGGGGGGGG",
      ],
      2,
    ),
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP26_MAU = {
  119: [0x2c6c60, 0xe04848],
  120: [0x4c6cb8, 0x68b058],
  121: [0x5c4c98, 0xe07048],
  122: [0x8c3454, 0x50b8e0],
};

export const MU_TP26 = {
  // tuần lộc: gạc vàng nhiều nhánh, tai cụp, mõm trắng, mũi đỏ
  82: {
    ten: "Mũ tuần lộc",
    id: "hat_tuan_loc",
    cho: "chung",
    ve({ L, R, T, cx, ngang, sau, Y, khoi, nho }) {
      khoi(-1.8, -0.74, (t) => R * 1.04 * Math.sqrt(Math.min(1, 0.36 + t * 1.6)), MAIN, 50, 5);
      const c = Math.round(cx);
      const v = Math.round(R);
      const t0 = Y(-1.8);
      // cỡ 40x52 bớt một hàng: khung cúi, giơ tay đẩy đầu lên sát mép trên
      const GAC = ["g..g.", "gg.gg", ".gggG", "..gG.", "..GG."].filter(
        (_h, i) => i !== 3 || T.h > 38,
      );
      const yg = t0 + 1 - GAC.length;
      if (ngang) gan(L, T, GAC, c - 4, yg, 53, 4);
      else for (const s of [-1, 1]) gan(L, T, GAC, s < 0 ? c - v : c + v - 5, yg, 53, 4, s > 0); // prettier-ignore
      const TAI = ["mmm.", "mssm", ".mmm"];
      const yt = Y(-1.3);
      if (ngang) gan(L, T, TAI, c - 4, yt, 49, 7);
      else for (const s of [-1, 1]) gan(L, T, TAI, s < 0 ? c - v - 3 : c + v - 1, yt, 49, 4, s > 0); // prettier-ignore
      if (sau) dongNho(nho, [".ww.", "wwwW", ".wW."], B, c - 2, Y(-1.1));
      else if (ngang) dongNho(nho, ["k....", "..www", ".wwss", ".wwsS"], B, c + v - 4, Y(-1.36));
      else dongNho(nho, [".k....k.", "..wwww..", ".wwssww.", ".wwsSww."], B, c - 4, Y(-1.36));
    },
  },
  // mũ cao bồi: chóp lõm giữa, vành rộng cong hai đầu, đai màu phụ đính sao vàng
  83: {
    ten: "Mũ cao bồi",
    id: "hat_cao_boi",
    cho: "nam",
    ve({ L, R, T, cx, ngang, sau, Y, khoi, nho }) {
      khoi(-2.06, -0.96, (t) => R * (0.74 + 0.22 * t), MAIN, 52, 6);
      khoi(-1.02, -0.78, () => R * 1.5, MAIN, 50, 5);
      const c = Math.round(cx);
      const day = Y(-1.02);
      // hai đầu vành uốn lên
      const m = Math.round(R * 1.5);
      gan(L, T, ["MM.", "MMM", ".MM"], c - m - 1, day - 2, 50, 5);
      gan(L, T, [".MM", "MMM", "MM."], c + m - 2, day - 2, 50, 5);
      for (let x = 1; x < L.w - 1; x++)
        for (const j of [1, 2]) if (L.at(x, day - j) === MAIN && Math.abs(x + 0.5 - cx) < R) nho.push([x, day - j, SUB, j === 1 ? 2 : 0]); // prettier-ignore
      // nếp lõm trên chóp
      if (!ngang) dongNho(nho, ["d..d", ".dd."], B, c - 2, Y(-2.06) + 1);
      if (sau) return;
      dongNho(nho, [".g.", "ggg", "g.g"], B, ngang ? c + 1 : c - 2, day - 3);
    },
  },
  // mũ chong chóng: bốn múi đổi màu, trục vàng, hai cánh quạt trên đỉnh
  84: {
    ten: "Mũ chong chóng",
    id: "hat_chong_chong",
    cho: "chung",
    ve({ L, R, T, cx, ngang, sau, Y, khoi, nho }) {
      khoi(-1.74, -0.76, (t) => R * 1.06 * Math.sqrt(Math.min(1, 0.2 + t * 1.5)), MAIN, 50, 5);
      const c = Math.round(cx);
      const [t0, day] = [Y(-1.74), Y(-0.76)];
      for (let y = t0 + 1; y < day; y++)
        for (let x = 1; x < T.w - 1; x++) {
          if (L.at(x, y) !== MAIN) continue;
          // múi hẹp dần về đỉnh
          const u = (x + 0.5 - cx) / (R * 1.06 * Math.sqrt(Math.min(1, 0.2 + ((y - t0) / (day - t0)) * 1.5))); // prettier-ignore
          if (y >= day - 2) nho.push([x, y, WHITE, y === day - 1 ? 1 : 0]);
          else if (Math.abs(u) > 0.88) continue;
          else if (u < -0.46 || (u > 0 && u < 0.46)) nho.push([x, y, SUB, u < 0 ? 0 : 1]);
        }
      gan(L, T, ["sssss.wwwww", "sSSSSgwwwWW", ".sSS.g.WWW.", ".....G....."], c - 6, t0 - 3, 53, 4);
      if (!sau && !ngang) dongNho(nho, ["gg"], B, c - 1, day - 2);
    },
  },
};
export const MU_TP26_MAU = {
  82: [0xa06c44, 0xe84040],
  83: [0xb07840, 0x7c3428],
  84: [0x3c80d8, 0xe84c48],
};

export const CHOANG_TP26 = {
  // mặt thỏ: hai tai dài lòng hồng, mắt sẫm, má hồng, răng cửa
  53: {
    ten: "Thố diện phi phong",
    id: "cloak_mat_tho",
    cho: "nu",
    dai: 0.04,
    xoe: 5.1,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        "...ww......ww...",
        "..wssw....wssw..",
        "..wssw....wssw..",
        "..wssw....wssw..",
        "..wwsw....wsww..",
        "...wwwwwwwwww...",
        "..wwwwwwwwwwww..",
        ".wwwkwwwwwwkwwW.",
        ".wwwkwwwwwwkwwW.",
        ".wwwwwwsswwwwwW.",
        ".wsswwkwwkwwssW.",
        "..wwwwwkkwwwwW..",
        "...wwwwwwwwWW...",
      ],
      8,
      (_y0, _cao, day) => day - 14,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
  // mặt trời cười: tia dài tia ngắn, má đỏ, miệng cong
  54: {
    ten: "Tiếu nhật phi phong",
    id: "cloak_mat_troi_cuoi",
    cho: "nam",
    dai: 0.04,
    xoe: 5.9,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        ".......gg.......",
        "..g....gg....g..",
        "...g.gggggg.g...",
        "....gggggggg....",
        "...ggkggggkgg...",
        "gg.ggkggggkgG.gg",
        "gg.sggggggggs.gg",
        "...ggkggggkgG...",
        "....ggkkkkgG....",
        "...g.ggggGG.g...",
        "..g....gg....g..",
        ".......gg.......",
      ],
      8,
      (_y0, _cao, day) => day - 14,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
};
export const CHOANG_TP26_MAU = { 53: [0x5c8c6c, 0xf0a0b8], 54: [0x3464a8, 0xf07048] };

export const MA_OUTFIT_TP26 = Object.keys(OUTFITS_TP26);
export const MA_MU_TP26 = Object.keys(MU_TP26);
export const MA_CHOANG_TP26 = Object.keys(CHOANG_TP26);
