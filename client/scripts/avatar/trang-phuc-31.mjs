// Trang phục đợt ba mươi mốt (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 139-142, mũ 97-99, áo choàng 63-64. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-30.mjs`; món nào người dùng tick thì mới nối vào gói.
import { RAMP } from "./layers.mjs";
import { dongNho } from "./trang-phuc-13.mjs";
import { tranh } from "./trang-phuc-14.mjs";
import { B, hinhThu, hinhVat } from "./trang-phuc-15.mjs";
import { gan } from "./trang-phuc-17.mjs";
import { vat, vatNu } from "./trang-phuc-2.mjs";

const { MAIN, WHITE, GOLD } = RAMP;
const TAY = {
  nam: { sleeve: { len: 0.92, flare: 2 }, skirt: vat(2.2) },
  nu: { sleeve: { len: 0.94, flare: 2.6 }, skirt: vatNu(3) },
};
const AO = { collar: "cheo", belt: true, chua_mep: true, hem: true, cuff: true, ...TAY };

export const OUTFITS_TP31 = {
  // quả dứa: thân vàng khía ô, chỏm lá màu phụ
  139: {
    ten: "Phượng lê bào",
    id: "outfit_qua_dua",
    cho: "chung",
    ...AO,
    ve: hinhVat(
      [
        "......s......",
        "...s.sSs.S...",
        "...ssssSSS...",
        "....ssSSD....",
        "....gggGG....",
        "...gbgGbGG...",
        "..gggbGGbGG..",
        "..gbgGbGGbG..",
        "..ggbgGbGGG..",
        "..gbgGbGGbG..",
        "..gggbGGbGG..",
        "...gbgGbGG...",
        "....gGGGG....",
      ],
      2,
    ),
  },
  // đèn thần: bầu vàng có đai màu phụ, vòi trái, quai phải, khói trắng cuộn lên
  140: {
    ten: "Thần đăng bào",
    id: "outfit_den_than",
    cho: "chung",
    ...AO,
    ve: hinhVat(
      [
        "..ww.........",
        ".w..w........",
        "....w..g.....",
        "..ww..ggG....",
        ".w...gggGG...",
        "..w.ssssssS..",
        "gg.gggggGGGG.",
        ".ggggwggGGG.G",
        "..gggggGGGG.G",
        "...ggggGGGGG.",
        "....gggGGG...",
        "......gG.....",
        "....gggGGG...",
      ],
      3,
    ),
  },
  // thiên nga: cổ cong, mỏ vàng, cánh gập có gân, sóng màu phụ bên dưới
  141: {
    ten: "Bạch nga quần",
    id: "outfit_thien_nga",
    cho: "nu",
    ...AO,
    ve: hinhThu(
      [
        "...www.......",
        "..wwwww......",
        "ggwkwwW......",
        "gg.wwwW......",
        "....wwW......",
        "...wwW...ww..",
        "..wwW..wwwwW.",
        "..wwwwwwvwwW.",
        "..wwwwvvwwWW.",
        "..wwwwwwwWW..",
        "...wwwwwWW...",
        "sSssSSssSSsSD",
        ".SDDSSDDSSDD.",
      ],
      1,
    ),
  },
  // đầu lợn lòi: tai nhọn, bờm dựng, mắt vàng, mõm sẫm, hai răng nanh trắng
  142: {
    ten: "Dã trư bào",
    id: "outfit_lon_loi",
    cho: "nam",
    ...AO,
    ve: hinhVat(
      [
        "....k.k.k....",
        "kk.kkkkkkk.kk",
        "kskssssSSSkSk",
        "kssssssSSSSSk",
        ".ksssssSSSSk.",
        ".kskkssSkkSk.",
        ".kssgksSkgSk.",
        ".ksssssSSSSk.",
        "w.kskkkkkSk.w",
        "wwkkDDDDDkkww",
        ".wwkDkDkDkww.",
        "..wkDDDDDkw..",
        "....kkkkk....",
      ],
      1,
    ),
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP31_MAU = {
  139: [0x7c3c54, 0x4ca850],
  140: [0x443474, 0x3cb0a8],
  141: [0x3c5c94, 0x58b8d8],
  142: [0x2c4c44, 0xa06c44],
};

export const MU_TP31 = {
  // khăn đóng: vành khăn dày xếp nếp chéo hình chữ V trước trán, viên ngọc màu phụ viền vàng
  97: {
    ten: "Khăn đóng",
    id: "hat_khan_dong",
    cho: "chung",
    ve({ R, cx, ngang, sau, Y, khoi, nho }) {
      khoi(-1.72, -0.74, (t) => R * (1.2 - 0.08 * t), MAIN, 50, 6, {
        // nếp khăn: cứ ba hàng một nếp, hai bên dốc xuống từ giữa trán
        sac: (u, _t, x, y) => {
          const doc = ngang || sau ? 0 : Math.floor(Math.abs(x + 0.5 - cx) * 0.6);
          return (y - doc - Y(-1.2)) % 3 === 0 ? 3 : u > 0.5 ? 2 : u < -0.4 ? 0 : 1;
        },
      });
      if (sau) {
        // mép khăn gài chéo sau gáy
        const [x, y] = [Math.round(cx), Y(-1.2)];
        for (const i of [-2, -1, 0, 1])
          nho.push([x + i, y + i, MAIN, 3], [x + i + 1, y + i, MAIN, 0]);
        return;
      }
      const c = Math.round(cx + (ngang ? R * 0.58 : 0));
      const y = Y(-1.2);
      dongNho(nho, [".gg.", "gsSG", "gSSG", ".GG."], B, c - 2, y - 1);
    },
  },
  // mấn: vành tròn xoè cao sau trán, viền ngọc trai trắng, chùm hoa màu phụ bên trái
  98: {
    ten: "Mấn cô dâu",
    id: "hat_man",
    cho: "nu",
    ve({ L, R, T, cx, ngang, sau, Y, khoi, nho }) {
      const [y0, y1] = [Y(-2.15), Y(-0.9)];
      const nua = (t) => R * (ngang ? 0.62 : 1.42) * Math.sin(Math.PI * (0.2 + 0.42 * t));
      khoi(-2.15, -0.9, nua, MAIN, 52, 5, { sac: (u, _t, x, y) => ((x + y) % 4 === 0 ? 0 : u > 0.3 ? 2 : 1) }); // prettier-ignore
      khoi(-0.98, -0.74, () => R * 1.12, GOLD, 50, 6);
      // ngọc trai cách hàng dọc hai mép và cách điểm trên đỉnh, chừa mép vành cho viền mực
      const chau = (x, y) =>
        L.at(x - 1, y) >= 0 && L.at(x + 1, y) >= 0 && nho.push([x, y, WHITE, 0]);
      for (let y = y0 + 1; y < y1; y++) {
        const hw = nua((y - y0) / (y1 - y0));
        const [a, b] = [Math.floor(cx - hw) + 1, Math.ceil(cx + hw) - 2];
        if (y === y0 + 1) for (let x = a + 1; x < b; x += 2) chau(x, y);
        else if ((y - y0) % 2) for (const x of ngang ? [b - 1] : [a + 1, b - 1]) chau(x, y);
      }
      const hoa = [".ss.", "sgGS", "sGgS", ".SS."];
      const x = ngang ? Math.round(cx) - 2 : Math.round(cx + (sau ? 0.75 : -0.75) * R) - 2;
      gan(L, T, hoa, x, Y(-1.05) - 3, 53, 6.8);
    },
  },
  // bình cá vàng: bình thuỷ tinh tròn, miệng loe, mặt nước, con cá màu phụ, đế vàng
  99: {
    ten: "Bình cá vàng",
    id: "hat_binh_ca",
    cho: "chung",
    ve({ R, cx, sau, Y, khoi, nho }) {
      khoi(-0.98, -0.74, () => R * 1.06, GOLD, 50, 6);
      khoi(-2.1, -0.98, (t) => R * 1.2 * Math.sin(Math.PI * (0.26 + 0.44 * t)), MAIN, 52, 5);
      khoi(-2.28, -2.1, () => R * 0.92, WHITE, 51, 5.6, { sac: (u) => (u > 0.4 ? 1 : 0) });
      const c = Math.round(cx);
      const ca = ["s..ss..", "ss.ssss.", "sSSSSkSs", "SS.SSSS.", "S..SS..."];
      const h = sau ? ca.map((r) => [...r].reverse().join("")) : ca;
      dongNho(nho, h, B, c - 4, Y(-1.5) - 2);
      // bọt nước trước miệng cá
      nho.push([c + (sau ? -4 : 3), Y(-1.5) - 3, WHITE, 0]);
    },
  },
};
export const MU_TP31_MAU = {
  97: [0x3850a0, 0xd84848],
  98: [0xd03c48, 0xf8b8c8],
  99: [0x88c8e8, 0xf08030],
};

export const CHOANG_TP31 = {
  // đầu bạch hổ nhìn thẳng: vằn trán sẫm, mắt vàng, mũi màu phụ
  63: {
    ten: "Bạch hổ phi phong",
    id: "cloak_bach_ho",
    cho: "nam",
    dai: 0.04,
    xoe: 5.6,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        ".wwk........kwW.",
        "wwswwwwkkwwwwsWW",
        "wsswwkwwwwkwwssW",
        ".wwwwwkkkkwwwwW.",
        ".wwwwwwkkwwwwwW.",
        "kkwwggwwwwggwwkk",
        ".wwwgkwwwwkgwwW.",
        "kkwwwwwwwwwwwwkk",
        ".wwwwwwsswwwwwW.",
        "kkwwwwvssvwwwwkk",
        "..wwwvwkkwvwwW..",
        "..wwvwkwwkwvwW..",
        "...wwwwwwwwwW...",
        "....WWwwwwWW....",
      ],
      8,
      (_y0, _cao, day) => day - 15,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
  // bông mai vàng năm cánh, nhuỵ đỏ điểm trắng
  64: {
    ten: "Hoàng mai phi phong",
    id: "cloak_hoang_mai",
    cho: "nu",
    dai: 0.04,
    xoe: 5.6,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        "......gggg......",
        ".....gggggG.....",
        ".....gggggG.....",
        ".ggg.ggggGG.ggG.",
        "ggggg.gggG.ggggG",
        "gggggGwsswGgggGG",
        ".ggggGsSSsGggGG.",
        "..gggGsSSsGgGG..",
        "...gg.gwwg.GG...",
        "..ggggg..ggggG..",
        ".gggggG..gggggG.",
        ".gggggG..ggggGG.",
        ".ggggG....gggGG.",
        "..ggG......gGG..",
      ],
      8,
      (_y0, _cao, day) => day - 15,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
};
export const CHOANG_TP31_MAU = { 63: [0x283c64, 0xe88898], 64: [0x2c5448, 0xd84040] };

export const MA_OUTFIT_TP31 = Object.keys(OUTFITS_TP31);
export const MA_MU_TP31 = Object.keys(MU_TP31);
export const MA_CHOANG_TP31 = Object.keys(CHOANG_TP31);
