// Trang phục đợt chín (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 51-54, mũ 31-33, áo choàng 19-20. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-8.mjs`; món nào người dùng tick thì mới nối vào gói.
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

export const OUTFITS_TP9 = {
  // giáp tiền đồng: đồng tiền vàng lỗ vuông xâu chỉ đỏ, xếp so le
  51: {
    ten: "Kim tiền bảo giáp",
    id: "outfit_kim_tien",
    cho: "nam",
    collar: "tron",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    nam: { sleeve: { len: 0.8, flare: 1.3 }, skirt: vat(1.8) },
    nu: { sleeve: { len: 0.82, flare: 1.5 }, skirt: vatNu(2.3) },
    ve(L, S, J, { yW, bottom }) {
      const cx = Math.round(J.hipC.x);
      qua(L, [...THAN, ...TAY], (x, y, p, r) => {
        if (r !== MAIN) return;
        if (p !== PART.TORSO && p !== PART.SKIRT) {
          if (du(y, 4) === 0) L.decal(x, y, GOLD, p, 1);
          return;
        }
        if (y < J.shC.y + 2 || y > bottom - 2) return;
        // đồng tiền 6 x 6, hàng sau lệch nửa đồng; chỉ đỏ chạy dọc giữa hai đồng
        const h = Math.floor((y - yW + 60) / 6);
        const [i, j] = [du(x - cx + 60 + (h & 1 ? 3 : 0), 6) - 2.5, du(y - yW + 60, 6) - 2.5];
        const e = Math.hypot(i, j);
        if (Math.abs(i) < 1 && Math.abs(j) < 1) L.decal(x, y, SUB, p, 2);
        else if (e < 2.95) L.decal(x, y, GOLD, p, i + j < -1.5 ? 0 : i + j > 2 ? 2 : 1);
        else L.decal(x, y, MAIN, p, 2);
      });
    },
  },
  // đêm hoa đăng: nền đêm, đèn lồng đỏ thắp sáng treo so le quanh vạt
  52: {
    ten: "Hoa đăng dạ y",
    id: "outfit_hoa_dang",
    cho: "nu",
    collar: "tim",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: true,
    nam: { sleeve: { len: 0.92, flare: 2.3 }, skirt: vat(2.2) },
    nu: { sleeve: { len: 0.94, flare: 2.9 }, skirt: vatNu(3) },
    ve(L, S, J, { yW, bottom }) {
      const cx = Math.round(J.hipC.x);
      const cao = bottom - yW;
      // nền sáng dần về gấu như ánh đèn hắt lên
      qua(L, [PART.SKIRT], (x, y, p, r) => {
        if (r !== MAIN) return;
        const v = (y - yW) / cao;
        L.decal(x, y, MAIN, p, v > 0.8 ? 0 : v > 0.4 ? 1 : 2);
      });
      const B = { s: [SUB, 1], S: [SUB, 0], t: [SUB, 2], g: [GOLD, 0], h: [GOLD, 1], w: [WHITE, 0] }; // prettier-ignore
      const DEN = [".hh..", ".gg..", "SsssT", "SwgsT", "SggsT", ".gh..", ".h..."].map((h) => h.replaceAll("T", "t")); // prettier-ignore
      const nho = [".h.", "SsT", "SgT", ".h."].map((h) => h.replaceAll("T", "t"));
      const day = (x, y0, y1) =>
        qua(L, [PART.SKIRT], (a, y, p) => a === x && y >= y0 && y < y1 && L.decal(a, y, GOLD, p, 2)); // prettier-ignore
      for (const [u, v] of [
        [-8, 0.5],
        [-2, 0.24],
        [4, 0.56],
      ]) {
        // prettier-ignore
        const y = Math.round(yW + cao * v);
        day(cx + u + 1, yW + 2, y);
        dong(L, [PART.SKIRT], DEN, B, cx + u, y);
      }
      for (const [u, v] of [[-7, 0.2], [5, 0.24], [-2, 0.74]]) dong(L, [PART.SKIRT], nho, B, cx + u, Math.round(yW + cao * v)); // prettier-ignore
    },
  },
  // hạc trắng sải cánh trên vạt, nền lam lục, mặt trời nhỏ; sau lưng cũng một hạc
  53: {
    ten: "Tiên hạc trường bào",
    id: "outfit_tien_hac",
    cho: "nam",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    nam: { sleeve: { len: 0.92, flare: 2.2 }, skirt: vat(2.1) },
    nu: { sleeve: { len: 0.92, flare: 2.5 }, skirt: vatNu(2.7) },
    ve(L, S, J, { yW, bottom }) {
      const cx = Math.round(J.hipC.x);
      const B = { w: [WHITE, 0], v: [WHITE, 1], k: [GRIP, 3], r: [SUB, 0], g: [GOLD, 0] };
      const HAC = [
        "kk.........kk",
        "kwk.......kwk",
        "kwwk..r..kwwk",
        "kwwwk.wgkwwvk",
        ".kwwwkwkwwvk.",
        "..kwwwwwwvk..",
        "...kvwwwvk...",
        ".....wwv.....",
        ".....kkk.....",
        ".....k.k.....",
      ];
      const y = Math.round(yW + (bottom - yW) * 0.3);
      dong(L, [PART.SKIRT], HAC, B, cx - 6, y);
      // mây thưa dưới cánh và ở cửa tay
      const MAY = [".ww..", "wwwvv"];
      for (const [u, v] of [[-8, 0.78], [3, 0.84]]) dong(L, [PART.SKIRT], MAY, B, cx + u, Math.round(yW + (bottom - yW) * v)); // prettier-ignore
      for (const [P, A] of [[PART.ARM_R, J.armR], [PART.ARM_L, J.armL]]) dong(L, [P], MAY, B, Math.round((A.elbow.x + A.hand.x) / 2) - 2, Math.round((A.elbow.y + A.hand.y) / 2)); // prettier-ignore
    },
  },
  // tơ nhện bạc giăng từ đai xuống gấu, nhện đỏ bám giữa vạt
  54: {
    ten: "Thiên la chu y",
    id: "outfit_thien_la",
    cho: "chung",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    nam: { sleeve: { len: 0.9, flare: 2.1 }, skirt: vat(2) },
    nu: { sleeve: { len: 0.92, flare: 2.5 }, skirt: vatNu(2.6) },
    ve(L, S, J, { yW, bottom }) {
      const cx = J.hipC.x;
      const y0 = yW - 1;
      qua(L, [PART.SKIRT], (x, y, p, r) => {
        if (r !== MAIN) return;
        const [a, b] = [x + 0.5 - cx, y + 0.5 - y0];
        const e = Math.hypot(a, b);
        const g = Math.atan2(a, b) / 0.36;
        // vòng tơ võng giữa hai nan, nan toả từ tâm
        const nan = Math.abs(g - Math.round(g)) * 0.36 * e < 0.5 && e > 4;
        const vong = du(e + Math.abs(g - Math.round(g)) * 2.4, 6) < 1;
        if (nan || (vong && e > 3)) L.decal(x, y, WHITE, p, nan ? 1 : 0);
        else L.decal(x, y, MAIN, p, a < -3 ? 1 : 2);
      });
      const B = { k: [GRIP, 3], s: [SUB, 0], t: [SUB, 1], g: [GOLD, 0] };
      const NHEN = ["k.....k", ".k.s.k.", "..sst..", "kkstkkk", "..sst..", ".kgtgk.", "k.....k"];
      dong(L, [PART.SKIRT], NHEN, B, Math.round(cx) - 3, Math.round(yW + (bottom - yW) * 0.46));
    },
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP9_MAU = {
  51: [0x7a3028, 0xc8382e],
  52: [0x38407c, 0xe0503c],
  53: [0x2f7f8c, 0xd8443a],
  54: [0x3a3148, 0xd02c3c],
};

export const MU_TP9 = {
  // nón quai thao: vành phẳng rộng như mâm, viền sẫm, chùm quai thao rủ hai bên
  31: {
    ten: "Nón quai thao",
    id: "hat_quai_thao",
    cho: "nu",
    ve({ L, R, T, cx, ngang, sau, Y, khoi }) {
      const rong = Math.min(R * 1.78, T.ox - 2);
      const y = Y(-1.12);
      khoi(-1.62, -1.1, (t) => lerp(R * 0.9, R * 1.05, t), MAIN, 50, 5);
      // mặt vành là bầu dục dẹt, thành vành thẳng đứng viền sẫm
      for (let j = -3; j <= 2; j++) {
        const hw = j > 0 ? rong - (j === 2 ? 1 : 0) : rong * Math.sqrt(1 - (j / 3.6) ** 2);
        for (let x = Math.floor(cx - hw); x < Math.ceil(cx + hw); x++) {
          const u = (x + 0.5 - cx) / hw;
          if (Math.abs(u) > 1 || x < 1 || x > T.w - 2) continue;
          const vien = j === 2;
          L.put(x, y + j, vien ? SUB : MAIN, vien ? 1 : j > 0 ? (u < -0.3 ? 1 : 2) : u < -0.2 ? 0 : 1, vien ? 52 : 51, 6); // prettier-ignore
        }
      }
      // quai thao: dải lụa và chùm tua dày ba điểm
      for (const s of ngang ? [-0.2] : [-1, 1]) {
        const x0 = Math.round(cx + s * R * 1.32);
        for (let j = 3; j < R * 2.3; j++)
          for (const i of [-1, 0, 1])
            L.put(x0 + i, y + j, j > R * 1.5 ? GOLD : SUB, i < 0 ? 0 : i > 0 ? 2 : 1, 53, sau ? 4 : 7); // prettier-ignore
      }
    },
  },
  // thuyền giấy trắng gấp nếp úp trên đầu
  32: {
    ten: "Mũ thuyền giấy",
    id: "hat_thuyen_giay",
    cho: "chung",
    ve({ L, R, T, cx, ngang, Y, nho }) {
      const [y0, y1] = [Y(-2.15), Y(-0.72)];
      const k = ngang ? 0.86 : 1;
      const cao = y1 - y0;
      for (let y = y0; y <= y1; y++)
        for (let x = 1; x < T.w - 1; x++) {
          const u = (x + 0.5 - cx) / (R * k);
          const t = (y - y0) / cao;
          // mũi buồm tam giác giữa, thân thuyền hai đầu nhọn vểnh
          const buom = Math.abs(u) < t * 0.95;
          const than = t > 0.5 && Math.abs(u) < 1.62 - (t - 0.5) * 0.9 && t > 0.98 - Math.abs(u) * 0.36 - (Math.abs(u) < 1 ? 0.12 : 0); // prettier-ignore
          if (than) L.put(x, y, MAIN, u < -0.3 ? 0 : u > 0.5 ? 2 : 1, 51, 6);
          else if (buom) L.put(x, y, MAIN, u < -0.04 ? 0 : 2, 50, 5);
        }
      // vạch màu dọc mép thuyền
      const c = Math.round(cx);
      for (let i = -Math.round(R * 1.05 * k); i < R * 1.05 * k; i++) nho.push([c + i, y1 - 1, SUB, i < 0 ? 0 : 1]); // prettier-ignore
    },
  },
  // tổ rơm trên đầu, chim non vàng há mỏ đòi ăn
  33: {
    ten: "Tổ chim non",
    id: "hat_to_chim",
    cho: "chung",
    ve({ L, R, T, cx, ngang, sau, Y, nho }) {
      const [y0, y1] = [Y(-1.42), Y(-0.74)];
      for (let y = y0; y <= y1; y++) {
        const t = (y - y0) / (y1 - y0);
        const hw = R * (1.34 - 0.34 * t ** 2 - (y & 1 ? 0.1 : 0));
        for (let x = Math.floor(cx - hw); x < Math.ceil(cx + hw); x++) {
          const u = (x + 0.5 - cx) / hw;
          if (Math.abs(u) > 1 || x < 1 || x > T.w - 2) continue;
          // rơm đan chéo
          const s = du(x + (y & 1 ? y : -y) + 60, 4);
          L.put(x, y, MAIN, s === 0 ? 2 : s === 2 ? 0 : 1, 50, 5);
        }
      }
      const B = { y: [SUB, 0], u: [SUB, 1], v: [SUB, 2], k: [GRIP, 3], o: [RAMP.LIP, 1] };
      const TRUOC = ["...y...", "..yyu..", ".yyyuu.", ".ykykuv", ".yyooyu", "yyyouuv", "yyuuuvv"]; // prettier-ignore
      const NGANG = ["..y....", ".yyyu..", ".yyyku.", "yyyyyoo", "yyyuuo.", "yyuuuv.", "yuuuvv."]; // prettier-ignore
      const SAU = ["...y...", "..yyu..", ".yyyuu.", ".yyyuv.", ".yyuuv.", "yyyuuvv", "yyuuuvv"]; // prettier-ignore
      const h = ngang ? NGANG : sau ? SAU : TRUOC;
      const [x0, yc] = [Math.round(cx) - 3, y0 - h.length + 1];
      h.forEach((d, j) =>
        [...d].forEach((c, i) => {
          if (!B[c] || yc + j < 1) return;
          L.put(x0 + i, yc + j, ...(c === "k" || c === "o" ? [SUB, 1] : B[c]), 54, 4);
          if (c === "k" || c === "o") nho.push([x0 + i, yc + j, ...B[c]]);
        }),
      );
    },
  },
};
export const MU_TP9_MAU = {
  31: [0xe8cf96, 0x8c3a30],
  32: [0xf2f0ea, 0x4a86d0],
  33: [0xb08a52, 0xf8d040],
};

export const CHOANG_TP9 = {
  // trăng máu lớn, sói tru trên mỏm đá, rừng thông đen ở gấu
  19: {
    ten: "Huyết nguyệt lang phi phong",
    id: "cloak_huyet_nguyet",
    cho: "chung",
    dai: 0.05,
    xoe: 5,
    co: "dung",
    khoet: () => 0,
    ve(L, S, J, { rows, vai, day }) {
      const cx = Math.round(vai.x) - (J.dir === "right" ? 5 : 0);
      const y0 = Math.round(vai.y) + 3;
      const cao = day - y0;
      const [mx, my, r] = [cx, y0 + cao * 0.46, Math.min(9.5, cao * 0.35)];
      const SOI = ["..k......", ".kk......", ".kkk.....", "kkkkk....", "..kkk....", "..kkkk...", "..kkkkk..", "..kkkkk.k", "..k.kkkkk", "..k.kkkk."]; // prettier-ignore
      const [sx, sy] = [cx - 5, Math.round(my + r - 11)];
      for (const [y, lo, hi] of rows)
        for (let x = lo; x <= hi; x++) {
          if (y < y0) continue;
          const [a, b] = [x + 0.5 - mx, y + 0.5 - my];
          const e = Math.hypot(a, b);
          let [m, t] = [MAIN, e < r + 3 ? 0 : 1];
          if (e < r) [m, t] = [SUB, Math.hypot(a + 2.4, b + 1.6) < 1.5 || Math.hypot(a - 2.8, b + 3) < 1.1 ? 1 : a + b > r * 1.05 ? 1 : 0]; // prettier-ignore
          const soi = SOI[y - sy]?.[x - sx] === "k";
          // mỏm đá dưới chân sói rồi tới ngọn thông răng cưa
          const thong = day - y < 1 + Math.abs(du(x - cx + 60, 6) - 3) * 1.7;
          const da = y >= sy + SOI.length && Math.abs(a + 0.5) < 4.5 + (y - sy - SOI.length) * 1.4;
          if (soi || da || thong) [m, t] = [GRIP, 3];
          L.decal(x, y, m, PART.CHOANG, t);
        }
    },
  },
  // cực quang: màn sáng lượn dọc hai màu trên trời đêm, sao rải
  20: {
    ten: "Cực quang phi phong",
    id: "cloak_cuc_quang",
    cho: "nu",
    dai: 0.04,
    xoe: 5.2,
    co: "dung",
    khoet: () => 0,
    ve(L, S, J, { rows, vai, day }) {
      const cx = Math.round(vai.x);
      const y0 = Math.round(vai.y) + 3;
      const cao = day - y0;
      for (const [y, lo, hi] of rows)
        for (let x = lo; x <= hi; x++) {
          if (y < y0) continue;
          const v = (y - y0) / cao;
          let [m, t] = [MAIN, v > 0.75 ? 2 : 1];
          // ba màn sáng: mép dưới sáng rõ lượn sóng, hắt nhạt dần lên trên
          for (const [k, g, bien, pha] of [
            [0.3, 0.17, 2.6, 0],
            [0.58, 0.2, 3, 2.1],
            [0.86, 0.18, 2.4, 4],
          ]) {
            // prettier-ignore
            const mep = y0 + cao * k + bien * Math.sin((x - cx) * 0.42 + pha);
            const d = (mep - y) / (cao * g);
            if (d < 0 || d > 1) continue;
            const tia = du(x + Math.round(pha), 3) === 0;
            [m, t] = d < 0.22 ? [WHITE, 0] : [SUB, d < 0.55 ? 0 : tia ? 2 : 1];
            if (d > 0.7 && !tia) [m, t] = [MAIN, 0];
          }
          if (m === MAIN && du(x * 7 + y * 5, 29) === 0) [m, t] = [GOLD, 0];
          L.decal(x, y, m, PART.CHOANG, t);
        }
    },
  },
};
export const CHOANG_TP9_MAU = { 19: [0x3c2c48, 0xd8402e], 20: [0x28305c, 0x4cd0a0] };

export const MA_OUTFIT_TP9 = Object.keys(OUTFITS_TP9);
export const MA_MU_TP9 = Object.keys(MU_TP9);
export const MA_CHOANG_TP9 = Object.keys(CHOANG_TP9);
