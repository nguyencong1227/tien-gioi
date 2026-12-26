// Trang phục đợt mười lăm (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 75-78, mũ 49-51, áo choàng 31-32. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-14.mjs`; món nào người dùng tick thì mới nối vào gói.
import { qua } from "./do-khoi-dau.mjs";
import { PART, RAMP } from "./layers.mjs";
import { dong, dongNho } from "./trang-phuc-13.mjs";
import { tranh } from "./trang-phuc-14.mjs";
import { du, vat, vatNu } from "./trang-phuc-2.mjs";

const { MAIN, SUB, WHITE, GOLD, GRIP } = RAMP;
/** Bảng ký tự chung: m M d màu chính, s S D màu phụ sáng dần tối, w W v trắng, g G vàng, k mực. */
export const B = { m: [MAIN, 0], M: [MAIN, 1], d: [MAIN, 3], s: [SUB, 0], S: [SUB, 1], D: [SUB, 2], w: [WHITE, 0], W: [WHITE, 1], v: [WHITE, 2], g: [GOLD, 0], G: [GOLD, 1], k: [GRIP, 3], b: [GRIP, 1] }; // prettier-ignore

/** Vạt áo nền phẳng (nửa trên sắc `a`, nửa dưới sắc `b`) có một hình ký tự giữa vạt, đáy hình cách gấu `cach` điểm. */
export const hinhVat = (hinh, cach, a = 1, b = 2, thu = false) =>
  function ve(L, S, J, { yW, bottom }) {
    const giua = yW + (bottom - yW) * 0.45;
    qua(L, [PART.SKIRT], (x, y, p, r) => {
      if (r === MAIN) L.decal(x, y, MAIN, p, y < giua ? a : b);
    });
    const y0 = Math.round(bottom - cach) - hinh.length + 1;
    const x0 = Math.round(J.hipC.x) - Math.floor(hinh[0].length / 2);
    if (!thu) return dong(L, [PART.SKIRT], hinh, B, x0, y0);
    const lat = (J.cheo ?? J.dir).endsWith("right");
    const h = lat ? hinh.map((r) => [...r].reverse().join("")) : hinh;
    dong(L, [PART.SKIRT], h, B, x0 + lui(L, h, x0, y0, lat ? 1 : -1), y0);
  };
/** Con vật nhìn nghiêng (hình vẽ đầu quay TRÁI): hướng ngang và chéo thì lật cho đầu quay theo hướng đi; vạt hẹp thì lùi vào để không mất đầu. */
export const hinhThu = (hinh, cach) => hinhVat(hinh, cach, 1, 2, true);
/** Số cột phải lùi để đầu con vật (bốn cột ngoài phía `s`) nằm trong vạt áo, tối đa ba (hơn nữa thì mất phần thân). */
const lui = (L, h, x0, y0, s) => {
  const mep = {};
  qua(L, [PART.SKIRT], (x, y) => {
    mep[y] = mep[y] === undefined ? x : s > 0 ? Math.max(mep[y], x) : Math.min(mep[y], x);
  });
  let n = 0;
  h.forEach((r, j) => {
    const i = s > 0 ? r.trimEnd().replace(/\.+$/, "").length - 1 : r.search(/[^.]/);
    if (mep[y0 + j] === undefined || (s > 0 ? i < r.length - 4 : i > 3)) return;
    n = Math.max(n, (x0 + i - mep[y0 + j]) * s);
  });
  return -s * Math.min(3, n);
};

