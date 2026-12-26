// Trang phục đợt mười bốn (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 71-74, mũ 46-48, áo choàng 29-30. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-13.mjs`; món nào người dùng tick thì mới nối vào gói.
import { qua } from "./do-khoi-dau.mjs";
import { PART, RAMP } from "./layers.mjs";
import { dong, dongNho } from "./trang-phuc-13.mjs";
import { du, vat, vatNu } from "./trang-phuc-2.mjs";

const { MAIN, SUB, WHITE, GOLD, GRIP } = RAMP;
/** Bảng ký tự chung: s S D màu phụ sáng dần tối, w W v trắng, g G vàng, k mực. */
const B = { m: [MAIN, 0], M: [MAIN, 1], d: [MAIN, 3], s: [SUB, 0], S: [SUB, 1], D: [SUB, 2], w: [WHITE, 0], W: [WHITE, 1], v: [WHITE, 2], u: [WHITE, 3], g: [GOLD, 0], G: [GOLD, 1], k: [GRIP, 3], b: [GRIP, 1] }; // prettier-ignore

export const OUTFITS_TP14 = {
  // lầu các ba tầng mái cong, cửa sổ sáng đèn, trời đêm có sao
  71: {
    ten: "Quỳnh lâu dạ bào",
    id: "outfit_quynh_lau",
    cho: "nam",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    nam: { sleeve: { len: 0.92, flare: 2.2 }, skirt: vat(2.2) },
    nu: { sleeve: { len: 0.94, flare: 2.6 }, skirt: vatNu(2.8) },
    ve(L, S, J, { yW, bottom }) {
      const cx = Math.round(J.hipC.x);
      const cao = bottom - yW;
      qua(L, [PART.SKIRT], (x, y, p, r) => {
        if (r !== MAIN) return;
        const sao = du((x - cx) * 7 + (y - Math.round(yW)) * 5, 41) === 0;
        L.decal(x, y, sao ? WHITE : MAIN, p, sao ? 0 : (y - yW) / cao < 0.5 ? 2 : 1);
      });
      const LAU = [
        "......gg......",
        ".s...sSSD...D.",
        "..ssssSSDDDD..",
        "....wgwwgv....",
        "s...wgwwgv...D",
        ".sssssSSSDDDD.",
        "...wwgwwgwv...",
        "s..wwgwwgwv..D",
        "sssssssSSDDDDD",
        "..wwgwkkwgwv..",
        "..wwgwkkwgwv..",
        ".bbbbbbbbbbbb.",
      ];
      dong(L, [PART.SKIRT], LAU, B, cx - 7, Math.round(bottom - 15));
    },
  },
  // trăng rằm vàng, thỏ ngọc trắng ngồi giữa trăng, dải mây vắt chân
  72: {
    ten: "Nguyệt thỏ dạ y",
    id: "outfit_nguyet_tho",
    cho: "nu",
    collar: "tim",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    nam: { sleeve: { len: 0.9, flare: 2 }, skirt: vat(2.2) },
    nu: { sleeve: { len: 0.94, flare: 2.8 }, skirt: vatNu(3) },
    ve(L, S, J, { bottom }) {
      const cx = Math.round(J.hipC.x);
      qua(L, [PART.SKIRT], (x, y, p, r) => {
        if (r === MAIN) L.decal(x, y, MAIN, p, 2);
      });
      const TRANG = [
        "....gggggg....",
        "..ggggggggGG..",
        ".ggwwgggwwgGG.",
        ".ggwsgggswgGG.",
        "gggwsgggswggGG",
        "ggggwwwwwgggGG",
        "gggwwwwwwwggGG",
        "gggwkwwwkwggGG",
        ".ggwwwsswwgGG.",
        ".gggwwwwwggGG.",
        "..sswwwwwssG..",
        ".sssssssssssS.",
        "..SSSSSSSSSS..",
      ];
      dong(L, [PART.SKIRT], TRANG, B, cx - 7, Math.round(bottom - 16));
    },
  },
  // cua đỏ giơ hai càng trên cát, sóng trắng phía sau
  73: {
    ten: "Kim giải hải bào",
    id: "outfit_kim_giai",
    cho: "chung",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: false,
    nam: { sleeve: { len: 0.9, flare: 1.9 }, skirt: vat(2.1) },
    nu: { sleeve: { len: 0.92, flare: 2.4 }, skirt: vatNu(2.8) },
    ve(L, S, J, { yW, bottom }) {
      const cx = Math.round(J.hipC.x);
      const cao = bottom - yW;
      const cat = bottom - cao * 0.2;
      qua(L, [PART.SKIRT], (x, y, p, r) => {
        if (r !== MAIN) return;
        const song = cat + Math.round(Math.sin((x - cx) * 0.8));
        if (y > song) L.decal(x, y, GOLD, p, du(x * 3 + y * 5, 11) === 0 ? 2 : 1);
        else if (y > song - 2) L.decal(x, y, WHITE, p, 0);
        else L.decal(x, y, MAIN, p, (y - yW) / cao < 0.45 ? 1 : 2);
      });
      const CUA = [
        "ss.........ss",
        "s.s.......s.s",
        "sss.w...w.sss",
        ".sS.k...k.SS.",
        "..SssssssSS..",
        "..sssssssSS..",
        "..swssssswSD.",
        "...sssSSSSD..",
        "..s.S.S.D.D..",
        "..s..S..D..D.",
      ];
      dong(L, [PART.SKIRT], CUA, B, cx - 6, Math.round(bottom - 12));
    },
  },
  // đầu voi trắng nhìn thẳng: hai tai lớn xám viền tối (tay áo che bớt vẫn nhận ra), trán đội khăn thêu, ngà vàng, vòi buông
  74: {
    ten: "Bạch tượng cát phục",
    id: "outfit_bach_tuong",
    cho: "nam",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    nam: { sleeve: { len: 0.92, flare: 2.1 }, skirt: vat(2.2) },
    nu: { sleeve: { len: 0.94, flare: 2.6 }, skirt: vatNu(2.8) },
    ve(L, S, J, { yW, bottom }) {
      const cx = Math.round(J.hipC.x);
      const cao = bottom - yW;
      qua(L, [PART.SKIRT], (x, y, p, r) => {
        if (r === MAIN) L.decal(x, y, MAIN, p, (y - yW) / cao < 0.45 ? 1 : 2);
      });
      const VOI = [
        ".....gggg.....",
        ".uuuwsssswuuu.",
        "uvvuwwggwwuvvu",
        "uvvuwwwwwwuvvu",
        "uvvukwwwwkuvvu",
        "uvvuwwwwwwuvvu",
        ".uuuwwwwwwuuu.",
        "..u.gwwwwg.u..",
        "....gvvvvg....",
        "...g.wwWv.g...",
        ".....vvvv.....",
        "......wWv.wu..",
        ".......wwwu...",
      ];
      dong(L, [PART.SKIRT], VOI, B, cx - 7, Math.round(bottom - 14));
    },
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP14_MAU = {
  71: [0x34406c, 0xc8483c],
  72: [0x4c3c80, 0xb8b0e8],
  73: [0x58a8c0, 0xe85038],
  74: [0x8c2c40, 0x3c8c78],
};

export const MU_TP14 = {
  // ong mật: thân vàng sọc sẫm, râu, hai cánh trắng
  46: {
    ten: "Mũ ong mật",
    id: "hat_ong_mat",
    cho: "chung",
    ve({ L, R, T, cx, ngang, sau, Y, khoi, nho }) {
      khoi(-2.0, -0.78, (t) => R * 1.14 * Math.sqrt(Math.min(1, 0.22 + t * 1.6)), MAIN, 50, 5);
      const c = Math.round(cx);
      const v = Math.round(R);
      const t0 = Y(-2.0);
      // hai sọc sẫm ôm theo thân, chừa khoảng vàng giữa để không dính thành một băng
      for (const y of [Y(-1.66), Y(-0.8)])
        for (let x = 1; x < T.w - 1; x++) if (L.at(x, y) === MAIN) nho.push([x, y, GRIP, 3]);
      // râu cong, chót tròn
      for (const s of ngang ? [1] : [-1, 1])
        for (const [i, j] of [[2, 0], [3, -1], [4, -2], [5, -2]]) if (t0 + j > 0) L.put(c + s * i - (s < 0 ? 1 : 0), t0 + j, GRIP, 3, 53, 4.6); // prettier-ignore
      // cánh trắng hai bên
      const canh = (x0, lat) =>
        [".www.", "wwwwW", "wwwWv", ".wWv."].forEach((h, j) =>
          [...(lat ? [...h].reverse().join("") : h)].forEach((q, i) => {
            const x = x0 + i;
            if (B[q] && x > 0 && x < T.w - 1) L.put(x, Y(-1.7) + j, ...B[q], 54, ngang || sau ? 6 : 4.4); // prettier-ignore
          }),
        );
      if (ngang) canh(c - v - 2, false);
      else {
        canh(c - v - 4, false);
        canh(c + v - 1, true);
      }
      if (sau) return;
      // mắt và má
      const M = ngang ? [[c + v - 3, 0]] : [[c - 4, 0], [c + 2, 0]]; // prettier-ignore
      for (const [x] of M) dongNho(nho, ["kk", "kk"], B, x, Y(-1.34));
    },
  },
  // bánh kem dâu hai tầng
  47: {
    ten: "Mũ bánh kem",
    id: "hat_banh_kem",
    cho: "nu",
    ve({ L, R, cx, Y, khoi, nho }) {
      khoi(-1.34, -0.7, () => R * 1.2, MAIN, 50, 5);
      khoi(-1.8, -1.36, () => R * 0.8, MAIN, 51, 5.2);
      khoi(-1.38, -1.24, () => R * 1.2, WHITE, 52, 5.4);
      khoi(-1.92, -1.78, () => R * 0.8, WHITE, 53, 5.6);
      const c = Math.round(cx);
      const v = Math.round(R * 1.2);
      // kem chảy so le xuống cốt bánh
      for (let i = -v; i < v; i++) {
        const k = du(i, 5);
        if (k < 3 && L.at(c + i, Y(-1.2)) === MAIN) nho.push([c + i, Y(-1.2), WHITE, 0]);
        if (k === 1 && L.at(c + i, Y(-1.2) + 1) === MAIN) nho.push([c + i, Y(-1.2) + 1, WHITE, 1]);
      }
      // mứt giữa cốt bánh
      for (let i = -v; i < v; i++) if (L.at(c + i, Y(-0.88)) === MAIN) nho.push([c + i, Y(-0.88), SUB, 1]); // prettier-ignore
      // quả dâu
      ["..k..", ".sss.", "sswsS", "ssssS", ".sSS."].forEach((h, j) =>
        [...h].forEach((q, i) => {
          if (B[q] && Y(-1.86) - 4 + j > 0) L.put(c - 2 + i, Y(-1.86) - 4 + j, ...B[q], 55, 6);
        }),
      );
    },
  },
  // cú mèo: hai chỏm tai, mắt tròn to, mỏ vàng, lông ngực vảy
  48: {
    ten: "Mũ cú mèo",
    id: "hat_cu_meo",
    cho: "chung",
    ve({ L, R, T, cx, ngang, sau, Y, khoi, nho }) {
      khoi(-1.94, -0.74, (t) => R * 1.16 * Math.sqrt(Math.min(1, 0.42 + t * 1.6)), MAIN, 50, 5);
      const c = Math.round(cx);
      const v = Math.round(R);
      // chỏm tai nhọn
      for (const s of ngang ? [-1, 1] : [-1, 1])
        for (let j = 0; j < 5; j++)
          for (let i = 0; i <= j; i++) {
            const x = s < 0 ? c - v + 1 + i : c + v - 2 - i;
            const y = Y(-1.94) - 2 + j;
            if (y > 0 && x > 0 && x < T.w - 1) L.put(x, y, i === j ? SUB : MAIN, 1, 53, 5.2);
          }
      // lông vảy ở mép dưới
      for (let x = 1; x < T.w - 1; x++) if (L.at(x, Y(-0.92)) === MAIN && du(x - c, 3) !== 1) nho.push([x, Y(-0.92), SUB, du(x - c, 3) ? 1 : 0]); // prettier-ignore
      if (sau) {
        for (const [y, l] of [[-1.5, 0], [-1.2, 1]]) for (let i = -v + 2; i < v - 2; i++) if (du(i + l * 2, 4) === 0) nho.push([c + i, Y(y), SUB, 1], [c + i + 1, Y(y), SUB, 1]); // prettier-ignore
        return;
      }
      if (ngang) dongNho(nho, [".www.", "wwkkw", "wwkkwg", ".www.G"], B, c + v - 6, Y(-1.66));
      else dongNho(nho, [".www..www.", "wwkkwwkkww", "wwkkggkkww", ".wwwGGwww."], B, c - 5, Y(-1.66)); // prettier-ignore
    },
  },
};
export const MU_TP14_MAU = {
  46: [0xf8c440, 0x8c6030],
  47: [0xe8b070, 0xe84058],
  48: [0x8c6848, 0xd8b080],
};

/** Đóng hình ký tự giữa nền áo choàng: `nen(x, y)` trả [dải màu, sắc] của nền. */
export const tranh = (hinh, dx, tren, nen) => {
  // ba màu nhiều nhất của hình (trừ nét sẫm): dải viền gấu ở mặt trước, để nhìn trước vẫn nhận ra món
  const dem = {};
  for (const q of hinh.join("")) if (B[q] && q !== "k") dem[q] = (dem[q] ?? 0) + 1;
  const vien = Object.keys(dem).sort((a, b) => dem[b] - dem[a] || (a < b ? -1 : 1)).slice(0, 3); // prettier-ignore
  return function ve(L, S, J, { rows, vai, day }) {
    let cx = Math.round(vai.x) - (J.dir === "right" ? 5 : 0);
    // hình nằm ở lưng: nhìn trước và chéo trước chỉ thấy nền và dải viền gấu, không in mảnh vụn lên hai vạt
    const truoc = J.dir === "down"; // khung nét đã quy chéo trước về `down`
    const y0 = Math.round(vai.y) + 3;
    const cao = day - y0;
    const yh = Math.round(tren(y0, cao, day));
    // chéo sau: người nghiêng làm mép trái hình lọt ra ngoài vạt (mất tai, mất sừng) thì nhích vào, tối đa hai điểm
    if ((J.cheo ?? J.dir) === "up_right") {
      let hut = 0;
      for (const [y, lo] of rows) {
        const i = hinh[y - yh]?.search(/[^.]/) ?? -1;
        if (y >= y0 && i >= 0) hut = Math.max(hut, lo + 1 - (cx - dx + i));
      }
      cx += Math.min(2, hut);
    }
    for (const [y, lo, hi] of rows)
      for (let x = lo; x <= hi; x++) {
        if (y < y0) continue;
        const gau = y >= day - 3 && y < day - 1;
        const net = truoc
          ? gau && B[vien[Math.floor((x - cx + 48) / 2) % vien.length]]
          : B[hinh[y - yh]?.[x - cx + dx]];
        const [m, tone] = net || nen(x - cx, y - y0, cao);
        L.decal(x, y, m, PART.CHOANG, tone);
      }
  };
};
export const CHOANG_TP14 = {
  // mặt quỷ đỏ có sừng vàng, mày rậm, nanh trắng
  29: {
    ten: "Quỷ diện phi phong",
    id: "cloak_quy_dien",
    cho: "nam",
    dai: 0.04,
    xoe: 5.2,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        ".g............g.",
        ".gg..........gg.",
        ".ggG........ggG.",
        "..ggGssssssggG..",
        "...gssssssSSg...",
        "..skkkssSkkkS...",
        "..sskkkskkkSSS..",
        "..swgksssgkwSS..",
        "..ssssssSsssSS..",
        "..sssskSSkssSD..",
        "..skkkkkkkkkSD..",
        "..skwwkwwkwwkD..",
        "..sskwkkkkwkSD..",
        "...sskkkkkkSD...",
        "....sssSSSDD....",
        "......SSDD......",
      ],
      8,
      (_y0, _cao, day) => day - 18,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 1 : 2],
    ),
  },
  // quạt giấy lớn xoè, nan vàng toả từ chốt, vành hoa
  30: {
    ten: "Chiết phiến phi phong",
    id: "cloak_chiet_phien",
    cho: "nu",
    dai: 0.04,
    xoe: 5.4,
    co: "dung",
    khoet: () => 0,
    ve(L, S, J, { rows, vai, day }) {
      const cx = Math.round(vai.x) - (J.dir === "right" ? 5 : 0);
      const y0 = Math.round(vai.y) + 3;
      const cao = day - y0;
      const [cy, r] = [day - 2, 15];
      for (const [y, lo, hi] of rows)
        for (let x = lo; x <= hi; x++) {
          if (y < y0) continue;
          let [m, tone] = [MAIN, y < y0 + cao * 0.4 ? 1 : 0];
          const [a, b] = [x + 0.5 - cx, cy - y];
          const [e, g] = [Math.hypot(a, b), Math.atan2(a, b)];
          if (e < r && Math.abs(g) < 1.25) {
            const nan = Math.abs(du(g / 0.36 + 0.5, 1) - 0.5) * 0.36 * e < 0.6;
            if (e > r - 1.4) [m, tone] = [GOLD, 0];
            else if (e > r - 6.5) [m, tone] = nan ? [WHITE, 2] : [SUB, g < 0 ? 0 : 1];
            else if (e > 3.4) [m, tone] = nan ? [WHITE, 2] : [WHITE, 0];
            else [m, tone] = [GOLD, 1];
          }
          L.decal(x, y, m, PART.CHOANG, tone);
        }
    },
  },
};
export const CHOANG_TP14_MAU = { 29: [0x343048, 0xd83c34], 30: [0x4c8c8c, 0xf090a8] };

export const MA_OUTFIT_TP14 = Object.keys(OUTFITS_TP14);
export const MA_MU_TP14 = Object.keys(MU_TP14);
export const MA_CHOANG_TP14 = Object.keys(CHOANG_TP14);
