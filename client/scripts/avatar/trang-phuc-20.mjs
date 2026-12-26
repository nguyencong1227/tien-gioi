// Trang phục đợt hai mươi (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 95-98, mũ 64-66, áo choàng 41-42. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-19.mjs`; món nào người dùng tick thì mới nối vào gói.
import { RAMP } from "./layers.mjs";
import { dongNho } from "./trang-phuc-13.mjs";
import { tranh } from "./trang-phuc-14.mjs";
import { B, hinhVat } from "./trang-phuc-15.mjs";
import { gan } from "./trang-phuc-17.mjs";
import { du, vat, vatNu } from "./trang-phuc-2.mjs";

const { GOLD, GRIP, MAIN, SUB, WHITE } = RAMP;

export const OUTFITS_TP20 = {
  // cú mèo nhìn thẳng, hai mắt tròn, đậu trên cành
  95: {
    ten: "Miêu ưng dạ bào",
    id: "outfit_cu_meo",
    cho: "chung",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: true,
    nam: { sleeve: { len: 0.92, flare: 2 }, skirt: vat(2.2) },
    nu: { sleeve: { len: 0.94, flare: 2.6 }, skirt: vatNu(3) },
    ve: hinhVat(
      [
        "..s.......s..",
        "..sss...sss..",
        ".sgggsssgggs.",
        ".gwwwgsgwwwg.",
        ".gwkkgsgkkwg.",
        ".gwkkgkgkkwg.",
        ".sgggkkkgggs.",
        "..sssskssss..",
        ".SswwwwwwwsS.",
        ".SSwwwwwwwSS.",
        "..SSwwwwwSS..",
        "kkkkgkkkgkkkk",
        "...k...k.....",
      ],
      2,
    ),
  },
  // quả dâu tây chín, hạt vàng, cuống lá xoè
  96: {
    ten: "Thảo môi quần",
    id: "outfit_dau_tay",
    cho: "nu",
    collar: "tim",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: true,
    nam: { sleeve: { len: 0.92, flare: 2 }, skirt: vat(2.2) },
    nu: { sleeve: { len: 0.94, flare: 2.6 }, skirt: vatNu(3) },
    ve: hinhVat(
      [
        "......d......",
        "..dd..d..dd..",
        "...dddddddd..",
        "..ssdddddsS..",
        ".swwsdsdssgS.",
        ".swssgssssSS.",
        ".ssssssgssSS.",
        ".sgsgssssgSD.",
        "..ssssgssSD..",
        "..ssgssssSD..",
        "...sssgsSD...",
        "....sssSD....",
        ".....sSD.....",
      ],
      2,
      0,
      1,
    ),
  },
  // khinh khí cầu sọc, giỏ treo dưới, mây hai bên
  97: {
    ten: "Khinh khí cầu bào",
    id: "outfit_khi_cau",
    cho: "chung",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    nam: { sleeve: { len: 0.92, flare: 2 }, skirt: vat(2.2) },
    nu: { sleeve: { len: 0.94, flare: 2.6 }, skirt: vatNu(3) },
    ve: hinhVat(
      [
        "....wsssw....",
        "...wwsssWW...",
        "..swwsssWWS..",
        "..swwsssWWS..",
        "..swwsssWWS..",
        "...wwsssWW...",
        "....wsssW....",
        "....ggggG....",
        "....k...k....",
        ".....k.k.....",
        ".ww..ggG..ww.",
        "wwww.gGG.wwww",
      ],
      2,
    ),
  },
  // ấm trà vòi cong, khói bốc
  98: {
    ten: "Trà đạo bào",
    id: "outfit_am_tra",
    cho: "nam",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    nam: { sleeve: { len: 0.92, flare: 2 }, skirt: vat(2.2) },
    nu: { sleeve: { len: 0.94, flare: 2.6 }, skirt: vatNu(3) },
    ve: hinhVat(
      [
        "..........w..",
        ".........w...",
        ".....g....w..",
        "....ggg......",
        "...sssss...s.",
        "..ggggggg.ss.",
        ".g.ssssSkss..",
        ".g.wsssSkS...",
        ".g.wsssSSS...",
        "..gwssSSS....",
        "...sssSSS....",
        "....sSSS.....",
        "...ggggGG....",
      ],
      2,
    ),
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP20_MAU = {
  95: [0x35507c, 0xa87850],
  96: [0xd4ecc8, 0xe04058],
  97: [0x58a0d0, 0xe85c50],
  98: [0x4c6450, 0xc87048],
};

export const MU_TP20 = {
  // miếng cơm phủ lát cá hồi: cơm trắng, cá cam vân trắng, dải rong biển thắt giữa
  64: {
    ten: "Mũ cơm cá hồi",
    id: "hat_com_ca",
    cho: "chung",
    ve({ L, R, cx, ngang, Y, khoi, nho }) {
      khoi(-1.4, -0.76, () => R * 1.16, WHITE, 50, 5);
      khoi(-1.9, -1.26, (t) => R * 1.3 * Math.sqrt(Math.min(1, 0.5 + t * 2)), MAIN, 52, 6);
      const c = Math.round(cx);
      for (let y = 1; y <= Y(-0.76); y++)
        for (let x = 1; x < L.w - 1; x++) {
          const r = L.at(x, y);
          const i = x - c;
          // dải rong biển dọc giữa miếng, nhìn ngang lệch ra sau
          if (r >= 0 && Math.abs(i + 0.5 + (ngang ? 1 : 0)) < 1) nho.push([x, y, GRIP, 3]);
          // vân mỡ cá chéo
          else if (r === MAIN && du(i + y, 4) === 0) nho.push([x, y, WHITE, 0]);
          // hạt cơm
          else if (r === WHITE && du(i * 3 + y * 5, 7) === 0) nho.push([x, y, WHITE, 2]);
        }
    },
  },
  // ốc quế úp ngược: chóp nhọn vân ô, kem hồng chảy quanh vành
  65: {
    ten: "Mũ kem ốc quế",
    id: "hat_oc_que",
    cho: "nu",
    ve({ L, R, cx, Y, khoi, nho }) {
      khoi(-2.5, -1.06, (t) => R * (0.16 + t * 1.0), SUB, 50, 5);
      khoi(-1.24, -0.76, (t) => R * 1.24 * Math.sqrt(Math.min(1, 0.6 + t * 1.6)), MAIN, 52, 6);
      const c = Math.round(cx);
      for (let y = 1; y <= Y(-0.76); y++)
        for (let x = 1; x < L.w - 1; x++) {
          const r = L.at(x, y);
          const i = x - c;
          if (r === SUB && (du(i + y, 4) === 0 || du(i - y, 4) === 0)) nho.push([x, y, SUB, 2]);
          // cốm rắc trên kem
          else if (r === MAIN && du(i * 3 + y * 2, 11) === 0) nho.push([x, y, GOLD, 0]);
          else if (r === MAIN && du(i * 3 + y * 2, 11) === 5) nho.push([x, y, WHITE, 0]);
        }
    },
  },
  // mũ cướp biển: vành cong hai đầu vểnh, viền vàng, đầu lâu trắng
  66: {
    ten: "Mũ cướp biển",
    id: "hat_cuop_bien",
    cho: "nam",
    ve({ L, R, T, cx, ngang, sau, Y, khoi, nho }) {
      khoi(-1.86, -0.8, (t) => R * (0.7 + 0.62 * Math.sin(Math.min(1, t * 1.1) * 1.5)), MAIN, 50, 5); // prettier-ignore
      const c = Math.round(cx);
      const v = Math.round(R * 1.3);
      const day = Y(-0.8);
      // hai góc vành vểnh lên
      gan(L, T, ["g..", "Mg.", "MMg", "MMM"], c - v - 1, day - 5, 53, 5);
      gan(L, T, ["..g", ".gM", "gMM", "MMM"], c + v - 2, day - 5, 53, 5);
      for (let x = 1; x < L.w - 1; x++) if (L.at(x, day) >= 0) nho.push([x, day, GOLD, 0], [x, day - 1, MAIN, 3]); // prettier-ignore
      if (sau) return;
      const LAU = ["wwwww", "wkwkw", "wwwww", ".wkw."];
      const HEP = ["wwww", "wwkw", "wwww", ".wk."];
      dongNho(nho, ngang ? HEP : LAU, B, ngang ? c + 1 : c - 3, day - 6);
    },
  },
};
export const MU_TP20_MAU = {
  64: [0xf88850, 0x384038],
  65: [0xf8a0b8, 0xd8a058],
  66: [0x343444, 0xc84040],
};

export const CHOANG_TP20 = {
  // đoá hồng nhìn nghiêng nhiều lớp cánh, cuống hai lá (hình gói trong 14 hàng dưới)
  41: {
    ten: "Mai côi phi phong",
    id: "cloak_hoa_hong",
    cho: "nu",
    dai: 0.04,
    xoe: 5.4,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        ".....ssssss.....",
        "...sssDDDDsss...",
        "..ssDDsssDDsss..",
        "..sDssDDssDssS..",
        ".ssDsDssDsDsSS..",
        ".sssDssDssDsSSS.",
        ".DsssDDDDDssSSD.",
        ".sDDsssssssSSDS.",
        "..ssDDDDDDDDSS..",
        "...sssssSSSSS...",
        "..mm..mMmM......",
        ".mmmm..mM...mm..",
        "..mmmM.mM.mmmm..",
        "....mMmmMmMmM...",
        ".......mM.......",
      ],
      8,
      (_y0, _cao, day) => day - 15,
      (a, b) => (du(a * 5 + b * 7, 53) === 0 ? [SUB, 1] : [MAIN, 3]), // prettier-ignore
    ),
  },
  // la bàn vàng mặt trắng, kim hai màu
  42: {
    ten: "La bàn phi phong",
    id: "cloak_la_ban",
    cho: "nam",
    dai: 0.04,
    xoe: 5.2,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        ".......gg.......",
        ".....gggggg.....",
        "...gggwkkwggG...",
        "..ggwwwwwwwwgG..",
        "..gwwwwwwwsswG..",
        ".ggwwwwwwsssvGG.",
        ".gwwwwwwsssvvvG.",
        ".gkwwwwsggSvvkG.",
        ".gkwwwkkggvvvkG.",
        ".gwwwkkkkvvvvvG.",
        ".ggwkkkkvvvvvGG.",
        "..gwkkkvvvvvvG..",
        "..ggkwvvvvvvGG..",
        "...gGGvkkvGGG...",
        ".....GGGGGG.....",
      ],
      8,
      (_y0, _cao, day) => day - 16,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
};
export const CHOANG_TP20_MAU = { 41: [0x4c8c60, 0xe84870], 42: [0x344870, 0xe04838] };

export const MA_OUTFIT_TP20 = Object.keys(OUTFITS_TP20);
export const MA_MU_TP20 = Object.keys(MU_TP20);
export const MA_CHOANG_TP20 = Object.keys(CHOANG_TP20);