export const OUTFITS_TP15 = {
  // đầu sư tử vàng, bờm nâu viền răng cưa, vòng sẫm tách bờm khỏi mặt (N: bờm tròn trơn cùng màu cổ tay trông như gấu)
  75: {
    ten: "Kim sư bào",
    id: "outfit_kim_su",
    cho: "nam",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    nam: { sleeve: { len: 0.92, flare: 2.1 }, skirt: vat(2.2) },
    nu: { sleeve: { len: 0.94, flare: 2.6 }, skirt: vatNu(2.8) },
    ve: hinhVat(
      [
        "..b..b.b..b..",
        ".bggbb.bbggb.",
        ".bbgbbbbbgbb.",
        "bbbkkkkkkkbbb",
        ".bkgggggggkb.",
        "bbkgkgggkgkbb",
        ".bkggGkGggkb.",
        "bbkgwwkwwgkbb",
        ".bkkwkwkwkkb.",
        "bbbbkwwwkbbbb",
        "..bbbkkkbbb..",
        ".b..bbbbb..b.",
        "....b.b.b....",
      ],
      2,
    ),
  },
  // cả vạt là miếng dưa hấu: ruột đỏ hạt đen, cùi trắng, vỏ xanh sọc
  76: {
    ten: "Dưa hấu hạ sam",
    id: "outfit_dua_hau",
    cho: "nu",
    collar: "tim",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: true,
    nam: { sleeve: { len: 0.9, flare: 1.9 }, skirt: vat(2.2) },
    nu: { sleeve: { len: 0.92, flare: 2.6 }, skirt: vatNu(3) },
    ve(L, S, J, { yW, bottom }) {
      const cx = Math.round(J.hipC.x);
      const cao = bottom - yW;
      const vo = Math.round(bottom - cao * 0.24);
      qua(L, [PART.SKIRT], (x, y, p, r) => {
        if (r !== MAIN) return;
        if (y > vo) L.decal(x, y, SUB, p, du(x - cx, 4) < 2 ? 0 : 2);
        else if (y > vo - 2) L.decal(x, y, WHITE, p, y > vo - 1 ? 1 : 0);
        else {
          // hạt dưa so le, mỗi hạt cao hai điểm
          const h = Math.floor((vo - 4 - y) / 2);
          const hat = y < vo - 3 && du(h, 2) === 0 && du(x - cx + (du(h, 4) ? 2 : 0), 5) === 0;
          L.decal(x, y, hat ? GRIP : MAIN, p, hat ? 3 : (y - yW) / cao < 0.3 ? 1 : 0);
        }
      });
    },
  },
  // ếch xanh mắt lồi ngồi trên lá sen
  77: {
    ten: "Thanh oa bào",
    id: "outfit_thanh_oa",
    cho: "chung",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: false,
    nam: { sleeve: { len: 0.9, flare: 1.9 }, skirt: vat(2.1) },
    nu: { sleeve: { len: 0.92, flare: 2.4 }, skirt: vatNu(2.8) },
    ve: hinhVat(
      [
        "..www....www..",
        ".wwkww..wwkww.",
        ".wwkwwsswwkww.",
        ".swwwssssswwS.",
        ".ssssssssssSS.",
        "sskssssssssksS",
        "ssskkkkkkkkSSS",
        ".sswwwwwwwwSS.",
        ".sswwwwwwwwSS.",
        "ss.ssSwwSSS.SS",
        "gggggggggggggG",
        ".GGGGGGGGGGGG.",
      ],
      1,
    ),
  },
  // đầu cáo cam má trắng
  78: {
    ten: "Linh hồ dạ y",
    id: "outfit_linh_ho",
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
        ".s..........S.",
        ".ss........SS.",
        ".sks......SkS.",
        ".skssssssSSkS.",
        ".ssssssssSSSS.",
        ".ssssssssSSSS.",
        ".sskkssSSkkSS.",
        "wwwskssSSkSwww",
        ".wwwwssSSwwww.",
        "..wwwwsswwww..",
        "...wwwwwwww...",
        ".....wkkw.....",
        "......kk......",
      ],
      2,
    ),
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP15_MAU = {
  75: [0x2c5870, 0x78b8c8],
  76: [0xe85060, 0x3c9850],
  77: [0x3c5090, 0x68c058],
  78: [0x2c5048, 0xf08438],
};

