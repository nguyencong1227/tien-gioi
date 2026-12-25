// Trang phục đợt mười (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 55-58, mũ 34-36, áo choàng 21-22. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-9.mjs`; món nào người dùng tick thì mới nối vào gói.
import { qua } from "./do-khoi-dau.mjs";
import { lerp, PART, RAMP } from "./layers.mjs";
import { du, vat, vatNu } from "./trang-phuc-2.mjs";

const { MAIN, SUB, WHITE, GOLD, GRIP } = RAMP;
const THAN = [PART.TORSO, PART.SKIRT];
const TAY = [PART.ARM_R, PART.ARM_L];
/** Đóng hình ký tự lên các mảng `parts`, góc trên trái (x0, y0). */
const dong = (L, parts, hang, B, x0, y0) =>
  qua(L, parts, (x, y, p) => {
    const m = B[hang[y - y0]?.[x - x0]];
    if (m) L.decal(x, y, m[0], p, m[1]);
  });
/** Hai tâm gần nhất của (x, y) trong `tam` `[x, y]`: `[chỉ số gần nhất, d2 - d1]`; hiệu nhỏ = đường ranh giữa hai ô. */
const oGan = (tam, x, y) => {
  let [i1, d1, d2] = [-1, 1e9, 1e9];
  tam.forEach(([a, b], i) => {
    const d = Math.hypot(x - a, y - b);
    if (d < d1) [i1, d1, d2] = [i, d, d1];
    else if (d < d2) d2 = d;
  });
  return [i1, d2 - d1];
};

