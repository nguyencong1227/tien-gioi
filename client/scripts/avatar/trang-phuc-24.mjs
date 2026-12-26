// Trang phục đợt hai mươi bốn (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 111-114, mũ 76-78, áo choàng 49-50. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-23.mjs`; món nào người dùng tick thì mới nối vào gói.
import { RAMP } from "./layers.mjs";
import { dongNho } from "./trang-phuc-13.mjs";
import { tranh } from "./trang-phuc-14.mjs";
import { B, hinhVat } from "./trang-phuc-15.mjs";
import { gan } from "./trang-phuc-17.mjs";
import { du, vat, vatNu } from "./trang-phuc-2.mjs";

const { GOLD, GRIP, MAIN, SUB, WHITE } = RAMP;
const TAY = {
  nam: { sleeve: { len: 0.92, flare: 2 }, skirt: vat(2.2) },
  nu: { sleeve: { len: 0.94, flare: 2.6 }, skirt: vatNu(3) },
};

export const OUTFITS_TP24 = {
  // lạc đà hai bướu nhìn nghiêng, tấm phủ vàng giữa hai bướu
  111: {
    ten: "Lạc đà bào",
    id: "outfit_lac_da",
    cho: "nam",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    ...TAY,
    ve: hinhVat(
      [
        ".sss.........",
        "sksS...s..s..",
        "sssS..sssssS.",
        "..sS..sgggsSS",
        "..sS.ssgGgsSS",
        "..sssssgggsSS",
        "..SsssSgGgsSS",
        "...SssssssSSs",
        "....sSsssSs.s",
        "....s.S.s.S..",
        "....s.S.s.S..",
        "....k.k.k.k..",
      ],
      2,
    ),
  },
  // cỏ bốn lá: bốn hình tim quay chót vào giữa, cuống cong
  112: {
    ten: "Tứ diệp quần",
    id: "outfit_co_bon_la",
    cho: "nu",
    collar: "tim",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    ...TAY,
    ve: hinhVat(
      [
        "....ss.ss....",
        "...sssssss...",
        "....sssss....",
        "ss...sss...ss",
        "ssss..s..ssss",
        ".sssssgssssS.",
        "ssss..S..SSSS",
        "ss...SSS...SS",
        "....SSSSS.k..",
        "...SSSSSSSk..",
        "....SS.SS.k..",
        ".........k...",
      ],
      2,
    ),
  },
  // chìa khoá vàng: vòng tròn nạm ngọc, thân dài, hai răng
  113: {
    ten: "Kim thược bào",
    id: "outfit_chia_khoa",
    cho: "chung",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    ...TAY,
    ve: hinhVat(
      [
        "....ggggg....",
        "...ggGGGgg...",
        "..ggG.s.Ggg..",
        "..gG.sws.Gg..",
        "..gG.sSs.Gg..",
        "..ggG.S.Ggg..",
        "...ggGGGgg...",
        "....ggggG....",
        ".....wgG.....",
        ".....wgGggg..",
        ".....wgG.gG..",
        ".....wgGggg..",
        ".....ggG.....",
      ],
      2,
    ),
  },
  // sao biển năm cánh có mặt cười
  114: {
    ten: "Hải tinh bào",
    id: "outfit_sao_bien",
    cho: "chung",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    ...TAY,
    ve: hinhVat(
      [
        "......s......",
        "......s......",
        ".....sws.....",
        ".....sss.....",
        "sssssssssssss",
        ".sswsssssswS.",
        "..ssksssksS..",
        "...sssssss...",
        "...sskkssSS..",
        "..swss.sswS..",
        "..ss.....sS..",
        ".ss.......sS.",
      ],
      2,
    ),
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP24_MAU = {
  111: [0x2c6c78, 0xd8a468],
  112: [0x8c5c94, 0x58b850],
  113: [0x3c3468, 0xe04860],
  114: [0x2c5c94, 0xf08048],
};

export const MU_TP24 = {
  // bánh mì kẹp: vỏ trên phồng rắc vừng, dưới là rau, phô mai, thịt, vỏ đáy
  76: {
    ten: "Mũ bánh mì kẹp",
    id: "hat_banh_mi_kep",
    cho: "chung",
    ve({ L, R, T, cx, Y, khoi, nho }) {
      khoi(-2.3, -0.72, (t) => R * 1.2 * Math.sqrt(Math.min(1, 0.3 + t * 1.6)), MAIN, 50, 5);
      const c = Math.round(cx);
      const [t0, day] = [Y(-2.3), Y(-0.72)];
      const le = Math.round(R * 0.25) + 1;
      for (let y = t0; y <= day; y++)
        for (let x = 1; x < T.w - 1; x++) {
          if (L.at(x, y) !== MAIN) continue;
          const i = x - c;
          const j = day - y;
          const luon = du(i, 4) < 2 ? 1 : 0;
          // đếm từ đáy lên: vỏ đáy, thịt, phô mai có giọt chảy, rau mép lượn
          if (j === 2) nho.push([x, y, ...(du(i, 5) === 0 ? [GOLD, 0] : [GRIP, 2])]);
          else if (j === 3) nho.push([x, y, GOLD, 0]);
          else if (j === 4 || (j === 5 && luon)) nho.push([x, y, SUB, luon ? 0 : 1]);
          // hạt vừng: chừa chỗ hai bên để góc chéo dời hạt đi vẫn nằm trong vỏ
          else if ((y === t0 + 1 ? i === -1 : y === t0 + 2 && du(i, 6) === 2) && L.at(x - le, y) === MAIN && L.at(x + le, y) === MAIN) nho.push([x, y, WHITE, 0]); // prettier-ignore
        }
    },
  },
  // hộp quà: nắp rộng hơn thân, dải lụa chạy dọc, nơ to trên nắp
  77: {
    ten: "Mũ hộp quà",
    id: "hat_hop_qua",
    cho: "nu",
    ve({ L, R, T, cx, ngang, Y, khoi, nho }) {
      khoi(-1.7, -1.38, () => R * 1.2, MAIN, 50, 5);
      khoi(-1.38, -0.72, () => R * 1.06, MAIN, 50, 5);
      const c = Math.round(cx);
      const [t0, nap, day] = [Y(-1.7), Y(-1.38), Y(-0.72)];
      for (let y = t0; y <= day; y++)
        for (let x = 1; x < T.w - 1; x++) {
          if (L.at(x, y) !== MAIN) continue;
          const i = x - c;
          if (i >= -1 && i <= 0) nho.push([x, y, SUB, i ? 0 : 1]);
          else if (y === nap + 1) nho.push([x, y, MAIN, 3]);
        }
      const NO = [".sss..sss.", "ssSssssSss", "sSSsSSsSSs", ".sssSSsss."];
      gan(L, T, ngang ? NO.map((h) => h.slice(1, 9)) : NO, c - (ngang ? 5 : 6), Math.max(1, t0 - 4), 49, 4); // prettier-ignore
    },
  },
  // chuột con: tai tròn to lòng hồng, mũi hồng, đuôi hồng sau gáy
  78: {
    ten: "Mũ chuột con",
    id: "hat_chuot_con",
    cho: "nam",
    ve({ L, R, T, cx, ngang, sau, Y, khoi, nho }) {
      khoi(-1.8, -0.74, (t) => R * 1.08 * Math.sqrt(Math.min(1, 0.42 + t * 1.6)), MAIN, 50, 5);
      const c = Math.round(cx);
      const v = Math.round(R);
      const t0 = Y(-1.8);
      const TAI = [".mmmm.", "mmssmm", "msSSsm", "msSSsm", "mmssmm", ".mmmm."];
      const lung = TAI.map((h) => h.replaceAll(/[sS]/g, "M"));
      const yt = Math.max(1, t0 - 4);
      if (ngang) gan(L, T, TAI, c - 5, yt, 49, 4);
      else for (const s of [-1, 1]) gan(L, T, sau ? lung : TAI, s < 0 ? c - v - 1 : c + v - 5, yt, 49, 4, s > 0); // prettier-ignore
      if (sau)
        dongNho(nho, ["..s...", "...s..", "...s..", "..s...", ".s....", "..ss.."], B, c - 3, Y(-1.52)); // prettier-ignore
      else if (ngang) dongNho(nho, ["k....", "k...s", "....s"], B, c + 2, Y(-1.36));
      else dongNho(nho, ["k....k", "k.ss.k", "..ss.."], B, c - 3, Y(-1.36));
    },
  },
};
export const MU_TP24_MAU = {
  76: [0xe0a050, 0x60b848],
  77: [0xe85878, 0xf8d050],
  78: [0x9498ac, 0xf08cac],
};

export const CHOANG_TP24 = {
  // bướm lớn nhìn từ trên: hai cánh trước mắt vàng, hai cánh sau đốm trắng
  49: {
    ten: "Đại điệp phi phong",
    id: "cloak_buom_lon",
    cho: "nu",
    dai: 0.04,
    xoe: 5.5,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        "....g......g....",
        ".sss.g....g.sss.",
        "sssss.g..g.sssss",
        "ssggsssbbsssggss",
        "sggggssbbssggggs",
        "sSggssSbbSssggSs",
        "SssssSSbbSSssssS",
        ".SSSSS.bb.SSSSS.",
        "..ssss.bb.ssss..",
        ".sswwssbbsswwss.",
        ".sswws.bb.swwss.",
        ".SsssS.bb.SsssS.",
        "..SSS......SSS..",
        "..SS........SS..",
      ],
      8,
      (_y0, _cao, day) => day - 16,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
  // đầu trâu: sừng vàng cong lên, mõm trắng, khoen mũi
  50: {
    ten: "Ngưu đầu phi phong",
    id: "cloak_dau_trau",
    cho: "nam",
    dai: 0.04,
    xoe: 6.3,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        "g..............g",
        "gg............gg",
        "ggg..........ggg",
        ".gGg..ssss..gGg.",
        ".gGGgssssssgGGg.",
        "..gGGssssssGGg..",
        ".SSSssssssssSSS.",
        "SSs.swkssksS.sSS",
        "....skksskkS....",
        "....ssssssSS....",
        "....SssssssS....",
        ".....wwwwww.....",
        "....wwkwwkww....",
        "....wwgwwgww....",
        ".....vgvvgv.....",
        ".......gg.......",
      ],
      8,
      (_y0, _cao, day) => day - 16,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
};
export const CHOANG_TP24_MAU = { 49: [0x3c3064, 0xe070b8], 50: [0x5c2430, 0x8c6850] };

export const MA_OUTFIT_TP24 = Object.keys(OUTFITS_TP24);
export const MA_MU_TP24 = Object.keys(MU_TP24);
export const MA_CHOANG_TP24 = Object.keys(CHOANG_TP24);