export const MU_TP15 = {
  // vịt vàng, mỏ cam bẹt, chỏm lông vểnh
  49: {
    ten: "Mũ vịt vàng",
    id: "hat_vit_vang",
    cho: "chung",
    ve({ L, R, cx, ngang, sau, Y, khoi, nho }) {
      khoi(-2.0, -0.74, (t) => R * 1.14 * Math.sqrt(Math.min(1, 0.3 + t * 1.6)), MAIN, 50, 5);
      const c = Math.round(cx);
      const v = Math.round(R);
      const t0 = Y(-2.0);
      // chỏm lông vểnh trên đỉnh
      for (const [i, j] of [[-1, 0], [0, 0], [0, -1], [1, -1], [1, -2], [2, -2], [-1, -1]]) if (t0 + j > 0) L.put(c + i, t0 + j, MAIN, j < -1 ? 0 : 1, 53, 4.6); // prettier-ignore
      if (sau) return;
      if (ngang) {
        // mỏ bẹt chìa ra trước
        ["sss.", "ssss", "SSSS"].forEach((h, j) =>
          [...h].forEach((q, i) => {
            if (B[q]) L.put(c + v - 1 + i, Y(-1.0) - 2 + j, ...B[q], 54, 6);
          }),
        );
        dongNho(nho, ["wk", "kk"], B, c + v - 5, Y(-1.5));
      } else {
        dongNho(nho, ["wk....wk", "kk....kk", ".ssssss.", ".SSSSSS."], B, c - 4, Y(-1.5));
      }
    },
  },
  // heo hồng, tai cụp, mũi to hai lỗ
  50: {
    ten: "Mũ heo hồng",
    id: "hat_heo_hong",
    cho: "nu",
    ve({ L, R, T, cx, ngang, sau, Y, khoi, nho }) {
      khoi(-1.92, -0.74, (t) => R * 1.16 * Math.sqrt(Math.min(1, 0.42 + t * 1.6)), MAIN, 50, 5);
      const c = Math.round(cx);
      const v = Math.round(R);
      const t0 = Y(-1.92);
      // tai tam giác gập xuống hai bên
      const TAI = [".mmm", "mmmm", "mssm", ".ssm", "..s."];
      for (const s of [-1, 1]) {
        if (ngang && s > 0) continue;
        TAI.forEach((h, j) =>
          [...(s > 0 ? [...h].reverse().join("") : h)].forEach((q, i) => {
            const x = (ngang ? c - 3 : s < 0 ? c - v - 1 : c + v - 3) + i;
            if (B[q] && t0 - 2 + j > 0 && x > 0 && x < T.w - 1) L.put(x, t0 - 2 + j, ...(sau && q === "s" ? B.M : B[q]), 53, 5.4); // prettier-ignore
          }),
        );
      }
      if (sau) return;
      if (ngang) {
        ["ss", "ss", "sS"].forEach((h, j) => [...h].forEach((q, i) => L.put(c + v + i, Y(-1.36) + j, ...B[q], 54, 6))); // prettier-ignore
        dongNho(nho, ["k", "k"], B, c + v - 4, Y(-1.5));
      } else dongNho(nho, ["k......k", "k.SSSS.k", "..kSSk..", "..SSSS.."], B, c - 4, Y(-1.56));
    },
  },
  // cá sấu há hàm trên ngang trán
  51: {
    ten: "Mũ cá sấu",
    id: "hat_ca_sau",
    cho: "nam",
    ve({ L, R, T, cx, ngang, sau, Y, khoi, nho }) {
      khoi(-1.8, -0.8, (t) => R * 1.18 * Math.sqrt(Math.min(1, 0.4 + t * 1.6)), MAIN, 50, 5);
      const c = Math.round(cx);
      const v = Math.round(R);
      const t0 = Y(-1.8);
      // hai mắt lồi trên đỉnh
      const MAT = sau ? [".MM.", "MMMM", "MMMM"] : [".mm.", "wwkm", "wwkM"];
      for (const s of ngang ? [0] : [-1, 1])
        MAT.forEach((h, j) =>
          [...h].forEach((q, i) => {
            const x = (ngang ? c + 1 : s < 0 ? c - v + 1 : c + v - 5) + i;
            if (B[q] && t0 - 2 + j > 0) L.put(x, t0 - 2 + j, ...B[q], 53, 5.4);
          }),
        );
      // hàng răng nhọn ở mép dưới; sau lưng thay bằng gờ vảy
      const y = Y(-0.86);
      for (let x = 1; x < T.w - 1; x++) {
        if (L.at(x, y) !== MAIN) continue;
        if (sau || (ngang && x < c - 1)) {
          if (du(x - c, 3) === 0) nho.push([x, y - 1, SUB, 1], [x, y, SUB, 1]);
        } else nho.push([x, y, ...(du(x - c, 3) === 2 ? [SUB, 2] : [WHITE, 0])], ...(du(x - c, 3) === 0 ? [[x, y - 1, WHITE, 0]] : [])); // prettier-ignore
      }
      // lỗ mũi
      if (!sau && !ngang) nho.push([c - 2, Y(-1.24), GRIP, 3], [c + 1, Y(-1.24), GRIP, 3]);
      if (ngang) nho.push([c + v - 1, Y(-1.24), GRIP, 3]);
    },
  },
};
export const MU_TP15_MAU = {
  49: [0xf8d048, 0xf08830],
  50: [0xf8b0c0, 0xe87890],
  51: [0x58a850, 0x2c6840],
};