export const OUTFITS_TP10 = {
  // tổ ong: ô lục giác mật vàng viền sáp nâu, mật cam chảy thành giọt từ thắt lưng xuống
  55: {
    ten: "Phong sào kim y",
    id: "outfit_phong_sao",
    cho: "chung",
    collar: "tron",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    nam: { sleeve: { len: 0.88, flare: 1.9 }, skirt: vat(2) },
    nu: { sleeve: { len: 0.9, flare: 2.3 }, skirt: vatNu(2.5) },
    ve(L, S, J, { yW, bottom }) {
      const cx = Math.round(J.hipC.x);
      const tam = [];
      for (let j = -5; j < 9; j++) for (let i = -4; i < 5; i++) tam.push([cx + i * 6 + (j & 1 ? 3 : 0), yW + 3 + j * 5]); // prettier-ignore
      qua(L, THAN, (x, y, p, r) => {
        if (r !== MAIN || y < J.shC.y + 2 || y > bottom - 2) return;
        const [i, e] = oGan(tam, x + 0.5, y + 0.5);
        const [a, b] = [x + 0.5 - tam[i][0], y + 0.5 - tam[i][1]];
        if (e < 1.3) L.decal(x, y, MAIN, p, 2);
        else L.decal(x, y, GOLD, p, a + b < 0 ? 0 : 1);
      });
      // mật chảy: giọt dày ba điểm dài ngắn khác nhau, đầu giọt phình, mép trái sáng
      const cao = bottom - yW;
      qua(L, [PART.SKIRT], (x, y, p) => {
        const o = Math.floor((x - cx + 62) / 4);
        const i = du(x - cx + 62, 4);
        const dai = cao * [0.5, 0.24, 0.66, 0.34, 0.56, 0.2][du(o, 6)];
        const t = y - yW - 1;
        if (t < 0 || t > dai || (i === 3 && t > cao * 0.14)) return;
        L.decal(x, y, i === 0 && t > 2 && t < 6 ? WHITE : SUB, p, i === 2 || t > dai - 1 ? 1 : 0); // prettier-ignore
      });
    },
  },
  // hướng dương: ba bông lớn mọc từ gấu lên, cuống và lá sáng
  56: {
    ten: "Hướng dương hoa quần",
    id: "outfit_huong_duong",
    cho: "nu",
    collar: "tim",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    nam: { sleeve: { len: 0.9, flare: 2 }, skirt: vat(2.2) },
    nu: { sleeve: { len: 0.9, flare: 2.5 }, skirt: vatNu(3) },
    ve(L, S, J, { yW, bottom }) {
      const cx = Math.round(J.hipC.x);
      const cao = bottom - yW;
      const HOA = [[-5, 0.62, 4.7], [5.5, 0.72, 4.4], [1, 0.3, 4]]; // prettier-ignore
      qua(L, [PART.SKIRT], (x, y, p) => {
        const [a, b] = [x + 0.5 - cx, y + 0.5];
        for (const [u, v, R] of HOA) {
          const [i, j] = [a - u, b - (yW + cao * v)];
          const e = Math.hypot(i, j);
          // tám cánh nhọn quanh nhuỵ nâu
          const canh = Math.abs(du(Math.atan2(j, i) / (Math.PI / 4), 1) - 0.5) * 2;
          if (e < R * 0.44) return L.decal(x, y, GRIP, p, i + j < -1 ? 1 : 3);
          if (e < R * (0.72 + canh * 0.34)) return L.decal(x, y, GOLD, p, e < R * 0.6 ? 2 : i + j < 0 ? 0 : 1); // prettier-ignore
        }
        // cuống thẳng xuống gấu, mỗi cuống một cặp lá
        for (const [u, v] of HOA) {
          const y0 = yW + cao * v;
          if (b > y0 && Math.abs(a - u) < 1) return L.decal(x, y, SUB, p, 1);
          if (Math.hypot((Math.abs(a - u) - 2.4) / 1.9, b - y0 - cao * 0.3) < 1.1) return L.decal(x, y, SUB, p, 0); // prettier-ignore
        }
      });
    },
  },
  // giáp đồng cổ: mặt thú trừng mắt trên vạt, đai gờ vàng, phiến tay
  57: {
    ten: "Thanh đồng thú diện giáp",
    id: "outfit_thanh_dong",
    cho: "nam",
    collar: "tron",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    nam: { sleeve: { len: 0.78, flare: 1.3 }, skirt: vat(1.8) },
    nu: { sleeve: { len: 0.8, flare: 1.5 }, skirt: vatNu(2.3) },
    ve(L, S, J, { yW, bottom }) {
      const cx = Math.round(J.hipC.x);
      qua(L, [...THAN, ...TAY], (x, y, p, r, tone) => {
        if (r !== MAIN) return;
        if (TAY.includes(p)) {
          const h = du(y, 4);
          if (h < 2) L.decal(x, y, h ? MAIN : GOLD, p, h ? 2 : 1);
          return;
        }
        // phiến đồng so le, mép dưới mỗi phiến một khe sẫm
        const h = Math.floor((y - yW + 60) / 5);
        const khe = du(y - yW + 60, 5) === 4 || du(x - cx + 60 + (h & 1 ? 3 : 0), 6) === 0;
        L.decal(x, y, MAIN, p, khe ? 3 : Math.min(tone, 1));
      });
      const B = { g: [GOLD, 0], h: [GOLD, 1], k: [GRIP, 3], s: [SUB, 0], t: [SUB, 1], w: [WHITE, 0], d: [SUB, 2] }; // prettier-ignore
      // sừng cuộn, mắt lồi, sống mũi, hàng nanh
      const THU = [
        "gg.........hh",
        "g.gg.sst.hh.h",
        "gggssssttthhh",
        "ksssssstttttk",
        "ksgggsstgggtk",
        "kggkkgtgkkghk",
        "ksgggsstgggtk",
        "kkssstttttdkk",
        ".kstkkkkktdk.",
        ".kkwkwkwkwkk.",
        "..kkkkkkkkk..",
      ];
      dong(L, [PART.SKIRT], THU, B, cx - 6, Math.round(yW + (bottom - yW) * 0.26));
    },
  },
  // rừng đêm: cỏ lau ở gấu, đom đóm sáng bay lên, quầng sáng quanh mỗi con
  58: {
    ten: "Huỳnh hoả dạ y",
    id: "outfit_huynh_hoa",
    cho: "chung",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: true,
    nam: { sleeve: { len: 0.92, flare: 2.2 }, skirt: vat(2.1) },
    nu: { sleeve: { len: 0.94, flare: 2.7 }, skirt: vatNu(2.8) },
    ve(L, S, J, { yW, bottom }) {
      const cx = Math.round(J.hipC.x);
      const cao = bottom - yW;
      const DOM = [[-7, 0.42], [-2, 0.2], [4, 0.36], [0, 0.58], [7, 0.62], [-5, 0.72]]; // prettier-ignore
      qua(L, [PART.SKIRT], (x, y, p, r) => {
        if (r !== MAIN) return;
        const v = (y - yW) / cao;
        L.decal(x, y, MAIN, p, v > 0.55 ? 1 : 2);
        for (const [u, t] of DOM) {
          const [i, j] = [x - cx - u, y - Math.round(yW + cao * t)];
          const e = Math.max(Math.abs(i - 0.5), Math.abs(j - 0.5));
          if (e < 1) return L.decal(x, y, i + j ? GOLD : WHITE, p, 0);
          if (Math.abs(i - 0.5) + Math.abs(j - 0.5) < 2.6) L.decal(x, y, MAIN, p, 0);
        }
        // lau: ngọn cao thấp so le, bông lau sáng ở đầu
        const n = du((x - cx) * 5 + 60, 11);
        const h = cao * (0.12 + (n / 11) * 0.3);
        if (bottom - y < h && du(x - cx, 3) !== 1) L.decal(x, y, SUB, p, h - (bottom - y) < 2 ? 0 : du(x - cx, 3) ? 2 : 1); // prettier-ignore
      });
    },
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP10_MAU = {
  55: [0x7c4418, 0xe07818],
  56: [0x4a90b8, 0x5cae48],
  57: [0x3f8070, 0x64b498],
  58: [0x2c4468, 0x3f9068],
};

/** Đóng hình ký tự lên mũ sau khi viền mực. */
const dongNho = (nho, hang, B, x0, y0) =>
  hang.forEach((h, j) =>
    [...h].forEach((c, i) => {
      if (B[c]) nho.push([x0 + i, y0 + j, ...B[c]]);
    }),
  );
export const MU_TP10 = {
  // đầu lân múa hội: mắt lồi mày vàng, miệng rộng, râu trắng, sừng vàng, hai tai cụp màu phụ
  34: {
    ten: "Mũ đầu lân",
    id: "hat_dau_lan",
    cho: "chung",
    ve({ L, R, cx, ngang, sau, Y, khoi, nho }) {
      khoi(-2.12, -0.72, (t) => R * 1.16 * Math.sqrt(Math.min(1, 0.45 + t * 1.4)), MAIN, 50, 5);
      // sừng giữa đỉnh, tai hai bên
      khoi(-2.5, -2.05, (t) => lerp(1.1, R * 0.36, t), GOLD, 53, 5.5);
      for (const s of ngang ? [-0.45] : [-1, 1])
        for (let j = 0; j < R * 0.62; j++)
          for (let i = 0; i < R * 0.42; i++)
            L.put(Math.round(cx + s * (R * 1.02 + i) - (s < 0 ? 1 : 0)), Y(-1.72) + j + Math.round(i * 0.7), SUB, j < 2 ? 0 : 1, 51, 5.8); // prettier-ignore
      // râu trắng răng cưa quanh trán, hai bên má buông dài
      const n = Math.round(R * 1.18);
      for (let i = -n; i < n; i++) {
        const ria = i < -n + 3 || i >= n - 3;
        const cao = (du(i, 3) === 1 ? 3 : 2) + (ria && !(ngang && i > 0) ? 2 : 0);
        for (let j = 0; j < cao; j++) L.put(Math.round(cx) + i, Y(-0.8) + j - 1, WHITE, j > 1 ? 1 : 0, 52, 6); // prettier-ignore
      }
      const B = { w: [WHITE, 0], k: [GRIP, 3], g: [GOLD, 0], s: [SUB, 0], S: [SUB, 1] };
      const c = Math.round(cx);
      if (sau) {
        // sống bờm chạy dọc gáy
        for (let y = Y(-1.95); y < Y(-0.95); y++) for (const i of [-1, 0]) nho.push([c + i, y, du(y, 3) ? SUB : GOLD, i ? 0 : 1]); // prettier-ignore
      } else if (ngang)
        dongNho(nho, ["g.....", "ggg...", "wwg...", "wks.ss", "...sss", "kkkkSS"], B, c + 1, Y(-1.95));
      else dongNho(nho, ["gg......gg", ".ggg..ggg.", ".wwg..gww.", ".wks..skw.", "...ssss...", "kkkSSSSkkk"], B, c - 5, Y(-1.95)); // prettier-ignore
    },
  },
  // vỏ ốc xoắn úp trên đầu, đỉnh nghiêng, rãnh xoắn chéo, chuỗi ngọc trai quanh miệng ốc
  35: {
    ten: "Hải loa quan",
    id: "hat_hai_loa",
    cho: "nu",
    ve({ L, R, T, cx, ngang, sau, cheo, Y, nho }) {
      const [y0, y1] = [Y(-2.28), Y(-0.72)];
      const s = sau ? -1 : 1;
      // chóp chĩa về trước-trái: nhìn chéo thấy nghiêng nhiều nhất
      const nghieng = cheo ? 0.62 : 0.42;
      for (let y = y0; y <= y1; y++) {
        const t = (y - y0) / (y1 - y0);
        // mỗi tầng xoắn phồng ra rồi thắt lại
        const tang = du(t * 3.2, 1);
        const hw = lerp(1, R * 1.1, t ** 0.8) + Math.sin(tang * Math.PI) * 0.9;
        const c = cx + s * R * nghieng * (1 - t) ** 1.4;
        for (let x = Math.floor(c - hw); x < Math.ceil(c + hw); x++) {
          const u = (x + 0.5 - c) / hw;
          if (Math.abs(u) > 1 || x < 1 || x > T.w - 2) continue;
          const ranh = du(t * 3.2 - s * u * 0.18, 1) < 0.24;
          L.put(x, y, ranh ? SUB : MAIN, ranh ? (u < 0 ? 0 : 1) : u < -0.3 ? 0 : u > 0.5 ? 2 : 1, 50, 5); // prettier-ignore
        }
      }
      const n = Math.round(R * (ngang ? 0.95 : 1.05));
      for (let i = -n; i < n; i++) if (du(i, 3) !== 2) nho.push([Math.round(cx) + i, y1 - 1, WHITE, du(i, 3)]); // prettier-ignore
    },
  },
  // lồng đèn lụa tròn úp đầu: nan dọc cong, vành vàng trên dưới, móc treo và hai chùm tua
  36: {
    ten: "Mũ hoa đăng",
    id: "hat_hoa_dang",
    cho: "chung",
    ve({ L, R, cx, ngang, sau, Y, khoi, vach, nho }) {
      const phong = (t) => R * (0.62 + 0.62 * Math.sin(Math.PI * (0.12 + t * 0.76)));
      khoi(-2, -0.74, phong, MAIN, 50, 5);
      khoi(-2.28, -1.94, (t) => R * (t < 0.5 ? 0.2 : 0.62), GOLD, 53, 5.5);
      vach(-0.72, R * 0.98, GOLD, 6);
      // nan dọc cong theo mặt đèn, giữa đèn hắt sáng
      const [y0, y1] = [Y(-2) + 2, Y(-0.72) - 1];
      for (let y = y0; y < y1; y++) {
        const w = phong((y - Y(-2)) / (Y(-0.74) - Y(-2)));
        for (const u of [-0.66, -0.24, 0.24, 0.66]) nho.push([Math.floor(cx + u * w), y, SUB, u < 0 ? 0 : 1]); // prettier-ignore
      }
      // chùm tua rủ sau hai tai
      for (const s of ngang ? [-0.35] : [-1, 1]) {
        const x0 = Math.round(cx + s * R * 1.12) - (s > 0 ? 1 : 0);
        for (let j = 0; j < R * 1.5; j++) for (const i of [-1, 0, 1]) L.put(x0 + i, Y(-0.62) + j, j < 2 ? GOLD : MAIN, i < 0 ? 0 : i ? 2 : 1, 54, sau ? 4 : 4.5); // prettier-ignore
      }
    },
  },
};
export const MU_TP10_MAU = {
  34: [0xd83428, 0xf08c2c],
  35: [0xf4d8c4, 0xe88c84],
  36: [0xe04030, 0xf8b848],
};

export const CHOANG_TP10 = {
  // kiếm trận: ba phi kiếm lớn xoè quạt chúc mũi xuống (lưỡi nằm nửa dưới để tóc dài không che), sao điểm giữa các kiếm
  21: {
    ten: "Kiếm trận phi phong",
    id: "cloak_kiem_tran",
    cho: "nam",
    dai: 0.04,
    xoe: 5,
    co: "dung",
    khoet: () => 0,
    ve(L, S, J, { rows, vai, day }) {
      const cx = Math.round(vai.x) - (J.dir === "right" ? 5 : 0);
      const y0 = Math.round(vai.y) + 3;
      const cao = day - y0;
      const ty = y0 + cao * 0.06;
      const G = 0.44;
      for (const [y, lo, hi] of rows)
        for (let x = lo; x <= hi; x++) {
          if (y < y0) continue;
          const [a, b] = [x + 0.5 - cx, y + 0.5 - ty];
          const e = Math.hypot(a, b);
          const n = Math.max(-1, Math.min(1, Math.round(Math.atan2(a, b) / G)));
          const [ux, uy] = [Math.sin(n * G), Math.cos(n * G)];
          const t = a * ux + b * uy;
          const s = a * uy - b * ux;
          const dai = cao * (n ? 0.9 : 0.82);
          const chan = cao * 0.4;
          let [m, tone] = [MAIN, 1];
          if (e > 9 && e < cao * 0.7 && Math.abs(s) > 3.4 && du(x * 3 + y * 5, 17) === 0) [m, tone] = [SUB, 0]; // prettier-ignore
          // lưỡi hai mặt sáng tối, chắn vàng, chuôi màu phụ chụm về tâm; hai kiếm kề nhau luôn hở nền
          if (t > chan + 1.4 && t < dai && Math.abs(s) < Math.min(1.7, (dai - t) * 0.6))
            [m, tone] = [WHITE, s < 0 ? 0 : 1]; // prettier-ignore
          else if (t > chan && t <= chan + 1.4 && Math.abs(s) < 2.3)
            [m, tone] = [GOLD, s < 0 ? 0 : 1];
          else if (t > 1.6 && t <= chan && Math.abs(s) < 0.9) [m, tone] = [SUB, 1];
          if (e < 1.6) [m, tone] = [GOLD, 0];
          if (day - y < 3) [m, tone] = [SUB, day - y < 2 ? 1 : 0];
          L.decal(x, y, m, PART.CHOANG, tone);
        }
    },
  },
  // kính lưu ly: mảnh kính nhiều màu ghép so le, nẹp chì sẫm giữa các mảnh
  22: {
    ten: "Lưu ly phi phong",
    id: "cloak_luu_ly",
    cho: "chung",
    dai: 0.04,
    xoe: 5.2,
    co: "dung",
    khoet: () => 0,
    ve(L, S, J, { rows, vai, day }) {
      const cx = Math.round(vai.x);
      const y0 = Math.round(vai.y) + 3;
      const MAU = [MAIN, SUB, GOLD, MAIN, WHITE, SUB];
      const tam = [];
      for (let j = 0; j < 8; j++) for (let i = -3; i <= 3; i++) tam.push([cx + i * 6 + du(j * 5 + i * 3, 5) - 2 + (j & 1 ? 3 : 0), y0 + 1 + j * 5.4 + du(i * 7 + j * 2, 4) - 1.5]); // prettier-ignore
      for (const [y, lo, hi] of rows)
        for (let x = lo; x <= hi; x++) {
          if (y < y0) continue;
          const [i, e] = oGan(tam, x + 0.5, y + 0.5);
          // mỗi mảnh một mặt sáng phía trên trái
          const sang = x + 0.5 - tam[i][0] + (y + 0.5 - tam[i][1]) < -0.5;
          const nep = e < 1.15 || day - y < 1;
          L.decal(x, y, nep ? GRIP : MAU[du(i * 5 + Math.floor(i / 7), 6)], PART.CHOANG, nep ? 3 : sang ? 0 : 1); // prettier-ignore
        }
    },
  },
};
export const CHOANG_TP10_MAU = { 21: [0x2c3c64, 0x58b0e0], 22: [0x2f6cc0, 0xd8405c] };

export const MA_OUTFIT_TP10 = Object.keys(OUTFITS_TP10);
export const MA_MU_TP10 = Object.keys(MU_TP10);
export const MA_CHOANG_TP10 = Object.keys(CHOANG_TP10);