export const CHOANG_TP15 = {
  // đầu lâu trắng lớn, gấu viền đỏ
  31: {
    ten: "Khô lâu phi phong",
    id: "cloak_kho_lau",
    cho: "nam",
    dai: 0.04,
    xoe: 5.2,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        "....wwwwwwww....",
        "..wwwwwwwwwwww..",
        ".wwwwwwwwwwwwWW.",
        ".wwwwwwwwwwwwWW.",
        ".wwkkkwwwwkkkWv.",
        ".wkkkkkwwkkkkkv.",
        ".wkskkkwwkskkkv.",
        ".wkkkkkwwkkkkkv.",
        ".wwkkkwkkwkkkWv.",
        "..wwwwwkkwwwWv..",
        "...wwwwwwwwWv...",
        "...wkwwkwwkWv...",
        "...wkwwkwwkWv...",
        "....wwwwwwWv....",
      ],
      8,
      (_y0, _cao, day) => day - 17,
      // viền máu ở gấu: nhìn trước chỉ thấy hai mép choàng nên cần nét riêng
      (_a, b, cao) => (b > cao - 3 ? [SUB, 1] : [MAIN, b < cao * 0.35 ? 1 : 2]),
    ),
  },
  // mèo đen ngồi trên trăng khuyết
  32: {
    ten: "Nguyệt miêu phi phong",
    id: "cloak_nguyet_mieu",
    cho: "nu",
    dai: 0.04,
    xoe: 5.4,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        "......w...w..gg.",
        ".....wkw.wkw..gg",
        ".....wkkkkkw..gg",
        "..w..wkgkgkw...g",
        "g....wkkkkkw...g",
        "gg....wkkkw...gg",
        "gg....kkkkk...gg",
        "ggg..kkkkkkk.ggG",
        "gggg.kkkkkkkgggG",
        ".ggggkkkkkkggGG.",
        ".gggggkggggggGG.",
        "..gggkggggggGG..",
        "...ggkkggGGGG...",
        ".....gkGGGG.....",
      ],
      8,
      (_y0, _cao, day) => day - 15,
      (a, b, cao) => (du(a * 7 + b * 5, 43) === 0 ? [WHITE, 0] : [MAIN, b < cao * 0.35 ? 2 : 1]),
    ),
  },
};
export const CHOANG_TP15_MAU = { 31: [0x302c3c, 0xc83848], 32: [0x4858a8, 0xb8b0f0] };

export const MA_OUTFIT_TP15 = Object.keys(OUTFITS_TP15);
export const MA_MU_TP15 = Object.keys(MU_TP15);
export const MA_CHOANG_TP15 = Object.keys(CHOANG_TP15);
